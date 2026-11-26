import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Clock, Users, Play } from "lucide-react";

const courses = [
  {
    id: 1,
    title: "Data Structures & Algorithms",
    instructor: "Dr. Sarah Johnson",
    progress: 75,
    duration: "12 weeks",
    students: 145,
    image: "bg-gradient-to-br from-blue-500 to-blue-600",
    modules: 8,
    completedModules: 6,
  },
  {
    id: 2,
    title: "Web Development Fundamentals",
    instructor: "Prof. Michael Chen",
    progress: 60,
    duration: "10 weeks",
    students: 203,
    image: "bg-gradient-to-br from-purple-500 to-purple-600",
    modules: 10,
    completedModules: 6,
  },
  {
    id: 3,
    title: "Machine Learning Basics",
    instructor: "Dr. Emily Rodriguez",
    progress: 45,
    duration: "14 weeks",
    students: 98,
    image: "bg-gradient-to-br from-green-500 to-green-600",
    modules: 12,
    completedModules: 5,
  },
  {
    id: 4,
    title: "Database Management Systems",
    instructor: "Prof. David Kumar",
    progress: 90,
    duration: "8 weeks",
    students: 167,
    image: "bg-gradient-to-br from-orange-500 to-orange-600",
    modules: 6,
    completedModules: 5,
  },
  {
    id: 5,
    title: "Mobile App Development",
    instructor: "Prof. Lisa Anderson",
    progress: 30,
    duration: "12 weeks",
    students: 134,
    image: "bg-gradient-to-br from-pink-500 to-pink-600",
    modules: 10,
    completedModules: 3,
  },
  {
    id: 6,
    title: "Cloud Computing Essentials",
    instructor: "Dr. James Wilson",
    progress: 55,
    duration: "10 weeks",
    students: 189,
    image: "bg-gradient-to-br from-cyan-500 to-cyan-600",
    modules: 8,
    completedModules: 4,
  },
];

export default function Courses() {
  const inProgress = courses.filter((c) => c.progress > 0 && c.progress < 100);
  const completed = courses.filter((c) => c.progress === 100);
  const notStarted = courses.filter((c) => c.progress === 0);

  const CourseCard = ({ course }: { course: typeof courses[0] }) => (
    <Card className="glass-card border-glass-border hover:scale-105 transition-all duration-200 hover:neon-glow overflow-hidden">
      <div className={`h-32 ${course.image} flex items-center justify-center`}>
        <Play className="h-12 w-12 text-white opacity-80" />
      </div>
      <CardHeader>
        <CardTitle className="text-lg">{course.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{course.instructor}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{course.students}</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-4 w-4" />
            <span>{course.modules} modules</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span className="font-semibold">{course.progress}%</span>
          </div>
          <Progress value={course.progress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {course.completedModules} of {course.modules} modules completed
          </p>
        </div>
        <Button className="w-full bg-primary hover:bg-primary/90 neon-glow">
          {course.progress === 0 ? "Start Course" : "Continue Learning"}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Courses</h1>
        <p className="text-muted-foreground">Manage and track your learning journey</p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="glass-card border-glass-border">
          <TabsTrigger value="all">All Courses ({courses.length})</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({inProgress.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {inProgress.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {completed.length === 0 ? (
            <Card className="glass-card border-glass-border p-12 text-center">
              <p className="text-muted-foreground">No completed courses yet. Keep learning!</p>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {completed.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
