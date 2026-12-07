"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
export function AuthForm({ mode, next }: { mode: "login"|"register"; next?: string }) {
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e:FormEvent<HTMLFormElement>) { e.preventDefault(); setError(""); setBusy(true); const f=new FormData(e.currentTarget); const email=String(f.get("email")); const password=String(f.get("password")); const name=String(f.get("name")||"");
    const result=mode==="register"?await authClient.signUp.email({name,email,password,callbackURL:next}):await authClient.signIn.email({email,password,callbackURL:next});
    setBusy(false); if(result.error){setError(result.error.message||"Something went wrong.");return;} router.push(next||"/"); router.refresh();
  }
  return <form className="auth-form" onSubmit={submit}>{mode==="register"&&<label>Your name<input name="name" required minLength={2} autoComplete="name" placeholder="Alex Lee"/></label>}<label>Email address<input name="email" type="email" required autoComplete="email" placeholder="you@company.com"/></label><label>Password<input name="password" type="password" required minLength={10} autoComplete={mode==="register"?"new-password":"current-password"} placeholder="At least 10 characters"/></label>{error&&<div className="form-error">{error}</div>}<button className="button primary" disabled={busy}>{busy?"Please wait…":mode==="register"?"Create account ↗":"Sign in ↗"}</button></form>
}
