export type WorkspacePermissions = {
  canManageFees?: boolean;
  canManageSettings?: boolean;
  canManageMembers?: boolean;
  canReadPlans?: boolean;
  canReadBilling?: boolean;
};

export function workspaceItems({
  canManageFees = false,
  canManageSettings = false,
  canManageMembers = true,
  canReadPlans = true,
  canReadBilling = false,
}: WorkspacePermissions) {
  return [
    { name: "Workspace", page: "workspace", href: "/workspace" },
    ...(canReadBilling
      ? [{ name: "Dashboard", page: "dashboard", href: "/dashboard" }]
      : []),
    ...(canManageMembers
      ? [{ name: "Members", page: "members", href: "/members" }]
      : []),
    ...(canManageMembers ||
    canManageSettings ||
    (!canReadBilling && !canReadPlans)
      ? [{ name: "Classes", page: "classes", href: "/classes" }]
      : []),
    ...(canManageMembers ||
    canManageSettings ||
    (!canReadBilling && !canReadPlans)
      ? [{ name: "Trainers", page: "trainers", href: "/trainers" }]
      : []),
    ...(canReadPlans ? [{ name: "Plans", page: "plans", href: "/plans" }] : []),
    ...(canManageMembers
      ? [{ name: "Attendance", page: "attendance", href: "/attendance" }]
      : []),
    ...(canReadBilling
      ? [{ name: "Payments", page: "payments", href: "/payments" }]
      : []),
    ...(canManageFees
      ? [{ name: "Member fees", page: "member-fees", href: "/member-fees" }]
      : []),
    ...(canManageSettings || (canReadBilling && !canManageMembers)
      ? [
          { name: "Expenses", page: "expenses", href: "/expenses" },
          { name: "Employees", page: "employees", href: "/employees" },
        ]
      : []),
    ...(canManageSettings || (canReadBilling && !canManageMembers)
      ? [{ name: "Reports", page: "reports", href: "/reports" }]
      : []),
    ...(canManageMembers
      ? [{ name: "Enquiries", page: "enquiries", href: "/enquiries" }]
      : []),
  ];
}

export function workspaceHref(
  path: string,
  organizationId: string,
  branchId: string | null,
) {
  const query = new URLSearchParams({ organizationId });
  if (branchId) query.set("branchId", branchId);
  return path + "?" + query;
}
