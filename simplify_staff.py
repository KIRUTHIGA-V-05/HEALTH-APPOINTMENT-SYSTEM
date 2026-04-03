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
            print("Step 1: Dropping DOCTOR and COUNSELOR tables...")
            try:
                cursor.execute("DROP TABLE DOCTOR CASCADE CONSTRAINTS")
                print("Dropped DOCTOR.")
            except Exception as e:
                print(f"Note: Could not drop DOCTOR: {e}")
                
            try:
                cursor.execute("DROP TABLE COUNSELOR CASCADE CONSTRAINTS")
                print("Dropped COUNSELOR.")
            except Exception as e:
                print(f"Note: Could not drop COUNSELOR: {e}")
            
            print("Step 2: Adding columns to HEALTH_STAFF...")
            try:
                cursor.execute("ALTER TABLE HEALTH_STAFF ADD specialisation VARCHAR2(100)")
                print("Added specialisation.")
            except Exception as e:
                print(f"Note: Could not add specialisation (might already exist): {e}")
                
            try:
                cursor.execute("ALTER TABLE HEALTH_STAFF ADD therapy_type VARCHAR2(100)")
                print("Added therapy_type.")
            except Exception as e:
                print(f"Note: Could not add therapy_type (might already exist): {e}")
            
            connection.commit()
            print("Database simplification complete!")
            
except Exception as e:
    print(f"Error during database simplification: {e}")
