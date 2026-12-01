import os
from fastapi.testclient import TestClient
from app.main import app
from app import rooms
client=TestClient(app)
def test_health():
    assert client.get('/health').status_code==200

def test_validation_and_moderation():
    assert client.post('/ai/discover',json={'query':'hi'}).status_code==422
    assert client.post('/rooms',json={'difficulty':'impossible'}).status_code==422
    assert client.post('/moderate',json={'text':'My email is test@example.com'}).json()['allowed']==False
    assert client.post('/moderate',json={'text':'I miss the bookshop near our old home.'}).json()['allowed']==True

def test_discovery_is_finite_and_explicit():
    r=client.post('/ai/discover',json={'query':'I keep predicting and worrying about the future','kind':'thought'})
    assert r.status_code==200
    d=r.json();assert len(d['results'])==3
    assert all(x['kind']=='thought' for x in d['results'])
    assert all(-1<=x['score']<=1.001 for x in d['results'])
    assert 'not real user matches' in d['notice']

def test_deterministic_vectors():
    from app.ai import embed
    assert embed('quiet home')==embed('quiet home')
    assert len(embed('quiet home'))==220

def test_room_two_private_halves_and_completion():
    a=client.post('/rooms',json={'difficulty':'gentle'}).json()
    rid=a['room']['id'];b=client.post(f'/rooms/{rid}/join',json={}).json()
    assert client.post(f'/rooms/{rid}/join',json={}).status_code==409
    assert a['room']['role']=='A' and b['room']['role']=='B'
    assert 'row' not in b['room']['clue']
    assert 'column' not in a['room']['clue']
    assert 'tokens' not in a['room'] and 'row' not in a['room']
    with client.websocket_connect(f'/ws/rooms/{rid}?token={a["token"]}',headers={'origin':'http://localhost:3000'}) as wa:
        assert wa.receive_json()['connected']==1
        with client.websocket_connect(f'/ws/rooms/{rid}?token={b["token"]}',headers={'origin':'http://localhost:3000'}) as wb:
            wa.receive_json();wb.receive_json()
            target=rooms.ROOMS[rid]['row']*6+rooms.ROOMS[rid]['col']
            wa.send_json({'type':'place','cell':target});assert not wa.receive_json()['solved'];wb.receive_json()
            wb.send_json({'type':'place','cell':target});assert wa.receive_json()['solved'];assert wb.receive_json()['solved']

def test_websocket_rejects_invalid_token():
    from starlette.websockets import WebSocketDisconnect
    import pytest
    rid=client.post('/rooms',json={'difficulty':'gentle'}).json()['room']['id']
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect(f'/ws/rooms/{rid}?token=invalid',headers={'origin':'http://localhost:3000'}):pass

def test_cloud_requires_config_or_valid_session():
    assert client.get('/cloud/state').status_code in (401,503)

def test_generation_fallback():
    os.environ.pop('AI_API_KEY',None)
    r=client.post('/ai/generate',json={'task':'story','payload':{'interests':['books']}})
    assert r.status_code==200 and r.json()['mode']=='deterministic-demo'
    assert 'Fiction' in r.json()['text']

def test_real_letters_pending_matching_reply_and_deletion(tmp_path,monkeypatch):
    from app import letterbox
    monkeypatch.setattr(letterbox,'PATH',str(tmp_path/'letters.sqlite'))
    def enable():
        r=client.post('/letterbox/enable',json={'adult_attested':True,'consent':True,'themes':['connection']})
        assert r.status_code==200
        return {'Authorization':'Bearer '+r.json()['token']}
    a=enable()
    letter=client.post('/letterbox',headers=a,json={'title':'For the quiet reader','body':'I remember the quiet bookshop where I learned to enjoy slow afternoons.','theme':'connection'})
    assert letter.status_code==200 and not letter.json()['delivered']
    lid=letter.json()['id'];b=enable()
    inbox=client.get('/letterbox',headers=b).json()['letters']
    assert len(inbox)==1 and inbox[0]['direction']=='received'
    assert 'author' not in inbox[0] and 'token' not in inbox[0]
    assert client.post(f'/letterbox/{lid}/reply',headers=a,json={'text':'This should not count as my own reply.'}).status_code==403
    reply={'text':'Thank you for sharing this small memory. I know that feeling too.'}
    assert client.post(f'/letterbox/{lid}/reply',headers=b,json=reply).status_code==200
    assert client.post(f'/letterbox/{lid}/reply',headers=b,json=reply).status_code==409
    assert client.get('/letterbox',headers=a).json()['letters'][0]['reply']==reply['text']
    assert client.post(f'/letterbox/{lid}/continue',headers=a,json={'consent':True}).status_code==200
    assert not client.get('/letterbox',headers=a).json()['letters'][0]['continuation']['mutual']
    assert client.post(f'/letterbox/{lid}/continue',headers=b,json={'consent':True}).status_code==200
    assert client.get('/letterbox',headers=a).json()['letters'][0]['continuation']['mutual']
    assert client.delete('/letterbox/account',headers=b).status_code==200
    assert client.get('/letterbox',headers=a).json()['letters'][0]['reply'] is None
    assert client.get('/letterbox',headers=b).status_code==401

def test_real_letters_explicit_consent_and_preferences(tmp_path,monkeypatch):
    from app import letterbox
    monkeypatch.setattr(letterbox,'PATH',str(tmp_path/'letters.sqlite'))
    assert client.post('/letterbox/enable',json={'adult_attested':False,'consent':True,'themes':['connection']}).status_code==422
    assert client.post('/letterbox',json={'title':'Hello','body':'A long enough anonymous letter.','theme':'connection'}).status_code==401
    a=client.post('/letterbox/enable',json={'adult_attested':True,'consent':True,'themes':['connection']}).json()
    h={'Authorization':'Bearer '+a['token']}
    assert client.post('/letterbox/preferences',headers=h,json={'allow_receiving':False}).status_code==200
    with letterbox.db() as c:assert c.execute('select active from participants').fetchone()[0]==0
