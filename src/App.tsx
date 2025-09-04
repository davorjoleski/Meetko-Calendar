
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import { checkEnvironmentSetup } from "./lib/env-checker";
import Index from "./pages/Index";
import Home from "./pages/Home";
import Employees from "./pages/Employees";
import EmployeeDetails from "./pages/EmployeeDetails";

import Meetings from "./pages/Meetings";
import Actions from "./pages/Actions";
import WeeklyReport from "./pages/WeeklyReport";
import SelectUser from "./pages/SelectUser";
import Login from "./pages/Login";
import Settings from "./pages/Settings";
import { SlackCallback } from "./pages/SlackCallback";
import { GoogleCalendarCallback } from "./pages/GoogleCalendarCallback";
import { GoogleAuthCallback } from "./pages/GoogleAuthCallback";
import Calendar from "./pages/Calendar";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

// Check environment setup on app initialization
if (import.meta.env.DEV) {
  checkEnvironmentSetup();
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/login" element={<ProtectedRoute requireAuth={false}><Login /></ProtectedRoute>} />
            <Route path="/employees" element={<ProtectedRoute><Employees /></ProtectedRoute>} />
            <Route path="/employees/:employeeId" element={<ProtectedRoute><EmployeeDetails /></ProtectedRoute>} />

            <Route path="/meetings" element={<ProtectedRoute><Meetings /></ProtectedRoute>} />
            <Route path="/meetings/my" element={<ProtectedRoute><Meetings /></ProtectedRoute>} />
            <Route path="/actions" element={<ProtectedRoute><Actions /></ProtectedRoute>} />
            <Route path="/actions/my" element={<ProtectedRoute><Actions /></ProtectedRoute>} />
            <Route path="/calendar" element={<ProtectedRoute><Calendar /></ProtectedRoute>} />
            <Route path="/weekly-report" element={<ProtectedRoute><WeeklyReport /></ProtectedRoute>} />
            <Route path="/select-user" element={<ProtectedRoute><SelectUser /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            
            <Route path="/auth/slack/callback" element={<SlackCallback />} />
            <Route path="/auth/google-calendar/callback" element={<GoogleCalendarCallback />} />
            <Route path="/auth/google/callback" element={<GoogleAuthCallback />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
