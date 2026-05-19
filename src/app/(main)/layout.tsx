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
    <div className="flex min-h-screen bg-neutral-950 text-white">
      
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      
      <main 
        className={`flex-grow transition-all duration-300 ease-in-out ${
          sidebarOpen 
            ? "ml-64 w-[calc(100%-16rem)]" 
            : "ml-20 w-[calc(100%-5rem)]"
        }`}
      >
        {children}
      </main>
      
    </div>
  );
}