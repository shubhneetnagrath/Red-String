'use client';
import {useState} from 'react';
import {Flag} from 'lucide-react';
import {Modal} from './Modal';
import {ThreadButton} from './ThreadButton';
import {inputClass} from './Experience';
import {usePrivate} from '@/lib/private-store';
import {toast} from '@/lib/toast';
export function ReportButton({target}:{target:string}){const [open,setOpen]=useState(false);const [reason,setReason]=useState('Harassment or threats');const [details,setDetails]=useState('');return <><button className="inline-flex items-center gap-1 text-xs text-burgundy/60 hover:text-crimson" onClick={()=>setOpen(true)}><Flag size={13}/>Report</button><Modal open={open} onClose={()=>setOpen(false)} title="Keep this space safe"><p className="mb-4 text-xs leading-6 text-burgundy/65">This demo records reports locally. No human moderation team receives them. In immediate danger, contact local emergency services.</p><label className="text-xs">Reason<select className={`${inputClass} mt-2`} value={reason} onChange={e=>setReason(e.target.value)}>{['Harassment or threats','Personal information','Hate or exploitation','Spam','Other concern'].map(x=><option key={x}>{x}</option>)}</select></label><label className="mt-4 block text-xs">Additional context<textarea className={`${inputClass} mt-2`} value={details} onChange={e=>setDetails(e.target.value)} maxLength={1000}/></label><ThreadButton className="mt-4" onClick={()=>{usePrivate.getState().report({target,reason,details});setOpen(false);toast('Report saved locally. You can review it in Safety.')}}>Record report</ThreadButton></Modal></>}
