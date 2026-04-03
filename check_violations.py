import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    print("Checking USER_PHONE for non-numeric data:")
    res1 = execute_query("SELECT PHONE_NO FROM USER_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')")
    print(res1)
    
    print("\nChecking STAFF_PHONE for non-numeric data:")
    res2 = execute_query("SELECT PHONE_NO FROM STAFF_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')")
    print(res2)

    print("\nChecking HEALTH_STAFF for non-positive salary:")
    res3 = execute_query("SELECT STAFF_ID, NAME, SALARY FROM HEALTH_STAFF WHERE SALARY <= 0")
    print(res3)

except Exception as e:
    print(f"Error: {e}")
