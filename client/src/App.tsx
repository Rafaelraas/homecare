import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import SearchResults from "@/pages/client/search-results";
import ProfessionalProfile from "@/pages/client/professional-profile";
import BookingPage from "@/pages/client/booking";
import ProfessionalDashboard from "@/pages/professional/dashboard";
import ProfessionalProfileSetup from "@/pages/professional/profile-setup";
import AdminDashboard from "@/pages/admin/dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={HomePage} />
      <Route path="/search" component={SearchResults} />
      <Route path="/professional/:id" component={ProfessionalProfile} />
      <ProtectedRoute path="/booking/:professionalId" component={BookingPage} />
      <ProtectedRoute path="/dashboard" component={ProfessionalDashboard} />
      <ProtectedRoute path="/professional-dashboard" component={ProfessionalDashboard} />
      <ProtectedRoute path="/professional-setup" component={ProfessionalProfileSetup} />
      <ProtectedRoute path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
