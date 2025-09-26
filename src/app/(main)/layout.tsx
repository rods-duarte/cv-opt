"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <main className={`duration-300 flex-grow mr-2 pb-30 ${sidebarOpen ? "ml-64 w-[calc(100%-16rem)]" : "ml-20 w-[calc(100%-5rem)]"}`}>
        {children}
      </main>
    </div>
  );
}