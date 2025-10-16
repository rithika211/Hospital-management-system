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

## 🧪 Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/hospital-management-system.git
cd hospital-management-system
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate       # (or venv\Scripts\activate on Windows)
pip install -r requirements.txt
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Database Setup
- Create a PostgreSQL database.
- Update the `DATABASE_URL` in your FastAPI `.env` file.
- Run migrations or initialize the schema.

---

## 🔐 Authentication
- JWT tokens are generated on login and attached to protected routes.
- Different roles (Admin, Doctor, Patient) have separate permissions and dashboards.

---

## 📸 UI Overview
- Login & Registration
- Admin Dashboard (Manage doctors & appointments)
- Doctor Dashboard (Patient history & availability)
- Patient Dashboard (Book appointments & view history)

---

## 🏁 Future Improvements
- Email notifications for appointments.
- Real-time updates with WebSockets.
- Integration with hospital billing systems.
- Dark mode and mobile optimization.

---

## 🤝 Contributing
Feel free to fork the repository, make changes, and submit pull requests. Contributions are always welcome!

---

## 🪪 License
This project is licensed under the **MIT License**.

---

## ✨ Author
**Gopidi Rithika Reddy** 
📧 rithikareddy00000@gmail.com  
🌐 [GitHub](https://github.com/rithika211)

