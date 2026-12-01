# MedCore HMS — Receptionist Frontend

React + TypeScript frontend tailored directly to the existing Django REST Framework backend (`HPS`).

## Setup & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser (matches `CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]` in `core/settings.py`).

4. **Build for production:**
   ```bash
   npm run build
   ```

## Mapped Django Endpoints & Models
- **Auth:** `POST /login/`, `POST /logout/` (`Authorization: Token <token>`)
- **Patients:** `GET /patients/`, `POST /patients/create/`, `GET/PUT/PATCH/DELETE /patients/<patient_id>/`
  - Fields: `id`, `name`, `age`, `sex` (`"male"` | `"female"`), `phone`, `joined_at`
- **Doctors:** `GET /doctors/`, `POST /doctors/add/`, `GET/PUT/PATCH/DELETE /doctors/<doctor_id>/`
  - Fields: `id`, `name`, `phone`, `department` (`Cardiology`, `Pediatrics`, `Dermatology`, `Orthopedics`, `Ophthalmology`), `joined_at`
- **Appointments:** `GET /appointments/`, `POST /appointments/add/`, `GET/PUT/PATCH/DELETE /appointments/<appointment_id>/`
  - Fields: `doctor` (ID), `patient` (ID), `appointment_date` (`YYYY-MM-DD`), `appointment_time` (`HH:MM:SS`)
