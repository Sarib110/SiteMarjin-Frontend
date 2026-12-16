import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppGuideAssistant } from "../assistant/AppGuideAssistant";
import { AccessBanner } from "../subscription/AccessBanner";
import { Sidebar } from "./Sidebar";

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="client-portal-layout flex h-screen bg-page text-body">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AccessBanner />
        <main className="custom-scrollbar flex-1 overflow-y-auto px-6 py-7 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
      <AppGuideAssistant />
    </div>
  );
}
