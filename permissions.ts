export type Role = "user" | "admin" | "super-admin";

export const ROLES: Record<string, Role> = {
  USER: "user",
  ADMIN: "admin",
  SUPER_ADMIN: "super-admin",
};

export const ROLE_HIERARCHY: Record<Role, number> = {
  "user": 1,
  "admin": 2,
  "super-admin": 3,
};

/**
 * Checks if a user has at least the required role level.
 */
export function hasRequiredRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * Checks if a user is an admin or super-admin.
 */
export function isAdmin(role?: string): boolean {
  return role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
}

/**
 * Checks if a user is a super-admin.
 */
export function isSuperAdmin(role?: string): boolean {
  return role === ROLES.SUPER_ADMIN;
}
