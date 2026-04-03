import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    # 1. Clean up HEALTH_STAFF
    print("Fixing HEALTH_STAFF salaries...")
    # Using execute_query with commit=True
    execute_query("UPDATE HEALTH_STAFF SET salary = 50000 WHERE salary <= 0 OR salary IS NULL", commit=True)
    
    # Verify it fixed it
    res = execute_query("SELECT COUNT(*) as C FROM HEALTH_STAFF WHERE salary <= 0")
    print(f"Violations left in HEALTH_STAFF: {res[0]['C']}")

    # 2. Clean up USER_PHONE
    print("Cleaning up USER_PHONE...")
    # First, strip non-digits.
    execute_query("UPDATE USER_PHONE SET PHONE_NO = REGEXP_REPLACE(PHONE_NO, '[^0-9]', '')", commit=True)
    # Then delete if it's empty or doesn't match the regex (empty strings are NULL in Oracle)
    execute_query("DELETE FROM USER_PHONE WHERE PHONE_NO IS NULL OR NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')", commit=True)
    
    # 3. Clean up STAFF_PHONE
    print("Cleaning up STAFF_PHONE...")
    execute_query("UPDATE STAFF_PHONE SET PHONE_NO = REGEXP_REPLACE(PHONE_NO, '[^0-9]', '')", commit=True)
    execute_query("DELETE FROM STAFF_PHONE WHERE PHONE_NO IS NULL OR NOT REGEXP_LIKE(PHONE_NO, '^[0-9]+$')", commit=True)

    # 4. Apply Constraints
    constraints = [
        "ALTER TABLE USER_PHONE ADD CONSTRAINT chk_user_phone CHECK (REGEXP_LIKE(PHONE_NO, '^[0-9]+$'))",
        "ALTER TABLE STAFF_PHONE ADD CONSTRAINT chk_staff_phone CHECK (REGEXP_LIKE(PHONE_NO, '^[0-9]+$'))",
        "ALTER TABLE HEALTH_STAFF ADD CONSTRAINT chk_salary CHECK (salary > 0)"
    ]

    for sql in constraints:
        try:
            print(f"Executing: {sql}")
            execute_query(sql, commit=True)
            print("Success!")
        except Exception as e:
            err_msg = str(e).lower()
            if "name is already used" in err_msg or "already exists" in err_msg or "955" in err_msg:
                print("Constraint already exists, skipping.")
            else:
                print(f"Error: {e}")

except Exception as e:
    print(f"Error during final fix: {e}")
    import traceback
    traceback.print_exc()
