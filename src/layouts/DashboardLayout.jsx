
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close mobile sidebar when pressing Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Prevent background scrolling while mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Main Application Layout */}
      <div className="flex min-h-screen">

        {/* Desktop Sidebar */}
        <aside className="hidden w-[260px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
          <Sidebar />
        </aside>

        {/* Mobile Sidebar Backdrop */}
        <div
          className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
            sidebarOpen
              ? "visible opacity-100"
              : "invisible opacity-0"
          }`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        {/* Mobile Sidebar Drawer */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] transition-transform duration-300 ease-in-out lg:hidden ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
          aria-label="Mobile navigation"
          aria-hidden={!sidebarOpen}
        >
          <div className="relative h-full">
            <Sidebar />

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex min-h-screen min-w-0 flex-1 flex-col">

          {/* Top Navbar */}
          <div className="sticky top-0 z-30">
            <Navbar
              onMenuClick={() => setSidebarOpen(true)}
            />
          </div>

          {/* Page Content */}
          <div className="flex-1 px-4 py-5 sm:px-6 sm:py-7 xl:px-8">
            <div className="mx-auto w-full max-w-[1600px]">
              {children}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
