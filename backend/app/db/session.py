"""Async PostgreSQL connection pool and health probe helpers."""

from psycopg_pool import AsyncConnectionPool


def create_db_pool(
    database_url: str,
    *,
    min_size: int = 1,
    max_size: int = 10,
) -> AsyncConnectionPool:
    """Create an unopened async connection pool managed by FastAPI lifespan."""
    return AsyncConnectionPool(
        conninfo=database_url,
        min_size=min_size,
        max_size=max_size,
        open=False,
        check=AsyncConnectionPool.check_connection,
        kwargs={"connect_timeout": 3},
    )


async def check_db_health(
    pool: AsyncConnectionPool,
    timeout: float = 3.0,
) -> str | None:
    """Verify DB connectivity and return the installed pgvector version if present."""
    async with pool.connection(timeout=timeout) as conn, conn.cursor() as cur:
        await cur.execute("SELECT 1")
        await cur.execute(
            "SELECT extversion FROM pg_extension WHERE extname = %s",
            ("vector",),
        )
        row = await cur.fetchone()
        return str(row[0]) if row is not None else None
