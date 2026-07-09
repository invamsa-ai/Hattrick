/**
 * App.tsx - Hattrick Investment Platform
 * Design: "Digital Gold in the Dark" - Binance-inspired dark finance aesthetic
 * Routes: Auth pages + User SPA + Admin Dashboard
 */
import "@/lib/i18n";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

// Lazy imports for pages
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import UserLayout from "@/components/layout/UserLayout";
import AdminLayout from "@/components/layout/AdminLayout";
import DashboardPage from "@/pages/user/DashboardPage";
import TasksPage from "@/pages/user/TasksPage";
import FinancePage from "@/pages/user/FinancePage";
import AffiliatePage from "@/pages/user/AffiliatePage";
import ProfilePage from "@/pages/user/ProfilePage";
import AdminOverviewPage from "@/pages/admin/AdminOverviewPage";
import AdminWithdrawalsPage from "@/pages/admin/AdminWithdrawalsPage";
import AdminPackagesPage from "@/pages/admin/AdminPackagesPage";
import AdminTasksPage from "@/pages/admin/AdminTasksPage";
import AdminNotificationsPage from "@/pages/admin/AdminNotificationsPage";
// في أعلى ملف App.tsx، أضف هذا
console.log('Testing CSS - background should be dark');

function DirectionManager() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const dir = i18n.language === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return null;
}


function AppRoutes() {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Hattrick...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/register" component={RegisterPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  if (isAdmin) {
    return (
      <AdminLayout>
        <Switch>
          <Route path="/" component={AdminOverviewPage} />
          <Route path="/admin" component={AdminOverviewPage} />
          <Route path="/admin/withdrawals" component={AdminWithdrawalsPage} />
          <Route path="/admin/packages" component={AdminPackagesPage} />
          <Route path="/admin/tasks" component={AdminTasksPage} />
          <Route path="/admin/notifications" component={AdminNotificationsPage} />
          <Route component={NotFound} />
        </Switch>
      </AdminLayout>
    );
  }

  return (
    <UserLayout>
      <Switch>
        <Route path="/" component={DashboardPage} />
        <Route path="/tasks" component={TasksPage} />
        <Route path="/finance" component={FinancePage} />
        <Route path="/affiliate" component={AffiliatePage} />
        <Route path="/profile" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    </UserLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <DirectionManager />
            <Toaster richColors position="top-center" />
            
            <AppRoutes />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
