from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, Doctor, Patient
from utils.password_hashing import hash_password
from schemas import UserOut, DoctorOut, PatientOut, UserCreate
from utils.jwt_handler import verify_token as decode_access_token
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token or expired session")
    username = payload.get("sub")
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

router = APIRouter(prefix="/profile", tags=["Profile"])


# --- Dependency to get current user from JWT ---
#def get_current_user(token: str = Depends(decode_access_token), db: Session = Depends(get_db)):
#    if not token:
#        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token or expired session")
#
#    username = token.get("sub")
#    user = db.query(User).filter(User.username == username).first()
#    if not user:
#        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
#    return user


# ---  View current user's profile ---
@router.get("/me", response_model=UserOut)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


# ---  Update current user's profile ---
@router.put("/me", response_model=UserOut)
def update_my_profile(updated_data: UserCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Allow updating username, email, password (optional)
    if updated_data.username:
        current_user.username = updated_data.username
    if updated_data.email:
        current_user.email = updated_data.email
    if updated_data.password:
        current_user.password = hash_password(updated_data.password)  # ⚠ hash before saving if using plaintext form
    if updated_data.role:
        current_user.role = updated_data.role

    db.commit()
    db.refresh(current_user)
    return current_user


# ---  Doctor updates his professional info ---
@router.put("/doctor", response_model=DoctorOut)
def update_doctor_profile(
    doctor_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can update doctor info")

    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    if "specialization" in doctor_data:
        doctor.specialization = doctor_data["specialization"]
    if "experience" in doctor_data:
        doctor.experience = doctor_data["experience"]
    if "department_id" in doctor_data:
        doctor.department_id = doctor_data["department_id"]

    db.commit()
    db.refresh(doctor)
    return doctor


# --- Patient updates age/gender ---
@router.put("/patient", response_model=PatientOut)
def update_patient_profile(
    patient_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can update their profile")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    if "age" in patient_data:
        patient.age = patient_data["age"]
    if "gender" in patient_data:
        patient.gender = patient_data["gender"]

    db.commit()
    db.refresh(patient)
    return patient
