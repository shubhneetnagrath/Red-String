/** Browser calls stay same-origin. Provider keys only exist in the Python process. */
export async function requestAI(task:string,payload:Record<string,unknown>):Promise<{text:string;mode:string;generated:boolean}|null>{
 try {const res=await fetch('/service/ai/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,payload}),signal:AbortSignal.timeout(18000)});return res.ok?await res.json():null}catch{return null}
}
