import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, TrendingUp, Award } from "lucide-react";

const courses = [
  { id: 1, title: "Data Structures & Algorithms", instructor: "Dr. Sarah Johnson", progress: 75, color: "bg-blue-500" },
  { id: 2, title: "Web Development Fundamentals", instructor: "Prof. Michael Chen", progress: 60, color: "bg-purple-500" },
  { id: 3, title: "Machine Learning Basics", instructor: "Dr. Emily Rodriguez", progress: 45, color: "bg-green-500" },
  { id: 4, title: "Database Management Systems", instructor: "Prof. David Kumar", progress: 90, color: "bg-orange-500" },
];

const assignments = [
  { id: 1, title: "Algorithm Analysis Report", course: "Data Structures", due: "2 days", priority: "high" },
  { id: 2, title: "React Components Project", course: "Web Development", due: "5 days", priority: "medium" },
  { id: 3, title: "Linear Regression Implementation", course: "Machine Learning", due: "1 week", priority: "low" },
];

const announcements = [
  { id: 1, title: "Midterm Schedule Released", date: "Today", type: "important" },
  { id: 2, title: "New Study Material Available", date: "Yesterday", type: "info" },
  { id: 3, title: "Guest Lecture on AI Ethics", date: "2 days ago", type: "event" },
];

const stats = [
  { label: "Courses Enrolled", value: "8", icon: BookOpen, color: "text-blue-500" },
  { label: "Study Hours", value: "124", icon: Clock, color: "text-purple-500" },
  { label: "Avg. Grade", value: "85%", icon: TrendingUp, color: "text-green-500" },
  { label: "Certificates", value: "3", icon: Award, color: "text-orange-500" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card border-glass-border hover:scale-105 transition-transform duration-200">
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-lg bg-primary/10 p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Courses Section */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-2xl font-bold">My Courses</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => (
              <Card key={course.id} className="glass-card border-glass-border hover:scale-105 transition-all duration-200 hover:neon-glow">
                <CardHeader>
                  <div className={`mb-2 h-2 w-full rounded-full ${course.color} opacity-50`} />
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{course.instructor}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span className="font-semibold">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>
                  <Button className="w-full bg-primary hover:bg-primary/90 neon-glow">
                    Continue Learning
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Sidebar - Announcements & Assignments */}
        <div className="space-y-6">
          {/* Upcoming Assignments */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle>Upcoming Assignments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="rounded-lg border border-glass-border p-3 hover:bg-primary/5 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{assignment.title}</p>
                      <p className="text-xs text-muted-foreground">{assignment.course}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        assignment.priority === "high"
                          ? "bg-red-500/20 text-red-500"
                          : assignment.priority === "medium"
                          ? "bg-yellow-500/20 text-yellow-500"
                          : "bg-green-500/20 text-green-500"
                      }`}
                    >
                      {assignment.due}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Announcements */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle>Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="rounded-lg border border-glass-border p-3 hover:bg-primary/5 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${
                        announcement.type === "important"
                          ? "bg-red-500"
                          : announcement.type === "event"
                          ? "bg-blue-500"
                          : "bg-green-500"
                      }`}
                    />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{announcement.title}</p>
                      <p className="text-xs text-muted-foreground">{announcement.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
