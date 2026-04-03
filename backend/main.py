from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import users, staff, appointments, programs, diagnosis, faculty

app = FastAPI(title="Health Appointment System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(staff.router)
app.include_router(appointments.router)
app.include_router(programs.router)
app.include_router(diagnosis.router)
app.include_router(faculty.router)

@app.get("/")
def home(): return {"status": "Health Appointment System API is running"}
