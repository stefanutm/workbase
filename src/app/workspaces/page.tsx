import { redirect } from "next/navigation";
import { getSession } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { createWorkspace, signOut } from "@/app/actions";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
export default async function WorkspacesPage() {
  const session=await getSession(); if(!session) redirect("/login");
  const memberships=await prisma.workspaceMember.findMany({where:{userId:session.user.id},include:{workspace:true},orderBy:{createdAt:"asc"}});
  if(memberships.length===1) redirect("/w/"+memberships[0].workspace.slug);
  return <main className="workspace-picker"><header className="site-nav"><Link className="brand" href="/"><span className="mark">W.</span>Workbase</Link><div className="nav-actions"><ThemeToggle/><form action={signOut}><button className="quiet-link">Sign out</button></form></div></header><section className="picker-card"><div className="eyebrow">YOUR WORKSPACES</div><h1>Where are we<br/>working today?</h1><div className="workspace-list">{memberships.map(m=><Link className="workspace-link" key={m.id} href={"/w/"+m.workspace.slug}><span className="workspace-glyph">✳</span><span><b>{m.workspace.name}</b><small>{m.role.toLowerCase()} · {m.workspace.slug}</small></span><i>↗</i></Link>)}</div><div className="create-workspace"><h3>Create a workspace</h3><form action={createWorkspace}><input name="name" required minLength={2} maxLength={60} placeholder="e.g. Northstar Studio"/><button className="button primary">Create workspace ↗</button></form></div></section></main>;
}
