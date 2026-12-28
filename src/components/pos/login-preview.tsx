"use client";

import { useState } from "react";
import { Eye, EyeOff, Phone, LockKeyhole, ArrowRight } from "lucide-react";
import { BrandMark } from "./workspace-shell";

export function LoginPreview() {
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  return <main className="login-preview">
    <div className="login-card">
      <div className="login-brand"><BrandMark/><div><strong>360 BILLIARD</strong><span>POS WORKSPACE</span></div></div>
      <div className="eyebrow"><span/> CLUB ACCESS</div>
      <h1>Welcome back</h1>
      <p className="login-intro">Sign in to your billiard club workspace.</p>
      <form onSubmit={e => { e.preventDefault(); setNotice("Visual preview only. Sign-in is not connected."); }}>
        <label className="field">Phone number
          <div className="login-input"><Phone size={17}/><span>+976</span><input type="tel" inputMode="numeric" autoComplete="off" placeholder="Enter phone number" value={phone} onChange={e => setPhone(e.target.value)}/></div>
        </label>
        <label className="field">Password
          <div className="login-input"><LockKeyhole size={17}/><input type={visible ? "text" : "password"} autoComplete="off" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)}/><button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
        </label>
        <div className="login-options"><label><input type="checkbox"/> Remember me</label><button type="button" onClick={() => setNotice("Password recovery is unavailable in this visual preview.")}>Forgot password?</button></div>
        <button className="button primary login-submit" type="submit">Sign in <ArrowRight size={17}/></button>
        {notice && <p role="status" className="muted-note">{notice}</p>}
      </form>
      <p className="login-foot">Interface preview · Authentication not connected</p>
    </div>
  </main>;
}
