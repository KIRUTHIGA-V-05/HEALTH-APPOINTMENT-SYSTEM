from fastapi import APIRouter, HTTPException
from db.connection import execute_query, call_procedure
from datetime import datetime

router = APIRouter(prefix="/appointments", tags=["Appointments"])

@router.get("/")
def get_appointments():
    query = """
    SELECT 
        a.APPOINTMENT_ID, 
        TO_CHAR(a."DATE", 'YYYY-MM-DD') AS "DATE", 
        TO_CHAR(a."TIME", 'HH24:MI') AS "TIME", 
        a.USER_ID, 
        a.STAFF_ID,
        u.FIRST_NAME || ' ' || u.LAST_NAME as PATIENT_NAME,
        s.NAME as STAFF_NAME
    FROM APPOINTMENT a
    JOIN USERS u ON a.USER_ID = u.USER_ID
    JOIN HEALTH_STAFF s ON a.STAFF_ID = s.STAFF_ID
    ORDER BY a."DATE" DESC, a."TIME" DESC
    """
    return execute_query(query)

@router.post("/")
def book_appt(a: dict):
    try:
        # a: user_id, staff_id, date, time
        d = datetime.strptime(a['date'], '%Y-%m-%d').date()
        t = datetime.strptime(f"{a['date']} {a['time']}", '%Y-%m-%d %H:%M')
        call_procedure("book_appointment", [a['user_id'], a['staff_id'], d, t])
        return {"status": "Appointment booked"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{appointment_id}")
def update_appt(appointment_id: int, a: dict):
    try:
        query = """
        UPDATE APPOINTMENT 
        SET "DATE"=TO_DATE(:1,'YYYY-MM-DD'), 
            "TIME"=TO_TIMESTAMP(:2,'YYYY-MM-DD HH24:MI'), 
            USER_ID=:3, 
            STAFF_ID=:4 
        WHERE APPOINTMENT_ID=:5
        """
        datetime_str = f"{a['date']} {a['time']}"
        execute_query(query, [a['date'], datetime_str, a['user_id'], a['staff_id'], appointment_id], commit=True)
        return {"status": "Appointment updated"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{appointment_id}")
def delete_appointment(appointment_id: int):
    try:
        execute_query("DELETE FROM APPOINTMENT WHERE APPOINTMENT_ID = :1", [appointment_id], commit=True)
        return {"status": "Appointment deleted"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
