import { prisma } from "@/db/prisma";
import {
  getStageIdFromMetadata,
  PROJECT_PROGRESS_ENTITY,
} from "@/lib/site-engineer-projects";

export const GRACE_DAYS = 5;
const ADMIN_ROLES = ["SUPER_ADMIN", "MANAGER"];

// When was the "Project Completed" stage saved?
export async function getCompletedAt(projectId: string) {
  const logs = await prisma.activityLog.findMany({
    where: { entityType: PROJECT_PROGRESS_ENTITY, entityId: projectId },
    select: { metadata: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const log = logs.find(
    (l) => getStageIdFromMetadata(l.metadata) === "COMPLETED",
  );
  return log?.createdAt ?? null;
}

export async function getEditAccess(
  user: { id: string; role: string },
  project: { id: string; status: string; assignedEngineerId: string | null },
) {
  const isAdmin = ADMIN_ROLES.includes(user.role);
  const isAssigned = project.assignedEngineerId === user.id;

  // City Admin: can view, cannot edit
  if (user.role === "CITY_ADMIN") {
    return {
      canView: true,
      canEdit: false,
      editableUntil: null as Date | null,
    };
  }

  // Not allowed to see this project at all
  if (!isAdmin && !isAssigned) {
    return {
      canView: false,
      canEdit: false,
      editableUntil: null as Date | null,
    };
  }

  // Admins can always edit. Running projects can always be edited.
  if (isAdmin || project.status !== "COMPLETED") {
    return { canView: true, canEdit: true, editableUntil: null as Date | null };
  }

  // City Admin: can view, cannot edit
  if (user.role === "CITY_ADMIN") {
    return {
      canView: true,
      canEdit: false,
      editableUntil: null as Date | null,
    };
  }

  // Completed project: the assigned engineer has 5 days
  const completedAt = await getCompletedAt(project.id);

  if (!completedAt) {
    return {
      canView: true,
      canEdit: false,
      editableUntil: null as Date | null,
    };
  }

  const editableUntil = new Date(
    completedAt.getTime() + GRACE_DAYS * 24 * 60 * 60 * 1000,
  );

  return { canView: true, canEdit: new Date() <= editableUntil, editableUntil };
}
