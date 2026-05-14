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

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout: clearAuth } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();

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

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/products", label: "Products", icon: Package },
    { href: "/orders", label: "Orders", icon: ShoppingCart },
    { href: "/rfqs", label: "RFQs", icon: FileSearch },
    { href: "/quotes", label: "Quotes", icon: FileText },
    { href: "/invoices", label: "Invoices", icon: FileSpreadsheet },
    { href: "/shipments", label: "Shipments", icon: Truck },
    { href: "/messages", label: "Messages", icon: MessageSquare },
    { href: "/suppliers", label: "Suppliers", icon: Users },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  const NavLinks = () => (
    <>
      <div className="px-3 py-4">
        <h2 className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          TradeFlow
        </h2>
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className="w-full justify-start text-sm"
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
      <div className="mt-auto p-4 border-t border-border">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">{user?.role}</p>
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
          <h1 className="font-bold text-lg">TradeFlow</h1>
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
