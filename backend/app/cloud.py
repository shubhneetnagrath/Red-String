"""Opt-in Supabase adapter: JWT validated by Auth, RLS enforced with user's JWT.
No service-role key is ever needed for state reads or writes.
"""
import os
import httpx
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, Field
router=APIRouter()
def config():
    url=os.getenv('SUPABASE_URL') or os.getenv('NEXT_PUBLIC_SUPABASE_URL')
    key=os.getenv('SUPABASE_ANON_KEY') or os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
    if not url or not key:raise HTTPException(503,'Cloud sync is not configured. Local demo remains available.')
    return url.rstrip('/'),key
async def identity(authorization):
    url,key=config()
    if not authorization or not authorization.startswith('Bearer '):raise HTTPException(401,'Sign in with a verified email first.')
    async with httpx.AsyncClient(timeout=10) as c:
        r=await c.get(url+'/auth/v1/user',headers={'apikey':key,'Authorization':authorization})
    if r.status_code!=200:raise HTTPException(401,'Session expired. Sign in again.')
    user=r.json();return url,key,user['id']
class Snapshot(BaseModel):
    state:dict
@router.get('/state')
async def load(authorization:str|None=Header(default=None)):
    url,key,uid=await identity(authorization)
    async with httpx.AsyncClient(timeout=10) as c:r=await c.get(url+'/rest/v1/private_state',params={'owner_id':f'eq.{uid}','select':'state,updated_at'},headers={'apikey':key,'Authorization':authorization})
    if r.status_code!=200:raise HTTPException(502,'Cloud state could not be read. Check migrations and RLS.')
    rows=r.json();return rows[0] if rows else {'state':None}
@router.post('/state')
async def save(body:Snapshot,authorization:str|None=Header(default=None)):
    import json, datetime
    if len(json.dumps(body.state))>250000:raise HTTPException(413,'Snapshot exceeds 250 KB.')
    url,key,uid=await identity(authorization)
    async with httpx.AsyncClient(timeout=10) as c:r=await c.post(url+'/rest/v1/private_state',headers={'apikey':key,'Authorization':authorization,'Prefer':'resolution=merge-duplicates'},json={'owner_id':uid,'state':body.state,'updated_at':datetime.datetime.now(datetime.timezone.utc).isoformat()})
    if r.status_code not in (200,201,204):raise HTTPException(502,'Cloud state could not be saved. Apply the migration first.')
    return {'saved':True}
@router.delete('/state')
async def delete(authorization:str|None=Header(default=None)):
    url,key,uid=await identity(authorization)
    async with httpx.AsyncClient(timeout=10) as c:r=await c.delete(url+'/rest/v1/private_state',params={'owner_id':f'eq.{uid}'},headers={'apikey':key,'Authorization':authorization})
    if r.status_code not in (200,204):raise HTTPException(502,'Cloud state deletion failed.')
    return {'deleted':True}
class DeleteAccount(BaseModel):confirmation:str=Field(pattern='^DELETE ACCOUNT$')
@router.post('/account/delete')
async def delete_account(body:DeleteAccount,authorization:str|None=Header(default=None)):
    url,key,uid=await identity(authorization)
    admin=os.getenv('SUPABASE_SERVICE_ROLE_KEY')
    if not admin:raise HTTPException(503,'Account deletion requires the server-only service-role key. Your local profile and cloud snapshot can still be deleted separately.')
    async with httpx.AsyncClient(timeout=10) as c:r=await c.delete(url+'/auth/v1/admin/users/'+uid,headers={'apikey':admin,'Authorization':'Bearer '+admin})
    if r.status_code not in (200,204):raise HTTPException(502,'Account deletion failed. Please retry.')
    return {'deleted':True}
