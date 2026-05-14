import { useRoute } from "wouter";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Edit, ShoppingCart, Building } from "lucide-react";
import { Link } from "wouter";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: product, isLoading } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/products">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
          <p className="text-muted-foreground">SKU: {product.sku || 'N/A'}</p>
        </div>
        <div className="flex items-center gap-2">
          {product.isActive ? (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/50">Active</Badge>
          ) : (
            <Badge variant="secondary">Inactive</Badge>
          )}
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {product.description || "No description provided."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pricing Tiers</CardTitle>
              <CardDescription>Volume-based pricing breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              {product.priceTiers && product.priceTiers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Minimum Quantity ({product.unit || 'units'})</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>1 - {product.priceTiers[0].minQty - 1}</TableCell>
                      <TableCell className="text-right font-medium">
                        ${product.basePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })} {product.currency}
                      </TableCell>
                    </TableRow>
                    {product.priceTiers.map((tier, index) => {
                      const nextTier = product.priceTiers![index + 1];
                      const maxQty = nextTier ? nextTier.minQty - 1 : '+';
                      return (
                        <TableRow key={index}>
                          <TableCell>{tier.minQty} {maxQty !== '+' ? `- ${maxQty}` : '+'}</TableCell>
                          <TableCell className="text-right font-medium">
                            ${tier.price.toLocaleString(undefined, { minimumFractionDigits: 2 })} {product.currency}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-6 text-sm text-muted-foreground border rounded-md">
                  No volume pricing tiers configured. Base price applies.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {product.imageUrl ? (
                <div className="aspect-square bg-muted rounded-md overflow-hidden mb-4 border border-border">
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="aspect-square bg-muted rounded-md mb-4 flex items-center justify-center border border-border">
                  <span className="text-muted-foreground text-sm">No image</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Base Price</p>
                  <p className="font-semibold text-lg">
                    ${product.basePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })} {product.currency}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">MOQ</p>
                  <p className="font-medium">{product.moq} {product.unit || 'units'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Category</p>
                  <p className="font-medium">{product.categoryName || 'Uncategorized'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">In Stock</p>
                  <p className="font-medium">{product.stockQty ?? 'Unknown'}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Button className="w-full">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Create Order
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Supplier Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                  <Building className="h-5 w-5" />
                </div>
                <div>
                  <Link href={`/suppliers/${product.supplierId}`} className="font-medium hover:underline block">
                    {product.supplierName}
                  </Link>
                  <p className="text-xs text-muted-foreground">Verified Supplier</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
