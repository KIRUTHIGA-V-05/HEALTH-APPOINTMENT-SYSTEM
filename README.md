# Health Appointment System (Full-Stack DBMS Project)

This is a comprehensive full-stack Health Appointment System built with a focus on DBMS principles using Oracle 21c XE.

## Tech Stack
- **Database**: Oracle 21c XE (PL/SQL, Sequences, Triggers, Views)
- **Backend**: FastAPI (Python), cx_Oracle, JWT Auth
- **Frontend**: React 18, TailwindCSS, Recharts, Axios

## Prerequisites
- Docker and Docker Compose installed on your system.

## Getting Started

### 1. Run with Docker Compose
To build and start the entire system (Frontend, Backend, and Database), run:

```bash
docker-compose up --build
```

### 2. Accessing the services
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Oracle DB**: Port `1521` (User: `system`, Pass: `oracle`)

### 3. Database Initialization
The `oracle_init.sql` script is automatically executed when the database container starts for the first time. It creates all 10 tables, sequences, triggers, and populates seed data.

## Features
- **Dashboard**: KPI metrics and appointment trends.
- **Patient/Staff Management**: Secure CRUD operations.
- **Bookings**: Uses Oracle Stored Procedures (`book_appointment`).
- **Faculty View**: Specialized read-only view and dynamic table explorer.
- **JWT Security**: Role-based access (admin, faculty, staff, patient).

## Project Structure
- `/backend`: FastAPI source code and DB initialization scripts.
- `/frontend`: React source code with Tailwind styling.
- `docker-compose.yml`: Main orchestration file.
