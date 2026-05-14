import { useRoute } from "wouter";
import { useGetRfq, getGetRfqQueryKey, useListQuotes } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Calendar, FileText } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function RfqDetail() {
  const [, params] = useRoute("/rfqs/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: rfq, isLoading: rfqLoading } = useGetRfq(id, {
    query: {
      enabled: !!id,
      queryKey: getGetRfqQueryKey(id)
    }
  });

  const { data: quotes, isLoading: quotesLoading } = useListQuotes({ rfqId: id }, {
    query: {
      enabled: !!id
    }
  });

  if (rfqLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!rfq) {
    return <div>RFQ not found</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Open</Badge>;
      case 'quoted': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Quoted</Badge>;
      case 'negotiating': return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Negotiating</Badge>;
      case 'accepted': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Accepted</Badge>;
      case 'closed': return <Badge variant="secondary">Closed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getQuoteStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">Pending</Badge>;
      case 'accepted': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Accepted</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'expired': return <Badge variant="outline">Expired</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/rfqs">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{rfq.rfqNumber}</h1>
          {getStatusBadge(rfq.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{rfq.title || "RFQ Details"}</CardTitle>
            </CardHeader>
            <CardContent>
              {rfq.description && (
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{rfq.description}</p>
                </div>
              )}
              
              <h3 className="font-semibold text-sm mb-3">Requested Items</h3>
              <div className="rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Target Quantity</TableHead>
                      <TableHead className="text-right">Target Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rfq.items?.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">
                          {item.productId ? (
                            <Link href={`/products/${item.productId}`} className="hover:underline text-primary">
                              {item.productName || `Product ID: ${item.productId}`}
                            </Link>
                          ) : (
                            item.productName
                          )}
                        </TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">
                          {item.targetPrice ? `$${item.targetPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : 'Open'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Quotes Received</CardTitle>
                <CardDescription>Offers from suppliers</CardDescription>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">{rfq.quotesCount || 0}</Badge>
            </CardHeader>
            <CardContent>
              {quotesLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : quotes && quotes.length > 0 ? (
                <div className="space-y-4">
                  {quotes.map(quote => (
                    <Card key={quote.id} className="border-border">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{quote.supplierCompanyName}</h4>
                              {getQuoteStatusBadge(quote.status)}
                            </div>
                            <p className="text-xs text-muted-foreground">Submitted {format(new Date(quote.createdAt), "MMM d, yyyy")}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">${quote.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {quote.currency}</p>
                            <p className="text-xs text-muted-foreground">Valid until {format(new Date(quote.validUntil), "MMM d")}</p>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Link href={`/quotes/${quote.id}`}>
                            <Button variant="outline" size="sm">View Full Quote</Button>
                          </Link>
                          {quote.status === 'pending' && (
                            <Button size="sm">Accept Quote</Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground border rounded-md border-dashed">
                  <FileText className="mx-auto h-8 w-8 mb-2 opacity-50" />
                  <p>No quotes received yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>RFQ Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Created On</p>
                  <p className="text-muted-foreground">{format(new Date(rfq.createdAt), "PPP")}</p>
                </div>
              </div>
              
              {rfq.requiredByDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Required By</p>
                    <p className="text-muted-foreground">{format(new Date(rfq.requiredByDate), "PPP")}</p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-border">
                <p className="font-medium text-foreground mb-1">Currency Preference</p>
                <p className="text-muted-foreground">{rfq.currency || 'Not specified'}</p>
              </div>
              
              <div className="pt-4 border-t border-border">
                <p className="font-medium text-foreground mb-1">Buyer</p>
                <p className="text-muted-foreground">{rfq.buyerCompanyName}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
