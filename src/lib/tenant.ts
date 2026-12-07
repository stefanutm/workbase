import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
export async function requireMembership(workspaceId: string) {
  const session = await getSession();
  if (!session) redirect("/login");
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: session.user.id } },
    include: { workspace: true },
  });
  if (!membership) throw new Error("Workspace not found");
  return { session, membership };
}
export async function requireRole(workspaceId: string, roles: string[]) {
  const result = await requireMembership(workspaceId);
  if (!roles.includes(result.membership.role)) throw new Error("Insufficient permissions");
  return result;
}
