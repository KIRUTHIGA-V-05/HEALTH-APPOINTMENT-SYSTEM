from fastapi import APIRouter, HTTPException
from db.connection import execute_query

router = APIRouter(prefix="/faculty", tags=["Faculty"])

# Specific project tables to show
PROJECT_TABLES = [
    "USERS", "USER_DOB", "HEALTH_STAFF", "APPOINTMENT", "DIAGNOSIS",
    "WELLNESS_PROGRAM", "USER_PROGRAM", "USER_PHONE", "STAFF_PHONE"
]

@router.get("/tables")
def get_tables():
    results = []
    for table in PROJECT_TABLES:
        try:
            # Get actual row count for each table
            count_res = execute_query(f"SELECT COUNT(*) as TOTAL FROM {table}")
            num_rows = count_res[0]['TOTAL'] if count_res else 0
            results.append({"TABLE_NAME": table, "NUM_ROWS": num_rows})
        except Exception:
            results.append({"TABLE_NAME": table, "NUM_ROWS": "N/A"})
    return results

@router.get("/view/{table_name}")
def view_table(table_name: str, page: int = 1, limit: int = 10):
    if table_name.upper() not in PROJECT_TABLES:
        raise HTTPException(status_code=400, detail="Table not authorized for view")
    
    offset = (page - 1) * limit
    if table_name.upper() == "DIAGNOSIS":
        q = f"SELECT APPOINTMENT_ID, STAFF_ID, USER_ID, CAST(description AS VARCHAR2(500)) AS description, report FROM DIAGNOSIS OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY"
    elif table_name.upper() == "USER_DOB":
        q = f"SELECT USER_ID, TO_CHAR(DOB, 'YYYY-MM-DD') AS DOB, TRUNC(MONTHS_BETWEEN(SYSDATE, DOB)/12) AS AGE FROM USER_DOB OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY"
    elif table_name.upper() == "APPOINTMENT":
        q = f"SELECT APPOINTMENT_ID, TO_CHAR(\"DATE\", 'YYYY-MM-DD') AS \"DATE\", TO_CHAR(\"TIME\", 'HH24:MI') AS \"TIME\", USER_ID, STAFF_ID FROM APPOINTMENT OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY"
    elif table_name.upper() == "USER_PROGRAM":
        q = f"SELECT USER_ID, PROGRAM_ID, TO_CHAR(enrollment_date, 'YYYY-MM-DD') AS ENROLLMENT_DATE FROM USER_PROGRAM OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY"
    else:
        q = f"SELECT * FROM {table_name} OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY"
    return execute_query(q, [offset, limit])

@router.get("/seed")
def seed_data():
    try:
        # Seed Users
        execute_query("INSERT INTO USERS (first_name, last_name, DOB) VALUES ('John', 'Doe', DATE '1990-01-01')", commit=True)
        execute_query("INSERT INTO USERS (first_name, last_name, DOB) VALUES ('Jane', 'Smith', DATE '1995-06-15')", commit=True)
        
        # Seed Programs
        execute_query("INSERT INTO WELLNESS_PROGRAM (program_name, type) VALUES ('Yoga', 'Physical')", commit=True)
        execute_query("INSERT INTO WELLNESS_PROGRAM (program_name, type) VALUES ('Mental Health', 'Mental')", commit=True)
        
        # Seed Appointment (Assumes at least one user and staff exist)
        # We use a subquery to find a user and staff for the appointment
        query_appt = """
        INSERT INTO APPOINTMENT (appt_date, appt_time, USER_ID, STAFF_ID) 
        SELECT DATE '2024-03-03', TIMESTAMP '2024-03-03 10:00:00', u.USER_ID, s.STAFF_ID 
        FROM USERS u, HEALTH_STAFF s 
        WHERE u.last_name='Doe' AND ROWNUM=1
        """
        execute_query(query_appt, commit=True)
        
        return {"status": "Database seeded successfully with sample records"}
    except Exception as e:
        return {"status": "Error seeding data", "detail": str(e)}
