"""Optional pgvector adapter, editorial-only. Private profiles are never a public corpus."""
import os
import psycopg
from psycopg.rows import dict_row
async def search(vector,model,kind):
    url=os.getenv('DATABASE_URL')
    if not url:return None
    literal='['+','.join(str(float(v)) for v in vector)+']'
    try:
        async with await psycopg.AsyncConnection.connect(url,connect_timeout=3,row_factory=dict_row) as conn:
            async with conn.cursor() as cur:
                await cur.execute("""select external_id as id, body as text,
                    case when kind='quote' then 'thought' else kind end as kind,
                    'Red String editorial' as author, 1-(embedding <=> %s::vector) as score
                    from public.artifacts
                    where editorial=true and approved_for_discovery=true
                    and embedding_model=%s and external_id is not null
                    and (%s='all' or kind=case when %s='thought' then 'quote' else %s end)
                    order by embedding <=> %s::vector limit 3""",(literal,model,kind,kind,kind,literal))
                rows=await cur.fetchall()
                return rows or None
    except (psycopg.Error,ValueError):
        # Failure is explicit in the method label returned by the caller's fallback.
        return None
