export const roles = [
  "SUPER_ADMIN",
  "EVENT_MANAGER",
  "SCANNER_STAFF",
  "CLIENT_VIEWER",
] as const;

export type AppRole = (typeof roles)[number];

export function isAppRole(value: string): value is AppRole {
  return roles.includes(value as AppRole);
}

export function canReadReports(role: AppRole) {
  return ["SUPER_ADMIN", "EVENT_MANAGER", "CLIENT_VIEWER"].includes(role);
}

export function canScanGuests(role: AppRole) {
  return ["SUPER_ADMIN", "EVENT_MANAGER", "SCANNER_STAFF"].includes(role);
}

export function canMutateEvents(role: AppRole) {
  return ["SUPER_ADMIN", "EVENT_MANAGER"].includes(role);
}
