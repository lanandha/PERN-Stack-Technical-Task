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
        <div className="text-center py-20 text-slate-500">Loading property details...</div>
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20 text-slate-500">Property not found.</div>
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
      <main className="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Main Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Image, Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mainImage} alt={property.title} className="w-full h-96 object-cover" />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {property.type}
                    </span>
                    <span className="text-slate-600 font-semibold">{property.bedrooms} BHK</span>
                  </div>
                  <h1 className="mt-4 text-3xl font-bold text-slate-900">{property.title}</h1>
                  <p className="mt-1 text-slate-500">{property.location}, {property.city}</p>
                  <p className="mt-4 text-blue-600 font-extrabold text-3xl">₹{Number(property.price).toLocaleString("en-IN")}</p>

                  <div className="mt-6 border-t border-slate-200 pt-6">
                    <h2 className="text-lg font-bold text-slate-900">Description</h2>
                    <p className="mt-2 text-slate-600 whitespace-pre-line">{property.description}</p>
                  </div>
                </div>
              </div>

              {/* Similar Properties */}
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-4">Similar Properties</h2>
                {similarProperties.length === 0 ? (
                  <p className="text-slate-500 text-sm">No similar properties recommended at this time.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {similarProperties.map((prop) => {
                      let propImages = [];
                      try {
                        propImages = typeof prop.images === "string" ? JSON.parse(prop.images) : prop.images;
                      } catch (e) {}
                      const simImage = propImages && propImages[0] ? propImages[0] : "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

                      return (
                        <Link href={`/properties/${prop.id}`} key={prop.id} className="bg-white rounded-lg shadow overflow-hidden flex hover:shadow-md transition">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={simImage} alt={prop.title} className="w-24 h-24 object-cover flex-shrink-0" />
                          <div className="p-4 flex flex-col justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{prop.title}</h4>
                              <p className="text-xs text-slate-500">{prop.city}</p>
                            </div>
                            <p className="text-sm font-bold text-blue-600">₹{Number(prop.price).toLocaleString("en-IN")}</p>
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
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-bold text-slate-900">Manage Listing</h3>
                  <p className="text-sm text-slate-500 mt-1">You listed this property. You can modify or delete it.</p>
                  <div className="mt-4 space-y-2">
                    <Link
                      href={`/properties/${id}/edit`}
                      className="w-full flex justify-center py-2 px-4 border border-blue-600 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50 transition"
                    >
                      Edit Listing
                    </Link>
                    <button
                      onClick={handleDelete}
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition"
                    >
                      Delete Listing
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-bold text-slate-900">Contact Owner</h3>
                  {user ? (
                    <form onSubmit={handleInquirySubmit} className="mt-4 space-y-4">
                      {inquirySuccess && (
                        <div className="bg-green-50 border-l-4 border-green-400 p-3 text-xs text-green-700">
                          {inquirySuccess}
                        </div>
                      )}
                      {inquiryError && (
                        <div className="bg-red-50 border-l-4 border-red-400 p-3 text-xs text-red-700">
                          {inquiryError}
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase">Your Name</label>
                        <input
                          type="text"
                          required
                          value={leadName}
                          onChange={(e) => setLeadName(e.target.value)}
                          className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase">Your Email</label>
                        <input
                          type="email"
                          required
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase">Your Phone</label>
                        <input
                          type="tel"
                          required
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase">Message</label>
                        <textarea
                          rows={3}
                          required
                          value={leadMessage}
                          onChange={(e) => setLeadMessage(e.target.value)}
                          placeholder="I am interested in this property. Please contact me."
                          className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingInquiry}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition"
                      >
                        {submittingInquiry ? "Submitting..." : "Send Inquiry"}
                      </button>
                    </form>
                  ) : (
                    <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded text-center">
                      <p className="text-sm text-slate-600 mb-3">Please sign in to send an inquiry to the owner.</p>
                      <Link
                        href="/login"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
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
