from contextlib import contextmanager
import mysql.connector

from config import (
    MYSQL_HOST,
    MYSQL_PORT,
    MYSQL_USER,
    MYSQL_PASSWORD,
    MYSQL_DATABASE,
)


class DatabaseConnection:
    """
    Small wrapper around the MySQL connection.

    Supports `?` placeholders (converted to `%s` for mysql-connector)
    and returns dictionary cursors.
    """

    def __init__(self, connection):
        self.connection = connection

    def execute(self, query, params=None):
        """Execute a SQL query and return a dictionary cursor."""
        cursor = self.connection.cursor(dictionary=True)
        query = query.replace("?", "%s")
        if params is None:
            cursor.execute(query)
        else:
            cursor.execute(query, params)
        return cursor

    def commit(self):
        """Commit the current transaction."""
        self.connection.commit()

    def close(self):
        """Close the underlying MySQL connection."""
        self.connection.close()


def create_connection():
    """Open and return a new DatabaseConnection."""
    connection = mysql.connector.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DATABASE,
    )
    return DatabaseConnection(connection)


def get_db_dependency():
    """FastAPI dependency that yields a DatabaseConnection and closes it after the request."""
    db = create_connection()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def db_session():
    """Context manager for scripts or startup checks."""
    db = create_connection()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Verify that the MySQL database is reachable."""
    connection = mysql.connector.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
    )
    cursor = connection.cursor()
    cursor.execute(f"USE `{MYSQL_DATABASE}`")
    cursor.close()
    connection.close()
