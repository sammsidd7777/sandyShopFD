export const ADMIN_ROLES = ["superadmin", "admin", "manager", "staff"];

export const isAdminUser = (user) =>
  Boolean(user?.userRole?.some((role) => ADMIN_ROLES.includes(role)));

export const isSuperadmin = (user) => Boolean(user?.userRole?.includes("superadmin"));
