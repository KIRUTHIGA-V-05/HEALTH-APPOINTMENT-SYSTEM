from db.connection import execute_query

def test():
    print("All Diagnosis table content:")
    print(execute_query("SELECT * FROM DIAGNOSIS"))
    
    print("\nAttempting the GET /diagnosis/ join query:")
    q = """
    SELECT d.*, u.FIRST_NAME || ' ' || u.LAST_NAME as PATIENT_NAME, 
           s.NAME as STAFF_NAME, a.APPT_DATE
    FROM DIAGNOSIS d
    JOIN USERS u ON d.USER_ID = u.USER_ID
    JOIN HEALTH_STAFF s ON d.STAFF_ID = s.STAFF_ID
    JOIN APPOINTMENT a ON d.APPOINTMENT_ID = a.APPOINTMENT_ID
    """
    try:
        results = execute_query(q)
        print(f"Join query returned {len(results)} rows.")
        for r in results:
            print(r)
    except Exception as e:
        print(f"Join query failed: {e}")

if __name__ == "__main__":
    test()
