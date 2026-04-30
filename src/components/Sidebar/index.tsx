"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link"; 
import { useAuth } from "@/contexts/authContext";

import {
  Bars3Icon,
  HomeIcon,
  PlusCircleIcon,
  ChartPieIcon,
  UserCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { text: "Home", href: "/", icon: <HomeIcon className="h-7 w-7" /> },
  { text: "Nova Candidatura", href: "/create", icon: <PlusCircleIcon className="h-7 w-7" /> },
  { text: "Dashboard", href: "/dashboard", icon: <ChartPieIcon className="h-7 w-7" /> },
];

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar = ({ open, setOpen }: Props) => {
  const { user } = useAuth();

  const handleDrawerToggle = () => {
    setOpen((state) => !state);
  };

  return (
    <>
      <header className={`fixed top-0 z-30 h-16 w-full bg-neutral-900/50 backdrop-blur-lg border-b border-neutral-800 transition-all duration-300 ${open ? "pl-64" : "pl-20"}`}>
        <div className="flex h-full items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Image src="/logo_white.png" alt="Logo" width={25} height={25} />
            <h1 className="text-md flex-grow font-medium text-white">
              resume AI
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            {user?.userId ? (
              <Link href="/user">
                <UserCircleIcon className="h-8 w-8 text-neutral-300" />
              </Link>
            ) : (
              <>
                <Link href="/signin" className="px-3 py-1.5 text-sm font-medium text-neutral-200 transition-colors hover:text-white">
                  Log in
                </Link>
                <Link href="/signup" className="rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-sky-600">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <aside className={`left-0 top-0 fixed flex-shrink-0 z-40 h-screen bg-neutral-900 text-neutral-300 transition-all duration-300 ${open ? "w-64" : "w-20"}`}>
        <div className="flex h-16 w-full items-center justify-center border-b border-neutral-800">
          <button onClick={handleDrawerToggle} className="p-2 rounded-lg transition-colors hover:bg-neutral-800 flex justify-center items-center">
            <Bars3Icon className="h-6 w-6 text-white" />
          </button>
        </div>

        <nav className="mt-4">
          <ul className="flex flex-col gap-1 pt-2">
            {navigation.map(({ text, icon, href }) => (
              <li key={text} className="w-full">
                <Link href={href} className={`flex gap-4 py-3 rounded-lg transition-colors hover:bg-neutral-800 hover:text-white pl-6`}>
                  <span className="flex relative">
                    {icon}
                    <span className={`whitespace-nowrap transition-opacity absolute left-9 bottom-0 ${open ? "opacity-100" : "w-0 opacity-0"}`}>
                      {text}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;