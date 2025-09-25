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
    const csv = [Object.keys(rows[0] || {}).join(",")]
      .concat(rows.map(r => Object.values(r).join(",")))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  return (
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

        <main className="flex-1 py-8 space-y-10">
          <section id="overview" className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Total Students</CardDescription>
                <CardTitle className="text-3xl">{totals.students}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Total Faculty</CardDescription>
                <CardTitle className="text-3xl">{totals.faculty}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>In Yellow</CardDescription>
                <CardTitle className="text-3xl text-amber-500">{totals.yellow}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>In Red</CardDescription>
                <CardTitle className="text-3xl text-red-600">{totals.red}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Risk Zones</CardTitle>
                <CardDescription>Distribution across university</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 240 }}>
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
                <CardTitle>Department-wise Risk</CardTitle>
                <CardDescription>Compare departments</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 240 }}>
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
            <Card className="md:col-span-4">
              <CardHeader>
                <CardTitle>Trendline</CardTitle>
                <CardDescription>Yellow/Red over semesters</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <XAxis dataKey="sem" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="yellow" stroke="#f59e0b" />
                    <Line type="monotone" dataKey="red" stroke="#ef4444" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </section>

          <section id="students" className="space-y-4">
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
                    <Button>Add Student</Button>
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
                <Button variant="outline" onClick={() => exportCSV(students.map(s => ({ id: s.id, name: s.name, className: s.className, dept: s.dept, attendance: s.attendance })), "students.csv")}>Export</Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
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
                  {filtered.map((s) => {
                    const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                    return (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono">{s.id}</TableCell>
                        <TableCell>{s.name}</TableCell>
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
                              <Button variant="outline">Edit</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Student</DialogTitle>
                              </DialogHeader>
                              <AddEditStudent initial={s} onSubmit={(r) => setStudents((prev) => prev.map((p) => p.id === s.id ? r : p))} />
                            </DialogContent>
                          </Dialog>
                          <Button variant="destructive" className="ml-2" onClick={() => setStudents((prev) => prev.filter((p) => p.id !== s.id))}>Delete</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </section>

          <section id="faculty" className="space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>Manage Faculty</CardTitle>
              <Button variant="outline" onClick={() => exportCSV(faculty.map(f => ({ id: f.id, name: f.name, dept: f.dept, courses: f.courses.join("|") })), "faculty.csv")}>Export</Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Dept</TableHead>
                    <TableHead>Courses</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {faculty.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-mono">{f.id}</TableCell>
                      <TableCell>{f.name}</TableCell>
                      <TableCell>{f.dept}</TableCell>
                      <TableCell>{f.courses.join(", ")}</TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline">Edit</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Faculty</DialogTitle>
                            </DialogHeader>
                            <AddEditFaculty initial={f} onSubmit={(r) => setFaculty((prev) => prev.map((p) => p.id === f.id ? r : p))} />
                          </DialogContent>
                        </Dialog>
                        <Button variant="destructive" className="ml-2" onClick={() => setFaculty((prev) => prev.filter((p) => p.id !== f.id))}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          <section id="analytics" className="space-y-4">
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
            <Card>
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
          </section>

          <section id="feedback" className="space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>Feedback Reports</CardTitle>
              <Button variant="outline" onClick={() => exportCSV([
                { faculty: "Prof. Sharma", semester: "S3", rating: 4.5 },
                { faculty: "Prof. Singh", semester: "S2", rating: 4.0 },
              ], "feedback.csv")}>Export</Button>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Anonymous Feedback</CardTitle>
                <CardDescription>Aggregated per faculty</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>• Prof. Sharma (CSE): Avg 4.5/5 – common themes: "clear explanations", "helpful resources"</p>
                <p>• Prof. Singh (ECE): Avg 4.0/5 – common themes: "needs pacing", "good practicals"</p>
              </CardContent>
            </Card>
          </section>

          <section id="data" className="grid gap-6 md:grid-cols-2">
            <Card>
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
            <Card>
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
          </section>

          <section id="settings">
            <Card>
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
          </section>
        </main>
      </div>
    </div>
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
  const [courses, setCourses] = useState(initial?.courses.join(", ") || "");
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
