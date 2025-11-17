import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import PassengerDashboard from "./pages/passenger/Dashboard";
import DriverDashboard from "./pages/driver/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      
      {/* Passenger routes */}
      <Route path="/passenger" component={PassengerDashboard} />
      <Route path="/passenger/rides" component={PassengerDashboard} />
      <Route path="/passenger/history" component={PassengerDashboard} />
      <Route path="/passenger/profile" component={PassengerDashboard} />
      <Route path="/passenger/support" component={PassengerDashboard} />
      
      {/* Driver routes */}
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/driver/rides" component={DriverDashboard} />
      <Route path="/driver/history" component={DriverDashboard} />
      <Route path="/driver/profile" component={DriverDashboard} />
      <Route path="/driver/subscription" component={DriverDashboard} />
      <Route path="/driver/support" component={DriverDashboard} />
      
      {/* Admin routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/tickets" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminDashboard} />
      <Route path="/admin/reports" component={AdminDashboard} />
      
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
