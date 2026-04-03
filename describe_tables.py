import sys
import os

# Ensure backend is in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from backend.db.connection import execute_query
    
    # In Oracle, to describe a table columns, we query user_tab_cols
    def describe_table(table_name):
        print(f"\nStructure of {table_name}:")
        q = f"""
        SELECT column_name, data_type, nullable, data_length
        FROM user_tab_cols
        WHERE table_name = '{table_name.upper()}'
        """
        res = execute_query(q)
        for r in res:
            print(f"  {r}")

    describe_table("HEALTH_STAFF")
    describe_table("USER_PHONE")
    describe_table("STAFF_PHONE")

except Exception as e:
    print(f"Error: {e}")
