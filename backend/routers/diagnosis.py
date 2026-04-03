from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db.connection import execute_query

router = APIRouter(prefix="/diagnosis", tags=["Diagnosis"])

class DiagnosisBase(BaseModel):
    appointment_id: int
    staff_id: int
    user_id: int
    description: str
    report: Optional[str] = None

@router.get("/")
def get_all_diagnosis():
    # We must CAST the CLOB description to VARCHAR2 for JSON serialization
    q = """
    SELECT d.APPOINTMENT_ID, d.STAFF_ID, d.USER_ID, 
           CAST(d.description AS VARCHAR2(500)) as DESCRIPTION, 
           d.report as REPORT,
           u.FIRST_NAME || ' ' || u.LAST_NAME as PATIENT_NAME, 
           s.NAME as STAFF_NAME, a."DATE"
    FROM DIAGNOSIS d
    LEFT JOIN USERS u ON d.USER_ID = u.USER_ID
    LEFT JOIN HEALTH_STAFF s ON d.STAFF_ID = s.STAFF_ID
    LEFT JOIN APPOINTMENT a ON d.APPOINTMENT_ID = a.APPOINTMENT_ID
    """
    return execute_query(q)

@router.get("/{appt_id}")
def get_diag(appt_id: int): 
    return execute_query("SELECT * FROM DIAGNOSIS WHERE APPOINTMENT_ID = :1", [appt_id])

@router.post("/")
def add_diag(d: DiagnosisBase):
    q = "INSERT INTO DIAGNOSIS (APPOINTMENT_ID, STAFF_ID, USER_ID, description, report) VALUES (:appointment_id, :staff_id, :user_id, :description, :report)"
    execute_query(q, d.dict(), commit=True)
    return {"status": "Diagnosis added"}

@router.put("/{appt_id}/{staff_id}/{user_id}")
def update_diag(appt_id: int, staff_id: int, user_id: int, d: DiagnosisBase):
    q = """
    UPDATE DIAGNOSIS 
    SET description = :1, report = :2 
    WHERE APPOINTMENT_ID = :3 AND STAFF_ID = :4 AND USER_ID = :5
    """
    execute_query(q, [d.description, d.report, appt_id, staff_id, user_id], commit=True)
    return {"status": "Diagnosis updated"}

@router.delete("/{appt_id}/{staff_id}/{user_id}")
def delete_diag(appt_id: int, staff_id: int, user_id: int):
    q = "DELETE FROM DIAGNOSIS WHERE APPOINTMENT_ID = :1 AND STAFF_ID = :2 AND USER_ID = :3"
    execute_query(q, [appt_id, staff_id, user_id], commit=True)
    return {"status": "Diagnosis deleted"}
