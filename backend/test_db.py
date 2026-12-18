import os

import psycopg
from dotenv import load_dotenv

load_dotenv()

try:
    with psycopg.connect(
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        connect_timeout=5
    ) as connection:

        with connection.cursor() as cursor:

            cursor.execute(
                "SELECT current_database(), current_user;"
            )

            database, user = cursor.fetchone()

            print("=" * 45)
            print("DATABASE CONNECTION SUCCESSFUL")
            print("=" * 45)
            print(f"Database: {database}")
            print(f"Username: {user}")
            print("SentinelSOC 360 is connected!")
            print("=" * 45)

except Exception as error:
    print("DATABASE CONNECTION FAILED")
    print(error)