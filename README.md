# 🏥 Hospital Management System

A full-stack Hospital Management System built to streamline patient appointments, doctor availability, and administrative operations.  
This project is designed with **role-based dashboards** for Admins, Doctors, and Patients, ensuring a smooth and secure healthcare workflow.

---

## 🚀 Features

### 👨‍⚕️ Admin Dashboard
- Add, update, or remove doctors.
- View registered patients.
- Manage appointment history and patient details.
- Centralized control over hospital operations.

### 🩺 Doctor Dashboard
- View upcoming patient appointments.
- Update patient history (diagnosis, tests, prescriptions).
- Manage personal availability schedules for patients to book.
- Secure access with role-based authentication.

### 🧑‍💻 Patient Dashboard
- Register/login and manage personal profiles.
- Book and cancel appointments based on doctor availability.
- Search doctors by department or specialization.

---

## 🧰 Tech Stack

### Frontend
- ⚡ [React (Vite)](https://vitejs.dev/) – Fast and modern frontend development
- 🧭 [React Router](https://reactrouter.com/) – Routing and navigation
- 🪄 Tailwind CSS *(or CSS)* – Clean and responsive UI

### Backend
- 🐍 [FastAPI](https://fastapi.tiangolo.com/) – High-performance Python backend
- 🗃️ [PostgreSQL](https://www.postgresql.org/) – Relational database
- 🔐 [JWT Authentication](https://jwt.io/) – Secure role-based access control

---

## 🧭 System Flow

- **Login / Register:** Patients register or login. Admin and Doctors have pre-registered accounts.
- **Admin:** Adds doctors and manages patients.
- **Doctors:** Update patient history and set availability for appointments.
- **Patients:** Browse doctors, check availability, and book or cancel appointments.
- **Security:** All routes are protected using JWT tokens.

---

## 🗂️ Project Structure

