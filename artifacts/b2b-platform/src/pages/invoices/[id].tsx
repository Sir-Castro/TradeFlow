import { useRoute } from "wouter";
import { useGetInvoice, getGetInvoiceQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CreditCard, Download } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: invoice, isLoading } = useGetInvoice(id, {
    query: {
      enabled: !!id,
      queryKey: getGetInvoiceQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full max-w-4xl" />
      </div>
    );
  }

  if (!invoice) {
    return <div>Invoice not found</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft': return <Badge variant="secondary">Draft</Badge>;
      case 'sent': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Sent</Badge>;
      case 'paid': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Paid</Badge>;
      case 'overdue': return <Badge variant="destructive">Overdue</Badge>;
      case 'cancelled': return <Badge variant="secondary">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link href="/invoices">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Invoice {invoice.invoiceNumber}</h1>
          {getStatusBadge(invoice.status)}
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" /> PDF
          </Button>
          {invoice.status !== 'paid' && (
            <Button>
              <CreditCard className="h-4 w-4 mr-2" /> Pay Now
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-8">
          <div className="flex justify-between items-start border-b border-border pb-8 mb-8">
            <div>
              <h2 className="text-xl font-bold mb-1">{invoice.issuedByCompanyName}</h2>
            </div>
            <div className="text-right">
              <h3 className="text-2xl font-semibold text-muted-foreground mb-2">INVOICE</h3>
              <p className="text-sm"><span className="font-medium text-foreground">Number:</span> {invoice.invoiceNumber}</p>
              <p className="text-sm"><span className="font-medium text-foreground">Date:</span> {format(new Date(invoice.createdAt), "MMM d, yyyy")}</p>
              <p className="text-sm"><span className="font-medium text-foreground">Due Date:</span> {format(new Date(invoice.dueDate), "MMM d, yyyy")}</p>
            </div>
          </div>

          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Billed To:</p>
              <h3 className="text-lg font-medium">{invoice.billedToCompanyName}</h3>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Order Reference:</p>
              <Link href={`/orders/${invoice.orderId}`} className="text-primary hover:underline">
                {invoice.orderNumber || `ORD-${invoice.orderId}`}
              </Link>
            </div>
          </div>

          <div className="border border-border rounded-md mb-8">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-4 px-4 font-medium">Order {invoice.orderNumber || invoice.orderId} Items</td>
                  <td className="py-4 px-4 text-right">${invoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                </tr>
                {invoice.taxAmount ? (
                  <tr>
                    <td className="py-4 px-4 text-muted-foreground">Tax</td>
                    <td className="py-4 px-4 text-right">${invoice.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  </tr>
                ) : null}
              </tbody>
              <tfoot className="bg-muted/50 border-t border-border font-semibold">
                <tr>
                  <td className="py-4 px-4 text-right">Total</td>
                  <td className="py-4 px-4 text-right text-lg">
                    ${(invoice.totalAmount || invoice.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} {invoice.currency}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">Payment Terms:</p>
            <p className="mb-4">{invoice.paymentTerms || 'Standard'}</p>
            
            {invoice.notes && (
              <>
                <p className="font-medium text-foreground mb-1">Notes:</p>
                <p>{invoice.notes}</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
