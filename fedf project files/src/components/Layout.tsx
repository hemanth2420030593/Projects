import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { Bell, MessageSquare, User, Moon, Sun, Menu, X, LayoutDashboard, BookOpen, FileText, Award, Calendar, MessageCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: BookOpen, label: "Courses", path: "/courses" },
  { icon: FileText, label: "Assignments", path: "/assignments" },
  { icon: Award, label: "Grades", path: "/grades" },
  { icon: Calendar, label: "Attendance", path: "/attendance" },
  { icon: MessageCircle, label: "Discussion", path: "/discussion" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Layout() {
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const isMobile = useIsMobile();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className={`min-h-screen w-full ${darkMode ? "dark" : ""}`}>
      <div className="flex min-h-screen w-full bg-gradient-to-br from-background via-background to-primary/5">
        {/* Sidebar */}
        <aside
          className={`fixed left-0 top-0 z-40 h-full glass-card border-r border-glass-border transition-all duration-300 ${
            sidebarOpen ? "w-64" : "w-20"
          } ${isMobile && !sidebarOpen ? "-translate-x-full" : "translate-x-0"}`}
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center justify-between px-4 border-b border-glass-border">
              {sidebarOpen && (
                <span className="text-xl font-bold bg-gradient-to-r from-neon-cyan to-neon-blue bg-clip-text text-transparent">
                  EduLMS
                </span>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hover:bg-primary/10"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 p-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${
                      isActive
                        ? "bg-primary text-primary-foreground neon-glow"
                        : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
                    }`
                  }
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && <span className="font-medium">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div
          className={`flex-1 transition-all duration-300 ${
            sidebarOpen && !isMobile ? "ml-64" : "ml-0"
          }`}
        >
          {/* Top Bar */}
          <header className="sticky top-0 z-30 h-16 glass-card border-b border-glass-border backdrop-blur-xl">
            <div className="flex h-full items-center justify-between px-4 md:px-8">
              <div className="flex items-center gap-4">
                {(!sidebarOpen || isMobile) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="hover:bg-primary/10"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                )}
                <h1 className="text-xl font-semibold">Welcome back, Alex!</h1>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleDarkMode}
                  className="hover:bg-primary/10"
                >
                  {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>

                <Button variant="ghost" size="icon" className="relative hover:bg-primary/10">
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
                </Button>

                <Button variant="ghost" size="icon" className="relative hover:bg-primary/10">
                  <MessageSquare className="h-5 w-5" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
                </Button>

                <Button variant="ghost" size="icon" className="hover:bg-primary/10">
                  <div className="relative">
                    <User className="h-5 w-5" />
                  </div>
                </Button>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
