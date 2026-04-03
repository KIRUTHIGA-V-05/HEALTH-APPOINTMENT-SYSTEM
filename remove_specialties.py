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
            print("Step 1: Dropping specialization columns from HEALTH_STAFF...")
            try:
                cursor.execute("ALTER TABLE HEALTH_STAFF DROP COLUMN specialisation")
                print("Dropped specialisation.")
            except Exception as e:
                print(f"Note: Could not drop specialisation: {e}")
                
            try:
                cursor.execute("ALTER TABLE HEALTH_STAFF DROP COLUMN therapy_type")
                print("Dropped therapy_type.")
            except Exception as e:
                print(f"Note: Could not drop therapy_type: {e}")
            
            connection.commit()
            print("Columns dropped successfully!")
            
except Exception as e:
    print(f"Error during column drops: {e}")
