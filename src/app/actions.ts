"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireMembership, requireRole } from "@/lib/tenant";

const workspaceSchema = z.object({ name: z.string().trim().min(2).max(60) });
export async function createWorkspace(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const parsed = workspaceSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) throw new Error("Enter a workspace name (2–60 characters).");
  const base = parsed.data.name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40) || "workspace";
  const slug = base + "-" + Math.random().toString(36).slice(2,7);
  const workspace = await prisma.workspace.create({ data: { name: parsed.data.name, slug, members: { create: { userId: session.user.id, role: "OWNER" } } } });
  redirect("/w/" + workspace.slug);
}
export async function createProject(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER"]);
  const name = z.string().trim().min(2).max(100).parse(formData.get("name"));
  await prisma.project.create({ data: { workspaceId: membership.workspaceId, name, description: String(formData.get("description") || "").slice(0,1000) } });
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function updateProject(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const projectId = String(formData.get("projectId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER"]);
  const parsed = z.object({ name: z.string().trim().min(2).max(100), description: z.string().max(1000) }).parse({ name: formData.get("name"), description: String(formData.get("description") || "") });
  const result = await prisma.project.updateMany({ where: { id: projectId, workspaceId: membership.workspaceId }, data: parsed });
  if (!result.count) throw new Error("Project not found in this workspace.");
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function createTask(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER","MEMBER"]);
  const parsed = z.object({ projectId: z.string().min(1), title: z.string().trim().min(2).max(180), priority: z.enum(["LOW","MEDIUM","HIGH","URGENT"]), assigneeId: z.string().optional(), description: z.string().max(1000), dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).parse({ projectId: formData.get("projectId"), title: formData.get("title"), priority: formData.get("priority"), assigneeId: String(formData.get("assigneeId") || "") || undefined, description: String(formData.get("description") || ""), dueDate: String(formData.get("dueDate") || "") || undefined });
  const project = await prisma.project.findFirst({ where: { id: parsed.projectId, workspaceId: membership.workspaceId }, select: { id: true } });
  if (!project) throw new Error("Project not found in this workspace.");
  if (parsed.assigneeId) { const assigned = await prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId: membership.workspaceId, userId: parsed.assigneeId } }, select: { id: true } }); if (!assigned) throw new Error("Assignee must belong to this workspace."); }
  await prisma.task.create({ data: { workspaceId: membership.workspaceId, projectId: project.id, title: parsed.title, priority: parsed.priority, assigneeId: parsed.assigneeId, description: parsed.description, dueDate: parsed.dueDate ? new Date(parsed.dueDate + "T12:00:00.000Z") : null } });
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function updateTask(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const taskId = String(formData.get("taskId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER","MEMBER"]);
  const parsed = z.object({ title: z.string().trim().min(2).max(180), description: z.string().max(1000), status: z.enum(["TODO","IN_PROGRESS","IN_REVIEW","DONE","CANCELLED"]), priority: z.enum(["LOW","MEDIUM","HIGH","URGENT"]), assigneeId: z.string().optional(), dueDate: z.string().optional() }).parse({ title: formData.get("title"), description: String(formData.get("description") || ""), status: formData.get("status"), priority: formData.get("priority"), assigneeId: String(formData.get("assigneeId") || "") || undefined, dueDate: String(formData.get("dueDate") || "") || undefined });
  if (parsed.assigneeId) { const assigned = await prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId: membership.workspaceId, userId: parsed.assigneeId } }, select: { id: true } }); if (!assigned) throw new Error("Assignee must belong to this workspace."); }
  const result = await prisma.task.updateMany({ where: { id: taskId, workspaceId: membership.workspaceId }, data: { ...parsed, dueDate: parsed.dueDate ? new Date(parsed.dueDate + "T12:00:00.000Z") : null, assigneeId: parsed.assigneeId ?? null } });
  if (!result.count) throw new Error("Task not found in this workspace.");
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function updateTaskStatus(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const taskId = String(formData.get("taskId") || "");
  const status = z.enum(["TODO","IN_PROGRESS","IN_REVIEW","DONE","CANCELLED"]).parse(formData.get("status"));
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER","MEMBER"]);
  const assigneeId = String(formData.get("assigneeId") || "") || null;
  if (assigneeId) { const assigned = await prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId: membership.workspaceId, userId: assigneeId } }, select: { id: true } }); if (!assigned) throw new Error("Assignee must belong to this workspace."); }
  const result = await prisma.task.updateMany({ where: { id: taskId, workspaceId: membership.workspaceId }, data: { status, assigneeId } });
  if (!result.count) throw new Error("Task not found in this workspace.");
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function deleteTask(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const taskId = String(formData.get("taskId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER"]);
  await prisma.task.deleteMany({ where: { id: taskId, workspaceId: membership.workspaceId } });
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function deleteProject(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const projectId = String(formData.get("projectId") || "");
  const { membership } = await requireRole(workspaceId, ["OWNER","ADMIN","MANAGER"]);
  await prisma.project.deleteMany({ where: { id: projectId, workspaceId: membership.workspaceId } });
  revalidatePath("/w/" + membership.workspace.slug);
}
export async function createInvitation(formData: FormData): Promise<{ url?: string; error?: string }> {
  const workspaceId = String(formData.get("workspaceId") || "");
  const { membership, session } = await requireRole(workspaceId, ["OWNER","ADMIN"]);
  const parsed = z.object({ email: z.string().email(), role: z.enum(["MANAGER","MEMBER","GUEST"]) }).safeParse({
    email: String(formData.get("email") || "").toLowerCase().trim(),
    role: String(formData.get("role") || "MEMBER"),
  });
  if (!parsed.success) return { error: "Enter a valid email address." };
  if (parsed.data.email === session.user.email.toLowerCase()) return { error: "You are already a workspace member." };
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await prisma.invitation.deleteMany({ where: { workspaceId, email: parsed.data.email } });
  await prisma.invitation.create({ data: {
    workspaceId, email: parsed.data.email, role: parsed.data.role, tokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  } });
  return { url: (process.env.BETTER_AUTH_URL ?? "http://localhost:3000") + "/invite/" + token };
}
export async function acceptInvitation(token: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=" + encodeURIComponent("/invite/" + token));
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const invitation = await prisma.invitation.findUnique({ where: { tokenHash }, include: { workspace: true } });
  if (!invitation || invitation.expiresAt < new Date() || invitation.email.toLowerCase() !== session.user.email.toLowerCase()) {
    throw new Error("This invitation is invalid, expired or addressed to another email.");
  }
  await prisma.$transaction([
    prisma.workspaceMember.upsert({
      where: { workspaceId_userId: { workspaceId: invitation.workspaceId, userId: session.user.id } },
      create: { workspaceId: invitation.workspaceId, userId: session.user.id, role: invitation.role },
      update: {},
    }),
    prisma.invitation.delete({ where: { id: invitation.id } }),
  ]);
  redirect("/w/" + invitation.workspace.slug);
}
export async function signOut() { await auth.api.signOut({ headers: await headers() }); redirect("/"); }
