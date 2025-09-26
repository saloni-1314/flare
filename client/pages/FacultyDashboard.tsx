// client/pages/FacultyDashboard.tsx
import { useState } from 'react';
import {
  BarChart3,
  Users,
  MessageSquare,
  Settings,
  Bell,
  Search,
  Edit3,
  Save,
  X
} from 'lucide-react';

// Types
interface Student {
  id: string;
  name: string;
  riskLevel: 'low' | 'medium' | 'high';
  attendance: number;
  performance: number;
  lastActivity: string;
}

interface RiskStats {
  low: number;
  medium: number;
  high: number;
}

const FacultyDashboard = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'mentorship'>('overview');
  const [isEditMode, setIsEditMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Mock data - replace with your actual data
  const riskStats: RiskStats = { low: 45, medium: 30, high: 25 };
  const students: Student[] = [
    { id: '1', name: 'John Doe', riskLevel: 'low', attendance: 95, performance: 88, lastActivity: '2024-01-15' },
    { id: '2', name: 'Jane Smith', riskLevel: 'high', attendance: 65, performance: 45, lastActivity: '2024-01-14' },
  ];

  const RiskCard = ({ level, count, color, bgColor }: { level: string; count: number; color: string; bgColor: string }) => (
    <div className={`p-6 rounded-lg border ${bgColor} border-${color}-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{level} Risk</p>
          <p className="text-2xl font-bold text-gray-900">{count}%</p>
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <div className={`w-6 h-6 rounded-full bg-${color}-500`} />
        </div>
      </div>
    </div>
  );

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
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <Bell className="w-6 h-6 text-gray-600" />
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
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'students', label: 'Student Management', icon: Users },
                { id: 'mentorship', label: 'Mentorship Tools', icon: MessageSquare },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${activeTab === id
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
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Risk Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <RiskCard level="Low" count={riskStats.low} color="green" bgColor="bg-green-50" />
                <RiskCard level="Medium" count={riskStats.medium} color="yellow" bgColor="bg-yellow-50" />
                <RiskCard level="High" count={riskStats.high} color="red" bgColor="bg-red-50" />
              </div>

              {/* Combined Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Risk Distribution Chart */}
                <div className="bg-white p-6 rounded-lg border shadow-sm">
                  <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Pie Chart Component</p>
                  </div>
                </div>

                {/* Performance Trend Chart */}
                <div className="bg-white p-6 rounded-lg border shadow-sm">
                  <h3 className="text-lg font-semibold mb-4">Performance Trend</h3>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Line Chart Component</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Generate Report', icon: BarChart3, color: 'blue' },
                  { label: 'Add Student', icon: Users, color: 'green' },
                  { label: 'Schedule Meeting', icon: MessageSquare, color: 'purple' },
                  { label: 'Settings', icon: Settings, color: 'gray' },
                ].map(({ label, icon: Icon, color }) => (
                  <button
                    key={label}
                    className={`p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col items-center space-y-2 text-gray-700 hover:text-${color}-600`}
                  >
                    <Icon className={`w-8 h-8 text-${color}-500`} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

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
                    <button
                      onClick={() => setIsEditMode(true)}
                      className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit All Students</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setIsEditMode(false)}
                        className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                      <button
                        onClick={() => setIsEditMode(false)}
                        className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Student Table */}
              <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Risk Level
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attendance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Performance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${student.riskLevel === 'low'
                              ? 'bg-green-100 text-green-800'
                              : student.riskLevel === 'medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                            {student.riskLevel.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {isEditMode ? (
                            <input
                              type="number"
                              defaultValue={student.attendance}
                              className="w-20 border rounded px-2 py-1"
                            />
                          ) : (
                            `${student.attendance}%`
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {isEditMode ? (
                            <input
                              type="number"
                              defaultValue={student.performance}
                              className="w-20 border rounded px-2 py-1"
                            />
                          ) : (
                            `${student.performance}%`
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'mentorship' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white p-6 rounded-lg border shadow-sm">
                <h2 className="text-xl font-bold mb-6">Mentorship Session</h2>

                <form className="space-y-6">
                  {/* Student Selection & Date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Student
                      </label>
                      <select className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>Select a student...</option>
                        {students.map((student) => (
                          <option key={student.id} value={student.id}>
                            {student.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Session Date
                      </label>
                      <input
                        type="date"
                        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Support Provided */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Support Provided
                    </label>
                    <textarea
                      rows={3}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the support provided..."
                    />
                  </div>

                  {/* Observations & Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Observations & Notes
                    </label>
                    <textarea
                      rows={4}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Record your observations and notes..."
                    />
                  </div>

                  {/* Next Steps & Recommendations */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Next Steps & Recommendations
                    </label>
                    <textarea
                      rows={3}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Outline next steps and recommendations..."
                    />
                  </div>

                  {/* Submit Buttons */}
                  <div className="flex justify-center space-x-4 pt-4">
                    <button
                      type="submit"
                      className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Save Session
                    </button>
                    <button
                      type="button"
                      className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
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
                { label: 'Recent Students', icon: Users },
                { label: 'Upcoming Meetings', icon: MessageSquare },
                { label: 'Reports', icon: BarChart3 },
                { label: 'Settings', icon: Settings },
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
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDashboard;