"use client";

import { useEffect, useState } from "react";
import { api, getAuthUser } from "@/lib/api";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LeadsDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!getAuthUser()) {
      router.push("/login");
      return;
    }
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const data = await api.getMyLeads();
      setLeads(data || []);
    } catch (err: any) {
      console.error("Error fetching leads:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8">
            My Leads / Inquiries
          </h1>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
              <span>Loading your leads...</span>
            </div>
          ) : leads.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-400">
              No leads received on your properties yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                          Property Listing
                        </span>
                        <Link
                          href={`/properties/${lead.property_id}`}
                          className="clickable text-lg font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {lead.property_title}
                        </Link>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                        <div>
                          <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Client Name
                          </span>
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {lead.lead_name}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Email ID
                          </span>
                          <a
                            href={`mailto:${lead.lead_email}`}
                            className="clickable text-sm text-blue-500 dark:text-blue-400 hover:underline"
                          >
                            {lead.lead_email}
                          </a>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Phone Number
                          </span>
                          <a
                            href={`tel:${lead.lead_phone}`}
                            className="clickable text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            {lead.lead_phone}
                          </a>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-left md:text-right flex-shrink-0">
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {new Date(lead.created_at).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40">
                    <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                      Inquiry Message
                    </span>
                    <p className="text-sm text-slate-650 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {lead.lead_message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
