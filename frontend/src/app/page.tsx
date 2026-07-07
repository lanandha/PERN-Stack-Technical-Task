"use client";

import { useEffect, useState } from "react";
import { api, getAuthUser } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("desc");

  const router = useRouter();

  useEffect(() => {
    setUser(getAuthUser());
    fetchProperties();
  }, [page]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const data = await api.getProperties({
        search,
        city,
        type,
        bedrooms,
        minPrice,
        maxPrice,
        sortBy,
        order,
        page,
        limit: 9,
      });
      setProperties(data.properties || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error("Error loading properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProperties();
  };

  const handleClearFilters = () => {
    setSearch("");
    setCity("");
    setType("");
    setBedrooms("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("created_at");
    setOrder("desc");
    setPage(1);
    // Trigger properties fetch immediately
    setTimeout(() => {
      fetchProperties();
    }, 0);
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Explore Properties</h1>
              <p className="mt-2 text-slate-600">Find your dream home or manage your listing.</p>
            </div>
            {user && (
              <Link
                href="/properties/new"
                className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
              >
                List Your Property
              </Link>
            )}
          </div>

          {/* Filters Form */}
          <form onSubmit={handleSearchSubmit} className="bg-white p-6 rounded-lg shadow mb-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Search Keywords</label>
                <input
                  type="text"
                  placeholder="e.g. villa, street name"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">City</label>
                <input
                  type="text"
                  placeholder="e.g. Bangalore, Chennai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-955 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Property Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Penthouse">Penthouse</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Bedrooms</label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Any</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Min Price (₹)</label>
                <input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Max Price (₹)</label>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="created_at">Date Listed</option>
                  <option value="price">Price</option>
                  <option value="bedrooms">Bedrooms</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Order</label>
                <select
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition"
              >
                Clear Filters
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
              >
                Apply Filters & Search
              </button>
            </div>
          </form>

          {/* Properties List */}
          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading properties...</div>
          ) : properties.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow text-slate-500">
              No properties found matching your search.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {properties.map((property) => {
                  let parsedImages = [];
                  try {
                    parsedImages = typeof property.images === "string" ? JSON.parse(property.images) : property.images;
                  } catch (e) {
                    parsedImages = [];
                  }
                  const coverImage = parsedImages && parsedImages[0] ? parsedImages[0] : "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

                  return (
                    <div key={property.id} className="bg-white rounded-lg shadow overflow-hidden flex flex-col justify-between">
                      <div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={coverImage} alt={property.title} className="w-full h-48 object-cover" />
                        <div className="p-6">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {property.type}
                            </span>
                            <span className="text-slate-500 text-xs">{property.bedrooms} BHK</span>
                          </div>
                          <h3 className="mt-2 text-lg font-semibold text-slate-900 line-clamp-1">{property.title}</h3>
                          <p className="mt-1 text-slate-500 text-sm line-clamp-2">{property.description}</p>
                          <p className="mt-2 text-blue-600 font-bold text-lg">₹{Number(property.price).toLocaleString("en-IN")}</p>
                          <div className="mt-4 flex items-center text-xs text-slate-400">
                            <span>{property.location}, {property.city}</span>
                          </div>
                        </div>
                      </div>
                      <div className="px-6 pb-6 pt-0">
                        <Link
                          href={`/properties/${property.id}`}
                          className="w-full inline-flex justify-center items-center px-4 py-2 border border-blue-600 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50 transition"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="px-4 py-2 border border-slate-300 rounded-md bg-white text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-slate-600 text-sm">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="px-4 py-2 border border-slate-300 rounded-md bg-white text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
