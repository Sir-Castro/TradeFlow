import { useState } from "react";
import { Link } from "wouter";
import { useListCompanies } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, Building, ShieldCheck, Star, MapPin } from "lucide-react";

export default function SuppliersList() {
  const [search, setSearch] = useState("");
  const { data: companies, isLoading } = useListCompanies({ type: 'supplier' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Suppliers Directory</h1>
          <p className="text-muted-foreground">Find and connect with verified manufacturing partners.</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search suppliers by name or location..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="h-48">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Skeleton className="h-12 w-12 rounded-md" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies?.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase())).map((supplier) => (
            <Link key={supplier.id} href={`/suppliers/${supplier.id}`}>
              <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    {supplier.logoUrl ? (
                      <div className="h-12 w-12 rounded-md overflow-hidden bg-muted border border-border flex-shrink-0">
                        <img src={supplier.logoUrl} alt={supplier.name} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                        <Building className="h-6 w-6" />
                      </div>
                    )}
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">{supplier.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        {supplier.isVerified && (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 px-1 py-0 shadow-none mr-2">
                            <ShieldCheck className="h-3 w-3 mr-1" /> Verified
                          </Badge>
                        )}
                        {supplier.trustScore && (
                          <span className="flex items-center">
                            <Star className="h-3 w-3 text-amber-500 fill-amber-500 mr-1" />
                            {supplier.trustScore}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {supplier.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {supplier.description}
                    </p>
                  )}
                  
                  <div className="flex items-center text-xs text-muted-foreground mt-auto">
                    <MapPin className="h-3 w-3 mr-1" />
                    {supplier.country || supplier.address || 'Location unknown'}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {!companies?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground border rounded-md border-dashed">
              No suppliers found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
