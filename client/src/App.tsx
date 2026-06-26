import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEmails from "./pages/admin/AdminEmails";
import AdminFiles from "./pages/admin/AdminFiles";
import AdminLaunch from "./pages/admin/AdminLaunch";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLogs from "./pages/admin/AdminLogs";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminStatus from "./pages/admin/AdminStatus";
import AdminWaitlist from "./pages/admin/AdminWaitlist";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminAbout from "./pages/admin/AdminAbout";
import LandingPage from "./pages/LandingPage";
import { AdminProvider } from "./contexts/AdminContext";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={LandingPage} />

      {/* Admin routes */}
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/waitlist" component={AdminWaitlist} />
      <Route path="/admin/emails" component={AdminEmails} />
      <Route path="/admin/files" component={AdminFiles} />
      <Route path="/admin/launch" component={AdminLaunch} />
      <Route path="/admin/analytics" component={AdminAnalytics} />
      <Route path="/admin/logs" component={AdminLogs} />
      <Route path="/admin/status" component={AdminStatus} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/about" component={AdminAbout} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        {/* AdminProvider wraps everything so all admin pages share auth state */}
        <AdminProvider>
          <TooltipProvider>
            <Toaster richColors position="top-right" />
            <Router />
          </TooltipProvider>
        </AdminProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
