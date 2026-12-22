import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "../lib/api";

const queryString = (params = {}) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const serialized = search.toString();
  return serialized ? `?${serialized}` : "";
};

const unwrapData = (response) => response.data;

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL, credentials: "include" }),
  tagTypes: [
    "Admin",
    "Customer",
    "AdminActivity",
    "Dashboard",
    "Inventory",
    "Order",
    "MyOrder",
    "Catalog",
    "Category",
    "Brand",
    "Collection",
    "Mood",
    "Coupon",
    "Banner",
    "Review",
    "Settings",
    "Ticket",
    "Notification",
    "Analytics",
    "TryOn",
    "Chatbot",
  ],
  endpoints: (builder) => ({
    getDashboard: builder.query({
      query: () => "/admin/dashboard",
      transformResponse: unwrapData,
      providesTags: ["Dashboard"],
    }),
    getAnalytics: builder.query({
      query: (days = 30) => `/admin/analytics${queryString({ days })}`,
      transformResponse: unwrapData,
      providesTags: ["Analytics"],
    }),
    getCatalogProducts: builder.query({
      query: () => "/products/all",
      transformResponse: (response) => response.data.products,
      providesTags: (products = []) => [
        { type: "Catalog", id: "LIST" },
        ...products.map(({ _id }) => ({ type: "Catalog", id: _id })),
      ],
    }),
    createProduct: builder.mutation({
      query: (body) => ({ url: "/products", method: "POST", body }),
      invalidatesTags: ["Catalog", "Inventory", "Dashboard", "Category"],
    }),
    updateProduct: builder.mutation({
      query: ({ id, body }) => ({ url: `/products/${id}`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Catalog", id },
        { type: "Catalog", id: "LIST" },
        "Inventory",
        "Dashboard",
      ],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `/products/${id}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Catalog", id },
        { type: "Catalog", id: "LIST" },
        "Inventory",
        "Dashboard",
      ],
    }),
    submitProductReview: builder.mutation({
      query: ({ productId, ...body }) => ({ url: `/products/${productId}/reviews`, method: "POST", body }),
      invalidatesTags: ["Review", "Dashboard"],
    }),

    // --- CATEGORIES ---
    getCategories: builder.query({
      query: (params = {}) => `/categories${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: ["Category"],
    }),
    getAdminCategories: builder.query({
      query: () => "/admin/categories?includeInactive=true",
      transformResponse: unwrapData,
      providesTags: ["Category"],
    }),
    createCategory: builder.mutation({
      query: (body) => ({ url: "/admin/categories", method: "POST", body }),
      invalidatesTags: ["Category", "Dashboard"],
    }),
    updateCategory: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/categories/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Category", "Dashboard"],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/admin/categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["Category", "Dashboard"],
    }),

    // --- BRANDS ---
    getBrands: builder.query({
      query: (params = {}) => `/brands${queryString(params)}`,
      transformResponse: (res) => res.data.brands,
      providesTags: ["Brand"],
    }),
    getAdminBrands: builder.query({
      query: () => "/admin/brands?includeInactive=true",
      transformResponse: (res) => res.data.brands,
      providesTags: ["Brand"],
    }),
    createBrand: builder.mutation({
      query: (body) => ({ url: "/admin/brands", method: "POST", body }),
      invalidatesTags: ["Brand"],
    }),
    updateBrand: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/brands/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Brand"],
    }),
    deleteBrand: builder.mutation({
      query: (id) => ({ url: `/admin/brands/${id}`, method: "DELETE" }),
      invalidatesTags: ["Brand"],
    }),

    // --- COLLECTIONS ---
    getCollections: builder.query({
      query: (params = {}) => `/collections${queryString(params)}`,
      transformResponse: (res) => res.data.collections,
      providesTags: ["Collection"],
    }),
    getAdminCollections: builder.query({
      query: () => "/admin/collections?includeInactive=true",
      transformResponse: (res) => res.data.collections,
      providesTags: ["Collection"],
    }),
    createCollection: builder.mutation({
      query: (body) => ({ url: "/admin/collections", method: "POST", body }),
      invalidatesTags: ["Collection"],
    }),
    updateCollection: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/collections/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Collection"],
    }),
    deleteCollection: builder.mutation({
      query: (id) => ({ url: `/admin/collections/${id}`, method: "DELETE" }),
      invalidatesTags: ["Collection"],
    }),

    // --- MOODS ---
    getMoods: builder.query({
      query: () => "/moods",
      transformResponse: (res) => res.data.moods,
      providesTags: ["Mood"],
    }),
    getAdminMoods: builder.query({
      query: () => "/admin/moods?includeInactive=true",
      transformResponse: (res) => res.data.moods,
      providesTags: ["Mood"],
    }),
    createMood: builder.mutation({
      query: (body) => ({ url: "/admin/moods", method: "POST", body }),
      invalidatesTags: ["Mood"],
    }),
    updateMood: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/moods/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Mood"],
    }),
    deleteMood: builder.mutation({
      query: (id) => ({ url: `/admin/moods/${id}`, method: "DELETE" }),
      invalidatesTags: ["Mood"],
    }),

    // --- COUPONS ---
    getAdminCoupons: builder.query({
      query: () => "/admin/coupons?includeInactive=true",
      transformResponse: (res) => res.data.coupons,
      providesTags: ["Coupon"],
    }),
    createCoupon: builder.mutation({
      query: (body) => ({ url: "/admin/coupons", method: "POST", body }),
      invalidatesTags: ["Coupon", "Dashboard"],
    }),
    updateCoupon: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/coupons/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Coupon", "Dashboard"],
    }),
    deleteCoupon: builder.mutation({
      query: (id) => ({ url: `/admin/coupons/${id}`, method: "DELETE" }),
      invalidatesTags: ["Coupon", "Dashboard"],
    }),
    validateCoupon: builder.mutation({
      query: (body) => ({ url: "/coupons/validate", method: "POST", body }),
      transformResponse: unwrapData,
    }),

    // --- BANNERS ---
    getAdminBanners: builder.query({
      query: () => "/admin/banners?includeInactive=true",
      transformResponse: (res) => res.data.banners,
      providesTags: ["Banner"],
    }),
    createBanner: builder.mutation({
      query: (body) => ({ url: "/admin/banners", method: "POST", body }),
      invalidatesTags: ["Banner", "Dashboard"],
    }),
    updateBanner: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/banners/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Banner", "Dashboard"],
    }),
    deleteBanner: builder.mutation({
      query: (id) => ({ url: `/admin/banners/${id}`, method: "DELETE" }),
      invalidatesTags: ["Banner", "Dashboard"],
    }),

    // --- REVIEWS ---
    getAdminReviews: builder.query({
      query: (params = {}) => `/admin/reviews${queryString(params)}`,
      transformResponse: (res) => res.data.reviews,
      providesTags: ["Review"],
    }),
    updateReview: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reviews/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Review", "Dashboard"],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({ url: `/admin/reviews/${id}`, method: "DELETE" }),
      invalidatesTags: ["Review", "Dashboard"],
    }),

    // --- SETTINGS ---
    getPublicSettings: builder.query({
      query: () => "/settings/public",
      transformResponse: (res) => res.data.settings,
      providesTags: ["Settings"],
    }),
    updateSettings: builder.mutation({
      query: (body) => ({ url: "/admin/settings", method: "PATCH", body }),
      transformResponse: (res) => res.data.settings,
      invalidatesTags: ["Settings"],
    }),

    // --- SUPPORT & NOTIFICATIONS ---
    getMyTickets: builder.query({
      query: () => "/support/tickets",
      transformResponse: (res) => res.data.tickets,
      providesTags: ["Ticket"],
    }),
    createTicket: builder.mutation({
      query: (body) => ({ url: "/support/tickets", method: "POST", body }),
      invalidatesTags: ["Ticket"],
    }),
    replyMyTicket: builder.mutation({
      query: ({ id, message }) => ({ url: `/support/tickets/${id}/reply`, method: "POST", body: { message } }),
      invalidatesTags: ["Ticket"],
    }),
    getAdminTickets: builder.query({
      query: (params = {}) => `/admin/support${queryString(params)}`,
      transformResponse: (res) => res.data.tickets,
      providesTags: ["Ticket"],
    }),
    updateAdminTicket: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/support/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Ticket"],
    }),
    getNotifications: builder.query({
      query: () => "/notifications",
      transformResponse: unwrapData,
      providesTags: ["Notification"],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: "/notifications/read-all", method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
    broadcastNotification: builder.mutation({
      query: (body) => ({ url: "/admin/notifications/broadcast", method: "POST", body }),
    }),

    // --- TRY-ON ---
    getTryOnStatus: builder.query({
      query: () => "/tryon/status",
      transformResponse: unwrapData,
    }),
    uploadTryOnPhoto: builder.mutation({
      query: (body) => ({ url: "/tryon/upload", method: "POST", body }),
      transformResponse: unwrapData,
    }),
    getTryOnHistory: builder.query({
      query: () => "/tryon/history",
      transformResponse: (res) => res.data.sessions,
      providesTags: ["TryOn"],
    }),
    generateTryOn: builder.mutation({
      query: (body) => ({ url: "/tryon/generate", method: "POST", body }),
      transformResponse: unwrapData,
      invalidatesTags: ["TryOn"],
    }),
    toggleSaveTryOnSession: builder.mutation({
      query: ({ id, saved }) => ({
        url: `/tryon/${id}/save`,
        method: "PATCH",
        body: { saved },
      }),
      transformResponse: (res) => res.data.session,
      invalidatesTags: ["TryOn"],
    }),
    deleteTryOnSession: builder.mutation({
      query: (id) => ({ url: `/tryon/${id}`, method: "DELETE" }),
      invalidatesTags: ["TryOn"],
    }),

    // --- AI CUSTOMER SUPPORT CHATBOT ---
    getChatbotConfig: builder.query({
      query: () => "/chatbot/config",
      transformResponse: unwrapData,
      providesTags: ["Chatbot"],
    }),
    getAdminChatbotConfig: builder.query({
      query: () => "/admin/chatbot",
      transformResponse: unwrapData,
      providesTags: ["Chatbot"],
    }),
    updateAdminChatbotConfig: builder.mutation({
      query: (body) => ({ url: "/admin/chatbot", method: "PATCH", body }),
      transformResponse: unwrapData,
      invalidatesTags: ["Chatbot"],
    }),
    sendChatbotMessage: builder.mutation({
      query: (body) => ({ url: "/chatbot/message", method: "POST", body }),
      transformResponse: unwrapData,
    }),
    escalateChatbot: builder.mutation({
      query: (body) => ({ url: "/chatbot/escalate", method: "POST", body }),
      transformResponse: unwrapData,
      invalidatesTags: ["Ticket"],
    }),
    recordProductView: builder.mutation({
      query: (id) => ({ url: `/products/${id}/view`, method: "POST" }),
    }),

    // --- INVENTORY & ORDERS (existing) ---
    getInventory: builder.query({
      query: (params) => `/admin/inventory${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: (result) => [
        { type: "Inventory", id: "LIST" },
        ...(result?.products ?? []).map(({ _id }) => ({ type: "Inventory", id: _id })),
      ],
    }),
    getInventoryMovements: builder.query({
      query: ({ id, limit = 30 }) => `/admin/inventory/${id}/movements${queryString({ limit })}`,
      transformResponse: (response) => response.data.movements,
      providesTags: (_result, _error, { id }) => [{ type: "Inventory", id: `HISTORY-${id}` }],
    }),
    adjustInventory: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/inventory/${id}`, method: "PATCH", body }),
      transformResponse: (response) => response.data.product,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Inventory", id },
        { type: "Inventory", id: "LIST" },
        { type: "Inventory", id: `HISTORY-${id}` },
        "Dashboard",
      ],
    }),
    getOrders: builder.query({
      query: (params) => `/admin/orders${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: (result) => [
        { type: "Order", id: "LIST" },
        ...(result?.orders ?? []).map(({ _id }) => ({ type: "Order", id: _id })),
      ],
    }),
    getOrder: builder.query({
      query: (id) => `/admin/orders/${id}`,
      transformResponse: (response) => response.data.order,
      providesTags: (_result, _error, id) => [{ type: "Order", id }],
    }),
    updateOrder: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/orders/${id}`, method: "PATCH", body }),
      transformResponse: (response) => response.data.order,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
        "Dashboard",
        "Inventory",
        "Analytics",
      ],
    }),
    getMyOrders: builder.query({
      query: (params) => `/orders${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: ["MyOrder"],
    }),
    getMyOrder: builder.query({
      query: (id) => `/orders/${id}`,
      transformResponse: (response) => response.data.order,
      providesTags: (_result, _error, id) => [{ type: "MyOrder", id }],
    }),
    createOrder: builder.mutation({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      transformResponse: (response) => response.data.order,
      invalidatesTags: ["MyOrder", "Inventory", "Dashboard", "Notification"],
    }),
    cancelMyOrder: builder.mutation({
      query: ({ id, note }) => ({ url: `/orders/${id}/cancel`, method: "PATCH", body: { note } }),
      transformResponse: (response) => response.data.order,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "MyOrder", id },
        "MyOrder",
        "Inventory",
        "Dashboard",
      ],
    }),
    requestOrderReturn: builder.mutation({
      query: ({ id, reason }) => ({ url: `/orders/${id}/return`, method: "POST", body: { reason } }),
      transformResponse: (response) => response.data.order,
      invalidatesTags: (_result, _error, { id }) => [{ type: "MyOrder", id }, "MyOrder"],
    }),
    getCurrentUser: builder.query({
      query: () => "/user/current",
      transformResponse: (response) => response.data.user,
      providesTags: ["Admin"],
    }),
    getAdmins: builder.query({
      query: (params) => `/admin/admins${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: (result) => [
        { type: "Admin", id: "LIST" },
        ...(result?.accounts ?? []).map(({ _id }) => ({ type: "Admin", id: _id })),
      ],
    }),
    getAdmin: builder.query({
      query: (id) => `/admin/admins/${id}`,
      transformResponse: (response) => response.data.admin,
      providesTags: (_result, _error, id) => [{ type: "Admin", id }],
    }),
    getAdminActivity: builder.query({
      query: (id) => `/admin/admins/${id}/activity`,
      transformResponse: (response) => response.data.activities,
      providesTags: (_result, _error, id) => [{ type: "AdminActivity", id }],
    }),
    createAdmin: builder.mutation({
      query: (body) => ({ url: "/admin/admins", method: "POST", body }),
      transformResponse: (response) => response.data.admin,
      invalidatesTags: [{ type: "Admin", id: "LIST" }, "Dashboard"],
    }),
    updateAdmin: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/admins/${id}`, method: "PATCH", body }),
      transformResponse: (response) => response.data.admin,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Admin", id },
        { type: "Admin", id: "LIST" },
        { type: "AdminActivity", id },
        "Dashboard",
      ],
    }),
    resetAdminPassword: builder.mutation({
      query: ({ id, password }) => ({ url: `/admin/admins/${id}/password`, method: "POST", body: { password } }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "AdminActivity", id }, "Dashboard"],
    }),
    deleteAdmin: builder.mutation({
      query: (id) => ({ url: `/admin/admins/${id}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Admin", id },
        { type: "Admin", id: "LIST" },
        "Dashboard",
      ],
    }),
    getCustomers: builder.query({
      query: (params) => `/admin/users${queryString(params)}`,
      transformResponse: unwrapData,
      providesTags: (result) => [
        { type: "Customer", id: "LIST" },
        ...(result?.accounts ?? []).map(({ _id }) => ({ type: "Customer", id: _id })),
      ],
    }),
    getCustomer: builder.query({
      query: (id) => `/admin/users/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Customer", id }],
    }),
    updateCustomer: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/users/${id}`, method: "PATCH", body }),
      transformResponse: (response) => response.data.user,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Customer", id },
        { type: "Customer", id: "LIST" },
        { type: "Admin", id: "LIST" },
        "Dashboard",
      ],
    }),
    resetCustomerPassword: builder.mutation({
      query: ({ id, password }) => ({ url: `/admin/users/${id}/password`, method: "POST", body: { password } }),
      invalidatesTags: ["Dashboard"],
    }),
    deleteCustomer: builder.mutation({
      query: (id) => ({ url: `/admin/users/${id}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Customer", id },
        { type: "Customer", id: "LIST" },
        "Dashboard",
      ],
    }),
  }),
});

export const {
  useGetCurrentUserQuery,
  useGetDashboardQuery,
  useGetAnalyticsQuery,
  useGetCatalogProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useSubmitProductReviewMutation,
  useGetCategoriesQuery,
  useGetAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetBrandsQuery,
  useGetAdminBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
  useGetCollectionsQuery,
  useGetAdminCollectionsQuery,
  useCreateCollectionMutation,
  useUpdateCollectionMutation,
  useDeleteCollectionMutation,
  useGetMoodsQuery,
  useGetAdminMoodsQuery,
  useCreateMoodMutation,
  useUpdateMoodMutation,
  useDeleteMoodMutation,
  useGetAdminCouponsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useValidateCouponMutation,
  useGetAdminBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useGetAdminReviewsQuery,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useGetPublicSettingsQuery,
  useUpdateSettingsMutation,
  useGetMyTicketsQuery,
  useCreateTicketMutation,
  useReplyMyTicketMutation,
  useGetAdminTicketsQuery,
  useUpdateAdminTicketMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useBroadcastNotificationMutation,
  useGetTryOnStatusQuery,
  useUploadTryOnPhotoMutation,
  useGetTryOnHistoryQuery,
  useGenerateTryOnMutation,
  useToggleSaveTryOnSessionMutation,
  useDeleteTryOnSessionMutation,
  useGetChatbotConfigQuery,
  useGetAdminChatbotConfigQuery,
  useUpdateAdminChatbotConfigMutation,
  useSendChatbotMessageMutation,
  useEscalateChatbotMutation,
  useRecordProductViewMutation,
  useGetInventoryQuery,
  useGetInventoryMovementsQuery,
  useAdjustInventoryMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderMutation,
  useGetMyOrdersQuery,
  useGetMyOrderQuery,
  useCreateOrderMutation,
  useCancelMyOrderMutation,
  useRequestOrderReturnMutation,
  useGetAdminsQuery,
  useGetAdminQuery,
  useGetAdminActivityQuery,
  useCreateAdminMutation,
  useUpdateAdminMutation,
  useResetAdminPasswordMutation,
  useDeleteAdminMutation,
  useGetCustomersQuery,
  useGetCustomerQuery,
  useUpdateCustomerMutation,
  useResetCustomerPasswordMutation,
  useDeleteCustomerMutation,
} = adminApi;
