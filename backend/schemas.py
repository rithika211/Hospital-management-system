from pydantic import BaseModel, EmailStr, Field
from datetime import date, time
from typing import Optional, List, Union
from enum import Enum as PyEnum
from datetime import datetime


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: str


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str
    is_blacklisted: bool

    class Config:
        orm_mode = True


class DepartmentBase(BaseModel):
    name: str


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentOut(DepartmentBase):
    id: int

    class Config:
        from_attributes = True


class DoctorBase(BaseModel):
    doctor_name: str  
    specialization: Optional[str] = None
    experience: Optional[str] = None
    department_id: Optional[int] = None

class DoctorUpdate(BaseModel):
    doctor_name: Optional[str] = None 
    specialization: Optional[str] = None
    experience: Optional[str] = None
    department_id: Optional[int] = None

class DoctorCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    doctor_name: str
    specialization: str
    experience: str
    department_id: Optional[Union[int, None]] = None

class DoctorOut(DoctorBase):
    id: int
    user: UserOut
    department: Optional[DepartmentOut]

    class Config:
        from_attributes = True


class PatientBase(BaseModel):
    patient_name: str 
    age: int
    gender: Optional[str] = None


class PatientCreate(PatientBase):
    user_id: int


class PatientOut(PatientBase):
    id: int
    user: UserOut

    class Config:
        from_attributes = True

class PatientUpdate(BaseModel):
    patient_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None

class DoctorAvailabilityBase(BaseModel):
    date: date
    start_time: time
    end_time: time


class DoctorAvailabilityCreate(DoctorAvailabilityBase):
    doctor_id: int


class DoctorAvailabilityOut(DoctorAvailabilityBase):
    id: int
    is_booked: bool

    class Config:
        from_attributes = True


class AppointmentStatusEnum(PyEnum):
    scheduled = "scheduled"
    cancelled = "cancelled"
    completed = "completed"


class AppointmentBase(BaseModel):
    date: date
    time: time
    doctor_id: int
    patient_id: int
    status: AppointmentStatusEnum = AppointmentStatusEnum.scheduled


class AppointmentCreate(AppointmentBase):
    doctor_id: int
    patient_id: int
    date: date
    time: time
    status: Optional[str] = "scheduled"


class AppointmentOut(AppointmentBase):
    id: int
    doctor_id: int
    patient_id: int
    date: date
    time: time
    status: str
    

    class Config:
        orm_mode = True


class PatientHistoryBase(BaseModel):
    visit_type: Optional[str] = None
    tests_done: Optional[str] = None
    diagnosis: Optional[str] = None
    prescription: Optional[str] = None
    medicines: Optional[str] = None
    patient_id: int


class PatientHistoryCreate(BaseModel):
    visit_type: Optional[str] = None
    tests_done: Optional[str] = None
    diagnosis: Optional[str] = None
    prescription: Optional[str] = None
    medicines: Optional[str] = None
    patient_id: int
    doctor_id: Optional[int] = None

class PatientHistoryOut(BaseModel):
    id: int
    visit_type: Optional[str]
    tests_done: Optional[str]
    diagnosis: Optional[str]
    prescription: Optional[str]
    medicines: Optional[str]
    patient_id: int
    doctor_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True   
