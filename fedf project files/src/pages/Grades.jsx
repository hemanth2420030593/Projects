import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

const courseGrades = [
  { course: "Data Structures", grade: 85, maxGrade: 100, credits: 4, color: "bg-blue-500" },
  { course: "Web Development", grade: 78, maxGrade: 100, credits: 3, color: "bg-purple-500" },
  { course: "Machine Learning", grade: 92, maxGrade: 100, credits: 4, color: "bg-green-500" },
  { course: "Database Systems", grade: 88, maxGrade: 100, credits: 3, color: "bg-orange-500" },
  { course: "Mobile Dev", grade: 75, maxGrade: 100, credits: 3, color: "bg-pink-500" },
  { course: "Cloud Computing", grade: 82, maxGrade: 100, credits: 3, color: "bg-cyan-500" },
];

const performanceData = [
  { subject: "Algorithms", score: 85 },
  { subject: "Frontend", score: 78 },
  { subject: "Backend", score: 88 },
  { subject: "AI/ML", score: 92 },
  { subject: "Design", score: 75 },
  { subject: "Cloud", score: 82 },
];

const semesterData = [
  { semester: "Sem 1", gpa: 3.2 },
  { semester: "Sem 2", gpa: 3.5 },
  { semester: "Sem 3", gpa: 3.7 },
  { semester: "Sem 4", gpa: 3.6 },
  { semester: "Current", gpa: 3.8 },
];

export default function Grades() {
  const totalCredits = courseGrades.reduce((sum, course) => sum + course.credits, 0);
  const weightedGrade = courseGrades.reduce((sum, course) => sum + course.grade * course.credits, 0) / totalCredits;
  const gpa = (weightedGrade / 100) * 4;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold mb-2">Academic Performance</h1>
        <p className="text-muted-foreground">Track your grades and performance analytics</p>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Current GPA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary neon-text">{gpa.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Out of 4.0</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary neon-text">{weightedGrade.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Weighted by credits</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary neon-text">{totalCredits}</div>
            <p className="text-xs text-muted-foreground mt-1">This semester</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle>GPA Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={semesterData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="semester" />
                <YAxis domain={[0, 4]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="gpa" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle>Performance Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={performanceData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Performance"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.5}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Course Grades */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle>Course Grades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {courseGrades.map((course) => (
              <div key={course.course} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${course.color}`} />
                    <span className="font-medium">{course.course}</span>
                    <span className="text-sm text-muted-foreground">({course.credits} credits)</span>
                  </div>
                  <span className="text-lg font-bold text-primary">
                    {course.grade}/{course.maxGrade}
                  </span>
                </div>
                <Progress value={course.grade} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
