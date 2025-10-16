from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from sqlalchemy import or_
from utils.password_hashing import hash_password
from fastapi import status
from fastapi.responses import JSONResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/doctor", status_code=status.HTTP_201_CREATED)
def add_doctor(doctor: schemas.DoctorCreate, db: Session = Depends(get_db)):
    # 1. Check if username or email already exists
    if db.query(models.User).filter(models.User.username == doctor.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    if db.query(models.User).filter(models.User.email == doctor.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")

    # 2. Create the user
    new_user = models.User(
        username=doctor.username,
        email=doctor.email,
        password=hash_password(doctor.password),
        role="doctor"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 3. Create the doctor profile
    db_doctor = models.Doctor(
        user_id=new_user.id,
        doctor_name=doctor.doctor_name,
        specialization=doctor.specialization,
        experience=doctor.experience,
        department_id=doctor.department_id
    )
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)

    # 4. Return both doctor info and credentials
    return JSONResponse(content={
        "doctor": schemas.DoctorOut.model_validate(db_doctor, from_attributes=True).model_dump(),
        "credentials": {
            "username": doctor.username,
            "password": doctor.password
        }
    })

@router.get("/doctors",response_model=list[schemas.DoctorOut])
def get_all_doctors(db: Session = Depends(get_db)):
    return db.query(models.Doctor).all()


@router.delete("/doctor/{doctor_id}")
def delete_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    db.delete(doctor)
    db.commit()
    return {"message": "Doctor deleted successfully"}

@router.get("/patients/{patient_id}/history", response_model=list[schemas.PatientHistoryOut])
def get_patient_history(patient_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.PatientHistory)
        .filter(models.PatientHistory.patient_id == patient_id)
        .order_by(models.PatientHistory.created_at.desc())
        .all()
    )

@router.get("/patient-history", response_model=list[schemas.PatientHistoryOut])
def get_all_patient_histories(db: Session = Depends(get_db)):
    histories = db.query(models.PatientHistory).order_by(models.PatientHistory.created_at.desc()).all()
    return histories

@router.get("/search")
def admin_search(q: str, db: Session = Depends(get_db)):
    doctors = (
        db.query(models.Doctor)
        .join(models.User)
        .filter(or_(
                models.User.username.ilike(f"%{q}%"),
                models.User.email.ilike(f"%{q}%"),
                models.Doctor.doctor_name.ilike(f"%{q}%")
            ))
        .all()
    )

    patients = (
        db.query(models.Patient)
        .join(models.User)
        .filter(
            or_(
                models.User.username.ilike(f"%{q}%"),
                models.User.email.ilike(f"%{q}%"),
                models.Patient.patient_name.ilike(f"%{q}%")
            )
        )        
        .all()
    )

    departments = (
        db.query(models.Department)
        .filter(models.Department.name.ilike(f"%{q}%"))
        .all()
    )

    return {
        "doctors": doctors,
        "patients": patients,
        "departments": departments
    }

@router.get("/patients", response_model=list[schemas.PatientOut])
def get_all_patients(db: Session = Depends(get_db)):
    return db.query(models.Patient).all()

@router.delete("/patient/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    # 1. Delete appointments linked to this patient
    db.query(models.Appointment).filter(
        models.Appointment.patient_id == patient_id
    ).delete()

    # 2. Delete patient history (optional, if exists)
    db.query(models.PatientHistory).filter(
        models.PatientHistory.patient_id == patient_id
    ).delete()

    # 3. Delete patient record
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db.delete(patient)

    db.commit()
    return {"message": f"Patient {patient_id} deleted successfully"}


@router.get("/appointments")
def get_upcoming_appointments(db: Session = Depends(get_db)):
    return db.query(models.Appointment).all()

@router.put("/doctor/{doctor_id}")
def update_doctor(doctor_id: int, data: schemas.DoctorUpdate, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    for key, value in data.dict(exclude_unset=True).items():
        setattr(doctor, key, value)
    db.commit()
    db.refresh(doctor)
    return doctor

@router.put("/doctor/{doctor_id}/blacklist")
def blacklist_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    doctor.user.is_blacklisted = True
    db.commit()
    return {"message": "Doctor blacklisted successfully"}

@router.put("/patient/{patient_id}/blacklist")
def blacklist_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # blacklist at the User level
    patient.user.is_blacklisted = True
    db.commit()
    return {"message": "Patient blacklisted successfully"}

@router.put("/patient/{patient_id}")
def update_patient(patient_id: int, data: schemas.PatientUpdate, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    if data.patient_name is not None:
        patient.patient_name = data.patient_name
    # Update patient fields
    if data.age is not None:
        patient.age = data.age
    if data.gender is not None:
        patient.gender = data.gender

    # Update linked user fields
    if data.username is not None:
        patient.user.username = data.username
    if data.email is not None:
        patient.user.email = data.email

    db.commit()
    db.refresh(patient)
    return {"message": "Patient updated successfully", "patient_id": patient.id}