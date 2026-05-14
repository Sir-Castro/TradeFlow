import { useRoute } from "wouter";
import { useGetCompany, getGetCompanyQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Building, ShieldCheck, Star, MapPin, Globe, Phone, Mail, MessageSquare } from "lucide-react";
import { Link } from "wouter";

export default function SupplierDetail() {
  const [, params] = useRoute("/suppliers/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: supplier, isLoading } = useGetCompany(id, {
    query: {
      enabled: !!id,
      queryKey: getGetCompanyQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!supplier) {
    return <div>Supplier not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/suppliers">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Supplier Profile</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                {supplier.logoUrl ? (
                  <div className="h-24 w-24 rounded-lg overflow-hidden bg-muted border border-border flex-shrink-0">
                    <img src={supplier.logoUrl} alt={supplier.name} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <Building className="h-10 w-10" />
                  </div>
                )}
                
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-3xl font-bold">{supplier.name}</h2>
                    {supplier.isVerified && (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        <ShieldCheck className="h-4 w-4 mr-1" /> Verified Supplier
                      </Badge>
                    )}
                  </div>
                  
                  {supplier.trustScore && (
                    <div className="flex items-center text-sm">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500 mr-1" />
                      <span className="font-medium mr-1">{supplier.trustScore} / 100</span>
                      <span className="text-muted-foreground">Trust Score</span>
                    </div>
                  )}

                  <p className="text-muted-foreground max-w-2xl mt-4">
                    {supplier.description || "No description provided by this supplier."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Products Catalog</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground border rounded-md border-dashed">
                <p className="mb-4">View all products offered by this supplier.</p>
                <Link href={`/products?supplierId=${supplier.id}`}>
                  <Button variant="outline">Browse Products</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {supplier.country && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{supplier.country}</span>
                </div>
              )}
              {supplier.address && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{supplier.address}</span>
                </div>
              )}
              {supplier.website && (
                <div className="flex items-center gap-3 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a href={supplier.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {supplier.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              {supplier.email && (
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${supplier.email}`} className="text-primary hover:underline">
                    {supplier.email}
                  </a>
                </div>
              )}
              {supplier.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{supplier.phone}</span>
                </div>
              )}
              
              <div className="pt-4 border-t border-border mt-4">
                <Button className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" /> Message Supplier
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Company Type</p>
                <p className="font-medium capitalize">{supplier.type}</p>
              </div>
              {supplier.taxId && (
                <div>
                  <p className="text-muted-foreground mb-1">Tax ID</p>
                  <p className="font-medium">{supplier.taxId}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
