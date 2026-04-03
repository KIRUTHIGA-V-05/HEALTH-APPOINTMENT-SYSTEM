from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db.connection import execute_query

router = APIRouter(prefix="/users", tags=["Users"])

class UserBase(BaseModel):
    first_name: str
    mid_name: Optional[str] = None
    last_name: str
    dob: str  # Expected as YYYY-MM-DD
    phone: Optional[str] = None

@router.get("/")
def get_users(): 
    q = """
    SELECT u.USER_ID, u.first_name, u.mid_name, u.last_name, d.DOB, d.AGE,
           LISTAGG(p.PHONE_NO, ', ') WITHIN GROUP (ORDER BY p.PHONE_NO) as PHONES
    FROM USERS u
    JOIN USER_AGE_VIEW d ON u.USER_ID = d.USER_ID
    LEFT JOIN USER_PHONE p ON u.USER_ID = p.USER_ID
    GROUP BY u.USER_ID, u.first_name, u.mid_name, u.last_name, d.DOB, d.AGE
    """
    return execute_query(q)

@router.get("/with-age")
def get_users_age():
    # This endpoint is now redundant or can just call get_users()
    return get_users()

@router.post("/")
def add_user(u: UserBase):
    # Insert main user data
    q_user = "INSERT INTO USERS (first_name, mid_name, last_name) VALUES (:first_name, :mid_name, :last_name)"
    execute_query(q_user, {
        "first_name": u.first_name,
        "mid_name": u.mid_name,
        "last_name": u.last_name
    }, commit=True)
    
    # Get the new User ID
    res = execute_query("SELECT MAX(USER_ID) as ID FROM USERS")
    user_id = res[0]['ID']
    
    # Insert DOB into separate table
    execute_query("INSERT INTO USER_DOB (USER_ID, DOB) VALUES (:id, TO_DATE(:dob, 'YYYY-MM-DD'))", 
                 {"id": user_id, "dob": u.dob}, commit=True)
    
    if u.phone:
        execute_query("INSERT INTO USER_PHONE (PHONE_NO, USER_ID) VALUES (:phone, :id)", {"phone": u.phone, "id": user_id}, commit=True)
        
    return {"status": "User added", "user_id": user_id}

@router.put("/{user_id}")
def update_user(user_id: int, u: UserBase):
    # Update main user data
    q_user = """
    UPDATE USERS 
    SET first_name = :first_name, mid_name = :mid_name, last_name = :last_name
    WHERE USER_ID = :id
    """
    execute_query(q_user, {
        "first_name": u.first_name,
        "mid_name": u.mid_name,
        "last_name": u.last_name,
        "id": user_id
    }, commit=True)
    
    # Update DOB in separate table
    execute_query("UPDATE USER_DOB SET DOB = TO_DATE(:dob, 'YYYY-MM-DD') WHERE USER_ID = :id", 
                 {"dob": u.dob, "id": user_id}, commit=True)
    
    if u.phone:
        execute_query("DELETE FROM USER_PHONE WHERE USER_ID = :id", {"id": user_id}, commit=True)
        execute_query("INSERT INTO USER_PHONE (PHONE_NO, USER_ID) VALUES (:phone, :id)", {"phone": u.phone, "id": user_id}, commit=True)
        
    return {"status": "User updated"}

@router.delete("/{user_id}")
def delete_user(user_id: int):
    # Cascade handles related tables (USER_PHONE, APPOINTMENT, etc.)
    q = "DELETE FROM USERS WHERE USER_ID = :id"
    execute_query(q, {"id": user_id}, commit=True)
    return {"status": "User deleted"}
