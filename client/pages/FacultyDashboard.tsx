import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RiskBadge, calculateRisk } from "@/components/RiskIndicator";
import { useAuth } from "@/context/auth";

interface StudentRow {
  name: string;
  studentId: string;
  attendance: number;
  scores: Record<string, number>;
  familyIncome?: number;
  feesPending?: boolean;
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentRow[]>([
    { name: "Aarav", studentId: "S101", attendance: 48, scores: { Maths: 35, Physics: 42, English: 58 }, feesPending: true, familyIncome: 180000 },
    { name: "Diya", studentId: "S102", attendance: 72, scores: { Maths: 62, Physics: 55, English: 70 } },
    { name: "Karan", studentId: "S103", attendance: 59, scores: { Maths: 40, Physics: 38, English: 45 }, familyIncome: 250000 },
  ]);

  const redZone = useMemo(() => students.filter((s) => calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending }).zone === "red"), [students]);

  if (!user || user.role !== "faculty") {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardHeader>
            <CardTitle>Faculty Dashboard</CardTitle>
            <CardDescription>Please login as Faculty to continue.</CardDescription>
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
            <CardDescription>Faculty information</CardDescription>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{user.name}</span></div>
            <div><span className="text-muted-foreground">Faculty ID:</span> <span className="font-medium">{user.facultyId}</span></div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Risk Notifications</CardTitle>
            <CardDescription>Students who entered Red Zone</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {redZone.length === 0 ? (
              <div className="text-sm text-muted-foreground">No students in Red Zone.</div>
            ) : (
              redZone.map((s) => {
                const r = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                return (
                  <div key={s.studentId} className="flex items-center justify-between rounded-md border p-3">
                    <div>
                      <div className="font-medium">{s.name} · {s.studentId}</div>
                      <div className="text-xs text-muted-foreground">Reasons: {r.reasons.join(", ") || "—"}</div>
                    </div>
                    <RiskBadge result={r} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3" id="mentorship">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Class Coordinator View</CardTitle>
            <CardDescription>Update marks and attendance</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4">Attendance</th>
                  <th className="py-2 pr-4">Marks</th>
                  <th className="py-2 pr-4">Backlogs</th>
                  <th className="py-2 pr-4">Risk</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => {
                  const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                  const backlog = risk.backlogCount;
                  return (
                    <tr key={s.studentId} className="border-t align-top">
                      <td className="py-2 pr-4">
                        <div className="font-medium">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.studentId}</div>
                      </td>
                      <td className="py-2 pr-4">
                        <Input type="number" min={0} max={100} value={s.attendance} onChange={(e) => setStudents((prev) => prev.map((p, i) => i === idx ? { ...p, attendance: Number(e.target.value) } : p))} className="w-24" />
                      </td>
                      <td className="py-2 pr-4">
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(s.scores).map(([subj, mark]) => (
                            <label key={subj} className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground w-16">{subj}</span>
                              <Input type="number" min={0} max={100} value={mark} onChange={(e) => setStudents((prev) => prev.map((p, i) => i === idx ? { ...p, scores: { ...p.scores, [subj]: Number(e.target.value) } } : p))} className="w-20" />
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="py-2 pr-4">{backlog}</td>
                      <td className="py-2 pr-4"><RiskBadge result={risk} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mentorship Tools</CardTitle>
            <CardDescription>Log sessions and notes (sent to Admin)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea placeholder="Add mentoring notes..." />
            <Button>Mark Session Done</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
