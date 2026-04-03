import os
import oracledb
from dotenv import load_dotenv

load_dotenv()

USER = os.getenv("ORACLE_USER", "system")
PWD  = os.getenv("ORACLE_PASS", "Elastic@05")
DSN  = os.getenv("ORACLE_DSN",  "localhost:1521/XE")

pool = oracledb.create_pool(
    user=USER,
    password=PWD,
    dsn=DSN,
    min=1,
    max=10,
    increment=1
)

def execute_query(query, params=None, commit=False):
    conn = pool.acquire()
    cursor = conn.cursor()
    try:
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        if commit:
            conn.commit()
        if cursor.description:
            columns = [col[0] for col in cursor.description]
            return [dict(zip(columns, row)) for row in cursor.fetchall()]
    finally:
        cursor.close()
        pool.release(conn)

def call_procedure(proc_name, params):
    conn = pool.acquire()
    cursor = conn.cursor()
    try:
        cursor.callproc(proc_name, params)
        conn.commit()
    finally:
        cursor.close()
        pool.release(conn)