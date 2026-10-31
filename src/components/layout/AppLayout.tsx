import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppGuideAssistant } from "../assistant/AppGuideAssistant";
import { Sidebar } from "./Sidebar";

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="client-portal-layout flex h-screen bg-page">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="custom-scrollbar flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      <AppGuideAssistant />
    </div>
  );
}
