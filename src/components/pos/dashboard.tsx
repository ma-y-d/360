"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Banknote, CircleDollarSign, Clock3, LayoutGrid, Table2, TrendingUp, Wallet } from "lucide-react";
import { duration, elapsedSeconds, money, sessionCost } from "@/lib/pos/mock-data";
import { useWorkspace } from "./workspace-context";
import { TableFloor } from "./table-floor";

export function PageHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow"><span/> CLUB OPERATIONS</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
export function PanelHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return <div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="text-link" href={href}>{children}<ArrowRight size={15}/></Link>;
}
export function RevenueChart() {
  const { transactions, now } = useWorkspace();
  const [range, setRange] = useState("7");
  const [hover, setHover] = useState<number | null>(null);

  const days = Number(range);
  const dayKey = (time: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "2-digit", day: "2-digit" }).format(time);
  const reference = now;
  const values = Array.from({ length: days }, (_, i) => {
    const key = dayKey(reference - (days - 1 - i) * 86400000);
    return transactions.filter(t => dayKey(t.at) === key).reduce((sum, t) => sum + t.amount, 0);
  });
  const max = Math.max(1500000, Math.ceil(Math.max(...values) / 500000) * 500000);
  const width = 700, height = 190, inset = 5;
  const points = values.map((v, i) => ({ x: inset + i * (width - inset * 2) / (values.length - 1), y: height - 8 - v / max * (height - 16) }));
  const line = points.reduce((path, p, i) => {
    if (!i) return "M " + p.x + " " + p.y;
    const prev = points[i - 1], mid = (prev.x + p.x) / 2;
    return path + " C " + mid + " " + prev.y + ", " + mid + " " + p.y + ", " + p.x + " " + p.y;
  }, "");
  const selected = hover ?? values.length - 1;
  const point = points[selected] || points[points.length - 1];
  const labels = Array.from({ length: 7 }, (_, i) => {
    if (!now) return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i];
    const date = new Date(now - (6 - i) * (range === "7" ? 1 : 5) * 86400000);
    return new Intl.DateTimeFormat("en-US", range === "7" ? { weekday: "short", timeZone: "Asia/Ulaanbaatar" } : { month: "short", day: "numeric", timeZone: "Asia/Ulaanbaatar" }).format(date);
  });
  const axis = [max, max * 2 / 3, max / 3, 0].map(n => n >= 1000000 ? (n / 1000000).toFixed(1) + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : "0");
  return <section className="panel revenue-panel">
    <PanelHeading title="Revenue analytics" subtitle="Revenue performance over time" action={<div className="select-wrap"><select aria-label="Revenue period" value={range} onChange={e => { setRange(e.target.value); setHover(null); }}><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>}/>
    <div className="chart-layout">
      <div className="chart-axis">{axis.map((a, i) => <span key={i}>{a}</span>)}</div>
      <div className="chart-area" onPointerLeave={() => setHover(null)}>
        <svg className="chart-svg" viewBox={"0 0 " + width + " " + height} preserveAspectRatio="none" role="img" aria-label="Revenue trend chart"
          onPointerMove={e => { const rect = e.currentTarget.getBoundingClientRect(); const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)); setHover(Math.round(ratio * (values.length - 1))); }}>
          <defs><linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#20c993" stopOpacity=".30"/><stop offset="100%" stopColor="#20c993" stopOpacity=".015"/></linearGradient></defs>
          {[0, 1, 2, 3].map(i => <line key={i} x1="0" y1={8 + i * (height - 16) / 3} x2={width} y2={8 + i * (height - 16) / 3} stroke="#29332f" strokeDasharray="4 5" vectorEffect="non-scaling-stroke"/>)}
          <path d={line + " L " + points[points.length - 1].x + " " + (height - 8) + " L " + inset + " " + (height - 8) + " Z"} fill="url(#revenue-fill)"/>
          <path d={line} stroke="#36d7a1" strokeWidth="2.8" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
          <line x1={point.x} y1={point.y} x2={point.x} y2={height - 8} stroke="#3a9d7b" strokeDasharray="4 4" vectorEffect="non-scaling-stroke"/>
          <circle cx={point.x} cy={point.y} r="7" fill="#1c6049" stroke="#36d7a1" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
          <circle cx={point.x} cy={point.y} r="3.3" fill="#83f1c9"/>
        </svg>
        <div className={"chart-tip " + (selected > values.length * .75 ? "tip-right" : "")} style={{ left: Math.max(4, Math.min(96, point.x / width * 100)) + "%", top: Math.max(0, point.y / height * 100 - 23) + "%" }}>{money(values[selected])}</div>
      </div>
    </div>
    <div className="chart-labels">{labels.map((label, i) => <span key={i}>{label}</span>)}</div>
  </section>;
}
export function OccupancyPanel() {
  const { tables, sessions } = useWorkspace();
  const occupied = sessions.length, available = tables.length - occupied;
  const percent = tables.length ? Math.round(occupied / tables.length * 100) : 0;
  return <section className="panel occupancy-panel">
    <PanelHeading title="Table occupancy" subtitle="Live floor status" action={<Link href="/tables" className="icon-link" aria-label="View tables"><ArrowUpRight size={17}/></Link>}/>
    <div className="occupancy-body">
      <div className="donut">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48" fill="none" stroke="#25483c" strokeWidth="12"/><circle cx="60" cy="60" r="48" fill="none" stroke="#39d6a0" strokeWidth="12" strokeLinecap="round" strokeDasharray={Math.max(0, 301.59 * percent / 100 - 5) + " 301.59"} transform="rotate(-90 60 60)"/></svg>
        <div className="donut-center"><strong>{tables.length}</strong><span>Tables</span></div>
      </div>
      <div className="occupancy-legend">
        <div><span className="legend-dot bright"/><span>Occupied</span><strong>{occupied}</strong></div>
        <div><span className="legend-dot muted"/><span>Available</span><strong>{available}</strong></div>
      </div>
    </div>
    <div className="occupancy-footer"><span>Utilization rate</span><strong>{percent}%</strong></div>
  </section>;
}
export function SessionTable({ limit, showStart = false }: { limit?: number; showStart?: boolean }) {
  const { sessions, tables, now, setDialog } = useWorkspace();
  const rows = limit ? sessions.slice(0, limit) : sessions;
  if (!rows.length) return <div className="empty-state"><Clock3 size={24}/><strong>No active sessions</strong><span>Start a session from an available table.</span><button className="button secondary" onClick={() => setDialog({ type: "start" })}>Start session</button></div>;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Table</th><th>Customer</th>{showStart && <th>Started</th>}<th>Duration</th><th>Current cost</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
    <tbody>{rows.map(s => { const table = tables.find(t => t.id === s.tableId); if (!table) return null;
      return <tr key={s.id}><td><span className="table-name"><span className="table-icon"><Table2 size={16}/></span>{table.name}</span></td><td>{s.customer}</td>{showStart && <td>{now ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ulaanbaatar" }).format(now - elapsedSeconds(s, now) * 1000) : "—"}</td>}<td className="mono">{duration(elapsedSeconds(s, now))}</td><td className="amount">{money(sessionCost(s, table, now))}</td><td><span className="pill"><i/>Active</span></td><td><button className="row-action" onClick={() => setDialog({ type: "payment", sessionId: s.id })}>End</button></td></tr>;
    })}</tbody></table></div>;
}
export function TransactionTable({ limit, method = "All" }: { limit?: number; method?: string }) {
  const { transactions, tables, epoch } = useWorkspace();
  const filtered = transactions.filter(t => method === "All" || t.method === method);
  const rows = limit ? filtered.slice(0, limit) : filtered;
  if (!rows.length) return <div className="empty-state"><Wallet size={24}/><strong>No transactions found</strong><span>Recorded payments will appear here.</span></div>;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Transaction</th><th>Table</th><th>Payment method</th><th>Time</th><th>Amount</th><th>Status</th></tr></thead>
    <tbody>{rows.map(t => <tr key={t.id}><td className="amount">{t.id}</td><td>{tables.find(x => x.id === t.tableId)?.name || "—"}</td><td>{t.method}</td><td>{epoch ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ulaanbaatar" }).format(t.at < 0 ? epoch + t.at * 60000 : t.at) : "—"}</td><td className="amount">{money(t.amount)}</td><td><span className="pill"><i/>Recorded</span></td></tr>)}</tbody>
  </table></div>;
}
export function Dashboard() {
  const { tables, sessions, transactions } = useWorkspace();
  const revenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const available = tables.length - sessions.length;
  const metrics = [
    { label: "Today's revenue", value: money(revenue), icon: CircleDollarSign, detail: "Recorded today", accent: true },
    { label: "Active sessions", value: String(sessions.length).padStart(2, "0"), icon: Clock3, detail: "Currently playing" },
    { label: "Available tables", value: String(available).padStart(2, "0"), icon: LayoutGrid, detail: "Ready for play" },
    { label: "Occupied tables", value: String(sessions.length).padStart(2, "0"), icon: Table2, detail: "In use right now" },
  ];
  return <>
    <PageHeading title="Club overview" description="A live snapshot of your billiard club operations." action={<Link className="button primary" href="/pos"><Banknote size={17}/>Open point of sale<ArrowUpRight size={16}/></Link>}/>
    <div className="metrics-grid">{metrics.map(({ label, value, icon: Icon, detail, accent }) => <div className={"metric-card " + (accent ? "metric-accent" : "")} key={label}>
      <div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={19} strokeWidth={1.7}/></div></div>
      <strong className="metric-value">{value}</strong><div className="metric-detail">{accent ? <TrendingUp size={14}/> : <span className="tiny-dot"/>}{detail}</div>
    </div>)}</div>
    <section className="floor-section"><PanelHeading title="Live table floor" subtitle="Table availability and session timers" action={<TextLink href="/tables">Manage tables</TextLink>}/><TableFloor/></section>
    <div className="analytics-grid"><RevenueChart/><OccupancyPanel/></div>
    <section className="panel list-panel"><PanelHeading title="Active sessions" subtitle="Sessions currently running on the floor" action={<TextLink href="/sessions">View all</TextLink>}/><SessionTable limit={4}/></section>
    <section className="panel list-panel"><PanelHeading title="Recent transactions" subtitle="Latest recorded payments" action={<TextLink href="/transactions">View all</TextLink>}/><TransactionTable limit={5}/></section>
  </>;
}
