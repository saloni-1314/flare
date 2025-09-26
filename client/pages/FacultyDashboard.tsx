import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RiskBadge, calculateRisk } from "@/components/RiskIndicator";
import { useAuth } from "@/context/auth";
import Sidebar from "@/components/Sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import { useToast } from "@/hooks/use-toast";

interface StudentRow {
  name: string;
  studentId: string;
  attendance: number;
  scores: Record<string, number>;
  familyIncome?: number;
  feesPending?: boolean;
}

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"]; // green, yellow, red

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<StudentRow[]>([
    { name: "Aarav", studentId: "S101", attendance: 48, scores: { Maths: 35, Physics: 42, English: 58 }, feesPending: true, familyIncome: 180000 },
    { name: "Diya", studentId: "S102", attendance: 72, scores: { Maths: 62, Physics: 55, English: 70 } },
    { name: "Karan", studentId: "S103", attendance: 59, scores: { Maths: 40, Physics: 38, English: 45 }, familyIncome: 250000 },
    { name: "Meera", studentId: "S104", attendance: 88, scores: { Maths: 80, Physics: 78, English: 82 } },
    { name: "Rohit", studentId: "S105", attendance: 65, scores: { Maths: 45, Physics: 52, English: 48 } },
  ]);

  const [riskFilter, setRiskFilter] = useState<"all" | "green" | "yellow" | "red">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const enriched = useMemo(() => students.map((s) => ({
    ...s,
    risk: calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending }),
  })), [students]);

  const filtered = useMemo(() => enriched.filter((s) => {
    if (riskFilter !== "all" && s.risk.zone !== riskFilter) return false;
    if (query) {
      const q = query.toLowerCase();
      if (!(`${s.name}`.toLowerCase().includes(q) || `${s.studentId}`.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [enriched, riskFilter, query]);

  const redZone = useMemo(() => enriched.filter((s) => s.risk.zone === "red"), [enriched]);
  const counts = useMemo(() => ({
    total: students.length,
    green: enriched.filter((s) => s.risk.zone === "green").length,
    yellow: enriched.filter((s) => s.risk.zone === "yellow").length,
    red: enriched.filter((s) => s.risk.zone === "red").length,
  }), [enriched, students.length]);

  const zoneData = [
    { name: "Green", value: counts.green, color: COLORS[0] },
    { name: "Yellow", value: counts.yellow, color: COLORS[1] },
    { name: "Red", value: counts.red, color: COLORS[2] },
  ];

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

  const subjects = Object.keys(enriched[0]?.scores ?? { Maths: 0, English: 0 });

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  return (
    <div className="container mx-auto">
      <div className="flex gap-6">
        <Sidebar
          items={[
            { label: "Dashboard", to: "/faculty" },
            { label: "My Students", to: "/faculty#students" },
            { label: "Update Records", to: "/faculty#update" },
            { label: "Risk Alerts", to: "/faculty#alerts" },
            { label: "Mentorship Notes", to: "/faculty#mentorship" },
          ]}
        />

        <main className="flex-1 py-8 space-y-8">
          <section id="overview" className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Total Students</CardDescription>
                <CardTitle className="text-3xl">{counts.total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Green Zone</CardDescription>
                <CardTitle className="text-3xl text-emerald-600">{counts.green}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Yellow Zone</CardDescription>
                <CardTitle className="text-3xl text-amber-500">{counts.yellow}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Red Zone</CardDescription>
                <CardTitle className="text-3xl text-red-600">{counts.red}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Zone Distribution</CardTitle>
                <CardDescription>Class risk mix</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip />
                    <Pie data={zoneData} dataKey="value" nameKey="name" outerRadius={80} label>
                      {zoneData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Attendance vs Count</CardTitle>
                <CardDescription>Students by attendance buckets</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { bucket: ">= 80%", count: enriched.filter(s => s.attendance >= 80).length },
                    { bucket: "60-79%", count: enriched.filter(s => s.attendance >= 60 && s.attendance < 80).length },
                    { bucket: "< 60%", count: enriched.filter(s => s.attendance < 60).length },
                  ]}>
                    <XAxis dataKey="bucket" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </section>

          <section id="students" className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-48">
                <label className="text-xs text-muted-foreground">Filter by Risk</label>
                <Select value={riskFilter} onValueChange={(v) => { setPage(1); setRiskFilter(v as any); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="green">Green</SelectItem>
                    <SelectItem value="yellow">Yellow</SelectItem>
                    <SelectItem value="red">Red</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-56">
                <label className="text-xs text-muted-foreground">Search</label>
                <Input placeholder="Search by name or ID" value={query} onChange={(e) => { setPage(1); setQuery(e.target.value); }} />
              </div>
              <div className="ml-auto">
                <Button onClick={() => { toast({ title: "Changes saved" }); }}>Save Changes</Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Attendance %</TableHead>
                    <TableHead>Subject-wise Marks</TableHead>
                    <TableHead>Backlogs</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((s, idx) => {
                    const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                    return (
                      <TableRow key={s.studentId}>
                        <TableCell className="font-mono">{s.studentId}</TableCell>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>
                          <Input type="number" min={0} max={100} value={s.attendance} onChange={(e) => setStudents((prev) => prev.map((p, i) => i === students.indexOf(s) ? { ...p, attendance: Number(e.target.value) } : p))} className="w-24" />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            {subjects.map((subj) => (
                              <label key={subj} className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground w-16">{subj}</span>
                                <Input type="number" min={0} max={100} value={s.scores[subj] ?? 0} onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, scores: { ...p.scores, [subj]: Number(e.target.value) } } : p))} className="w-20" />
                              </label>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{risk.backlogCount}</TableCell>
                        <TableCell><RiskBadge result={risk} /></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</Button>
                <Button variant="outline" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
              </div>
            </div>
          </section>

          <section id="alerts" className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Risk Notifications</CardTitle>
                <CardDescription>Students in Red Zone</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {redZone.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No students in Red Zone.</div>
                ) : (
                  redZone.map((s) => (
                    <div key={s.studentId} className="flex items-center justify-between rounded-md border p-3">
                      <div>
                        <div className="font-medium">{s.name} · {s.studentId}</div>
                        <div className="text-xs text-muted-foreground">Reasons: {s.risk.reasons.join(", ") || "—"}</div>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline">View Details</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{s.name} · {s.studentId}</DialogTitle>
                          </DialogHeader>
                          <div className="text-sm space-y-2">
                            <div>Attendance: <span className="font-medium">{s.attendance}%</span></div>
                            <div>Marks: {Object.entries(s.scores).map(([k,v]) => (<span key={k} className="mr-2">{k}: <span className="font-medium">{v}</span></span>))}</div>
                            <div>Backlogs: <span className="font-medium">{s.risk.backlogCount}</span></div>
                            <div>Risk Score: <span className="font-medium">{s.risk.score}</span></div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </section>

          <section id="mentorship" className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Mentorship Notes</CardTitle>
                <CardDescription>Share with Admin automatically</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid gap-2">
                  <label className="text-xs text-muted-foreground">Select Student</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((s) => (
                        <SelectItem key={s.studentId} value={s.studentId}>{s.name} · {s.studentId}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <label className="text-xs text-muted-foreground">Date</label>
                    <Input type="date" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-xs text-muted-foreground">Support Given</label>
                    <Input placeholder="e.g., study plan, resources" />
                  </div>
                </div>
                <div className="grid gap-2">
                  <label className="text-xs text-muted-foreground">Observations</label>
                  <Textarea rows={3} />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs text-muted-foreground">Next Steps</label>
                  <Textarea rows={2} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => toast({ title: "Mentorship note submitted" })}>Submit</Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Quick Tips</CardTitle>
                <CardDescription>Effective mentoring</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>• Encourage consistent attendance.</p>
                <p>• Share focused video tutorials.</p>
                <p>• Schedule follow-ups for Red zone students.</p>
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    </div>
  );
} 
