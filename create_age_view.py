import os
from dotenv import load_dotenv
import oracledb

load_dotenv(r"d:\Projects\dbms project\health-appointment-system\backend\.env")

user = os.getenv("ORACLE_USER")
password = os.getenv("ORACLE_PASS")  # Changed from ORACLE_PASSWORD to ORACLE_PASS
dsn = os.getenv("ORACLE_DSN")

print(f"Connecting as {user} to {dsn}")

try:
    with oracledb.connect(user=user, password=password, dsn=dsn) as connection:
        with connection.cursor() as cursor:
            sql = """
            CREATE OR REPLACE VIEW USER_AGE_VIEW AS
            SELECT 
                USER_ID,
                first_name,
                mid_name,
                last_name,
                DOB,
                TRUNC(MONTHS_BETWEEN(SYSDATE, DOB) / 12) AS AGE
            FROM USERS
            """
            cursor.execute(sql)
            print("Successfully created USER_AGE_VIEW.")
except Exception as e:
    print(f"Error: {e}")
