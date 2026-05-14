import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout";

import NotFound from "@/pages/not-found";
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

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user } = useAuth();
  
  if (!user) {
    return <Redirect to="/login" />;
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
      
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      
      <Route path="/products"><ProtectedRoute component={ProductsList} /></Route>
      <Route path="/products/:id"><ProtectedRoute component={ProductDetail} /></Route>
      
      <Route path="/orders"><ProtectedRoute component={OrdersList} /></Route>
      <Route path="/orders/:id"><ProtectedRoute component={OrderDetail} /></Route>
      
      <Route path="/rfqs/new"><ProtectedRoute component={NewRfq} /></Route>
      <Route path="/rfqs"><ProtectedRoute component={RfqsList} /></Route>
      <Route path="/rfqs/:id"><ProtectedRoute component={RfqDetail} /></Route>

      <Route path="/quotes"><ProtectedRoute component={QuotesList} /></Route>
      <Route path="/quotes/:id"><ProtectedRoute component={QuoteDetail} /></Route>

      <Route path="/invoices"><ProtectedRoute component={InvoicesList} /></Route>
      <Route path="/invoices/:id"><ProtectedRoute component={InvoiceDetail} /></Route>

      <Route path="/shipments"><ProtectedRoute component={ShipmentsList} /></Route>
      <Route path="/shipments/:id"><ProtectedRoute component={ShipmentDetail} /></Route>

      <Route path="/messages"><ProtectedRoute component={MessagesList} /></Route>

      <Route path="/suppliers"><ProtectedRoute component={SuppliersList} /></Route>
      <Route path="/suppliers/:id"><ProtectedRoute component={SupplierDetail} /></Route>

      <Route path="/settings"><ProtectedRoute component={Settings} /></Route>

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
