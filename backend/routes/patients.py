from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from datetime import time, date
from sqlalchemy import and_

router = APIRouter(prefix="/patients", tags=["Patients"])

# patients.py
@router.get("/by-user/{user_id}")
def get_patient_by_user_id(user_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.user_id == user_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found for this user")
    return {"patient_id": patient.id}

@router.post("/", response_model=schemas.PatientOut)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == patient.user_id, models.User.role == "patient").first()
    if not user:
        raise HTTPException(status_code=400, detail="User must exist and have role 'patient'")
    db_patient = models.Patient(
        user_id=patient.user_id,
        patient_name=patient.patient_name,
        age=patient.age,
        gender=patient.gender
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@router.post("/appointments", response_model=schemas.AppointmentOut, status_code=status.HTTP_201_CREATED)
def book_appointment(appointment: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    # Use a transaction boundary
    with db.begin():
        # lock the matching availability row (exact slot) to prevent race conditions
        slot = (
            db.query(models.DoctorAvailability)
            .filter(
                models.DoctorAvailability.doctor_id == appointment.doctor_id,
                models.DoctorAvailability.date == appointment.date,
                models.DoctorAvailability.start_time <= appointment.time,
                models.DoctorAvailability.end_time > appointment.time,
            )
            .with_for_update()
            .first()
        )
        if not slot:
            raise HTTPException(status_code=400, detail="Doctor not available at the selected time.")
        if slot.is_booked:
            raise HTTPException(status_code=409, detail="This time slot has just been booked by someone else.")

        # prevent direct duplicates (defense in depth)
        existing = (
            db.query(models.Appointment)
            .filter(
                models.Appointment.doctor_id == appointment.doctor_id,
                models.Appointment.date == appointment.date,
                models.Appointment.time == appointment.time,
            )
            .first()
        )
        if existing:
            raise HTTPException(status_code=400, detail="Doctor already has an appointment at this time.")
        status_value = appointment.status.value if hasattr(appointment.status, "value") else appointment.status
        db_appt = models.Appointment(
            doctor_id=appointment.doctor_id,
            patient_id=appointment.patient_id,
            date=appointment.date,
            time=appointment.time,
            status=status_value
        )
        db.add(db_appt)

        # mark slot used
        slot.is_booked = True

    db.refresh(db_appt)
    return db_appt

# routes/patients.py
@router.get("/{patient_id}/history", response_model=list[schemas.PatientHistoryOut])
def get_my_history(patient_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.PatientHistory)
        .filter(models.PatientHistory.patient_id == patient_id)
        .order_by(models.PatientHistory.created_at.desc())
        .all()
    )

@router.get("/{patient_id}/appointments")
def get_upcoming_appointments(patient_id: int, db: Session = Depends(get_db)):
    today = date.today()

    appointments = (
        db.query(models.Appointment, models.Doctor, models.User, models.Department)
        .join(models.Doctor, models.Appointment.doctor_id == models.Doctor.id)
        .join(models.User, models.Doctor.user_id == models.User.id)
        .outerjoin(models.Department, models.Doctor.department_id == models.Department.id)

        .filter(models.Appointment.patient_id == patient_id)
        .filter(models.Appointment.date >= today)
        .all()
    )

    result = []
    for appt, doctor, user, dept in appointments:
        result.append({
            "id": appt.id,
            "date": appt.date,
            "time": appt.time,
            "status": appt.status,
            "doctor_id": appt.doctor_id,
            "patient_id": appt.patient_id,
            "doctor_name": user.username if user else None,
            "department": dept.name if dept else None
        })
    return result

@router.get("/doctors/{doctor_id}", response_model=schemas.DoctorOut)
def get_doctor_details(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor

@router.put("/appointments/{appointment_id}/cancel")
def cancel_appointment_by_patient(appointment_id: int, db: Session = Depends(get_db)):
    appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    # Optional: Add a check to ensure only the correct patient can cancel
    appointment.status = "cancelled"
    db.commit()
    return {"message": "Appointment cancelled successfully"}

@router.get("/doctors")
def get_doctors_by_department(department_id: int = None, db: Session = Depends(get_db)):
    # ✅ Case 1: When department_id is provided
    if department_id is not None:
        department = db.query(models.Department).filter(models.Department.id == department_id).first()
        if not department:
            raise HTTPException(status_code=404, detail=f"Department with ID {department_id} not found")

        doctors = db.query(models.Doctor).filter(models.Doctor.department_id == department_id).all()
        if not doctors:
            raise HTTPException(status_code=404, detail=f"No doctors found in department ID {department_id}")
        return doctors

    # ✅ Case 2: When department_id is not provided
    return db.query(models.Doctor).all()

@router.get("/departments", response_model=list[schemas.DepartmentOut])
def get_departments(db: Session = Depends(get_db)):
    departments = db.query(models.Department).all()
    if not departments:
        raise HTTPException(status_code=404, detail="No departments found")
    return departments

@router.get("/{patient_id}", response_model=schemas.PatientOut)
def get_patient_by_id(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@router.put("/{patient_id}", response_model=schemas.PatientOut)
def update_patient_profile(
    patient_id: int,
    payload: schemas.PatientUpdate,
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Update only provided fields
    if payload.patient_name is not None:
        patient.patient_name = payload.patient_name
    if payload.age is not None:
        patient.age = payload.age
    if payload.gender is not None:
        patient.gender = payload.gender

    db.commit()
    db.refresh(patient)
    return patient