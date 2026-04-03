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
            print("Step 1: Renaming appt_date to date in APPOINTMENT...")
            try:
                cursor.execute("ALTER TABLE APPOINTMENT RENAME COLUMN appt_date TO \"DATE\"")
                print("Renamed appt_date to \"DATE\".")
            except Exception as e:
                print(f"Note: Could not rename appt_date: {e}")
                
            print("Step 2: Renaming appt_time to time in APPOINTMENT...")
            try:
                cursor.execute("ALTER TABLE APPOINTMENT RENAME COLUMN appt_time TO \"TIME\"")
                print("Renamed appt_time to \"TIME\".")
            except Exception as e:
                print(f"Note: Could not rename appt_time: {e}")
            
            connection.commit()
            print("Columns renamed successfully!")
            
except Exception as e:
    print(f"Error during column renaming: {e}")
