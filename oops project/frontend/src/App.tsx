import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { authService } from "@/services/authService";
import Login from "./pages/Login";
import HRDashboard from "./pages/HRDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const isAuthenticated = authService.isAuthenticated();
  const isHR = authService.isHR();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route 
              path="/" 
              element={
                isAuthenticated 
                  ? <Navigate to={isHR ? "/hr-dashboard" : "/login"} replace />
                  : <Navigate to="/login" replace />
              } 
            />
            
            <Route path="/login" element={<Login />} />
            <Route 
              path="/hr-dashboard" 
              element={
                <ProtectedRoute requireHR>
                  <HRDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
