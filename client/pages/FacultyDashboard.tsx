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
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, LineChart, Line } from "recharts";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Users, TrendingUp, AlertTriangle, BookOpen, Calendar, Download, Filter, Search, UserCheck, BarChart3 } from "lucide-react";

interface StudentRow {
  name: string;
  studentId: string;
  attendance: number;
  scores: Record<string, number>;
  familyIncome?: number;
  feesPending?: boolean;
  lastMentored?: string;
}

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<StudentRow[]>([
    { name: "Aarav Sharma", studentId: "S101", attendance: 48, scores: { Maths: 35, Physics: 42, English: 58 }, feesPending: true, familyIncome: 180000, lastMentored: "2024-01-15" },
    { name: "Diya Patel", studentId: "S102", attendance: 72, scores: { Maths: 62, Physics: 55, English: 70 }, lastMentored: "2024-02-20" },
    { name: "Karan Singh", studentId: "S103", attendance: 59, scores: { Maths: 40, Physics: 38, English: 45 }, familyIncome: 250000, lastMentored: "2024-01-30" },
    { name: "Meera Reddy", studentId: "S104", attendance: 88, scores: { Maths: 80, Physics: 78, English: 82 }, lastMentored: "2024-02-10" },
    { name: "Rohit Kumar", studentId: "S105", attendance: 65, scores: { Maths: 45, Physics: 52, English: 48 }, lastMentored: "2024-02-18" },
    { name: "Priya Joshi", studentId: "S106", attendance: 92, scores: { Maths: 85, Physics: 88, English: 90 } },
    { name: "Amit Verma", studentId: "S107", attendance: 42, scores: { Maths: 32, Physics: 28, English: 35 }, feesPending: true },
  ]);

  const [riskFilter, setRiskFilter] = useState<"all" | "green" | "yellow" | "red">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("overview");
  const pageSize = 6;

  const enriched = useMemo(() => students.map((s) => ({
    ...s,
    risk: calculateRisk({ scores: s.scores, attendancePct: s.attendance, familyIncome: s.familyIncome, feesPending: s.feesPending }),
    avgScore: Object.values(s.scores).reduce((a, b) => a + b, 0) / Object.keys(s.scores).length,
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
  const yellowZone = useMemo(() => enriched.filter((s) => s.risk.zone === "yellow"), [enriched]);
  
  const counts = useMemo(() => ({
    total: students.length,
    green: enriched.filter((s) => s.risk.zone === "green").length,
    yellow: enriched.filter((s) => s.risk.zone === "yellow").length,
    red: enriched.filter((s) => s.risk.zone === "red").length,
    mentored: enriched.filter((s) => s.lastMentored).length,
  }), [enriched, students.length]);

  const zoneData = [
    { name: "Green", value: counts.green, color: COLORS[0] },
    { name: "Yellow", value: counts.yellow, color: COLORS[1] },
    { name: "Red", value: counts.red, color: COLORS[2] },
  ];

  const performanceTrend = [
    { month: "Jan", avgScore: 68, attendance: 75 },
    { month: "Feb", avgScore: 72, attendance: 78 },
    { month: "Mar", avgScore: 65, attendance: 72 },
    { month: "Apr", avgScore: 70, attendance: 76 },
  ];

  if (!user || user.role !== "faculty") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Faculty Dashboard</CardTitle>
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="flex">
        <Sidebar
          items={[
            { label: "Dashboard", to: "/faculty", icon: BarChart3 },
            { label: "Student Management", to: "/faculty#students", icon: Users },
            { label: "Risk Alerts", to: "/faculty#alerts", icon: AlertTriangle },
            { label: "Mentorship", to: "/faculty#mentorship", icon: UserCheck },
            { label: "Analytics", to: "/faculty#analytics", icon: TrendingUp },
          ]}
        />

        <main className="flex-1 p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Faculty Dashboard
              </h1>
              <p className="text-muted-foreground">Welcome back, Dr. {user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Bell className="h-3 w-3" />
                {redZone.length} Critical Alerts
              </Badge>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="students" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Students ({counts.total})
              </TabsTrigger>
              <TabsTrigger value="alerts" className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Alerts ({redZone.length})
              </TabsTrigger>
              <TabsTrigger value="mentorship" className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                Mentorship
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="relative overflow-hidden border-blue-200 bg-blue-50/50">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Total Students
                    </CardDescription>
                    <CardTitle className="text-3xl">{counts.total}</CardTitle>
                  </CardHeader>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-blue-200 rounded-bl-full opacity-20"></div>
                </Card>

                <Card className="relative overflow-hidden border-green-200 bg-green-50/50">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Green Zone
                    </CardDescription>
                    <CardTitle className="text-3xl text-green-600">{counts.green}</CardTitle>
                  </CardHeader>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-green-200 rounded-bl-full opacity-20"></div>
                </Card>

                <Card className="relative overflow-hidden border-amber-200 bg-amber-50/50">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Yellow Zone
                    </CardDescription>
                    <CardTitle className="text-3xl text-amber-500">{counts.yellow}</CardTitle>
                  </CardHeader>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-amber-200 rounded-bl-full opacity-20"></div>
                </Card>

                <Card className="relative overflow-hidden border-red-200 bg-red-50/50">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Red Zone
                    </CardDescription>
                    <CardTitle className="text-3xl text-red-600">{counts.red}</CardTitle>
                  </CardHeader>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-red-200 rounded-bl-full opacity-20"></div>
                </Card>
              </div>

              {/* Charts Row */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Risk Distribution
                    </CardTitle>
                    <CardDescription>Class risk profile overview</CardDescription>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip />
                        <Pie 
                          data={zoneData} 
                          dataKey="value" 
                          nameKey="name" 
                          cx="50%" 
                          cy="50%" 
                          outerRadius={80}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {zoneData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Performance Trend
                    </CardTitle>
                    <CardDescription>Class average over time</CardDescription>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={performanceTrend}>
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={2} />
                        <Line type="monotone" dataKey="attendance" stroke="#10b981" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Frequently used tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Button className="flex flex-col h-20 gap-2" variant="outline">
                      <Calendar className="h-6 w-6" />
                      <span>Schedule Mentoring</span>
                    </Button>
                    <Button className="flex flex-col h-20 gap-2" variant="outline">
                      <BookOpen className="h-6 w-6" />
                      <span>Update Marks</span>
                    </Button>
                    <Button className="flex flex-col h-20 gap-2" variant="outline">
                      <UserCheck className="h-6 w-6" />
                      <span>Attendance</span>
                    </Button>
                    <Button className="flex flex-col h-20 gap-2" variant="outline">
                      <Download className="h-6 w-6" />
                      <span>Export Data</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Students Tab */}
            <TabsContent value="students" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Management</CardTitle>
                  <CardDescription>Monitor and update student records</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-end gap-4">
                    <div className="w-48">
                      <label className="text-xs text-muted-foreground flex items-center gap-2 mb-2">
                        <Filter className="h-3 w-3" />
                        Filter by Risk
                      </label>
                      <Select value={riskFilter} onValueChange={(v) => { setPage(1); setRiskFilter(v as any); }}>
                        <SelectTrigger>
                          <SelectValue placeholder="All" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Students</SelectItem>
                          <SelectItem value="green">Green Zone</SelectItem>
                          <SelectItem value="yellow">Yellow Zone</SelectItem>
                          <SelectItem value="red">Red Zone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1 min-w-64">
                      <label className="text-xs text-muted-foreground flex items-center gap-2 mb-2">
                        <Search className="h-3 w-3" />
                        Search Students
                      </label>
                      <Input 
                        placeholder="Search by name or ID..." 
                        value={query} 
                        onChange={(e) => { setPage(1); setQuery(e.target.value); }} 
                        className="w-full"
                      />
                    </div>
                    <Button onClick={() => toast({ title: "All changes saved successfully" })}>
                      Save Changes
                    </Button>
                  </div>

                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Attendance</TableHead>
                          <TableHead>Subject Marks</TableHead>
                          <TableHead>Avg Score</TableHead>
                          <TableHead>Backlogs</TableHead>
                          <TableHead>Risk Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paged.map((s) => (
                          <TableRow key={s.studentId} className="hover:bg-muted/30">
                            <TableCell>
                              <div>
                                <div className="font-medium">{s.name}</div>
                                <div className="text-xs text-muted-foreground font-mono">{s.studentId}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Input 
                                type="number" 
                                min={0} 
                                max={100} 
                                value={s.attendance} 
                                onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, attendance: Number(e.target.value) } : p))} 
                                className="w-20" 
                              />
                              %
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {subjects.map((subj) => (
                                  <div key={subj} className="flex items-center gap-1">
                                    <span className="text-xs w-12 truncate">{subj}</span>
                                    <Input 
                                      type="number" 
                                      min={0} 
                                      max={100} 
                                      value={s.scores[subj] ?? 0} 
                                      onChange={(e) => setStudents((prev) => prev.map((p) => p.studentId === s.studentId ? { ...p, scores: { ...p.scores, [subj]: Number(e.target.value) } } : p))} 
                                      className="w-14 h-7 text-xs" 
                                    />
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{s.avgScore.toFixed(1)}%</TableCell>
                            <TableCell>
                              <Badge variant={s.risk.backlogCount > 0 ? "destructive" : "secondary"}>
                                {s.risk.backlogCount}
                              </Badge>
                            </TableCell>
                            <TableCell><RiskBadge result={s.risk} /></TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm">Update</Button>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">View</Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Student Details - {s.name}</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-3">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium">Attendance</label>
                                          <div className="text-lg font-semibold">{s.attendance}%</div>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium">Average Score</label>
                                          <div className="text-lg font-semibold">{s.avgScore.toFixed(1)}%</div>
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Subject Scores</label>
                                        <div className="space-y-1 mt-1">
                                          {Object.entries(s.scores).map(([subject, score]) => (
                                            <div key={subject} className="flex justify-between">
                                              <span>{subject}</span>
                                              <span className={score < 40 ? "text-red-600 font-medium" : ""}>{score}%</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Showing {paged.length} of {filtered.length} students
                    </span>
                    <div className="flex gap-2">
                      <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                        Previous
                      </Button>
                      <Button variant="outline" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                        Next
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Alerts Tab */}
            <TabsContent value="alerts" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="border-red-200">
                  <CardHeader className="bg-red-50/50 border-b">
                    <CardTitle className="flex items-center gap-2 text-red-700">
                      <AlertTriangle className="h-5 w-5" />
                      Critical Alerts - Red Zone
                    </CardTitle>
                    <CardDescription>Students requiring immediate attention</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {redZone.length === 0 ? (
                      <div className="p-6 text-center text-muted-foreground">
                        No students in Red Zone. Great work!
                      </div>
                    ) : (
                      <div className="divide-y">
                        {redZone.map((s) => (
                          <div key={s.studentId} className="p-4 hover:bg-red-50/30 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="font-medium">{s.name} · {s.studentId}</div>
                                <div className="text-sm text-muted-foreground">
                                  Reasons: {s.risk.reasons.join(", ") || "Multiple risk factors detected"}
                                </div>
                                <div className="flex gap-4 text-xs">
                                  <span>Attendance: {s.attendance}%</span>
                                  <span>Avg Score: {s.avgScore.toFixed(1)}%</span>
                                  <span>Backlogs: {s.risk.backlogCount}</span>
                                </div>
                              </div>
                              <Button variant="destructive" size="sm">
                                Take Action
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-amber-200">
                  <CardHeader className="bg-amber-50/50 border-b">
                    <CardTitle className="flex items-center gap-2 text-amber-700">
                      <AlertTriangle className="h-5 w-5" />
                      Warning Alerts - Yellow Zone
                    </CardTitle>
                    <CardDescription>Students needing monitoring</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {yellowZone.length === 0 ? (
                      <div className="p-6 text-center text-muted-foreground">
                        No students in Yellow Zone
                      </div>
                    ) : (
                      <div className="divide-y">
                        {yellowZone.map((s) => (
                          <div key={s.studentId} className="p-4 hover:bg-amber-50/30 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="font-medium">{s.name} · {s.studentId}</div>
                                <div className="text-sm text-muted-foreground">
                                  Monitor: {s.risk.reasons.join(", ")}
                                </div>
                              </div>
                              <Button variant="outline" size="sm">
                                Schedule Check-in
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Mentorship Tab */}
            <TabsContent value="mentorship" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserCheck className="h-5 w-5" />
                      Mentorship Session
                    </CardTitle>
                    <CardDescription>Record mentoring sessions and share with admin</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Select Student</label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a student" />
                          </SelectTrigger>
                          <SelectContent>
                            {students.map((s) => (
                              <SelectItem key={s.studentId} value={s.studentId}>
                                {s.name} · {s.studentId} · <RiskBadge result={s.risk} />
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Session Date</label>
                        <Input type="date" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Support Provided</label>
                      <Input placeholder="e.g., Study plan, Resources, Counseling..." />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Observations & Notes</label>
                      <Textarea placeholder="Detailed notes about the session..." rows={4} />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Next Steps & Recommendations</label>
                      <Textarea placeholder="Action items for follow-up..." rows={3} />
                    </div>
                    
                    <div className="flex justify-end gap-3">
                      <Button variant="outline">Save Draft</Button>
                      <Button onClick={() => toast({ title: "Mentorship session recorded successfully" })}>
                        Submit to Admin
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Mentoring Guidelines</CardTitle>
                    <CardDescription>Best practices for effective mentoring</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="bg-blue-100 p-2 rounded-full mt-0.5">
                          <UserCheck className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Build Rapport</h4>
                          <p className="text-sm text-muted-foreground">Start with personal check-ins before academic discussions</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="bg-green-100 p-2 rounded-full mt-0.5">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Set Clear Goals</h4>
                          <p className="text-sm text-muted-foreground">Define achievable targets for each session</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="bg-amber-100 p-2 rounded-full mt-0.5">
                          <Calendar className="h-4 w-4 text-amber-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Follow-up Schedule</h4>
                          <p className="text-sm text-muted-foreground">Plan regular check-ins for at-risk students</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="bg-purple-100 p-2 rounded-full mt-0.5">
                          <BookOpen className="h-4 w-4 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Resource Sharing</h4>
                          <p className="text-sm text-muted-foreground">Provide study materials and support resources</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-medium mb-2">Upcoming Sessions</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Aarav Sharma</span>
                          <span className="text-muted-foreground">Tomorrow</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Karan Singh</span>
                          <span className="text-muted-foreground">Mar 15</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
