import { Link } from "wouter";
import { useListShipments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Package } from "lucide-react";
import { format } from "date-fns";

export default function ShipmentsList() {
  const { data: shipments, isLoading } = useListShipments();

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shipments</h1>
          <p className="text-muted-foreground">Track ongoing deliveries.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tracking #</TableHead>
                    <TableHead>Order #</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Est. Delivery</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments?.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-medium">
                        <Link href={`/shipments/${shipment.id}`} className="hover:underline flex items-center">
                          <Package className="mr-2 h-4 w-4 text-muted-foreground" />
                          {shipment.trackingNumber}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/orders/${shipment.orderId}`} className="text-primary hover:underline">
                          {shipment.orderNumber || `ORD-${shipment.orderId}`}
                        </Link>
                      </TableCell>
                      <TableCell>{shipment.carrier}</TableCell>
                      <TableCell>{getStatusBadge(shipment.status)}</TableCell>
                      <TableCell>
                        {shipment.estimatedDelivery ? format(new Date(shipment.estimatedDelivery), "MMM d, yyyy") : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/shipments/${shipment.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!shipments?.length && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                        No shipments found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
