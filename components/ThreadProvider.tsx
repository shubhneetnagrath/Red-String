"use client";

import {useStore} from "@/lib/store";
import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig, useReducedMotion } from "framer-motion";

const MotionCtx = createContext<{ reduced: boolean }>({ reduced: false });

export function useMotionPref() {
  return useContext(MotionCtx);
}

export function ThreadProvider({ children }: { children: React.ReactNode }) {
  const allowLetters=useStore(s=>s.profile?.privacy.allowLetters);
  useEffect(()=>{const token=localStorage.getItem('rst-letterbox-token');if(token&&allowLetters!==undefined)fetch('/service/letterbox/preferences',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({allow_receiving:allowLetters})}).catch(()=>{});},[allowLetters]);
  const reduced = useReducedMotion() ?? false;
  const [val, setVal] = useState({ reduced });
  useEffect(() => setVal({ reduced }), [reduced]);
  return <MotionCtx.Provider value={val}><MotionConfig reducedMotion="user">{children}</MotionConfig></MotionCtx.Provider>;
}
