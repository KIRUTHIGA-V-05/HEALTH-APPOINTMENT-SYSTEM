import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    print("Checking WELLNESS_PROGRAM table:")
    progs = execute_query("SELECT * FROM WELLNESS_PROGRAM")
    for p in progs:
        print(p)
        
    print("\nChecking USERS table (first 5):")
    users = execute_query("SELECT USER_ID, FIRST_NAME, LAST_NAME FROM USERS FETCH NEXT 5 ROWS ONLY")
    for u in users:
        print(u)
        
    print("\nChecking USER_PROGRAM table:")
    enrollments = execute_query("SELECT * FROM USER_PROGRAM")
    print(f"Total enrollment records: {len(enrollments)}")
    for e in enrollments:
        print(e)

except Exception as e:
    print(f"Error: {e}")
