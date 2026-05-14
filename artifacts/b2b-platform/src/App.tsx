import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout";
import { canAccess, type UserRole } from "@/lib/permissions";

import NotFound from "@/pages/not-found";
import Unauthorized from "@/pages/unauthorized";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import ProductsList from "@/pages/products";
import ProductDetail from "@/pages/products/[id]";
import OrdersList from "@/pages/orders";
import OrderDetail from "@/pages/orders/[id]";
import RfqsList from "@/pages/rfqs";
import NewRfq from "@/pages/rfqs/new";
import RfqDetail from "@/pages/rfqs/[id]";
import QuotesList from "@/pages/quotes";
import QuoteDetail from "@/pages/quotes/[id]";
import InvoicesList from "@/pages/invoices";
import InvoiceDetail from "@/pages/invoices/[id]";
import ShipmentsList from "@/pages/shipments";
import ShipmentDetail from "@/pages/shipments/[id]";
import MessagesList from "@/pages/messages";
import SuppliersList from "@/pages/suppliers";
import SupplierDetail from "@/pages/suppliers/[id]";
import Settings from "@/pages/settings";

const queryClient = new QueryClient();

interface ProtectedRouteProps {
  component: React.ComponentType<any>;
  path: string;
  [key: string]: any;
}

function ProtectedRoute({ component: Component, path, ...rest }: ProtectedRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Redirect to="/login" />;
  }

  const role = user.role as UserRole;
  if (!canAccess(role, path)) {
    return <Unauthorized />;
  }

  return (
    <AppLayout>
      <Component {...rest} />
    </AppLayout>
  );
}

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      <Route path="/">
        {user ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/unauthorized" component={Unauthorized} />

      <Route path="/dashboard">
        <ProtectedRoute path="/dashboard" component={Dashboard} />
      </Route>

      <Route path="/products">
        <ProtectedRoute path="/products" component={ProductsList} />
      </Route>
      <Route path="/products/:id">
        <ProtectedRoute path="/products" component={ProductDetail} />
      </Route>

      <Route path="/orders">
        <ProtectedRoute path="/orders" component={OrdersList} />
      </Route>
      <Route path="/orders/:id">
        <ProtectedRoute path="/orders" component={OrderDetail} />
      </Route>

      <Route path="/rfqs/new">
        <ProtectedRoute path="/rfqs/new" component={NewRfq} />
      </Route>
      <Route path="/rfqs">
        <ProtectedRoute path="/rfqs" component={RfqsList} />
      </Route>
      <Route path="/rfqs/:id">
        <ProtectedRoute path="/rfqs" component={RfqDetail} />
      </Route>

      <Route path="/quotes">
        <ProtectedRoute path="/quotes" component={QuotesList} />
      </Route>
      <Route path="/quotes/:id">
        <ProtectedRoute path="/quotes" component={QuoteDetail} />
      </Route>

      <Route path="/invoices">
        <ProtectedRoute path="/invoices" component={InvoicesList} />
      </Route>
      <Route path="/invoices/:id">
        <ProtectedRoute path="/invoices" component={InvoiceDetail} />
      </Route>

      <Route path="/shipments">
        <ProtectedRoute path="/shipments" component={ShipmentsList} />
      </Route>
      <Route path="/shipments/:id">
        <ProtectedRoute path="/shipments" component={ShipmentDetail} />
      </Route>

      <Route path="/messages">
        <ProtectedRoute path="/messages" component={MessagesList} />
      </Route>

      <Route path="/suppliers">
        <ProtectedRoute path="/suppliers" component={SuppliersList} />
      </Route>
      <Route path="/suppliers/:id">
        <ProtectedRoute path="/suppliers" component={SupplierDetail} />
      </Route>

      <Route path="/settings">
        <ProtectedRoute path="/settings" component={Settings} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
