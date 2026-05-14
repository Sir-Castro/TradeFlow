import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@workspace/api-client-react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  FileSearch,
  FileSpreadsheet,
  Truck,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { NAV_ITEMS, ROLE_LABELS, ROLE_COLORS, type UserRole, type NavItem } from "@/lib/permissions";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  FileSearch,
  FileSpreadsheet,
  Truck,
  MessageSquare,
  Users,
  Settings,
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout: clearAuth } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();

  const role = user?.role as UserRole | undefined;

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (e) {
      // Ignore error
    } finally {
      clearAuth();
      setLocation("/login");
    }
  };

  const visibleNavItems: NavItem[] = NAV_ITEMS.filter(
    (item) => role && item.allowedRoles.includes(role)
  );

  const NavLinks = () => (
    <>
      <div className="px-3 py-4 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 px-4 mb-4">
          <span className="font-bold text-base tracking-tight">TradeFlow</span>
          {role && (
            <span className={`hidden sm:inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ROLE_COLORS[role]}`}>
              {ROLE_LABELS[role]}
            </span>
          )}
        </div>
        <div className="space-y-0.5">
          {visibleNavItems.map((item) => {
            const Icon = ICON_MAP[item.iconName];
            const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className="w-full justify-start text-sm"
                >
                  {Icon && <Icon className="mr-2 h-4 w-4" />}
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary text-sm flex-shrink-0">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div className="overflow-hidden min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {role ? ROLE_LABELS[role] : user?.role}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Sheet>
        <header className="md:hidden sticky top-0 z-40 border-b border-border bg-card px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">TradeFlow</span>
            {role && (
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ROLE_COLORS[role]}`}>
                {ROLE_LABELS[role]}
              </span>
            )}
          </div>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
        </header>
        <SheetContent side="left" className="w-64 p-0 flex flex-col border-r-0">
          <NavLinks />
        </SheetContent>
      </Sheet>

      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card min-h-screen sticky top-0">
        <NavLinks />
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-x-hidden min-h-[calc(100vh-64px)] md:min-h-screen">
        {children}
      </main>
    </div>
  );
}
