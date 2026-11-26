import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, FileText, CheckCircle2 } from "lucide-react";

const assignments = [
  {
    id: 1,
    title: "Algorithm Analysis Report",
    course: "Data Structures & Algorithms",
    dueDate: "Mar 25, 2024",
    daysLeft: 2,
    type: "Report",
    status: "pending",
    priority: "high",
    points: 100,
  },
  {
    id: 2,
    title: "React Components Project",
    course: "Web Development Fundamentals",
    dueDate: "Mar 28, 2024",
    daysLeft: 5,
    type: "Project",
    status: "pending",
    priority: "medium",
    points: 150,
  },
  {
    id: 3,
    title: "Linear Regression Implementation",
    course: "Machine Learning Basics",
    dueDate: "Apr 2, 2024",
    daysLeft: 10,
    type: "Coding",
    status: "pending",
    priority: "low",
    points: 120,
  },
  {
    id: 4,
    title: "SQL Query Optimization",
    course: "Database Management Systems",
    dueDate: "Mar 20, 2024",
    daysLeft: -3,
    type: "Assignment",
    status: "submitted",
    priority: "high",
    points: 80,
    grade: 92,
  },
  {
    id: 5,
    title: "UI/UX Design Analysis",
    course: "Mobile App Development",
    dueDate: "Mar 18, 2024",
    daysLeft: -5,
    type: "Report",
    status: "graded",
    priority: "medium",
    points: 100,
    grade: 88,
  },
  {
    id: 6,
    title: "Cloud Architecture Diagram",
    course: "Cloud Computing Essentials",
    dueDate: "Mar 30, 2024",
    daysLeft: 7,
    type: "Design",
    status: "pending",
    priority: "medium",
    points: 90,
  },
];

export default function Assignments() {
  const pending = assignments.filter((a) => a.status === "pending");
  const submitted = assignments.filter((a) => a.status === "submitted");
  const graded = assignments.filter((a) => a.status === "graded");

  const AssignmentCard = ({ assignment }: { assignment: typeof assignments[0] }) => (
    <Card className="glass-card border-glass-border hover:scale-105 transition-all duration-200 hover:neon-glow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-lg">{assignment.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{assignment.course}</p>
          </div>
          <Badge
            variant="outline"
            className={
              assignment.priority === "high"
                ? "border-red-500/50 text-red-500"
                : assignment.priority === "medium"
                ? "border-yellow-500/50 text-yellow-500"
                : "border-green-500/50 text-green-500"
            }
          >
            {assignment.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{assignment.dueDate}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span
              className={
                assignment.daysLeft < 0
                  ? "text-red-500"
                  : assignment.daysLeft < 3
                  ? "text-yellow-500"
                  : ""
              }
            >
              {assignment.daysLeft < 0
                ? `${Math.abs(assignment.daysLeft)} days ago`
                : `${assignment.daysLeft} days left`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>{assignment.points} points</span>
          </div>
          {assignment.grade && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="font-semibold text-green-500">{assignment.grade}%</span>
            </div>
          )}
        </div>
        <Button
          className={`w-full ${
            assignment.status === "pending"
              ? "bg-primary hover:bg-primary/90 neon-glow"
              : assignment.status === "submitted"
              ? "bg-yellow-500 hover:bg-yellow-600"
              : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {assignment.status === "pending"
            ? "Start Assignment"
            : assignment.status === "submitted"
            ? "View Submission"
            : "View Grade"}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold mb-2">Assignments</h1>
        <p className="text-muted-foreground">Track and manage your assignments</p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="glass-card border-glass-border">
          <TabsTrigger value="all">All ({assignments.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="submitted">Submitted ({submitted.length})</TabsTrigger>
          <TabsTrigger value="graded">Graded ({graded.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assignments.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pending" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pending.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="submitted" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {submitted.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="graded" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {graded.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
