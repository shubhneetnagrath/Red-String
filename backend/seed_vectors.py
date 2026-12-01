"""Apply the migration first. Seeds ONLY the supplied editorial corpus, never users."""
import os,json
from pathlib import Path
import psycopg
from app.ai import embed
url=os.environ.get('DATABASE_URL')
if not url:raise SystemExit('Set DATABASE_URL to your PostgreSQL server connection string.')
corpus=json.loads((Path(__file__).parent/'data'/'corpus.json').read_text())
with psycopg.connect(url) as c:
    for item in corpus:
        vector='['+','.join(map(str,embed(item['text'])))+']'
        c.execute('''insert into public.artifacts(external_id,kind,body,embedding,embedding_model,editorial,approved_for_discovery)
         values(%s,%s,%s,%s::vector,'demo-220',true,true)
         on conflict(external_id) do update set body=excluded.body,embedding=excluded.embedding,embedding_model=excluded.embedding_model''',
         (item['id'],'quote' if item['kind']=='thought' else 'letter',item['text'],vector))
print(f'Seeded {len(corpus)} approved editorial artifacts with demo-220 vectors.')
