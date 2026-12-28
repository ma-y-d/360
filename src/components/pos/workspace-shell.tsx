"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, BarChart3, ChevronRight, CircleDollarSign, ClipboardList, Clock3, LayoutDashboard, Menu, Monitor, Settings2, Table2, Users, UsersRound, X } from "lucide-react";
import { useWorkspace } from "./workspace-context";
import { WorkspaceDialog } from "./workspace-dialog";

export const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Tables", href: "/tables", icon: Table2 },
  { label: "Active Sessions", href: "/sessions", icon: Clock3 },
  { label: "Point of Sale", href: "/pos", icon: Monitor },
  { label: "Transactions", href: "/transactions", icon: CircleDollarSign },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Staff", href: "/staff", icon: UsersRound },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings2 },
];
export function BrandMark({ small = false }: { small?: boolean }) {
  return <svg className={small ? "brand-mark small" : "brand-mark"} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <path d="M22 3 41 36H3L22 3Z" stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round"/>
    <circle cx="22" cy="19" r="4.3" fill="currentColor"/><circle cx="15.5" cy="30" r="4.3" fill="currentColor"/><circle cx="28.5" cy="30" r="4.3" fill="currentColor"/>
  </svg>;
}
export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { now, clubName, notice, demoMode, loading, dataError, tables, initializeFloor } = useWorkspace();
  const [menuOpen, setMenuOpen] = useState(false);
  const current = navigation.find(item => item.href === pathname)?.label || "Workspace";
  const date = now ? new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "Asia/Ulaanbaatar" }).format(now) : "Today";
  if (pathname === "/login") return <>{children}</>;
  return <div className="app-shell">
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={"sidebar " + (menuOpen ? "sidebar-open" : "")}>
      <div className="brand"><BrandMark/><div><strong>360 BILLIARD</strong><span>POS WORKSPACE</span></div><button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={20}/></button></div>
      <div className="nav-group"><div className="nav-label">Workspace</div>
        {navigation.slice(0, 5).map(({ label, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={"nav-item " + (pathname === href ? "selected" : "")} aria-current={pathname === href ? "page" : undefined}><Icon size={19} strokeWidth={1.7}/><span>{label}</span>{pathname === href && <i/>}</Link>)}
      </div>
      <div className="nav-group"><div className="nav-label">Management</div>
        {navigation.slice(5).map(({ label, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={"nav-item " + (pathname === href ? "selected" : "")} aria-current={pathname === href ? "page" : undefined}><Icon size={19} strokeWidth={1.7}/><span>{label}</span>{pathname === href && <i/>}</Link>)}
      </div>
      <div className="sidebar-bottom">
        <div className="club-card"><div className="club-avatar"><BrandMark small/></div><div className="club-text"><strong>{clubName}</strong><span>Main branch</span></div></div>
        <div className="sidebar-version"><span className="status-dot"/> Workspace v1.0</div>
      </div>
    </aside>
    <div className="main-frame">
      <header className="topbar">
        <div className="breadcrumbs"><button className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{current}</strong></div>
        <div className="topbar-right"><span className="demo-badge"><Activity size={13}/> {demoMode ? "Local demo" : "Live workspace"}</span><span className="top-divider"/><span className="top-date"><Clock3 size={15}/>{date}</span><div className="top-avatar" title="Demo operator">OP</div></div>
      </header>
      <main className="content">{loading ? <p role="status">Loading workspace…</p> : dataError ? <div className="panel padded-panel" role="alert">Workspace data unavailable. {dataError} Please check the connection and try again.</div> : tables.length === 0 ? <div className="panel padded-panel"><h2>Set up your place</h2><p>No pool tables are available yet.</p><button className="button primary" onClick={() => void initializeFloor()}>Initialize eight tables</button></div> : <div className="route-content" key={pathname}>{children}</div>}</main>
    </div>
    <WorkspaceDialog/>
    {notice && <div className="toast" role="status"><ClipboardList size={17}/>{notice}</div>}
  </div>;
}
