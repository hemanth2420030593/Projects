import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Clock } from "lucide-react";

const attendanceData = [
  { course: "Data Structures & Algorithms", attended: 32, total: 40, percentage: 80, color: "bg-blue-500" },
  { course: "Web Development Fundamentals", attended: 28, total: 35, percentage: 80, color: "bg-purple-500" },
  { course: "Machine Learning Basics", attended: 24, total: 30, percentage: 80, color: "bg-green-500" },
  { course: "Database Management Systems", attended: 34, total: 38, percentage: 89, color: "bg-orange-500" },
  { course: "Mobile App Development", attended: 20, total: 28, percentage: 71, color: "bg-pink-500" },
  { course: "Cloud Computing Essentials", attended: 26, total: 32, percentage: 81, color: "bg-cyan-500" },
];

const recentClasses = [
  { id: 1, course: "Data Structures", date: "Mar 23, 2024", time: "10:00 AM", status: "present" },
  { id: 2, course: "Web Development", date: "Mar 23, 2024", time: "2:00 PM", status: "present" },
  { id: 3, course: "Machine Learning", date: "Mar 22, 2024", time: "11:00 AM", status: "absent" },
  { id: 4, course: "Database Systems", date: "Mar 22, 2024", time: "3:00 PM", status: "present" },
  { id: 5, course: "Mobile Dev", date: "Mar 21, 2024", time: "9:00 AM", status: "present" },
  { id: 6, course: "Cloud Computing", date: "Mar 21, 2024", time: "1:00 PM", status: "late" },
];

export default function Attendance() {
  const totalAttended = attendanceData.reduce((sum, course) => sum + course.attended, 0);
  const totalClasses = attendanceData.reduce((sum, course) => sum + course.total, 0);
  const overallPercentage = (totalAttended / totalClasses) * 100;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold mb-2">Attendance</h1>
        <p className="text-muted-foreground">Track your class attendance and statistics</p>
      </div>

      {/* Overview Card */}
      <Card className="glass-card border-glass-border">
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Overall Attendance</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary neon-text">
                  {overallPercentage.toFixed(1)}%
                </span>
              </div>
              <Progress value={overallPercentage} className="h-2 mt-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Classes Attended</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{totalAttended}</span>
                <span className="text-muted-foreground">/ {totalClasses}</span>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Status</p>
              <div className="flex items-center gap-2 mt-2">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
                    overallPercentage >= 75
                      ? "bg-green-500/20 text-green-500"
                      : overallPercentage >= 60
                      ? "bg-yellow-500/20 text-yellow-500"
                      : "bg-red-500/20 text-red-500"
                  }`}
                >
                  {overallPercentage >= 75 ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="font-semibold">Good Standing</span>
                    </>
                  ) : overallPercentage >= 60 ? (
                    <>
                      <Clock className="h-5 w-5" />
                      <span className="font-semibold">Warning</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5" />
                      <span className="font-semibold">At Risk</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course-wise Attendance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle>Course-wise Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {attendanceData.map((course) => (
                <div key={course.course} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-3 w-3 rounded-full ${course.color}`} />
                      <span className="font-medium text-sm">{course.course}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {course.attended}/{course.total}
                      </span>
                      <span className="font-bold text-primary">{course.percentage}%</span>
                    </div>
                  </div>
                  <Progress value={course.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Classes */}
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle>Recent Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentClasses.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between rounded-lg border border-glass-border p-3 hover:bg-primary/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-full p-2 ${
                        record.status === "present"
                          ? "bg-green-500/20"
                          : record.status === "absent"
                          ? "bg-red-500/20"
                          : "bg-yellow-500/20"
                      }`}
                    >
                      {record.status === "present" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : record.status === "absent" ? (
                        <XCircle className="h-4 w-4 text-red-500" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{record.course}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarIcon className="h-3 w-3" />
                        <span>{record.date}</span>
                        <span>•</span>
                        <span>{record.time}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase ${
                      record.status === "present"
                        ? "text-green-500"
                        : record.status === "absent"
                        ? "text-red-500"
                        : "text-yellow-500"
                    }`}
                  >
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
