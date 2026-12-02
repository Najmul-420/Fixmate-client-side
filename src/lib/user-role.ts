export function isUserRole(role?: string): role is "customer" | "technician" | "admin" {
  return ["customer", "technician", "admin"].includes(role || "");
}

export function dashboardPathForRole(role: "customer" | "technician" | "admin") {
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