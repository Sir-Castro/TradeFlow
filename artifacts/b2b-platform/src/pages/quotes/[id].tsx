import { useRoute } from "wouter";
import { useGetQuote, getGetQuoteQueryKey, useUpdateQuote } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Check, X } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function QuoteDetail() {
  const [, params] = useRoute("/quotes/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateQuote = useUpdateQuote();

  const { data: quote, isLoading } = useGetQuote(id, {
    query: {
      enabled: !!id,
      queryKey: getGetQuoteQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!quote) {
    return <div>Quote not found</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">Pending</Badge>;
      case 'accepted': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Accepted</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'expired': return <Badge variant="outline">Expired</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleUpdateStatus = async (status: 'accepted' | 'rejected') => {
    try {
      await updateQuote.mutateAsync({ id, data: { status } });
      toast({ title: "Success", description: `Quote ${status} successfully` });
      queryClient.invalidateQueries({ queryKey: getGetQuoteQueryKey(id) });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update quote status", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/quotes">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">QT-{quote.id.toString().padStart(4, '0')}</h1>
          {getStatusBadge(quote.status)}
        </div>
        {quote.status === 'pending' && (
          <div className="flex gap-2">
            <Button variant="destructive" onClick={() => handleUpdateStatus('rejected')} disabled={updateQuote.isPending}>
              <X className="h-4 w-4 mr-2" /> Reject
            </Button>
            <Button onClick={() => handleUpdateStatus('accepted')} disabled={updateQuote.isPending} className="bg-green-600 hover:bg-green-700">
              <Check className="h-4 w-4 mr-2" /> Accept Quote
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quote Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-border">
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
                    {quote.items?.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">
                          {item.productName || `Product ID: ${item.productId}`}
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
                        ${quote.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {quote.currency}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quote Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-foreground mb-1">Supplier</p>
                <p className="text-muted-foreground">{quote.supplierCompanyName}</p>
              </div>
              <div className="pt-4 border-t border-border">
                <p className="font-medium text-foreground mb-1">Valid Until</p>
                <p className="text-muted-foreground">{format(new Date(quote.validUntil), "PPP")}</p>
              </div>
              <div className="pt-4 border-t border-border">
                <p className="font-medium text-foreground mb-1">Payment Terms</p>
                <p className="text-muted-foreground">{quote.paymentTerms || 'Standard'}</p>
              </div>
              {quote.deliveryDays && (
                <div className="pt-4 border-t border-border">
                  <p className="font-medium text-foreground mb-1">Estimated Delivery</p>
                  <p className="text-muted-foreground">{quote.deliveryDays} days</p>
                </div>
              )}
              {quote.notes && (
                <div className="pt-4 border-t border-border">
                  <p className="font-medium text-foreground mb-1">Notes</p>
                  <p className="text-muted-foreground italic">{quote.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
