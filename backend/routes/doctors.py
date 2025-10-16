from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from database import get_db
import models, schemas
from datetime import datetime, timedelta, date as date_cls, time as time_cls

router = APIRouter(prefix="/doctors", tags=["Doctors"])

MORNING_START = time_cls.fromisoformat("08:00:00")
MORNING_END = time_cls.fromisoformat("12:00:00")
EVENING_START = time_cls.fromisoformat("16:00:00")
EVENING_END = time_cls.fromisoformat("21:00:00")

@router.get("/by-user/{user_id}")
def get_doctor_by_user_id(user_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == user_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found for this user")

    # Fetch department name using department_id
    department_name = doctor.department.name if doctor.department else None

    return {
        "doctor_id": doctor.id,
        "doctor_name": doctor.doctor_name,
        "department_id": doctor.department_id,
        "department_name": department_name
    }
@router.post("/", response_model=schemas.DoctorOut)
def create_doctor_for_user(doctor: schemas.DoctorBase, user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db_doctor = models.Doctor(
        user_id=user_id,
        doctor_name=doctor.doctor_name,
        specialization=doctor.specialization,
        experience=doctor.experience,
        department_id=doctor.department_id
    )
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

@router.post("/{doctor_id}/availabilities/week")
def add_availability_for_day(
    doctor_id: int,
    availability: schemas.DoctorAvailabilityCreate,
    db: Session = Depends(get_db)
):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    slot_duration = timedelta(minutes=30)
    d: date_cls = availability.date
    start_t: time_cls = availability.start_time
    end_t: time_cls = availability.end_time

    if start_t >= end_t:
        raise HTTPException(status_code=400, detail="start_time must be before end_time")

    created = 0
    cur = datetime.combine(d, start_t)
    end_dt = datetime.combine(d, end_t)

    while cur + slot_duration <= end_dt:
        s_t = cur.time()
        e_t = (cur + slot_duration).time()

        exists = db.query(models.DoctorAvailability).filter(
            models.DoctorAvailability.doctor_id == doctor_id,
            models.DoctorAvailability.date == d,
            models.DoctorAvailability.start_time == s_t,
            models.DoctorAvailability.end_time == e_t
        ).first()

        if not exists:
            db.add(models.DoctorAvailability(
                doctor_id=doctor_id,
                date=d,
                start_time=s_t,
                end_time=e_t,
                is_booked=False
            ))
            created += 1

        cur += slot_duration

    db.commit()
    return {"message": f"Created {created} slots for {d}."}

@router.get("/{doctor_id}/availabilities")
def get_availabilities_mimic_frontend(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    real = db.query(models.DoctorAvailability).filter(
        models.DoctorAvailability.doctor_id == doctor_id
    ).all()

    real_dicts = [
        {
            "id": s.id,
            "doctor_id": s.doctor_id,
            "date": s.date.isoformat(),
            "start_time": s.start_time.isoformat(),
            "end_time": s.end_time.isoformat(),
            "is_booked": s.is_booked,
        }
        for s in real
    ]

    today = datetime.utcnow().date()
    seven_days = [today + timedelta(days=i) for i in range(7)]
    markers = []

    for d in seven_days:
        day_slots = [s for s in real if s.date == d]
        morning_exists = any((s.start_time >= MORNING_START and s.end_time <= MORNING_END) for s in day_slots)
        evening_exists = any((s.start_time >= EVENING_START and s.end_time <= EVENING_END) for s in day_slots)

        if morning_exists:
            markers.append({
                "id": None,
                "doctor_id": doctor_id,
                "date": d.isoformat(),
                "start_time": MORNING_START.isoformat(),
                "end_time": MORNING_END.isoformat(),
                "is_booked": False
            })
        if evening_exists:
            markers.append({
                "id": None,
                "doctor_id": doctor_id,
                "date": d.isoformat(),
                "start_time": EVENING_START.isoformat(),
                "end_time": EVENING_END.isoformat(),
                "is_booked": False
            })

    return real_dicts + markers

@router.delete("/{doctor_id}/availabilities")
def delete_availability_block(
    doctor_id: int,
    date: str,
    start_time: str,
    end_time: str,
    db: Session = Depends(get_db)
):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    d = date_cls.fromisoformat(date)
    st = time_cls.fromisoformat(start_time)
    et = time_cls.fromisoformat(end_time)

    slots = db.query(models.DoctorAvailability).filter(
        models.DoctorAvailability.doctor_id == doctor_id,
        models.DoctorAvailability.date == d,
        models.DoctorAvailability.start_time >= st,
        models.DoctorAvailability.end_time <= et
    ).all()

    if not slots:
        return {"message": "No slots found to delete", "deleted": 0}

    for s in slots:
        db.delete(s)
    db.commit()
    return {"message": f"Deleted {len(slots)} slots", "deleted": len(slots)}

@router.get("/{doctor_id}/appointments")
def get_appointments(doctor_id: int, db: Session = Depends(get_db)):
    """Return all appointments for a doctor including patient name"""

    appointments = (
        db.query(models.Appointment)
        .options(joinedload(models.Appointment.patient))  # 👈 join Patient
        .filter(models.Appointment.doctor_id == doctor_id)
        .all()
    )

    result = []
    for a in appointments:
        result.append({
            "id": a.id,
            "patient_id": a.patient_id,
            "patient_name": a.patient.patient_name if a.patient else None,
            "date": a.date,
            "time": a.time,
            "status": a.status,
        })

    return result

@router.get("/{doctor_id}/patients")
def get_assigned_patients(doctor_id: int, db: Session = Depends(get_db)):
   
    patients = (
        db.query(models.Patient)
        .join(models.Appointment, models.Patient.id == models.Appointment.patient_id)
        .filter(models.Appointment.doctor_id == doctor_id)
        .filter(models.Appointment.status != "completed")
        .distinct()
        .all()
    )
    return patients

@router.put("/{doctor_id}", response_model=schemas.DoctorOut)
def update_doctor_profile(doctor_id: int, data: schemas.DoctorUpdate, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    if data.doctor_name is not None:        # 👈 new line
        doctor.doctor_name = data.doctor_name
    if data.specialization is not None:
        doctor.specialization = data.specialization
    if data.experience is not None:
        doctor.experience = data.experience
    if data.department_id is not None:
        doctor.department_id = data.department_id

    db.commit()
    db.refresh(doctor)
    return doctor

# ====================================================
# 📝 PATIENT HISTORY
# ====================================================

@router.put("/patient-history/{patient_id}", response_model=schemas.PatientHistoryOut)
def upsert_patient_history(
    patient_id: int,
    data: schemas.PatientHistoryCreate,
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    history = (
        db.query(models.PatientHistory)
        .filter(models.PatientHistory.patient_id == patient_id)
        .first()
    )

    if history:
        history.visit_type = data.visit_type
        history.tests_done = data.tests_done
        history.diagnosis = data.diagnosis
        history.prescription = data.prescription
        history.medicines = data.medicines
        history.doctor_id = data.doctor_id
    else:
        history = models.PatientHistory(
            patient_id=patient_id,
            doctor_id=data.doctor_id,
            visit_type=data.visit_type,
            tests_done=data.tests_done,
            diagnosis=data.diagnosis,
            prescription=data.prescription,
            medicines=data.medicines
        )
        db.add(history)

    db.commit()
    db.refresh(history)
    return history


@router.post("/patient-history/{patient_id}", response_model=schemas.PatientHistoryOut)
def create_patient_history(
    patient_id: int,
    data: schemas.PatientHistoryCreate,
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    new_record = models.PatientHistory(
        patient_id=patient_id,
        doctor_id=data.doctor_id,
        visit_type=data.visit_type,
        tests_done=data.tests_done,
        diagnosis=data.diagnosis,
        prescription=data.prescription,
        medicines=data.medicines
    )
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record


@router.get("/patient-history/{patient_id}", response_model=list[schemas.PatientHistoryOut])
def get_patient_history_for_doctor(
    patient_id: int,
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    histories = (
        db.query(models.PatientHistory)
        .filter(models.PatientHistory.patient_id == patient_id)
        .order_by(models.PatientHistory.created_at.desc())
        .all()
    )
    if not histories:
        raise HTTPException(status_code=404, detail="No medical history found for this patient")

    return histories

@router.put("/appointments/{appointment_id}/complete")
def mark_appointment_complete(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appointment.status = "completed"
    db.commit()
    return {"message": "Appointment marked as complete"}


@router.put("/appointments/{appointment_id}/cancel")
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appointment.status = "cancelled"
    db.commit()
    return {"message": "Appointment cancelled"}

@router.get("/patients/{patient_id}", response_model=schemas.PatientOut)
def get_patient_by_id(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient
