import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth";

export default function AdminDashboard() {
  const { user } = useAuth();
  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
            <CardDescription>Please login as Admin to continue.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Admin information</CardDescription>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{user.name}</span></div>
            <div><span className="text-muted-foreground">Admin ID:</span> <span className="font-medium">{user.adminId}</span></div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2" id="overview">
          <CardHeader>
            <CardTitle>University Overview</CardTitle>
            <CardDescription>Charts and stats (to be implemented)</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2" id="data">
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>Add/update student & faculty details (to be implemented)</CardDescription>
          </CardHeader>
        </Card>
        <Card id="feedback">
          <CardHeader>
            <CardTitle>Feedback Management</CardTitle>
            <CardDescription>View and filter anonymous feedback (to be implemented)</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
