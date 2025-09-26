import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth";
import Sidebar from "@/components/Sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { RiskBadge, calculateRisk } from "@/components/RiskIndicator";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, LineChart, Line, Legend } from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import * as Icons from "lucide-react";

interface StudentRec {
  id: string;
  name: string;
  className: string;
  dept: string;
  attendance: number;
  scores: Record<string, number>;
  familyIncome?: number;
  feesPending?: boolean;
}

interface FacultyRec {
  id: string;
  name: string;
  dept: string;
  courses: string[];
}

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"]; // green, yellow, red

export default function AdminDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentRec[]>([
    { id: "S101", name: "Aarav", className: "CSE-3A", dept: "CSE", attendance: 48, scores: { Maths: 35, Physics: 42, English: 58 }, feesPending: true, familyIncome: 180000 },
    { id: "S102", name: "Diya", className: "CSE-3A", dept: "CSE", attendance: 72, scores: { Maths: 62, Physics: 55, English: 70 } },
    { id: "S201", name: "Karan", className: "ECE-2B", dept: "ECE", attendance: 59, scores: { Maths: 40, Physics: 38, English: 45 }, familyIncome: 250000 },
    { id: "S301", name: "Meera", className: "ME-1", dept: "ME", attendance: 88, scores: { Maths: 80, Physics: 78, English: 82 } },
    { id: "S401", name: "Rohit", className: "CIV-4", dept: "CIV", attendance: 65, scores: { Maths: 45, Physics: 52, English: 48 } },
  ]);
  const [faculty, setFaculty] = useState<FacultyRec[]>([
    { id: "F101", name: "Prof. Sharma", dept: "CSE", courses: ["DSA", "OS"] },
    { id: "F201", name: "Prof. Singh", dept: "ECE", courses: ["Circuits"] },
  ]);

  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [zoneFilter, setZoneFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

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

  const enriched = useMemo(() => students.map((s) => ({
    ...s,
    risk: calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending }),
  })), [students]);

  const filtered = useMemo(() => enriched.filter((s) => {
    if (deptFilter !== "all" && s.dept !== deptFilter) return false;
    if (zoneFilter !== "all" && s.risk.zone !== zoneFilter) return false;
    if (query) {
      const q = query.toLowerCase();
      if (!(`${s.name}`.toLowerCase().includes(q) || `${s.id}`.toLowerCase().includes(q) || `${s.className}`.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [enriched, deptFilter, zoneFilter, query]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const totals = {
    students: enriched.length,
    faculty: faculty.length,
    green: enriched.filter(s => s.risk.zone === "green").length,
    yellow: enriched.filter(s => s.risk.zone === "yellow").length,
    red: enriched.filter(s => s.risk.zone === "red").length,
  };

  const zoneData = [
    { name: "Green", value: totals.green, color: COLORS[0] },
    { name: "Yellow", value: totals.yellow, color: COLORS[1] },
    { name: "Red", value: totals.red, color: COLORS[2] },
  ];

  const deptData = Object.entries(
    enriched.reduce<Record<string, { green: number; yellow: number; red: number }>>((acc, s) => {
      acc[s.dept] ||= { green: 0, yellow: 0, red: 0 };
      acc[s.dept][s.risk.zone]++;
      return acc;
    }, {})
  ).map(([dept, counts]) => ({ dept, ...counts }));

  const trendData = [
    { sem: "S1", yellow: 12, red: 5 },
    { sem: "S2", yellow: 9, red: 6 },
    { sem: "S3", yellow: 10, red: 4 },
    { sem: "S4", yellow: 7, red: 3 },
  ];

  function exportCSV(rows: any[], filename: string) {
    if (!rows.length) return;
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
              { label: "Dashboard Overview", to: "/admin" },
              { label: "Manage Students", to: "/admin#students" },
              { label: "Manage Faculty", to: "/admin#faculty" },
              { label: "Risk Analytics", to: "/admin#analytics" },
              { label: "Feedback Reports", to: "/admin#feedback" },
              { label: "Data Entry", to: "/admin#data" },
              { label: "Settings", to: "/admin#settings" },
            ]}
          />

          <main className="flex-1 py-8 space-y-8">
            <header className={`rounded-xl p-6 ${glass} relative overflow-hidden`}>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br from-blue-500/40 to-indigo-500/40 blur-2xl" />
              <div className="flex flex-wrap items-center gap-4 justify-between">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">Welcome, {user.name}</h1>
                  <p className="text-sm text-muted-foreground">University-wide control panel with analytics & data management.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 border border-red-200">
                    <Icons.AlertTriangle className="h-4 w-4" /> Red Zone: {totals.red}
                  </span>
                  <Button variant="outline" className="gap-2" onClick={() => exportCSV(students, "students.csv")}><Icons.Download className="h-4 w-4" /> Export</Button>
                  <Button variant="outline" className="gap-2"><Icons.Bell className="h-4 w-4" /> Notifications</Button>
                  <Button variant="outline" className="gap-2"><Icons.Settings className="h-4 w-4" /> Settings</Button>
                </div>
              </div>
            </header>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="bg-gradient-to-r from-blue-50 to-indigo-50 p-1">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="students">Students</TabsTrigger>
                <TabsTrigger value="faculty">Faculty</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="feedback">Feedback</TabsTrigger>
                <TabsTrigger value="data">Data Entry</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <section className="grid gap-6 md:grid-cols-4">
                  <StatCard title="Total Students" value={totals.students} icon={<Icons.Users className="h-5 w-5" />} border="from-blue-500" />
                  <StatCard title="Total Faculty" value={totals.faculty} icon={<Icons.UserCog className="h-5 w-5" />} border="from-indigo-500" />
                  <StatCard title="Yellow Zone" value={totals.yellow} icon={<Icons.AlertTriangle className="h-5 w-5 text-amber-500" />} border="from-amber-500" valueClass="text-amber-600" />
                  <StatCard title="Red Zone" value={totals.red} icon={<Icons.AlertTriangle className="h-5 w-5 text-red-500" />} border="from-red-500" valueClass="text-red-600" />

                  <Card className={`md:col-span-2 ${glass} hover:scale-[.995] transition-all`}>
                    <CardHeader>
                      <CardTitle>Risk Zones</CardTitle>
                      <CardDescription>Distribution across university</CardDescription>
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
                      <CardTitle>Department-wise Risk</CardTitle>
                      <CardDescription>Compare departments</CardDescription>
                    </CardHeader>
                    <CardContent style={{ height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={deptData}>
                          <XAxis dataKey="dept" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="green" stackId="a" fill="#22c55e" />
                          <Bar dataKey="yellow" stackId="a" fill="#f59e0b" />
                          <Bar dataKey="red" stackId="a" fill="#ef4444" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card className={`md:col-span-4 ${glass}`}>
                    <CardHeader>
                      <CardTitle>Trendline</CardTitle>
                      <CardDescription>Yellow/Red over semesters</CardDescription>
                    </CardHeader>
                    <CardContent style={{ height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trendData}>
                          <XAxis dataKey="sem" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="yellow" stroke="#f59e0b" strokeWidth={2} />
                          <Line type="monotone" dataKey="red" stroke="#ef4444" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </section>
              </TabsContent>

              <TabsContent value="students" className="space-y-4" id="students">
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Manage Students</CardTitle>
                    <CardDescription>Search, filter, import/export, edit</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="w-40">
                        <label className="text-xs text-muted-foreground">Department</label>
                        <Select value={deptFilter} onValueChange={setDeptFilter}>
                          <SelectTrigger>
                            <SelectValue placeholder="All" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            {[...new Set(students.map((s) => s.dept))].map((d) => (
                              <SelectItem key={d} value={d}>{d}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-40">
                        <label className="text-xs text-muted-foreground">Risk Zone</label>
                        <Select value={zoneFilter} onValueChange={setZoneFilter}>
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
                        <Input placeholder="Name, ID or Class" value={query} onChange={(e) => setQuery(e.target.value)} />
                      </div>
                      <div className="ml-auto flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button><Icons.UserPlus className="h-4 w-4 mr-2" /> Add Student</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add Student</DialogTitle>
                            </DialogHeader>
                            <AddEditStudent onSubmit={(r) => setStudents((prev) => [...prev, r])} />
                          </DialogContent>
                        </Dialog>
                        <input type="file" accept=".csv" onChange={(e) => {
                          const file = e.target.files?.[0]; if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const text = String(reader.result);
                            const lines = text.split(/\r?\n/).filter(Boolean);
                            const [header, ...rows] = lines;
                            const headers = header.split(",");
                            const parsed: StudentRec[] = rows.map((line) => {
                              const cols = line.split(",");
                              const obj: any = {};
                              headers.forEach((h, i) => obj[h] = cols[i]);
                              return {
                                id: obj.id, name: obj.name, className: obj.className, dept: obj.dept,
                                attendance: Number(obj.attendance || 0), scores: { Maths: Number(obj.Maths || 0), Physics: Number(obj.Physics || 0), English: Number(obj.English || 0) },
                                familyIncome: obj.familyIncome ? Number(obj.familyIncome) : undefined, feesPending: obj.feesPending === "true",
                              };
                            });
                            setStudents((prev) => [...prev, ...parsed]);
                          };
                          reader.readAsText(file);
                        }} />
                        <Button variant="outline" onClick={() => exportCSV(students.map(s => ({ id: s.id, name: s.name, className: s.className, dept: s.dept, attendance: s.attendance })), "students.csv")}><Icons.Download className="h-4 w-4 mr-2" /> Export</Button>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            <TableHead className="w-8"></TableHead>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Class</TableHead>
                            <TableHead>Dept</TableHead>
                            <TableHead>Attendance</TableHead>
                            <TableHead>Backlogs</TableHead>
                            <TableHead>Fees</TableHead>
                            <TableHead>Income</TableHead>
                            <TableHead>Risk</TableHead>
                            <TableHead></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paged.map((s) => {
                            const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                            const isSelected = !!selected[s.id];
                            return (
                              <TableRow key={s.id} className="odd:bg-muted/20 hover:bg-muted/40 transition-colors">
                                <TableCell><Checkbox checked={isSelected} onCheckedChange={(v) => setSelected(prev => ({ ...prev, [s.id]: Boolean(v) }))} /></TableCell>
                                <TableCell className="font-mono">{s.id}</TableCell>
                                <TableCell className="font-medium">{s.name}</TableCell>
                                <TableCell>{s.className}</TableCell>
                                <TableCell>{s.dept}</TableCell>
                                <TableCell>{s.attendance}%</TableCell>
                                <TableCell>{risk.backlogCount}</TableCell>
                                <TableCell>{s.feesPending ? "Pending" : "Clear"}</TableCell>
                                <TableCell>{s.familyIncome ? `₹${s.familyIncome}` : "—"}</TableCell>
                                <TableCell><RiskBadge result={risk} /></TableCell>
                                <TableCell className="text-right">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="outline" size="sm">Edit</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Edit Student</DialogTitle>
                                      </DialogHeader>
                                      <AddEditStudent initial={s} onSubmit={(r) => setStudents((prev) => prev.map((p) => p.id === s.id ? r : p))} />
                                    </DialogContent>
                                  </Dialog>
                                  <Button variant="destructive" className="ml-2" size="sm" onClick={() => setStudents((prev) => prev.filter((p) => p.id !== s.id))}>Delete</Button>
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

              <TabsContent value="faculty" className="space-y-4" id="faculty">
                <div className="flex items-center justify-between">
                  <CardTitle>Manage Faculty</CardTitle>
                  <Button variant="outline" onClick={() => exportCSV(faculty.map(f => ({ id: f.id, name: f.name, dept: f.dept, courses: f.courses.join("|") })), "faculty.csv")}><Icons.Download className="h-4 w-4 mr-2" /> Export</Button>
                </div>
                <div className={`overflow-x-auto rounded-lg border ${glass}`}>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Dept</TableHead>
                        <TableHead>Courses</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {faculty.map((f) => (
                        <TableRow key={f.id} className="odd:bg-muted/20 hover:bg-muted/40 transition-colors">
                          <TableCell className="font-mono">{f.id}</TableCell>
                          <TableCell>{f.name}</TableCell>
                          <TableCell>{f.dept}</TableCell>
                          <TableCell>{f.courses.join(", ")}</TableCell>
                          <TableCell className="text-right">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">Edit</Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Edit Faculty</DialogTitle>
                                </DialogHeader>
                                <AddEditFaculty initial={f} onSubmit={(r) => setFaculty((prev) => prev.map((p) => p.id === f.id ? r : p))} />
                              </DialogContent>
                            </Dialog>
                            <Button variant="destructive" size="sm" className="ml-2" onClick={() => setFaculty((prev) => prev.filter((p) => p.id !== f.id))}>Delete</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-4" id="analytics">
                <div className="flex gap-3">
                  <div className="w-40">
                    <label className="text-xs text-muted-foreground">Department</label>
                    <Select value={deptFilter} onValueChange={setDeptFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {[...new Set(students.map((s) => s.dept))].map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-40">
                    <label className="text-xs text-muted-foreground">Risk Zone</label>
                    <Select value={zoneFilter} onValueChange={setZoneFilter}>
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
                </div>
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Filtered Analytics</CardTitle>
                    <CardDescription>Click bars to drill down</CardDescription>
                  </CardHeader>
                  <CardContent style={{ height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={Object.values(filtered.reduce<Record<string, { dept: string; count: number }>>((acc, s) => { const k = s.dept; acc[k] ||= { dept: k, count: 0 }; acc[k].count++; return acc; }, {}))}>
                        <XAxis dataKey="dept" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="feedback" className="space-y-4" id="feedback">
                <div className="flex items-center justify-between">
                  <CardTitle>Feedback Reports</CardTitle>
                  <Button variant="outline" onClick={() => exportCSV([
                    { faculty: "Prof. Sharma", semester: "S3", rating: 4.5 },
                    { faculty: "Prof. Singh", semester: "S2", rating: 4.0 },
                  ], "feedback.csv")}><Icons.Download className="h-4 w-4 mr-2" /> Export</Button>
                </div>
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Anonymous Feedback</CardTitle>
                    <CardDescription>Aggregated per faculty</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground space-y-2">
                    <p>• Prof. Sharma (CSE): Avg 4.5/5 – common themes: "clear explanations", "helpful resources"</p>
                    <p>• Prof. Singh (ECE): Avg 4.0/5 – common themes: "needs pacing", "good practicals"</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="data" className="grid gap-6 md:grid-cols-2" id="data">
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Family Income</CardTitle>
                    <CardDescription>Update per student</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    <Input placeholder="Student ID" id="inc-id" />
                    <Input placeholder="Family Income (₹)" id="inc-val" type="number" />
                    <Button onClick={() => {
                      const id = (document.getElementById("inc-id") as HTMLInputElement).value;
                      const val = Number((document.getElementById("inc-val") as HTMLInputElement).value);
                      setStudents(prev => prev.map(s => s.id === id ? { ...s, familyIncome: val } : s));
                    }}>Update Income</Button>
                  </CardContent>
                </Card>
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Fees Pending</CardTitle>
                    <CardDescription>Update status</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    <Input placeholder="Student ID" id="fee-id" />
                    <Select onValueChange={(v) => ((document.getElementById("fee-val") as HTMLInputElement).value = v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Pending</SelectItem>
                        <SelectItem value="false">Clear</SelectItem>
                      </SelectContent>
                    </Select>
                    <input id="fee-val" type="hidden" />
                    <Button onClick={() => {
                      const id = (document.getElementById("fee-id") as HTMLInputElement).value;
                      const val = (document.getElementById("fee-val") as HTMLInputElement).value === "true";
                      setStudents(prev => prev.map(s => s.id === id ? { ...s, feesPending: val } : s));
                    }}>Update Fees</Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" id="settings">
                <Card className={`${glass}`}>
                  <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>General admin preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    <label className="text-sm">Notification Email</label>
                    <Input placeholder="admin@university.edu" />
                    <label className="text-sm">Notes</label>
                    <Textarea rows={3} />
                    <div className="flex justify-end"><Button variant="outline">Save</Button></div>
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

function AddEditStudent({ initial, onSubmit }: { initial?: StudentRec; onSubmit: (rec: StudentRec) => void }) {
  const [id, setId] = useState(initial?.id || "");
  const [name, setName] = useState(initial?.name || "");
  const [className, setClassName] = useState(initial?.className || "");
  const [dept, setDept] = useState(initial?.dept || "");
  const [attendance, setAttendance] = useState(initial?.attendance || 0);
  const [familyIncome, setFamilyIncome] = useState<number | undefined>(initial?.familyIncome);
  const [feesPending, setFeesPending] = useState(initial?.feesPending || false);

  return (
    <div className="grid gap-3">
      <Input placeholder="ID" value={id} onChange={(e) => setId(e.target.value)} />
      <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input placeholder="Class" value={className} onChange={(e) => setClassName(e.target.value)} />
      <Input placeholder="Department" value={dept} onChange={(e) => setDept(e.target.value)} />
      <Input type="number" placeholder="Attendance %" value={attendance} onChange={(e) => setAttendance(Number(e.target.value))} />
      <Input type="number" placeholder="Family Income (₹)" value={familyIncome ?? 0} onChange={(e) => setFamilyIncome(Number(e.target.value))} />
      <div className="flex items-center gap-2">
        <Button variant={feesPending ? "destructive" : "secondary"} onClick={() => setFeesPending(v => !v)}>{feesPending ? "Fees Pending" : "Fees Clear"}</Button>
      </div>
      <div className="flex justify-end">
        <Button onClick={() => onSubmit({ id, name, className, dept, attendance, scores: initial?.scores || { Maths: 0, Physics: 0, English: 0 }, familyIncome, feesPending })}>Save</Button>
      </div>
    </div>
  );
}

function AddEditFaculty({ initial, onSubmit }: { initial?: FacultyRec; onSubmit: (rec: FacultyRec) => void }) {
  const [id, setId] = useState(initial?.id || "");
  const [name, setName] = useState(initial?.name || "");
  const [dept, setDept] = useState(initial?.dept || "");
  const [courses, setCourses] = useState(initial?.courses?.join(", ") || "");
  return (
    <div className="grid gap-3">
      <Input placeholder="ID" value={id} onChange={(e) => setId(e.target.value)} />
      <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input placeholder="Department" value={dept} onChange={(e) => setDept(e.target.value)} />
      <Input placeholder="Courses (comma separated)" value={courses} onChange={(e) => setCourses(e.target.value)} />
      <div className="flex justify-end">
        <Button onClick={() => onSubmit({ id, name, dept, courses: courses.split(",").map(c => c.trim()).filter(Boolean) })}>Save</Button>
      </div>
    </div>
  );
}
