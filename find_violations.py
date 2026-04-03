import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    print("Finding USER_PHONE violations:")
    res = execute_query("SELECT PHONE_NO, USER_ID FROM USER_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')")
    for r in res:
        print(f"  Violation in USER_PHONE: {r}")
        
    print("\nFinding STAFF_PHONE violations:")
    res = execute_query("SELECT PHONE_NO, STAFF_ID FROM STAFF_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')")
    for r in res:
        print(f"  Violation in STAFF_PHONE: {r}")
        
    print("\nFinding HEALTH_STAFF violations (SALARY <= 0):")
    res = execute_query("SELECT STAFF_ID, NAME, SALARY FROM HEALTH_STAFF WHERE SALARY <= 0")
    for r in res:
        print(f"  Violation in HEALTH_STAFF: {r}")

except Exception as e:
    print(f"Error: {e}")
