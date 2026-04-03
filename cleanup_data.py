import oracledb
import os
from dotenv import load_dotenv

load_dotenv(os.path.join("backend", ".env"))

user = os.getenv("ORACLE_USER")
password = os.getenv("ORACLE_PASS")
dsn = os.getenv("ORACLE_DSN")

try:
    connection = oracledb.connect(user=user, password=password, dsn=dsn)
    cursor = connection.cursor()

    # Clean up users
    print("Cleaning Users DOB...")
    cursor.execute("UPDATE USERS SET DOB = DATE '1990-01-01' WHERE DOB < DATE '1900-01-01' OR DOB > SYSDATE")
    
    # Clean up phones
    print("Cleaning User/Staff Phones...")
    cursor.execute("DELETE FROM USER_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]{10}$')")
    cursor.execute("DELETE FROM STAFF_PHONE WHERE NOT REGEXP_LIKE(PHONE_NO, '^[0-9]{10}$')")

    print("Cleaning Staff Salary...")
    cursor.execute("UPDATE HEALTH_STAFF SET salary = 1000000 WHERE salary > 10000000 OR salary <= 0")

    print("Cleaning Appointments...")
    # Since appointments might be referenced by Diagnosis, we might need to delete diagnosis first
    cursor.execute("DELETE FROM DIAGNOSIS WHERE APPOINTMENT_ID IN (SELECT APPOINTMENT_ID FROM APPOINTMENT WHERE appt_date < TRUNC(SYSDATE))")
    cursor.execute("DELETE FROM APPOINTMENT WHERE appt_date < TRUNC(SYSDATE)")
    
    print("Cleaning Programs...")
    cursor.execute("UPDATE WELLNESS_PROGRAM SET type = 'Physical' WHERE type NOT IN ('Physical', 'Mental', 'Nutritional', 'Social')")

    connection.commit()
    print("Data cleaned successfully.")
except Exception as e:
    print(f"Error during cleanup: {e}")
finally:
    if 'connection' in locals():
        connection.close()
