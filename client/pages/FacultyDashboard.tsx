import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RiskBadge, calculateRisk } from "@/components/RiskIndicator";
import { useAuth } from "@/context/auth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, Legend } from "recharts";
import * as Icons from "lucide-react";

interface StudentRow {
  name: string;
  studentId: string;
  attendance: number;
  scores: Record<string, number>;
  familyIncome?: number;
  feesPending?: boolean;
}

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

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
  const [isEditMode, setIsEditMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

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
    <div className="flex h-screen bg-gray-50">
      {/* Main Content - Left Side */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
                <p className="text-gray-600">AI-Based Dropout Prediction & Counseling</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <Icons.Bell className="w-6 h-6 text-gray-600" />
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full" />
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="bg-white border-b">
          <div className="px-6">
            <div className="flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: Icons.BarChart3 },
                { id: 'students', label: 'Student Management', icon: Icons.Users },
                { id: 'mentorship', label: 'Mentorship Tools', icon: Icons.MessageSquare },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${
                    activeTab === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Risk Statistics Cards - Top Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <RiskCard level="Low" count={counts.green} color="green" bgColor="bg-green-50" />
                <RiskCard level="Medium" count={counts.yellow} color="yellow" bgColor="bg-yellow-50" />
                <RiskCard level="High" count={counts.red} color="red" bgColor="bg-red-50" />
              </div>

              {/* Combined Charts - Middle Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Risk Distribution Chart */}
                <Card className={`${glass}`}>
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

                {/* Performance Trend Chart */}
                <Card className={`${glass}`}>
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
              </div>

              {/* Quick Actions - Bottom Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Generate Report', icon: Icons.BarChart3, color: 'blue' },
                  { label: 'Add Student', icon: Icons.Users, color: 'green' },
                  { label: 'Schedule Meeting', icon: Icons.MessageSquare, color: 'purple' },
                  { label: 'Settings', icon: Icons.Settings, color: 'gray' },
                ].map(({ label, icon: Icon, color }) => (
                  <Button
                    key={label}
                    variant="outline"
                    className="p-4 h-auto flex flex-col items-center space-y-2 text-gray-700 hover:text-blue-600"
                  >
                    <Icon className={`w-8 h-8 text-${color}-500`} />
                    <span className="text-sm font-medium">{label}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Student Management Tab */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              {/* Student Management Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Student Management</h2>
                  <p className="text-gray-600">Monitor and manage student progress</p>
                </div>
                
                <div className="flex items-center space-x-4">
                  {!isEditMode ? (
                    <Button
                      onClick={() => setIsEditMode(true)}
                      className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                    >
                      <Icons.Edit3 className="w-4 h-4" />
                      <span>Edit All Students</span>
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => {
                          setIsEditMode(false);
                          setSaving(true);
                          setTimeout(() => { 
                            setSaving(false); 
                            toast({ title: "Changes saved" }); 
                          }, 800);
                        }}
                        className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                      >
                        <Icons.Save className="w-4 h-4" />
                        <span>{saving ? "Saving..." : "Save Changes"}</span>
                      </Button>
                      <Button
                        onClick={() => setIsEditMode(false)}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Icons.X className="w-4 h-4" />
                        <span>Cancel</span>
                      </Button>
                    </div>
                  )}
                  
                  <Button 
                    variant="outline" 
                    onClick={() => exportCSV(students.map(s => ({ id: s.studentId, name: s.name, attendance: s.attendance })), "students.csv")}
                  >
                    <Icons.Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              {/* Search and Filter */}
              <div className="flex flex-wrap items-end gap-3 bg-white p-4 rounded-lg border">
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
                  <Input 
                    placeholder="Search by name or ID" 
                    value={query} 
                    onChange={(e) => { setPage(1); setQuery(e.target.value); }} 
                  />
                </div>
              </div>

              {/* Student Table */}
              <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Student ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Attendance %</TableHead>
                      <TableHead>Subject-wise Marks</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paged.map((s) => {
                      const risk = calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending });
                      return (
                        <TableRow key={s.studentId} className="odd:bg-muted/20 hover:bg-muted/40">
                          <TableCell className="font-mono">{s.studentId}</TableCell>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell>
                            {isEditMode ? (
                              <Input 
                                type="number" 
                                min={0} 
                                max={100} 
                                value={s.attendance} 
                                onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, attendance: Math.max(0, Math.min(100, Number(e.target.value))) } : p))} 
                                className="w-24" 
                              />
                            ) : (
                              `${s.attendance}%`
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              {subjects.map((subj) => (
                                <div key={subj} className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground w-16">{subj}</span>
                                  {isEditMode ? (
                                    <Input 
                                      type="number" 
                                      min={0} 
                                      max={100} 
                                      value={s.scores[subj] ?? 0} 
                                      onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, scores: { ...p.scores, [subj]: Math.max(0, Math.min(100, Number(e.target.value))) } } : p))} 
                                      className="w-20" 
                                    />
                                  ) : (
                                    <span>{s.scores[subj]}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell><RiskBadge result={risk} /></TableCell>
                          <TableCell className="text-right">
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
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</Button>
                  <Button variant="outline" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
                </div>
              </div>
            </div>
          )}

          {/* Mentorship Tab */}
          {activeTab === 'mentorship' && (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Mentorship Form - Full Width */}
              <Card className={`${glass}`}>
                <CardHeader>
                  <CardTitle>Record Mentorship Session</CardTitle>
                  <CardDescription>Shared with Admin automatically</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Student Selection & Date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Student</label>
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
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Date</label>
                      <Input type="date" value={mentorshipDate} onChange={(e) => setMentorshipDate(e.target.value)} />
                    </div>
                  </div>

                  {/* Support Provided */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Support Provided</label>
                    <Input 
                      placeholder="e.g., study plan, resources" 
                      value={mentorshipSupport} 
                      onChange={(e) => setMentorshipSupport(e.target.value)} 
                    />
                  </div>

                  {/* Observations & Notes */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Observations</label>
                    <Textarea 
                      rows={3} 
                      value={mentorshipObs} 
                      onChange={(e) => setMentorshipObs(e.target.value)} 
                      placeholder="Record your observations and notes..."
                    />
                  </div>

                  {/* Next Steps & Recommendations */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Next Steps</label>
                    <Textarea 
                      rows={2} 
                      value={mentorshipNext} 
                      onChange={(e) => setMentorshipNext(e.target.value)} 
                      placeholder="Outline next steps and recommendations..."
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={() => {
                      if (!mentorshipStudent || !mentorshipDate) { 
                        toast({ title: "Please select student and date" }); 
                        return; 
                      }
                      const st = students.find(s => s.studentId === mentorshipStudent)!;
                      setSessionHistory((prev) => [{ 
                        id: st.studentId, 
                        name: st.name, 
                        date: mentorshipDate, 
                        note: mentorshipSupport || mentorshipObs || "Session recorded" 
                      }, ...prev]);
                      setMentorshipSupport(""); 
                      setMentorshipObs(""); 
                      setMentorshipNext("");
                      toast({ title: "Mentorship note submitted" });
                    }}>
                      Submit Session
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Session History */}
              <Card className={`${glass}`}>
                <CardHeader>
                  <CardTitle>Session History</CardTitle>
                  <CardDescription>Recent mentorship sessions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {sessionHistory.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No sessions recorded yet.</p>
                  ) : (
                    sessionHistory.map((h, i) => (
                      <div key={i} className="flex items-center justify-between rounded-md border bg-white/60 p-3">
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
            </div>
          )}
        </main>
      </div>

      {/* Right Sidebar */}
      {sidebarOpen && (
        <div className="w-80 bg-white border-l shadow-lg">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Access</h3>
            <nav className="space-y-2">
              {[
                { label: 'Recent Students', icon: Icons.Users },
                { label: 'Upcoming Meetings', icon: Icons.MessageSquare },
                { label: 'Reports', icon: Icons.BarChart3 },
                { label: 'Settings', icon: Icons.Settings },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className="flex items-center space-x-3 w-full p-3 text-left rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            {/* Critical Alerts Section in Sidebar */}
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-semibold mb-3">Critical Alerts</h4>
              <div className="space-y-2">
                {redZone.length === 0 ? (
                  <p className="text-sm text-green-600">No critical alerts</p>
                ) : (
                  redZone.slice(0, 3).map((s) => (
                    <div key={s.studentId} className="flex items-center justify-between p-2 bg-red-50 rounded">
                      <span className="text-sm font-medium">{s.name}</span>
                      <RiskBadge result={s.risk} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Risk Card Component
function RiskCard({ level, count, color, bgColor }: { level: string; count: number; color: string; bgColor: string }) {
  return (
    <Card className={`p-6 rounded-lg border ${bgColor} border-${color}-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{level} Risk</p>
          <p className="text-2xl font-bold text-gray-900">{count}</p>
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <div className={`w-6 h-6 rounded-full bg-${color}-500`} />
        </div>
      </div>
    </Card>
  );
}

// Alert Row Component (for alerts tab if you want to keep it)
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