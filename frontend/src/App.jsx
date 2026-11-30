import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import PortalSelectPage from "./pages/PortalSelectPage";
import CustomerTicketsPage from "./pages/CustomerTicketsPage";
import CustomerHelpPage from "./pages/CustomerHelpPage";
import CustomersPage from "./pages/CustomersPage";
import TicketsPage from "./pages/TicketsPage";
import CategoriesPage from "./pages/CategoriesPage";
import ArticlesPage from "./pages/ArticlesPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import KnowledgeGapsPage from "./pages/KnowledgeGapsPage";
import AuditLogsPage from "./pages/AuditLogsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Portal Entry */}
        <Route path="/" element={<PortalSelectPage />} />

        {/* Customer Portal */}
        <Route path="/customer" element={<Layout role="customer" />}>
          <Route index element={<Navigate to="/customer/tickets" replace />} />
          <Route path="tickets" element={<CustomerTicketsPage />} />
          <Route path="help" element={<CustomerHelpPage />} />
        </Route>

        {/* Agent Workspace */}
        <Route path="/agent" element={<Layout role="agent" />}>
          <Route index element={<Navigate to="/agent/analytics" replace />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="articles" element={<ArticlesPage />} />
          <Route path="gaps" element={<KnowledgeGapsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
