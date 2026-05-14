import { useState } from "react";
import { Link } from "wouter";
import { useListRfqs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Plus, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function RfqsList() {
  const { data: rfqs, isLoading } = useListRfqs();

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Requests for Quotation</h1>
          <p className="text-muted-foreground">Manage RFQs and supplier quotes.</p>
        </div>
        <Link href="/rfqs/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New RFQ
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search RFQs..."
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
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
                    <TableHead>RFQ #</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Quotes</TableHead>
                    <TableHead className="text-right">Required By</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rfqs?.map((rfq) => (
                    <TableRow key={rfq.id}>
                      <TableCell className="font-medium">
                        <Link href={`/rfqs/${rfq.id}`} className="hover:underline">
                          {rfq.rfqNumber}
                        </Link>
                      </TableCell>
                      <TableCell>{rfq.title || '-'}</TableCell>
                      <TableCell>{rfq.buyerCompanyName}</TableCell>
                      <TableCell>{getStatusBadge(rfq.status)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {rfq.quotesCount || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        {rfq.requiredByDate ? format(new Date(rfq.requiredByDate), "MMM d, yyyy") : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/rfqs/${rfq.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!rfqs?.length && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                        No RFQs found.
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
