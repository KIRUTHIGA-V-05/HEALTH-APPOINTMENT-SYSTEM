import requests

def test_unenroll():
    # Attempt to unenroll a patient that might exist
    # If they don't exist, it should still return "Unenrolled" (0 rows deleted)
    # The important thing is to see if it responds or crashes.
    url = "http://localhost:8000/programs/enroll/1/1"
    try:
        print(f"Testing DELETE {url}")
        response = requests.delete(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    test_unenroll()
