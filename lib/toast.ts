"use client";

import { create } from "zustand";

export type ToastTone = "default" | "success" | "crimson" | "warn";
interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}
interface ToastState {
  toasts: Toast[];
  push: (text: string, tone?: ToastTone) => void;
  remove: (id: number) => void;
}

let counter = 0;

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (text, tone = "default") => {
    const id = ++counter;
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }));
    setTimeout(() => get().remove(id), 3200);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(text: string, tone?: ToastTone) {
  useToast.getState().push(text, tone);
}
