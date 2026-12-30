/**
 * JOTHIZ Cloudflare Worker — Main REST API Entrypoint
 */

import { buildSecurityHeaders, errorResponse, isValidMutationOrigin, jsonResponse } from "./lib/response.js";
import {
  handlePublicCatalog,
  handlePublicTestimonials,
  handlePublicBlogList,
  handlePublicBlogPost,
  handleQuoteCart,
  handleCreateOrder,
  handleTrackOrder,
  handleCreateEnquiry,
  handleNewsletterSubscribe
} from "./routes/public.js";
import {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminMe,
  handleAdminDashboard,
  handleAdminRevenueReport,
  handleAdminListOrders,
  handleAdminGetOrder,
  handleAdminUpdateOrder,
  handleAdminExportOrdersCsv,
  handleAdminListProducts,
  handleAdminUpdateProduct,
  handleAdminInventoryUpdate,
  handleAdminInventoryTransactions,
  handleAdminPricingTiersUpdate,
  handleAdminListDeliveryZones,
  handleAdminUpdateDeliveryZone,
  handleAdminListCustomers,
  handleAdminExportCustomersCsv,
  handleAdminEnquiries,
  handleAdminUpdateEnquiry,
  handleAdminListExpenses,
  handleAdminAddExpense,
  handleAdminListBlog,
  handleAdminGetBlog,
  handleAdminSaveBlog,
  handleAdminDeleteBlog,
  handleAdminAuditLogs,
  handleAdminListUsers
} from "./routes/admin.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method.toUpperCase();

    // CORS Preflight
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: buildSecurityHeaders(request, env)
      });
    }

    // CSRF Origin guard for state-changing requests
    if (!isValidMutationOrigin(request, env)) {
      return errorResponse(request, env, "Cross-origin request denied.", 403, "CSRF_ORIGIN_DENIED");
    }

    try {
      // Health check
      if (method === "GET" && (path === "/" || path === "/api/health")) {
        return jsonResponse(request, env, { ok: true, service: "jothiz-api", status: "healthy" });
      }

      // Public APIs
      if (method === "GET" && path === "/api/catalog") return await handlePublicCatalog(request, env);
      if (method === "GET" && path === "/api/testimonials") return await handlePublicTestimonials(request, env);
      if (method === "GET" && path === "/api/blog") return await handlePublicBlogList(request, env);
      if (method === "GET" && path.startsWith("/api/blog/")) {
        return await handlePublicBlogPost(request, env, decodeURIComponent(path.slice("/api/blog/".length)));
      }
      if (method === "POST" && path === "/api/cart/quote") return await handleQuoteCart(request, env);
      if (method === "POST" && path === "/api/orders") return await handleCreateOrder(request, env);
      if (method === "GET" && path === "/api/orders/track") return await handleTrackOrder(request, env);
      if (method === "POST" && path === "/api/enquiries") return await handleCreateEnquiry(request, env);
      if (method === "POST" && path === "/api/newsletter") return await handleNewsletterSubscribe(request, env);

      // Admin Auth
      if (method === "POST" && path === "/api/admin/login") return await handleAdminLogin(request, env);
      if (method === "POST" && path === "/api/admin/logout") return await handleAdminLogout(request, env);
      if (method === "GET" && path === "/api/admin/me") return await handleAdminMe(request, env);

      // Protected Admin APIs
      if (method === "GET" && path === "/api/admin/dashboard") return await handleAdminDashboard(request, env);
      if (method === "GET" && path === "/api/admin/reports/revenue") return await handleAdminRevenueReport(request, env);

      if (method === "GET" && path === "/api/admin/orders") return await handleAdminListOrders(request, env);
      if (method === "GET" && path === "/api/admin/orders/export") return await handleAdminExportOrdersCsv(request, env);
      if (method === "GET" && path.startsWith("/api/admin/orders/")) {
        return await handleAdminGetOrder(request, env, decodeURIComponent(path.slice("/api/admin/orders/".length)));
      }
      if (method === "PATCH" && path.startsWith("/api/admin/orders/")) {
        return await handleAdminUpdateOrder(request, env, decodeURIComponent(path.slice("/api/admin/orders/".length)));
      }

      if (method === "GET" && path === "/api/admin/products") return await handleAdminListProducts(request, env);
      if (method === "PATCH" && path.startsWith("/api/admin/products/")) {
        return await handleAdminUpdateProduct(request, env, path.slice("/api/admin/products/".length));
      }

      if (method === "GET" && path === "/api/admin/inventory/transactions") {
        return await handleAdminInventoryTransactions(request, env);
      }
      if (method === "PATCH" && path.startsWith("/api/admin/inventory/")) {
        return await handleAdminInventoryUpdate(request, env, path.slice("/api/admin/inventory/".length));
      }

      if (method === "PUT" && path === "/api/admin/pricing-tiers") {
        return await handleAdminPricingTiersUpdate(request, env);
      }

      if (method === "GET" && path === "/api/admin/delivery-zones") return await handleAdminListDeliveryZones(request, env);
      if (method === "PATCH" && path.startsWith("/api/admin/delivery-zones/")) {
        return await handleAdminUpdateDeliveryZone(request, env, path.slice("/api/admin/delivery-zones/".length));
      }

      if (method === "GET" && path === "/api/admin/customers") return await handleAdminListCustomers(request, env);
      if (method === "GET" && path === "/api/admin/customers/export") return await handleAdminExportCustomersCsv(request, env);

      if (method === "GET" && path === "/api/admin/enquiries") return await handleAdminEnquiries(request, env);
      if (method === "PATCH" && path.startsWith("/api/admin/enquiries/")) {
        return await handleAdminUpdateEnquiry(request, env, path.slice("/api/admin/enquiries/".length));
      }

      if (method === "GET" && path === "/api/admin/expenses") return await handleAdminListExpenses(request, env);
      if (method === "POST" && path === "/api/admin/expenses") return await handleAdminAddExpense(request, env);

      if (method === "GET" && path === "/api/admin/blog") return await handleAdminListBlog(request, env);
      if (method === "POST" && path === "/api/admin/blog") return await handleAdminSaveBlog(request, env);
      if (method === "GET" && path.startsWith("/api/admin/blog/")) {
        return await handleAdminGetBlog(request, env, decodeURIComponent(path.slice("/api/admin/blog/".length)));
      }
      if (method === "DELETE" && path.startsWith("/api/admin/blog/")) {
        return await handleAdminDeleteBlog(request, env, decodeURIComponent(path.slice("/api/admin/blog/".length)));
      }

      if (method === "GET" && path === "/api/admin/audit-logs") return await handleAdminAuditLogs(request, env);
      if (method === "GET" && path === "/api/admin/users") return await handleAdminListUsers(request, env);

      return errorResponse(request, env, "Endpoint not found.", 404, "NOT_FOUND");
    } catch (err) {
      // Never leak stack traces or internal DB details to clients
      console.error("worker_unhandled_error", path, err?.message || "unknown");
      return errorResponse(request, env, "An unexpected error occurred.", 500, "INTERNAL_ERROR");
    }
  }
};
