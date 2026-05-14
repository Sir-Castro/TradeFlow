import { useRoute } from "wouter";
import { useGetShipment, getGetShipmentQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Truck, MapPin, Package, Calendar } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function ShipmentDetail() {
  const [, params] = useRoute("/shipments/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: shipment, isLoading } = useGetShipment(id, {
    query: {
      enabled: !!id,
      queryKey: getGetShipmentQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!shipment) {
    return <div>Shipment not found</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'preparing': return <Badge variant="secondary">Preparing</Badge>;
      case 'in_transit': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">In Transit</Badge>;
      case 'out_for_delivery': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Out for Delivery</Badge>;
      case 'delivered': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Delivered</Badge>;
      case 'failed': return <Badge variant="destructive">Failed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/shipments">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Shipment {shipment.trackingNumber}</h1>
          {getStatusBadge(shipment.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipment Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Truck className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Carrier</p>
                  <p className="text-muted-foreground">{shipment.carrier}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Order Reference</p>
                  <Link href={`/orders/${shipment.orderId}`} className="text-primary hover:underline">
                    {shipment.orderNumber || `ORD-${shipment.orderId}`}
                  </Link>
                </div>
              </div>
              {shipment.estimatedDelivery && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Est. Delivery</p>
                    <p className="text-muted-foreground">{format(new Date(shipment.estimatedDelivery), "PPP")}</p>
                  </div>
                </div>
              )}
              
              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Origin</p>
                    <p className="text-muted-foreground whitespace-pre-wrap">{shipment.origin || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Destination</p>
                    <p className="text-muted-foreground whitespace-pre-wrap">{shipment.destination || 'Not specified'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Tracking History</CardTitle>
            </CardHeader>
            <CardContent>
              {shipment.events && shipment.events.length > 0 ? (
                <div className="relative border-l border-border ml-3 pl-6 space-y-8 py-2">
                  {shipment.events.map((event, index) => (
                    <div key={index} className="relative">
                      <div className={`absolute -left-[31px] bg-background border-2 ${index === 0 ? 'border-primary' : 'border-muted-foreground'} rounded-full h-4 w-4`}></div>
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-1">
                        <p className={`font-medium ${index === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{event.status}</p>
                        <p className="text-xs text-muted-foreground whitespace-nowrap">{format(new Date(event.timestamp), "MMM d, yyyy h:mm a")}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.location}</p>
                      {event.description && <p className="text-sm mt-1">{event.description}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No tracking events available yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
