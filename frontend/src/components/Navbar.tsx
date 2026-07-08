"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAuthUser, clearAuthToken } from "@/lib/api";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setUser(getAuthUser());
    
    // Check local storage or system preference for dark mode
    const storedTheme = localStorage.getItem("theme");
    const isDark = storedTheme === "dark" || (!storedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [pathname]);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="clickable text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
              RealEstatePortal
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link 
              href="/" 
              className={`clickable px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === "/" 
                  ? "text-blue-600 dark:text-blue-400 font-semibold" 
                  : "text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
              }`}
            >
              Home
            </Link>
            
            {user ? (
              <>
                <Link 
                  href="/properties/new" 
                  className={`clickable px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === "/properties/new"
                      ? "text-blue-600 dark:text-blue-400 font-semibold"
                      : "text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                  }`}
                >
                  Add Listing
                </Link>
                <Link 
                  href="/leads" 
                  className={`clickable px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === "/leads"
                      ? "text-blue-600 dark:text-blue-400 font-semibold"
                      : "text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                  }`}
                >
                  My Leads
                </Link>
                <span className="text-slate-500 dark:text-slate-400 text-sm border-l border-slate-200 dark:border-slate-800 pl-4 hidden sm:inline">
                  Hi, <span className="font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="clickable bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-md text-sm font-medium transition shadow-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="clickable text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="clickable bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium transition shadow-sm"
                >
                  Register
                </Link>
              </>
            )}


          </div>
        </div>
      </div>
    </header>
  );
}
