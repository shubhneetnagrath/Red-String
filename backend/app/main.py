import os, json, time, re, hashlib
import httpx
import logging
class RedactRoomTokens(logging.Filter):
    def filter(self,record):
        record.msg=re.sub(r'token=[^\s\"&]+','token=[redacted]',record.getMessage());record.args=()
        return True
logging.getLogger('uvicorn.error').addFilter(RedactRoomTokens())
from pathlib import Path
from typing import Literal
from collections import defaultdict, deque
from fastapi import FastAPI, HTTPException, Request, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from . import ai, rooms
app=FastAPI(title='Red String Theory',version='1.0.0',description='Privacy-first discovery and ephemeral collaborative mysteries. Demo by default. No live people are fabricated.')
origins=os.getenv('ALLOWED_ORIGINS','http://localhost:3000,http://127.0.0.1:3000').split(',')
origin_regex=os.getenv('ALLOWED_ORIGIN_REGEX',r'https://[a-zA-Z0-9-]+\.e2b\.app')
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_origin_regex=origin_regex,allow_methods=['GET','POST','DELETE'],allow_headers=['Content-Type','Authorization'],allow_credentials=False)
BUCKETS=defaultdict(deque)
@app.middleware('http')
async def safety_headers(request:Request,call_next):
    if request.method=='POST':
        host=request.client.host if request.client else 'local'
        bucket=BUCKETS[host];now=time.monotonic()
        while bucket and now-bucket[0]>60:bucket.popleft()
        if len(bucket)>=60:
            from fastapi.responses import JSONResponse
            return JSONResponse({'detail':'Please pause and try again in a minute.'},status_code=429,headers={'Retry-After':'60'})
        bucket.append(now)
        if len(BUCKETS)>10000:BUCKETS.clear()
        if int(request.headers.get('content-length','0') or 0)>(300000 if request.url.path=='/cloud/state' else 32000):
            from fastapi.responses import JSONResponse
            return JSONResponse({'detail':'Request too large.'},status_code=413)
    response=await call_next(request)
    response.headers['X-Content-Type-Options']='nosniff';response.headers['Cache-Control']='no-store'
    return response

def moderate(text,min_length=12):
    if len(text.strip())<min_length:return f'Please write at least {min_length} characters.'
    if len(text)>5000:return 'Please keep text under 5,000 characters.'
    if re.search(r'\b(kill yourself|i will kill you|doxx|child porn)\b',text,re.I):return 'Threats, exploitation, and harassment are not allowed.'
    if re.search(r'\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:\+?\d[\s().-]?){10,}\b',text,re.I):return 'Remove personal contact details before sharing.'
    return None
class RoomInput(BaseModel):difficulty:Literal['gentle','curious','twisting']='gentle'
class DiscoverInput(BaseModel):query:str=Field(min_length=8,max_length=1000);kind:Literal['all','thought','letter']='all'
class GenerateInput(BaseModel):
    task:Literal['signature','reflection','letter-improvement','themes','story','puzzle','explanation','recommendation']
    payload:dict
class TextInput(BaseModel):text:str=Field(min_length=1,max_length=5100)
@app.get('/health')
def health():return {'status':'ok','mode':'configured-with-fallback' if os.getenv('AI_API_KEY') else 'deterministic-demo','rooms':'ephemeral-websocket','database':'migration-supplied-not-required-for-demo'}
@app.post('/rooms')
async def create_room(body:RoomInput):
    data=await rooms.create(body.difficulty)
    narrative=await ai.generate('puzzle',{'difficulty':body.difficulty,'setting':'reading room in a six-by-six city','constraint':'Write narrative only. One player holds a row clue; the other holds a column clue. Do not include numeric solutions or new rules.'})
    if narrative['mode']=='provider-generated':
        r=rooms.ROOMS[data['room']['id']];r['story']=narrative['text'];data['room']=rooms.view(r,'A')
    return data
@app.post('/rooms/{room_id}/join')
async def join_room(room_id:str):
    if not re.fullmatch('[A-F0-9]{6}',room_id):raise HTTPException(422,'Invalid room code.')
    return await rooms.join(room_id)
@app.websocket('/ws/rooms/{room_id}')
async def room_socket(websocket:WebSocket,room_id:str,token:str=''):
    origin=websocket.headers.get('origin','')
    await rooms.connect(websocket,room_id,token,origin in origins or bool(re.fullmatch(origin_regex,origin)))
@app.post('/moderate')
def check_text(body:TextInput):
    reason=moderate(body.text);return {'allowed':not bool(reason),'reason':reason,'mode':'basic-rules','human_review':False}
@app.post('/ai/generate')
async def generate(body:GenerateInput):
    if len(json.dumps(body.payload))>12000:raise HTTPException(422,'Payload too large.')
    return await ai.generate(body.task,body.payload)
@app.post('/ai/discover')
async def discover(body:DiscoverInput):
    corpus=json.loads((Path(__file__).parents[1]/'data'/'corpus.json').read_text())
    corpus=[c for c in corpus if body.kind=='all' or c['kind']==body.kind]
    vecs,mode=await ai.vectors([body.query]+[c['text'] for c in corpus]);query=vecs[0]
    from .vector_store import search
    model='demo-220' if mode=='deterministic-concept-vectors' else 'provider:'+os.getenv('AI_EMBEDDING_MODEL','')
    stored=await search(query,model,body.kind)
    if stored:return {'results':stored,'mode':'pgvector/'+model,'notice':'Editorial demo artifacts, not real user matches. Similarity is not a probability.'}
    def similarity(v):
        import math
        norm=math.sqrt(sum(x*x for x in query)*sum(x*x for x in v))
        return sum(a*b for a,b in zip(query,v))/norm if norm else 0
    ranked=sorted([{**c,'score':similarity(v)} for c,v in zip(corpus,vecs[1:])],key=lambda c:c['score'],reverse=True)[:3]
    return {'results':ranked,'mode':mode,'notice':'Editorial demo artifacts, not real user matches. Similarity is not a probability.'}

from .cloud import router as cloud_router
app.include_router(cloud_router,prefix='/cloud',tags=['Opt-in cloud persistence'])

@app.exception_handler(httpx.RequestError)
async def external_unavailable(request,exc):
    from fastapi.responses import JSONResponse
    return JSONResponse({'detail':'External service unavailable. Your local demo data is unchanged.'},status_code=503)

from .letterbox import router as letterbox_router
app.include_router(letterbox_router,prefix='/letterbox',tags=['Opt-in anonymous letter exchange'])
