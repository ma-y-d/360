"use client";

import { Clock3, Pencil, Play, ReceiptText } from "lucide-react";
import { duration, elapsedSeconds, money, sessionCost } from "@/lib/pos/mock-data";
import { useWorkspace } from "./workspace-context";

function PoolTableIllustration({ occupied }: { occupied: boolean }) {
  return <svg className={"pool-illustration " + (occupied ? "is-occupied" : "")} viewBox="0 0 240 112" aria-hidden="true">
    <rect x="16" y="15" width="208" height="88" rx="13" className="pool-shadow"/>
    <rect x="16" y="9" width="208" height="88" rx="12" className="pool-rail"/>
    <rect x="23" y="16" width="194" height="74" rx="8" className="pool-rim"/>
    <rect x="30" y="23" width="180" height="60" rx="3" className="pool-felt"/>
    <path d="M34 24H106L111 28H38Z M134 24H206L202 28H129Z M34 82H106L111 78H38Z M134 82H206L202 78H129Z M31 30L35 34V72L31 76Z M209 30L205 34V72L209 76Z" className="pool-cushion"/>
    {[ [29,22], [120,20], [211,22], [29,84], [120,86], [211,84] ].map(([x,y], i) => <circle key={i} cx={x} cy={y} r="4.6" className="pool-pocket"/>)}
    {[55,78,162,185].map(x => <g key={x} className="pool-sight"><path d={`M${x} 13l2 2-2 2-2-2Z M${x} 89l2 2-2 2-2-2Z`}/></g>)}
    <circle cx="74" cy="53" r="4.2" className="pool-cue"/>
    <g className="pool-balls"><circle cx="163" cy="53" r="3.5"/><circle cx="169" cy="49.5" r="3.5"/><circle cx="169" cy="56.5" r="3.5"/><circle cx="175" cy="46" r="3.5"/><circle cx="175" cy="53" r="3.5"/><circle cx="175" cy="60" r="3.5"/></g>
  </svg>;
}

export function TableFloor({ editable = false }: { editable?: boolean }) {
  const { tables, sessions, now, setDialog } = useWorkspace();
  return <div className="table-cards floor-grid">{tables.map(t => {
    const session = sessions.find(s => s.tableId === t.id);
    return <article className={"panel floor-card " + (session ? "floor-occupied" : "floor-available")} key={t.id}>
      <div className="floor-card-heading"><div><h2>{t.name}</h2><p>{t.kind}</p></div>
        <span className="floor-status"><i/>{session ? "Occupied" : "Available"}</span>
      </div>
      <div className="floor-art"><PoolTableIllustration occupied={!!session}/></div>
      <div className="floor-stats">
        <div><span>Hourly rate</span><strong>{money(t.rate)}</strong></div>
        <div><span><Clock3 size={13}/>Duration</span><strong className="mono">{duration(session ? elapsedSeconds(session, now) : 0)}</strong></div>
      </div>
      {session && <div className="floor-cost"><span>Current cost</span><strong>{money(sessionCost(session, t, now))}</strong></div>}
      <div className="floor-actions">
        {editable && <button className="button secondary" onClick={() => setDialog({ type: "table", tableId: t.id })}><Pencil size={14}/>Edit</button>}
        <button className={"button " + (session ? "secondary" : "primary")} onClick={() => setDialog(session ? { type: "payment", sessionId: session.id } : { type: "start", tableId: t.id })}>
          {session ? <ReceiptText size={15}/> : <Play size={15}/>} {session ? "End session" : "Start session"}
        </button>
      </div>
    </article>;
  })}</div>;
}
