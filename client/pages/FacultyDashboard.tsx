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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, LineChart, Line, Legend } from "recharts";
import * as Icons from "lucide-react";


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
    { name: "Diya", studentId: "S102", attendance: 82, scores: { Maths: 82, Physics: 75, English: 88 } },
    { name: "Karan", studentId: "S103", attendance: 59, scores: { Maths: 40, Physics: 38, English: 45 }, familyIncome: 250000 },
    { name: "Meera", studentId: "S104", attendance: 88, scores: { Maths: 80, Physics: 78, English: 82 } },
    { name: "Rohit", studentId: "S105", attendance: 65, scores: { Maths: 45, Physics: 52, English: 48 } },
  ]);


  const [riskFilter, setRiskFilter] = useState<"all" | "green" | "yellow" | "red">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [saving, setSaving] = useState(false);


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


  const subjects = Object.keys(enriched[0]?.scores ?? { Maths: 0, English: 0 });
  const redZone = useMemo(() => enriched.filter((s) => s.risk.zone === "red"), [enriched]);
  const yellowZone = useMemo(() => enriched.filter((s) => s.risk.zone === "yellow"), [enriched]);


  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));


  const [selected, setSelected] = useState<Record<string, boolean>>({});


  const [mentorshipStudent, setMentorshipStudent] = useState<string | undefined>(undefined);
  const [mentorshipDate, setMentorshipDate] = useState<string>("");
  const [mentorshipSupport, setMentorshipSupport] = useState<string>("");
  const [mentorshipObs, setMentorshipObs] = useState<string>("");
  const [mentorshipNext, setMentorshipNext] = useState<string>("");
  const [sessionHistory, setSessionHistory] = useState<{ id: string; name: string; date: string; note: string }[]>([]);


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


  function exportCSV(rows: any[], filename: string) {
    const csv = [Object.keys(rows[0] || {}).join(",")]
      .concat(rows.map(r => Object.values(r).join(",")))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }


  const glass = "bg-white/60 dark:bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.08)]";


  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,#93c5fd33,transparent_35%),radial-gradient(circle_at_80%_0%,#6366f133,transparent_35%),linear-gradient(120deg,#eef2ff,#eff6ff)]" />
      <div className="container mx-auto">
        <div className="flex gap-6">
          <Sidebar
            items={[
              { label: "Dashboard", to: "/faculty" },
              { label: "My Students", to: "/faculty#students" },
              { label: "Risk Alerts", to: "/faculty#alerts" },
              { label: "Mentorship", to: "/faculty#mentorship" },
            ]}
          />


          <main className="flex-1 py-8 space-y-8">
            <header className={`rounded-xl p-6 ${glass} relative overflow-hidden`}>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br from-blue-500/40 to-indigo-500/40 blur-2xl" />
              <div className="flex flex-wrap items-center gap-4 justify-between">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">Welcome, {user.name}</h1>
                  <p className="text-sm text-muted-foreground">Manage your class with AI insights and smart tools.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 border border-red-200">
                    <Icons.AlertTriangle className="h-4 w-4" /> Critical Alerts: {counts.red}
                  </span>
                  <Button variant="outline" className="gap-2"><Icons.Download className="h-4 w-4" /> Export</Button>
                  <Button variant="outline" className="gap-2"><Icons.Bell className="h-4 w-4" /> Notifications</Button>
                  <Button variant="outline" className="gap-2"><Icons.Settings className="h-4 w-4" /> Settings</Button>
                </div>
              </div>
            </header>


            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="bg-gradient-to-r from-blue-50 to-indigo-50 p-1">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="students">Student Management</TabsTrigger>
                <TabsTrigger value="alerts">Risk Alerts</TabsTrigger>
                <TabsTrigger value="mentorship">Mentorship Tools</TabsTrigger>
              </TabsList>


              <TabsContent value="overview" className="space-y-6">
                <section className="grid gap-6 md:grid-cols-4">
                  <StatCard className="md:col-span-1" title="Total Students" value={counts.total} icon={<Icons.Users className="h-5 w-5" />} border="from-blue-500" />
                  <StatCard title="Green Zone" value={counts.green} icon={<Icons.TrendingUp className="h-5 w-5" />} border="from-emerald-500" valueClass="text-emerald-600" />
                  <StatCard title="Yellow Zone" value={counts.yellow} icon={<Icons.AlertTriangle className="h-5 w-5 text-amber-500" />} border="from-amber-500" valueClass="text-amber-600" />
                  <StatCard title="Red Zone" value={counts.red} icon={<Icons.AlertTriangle className="h-5 w-5 text-red-500" />} border="from-red-500" valueClass="text-red-600" />


                  <Card className={`md:col-span-2 ${glass} hover:scale-[.995] transition-all`}>
                    <CardHeader>
                      <CardTitle>Risk Distribution</CardTitle>
                      <CardDescription>Class risk mix</CardDescription>
                    </CardHeader>
                    <CardContent style={{ height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Tooltip />
                          <Pie data={zoneData} dataKey="value" nameKey="name" outerRadius={90} label>
                            {zoneData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>


                  <Card className={`md:col-span-2 ${glass} hover:scale-[.995] transition-all`}>
                    <CardHeader>
                      <CardTitle>Performance Trend</CardTitle>
                      <CardDescription>Yellow/Red over time</CardDescription>
                    </CardHeader>
                    <CardContent style={{ height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[{ t: 1, y: 3, r: 1 }, { t: 2, y: 2, r: 2 }, { t: 3, y: 3, r: 2 }, { t: 4, y: 1, r: 1 }]}>
                          <XAxis dataKey="t" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="y" name="Yellow" stroke="#f59e0b" strokeWidth={2} />
                          <Line type="monotone" dataKey="r" name="Red" stroke="#ef4444" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>


                  <Card className={`md:col-span-2 ${glass}`}>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                      <CardDescription>Common tasks</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <Button variant="secondary" className="justify-start"><Icons.Edit className="mr-2 h-4 w-4" /> Update Records</Button>
                      <Button variant="secondary" className="justify-start"><Icons.Download className="mr-2 h-4 w-4" /> Export CSV</Button>
                      <Button variant="secondary" className="justify-start"><Icons.Bell className="mr-2 h-4 w-4" /> Alerts</Button>
                    </CardContent>
                  </Card>


                  <Card className={`md:col-span-2 ${glass}`}>
                    <CardHeader>
                      <CardTitle>Upcoming Mentoring</CardTitle>
                      <CardDescription>Next sessions</CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground space-y-2">
                      <p>• {students[0].name} – {new Date().toLocaleDateString()} 4:00 PM</p>
                      <p>• {students[2].name} – {new Date(Date.now()+86400000).toLocaleDateString()} 11:00 AM</p>
                    </CardContent>
                  </Card>
                </section>
              </TabsContent>


              <TabsContent value="students" className="space-y-4" id="students">
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Student Management</CardTitle>
                    <CardDescription>Search, filter, and edit</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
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
                      <div className="w-60">
                        <label className="text-xs text-muted-foreground">Search</label>
                        <Input placeholder="Search by name or ID" value={query} onChange={(e) => { setPage(1); setQuery(e.target.value); }} />
                      </div>
                      <div className="ml-auto flex gap-2">
                        <Button variant="outline" className="gap-2" onClick={() => exportCSV(students.map(s => ({ id: s.studentId, name: s.name, attendance: s.attendance })), "students.csv")}><Icons.Download className="h-4 w-4" /> Export</Button>
                        <Button className="gap-2" disabled={saving} onClick={() => { setSaving(true); setTimeout(() => { setSaving(false); toast({ title: "Changes saved" }); }, 800); }}>
                          <Icons.Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </div>


                    <div className="overflow-x-auto rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            <TableHead className="w-8"></TableHead>
                            <TableHead>Student ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Attendance %</TableHead>
                            <TableHead>Subject-wise Marks</TableHead>
                            <TableHead>Backlogs</TableHead>
                            <TableHead>Risk</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paged.map((s) => {
                            const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                            const isSelected = !!selected[s.studentId];
                            return (
                              <TableRow key={s.studentId} className="odd:bg-muted/20 hover:bg-muted/40 transition-colors">
                                <TableCell>
                                  <Checkbox checked={isSelected} onCheckedChange={(v) => setSelected((prev) => ({ ...prev, [s.studentId]: Boolean(v) }))} />
                                </TableCell>
                                <TableCell className="font-mono">{s.studentId}</TableCell>
                                <TableCell className="font-medium">{s.name}</TableCell>
                                <TableCell>
                                  <Input type="number" min={0} max={100} value={s.attendance} onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, attendance: Math.max(0, Math.min(100, Number(e.target.value))) } : p))} className="w-24" />
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-wrap gap-2">
                                    {subjects.map((subj) => (
                                      <label key={subj} className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground w-16">{subj}</span>
                                        <Input type="number" min={0} max={100} value={s.scores[subj] ?? 0} onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, scores: { ...p.scores, [subj]: Math.max(0, Math.min(100, Number(e.target.value))) } } : p))} className="w-20" />
                                      </label>
                                    ))}
                                  </div>
                                </TableCell>
                                <TableCell>{risk.backlogCount}</TableCell>
                                <TableCell><RiskBadge result={risk} /></TableCell>
                                <TableCell className="text-right">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="outline" size="sm">View</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>{s.name} · {s.studentId}</DialogTitle>
                                      </DialogHeader>
                                      <div className="text-sm space-y-2">
                                        <div>Attendance: <span className="font-medium">{s.attendance}%</span></div>
                                        <div>Marks: {(Object.entries(s.scores) as [string, number][]).map(([k, v]) => (<span key={k} className="mr-2">{k}: <span className="font-medium">{v}</span></span>))}</div>
                                        <div>Backlogs: <span className="font-medium">{risk.backlogCount}</span></div>
                                        <div>Risk Score: <span className="font-medium">{risk.score}</span></div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </TableCell>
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
                  </CardContent>
                </Card>
              </TabsContent>


              <TabsContent value="alerts" className="space-y-6" id="alerts">
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Critical Alerts (Red Zone)</CardTitle>
                    <CardDescription>Immediate attention required</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {redZone.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No students in Red Zone.</div>
                    ) : (
                      redZone.map((s) => (
                        <AlertRow key={s.studentId} s={s} />
                      ))
                    )}
                  </CardContent>
                </Card>


                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Warnings (Yellow Zone)</CardTitle>
                    <CardDescription>Monitor and mentor</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {yellowZone.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No students in Yellow Zone.</div>
                    ) : (
                      yellowZone.map((s) => (
                        <AlertRow key={s.studentId} s={s} subtle />
                      ))
                    )}
                  </CardContent>
                </Card>
              </TabsContent>


              <TabsContent value="mentorship" className="space-y-6" id="mentorship">
                <div className="grid gap-6 md:grid-cols-3">
                  <Card className={`md:col-span-2 ${glass}`}>
                    <CardHeader>
                      <CardTitle>Record Mentorship Session</CardTitle>
                      <CardDescription>Shared with Admin automatically</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-3">
                      <div className="grid gap-2">
                        <label className="text-xs text-muted-foreground">Select Student</label>
                        <Select value={mentorshipStudent} onValueChange={setMentorshipStudent}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a student" />
                          </SelectTrigger>
                          <SelectContent>
                            {students.map((s) => (
                              <SelectItem key={s.studentId} value={s.studentId}>
                                <div className="flex items-center gap-2">
                                  <span>{s.name} · {s.studentId}</span>
                                  <RiskBadge result={calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending })} />
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="grid gap-2">
                          <label className="text-xs text-muted-foreground">Date</label>
                          <Input type="date" value={mentorshipDate} onChange={(e) => setMentorshipDate(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-xs text-muted-foreground">Support Given</label>
                          <Input placeholder="e.g., study plan, resources" value={mentorshipSupport} onChange={(e) => setMentorshipSupport(e.target.value)} />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <label className="text-xs text-muted-foreground">Observations</label>
                        <Textarea rows={3} value={mentorshipObs} onChange={(e) => setMentorshipObs(e.target.value)} />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-xs text-muted-foreground">Next Steps</label>
                        <Textarea rows={2} value={mentorshipNext} onChange={(e) => setMentorshipNext(e.target.value)} />
                      </div>
                      <div className="flex justify-end">
                        <Button onClick={() => {
                          if (!mentorshipStudent || !mentorshipDate) { toast({ title: "Please select student and date" }); return; }
                          const st = students.find(s => s.studentId === mentorshipStudent)!;
                          setSessionHistory((prev) => [{ id: st.studentId, name: st.name, date: mentorshipDate, note: mentorshipSupport || mentorshipObs || "Session recorded" }, ...prev]);
                          setMentorshipSupport(""); setMentorshipObs(""); setMentorshipNext("");
                          toast({ title: "Mentorship note submitted" });
                        }}>Submit</Button>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className={`${glass}`}>
                    <CardHeader>
                      <CardTitle>Best Practices</CardTitle>
                      <CardDescription>Effective mentoring</CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground space-y-2">
                      <p>• Encourage consistent attendance.</p>
                      <p>• Share focused video tutorials.</p>
                      <p>• Schedule follow-ups for Red zone students.</p>
                      <p>• Set clear short-term goals.</p>
                    </CardContent>
                  </Card>
                </div>


                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Session History</CardTitle>
                    <CardDescription>Recent mentorship sessions</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {sessionHistory.length === 0 ? (
                      <p className="text-muted-foreground">No sessions recorded yet.</p>
                    ) : (
                      sessionHistory.map((h, i) => (
                        <div key={i} className="flex items-center justify-between rounded-md border bg-white/60 dark:bg-white/5 p-3">
                          <div>
                            <div className="font-medium">{h.name} · {h.id}</div>
                            <div className="text-xs text-muted-foreground">{h.date} — {h.note}</div>
                          </div>
                          <Button variant="outline" size="sm">Share with Admin</Button>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </div>
  );
}


function StatCard({ title, value, icon, border, valueClass, className }: { title: string; value: number; icon: React.ReactNode; border: string; valueClass?: string; className?: string }) {
  const glass = "bg-white/60 dark:bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.08)]";
  return (
    <Card className={`${glass} relative overflow-hidden hover:scale-[.995] transition-transform ${className || ""}`}>
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${border} to-transparent opacity-30`} />
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardDescription>{title}</CardDescription>
          <CardTitle className={`text-3xl ${valueClass || ""}`}>{value}</CardTitle>
        </div>
        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 grid place-items-center">
          {icon}
        </div>
      </CardHeader>
    </Card>
  );
}


function AlertRow({ s, subtle }: { s: any; subtle?: boolean }) {
  const risk = s.risk;
  return (
    <div className={`flex items-center justify-between rounded-lg border p-3 ${subtle ? "bg-amber-50" : "bg-red-50"}`}>
      <div>
        <div className="font-medium">{s.name} · {s.studentId}</div>
        <div className="text-xs text-muted-foreground">Reasons: {risk.reasons.join(", ") || "—"}</div>
      </div>
      <div className="flex items-center gap-2">
        <RiskBadge result={risk} />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">View Details</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{s.name} · {s.studentId}</DialogTitle>
            </DialogHeader>
            <div className="text-sm space-y-2">
              <div>Attendance: <span className="font-medium">{s.attendance}%</span></div>
              <div>Marks: {(Object.entries(s.scores) as [string, number][]).map(([k, v]) => (<span key={k} className="mr-2">{k}: <span className="font-medium">{v}</span></span>))}</div>
              <div>Backlogs: <span className="font-medium">{risk.backlogCount}</span></div>
              <div>Risk Score: <span className="font-medium">{risk.score}</span></div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}






