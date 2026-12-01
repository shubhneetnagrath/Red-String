"""Anonymous, two-participant ephemeral rooms. Tokens authorize a single private half."""
import secrets, time, asyncio, json
from fastapi import HTTPException, WebSocket, WebSocketDisconnect
ROOMS={}
LOCK=asyncio.Lock()
def cleanup():
    now=time.time()
    for k in list(ROOMS):
        if now-ROOMS[k]['created']>7200 and not any(ROOMS[k]['sockets'].values()):ROOMS.pop(k,None)
def clue(room,role):
    n=(room['row'] if role=='A' else room['col'])+1
    axis='row, counting from the top' if role=='A' else 'column, counting from the left'
    if room['difficulty']=='gentle':return f'Your mark is in {axis}: {n}.'
    if room['difficulty']=='curious':return f'The {axis} is {n*2} divided by 2.'
    return f'The {axis} solves 3n + 2 = {n*3+2}.'
def view(r,role):
    other='B' if role=='A' else 'A'
    return {'id':r['id'],'role':role,'clue':clue(r,role),'title':r['title'],'story':r['story'],'difficulty':r['difficulty'],'own':r['marks'][role],'other':r['marks'][other],'solved':r['solved'],'connected':sum(bool(v) for v in r['sockets'].values()),'messages':r['messages'],'continuation':{'own':r['continue'][role],'other':r['continue'][other],'mutual':all(r['continue'].values())}}
async def create(difficulty):
    async with LOCK:
        cleanup()
        if len(ROOMS)>=500:raise HTTPException(503,'Room capacity reached. Please try the local demo.')
        rid=secrets.token_hex(3).upper()
        while rid in ROOMS:rid=secrets.token_hex(3).upper()
        token=secrets.token_urlsafe(32)
        r={'id':rid,'tokens':{'A':token},'sockets':{'A':None,'B':None},'marks':{'A':None,'B':None},'continue':{'A':False,'B':False},'row':secrets.randbelow(6),'col':secrets.randbelow(6),'difficulty':difficulty,'solved':False,'created':time.time(),'messages':[],'title':secrets.choice(['The Library Between Us','The Midnight Conservatory','The Last Train North']),'story':'One half knows the street; the other knows the avenue. Find the hidden reading room in a six-by-six city. Both players must place their marks at the same correct intersection.'}
        ROOMS[rid]=r
        return {'token':token,'room':view(r,'A')}
async def join(rid):
    async with LOCK:
        cleanup();r=ROOMS.get(rid)
        if not r:raise HTTPException(404,'Room not found or expired.')
        if 'B' in r['tokens']:raise HTTPException(409,'Both halves are already claimed. Create another room.')
        token=secrets.token_urlsafe(32);r['tokens']['B']=token
        return {'token':token,'room':view(r,'B')}
async def broadcast(r):
    for role,socket in list(r['sockets'].items()):
        if socket:
            try:await socket.send_json(view(r,role))
            except Exception:r['sockets'][role]=None
async def connect(ws:WebSocket,rid,token,origin_allowed):
    if not origin_allowed:await ws.close(code=1008);return
    r=ROOMS.get(rid)
    role=next((role for role,t in r['tokens'].items() if secrets.compare_digest(t,token or '')),None) if r else None
    if not role:await ws.close(code=1008);return
    await ws.accept()
    old=r['sockets'].get(role)
    if old:
        try:await old.close(code=1000)
        except Exception:pass
    r['sockets'][role]=ws;await broadcast(r)
    hits=[]
    try:
        while True:
            raw=await ws.receive_text()
            if len(raw)>2048:await ws.send_json({'error':'Message too large.'});continue
            now=time.monotonic();hits=[t for t in hits if now-t<10]
            if len(hits)>=20:await ws.send_json({'error':'Please slow down.'});continue
            hits.append(now)
            try:data=json.loads(raw)
            except ValueError:await ws.send_json({'error':'Invalid message.'});continue
            if not isinstance(data,dict):await ws.send_json({'error':'Message must be an object.'});continue
            if data.get('type')=='place':
                cell=data.get('cell')
                if type(cell)!=int or not 0<=cell<36:await ws.send_json({'error':'Choose a map square.'});continue
                if not r['solved']:
                    r['marks'][role]=cell
                    target=r['row']*6+r['col'];r['solved']=all(v==target for v in r['marks'].values())
            elif data.get('type')=='continue' and r['solved']:
                r['continue'][role]=bool(data.get('consent',False))
            elif data.get('type')=='message':
                if r['solved'] and not all(r['continue'].values()):await ws.send_json({'error':'Both players must opt in to keep talking after completion.'});continue
                from .main import moderate
                text=str(data.get('text','')).strip()[:300]
                if not text:continue
                reason=moderate(text,min_length=1)
                if reason:await ws.send_json({'error':reason});continue
                r['messages']=(r['messages']+[{'role':role,'text':text}])[-30:]
            else:await ws.send_json({'error':'Unknown action.'});continue
            await broadcast(r)
    except WebSocketDisconnect:pass
    finally:
        if r['sockets'].get(role) is ws:r['sockets'][role]=None
        await broadcast(r)
