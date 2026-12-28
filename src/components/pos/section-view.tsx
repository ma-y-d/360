"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Banknote, CalendarDays, CreditCard, Landmark, Plus, QrCode, Search, Settings2, Table2, Users, UsersRound, Wallet } from "lucide-react";
import { customers, duration, elapsedSeconds, money, paymentMethods, sessionCost, staff } from "@/lib/pos/mock-data";
import { OccupancyPanel, PageHeading, PanelHeading, RevenueChart, SessionTable, TransactionTable } from "./dashboard";
import { useWorkspace } from "./workspace-context";
import { TableFloor } from "./table-floor";

const paymentIcons = { QPay: QrCode, "Bank app": Landmark, Cash: Banknote, Card: CreditCard };
function TablesView() {
  const { setDialog } = useWorkspace();
  return <><PageHeading title="Billiard tables" description="Manage floor availability, table rates and live play." action={<button className="button primary" onClick={() => setDialog({ type: "table" })}><Plus size={17}/>Add table</button>}/>
    <TableFloor editable/>
  </>;
}
function SessionsView() {
  const { setDialog } = useWorkspace();
  return <><PageHeading title="Active sessions" description="Track live play and close sessions from the floor." action={<button className="button primary" onClick={() => setDialog({ type: "start" })}><Plus size={17}/>Start session</button>}/>
    <section className="panel list-panel"><PanelHeading title="Running sessions" subtitle="Timers update every second"/><SessionTable showStart/></section></>;
}
function PosView() {
  const { sessions, tables, now, setDialog } = useWorkspace();
  const [selected, setSelected] = useState("");
  const session = sessions.find(s => s.id === selected) || sessions[0];
  const table = tables.find(t => t.id === session?.tableId);
  return <><PageHeading title="Point of sale" description="Review a running session and record an externally received payment."/>
    <div className="pos-grid"><section className="panel padded-panel"><PanelHeading title="Select session" subtitle="Choose a session to review"/>
      {sessions.length ? <div className="session-choices">{sessions.map(s => <button className={"session-choice " + (session?.id === s.id ? "chosen" : "")} key={s.id} onClick={() => setSelected(s.id)}><span className="table-icon"><Table2 size={17}/></span><span><strong>{tables.find(t => t.id === s.tableId)?.name}</strong><small>{s.customer} · {duration(elapsedSeconds(s, now))}</small></span><ArrowRight size={16}/></button>)}</div> : <div className="empty-state"><Wallet size={24}/><strong>No active sessions</strong><button className="button secondary" onClick={() => setDialog({ type: "start" })}>Start session</button></div>}
    </section><section className="panel padded-panel"><PanelHeading title="Checkout" subtitle="Session payment summary"/>
      {session && table ? <><div className="checkout-summary"><div><span>{table.name}</span><small>{duration(elapsedSeconds(session, now))} elapsed</small></div><strong>{money(sessionCost(session, table, now))}</strong></div>
        <div className="field-label">Accepted recording methods</div><div className="payment-options">{paymentMethods.map(m => { const Icon = paymentIcons[m]; return <div className="payment-option" key={m}><Icon size={17}/>{m}</div>; })}</div>
        <button className="button primary modal-submit" onClick={() => setDialog({ type: "payment", sessionId: session.id })}>Review payment<ArrowRight size={16}/></button>
      </> : <div className="empty-state"><Wallet size={24}/><strong>Nothing to checkout</strong></div>}
      <p className="muted-note">Payment methods are recorded manually. No payment provider is connected.</p>
    </section></div>
  </>;
}
function TransactionsView() {
  const [method, setMethod] = useState("All");
  return <><PageHeading title="Transactions" description="Review recorded payments for the club."/>
    <section className="panel list-panel"><PanelHeading title="Payment history" subtitle="Recorded payments" action={<div className="select-wrap"><select aria-label="Filter payment method" value={method} onChange={e => setMethod(e.target.value)}><option>All</option>{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>}/><TransactionTable method={method}/></section></>;
}
function CustomersView() {
  const [search, setSearch] = useState("");
  const rows = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  return <><PageHeading title="Customers" description="Browse the demo customer directory and visit summaries."/>
    <section className="panel list-panel"><PanelHeading title="Customer directory" subtitle="Club visitors" action={<div className="search-field"><Search size={16}/><input aria-label="Search customers" placeholder="Search customers" value={search} onChange={e => setSearch(e.target.value)}/></div>}/>
      {rows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Customer</th><th>Visits</th><th>Total spent</th><th>Last visit</th></tr></thead><tbody>{rows.map(c => <tr key={c.name}><td><span className="table-name"><span className="table-icon"><Users size={16}/></span>{c.name}</span></td><td>{c.visits}</td><td className="amount">{money(c.spent)}</td><td>{c.last}</td></tr>)}</tbody></table></div> : <div className="empty-state"><Search size={22}/><strong>No matching customers</strong><span>Try a different search.</span></div>}
    </section></>;
}
function StaffView() {
  return <><PageHeading title="Staff" description="View the demo team roster and shift status."/><section className="panel list-panel"><PanelHeading title="Team roster" subtitle="Current shift overview"/>
    <div className="table-scroll"><table className="data-table"><thead><tr><th>Employee</th><th>Role</th><th>Shift</th></tr></thead><tbody>{staff.map(s => <tr key={s.name}><td><span className="table-name"><span className="table-icon"><UsersRound size={16}/></span>{s.name}</span></td><td>{s.role}</td><td><span className={"pill " + (s.shift === "Off shift" ? "neutral" : "")}><i/>{s.shift}</span></td></tr>)}</tbody></table></div></section></>;
}
function ReportsView() {
  const { transactions } = useWorkspace();
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  return <><PageHeading title="Reports" description="Review revenue trends and payment distribution."/><div className="analytics-grid"><RevenueChart/><OccupancyPanel/></div>
    <section className="panel padded-panel"><PanelHeading title="Payment breakdown" subtitle="Recorded demo payments"/>
      {paymentMethods.map(m => { const amount = transactions.filter(t => t.method === m).reduce((sum, t) => sum + t.amount, 0); const percent = total ? Math.round(amount / total * 100) : 0;
        return <div className="report-row" key={m}><span>{m}</span><div className="progress-track"><i style={{ width: percent + "%" }}/></div><strong>{money(amount)}</strong></div>;
      })}
    </section></>;
}
function SettingsView() {
  const { clubName, setClubName } = useWorkspace();
  const [name, setName] = useState(clubName);
  const [saved, setSaved] = useState(false);
  function submit(e: FormEvent) { e.preventDefault(); if (name.trim()) { setClubName(name.trim()); setSaved(true); } }
  return <><PageHeading title="Settings" description="Manage place details and table settings."/>
    <section className="panel padded-panel settings-panel"><PanelHeading title="Club profile" subtitle="Workspace details"/>
      <form onSubmit={submit}><label className="field">Club name<input required maxLength={40} value={name} onChange={e => { setName(e.target.value); setSaved(false); }}/></label><button className="button primary" type="submit"><Settings2 size={16}/>Save changes</button>{saved && <span className="saved-message" role="status"> Saving changes</span>}</form>
      <div className="settings-detail"><CalendarDays size={18}/><span>Currency: Mongolian Tugrik (₮)</span></div>
      <div className="settings-detail"><Table2 size={18}/><span>Default hourly rate: 15,000 ₮</span></div><Link className="text-link" href="/tables">Configure tables<ArrowRight size={15}/></Link>
    </section></>;
}
export function SectionView({ section }: { section: string }) {
  switch (section) {
    case "tables": return <TablesView/>;
    case "sessions": return <SessionsView/>;
    case "pos": return <PosView/>;
    case "transactions": return <TransactionsView/>;
    case "customers": return <CustomersView/>;
    case "staff": return <StaffView/>;
    case "reports": return <ReportsView/>;
    case "settings": return <SettingsView/>;
    default: return null;
  }
}
