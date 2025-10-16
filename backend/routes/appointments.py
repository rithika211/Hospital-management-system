from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/appointments", tags=["Appointments"])

@router.get("/")
def get_all_appointments(db: Session = Depends(get_db)):
    return db.query(models.Appointment).all()
