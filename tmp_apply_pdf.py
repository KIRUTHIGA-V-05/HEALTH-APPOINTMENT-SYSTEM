import os
from dotenv import load_dotenv
import oracledb

load_dotenv(r"d:\Projects\dbms project\health-appointment-system\backend\.env")

user = os.getenv("ORACLE_USER")
password = os.getenv("ORACLE_PASSWORD")
dsn = os.getenv("ORACLE_DSN")

try:
    with oracledb.connect(user=user, password=password, dsn=dsn) as connection:
        with connection.cursor() as cursor:
            try:
                cursor.execute("ALTER TABLE DIAGNOSIS DROP CONSTRAINT chk_report_pdf")
            except oracledb.DatabaseError:
                pass
            
            sql = "ALTER TABLE DIAGNOSIS ADD CONSTRAINT chk_report_pdf CHECK (report IS NULL OR REGEXP_LIKE(report, '^.+\\.pdf$', 'i'))"
            cursor.execute(sql)
            print("Successfully applied chk_report_pdf constraint.")
except Exception as e:
    print(f"Error: {e}")
