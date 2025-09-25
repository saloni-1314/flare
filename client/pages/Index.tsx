import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";

export default function Index() {
  const navigate = useNavigate();
  const { loginStudent, loginFaculty, loginAdmin } = useAuth();

  // form states
  const [student, setStudent] = useState({ name: "", className: "", studentId: "" });
  const [faculty, setFaculty] = useState({ name: "", facultyId: "" });
  const [admin, setAdmin] = useState({ name: "", adminId: "" });

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.15),transparent_40%),radial-gradient(circle_at_80%_10%,hsl(var(--accent)/0.25),transparent_35%),linear-gradient(135deg,hsl(var(--background)),hsl(var(--accent)/0.35))]" />

      <section className="container mx-auto grid gap-8 py-16 md:grid-cols-2">
        <div className="flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            EduTrack
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-prose">
            Smart Prediction. Better Support. Reduced Dropouts.
          </p>
          <p className="mt-4 text-sm text-muted-foreground max-w-prose">
            AI-driven dropout prediction and counseling with role-based dashboards for Students, Faculty, and Admins.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <RoleLogin
              title="Student Login"
              onSubmit={() => { loginStudent(student); navigate("/student"); }}
              trigger={<Button className="bg-primary text-primary-foreground">Student Login</Button>}
            >
              <div className="grid gap-3">
                <Input placeholder="Name" value={student.name} onChange={(e) => setStudent((p) => ({ ...p, name: e.target.value }))} />
                <Input placeholder="Class" value={student.className} onChange={(e) => setStudent((p) => ({ ...p, className: e.target.value }))} />
                <Input placeholder="Student ID" value={student.studentId} onChange={(e) => setStudent((p) => ({ ...p, studentId: e.target.value }))} />
              </div>
            </RoleLogin>

            <RoleLogin
              title="Faculty Login"
              onSubmit={() => { loginFaculty(faculty); navigate("/faculty"); }}
              trigger={<Button variant="secondary">Faculty Login</Button>}
            >
              <div className="grid gap-3">
                <Input placeholder="Name" value={faculty.name} onChange={(e) => setFaculty((p) => ({ ...p, name: e.target.value }))} />
                <Input placeholder="Faculty ID" value={faculty.facultyId} onChange={(e) => setFaculty((p) => ({ ...p, facultyId: e.target.value }))} />
              </div>
            </RoleLogin>

            <RoleLogin
              title="Admin Login"
              onSubmit={() => { loginAdmin(admin); navigate("/admin"); }}
              trigger={<Button variant="outline">Admin Login</Button>}
            >
              <div className="grid gap-3">
                <Input placeholder="Name" value={admin.name} onChange={(e) => setAdmin((p) => ({ ...p, name: e.target.value }))} />
                <Input placeholder="Admin ID" value={admin.adminId} onChange={(e) => setAdmin((p) => ({ ...p, adminId: e.target.value }))} />
              </div>
            </RoleLogin>
          </div>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Why EduTrack?</CardTitle>
              <CardDescription>Education + growth focused</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Data-driven insights to proactively support students, reduce dropout risk, and streamline mentoring.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Role-based Dashboards</CardTitle>
              <CardDescription>Student · Faculty · Admin</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Each role gets tailored tools—from academic status and feedback to class coordination and university overviews.
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function RoleLogin({ title, trigger, children, onSubmit }: { title: string; trigger: React.ReactNode; children: React.ReactNode; onSubmit: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-2 grid gap-3">{children}</div>
        <div className="flex justify-end">
          <Button onClick={onSubmit}>Login</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
