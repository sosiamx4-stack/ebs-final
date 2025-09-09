import axios from "axios";
import Cookies from "js-cookie";
import * as mockData from "./mockData";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove("token");
      Cookies.remove("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

// Helper function to handle API calls with mock data fallback
const apiWithFallback = async (apiCall, mockDataKey) => {
  if (USE_MOCK_DATA) {
    // Simulate API response structure with mock data
    return Promise.resolve({
      data: {
        success: true,
        data: mockData[mockDataKey],
      },
    });
  }

  try {
    return await apiCall();
  } catch (error) {
    // If backend is not available, fall back to mock data
    if (
      error.code === "ECONNREFUSED" ||
      error.message.includes("Network Error")
    ) {
      console.log(`Backend unavailable, using mock data for ${mockDataKey}`);
      return Promise.resolve({
        data: {
          success: true,
          data: mockData[mockDataKey],
        },
      });
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/updatedetails", data),
  updatePassword: (data) => api.put("/auth/updatepassword", data),
};

// Home API
export const homeAPI = {
  getContent: () => apiWithFallback(() => api.get("/home"), "mockHomeContent"),
  updateContent: (data) => api.put("/home/content", data),
  getEvents: () => apiWithFallback(() => api.get("/home/events"), "mockEvents"),
  createEvent: (data) => api.post("/home/events", data),
  updateEvent: (id, data) => api.put(`/home/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/home/events/${id}`),
  getQuickLinks: () => api.get("/home/quick-links"),
};

// About API
export const aboutAPI = {
  getContent: () =>
    apiWithFallback(() => api.get("/about"), "mockAboutContent"),
  updateContent: (data) => api.put("/about/content", data),
  getGoverningBody: () =>
    apiWithFallback(
      () => api.get("/about/governing-body"),
      "mockGoverningBody"
    ),
  createGoverningBodyMember: (data) => api.post("/about/governing-body", data),
  updateGoverningBodyMember: (id, data) =>
    api.put(`/about/governing-body/${id}`, data),
  deleteGoverningBodyMember: (id) => api.delete(`/about/governing-body/${id}`),
  reorderGoverningBody: (data) =>
    api.put("/about/governing-body/reorder", data),
};

// Media API
export const mediaAPI = {
  // Get all media data
  getAllMedia: () => apiWithFallback(() => api.get("/media"), "mockAllMedia"),

  // News
  getNews: () => apiWithFallback(() => api.get("/media/news"), "mockNews"),
  getNewsArticle: (id) => api.get(`/media/news/${id}`),
  createNews: (data) => api.post("/media/news", data),
  updateNews: (id, data) => api.put(`/media/news/${id}`, data),
  deleteNews: (id) => api.delete(`/media/news/${id}`),

  // Event Archives
  getEventArchives: () =>
    apiWithFallback(() => api.get("/media/events"), "mockEvents"),
  createEventArchive: (data) => api.post("/media/events", data),
  updateEventArchive: (id, data) => api.put(`/media/events/${id}`, data),
  deleteEventArchive: (id) => api.delete(`/media/events/${id}`),

  // Magazines
  getMagazines: () =>
    apiWithFallback(() => api.get("/media/magazines"), "mockMagazines"),
  createMagazine: (data) => api.post("/media/magazines", data),
  updateMagazine: (id, data) => api.put(`/media/magazines/${id}`, data),
  deleteMagazine: (id) => api.delete(`/media/magazines/${id}`),

  // Research
  getResearch: () =>
    apiWithFallback(() => api.get("/media/research"), "mockResearch"),
  createResearch: (data) => api.post("/media/research", data),
  updateResearch: (id, data) => api.put(`/media/research/${id}`, data),
  deleteResearch: (id) => api.delete(`/media/research/${id}`),

  // Webinars
  getWebinars: () =>
    apiWithFallback(() => api.get("/media/webinars"), "mockWebinars"),
  createWebinar: (data) => api.post("/media/webinars", data),
  updateWebinar: (id, data) => api.put(`/media/webinars/${id}`, data),
  deleteWebinar: (id) => api.delete(`/media/webinars/${id}`),
};

// Membership API
export const membershipAPI = {
  getTypes: () =>
    apiWithFallback(() => api.get("/membership"), "mockMembershipTypes"),
  createType: (data) => api.post("/membership", data),
  updateType: (id, data) => api.put(`/membership/${id}`, data),
  deleteType: (id) => api.delete(`/membership/${id}`),
};

// Collaborators API
export const collaboratorsAPI = {
  // Get all collaborators data
  getAllCollaborators: () =>
    apiWithFallback(() => api.get("/collaborators"), "mockAllCollaborators"),

  // Partnership tiers
  getPartnershipTiers: () =>
    apiWithFallback(() => api.get("/collaborators/partnership-tiers"), "mockPartnershipTiers"),

  // Affiliating tiers
  getAffiliatingTiers: () =>
    apiWithFallback(() => api.get("/collaborators/affiliating-tiers"), "mockAffiliatingTiers"),

  getPartners: () =>
    apiWithFallback(() => api.get("/collaborators/partners"), "mockPartners"),
  createPartner: (data) => api.post("/collaborators/partners", data),
  updatePartner: (id, data) => api.put(`/collaborators/partners/${id}`, data),
  deletePartner: (id) => api.delete(`/collaborators/partners/${id}`),

  getAffiliates: () =>
    apiWithFallback(
      () => api.get("/collaborators/affiliating-organizations"),
      "mockAffiliates"
    ),
  createAffiliate: (data) =>
    api.post("/collaborators/affiliating-organizations", data),
  updateAffiliate: (id, data) =>
    api.put(`/collaborators/affiliating-organizations/${id}`, data),
  deleteAffiliate: (id) =>
    api.delete(`/collaborators/affiliating-organizations/${id}`),
};

// Contact API
export const contactAPI = {
  getInfo: () => apiWithFallback(() => api.get("/contact"), "mockContactInfo"),
  updateInfo: (data) => api.put("/contact/info", data),
  getMessages: () => api.get("/contact/messages"),
  markMessageAsRead: (id) => api.put(`/contact/messages/${id}/read`, { isRead: true }),
  deleteMessage: (id) => api.delete(`/contact/messages/${id}`),
  submitMessage: (data) => api.post("/contact/submit", data),
};

// Upload API
export const uploadAPI = {
  uploadFile: (file, type = "image") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    return api.post("/upload/single", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  // User management
  getUsers: () => api.get("/admin/users"),
  createUser: (data) => api.post("/admin/users", data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  changeUserPassword: (id, data) => api.put(`/admin/users/${id}/password`, data),
};

// Footer API
export const footerAPI = {
  getContent: () => api.get("/footer"),
  updateContent: (data) => api.put("/footer", data),
};

export default api;
