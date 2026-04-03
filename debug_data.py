import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    print("USER_PHONE records:")
    res = execute_query("SELECT * FROM USER_PHONE")
    for r in res:
        print(f"  {r}")
        
    print("\nSTAFF_PHONE records:")
    res = execute_query("SELECT * FROM STAFF_PHONE")
    for r in res:
        print(f"  {r}")
        
    print("\nHEALTH_STAFF records with SALARY <= 0:")
    res = execute_query("SELECT STAFF_ID, NAME, SALARY FROM HEALTH_STAFF WHERE SALARY <= 0")
    for r in res:
        print(f"  {r}")

except Exception as e:
    print(f"Error: {e}")
