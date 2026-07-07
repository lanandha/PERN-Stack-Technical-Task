"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAuthUser, clearAuthToken } from "@/lib/api";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setUser(getAuthUser());
  }, [pathname]);

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold tracking-tight text-blue-400 hover:text-blue-300">
              RealEstatePortal
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/" className="hover:text-blue-300 px-3 py-2 rounded-md text-sm font-medium">
              Home
            </Link>
            {user ? (
              <>
                <Link href="/properties/new" className="hover:text-blue-300 px-3 py-2 rounded-md text-sm font-medium">
                  Add Listing
                </Link>
                <Link href="/leads" className="hover:text-blue-300 px-3 py-2 rounded-md text-sm font-medium">
                  My Leads
                </Link>
                <span className="text-slate-400 text-sm">Hi, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hover:text-blue-300 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
