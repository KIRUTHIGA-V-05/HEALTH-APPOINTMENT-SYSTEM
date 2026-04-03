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
            print("Step 1: Creating USER_DOB table...")
            cursor.execute("""
                CREATE TABLE USER_DOB (
                    USER_ID NUMBER PRIMARY KEY,
                    DOB DATE NOT NULL,
                    FOREIGN KEY (USER_ID) REFERENCES USERS(USER_ID) 
                    ON DELETE CASCADE
                )
            """)
            
            print("Step 2: Migrating DOB data...")
            cursor.execute("""
                INSERT INTO USER_DOB (USER_ID, DOB)
                SELECT USER_ID, DOB FROM USERS
            """)
            
            print("Step 3: Creating/Updating USER_AGE_VIEW...")
            cursor.execute("""
                CREATE OR REPLACE VIEW USER_AGE_VIEW AS
                SELECT 
                    USER_ID,
                    DOB,
                    TRUNC(MONTHS_BETWEEN(SYSDATE, DOB) / 12) AS AGE
                FROM USER_DOB
            """)
            
            print("Step 4: Dropping DOB column from USERS...")
            # Note: This might fail if there are constraints or views depending on it.
            # But we are following user instructions.
            cursor.execute("ALTER TABLE USERS DROP COLUMN DOB")
            
            connection.commit()
            print("Restructuring Complete!")
            
except Exception as e:
    print(f"Error during restructuring: {e}")
