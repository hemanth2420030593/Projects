import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ThumbsUp, User, Send, Plus } from "lucide-react";

const discussions = [
  {
    id: 1,
    title: "Best practices for implementing binary search trees?",
    author: "Sarah Mitchell",
    course: "Data Structures",
    replies: 12,
    likes: 24,
    time: "2 hours ago",
    tags: ["algorithms", "trees"],
  },
  {
    id: 2,
    title: "Help with React useEffect cleanup",
    author: "Michael Chen",
    course: "Web Development",
    replies: 8,
    likes: 15,
    time: "5 hours ago",
    tags: ["react", "hooks"],
  },
  {
    id: 3,
    title: "Understanding gradient descent optimization",
    author: "Emily Rodriguez",
    course: "Machine Learning",
    replies: 20,
    likes: 45,
    time: "1 day ago",
    tags: ["ml", "optimization"],
  },
  {
    id: 4,
    title: "Database normalization - Third Normal Form confusion",
    author: "David Kumar",
    course: "Database Systems",
    replies: 15,
    likes: 28,
    time: "1 day ago",
    tags: ["database", "normalization"],
  },
  {
    id: 5,
    title: "Flutter vs React Native for mobile apps",
    author: "Lisa Anderson",
    course: "Mobile Development",
    replies: 32,
    likes: 56,
    time: "2 days ago",
    tags: ["mobile", "frameworks"],
  },
];

export default function Discussion() {
  const [selectedDiscussion, setSelectedDiscussion] = useState<number | null>(null);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Discussion Forum</h1>
          <p className="text-muted-foreground">Connect with peers and instructors</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 neon-glow">
          <Plus className="h-4 w-4 mr-2" />
          New Discussion
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Discussions List */}
        <div className="lg:col-span-2 space-y-4">
          {discussions.map((discussion) => (
            <Card
              key={discussion.id}
              className="glass-card border-glass-border hover:scale-105 transition-all duration-200 cursor-pointer hover:neon-glow"
              onClick={() => setSelectedDiscussion(discussion.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <CardTitle className="text-lg hover:text-primary transition-colors">
                      {discussion.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{discussion.author}</span>
                      </div>
                      <span>•</span>
                      <span>{discussion.course}</span>
                      <span>•</span>
                      <span>{discussion.time}</span>
                    </div>
                    <div className="flex gap-2">
                      {discussion.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" />
                    <span>{discussion.replies} replies</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{discussion.likes} likes</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Active Discussions */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle className="text-lg">Most Active</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {discussions.slice(0, 3).map((discussion) => (
                <div
                  key={discussion.id}
                  className="rounded-lg border border-glass-border p-3 hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <p className="font-medium text-sm line-clamp-2">{discussion.title}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <MessageSquare className="h-3 w-3" />
                    <span>{discussion.replies}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Popular Tags */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle className="text-lg">Popular Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {["algorithms", "react", "ml", "database", "mobile", "python", "javascript", "cloud"].map((tag) => (
                  <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-primary/10">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Post */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle className="text-lg">Quick Post</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Discussion title..." />
              <Textarea placeholder="What's on your mind?" rows={3} />
              <Button className="w-full bg-primary hover:bg-primary/90 neon-glow">
                <Send className="h-4 w-4 mr-2" />
                Post
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
