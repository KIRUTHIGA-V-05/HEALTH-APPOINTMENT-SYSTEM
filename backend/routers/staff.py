from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db.connection import execute_query

router = APIRouter(prefix="/staff", tags=["Staff"])

class StaffBase(BaseModel):
    name: str
    role: str
    salary: float
    phone: Optional[str] = None

@router.get("/")
def get_staff(): 
    q = """
    SELECT s.STAFF_ID, s.NAME, s.ROLE, s.SALARY,
           LISTAGG(p.PHONE_NO, ', ') WITHIN GROUP (ORDER BY p.PHONE_NO) as PHONES
    FROM HEALTH_STAFF s
    LEFT JOIN STAFF_PHONE p ON s.STAFF_ID = p.STAFF_ID
    GROUP BY s.STAFF_ID, s.NAME, s.ROLE, s.SALARY
    """
    return execute_query(q)

@router.post("/")
def add_staff(s: StaffBase):
    q = "INSERT INTO HEALTH_STAFF (name, role, salary) VALUES (:name, :role, :salary)"
    execute_query(q, {
        "name": s.name,
        "role": s.role,
        "salary": s.salary
    }, commit=True)
    
    res = execute_query("SELECT MAX(STAFF_ID) as ID FROM HEALTH_STAFF")
    staff_id = res[0]['ID']
    
    if s.phone:
        execute_query("INSERT INTO STAFF_PHONE (PHONE_NO, STAFF_ID) VALUES (:phone, :id)", 
                     {"phone": s.phone, "id": staff_id}, commit=True)
        
    return {"status": "Staff added", "staff_id": staff_id}

@router.put("/{staff_id}")
def update_staff(staff_id: int, s: StaffBase):
    q = """
    UPDATE HEALTH_STAFF 
    SET name = :name, role = :role, salary = :salary
    WHERE STAFF_ID = :id
    """
    execute_query(q, {
        "name": s.name,
        "role": s.role,
        "salary": s.salary,
        "id": staff_id
    }, commit=True)
    
    if s.phone:
        execute_query("DELETE FROM STAFF_PHONE WHERE STAFF_ID = :id", {"id": staff_id}, commit=True)
        execute_query("INSERT INTO STAFF_PHONE (PHONE_NO, STAFF_ID) VALUES (:phone, :id)", 
                     {"phone": s.phone, "id": staff_id}, commit=True)
        
    return {"status": "Staff updated"}

@router.delete("/{staff_id}")
def delete_staff(staff_id: int):
    execute_query("DELETE FROM HEALTH_STAFF WHERE STAFF_ID = :id", {"id": staff_id}, commit=True)
    return {"status": "Staff deleted"}
