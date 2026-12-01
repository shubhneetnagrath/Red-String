"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Menu, X, ShieldCheck } from "lucide-react";
import { Logo, Wordmark } from "./Logo";
import { CursorDot } from "./CursorDot";
import { Toaster } from "./Toaster";
import { useStore, useHydrated } from "@/lib/store";

const NAV = [
  { href: "/threadboard", label: "Threadboard" },
  { href: "/coincidence", label: "Coincidence Engine" },
  { href: "/paths-crossed", label: "Paths Crossed" },
  { href: "/letters", label: "Letters" },
  { href: "/map-game", label: "Two Halves of a Map" },
  { href: "/thread-map", label: "Thread Map" },
  { href: "/daily", label: "Daily Thread" },
  { href: "/archive", label: "Archive" },
];

const HIDDEN = new Set(["/", "/onboarding", "/auth"]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const hydrated = useHydrated();
  const authed = useStore((s) => s.authed);
  const notifications = useStore((s) => s.notifications);
  const profile = useStore((s) => s.profile);
  const [menu, setMenu] = useState(false);

  const showNav = !HIDDEN.has(pathname);
  const unread = hydrated ? notifications.filter((n) => !n.read).length : 0;
  const home = authed ? "/threadboard" : "/";

  return (
    <>
      <CursorDot />
      {showNav && (
        <header className="sticky top-0 z-40 border-b border-crimson/10 bg-cream/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
            <Link href={home} className="flex items-center gap-2.5">
              <Logo size={26} animate={false} />
              <Wordmark className="text-[17px]" />
            </Link>

            <nav className="ml-4 hidden items-center gap-1 lg:flex">
              {NAV.slice(0, 4).map((n) => (
                <NavLink key={n.href} {...n} active={pathname === n.href} />
              ))}
              <details className="relative group">
                <summary className="cursor-pointer list-none rounded-full px-3 py-2 text-sm text-burgundy/70 hover:bg-crimson/5 hover:text-crimson">More</summary>
                <div className="absolute left-0 top-full hidden w-52 flex-col rounded-2xl border border-crimson/10 bg-paper p-2 shadow-thread group-open:flex">
                  {NAV.slice(4).map((n) => (
                    <Link
                      key={n.href}
                      onClick={e=>e.currentTarget.closest("details")?.removeAttribute("open")}
                      href={n.href}
                      className="rounded-xl px-3 py-2 text-sm text-burgundy/80 hover:bg-crimson/5 hover:text-crimson"
                    >
                      {n.label}
                    </Link>
                  ))}
                </div>
              </details>
            </nav>

            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href="/notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-burgundy/70 hover:bg-crimson/5 hover:text-crimson"
                aria-label="Notifications"
              >
                <Bell size={19} />
                {unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson px-1 text-[10px] font-semibold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link
                href={authed ? "/profile" : "/auth"}
                className="flex h-10 items-center gap-2 rounded-full border border-crimson/15 bg-paper px-3 text-sm text-burgundy hover:border-crimson/40"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-crimson/10 text-crimson">
                  <ShieldCheck size={15} />
                </span>
                <span className="hidden sm:inline">
                  {authed ? profile?.displayName ?? "You" : "Enter"}
                </span>
              </Link>
              <button
                onClick={() => setMenu(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-burgundy/70 hover:bg-crimson/5 hover:text-crimson lg:hidden"
                aria-label="Menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={showNav ? "min-h-[calc(100vh-4rem)]" : "min-h-screen"}>
        {children}
      </main>
      <Toaster />

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
              onClick={() => setMenu(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute right-0 top-0 h-full w-72 bg-cream p-6 shadow-thread"
            >
              <div className="mb-6 flex items-center justify-between">
                <Wordmark className="text-lg" />
                <button onClick={() => setMenu(false)} className="text-burgundy/60">
                  <X size={20} />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setMenu(false)}
                    className={`rounded-2xl px-4 py-3 text-sm ${
                      pathname === n.href
                        ? "bg-crimson/10 text-crimson"
                        : "text-burgundy hover:bg-crimson/5"
                    }`}
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-2 text-sm transition-colors ${
        active ? "bg-crimson/10 text-crimson" : "text-burgundy/70 hover:bg-crimson/5 hover:text-crimson"
      }`}
    >
      {label}
    </Link>
  );
}
