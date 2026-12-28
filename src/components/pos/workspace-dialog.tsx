"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Banknote, Check, CreditCard, Landmark, Play, QrCode, Table2, X } from "lucide-react";
import { duration, elapsedSeconds, money, paymentMethods, sessionCost, type PaymentMethod } from "@/lib/pos/mock-data";
import { useWorkspace } from "./workspace-context";

const paymentIcons = { QPay: QrCode, "Bank app": Landmark, Cash: Banknote, Card: CreditCard };
export function WorkspaceDialog() {
  const { dialog, setDialog } = useWorkspace();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!dialog || !element) return;
    if (!element.open) element.showModal();
    return () => { if (element.open) element.close(); };
  }, [dialog]);
  if (!dialog) return null;
  return <dialog ref={ref} className="modal" onCancel={() => setDialog(null)} onClick={e => { if (e.target === e.currentTarget) setDialog(null); }}>
    <div className="modal-inner">
      <button className="modal-close" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={19}/></button>
      {dialog.type === "start" && <StartForm key={String(dialog.tableId)}/>}
      {dialog.type === "payment" && <PaymentForm key={dialog.sessionId} sessionId={dialog.sessionId}/>}
      {dialog.type === "table" && <TableForm key={String(dialog.tableId)} tableId={dialog.tableId}/>}
    </div>
  </dialog>;
}
function StartForm() {
  const { tables, sessions, startSession, setDialog } = useWorkspace();
  const available = tables.filter(t => !sessions.some(s => s.tableId === t.id));
  const dialog = useWorkspace().dialog;
  const [tableId, setTableId] = useState(dialog?.type === "start" && dialog.tableId ? dialog.tableId : available[0]?.id || 0);
  const [customer, setCustomer] = useState("");
  function submit(e: FormEvent) { e.preventDefault(); startSession(tableId, customer); }
  return <form onSubmit={submit}>
    <div className="modal-symbol"><Play size={21}/></div><h2>Start a session</h2><p className="modal-description">Choose an available table to begin tracking play.</p>
    {available.length ? <><label className="field">Table<select value={tableId} onChange={e => setTableId(Number(e.target.value))}>{available.map(t => <option key={t.id} value={t.id}>{t.name} · {money(t.rate)} / hr</option>)}</select></label>
      <label className="field">Customer <span className="optional">Optional</span><input value={customer} onChange={e => setCustomer(e.target.value)} placeholder="Walk-in" maxLength={60}/></label>
      <button className="button primary modal-submit" type="submit"><Play size={16}/>Start session</button></> :
      <div className="empty-state"><Table2 size={22}/><strong>All tables are occupied</strong><button type="button" className="button secondary" onClick={() => setDialog(null)}>Close</button></div>}
  </form>;
}
function PaymentForm({ sessionId }: { sessionId: string }) {
  const { sessions, tables, now, recordPayment, setDialog } = useWorkspace();
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [confirmed, setConfirmed] = useState(false);
  const session = sessions.find(s => s.id === sessionId);
  const table = tables.find(t => t.id === session?.tableId);
  if (!session || !table) return <div className="empty-state"><strong>Session unavailable</strong><button className="button secondary" onClick={() => setDialog(null)}>Close</button></div>;
  return <form onSubmit={e => { e.preventDefault(); if (confirmed) recordPayment(sessionId, method); }}>
    <div className="modal-symbol"><Banknote size={22}/></div><h2>Confirm payment</h2><p className="modal-description">Record a payment received outside this demo workspace.</p>
    <div className="checkout-summary"><div><span>{table.name}</span><small>{duration(elapsedSeconds(session, now))} elapsed</small></div><strong>{money(sessionCost(session, table, now))}</strong></div>
    <div className="field-label">Payment method</div><div className="payment-options">{paymentMethods.map(m => { const Icon = paymentIcons[m]; return <button type="button" key={m} className={"payment-option " + (method === m ? "chosen" : "")} onClick={() => setMethod(m)}><Icon size={18}/>{m}{method === m && <Check size={14}/>}</button>; })}</div>
    <label className="confirm-check"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)}/>I confirm payment was received externally.</label>
    <button type="submit" disabled={!confirmed} className="button primary modal-submit"><Check size={16}/>Record payment & end session</button>
  </form>;
}
function TableForm({ tableId }: { tableId?: number }) {
  const { tables, sessions, saveTable } = useWorkspace();
  const table = tables.find(t => t.id === tableId);
  const occupied = sessions.some(s => s.tableId === tableId);
  const [name, setName] = useState(table?.name || "");
  const [rate, setRate] = useState(String(table?.rate || 15000));
  const kind = "Pool";
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const price = Number(rate);
    if (!name.trim() || !Number.isFinite(price) || price < 1000) { setError("Enter a name and an hourly rate of at least 1,000 ₮."); return; }
    if (tables.some(t => t.id !== tableId && t.name.toLowerCase() === name.trim().toLowerCase())) { setError("A table with this name already exists."); return; }
    saveTable({ name: name.trim(), rate: price, kind }, tableId);
  }
  return <form onSubmit={submit}><div className="modal-symbol"><Table2 size={22}/></div><h2>{table ? "Edit table" : "Add a table"}</h2><p className="modal-description">Configure the table details and hourly rate.</p>
    <label className="field">Table name (Table 01 format)<input value={name} onChange={e => setName(e.target.value)} required maxLength={40} placeholder="Table 09"/></label>

    <label className="field">Hourly rate (₮)<input type="number" min="1000" step="1000" value={rate} onChange={e => setRate(e.target.value)} disabled={occupied} required/>{occupied && <span className="optional">Rate is fixed while a session is active.</span>}</label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary modal-submit" type="submit"><Check size={16}/>Save table</button>
  </form>;
}
