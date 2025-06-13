
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import Index from "./pages/Index";
import Employees from "./pages/Employees";
import Meetings from "./pages/Meetings";
import SelectUser from "./pages/SelectUser";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Add this at the top of your App.js
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const [url, options] = args;
  
  if (url.includes('supabase.co') || url.includes('/rest/v1/')) {
    console.log('🔍 Supabase API Call:', url);
    console.log('📡 Method:', options?.method || 'GET');
    
    // Parse PostgREST query parameters
    const urlObj = new URL(url);
    console.log('🗃️ Table:', urlObj.pathname.split('/').pop());
    console.log('🗃️ Query params:', Object.fromEntries(urlObj.searchParams));
  }
  
  return originalFetch(...args);
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/select-user" element={<SelectUser />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
