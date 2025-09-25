import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RiskBadge, calculateRisk } from "@/components/RiskIndicator";
import { useAuth } from "@/context/auth";

export default function StudentDashboard() {
  const { user } = useAuth();
  if (!user || user.role !== "student") {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardHeader>
            <CardTitle>Student Dashboard</CardTitle>
            <CardDescription>Please login as a Student to continue.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const [attendance, setAttendance] = useState<number>(user.attendance ?? 78);
  const [scores, setScores] = useState<Record<string, number>>({ Maths: 72, Physics: 64, Chemistry: 55, English: 82 });
  const [familyIncome, setFamilyIncome] = useState<number>(450000);
  const [feesPending, setFeesPending] = useState<boolean>(false);

  const risk = useMemo(() => calculateRisk({ scores, attendancePct: attendance, familyIncome, feesPending }), [scores, attendance, familyIncome, feesPending]);

  const backlogCount = risk.backlogCount;

  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState<string>("");
  const [feedbackSent, setFeedbackSent] = useState<boolean>(false);

  const subjects = Object.keys(scores);

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Student information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{user.name}</span></div>
            <div><span className="text-muted-foreground">Class:</span> <span className="font-medium">{user.className}</span></div>
            <div><span className="text-muted-foreground">Student ID:</span> <span className="font-medium">{user.studentId}</span></div>
            <div className="flex items-center gap-2 pt-2">
              <span className="text-muted-foreground">Risk:</span>
              <RiskBadge result={risk} />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Academic Status</CardTitle>
            <CardDescription>Attendance, marks, and backlogs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2 text-sm">
                <span className="text-muted-foreground">Attendance</span>
                <span className="font-medium">{attendance}%</span>
              </div>
              <Progress value={attendance} />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="py-2 pr-4">Subject</th>
                    <th className="py-2 pr-4">Marks</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => {
                    const m = scores[s];
                    return (
                      <tr key={s} className="border-t">
                        <td className="py-2 pr-4 font-medium">{s}</td>
                        <td className="py-2 pr-4">
                          <Input type="number" min={0} max={100} value={m} onChange={(e) => setScores((prev) => ({ ...prev, [s]: Number(e.target.value) }))} className="w-24" />
                        </td>
                        <td className="py-2 pr-4">{m < 40 ? <span className="text-red-600">Backlog</span> : <span className="text-emerald-600">Pass</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Attendance %</label>
                <Input type="number" min={0} max={100} value={attendance} onChange={(e) => setAttendance(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Family Income (₹)</label>
                <Input type="number" value={familyIncome} onChange={(e) => setFamilyIncome(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Fees Pending</label>
                <div className="flex items-center gap-3">
                  <Button variant={feesPending ? "destructive" : "secondary"} onClick={() => setFeesPending((v) => !v)}>
                    {feesPending ? "Yes" : "No"}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Backlogs (auto)</label>
                <Input readOnly value={backlogCount} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Guidance based on your risk status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {risk.zone === "green" && (
              <div className="rounded-md bg-emerald-50 p-3 text-emerald-800">You are doing well academically.</div>
            )}
            {risk.zone === "yellow" && (
              <div className="space-y-2">
                <div className="rounded-md bg-amber-50 p-3 text-amber-900">We recommend reviewing video tutorials, notes, and using the AI Mentor.</div>
                <div className="rounded-md border p-3">
                  <div className="font-medium mb-1">AI Mentor</div>
                  <p className="text-muted-foreground">Ask a question about your study plan and get suggestions.</p>
                </div>
              </div>
            )}
            {risk.zone === "red" && (
              <div className="rounded-md bg-red-50 p-3 text-red-900">Your class coordinator has been notified. Expect personalized support.</div>
            )}
          </CardContent>
        </Card>

        <Card id="feedback">
          <CardHeader>
            <CardTitle>Anonymous Feedback</CardTitle>
            <CardDescription>Semester-wise feedback goes only to Admin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Rating (1-5)</label>
              <Input type="number" min={1} max={5} value={feedbackRating} onChange={(e) => setFeedbackRating(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Comments</label>
              <Textarea value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} placeholder="Share your thoughts about the semester" />
            </div>
            <div className="flex justify-end">
              <Button onClick={() => { setFeedbackSent(true); setFeedbackComment(""); }}>Submit Feedback</Button>
            </div>
            {feedbackSent && <p className="text-xs text-muted-foreground">Thank you. Your feedback has been sent to Admin anonymously.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
