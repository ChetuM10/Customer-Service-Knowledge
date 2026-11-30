import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

const AGENT_NAV_ITEMS = [
  { path: "/agent/analytics", label: "Analytics", icon: "analytics" },
  { path: "/agent/customers", label: "Customers", icon: "person" },
  { path: "/agent/tickets", label: "Support Tickets", icon: "confirmation_number" },
  { path: "/agent/categories", label: "Categories", icon: "category" },
  { path: "/agent/articles", label: "Knowledge Articles", icon: "menu_book" },
  { path: "/agent/gaps", label: "Knowledge Gaps", icon: "lightbulb" },
  { path: "/agent/audit-logs", label: "Audit History", icon: "history" },
];

const CUSTOMER_NAV_ITEMS = [
  { path: "/customer/tickets", label: "My Tickets", icon: "confirmation_number" },
  { path: "/customer/help", label: "Help Center", icon: "menu_book" },
];

export default function Layout({ role = "agent" }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark",
  );
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = role === "customer" ? CUSTOMER_NAV_ITEMS : AGENT_NAV_ITEMS;
  const activeCustomer = (() => {
    if (role !== "customer") return null;
    try {
      const raw = localStorage.getItem("activeCustomer");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  // Sync theme to <html data-theme="..."> and save in localStorage
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const currentPage = navItems.find((item) =>
    location.pathname.startsWith(item.path),
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", width: "100%" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: collapsed ? "72px" : "250px",
          backgroundColor: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border-color)",
          padding: collapsed ? "20px 10px" : "20px 14px",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          overflow: "hidden",
          transition: "width 0.2s ease, padding 0.2s ease",
        }}
      >
        {/* Brand + Collapse Toggle */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            gap: "10px",
            padding: collapsed ? "0 0 18px" : "0 6px 18px 10px",
            borderBottom: "1px solid var(--border-color)",
          }}
        >
          {!collapsed && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                minWidth: 0,
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  color: "var(--accent)",
                  fontSize: "26px",
                  flexShrink: 0,
                }}
              >
                support_agent
              </span>
              <div style={{ whiteSpace: "nowrap" }}>
                <div style={{ fontSize: "15px", fontWeight: 700 }}>
                  Resolution Hub
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  {role === "customer"
                    ? activeCustomer
                      ? `${activeCustomer.fullName} (#${activeCustomer.customerId})`
                      : "Customer Portal"
                    : "Agent Workspace"}
                </div>
              </div>
            </div>
          )}

          <button
            className="btn"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            style={{ padding: "6px", flexShrink: 0 }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "18px" }}
            >
              {collapsed ? "chevron_right" : "chevron_left"}
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            marginTop: "18px",
          }}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: "10px",
                padding: collapsed ? "10px" : "10px 12px",
                borderRadius: "8px",
                textDecoration: "none",
                fontSize: "13.5px",
                fontWeight: isActive ? 600 : 500,
                whiteSpace: "nowrap",
                color: isActive ? "var(--accent)" : "var(--text-secondary)",
                backgroundColor: isActive
                  ? "var(--accent-soft)"
                  : "transparent",
                border: isActive
                  ? "1px solid rgba(234, 179, 8, 0.35)"
                  : "1px solid transparent",
                transition: "all 0.15s ease",
              })}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "19px", flexShrink: 0 }}
              >
                {item.icon}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Right Column: Top Header + Main Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Top Header */}
        <header
          style={{
            height: "60px",
            borderBottom: "1px solid var(--border-color)",
            backgroundColor: "var(--bg-sidebar)",
            padding: "0 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h1 style={{ fontSize: "16px", fontWeight: 600 }}>
            {currentPage ? currentPage.label : "Dashboard"}
          </h1>

          {/* Portal Switch + Light/Dark Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              className="btn"
              onClick={() => navigate("/")}
              title="Switch between Customer & Agent portals"
            >
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                swap_horiz
              </span>
              <span>Switch Portal</span>
            </button>

            <button
              className="btn"
              onClick={toggleTheme}
              title="Toggle Light/Dark Mode"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "18px", color: "var(--accent)" }}
              >
                {theme === "dark" ? "light_mode" : "dark_mode"}
              </span>
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </header>

        {/* Active Page Renders Here */}
        <main style={{ flex: 1, padding: "28px", overflowY: "auto" }}>
          <Outlet />
        </main>

        <footer
          style={{
            borderTop: "1px solid var(--border-color)",
            backgroundColor: "var(--bg-sidebar)",
            padding: "12px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "12px",
            color: "var(--text-muted)",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span>
            © {new Date().getFullYear()} Resolution Hub — Customer Service
            Knowledge Platform
          </span>
          <span>Workspace for your Operations</span>
        </footer>
      </div>
    </div>
  );
}
