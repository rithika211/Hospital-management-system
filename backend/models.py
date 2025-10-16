import enum
from sqlalchemy import Column, Integer, String, ForeignKey, Date, Time, Text, Enum, Boolean, DateTime
from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy import String
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(String)  # admin, doctor, patient
    is_blacklisted = Column(Boolean, default=False)

    doctor = relationship("Doctor", back_populates="user", uselist=False)
    patient = relationship("Patient", back_populates="user", uselist=False)

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    doctors = relationship("Doctor", back_populates="department")


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    doctor_name = Column(String, nullable=False)  
    specialization = Column(String)
    experience = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"))

    department_id = Column(Integer, ForeignKey("departments.id"))
    department = relationship("Department", back_populates="doctors")

    user = relationship("User", back_populates="doctor")
    availabilities = relationship("DoctorAvailability", back_populates="doctor")
    appointments = relationship("Appointment", back_populates="doctor")
    histories = relationship("PatientHistory", back_populates="doctor")


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_name = Column(String, nullable=False) 
    age = Column(Integer)
    gender = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"))

    user = relationship("User", back_populates="patient")
    histories = relationship("PatientHistory", back_populates="patient", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="patient")

class DoctorAvailability(Base):
    __tablename__ = "doctor_availability"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    date = Column(Date)
    start_time = Column(Time)
    end_time = Column(Time)
    is_booked = Column(Boolean, default=False)

    doctor = relationship("Doctor", back_populates="availabilities")


class AppointmentStatus(enum.Enum):
    scheduled = "scheduled"
    cancelled = "cancelled"
    completed = "completed"


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date)
    time = Column(Time)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    patient_id = Column(Integer, ForeignKey("patients.id"))
    status = Column(String, default='scheduled')

    patient = relationship("Patient", back_populates="appointments")  
    doctor = relationship("Doctor", back_populates="appointments")  

class PatientHistory(Base):
    __tablename__ = "patient_history"

    id = Column(Integer, primary_key=True, index=True)
    visit_type = Column(String, nullable=True)
    tests_done = Column(String, nullable=True)
    diagnosis = Column(Text, nullable=True)
    prescription = Column(Text, nullable=True)
    medicines = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    
    patient = relationship("Patient", back_populates="histories")
    doctor = relationship("Doctor", back_populates="histories")
