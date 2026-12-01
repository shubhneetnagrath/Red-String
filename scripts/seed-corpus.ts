import {QUOTES,LETTERS} from '../lib/seed';
import {writeFileSync} from 'node:fs';
writeFileSync('backend/data/corpus.json',JSON.stringify([...QUOTES.map(q=>({id:q.id,text:q.text,kind:'thought',author:'Red String editorial'})),...LETTERS.map(l=>({id:l.id,text:l.body,kind:'letter',author:l.anonAuthor}))],null,2));
console.log('Seeded editorial artifact corpus. No real people or private data.');
