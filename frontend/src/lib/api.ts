const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const getAuthToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

export const setAuthToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
  }
};

export const clearAuthToken = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
};

export const getAuthUser = (): any | null => {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }
  return null;
};

export const setAuthUser = (user: any): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
};

const request = async (endpoint: string, options: RequestInit = {}) => {
  const headers = new Headers(options.headers || {});
  
  // Set default Content-Type if not sending FormData
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const api = {
  // Auth
  register: (body: any) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: any) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  // Properties
  getProperties: (params: Record<string, string | number | undefined> = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const queryString = queryParams.toString();
    return request(`/properties${queryString ? `?${queryString}` : ""}`);
  },
  getProperty: (id: string) => request(`/properties/${id}`),
  getSimilarProperties: (id: string) => request(`/properties/${id}/similar`),
  createProperty: (body: any) => request("/properties", { method: "POST", body: JSON.stringify(body) }),
  updateProperty: (id: string, body: any) => request(`/properties/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteProperty: (id: string) => request(`/properties/${id}`, { method: "DELETE" }),

  // Inquiries
  createInquiry: (body: any) => request("/inquiries", { method: "POST", body: JSON.stringify(body) }),
  getMyLeads: () => request("/inquiries/my-leads"),
};
