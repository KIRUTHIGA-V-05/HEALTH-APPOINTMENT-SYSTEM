import os
from dotenv import load_dotenv
import oracledb

load_dotenv(r"d:\Projects\dbms project\health-appointment-system\backend\.env")

user = os.getenv("ORACLE_USER")
password = os.getenv("ORACLE_PASS")
dsn = os.getenv("ORACLE_DSN")

try:
    with oracledb.connect(user=user, password=password, dsn=dsn) as connection:
        with connection.cursor() as cursor:
            print("Step 1: Updating book_appointment stored procedure...")
            cursor.execute("""
                CREATE OR REPLACE PROCEDURE book_appointment (
                    p_user_id IN NUMBER, 
                    p_staff_id IN NUMBER, 
                    p_date IN DATE, 
                    p_time IN TIMESTAMP
                ) AS 
                BEGIN 
                    INSERT INTO APPOINTMENT ("DATE", "TIME", USER_ID, STAFF_ID) 
                    VALUES (p_date, p_time, p_user_id, p_staff_id); 
                    COMMIT; 
                END;
            """)
            connection.commit()
            print("Stored procedure updated successfully!")
            
except Exception as e:
    print(f"Error updating stored procedure: {e}")
