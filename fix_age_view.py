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
            print("Step 1: Recreating USER_AGE_VIEW...")
            cursor.execute("""
                CREATE OR REPLACE VIEW USER_AGE_VIEW AS
                SELECT 
                    USER_ID,
                    TRUNC(DOB) AS DOB,
                    TRUNC(MONTHS_BETWEEN(SYSDATE, DOB) / 12) AS AGE
                FROM USER_DOB
            """)
            connection.commit()
            print("View recreated successfully!")
            
except Exception as e:
    print(f"Error recreating view: {e}")
