import { useRoute } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, MapPin, Calendar, Building, FileSpreadsheet } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: order, isLoading } = useGetOrder(id, {
    query: {
      enabled: !!id,
      queryKey: getGetOrderQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-[400px] w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return <div>Order not found</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">Pending</Badge>;
      case 'confirmed': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Confirmed</Badge>;
      case 'processing': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Processing</Badge>;
      case 'shipped': return <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">Shipped</Badge>;
      case 'delivered': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Delivered</Badge>;
      case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/orders">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Order {order.orderNumber}</h1>
          {getStatusBadge(order.status)}
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            View Invoice
          </Button>
          <Button>Update Status</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items?.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">
                        <Link href={`/products/${item.productId}`} className="hover:underline">
                          {item.productName}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        ${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ${item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} className="text-right font-bold pt-6">Total Amount</TableCell>
                    <TableCell className="text-right font-bold pt-6 text-lg">
                      ${order.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {order.currency}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative border-l border-border ml-3 pl-6 space-y-6 py-2">
                <div className="relative">
                  <div className="absolute -left-[31px] bg-background border-2 border-primary rounded-full h-4 w-4"></div>
                  <p className="text-sm font-medium">Order Created</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(order.createdAt), "PPP p")}</p>
                </div>
                {/* Additional timeline events would go here based on order status history */}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Order Date</p>
                  <p className="text-muted-foreground">{format(new Date(order.createdAt), "PPP")}</p>
                </div>
              </div>
              
              {order.deliveryDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Requested Delivery</p>
                    <p className="text-muted-foreground">{format(new Date(order.deliveryDate), "PPP")}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Shipping Address</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">{order.shippingAddress || 'Not specified'}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="font-medium text-foreground mb-1">Payment Terms</p>
                <p className="text-muted-foreground">{order.paymentTerms || 'Standard'}</p>
                <div className="mt-2">
                  <Badge variant={order.paymentStatus === 'paid' ? 'outline' : 'secondary'} 
                         className={order.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : ''}>
                    Payment: {order.paymentStatus || 'Pending'}
                  </Badge>
                </div>
              </div>

              {order.notes && (
                <div className="pt-4 border-t border-border">
                  <p className="font-medium text-foreground mb-1">Notes</p>
                  <p className="text-muted-foreground italic">{order.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Parties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
              <div>
                <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider mb-2">Buyer</p>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-secondary rounded-full flex items-center justify-center">
                    <Building className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="font-medium">{order.buyerCompanyName}</span>
                </div>
              </div>
              
              <div>
                <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider mb-2">Supplier</p>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <Building className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-medium">{order.supplierCompanyName}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
