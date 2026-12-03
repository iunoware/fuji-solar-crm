// src\lib\photo-rules.ts

// Who can SEE photos of a project
export function canViewPhotos(
  user: { id: string; role: string },
  assignedEngineerId: string | null,
) {
  const adminRoles = ["SUPER_ADMIN", "MANAGER", "CITY_ADMIN"];

  return adminRoles.includes(user.role) || assignedEngineerId === user.id;
}

// export function canDeletePhoto(role: string, projectStatus: string, createdAt: Date) {
//   // admin can always delete
//   if (role === "SUPER_ADMIN" || role === "MANAGER") return true;

//   // only engineer / assessor can delete after this
//   if (role !== "SITE_ENGINEER" && role !== "SITE_ASSESSOR") return false;

//   // locked when the project is completed
//   if (projectStatus === "COMPLETED") return false;

//   // locked after 24 hours
//   const hours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);

//   return hours < 24;
// }
// Who can DELETE a photo
// Who can DELETE a photo
export function canDeletePhoto(role: string, canEdit: boolean) {
  // admin can always delete
  if (role === "SUPER_ADMIN" || role === "MANAGER") return true;

  if (role !== "SITE_ENGINEER" && role !== "SITE_ASSESSOR") return false;

  // running project: always allowed. Completed project: only in the 5-day period
  return canEdit;
}
