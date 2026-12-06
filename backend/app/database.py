"""MariaDB connection pool (SQLAlchemy + PyMySQL) executing ONLY Stored Procedures."""

from contextlib import contextmanager
from typing import Any, Dict, Generator, List, Sequence
import pymysql
from pymysql.cursors import DictCursor
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

from app.config import get_settings

settings = get_settings()

engine = create_engine(
    settings.sqlalchemy_database_url,
    poolclass=QueuePool,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
    connect_args={"cursorclass": DictCursor},
)


@contextmanager
def get_db_connection() -> Generator[Any, None, None]:
    """Yield a raw DBAPI connection from the SQLAlchemy pool."""
    conn = engine.raw_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def call_sp(proc_name: str, args: Sequence[Any] = ()) -> List[Dict[str, Any]]:
    """Execute a MariaDB Stored Procedure and return the first result set."""
    if not proc_name.startswith("sp_"):
        raise ValueError(f"Only stored procedures prefixed with 'sp_' are allowed: {proc_name}")

    with get_db_connection() as conn:
        with conn.cursor() as cursor:
            cursor.callproc(proc_name, args)
            rows = cursor.fetchall()
            # Drain any remaining result sets cleanly
            while cursor.nextset():
                pass
            return list(rows) if rows else []


def call_sp_multi(proc_name: str, args: Sequence[Any] = ()) -> List[List[Dict[str, Any]]]:
    """Execute a MariaDB Stored Procedure that returns multiple result sets."""
    if not proc_name.startswith("sp_"):
        raise ValueError(f"Only stored procedures prefixed with 'sp_' are allowed: {proc_name}")

    result_sets: List[List[Dict[str, Any]]] = []
    with get_db_connection() as conn:
        with conn.cursor() as cursor:
            cursor.callproc(proc_name, args)
            result_sets.append(list(cursor.fetchall() or []))
            while cursor.nextset():
                rows = cursor.fetchall()
                if rows is not None:
                    result_sets.append(list(rows))
            return result_sets
