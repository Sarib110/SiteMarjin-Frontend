import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/layout/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { ConfirmWorkspacePage } from "./pages/ConfirmWorkspacePage";
import { DashboardPage } from "./pages/DashboardPage";
import { CostCodesPage } from "./pages/CostCodesPage";
import { VendorsPage } from "./pages/VendorsPage";
import { EmployeesPage } from "./pages/EmployeesPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectDetailPage } from "./pages/project/ProjectDetailPage";
import { SettingsPage } from "./pages/SettingsPage";
import { PlanPage } from "./pages/PlanPage";
import { OperatorPage } from "./pages/OperatorPage";
import { PricingPage } from "./pages/public/PricingPage";
import { PayPage } from "./pages/public/PayPage";
import { PrivacyPage, RefundPolicyPage, TermsPage } from "./pages/public/legal";
import { SUBSCRIPTION_QUERY_KEY } from "./hooks/useSubscription";

// Any change can move the plan's meters or find the workspace read-only, so the plan is re-read after each one.
const queryClient: QueryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
    },
  }),
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="sitemargin-theme">
        <BrowserRouter>
          <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/confirm-workspace" element={<ConfirmWorkspacePage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/refunds" element={<RefundPolicyPage />} />
            <Route path="/pay" element={<PayPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/cost-codes" element={<CostCodesPage />} />
              <Route path="/vendors" element={<VendorsPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/plan" element={<PlanPage />} />
              <Route path="/operator" element={<OperatorPage />} />
            </Route>
          </Routes>
        </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
      {/* SVG Filters needed for fancy gooey UI effects globally */}
      <svg className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo" />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>
    </QueryClientProvider>
  );
}

export default App;
