import { useLocation } from "wouter";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LABELS, ROLE_CAPABILITIES, ROLE_COLORS, type UserRole } from "@/lib/permissions";

export default function Unauthorized() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const role = user?.role as UserRole | undefined;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldAlert className="h-10 w-10 text-destructive" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Access Restricted</h1>
          <p className="text-muted-foreground text-lg">
            You don't have permission to view this page.
          </p>
        </div>

        {role && (
          <div className="rounded-lg border border-border bg-card p-5 text-left space-y-3">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_COLORS[role]}`}>
                {ROLE_LABELS[role]}
              </span>
              <span className="text-sm text-muted-foreground">— your current role</span>
            </div>
            <p className="text-sm font-medium">What you can do:</p>
            <ul className="space-y-1.5">
              {ROLE_CAPABILITIES[role].map((cap) => (
                <li key={cap} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                  {cap}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => history.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go back
          </Button>
          <Button onClick={() => setLocation("/dashboard")}>
            <Home className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
