"use client";
import { FormEvent, useState } from "react";
import { createInvitation } from "@/app/actions";
export function InviteForm({workspaceId}:{workspaceId:string}) {
 const [url,setUrl]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setError("");setUrl("");setBusy(true);const result=await createInvitation(new FormData(e.currentTarget));setBusy(false);if(result.error){setError(result.error);return}setUrl(result.url||"")}
 return <><form onSubmit={submit}><input type="hidden" name="workspaceId" value={workspaceId}/><input name="email" type="email" required placeholder="teammate@company.com"/><select name="role" defaultValue="MEMBER"><option value="MEMBER">Member</option><option value="MANAGER">Manager</option><option value="GUEST">Guest</option></select><button className="button primary compact" disabled={busy}>{busy?"Creating…":"Create invite ↗"}</button></form>{error&&<p className="invite-error">{error}</p>}{url&&<div className="invite-link"><span>Invite link (expires in 7 days)</span><input readOnly value={url}/><button type="button" className="button primary compact" onClick={()=>navigator.clipboard.writeText(url)}>Copy link</button></div>}</>
}
