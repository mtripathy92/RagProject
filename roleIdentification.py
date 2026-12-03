import sqlite3
from pathlib import Path

DB_PATH = "data/user_access.db"


def check_access(email: str, resource: str) -> bool:
    """
    Check whether a user has permission to access a resource.

    Args:
        email: Logged-in user's email.
        resource: Resource name (sql_route or vector_route).

    Returns:
        True  - Access allowed
        False - Access denied
    """

    # Only allow known permission columns
    allowed_resources = {"sql_route", "vector_route"}

    if resource not in allowed_resources:
        return False

    connection = sqlite3.connect(DB_PATH)

    try:
        cursor = connection.cursor()

        query = f"""
            SELECT {resource}
            FROM user_access
            WHERE email = ?
        """

        cursor.execute(query, (email,))
        result = cursor.fetchone()

        # User does not exist
        if result is None:
            return False
        # print(result)
        # print(result[0])
        # Return permission value as Boolean
        return bool(result[0])

    finally:
        connection.close()

# from access_control import check_access

# email = "mtripathy.iems@gmail.com"

# print(check_access(email, "sql_route"))
# print(check_access(email, "vector_route"))

# email = "monica25668@outlook.com"

# print(check_access(email, "sql_route"))
# print(check_access(email, "vector_route"))

# email = "james56653@outlook.com"

# print(check_access(email, "sql_route"))
# print(check_access(email, "vector_route"))
