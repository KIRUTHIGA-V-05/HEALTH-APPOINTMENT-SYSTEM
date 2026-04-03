import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    print("Checking DIAGNOSIS table:")
    res = execute_query("SELECT * FROM DIAGNOSIS")
    print(f"Total records: {len(res)}")
    for r in res:
        print(r)
        
    print("\nAttempting the joined query from the router:")
    q = """
    SELECT d.*, u.FIRST_NAME || ' ' || u.LAST_NAME as PATIENT_NAME, 
           s.NAME as STAFF_NAME, a.APPT_DATE
    FROM DIAGNOSIS d
    JOIN USERS u ON d.USER_ID = u.USER_ID
    JOIN HEALTH_STAFF s ON d.STAFF_ID = s.STAFF_ID
    JOIN APPOINTMENT a ON d.APPOINTMENT_ID = a.APPOINTMENT_ID
    """
    res_joined = execute_query(q)
    print(f"Total joined records: {len(res_joined)}")
    for r in res_joined:
        print(r)

except Exception as e:
    print(f"Error: {e}")
