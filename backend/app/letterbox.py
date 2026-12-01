"""Opt-in, real anonymous exchange without third-party credentials.
SQLite is single-host MVP persistence; replace with normalized PostgreSQL for scale.
"""
import sqlite3,os,secrets,hashlib,json,time
from pathlib import Path
from fastapi import APIRouter,Header,HTTPException
from pydantic import BaseModel,Field
router=APIRouter()
PATH=os.getenv('LETTERBOX_DB',str(Path(__file__).parents[1]/'data'/'letterbox.sqlite'))
THEMES={'memory','solitude','fate','overthinking','wanderlust','connection','timing','strangers','coincidence','identity','longing','curiosity','hope','grief','comfort'}
def db():
    c=sqlite3.connect(PATH,timeout=5);c.row_factory=sqlite3.Row;c.execute('pragma foreign_keys=on')
    c.executescript('''create table if not exists participants(id text primary key, token_hash text unique not null,themes text not null,created real not null,active int not null default 1);
    create table if not exists live_letters(id text primary key,author text not null references participants(id) on delete cascade,recipient text references participants(id) on delete set null,title text not null,body text not null,theme text not null,reply text,author_continue int default 0,recipient_continue int default 0,closed int default 0,created real not null);
    create table if not exists live_blocks(owner text references participants(id) on delete cascade,peer text references participants(id) on delete cascade,primary key(owner,peer));
    create table if not exists live_reports(id text primary key,reporter text references participants(id) on delete set null,letter_id text,reason text,created real);''')
    return c
def owner(c,authorization):
    if not authorization or not authorization.startswith('Bearer '):raise HTTPException(401,'Enable your anonymous letterbox first.')
    token=authorization[7:];row=c.execute('select * from participants where token_hash=?',(hashlib.sha256(token.encode()).hexdigest(),)).fetchone()
    if not row:raise HTTPException(401,'Letterbox session not found. Create a new one.')
    return row
def participant(c,uid,lid):
    l=c.execute('select * from live_letters where id=? and (author=? or recipient=?)',(lid,uid,uid)).fetchone()
    if not l:raise HTTPException(404,'Letter not found.')
    return l
def assign(c):
    # BEGIN IMMEDIATE callers serialize assignment. Only opted-in participants
    # with an explicitly shared theme can receive the letter; no users are seeded.
    for l in c.execute('select * from live_letters where recipient is null and closed=0 order by created').fetchall():
        candidates=c.execute('''select p.* from participants p where p.active=1 and p.id<>? and not exists(select 1 from live_blocks b where (b.owner=p.id and b.peer=?) or (b.owner=? and b.peer=p.id)) order by p.created''',(l['author'],l['author'],l['author'])).fetchall()
        for p in candidates:
            if l['theme'] in json.loads(p['themes']):
                c.execute('update live_letters set recipient=? where id=? and recipient is null',(p['id'],l['id']));break
class Enable(BaseModel):adult_attested:bool;consent:bool;themes:list[str]=Field(min_length=1,max_length=15)
class Draft(BaseModel):title:str=Field(min_length=1,max_length=100);body:str=Field(min_length=12,max_length=5000);theme:str
class Reply(BaseModel):text:str=Field(min_length=12,max_length=5000)
class Consent(BaseModel):consent:bool
class Report(BaseModel):reason:str=Field(min_length=3,max_length=500)
@router.post('/enable')
def enable(body:Enable):
    if not body.adult_attested or not body.consent:raise HTTPException(422,'Adult attestation and explicit sharing consent are required.')
    if not set(body.themes)<=THEMES:raise HTTPException(422,'Unsupported theme.')
    uid=secrets.token_hex(16);token=secrets.token_urlsafe(32)
    with db() as c:
        c.execute('begin immediate');c.execute('insert into participants(id,token_hash,themes,created) values(?,?,?,?)',(uid,hashlib.sha256(token.encode()).hexdigest(),json.dumps(body.themes),time.time()));assign(c)
    return {'token':token,'notice':'A real shared letterbox on this server. No fabricated recipients. Keep your token private.'}
@router.get('')
def list_letters(authorization:str|None=Header(default=None)):
    with db() as c:
        p=owner(c,authorization);c.execute('begin immediate');assign(c)
        rows=c.execute('''select l.* from live_letters l where (author=? or recipient=?) and not exists(select 1 from live_blocks b where b.owner=? and b.peer=case when author=? then recipient else author end) order by created desc limit 50''',(p['id'],p['id'],p['id'],p['id'])).fetchall()
        return {'letters':[{'id':r['id'],'title':r['title'],'body':r['body'],'theme':r['theme'],'reply':r['reply'],'direction':'sent' if r['author']==p['id'] else 'received','delivered':bool(r['recipient']),'closed':bool(r['closed']),'continuation':{'own':bool(r['author_continue'] if r['author']==p['id'] else r['recipient_continue']),'mutual':bool(r['author_continue'] and r['recipient_continue'])}} for r in rows]}
