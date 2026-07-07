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
      <main className="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-8">My Leads</h1>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading your leads...</div>
          ) : leads.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-lg shadow text-slate-500">
              No leads received on your properties yet.
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-slate-200">
                {leads.map((lead) => (
                  <li key={lead.id} className="p-6 hover:bg-slate-50 transition">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="mb-4 md:mb-0">
                        <span className="text-xs font-semibold text-slate-400 uppercase">Property:</span>
                        <Link
                          href={`/properties/${lead.property_id}`}
                          className="block text-lg font-bold text-blue-600 hover:underline"
                        >
                          {lead.property_title}
                        </Link>
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6 text-sm text-slate-600">
                          <div>
                            <span className="font-semibold text-slate-900">Name:</span> {lead.lead_name}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900">Email:</span> {lead.lead_email}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900">Phone:</span> {lead.lead_phone}
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-xs text-slate-400">
                        {new Date(lead.created_at).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="mt-4 bg-slate-50 p-4 rounded-md border border-slate-200">
                      <span className="block text-xs font-semibold text-slate-400 uppercase mb-1">Message:</span>
                      <p className="text-sm text-slate-700 whitespace-pre-line">{lead.lead_message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
