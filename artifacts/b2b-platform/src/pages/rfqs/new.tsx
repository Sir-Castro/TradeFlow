import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCreateRfq, useListProducts } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

export default function NewRfq() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createRfq = useCreateRfq();
  const { data: products } = useListProducts();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requiredByDate, setRequiredByDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [items, setItems] = useState([{ productId: "", quantity: 1, targetPrice: "" }]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.companyId) {
      toast({ title: "Error", description: "You must belong to a company to create an RFQ", variant: "destructive" });
      return;
    }

    try {
      const formattedItems = items.map(item => ({
        productId: parseInt(item.productId, 10),
        quantity: item.quantity,
        ...(item.targetPrice ? { targetPrice: parseFloat(item.targetPrice) } : {})
      })).filter(i => !isNaN(i.productId));

      const rfq = await createRfq.mutateAsync({
        data: {
          buyerCompanyId: user.companyId,
          title,
          description: description || undefined,
          requiredByDate: requiredByDate || undefined,
          currency,
          items: formattedItems
        }
      });
      toast({ title: "Success", description: "RFQ created successfully" });
      setLocation(`/rfqs/${rfq.id}`);
    } catch (error) {
      toast({ title: "Error", description: "Failed to create RFQ", variant: "destructive" });
    }
  };

  const addItem = () => setItems([...items, { productId: "", quantity: 1, targetPrice: "" }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));
  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/rfqs">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New RFQ</h1>
          <p className="text-muted-foreground">Request quotations from suppliers.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>RFQ Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Q3 Raw Materials Bulk Order" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Additional details, requirements, or specifications..." rows={4} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="requiredByDate">Required By Date</Label>
                <Input id="requiredByDate" type="date" value={requiredByDate} onChange={(e) => setRequiredByDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger><SelectValue placeholder="Select currency" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Requested Items</CardTitle>
            <Button type="button" variant="outline" onClick={addItem}>
              <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap md:flex-nowrap gap-4 items-end border p-4 rounded-md relative">
                {items.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => removeItem(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <div className="space-y-2 flex-1 min-w-[200px]">
                  <Label>Product</Label>
                  <Select value={item.productId} onValueChange={(v) => updateItem(index, "productId", v)}>
                    <SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger>
                    <SelectContent>
                      {products?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name} ({p.sku})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 w-32">
                  <Label>Quantity</Label>
                  <Input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value, 10))} required />
                </div>
                <div className="space-y-2 w-32">
                  <Label>Target Price (Optional)</Label>
                  <Input type="number" min="0" step="0.01" placeholder="Optional" value={item.targetPrice} onChange={(e) => updateItem(index, "targetPrice", e.target.value)} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/rfqs">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={createRfq.isPending}>
            {createRfq.isPending ? "Submitting..." : "Submit RFQ"}
          </Button>
        </div>
      </form>
    </div>
  );
}
