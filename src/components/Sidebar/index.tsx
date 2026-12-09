"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { spaceGrotesk } from "@/app/fonts";
import { useAuth } from "@/contexts/authContext";

import {
  Bars3Icon,
  HomeIcon,
  PlusCircleIcon,
  ChartPieIcon,
  UserCircleIcon,
  ArrowRightEndOnRectangleIcon,
  ArrowLeftStartOnRectangleIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { text: "Home", href: "/", icon: <HomeIcon className="h-6 w-6" /> },
  { text: "Nova Candidatura", href: "/create", icon: <PlusCircleIcon className="h-6 w-6" /> },
  { text: "Dashboard", href: "/dashboard", icon: <ChartPieIcon className="h-6 w-6" /> },
];

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar = ({ open, setOpen }: Props) => {
  const { user, logout } = useAuth();

  const handleDrawerToggle = () => {
    setOpen((state) => !state);
  };

  return (
    <>
      <header className={`fixed top-0 z-30 h-16 w-full bg-neutral-900/40 backdrop-blur-xl border-b border-neutral-800/60 transition-[padding] duration-300 ease-in-out ${open ? "pl-64" : "pl-20"}`}>
        <div className="flex h-full items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <Image src="/logos/fibonacci-nautilus.svg" alt="Phi Logo" width={36} height={36} className="opacity-90" />
            <h1 className={`${spaceGrotesk.className} text-xl font-semibold tracking-tight text-neutral-100`}>
              Phi
            </h1>
          </div>
          <div></div>
        </div>
      </header>

      <aside className={`fixed left-0 top-0 z-40 h-screen flex flex-col bg-neutral-950 border-r border-neutral-800/60 text-neutral-400 transition-[width] duration-300 ease-in-out ${open ? "w-64" : "w-20"}`}>
        
        <div className="flex h-16 w-full items-center justify-center border-b border-neutral-800/60 flex-shrink-0">
          <button onClick={handleDrawerToggle} className="p-2.5 rounded-xl transition-colors hover:bg-neutral-800/50 flex justify-center items-center group cursor-pointer">
            <Bars3Icon className="h-6 w-6 text-neutral-400 group-hover:text-white transition-colors" />
          </button>
        </div>

        <nav className="mt-4 flex-grow">
          <ul className="flex flex-col gap-2 px-4 pt-2">
            {navigation.map(({ text, icon, href }) => (
              <li key={text} className="w-full">
                <Link href={href} className="flex gap-4 py-3 rounded-xl transition-colors hover:bg-neutral-800/40 hover:text-white pl-3 group">
                  <span className="flex relative items-center text-neutral-500 group-hover:text-neutral-200 transition-colors">
                    {icon}
                    <span className={`whitespace-nowrap text-sm font-medium transition-opacity duration-300 absolute left-10 ${open ? "opacity-100" : "pointer-events-none w-0 opacity-0"}`}>
                      {text}
                    </span>
                  </span>
                </Link>
              </li>
            ))}

            {user?.userId && (
              <li className="w-full">
                <Link href="/user" className="flex gap-4 py-3 rounded-xl transition-colors hover:bg-neutral-800/40 hover:text-white pl-3 group">
                  <span className="flex relative items-center text-neutral-500 group-hover:text-neutral-200 transition-colors">
                    <UserCircleIcon className="h-6 w-6" />
                    <span className={`whitespace-nowrap text-sm font-medium transition-opacity duration-300 absolute left-10 ${open ? "opacity-100" : "pointer-events-none w-0 opacity-0"}`}>
                      Seu Perfil
                    </span>
                  </span>
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="mt-auto border-t border-neutral-800/60 p-4 flex flex-col flex-shrink-0">
          {user?.userId ? (
            <button 
              onClick={logout} 
              className="flex w-full gap-4 py-3 rounded-xl transition-colors hover:bg-neutral-800/40 hover:text-white pl-3 group cursor-pointer text-left focus:outline-none"
            >
              <span className="flex relative items-center text-neutral-500 group-hover:text-rose-400 transition-colors">
                <ArrowLeftStartOnRectangleIcon className="h-6 w-6" />
                <span className={`whitespace-nowrap text-sm font-medium transition-opacity duration-300 absolute left-10 ${open ? "opacity-100" : "pointer-events-none w-0 opacity-0"}`}>
                  Sair da conta
                </span>
              </span>
            </button>
          ) : (
            <Link href="/signin" className="flex gap-4 py-3 rounded-xl transition-colors hover:bg-neutral-800/40 hover:text-white pl-3 group">
              <span className="flex relative items-center text-neutral-500 group-hover:text-neutral-200 transition-colors">
                <ArrowRightEndOnRectangleIcon className="h-6 w-6" />
                <span className={`whitespace-nowrap text-sm font-medium transition-opacity duration-300 absolute left-10 ${open ? "opacity-100" : "pointer-events-none w-0 opacity-0"}`}>
                  Entrar na conta
                </span>
              </span>
            </Link>
          )}
        </div>

      </aside>
    </>
  );
};

export default Sidebar;