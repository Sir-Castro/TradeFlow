export type UserRole = "admin" | "supplier" | "retailer" | "logistics";

export interface RoutePermission {
  path: string;
  allowedRoles: UserRole[];
}

export const ROUTE_PERMISSIONS: RoutePermission[] = [
  { path: "/dashboard", allowedRoles: ["admin", "supplier", "retailer", "logistics"] },
  { path: "/products", allowedRoles: ["admin", "supplier", "retailer"] },
  { path: "/orders", allowedRoles: ["admin", "supplier", "retailer", "logistics"] },
  { path: "/rfqs/new", allowedRoles: ["admin", "retailer"] },
  { path: "/rfqs", allowedRoles: ["admin", "supplier", "retailer"] },
  { path: "/quotes", allowedRoles: ["admin", "supplier", "retailer"] },
  { path: "/invoices", allowedRoles: ["admin", "supplier", "retailer"] },
  { path: "/shipments", allowedRoles: ["admin", "supplier", "retailer", "logistics"] },
  { path: "/messages", allowedRoles: ["admin", "supplier", "retailer", "logistics"] },
  { path: "/suppliers", allowedRoles: ["admin", "supplier", "retailer"] },
  { path: "/settings", allowedRoles: ["admin", "supplier", "retailer", "logistics"] },
];

export function canAccess(role: UserRole, path: string): boolean {
  const permission = ROUTE_PERMISSIONS.find((p) => path.startsWith(p.path));
  if (!permission) return true;
  return permission.allowedRoles.includes(role);
}

export interface NavItem {
  href: string;
  label: string;
  iconName: string;
  allowedRoles: UserRole[];
  group?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", iconName: "LayoutDashboard", allowedRoles: ["admin", "supplier", "retailer", "logistics"], group: "overview" },
  { href: "/products", label: "Products", iconName: "Package", allowedRoles: ["admin", "supplier", "retailer"], group: "catalog" },
  { href: "/suppliers", label: "Suppliers", iconName: "Users", allowedRoles: ["admin", "retailer"], group: "catalog" },
  { href: "/orders", label: "Orders", iconName: "ShoppingCart", allowedRoles: ["admin", "supplier", "retailer", "logistics"], group: "trade" },
  { href: "/rfqs", label: "RFQs", iconName: "FileSearch", allowedRoles: ["admin", "supplier", "retailer"], group: "trade" },
  { href: "/quotes", label: "Quotes", iconName: "FileText", allowedRoles: ["admin", "supplier", "retailer"], group: "trade" },
  { href: "/invoices", label: "Invoices", iconName: "FileSpreadsheet", allowedRoles: ["admin", "supplier", "retailer"], group: "finance" },
  { href: "/shipments", label: "Shipments", iconName: "Truck", allowedRoles: ["admin", "supplier", "retailer", "logistics"], group: "logistics" },
  { href: "/messages", label: "Messages", iconName: "MessageSquare", allowedRoles: ["admin", "supplier", "retailer", "logistics"], group: "comms" },
  { href: "/settings", label: "Settings", iconName: "Settings", allowedRoles: ["admin", "supplier", "retailer", "logistics"], group: "account" },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  supplier: "Supplier",
  retailer: "Retailer / Buyer",
  logistics: "Logistics",
};

export const ROLE_COLORS: Record<UserRole, string> = {
  admin: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  supplier: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  retailer: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  logistics: "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

export const ROLE_CAPABILITIES: Record<UserRole, string[]> = {
  admin: [
    "Full platform access",
    "Manage all users and companies",
    "View all orders, invoices, and analytics",
    "Override any workflow",
  ],
  supplier: [
    "List and manage your products",
    "Receive and respond to RFQs",
    "Submit quotes to buyers",
    "View incoming orders",
    "Manage invoices and shipments",
  ],
  retailer: [
    "Browse the product catalog",
    "Place and track orders",
    "Create and manage RFQs",
    "Review and accept quotes",
    "View invoices and shipments",
    "Discover and contact suppliers",
  ],
  logistics: [
    "View all active orders",
    "Update shipment status and events",
    "Track deliveries end-to-end",
    "Communicate via messages",
  ],
};