@router.post('')
def send(body:Draft,authorization:str|None=Header(default=None)):
    from .main import moderate
    reason=moderate(body.body) or moderate(body.title,min_length=1)
    if reason:raise HTTPException(422,reason)
    if body.theme not in THEMES:raise HTTPException(422,'Choose a valid theme.')
    with db() as c:
        p=owner(c,authorization);c.execute('begin immediate')
        if c.execute('select count(*) from live_letters where author=? and created>?',(p['id'],time.time()-60)).fetchone()[0]>=3:raise HTTPException(429,'Please pause before sending another letter.')
        lid=secrets.token_hex(16);c.execute('insert into live_letters(id,author,title,body,theme,created) values(?,?,?,?,?,?)',(lid,p['id'],body.title,body.body,body.theme,time.time()));assign(c)
        delivered=bool(c.execute('select recipient from live_letters where id=?',(lid,)).fetchone()[0])
    return {'id':lid,'delivered':delivered,'status':'Matched with an opted-in reader.' if delivered else 'Waiting for a real opted-in reader with this theme. No recipient has been invented.'}
@router.post('/{lid}/reply')
def reply(lid:str,body:Reply,authorization:str|None=Header(default=None)):
    from .main import moderate
    reason=moderate(body.text)
    if reason:raise HTTPException(422,reason)
    with db() as c:
        p=owner(c,authorization);c.execute('begin immediate');l=participant(c,p['id'],lid)
        if l['recipient']!=p['id'] or l['closed']:raise HTTPException(403,'This letter cannot receive your reply.')
        cur=c.execute('update live_letters set reply=? where id=? and reply is null',(body.text,lid))
        if cur.rowcount!=1:raise HTTPException(409,'One considered reply is allowed per recipient.')
    return {'saved':True,'delivered':True}
@router.post('/{lid}/continue')
def continue_thread(lid:str,body:Consent,authorization:str|None=Header(default=None)):
    with db() as c:
        p=owner(c,authorization);l=participant(c,p['id'],lid)
        if l['closed'] or not l['reply']:raise HTTPException(409,'Continuation follows a reply in an open thread.')
        col='author_continue' if l['author']==p['id'] else 'recipient_continue';c.execute(f'update live_letters set {col}=? where id=?',(int(body.consent),lid))
    return {'saved':True,'notice':'No identity revealed. Both participants control their own consent.'}
@router.post('/{lid}/close')
def close(lid:str,authorization:str|None=Header(default=None)):
    with db() as c:p=owner(c,authorization);participant(c,p['id'],lid);c.execute('update live_letters set closed=1 where id=?',(lid,))
    return {'closed':True}
@router.post('/{lid}/block')
def block(lid:str,authorization:str|None=Header(default=None)):
    with db() as c:
        p=owner(c,authorization);l=participant(c,p['id'],lid);peer=l['recipient'] if l['author']==p['id'] else l['author']
        if peer:c.execute('insert or ignore into live_blocks values(?,?)',(p['id'],peer));c.execute('update live_letters set closed=1 where (author=? and recipient=?) or (author=? and recipient=?)',(p['id'],peer,peer,p['id']))
    return {'blocked':True}
@router.post('/{lid}/report')
def report(lid:str,body:Report,authorization:str|None=Header(default=None)):
    with db() as c:p=owner(c,authorization);participant(c,p['id'],lid);c.execute('insert into live_reports values(?,?,?,?,?)',(secrets.token_hex(16),p['id'],lid,body.reason,time.time()))
    return {'recorded':True,'reviewed':False,'notice':'Recorded on this demo server. No staffed moderation queue is operating.'}
@router.delete('/account')
def erase(authorization:str|None=Header(default=None)):
    with db() as c:
        p=owner(c,authorization);c.execute('update live_letters set reply=null,recipient_continue=0,author_continue=0,closed=1 where recipient=?',(p['id'],));c.execute('delete from live_reports where reporter=?',(p['id'],));c.execute('delete from participants where id=?',(p['id'],))
    return {'deleted':True}

class Preferences(BaseModel):allow_receiving:bool
@router.post('/preferences')
def preferences(body:Preferences,authorization:str|None=Header(default=None)):
    with db() as c:p=owner(c,authorization);c.execute('update participants set active=? where id=?',(int(body.allow_receiving),p['id']))
    return {'updated':True}
