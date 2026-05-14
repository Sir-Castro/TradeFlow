import { useState, useEffect } from "react";
import { useGetMe, useUpdateUser } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { User } from "lucide-react";

export default function Settings() {
  const { user: authUser, login } = useAuth();
  const { data: me, isLoading } = useGetMe();
  const updateUser = useUpdateUser();
  const { toast } = useToast();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    if (me) {
      setFirstName(me.firstName);
      setLastName(me.lastName);
    }
  }, [me]);

  const handleSave = async () => {
    if (!me) return;
    try {
      const updated = await updateUser.mutateAsync({
        id: me.id,
        data: { firstName, lastName }
      });
      // Update local auth context too
      login({ ...authUser, ...updated } as any, localStorage.getItem("auth_token") || "");
      toast({ title: "Success", description: "Profile updated successfully" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update profile", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your personal details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-muted-foreground border border-border">
              {me?.avatarUrl ? (
                <img src={me.avatarUrl} alt="Avatar" className="h-full w-full rounded-full object-cover" />
              ) : (
                <User className="h-8 w-8" />
              )}
            </div>
            <Button variant="outline">Change Avatar</Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input id="email" value={me?.email || ''} disabled />
            <p className="text-xs text-muted-foreground">Email addresses cannot be changed.</p>
          </div>
        </CardContent>
        <CardFooter className="border-t border-border pt-6">
          <Button onClick={handleSave} disabled={updateUser.isPending}>
            {updateUser.isPending ? "Saving..." : "Save changes"}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company Details</CardTitle>
          <CardDescription>Information about your associated organization.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Company Name</Label>
            <Input value={me?.companyName || 'Not assigned'} disabled />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Input value={me?.role || ''} className="capitalize" disabled />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
