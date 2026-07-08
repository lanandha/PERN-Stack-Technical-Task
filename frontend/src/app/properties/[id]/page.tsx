"use client";

import { useEffect, useState } from "react";
import { api, getAuthUser } from "@/lib/api";
import Navbar from "@/components/Navbar";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function PropertyDetail() {
  const { id } = useParams() as { id: string };
  const [property, setProperty] = useState<any>(null);
  const [similarProperties, setSimilarProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  // Inquiry Form state
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMessage, setLeadMessage] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState("");
  const [inquiryError, setInquiryError] = useState("");
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  useEffect(() => {
    const currentUser = getAuthUser();
    setUser(currentUser);
    if (currentUser) {
      setLeadName(currentUser.name || "");
      setLeadEmail(currentUser.email || "");
    }
    fetchPropertyDetails();
  }, [id]);

  const fetchPropertyDetails = async () => {
    setLoading(true);
    try {
      const data = await api.getProperty(id);
      setProperty(data);
      const similar = await api.getSimilarProperties(id);
      setSimilarProperties(similar || []);
    } catch (error) {
      console.error("Error loading property:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError("");
    setInquirySuccess("");
    setSubmittingInquiry(true);

    try {
      await api.createInquiry({
        propertyId: id,
        name: leadName,
        email: leadEmail,
        phone: leadPhone,
        message: leadMessage,
      });
      setInquirySuccess("Inquiry submitted successfully! The owner will contact you.");
      setLeadMessage("");
    } catch (err: any) {
      setInquiryError(err.message || "Failed to submit inquiry.");
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this listing?")) {
      try {
        await api.deleteProperty(id);
        router.push("/");
      } catch (err: any) {
        alert(err.message || "Failed to delete listing.");
      }
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 bg-slate-50 dark:bg-slate-950">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <span>Loading property details...</span>
        </div>
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20 text-slate-400 bg-slate-50 dark:bg-slate-950">
          Property not found.
        </div>
      </>
    );
  }

  const isOwner = user && user.id === property.owner_id;

  let parsedImages = [];
  try {
    parsedImages = typeof property.images === "string" ? JSON.parse(property.images) : property.images;
  } catch (e) {
    parsedImages = [];
  }
  const mainImage = parsedImages && parsedImages[0] ? parsedImages[0] : "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          {/* Main Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Image, Details */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
                <div className="relative h-96 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mainImage} alt={property.title} className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-blue-600/90 backdrop-blur-md">
                      {property.type}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-slate-950/80 backdrop-blur-md">
                      {property.bedrooms} BHK
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                        {property.title}
                      </h1>
                      <p className="mt-2 text-slate-500 dark:text-slate-400 font-medium">
                        {property.location}, {property.city}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-3xl font-black text-blue-600 dark:text-blue-400">
                        ₹{Number(property.price).toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
                        Inclusive of all registry taxes
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-8">
                    <h2 className="text-lg font-bold text-slate-950 dark:text-white">About Property</h2>
                    <p className="mt-3 text-slate-600 dark:text-slate-350 text-sm leading-relaxed whitespace-pre-line">
                      {property.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Similar Properties */}
              <div>
                <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-6">Similar Properties</h2>
                {similarProperties.length === 0 ? (
                  <p className="text-slate-400 dark:text-slate-500 text-sm italic">
                    No similar properties recommended at this time.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {similarProperties.map((prop) => {
                      let propImages = [];
                      try {
                        propImages = typeof prop.images === "string" ? JSON.parse(prop.images) : prop.images;
                      } catch (e) {}
                      const simImage = propImages && propImages[0] ? propImages[0] : "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

                      return (
                        <Link
                          href={`/properties/${prop.id}`}
                          key={prop.id}
                          className="clickable bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden flex hover:shadow-lg transition-all duration-300"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={simImage} alt={prop.title} className="w-28 h-28 object-cover flex-shrink-0" />
                          <div className="p-4 flex flex-col justify-between flex-1">
                            <div>
                              <h4 className="text-sm font-bold text-slate-950 dark:text-white line-clamp-1">
                                {prop.title}
                              </h4>
                              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                {prop.location}, {prop.city}
                              </p>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded">
                                {prop.bedrooms} BHK
                              </span>
                              <p className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                                ₹{Number(prop.price).toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Sidebar (Edit actions or Lead Form) */}
            <div className="space-y-6">
              {isOwner ? (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">Manage Listing</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    You listed this property. You can modify or delete it.
                  </p>
                  <div className="mt-5 space-y-3">
                    <Link
                      href={`/properties/${id}/edit`}
                      className="clickable w-full inline-flex justify-center items-center py-2.5 px-4 border border-blue-600 rounded-xl text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-all"
                    >
                      Edit Listing
                    </Link>
                    <button
                      onClick={handleDelete}
                      className="clickable w-full inline-flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 transition shadow-md shadow-rose-500/10"
                    >
                      Delete Listing
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">Contact Agent/Owner</h3>
                  {user ? (
                    <form onSubmit={handleInquirySubmit} className="mt-4 space-y-4">
                      {inquirySuccess && (
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-3 text-xs text-emerald-800 dark:text-emerald-350 rounded-r-lg">
                          {inquirySuccess}
                        </div>
                      )}
                      {inquiryError && (
                        <div className="bg-rose-50 dark:bg-rose-950/30 border-l-4 border-rose-500 p-3 text-xs text-rose-800 dark:text-rose-350 rounded-r-lg">
                          {inquiryError}
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          value={leadName}
                          onChange={(e) => setLeadName(e.target.value)}
                          className="clickable mt-1 block w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Your Email
                        </label>
                        <input
                          type="email"
                          required
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          className="clickable mt-1 block w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Your Phone
                        </label>
                        <input
                          type="tel"
                          required
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          className="clickable mt-1 block w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Message
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={leadMessage}
                          onChange={(e) => setLeadMessage(e.target.value)}
                          placeholder="I am interested in this property. Please contact me."
                          className="clickable mt-1 block w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingInquiry}
                        className="clickable w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition shadow-md shadow-blue-500/10"
                      >
                        {submittingInquiry ? "Submitting..." : "Send Inquiry"}
                      </button>
                    </form>
                  ) : (
                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                        Please sign in to send an inquiry to the owner.
                      </p>
                      <Link
                        href="/login"
                        className="clickable inline-flex items-center px-4 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-md transition"
                      >
                        Sign In
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
