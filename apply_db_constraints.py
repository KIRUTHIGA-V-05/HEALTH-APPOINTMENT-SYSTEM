import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from backend.db.connection import pool

def apply_constraints():
    conn = pool.acquire()
    cursor = conn.cursor()
    
    constraints = [
        # Drop existing constraints first if rerunning
        ("ALTER TABLE USERS DROP CONSTRAINT chk_dob", True),
        ("ALTER TABLE USERS DROP CONSTRAINT chk_dob_min", True),
        ("ALTER TABLE USER_PHONE DROP CONSTRAINT chk_user_phone_len", True),
        ("ALTER TABLE STAFF_PHONE DROP CONSTRAINT chk_staff_phone_len", True),
        ("ALTER TABLE HEALTH_STAFF DROP CONSTRAINT chk_salary_max", True),
        ("ALTER TABLE APPOINTMENT DROP CONSTRAINT chk_appt_date", True),
        ("ALTER TABLE HEALTH_STAFF DROP CONSTRAINT chk_role", True),
        ("ALTER TABLE WELLNESS_PROGRAM DROP CONSTRAINT chk_prog_type", True),
        
        # 1. DOB cannot be in the future
        ("ALTER TABLE USERS ADD CONSTRAINT chk_dob CHECK (DOB <= SYSDATE)", False),
        
        # 2. DOB must be realistic
        ("ALTER TABLE USERS ADD CONSTRAINT chk_dob_min CHECK (DOB >= DATE '1900-01-01')", False),
        
        # 3. Phone number must be exactly 10 digits
        ("ALTER TABLE USER_PHONE ADD CONSTRAINT chk_user_phone_len CHECK (REGEXP_LIKE(PHONE_NO, '^[0-9]{10}$'))", False),
        ("ALTER TABLE STAFF_PHONE ADD CONSTRAINT chk_staff_phone_len CHECK (REGEXP_LIKE(PHONE_NO, '^[0-9]{10}$'))", False),
        
        # 4. Salary must be positive and realistic -> assuming positive is already chk_salary, just adding max
        ("ALTER TABLE HEALTH_STAFF ADD CONSTRAINT chk_salary_max CHECK (salary <= 10000000)", False),
        
        # 5. Appointment date must not be in the past
        ("ALTER TABLE APPOINTMENT ADD CONSTRAINT chk_appt_date CHECK (appt_date >= TRUNC(SYSDATE))", False),
        
        # 6. Role must only be Doctor or Counselor
        ("ALTER TABLE HEALTH_STAFF ADD CONSTRAINT chk_role CHECK (role IN ('Doctor', 'Counselor'))", False),
        
        # 7. Program type must be valid
        ("ALTER TABLE WELLNESS_PROGRAM ADD CONSTRAINT chk_prog_type CHECK (type IN ('Physical', 'Mental', 'Nutritional', 'Social'))", False)
    ]
    
    for stmt, ignore_error in constraints:
        try:
            print(f"Executing: {stmt}")
            cursor.execute(stmt)
        except Exception as e:
            if not ignore_error:
                print(f"Error executing {stmt}: {e}")
            else:
                pass # Ignoring drop errors if constraint doesn't exist
                
    conn.commit()
    print("Constraints applied.")
    cursor.close()
    pool.release(conn)

if __name__ == "__main__":
    apply_constraints()
