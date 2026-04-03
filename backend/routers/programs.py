from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db.connection import execute_query

router = APIRouter(prefix="/programs", tags=["Programs"])

class ProgramBase(BaseModel):
    program_name: str
    type: str

@router.get("/")
def get_programs():
    # Fetch programs with enrollment count
    q = """
    SELECT p.*, (SELECT COUNT(*) FROM USER_PROGRAM up WHERE up.PROGRAM_ID = p.PROGRAM_ID) as ENROLLED_COUNT
    FROM WELLNESS_PROGRAM p
    """
    return execute_query(q)

@router.post("/")
def add_program(p: ProgramBase):
    q = "INSERT INTO WELLNESS_PROGRAM (program_name, type) VALUES (:program_name, :type)"
    execute_query(q, p.dict(), commit=True)
    return {"status": "Program created"}

@router.put("/{program_id}")
def update_program(program_id: int, p: ProgramBase):
    q = "UPDATE WELLNESS_PROGRAM SET program_name = :program_name, type = :type WHERE PROGRAM_ID = :id"
    params = p.dict()
    params['id'] = program_id
    execute_query(q, params, commit=True)
    return {"status": "Program updated"}

@router.delete("/{program_id}")
def delete_program(program_id: int):
    # CASCADE will handle USER_PROGRAM deletions
    q = "DELETE FROM WELLNESS_PROGRAM WHERE PROGRAM_ID = :1"
    execute_query(q, [program_id], commit=True)
    return {"status": "Program deleted"}

class EnrollmentRequest(BaseModel):
    user_id: int
    program_id: int

@router.post("/enroll")
def enroll(e: EnrollmentRequest):
    # Check if already enrolled - use positional binds for reliability
    check_q = "SELECT * FROM USER_PROGRAM WHERE USER_ID = :1 AND PROGRAM_ID = :2"
    if execute_query(check_q, [e.user_id, e.program_id]):
        raise HTTPException(status_code=400, detail="User already enrolled in this program")
    
    q = "INSERT INTO USER_PROGRAM (USER_ID, PROGRAM_ID) VALUES (:1, :2)"
    execute_query(q, [e.user_id, e.program_id], commit=True)
    return {"status": "Enrolled"}

@router.get("/enrollments")
def get_all_enrollments():
    q = """
    SELECT up.USER_ID, up.PROGRAM_ID, TO_CHAR(up.ENROLLMENT_DATE, 'YYYY-MM-DD') AS ENROLLMENT_DATE, 
           u.FIRST_NAME, u.LAST_NAME, p.PROGRAM_NAME
    FROM USER_PROGRAM up
    JOIN USERS u ON up.USER_ID = u.USER_ID
    JOIN WELLNESS_PROGRAM p ON up.PROGRAM_ID = p.PROGRAM_ID
    """
    return execute_query(q)

@router.get("/{program_id}/enrollments")
def get_program_enrollments(program_id: int):
    q = """
    SELECT up.USER_ID, TO_CHAR(up.ENROLLMENT_DATE, 'YYYY-MM-DD') AS ENROLLMENT_DATE, u.FIRST_NAME, u.LAST_NAME
    FROM USER_PROGRAM up
    JOIN USERS u ON up.USER_ID = u.USER_ID
    WHERE up.PROGRAM_ID = :id
    """
    return execute_query(q, {"id": program_id})

@router.delete("/enroll/{user_id}/{program_id}")
def unenroll(user_id: int, program_id: int):
    q = "DELETE FROM USER_PROGRAM WHERE USER_ID = :1 AND PROGRAM_ID = :2"
    execute_query(q, [user_id, program_id], commit=True)
    return {"status": "Unenrolled"}
