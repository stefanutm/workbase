import Link from "next/link";
import { getSession } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { acceptInvitation } from "@/app/actions";
import { ThemeToggle } from "@/components/theme-toggle";
export default async function InvitePage({params}:{params:Promise<{token:string}>}) {
 const {token}=await params;const session=await getSession();
 const {createHash}=await import("node:crypto");
 const hash=createHash("sha256").update(token).digest("hex");
 const invite=await prisma.invitation.findUnique({where:{tokenHash:hash},include:{workspace:true}});
 if(!invite||invite.expiresAt<new Date()) return <main className="auth-page"><div className="auth-header"><Link className="brand" href="/"><span className="mark">W.</span>Workbase</Link><ThemeToggle/></div><section className="auth-card"><div className="eyebrow">INVITATION LINK</div><h1>This link has expired.</h1><p>Ask a workspace admin to create a fresh invite.</p><Link className="button primary" href="/">Back to Workbase</Link></section></main>;
 if(!session) return <main className="auth-page"><section className="auth-card"><div className="eyebrow">YOU’RE INVITED</div><h1>Join {invite.workspace.name}.</h1><p>This invite is for <b>{invite.email}</b>. Sign in or create an account with that email to accept.</p><div className="invite-auth-actions"><Link className="button primary" href={"/login?next="+encodeURIComponent("/invite/"+token)}>Sign in ↗</Link><Link className="quiet-link" href={"/register?next="+encodeURIComponent("/invite/"+token)}>Create account</Link></div></section></main>;
 if(session.user.email.toLowerCase()!==invite.email.toLowerCase()) return <main className="auth-page"><section className="auth-card"><div className="eyebrow">WRONG ACCOUNT</div><h1>Switch accounts.</h1><p>This invite was sent to {invite.email}. You’re signed in as {session.user.email}.</p><Link className="button primary" href="/login">Sign in as invitee ↗</Link></section></main>;
 const accept=acceptInvitation.bind(null,token);
 return <main className="auth-page"><section className="auth-card"><div className="eyebrow">YOU’RE INVITED</div><h1>Join {invite.workspace.name}.</h1><p>You’ll join as a {invite.role.toLowerCase()}.</p><form action={accept}><button className="button primary">Accept invitation ↗</button></form></section></main>;
}
