export type UserRole = "customer" | "technician" | "admin";

export function isUserRole(role?: string): role is UserRole {
  return ["customer", "technician", "admin"].includes(role || "");
}

export function dashboardPathForRole(role: UserRole) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "technician":
      return "/dashboard/technician";
    case "customer":
    default:
      return "/dashboard/customer";
  }
}
