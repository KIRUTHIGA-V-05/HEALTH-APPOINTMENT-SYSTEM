import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    constraints = [
        "UPDATE DIAGNOSIS SET report = report || '.pdf' WHERE report IS NOT NULL AND NOT REGEXP_LIKE(report, '^.+\\.pdf$', 'i')",
        "ALTER TABLE DIAGNOSIS ADD CONSTRAINT chk_report_pdf CHECK (report IS NULL OR REGEXP_LIKE(report, '^.+\\.pdf$', 'i'))"
    ]

    for sql in constraints:
        try:
            print(f"Executing: {sql}")
            execute_query(sql, commit=True)
            print("Success!")
        except Exception as e:
            err_msg = str(e).lower()
            if "name is already used" in err_msg or "already exists" in err_msg or "955" in err_msg:
                print("Constraint already exists, skipping.")
            else:
                print(f"Error: {e}")

except Exception as e:
    print(f"Failed to connect or find module: {e}")
    import traceback
    traceback.print_exc()
