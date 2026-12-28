"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { initialTables, initialSessions, initialTransactions, sessionCost, type BilliardTable, type Session, type Transaction, type PaymentMethod } from "@/lib/pos/mock-data";

export type Dialog = { type: "start"; tableId?: number } | { type: "payment"; sessionId: string } | { type: "table"; tableId?: number } | null;
type Workspace = {
  tables: BilliardTable[]; sessions: Session[]; transactions: Transaction[];
  now: number; epoch: number; dialog: Dialog; setDialog: (dialog: Dialog) => void;
  clubName: string; setClubName: (name: string) => void; notice: string;
  demoMode: boolean; loading: boolean; dataError: string; initializeFloor: () => Promise<void>;
  startSession: (tableId: number, customer: string) => Promise<void>;
  recordPayment: (sessionId: string, method: PaymentMethod) => Promise<void>;
  saveTable: (table: Omit<BilliardTable, "id">, id?: number) => Promise<void>;
};
const Context = createContext<Workspace | null>(null);
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Workspace provider is missing.");
  return value;
}
function message(error: unknown) {
  return error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String(error.message) : "Unable to load data.";
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const demoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const [tables, setTables] = useState<BilliardTable[]>(demoMode ? initialTables : []);
  const [sessions, setSessions] = useState<Session[]>(demoMode ? initialSessions : []);
  const [transactions, setTransactions] = useState<Transaction[]>(demoMode ? initialTransactions : []);
  const [now, setNow] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [clubName, updateClubName] = useState(demoMode ? "360 Billiard Club" : "");
  const [clubId, setClubId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  async function refresh() {
    const db = getSupabaseClient();
    const clubs = await db.from("clubs").select("id,name").order("id").limit(1);
    if (clubs.error) throw clubs.error;
    const club = clubs.data[0];
    setClubId(club?.id ?? null);
    updateClubName(club?.name ?? "");
    if (!club) { setTables([]); setSessions([]); setTransactions([]); return; }
    const floor = await db.from("billiard_tables").select("id,table_number,hourly_rate").eq("club_id", club.id).order("table_number");
    if (floor.error) throw floor.error;
    const ids = floor.data.map(t => t.id);
    const runs = ids.length ? await db.from("sessions").select("id,table_id,started_at,ended_at,hourly_rate").in("table_id", ids) : { data: [], error: null };
    if (runs.error) throw runs.error;
    const sessionIds = runs.data.map(s => s.id);
    const payments = sessionIds.length ? await db.from("payments").select("id,session_id,amount,method,recorded_at").in("session_id", sessionIds).order("recorded_at", { ascending: false }) : { data: [], error: null };
    if (payments.error) throw payments.error;
    setTables(floor.data.map(t => ({ id: t.id, name: "Table " + String(t.table_number).padStart(2, "0"), rate: t.hourly_rate, kind: "Pool", number: t.table_number })));
    setSessions(runs.data.filter(s => !s.ended_at).map(s => ({ id: String(s.id), tableId: s.table_id, elapsed: 0, anchoredAt: Date.parse(s.started_at), customer: "Walk-in", rate: s.hourly_rate })));
    const byId = new Map(runs.data.map(s => [s.id, s.table_id]));
    setTransactions(payments.data.map(p => ({ id: "TX-" + p.id, tableId: byId.get(p.session_id)!, customer: "Walk-in", amount: p.amount, method: p.method as PaymentMethod, at: Date.parse(p.recorded_at) })));
  }
  useEffect(() => {
    let active = true;
    const sync = async () => {
      try { await refresh(); if (active) setDataError(""); }
      catch (e) { if (active) setDataError(message(e)); }
      finally { if (active) setLoading(false); }
    };
    const first = window.setTimeout(() => { if (demoMode) setLoading(false); else void sync(); }, 0);
    const poll = window.setInterval(() => { if (!demoMode) void sync(); }, 15000);
    const tick = () => { const time = Date.now(); setNow(time); setEpoch(previous => previous || time); };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => { active = false; window.clearTimeout(first); window.clearInterval(poll); window.clearInterval(timer); };
  }, [demoMode]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);
  async function change(action: () => Promise<void>, success: string) {
    try { await action(); await refresh(); setDataError(""); setDialog(null); setNotice(success); }
    catch (e) { setDataError(message(e)); setNotice("Data could not be saved. Check the message on the workspace."); }
  }
  async function initializeFloor() {
    if (tables.length > 0) return;
    await change(async () => {
      const db = getSupabaseClient();
      let id = clubId;
      if (id === null) {
        const club = await db.from("clubs").insert({ name: "360 Billiard Club" }).select("id").single();
        if (club.error) throw club.error;
        id = club.data.id;
      }
      const result = await db.from("billiard_tables").insert(Array.from({ length: 8 }, (_, i) => ({ club_id: id, table_number: i + 1, hourly_rate: 15000 })));
      if (result.error) throw result.error;
    }, "Eight tables initialized.");
  }
  async function startSession(tableId: number) {
    const table = tables.find(t => t.id === tableId);
    if (!table || sessions.some(s => s.tableId === tableId)) return;
    if (demoMode) {
      setSessions(previous => [...previous, { id: "s" + Date.now(), tableId, customer: "Walk-in", elapsed: 0, anchoredAt: Date.now(), rate: table.rate }]);
      setDialog(null); setNotice("Demo session started."); return;
    }
    await change(async () => {
      const result = await getSupabaseClient().from("sessions").insert({ table_id: tableId, started_at: new Date().toISOString(), hourly_rate: table.rate });
      if (result.error) throw result.error;
    }, "Session started.");
  }
  async function recordPayment(sessionId: string, method: PaymentMethod) {
    const session = sessions.find(s => s.id === sessionId);
    const table = tables.find(t => t.id === session?.tableId);
    if (!session || !table) return;
    if (demoMode) {
      setTransactions(previous => [{ id: "TX-" + Date.now(), tableId: table.id, customer: session.customer, amount: sessionCost(session, table, Date.now()), method, at: Date.now() }, ...previous]);
      setSessions(previous => previous.filter(s => s.id !== sessionId));
      setDialog(null); setNotice("Demo payment recorded."); return;
    }
    await change(async () => {
      const db = getSupabaseClient();
      const amount = sessionCost(session, table, Date.now());
      const payment = await db.from("payments").insert({ session_id: Number(sessionId), amount, method });
      if (payment.error) throw payment.error;
      const end = await db.from("sessions").update({ ended_at: new Date().toISOString() }).eq("id", Number(sessionId));
      if (end.error) throw new Error("Payment recorded, but session could not be ended. Please reconcile the session before retrying.");
    }, "Payment recorded. Table is available.");
  }
  async function saveTable(table: Omit<BilliardTable, "id">, id?: number) {
    if (demoMode) {
      setTables(previous => id ? previous.map(t => t.id === id ? { ...t, ...table } : t) : [...previous, { ...table, id: Math.max(0, ...previous.map(t => t.id)) + 1 }]);
      setDialog(null); setNotice("Demo table saved."); return;
    }
    if (clubId === null) return;
    await change(async () => {
      const db = getSupabaseClient();
      const number = Number(table.name.replace(/^Table\s*/i, ""));
      if (!Number.isInteger(number) || number < 1) throw new Error("Enter a valid table number.");
      const result = id ? await db.from("billiard_tables").update({ hourly_rate: table.rate, table_number: number }).eq("id", id) : await db.from("billiard_tables").insert({ club_id: clubId, table_number: number, hourly_rate: table.rate });
      if (result.error) throw result.error;
    }, id ? "Table updated." : "Table added.");
  }
  function setClubName(name: string) {
    if (demoMode) { updateClubName(name); setNotice("Demo place name updated."); return; }
    if (clubId === null) return;
    void change(async () => {
      const result = await getSupabaseClient().from("clubs").update({ name }).eq("id", clubId);
      if (result.error) throw result.error;
    }, "Place name updated.");
  }
  return <Context.Provider value={{ tables, sessions, transactions, now, epoch, dialog, setDialog, clubName, setClubName, notice, demoMode, loading, dataError, initializeFloor, startSession, recordPayment, saveTable }}>{children}</Context.Provider>;
}
