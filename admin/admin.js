/**
 * JOTHIZ Admin Dashboard Client
 * Uses HttpOnly cookie auth + strict server-side RBAC.
 * All dynamic values are HTML-escaped prior to rendering.
 */
(() => {
  "use strict";

  const cfg = window.JOTHIZ_CONFIG || {};
  const API = (cfg.apiBaseUrl || "").replace(/\/$/, "");
  let currentTab = "overview";
  let currentUser = null;

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (v) => "₹" + (Number(v) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

  function showGlobal(kind, text) {
    const el = document.getElementById("globalMsg");
    if (!el) return;
    el.className = `msg msg-${kind}`;
    el.textContent = text;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), 4000);
  }

  async function api(path, opts = {}) {
    if (!API) throw new Error("API URL not configured in /config.js yet.");
    const resp = await fetch(`${API}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    if (resp.status === 401 && !path.includes("/login")) {
      showLogin();
      throw new Error("Session expired. Please sign in again.");
    }
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) throw new Error(data?.error?.message || `Request failed (${resp.status})`);
    return data;
  }

  function showLogin() {
    document.getElementById("loginView").classList.remove("hidden");
    document.getElementById("appView").classList.add("hidden");
  }

  function showApp() {
    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("appView").classList.remove("hidden");
    document.getElementById("userLabel").textContent = currentUser
      ? `${currentUser.full_name} (${currentUser.role})`
      : "";
    loadTab(currentTab);
  }

  async function loadTab(tab) {
    currentTab = tab;
    document.querySelectorAll(".side-btn[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${tab}`));
    const titles = {
      overview: "Dashboard Overview",
      orders: "Orders Management",
      inventory: "Inventory & Pricing",
      enquiries: "Wholesale & Contact Enquiries",
      marketing: "Marketing Expenses & Profit",
      blog: "Blog Content Management",
      audit: "Security Audit Logs"
    };
    document.getElementById("tabTitle").textContent = titles[tab] || "Dashboard";

    try {
      if (tab === "overview") await loadOverview();
      else if (tab === "orders") await loadOrders();
      else if (tab === "inventory") await loadInventory();
      else if (tab === "enquiries") await loadEnquiries();
      else if (tab === "marketing") await loadExpenses();
      else if (tab === "blog") await loadBlog();
      else if (tab === "audit") await loadAudit();
    } catch (err) {
      showGlobal("err", err.message);
    }
  }

  async function loadOverview() {
    const { kpis } = await api("/api/admin/dashboard");
    const cards = [
      ["Total Orders", kpis.total_orders],
      ["Total Sales", inr(kpis.total_sales_inr)],
      ["Today Revenue", inr(kpis.daily_revenue_inr)],
      ["Monthly Revenue", inr(kpis.monthly_revenue_inr)],
      ["Monthly Marketing", inr(kpis.monthly_marketing_spend_inr)],
      ["Est. Monthly Profit", inr(kpis.monthly_estimated_profit_inr)],
      ["Pending", kpis.by_status.pending],
      ["Confirmed", kpis.by_status.confirmed],
      ["Dispatched", kpis.by_status.dispatched],
      ["Delivered", kpis.by_status.delivered],
      ["Cancelled", kpis.by_status.cancelled],
      ["Retail Customers", kpis.customers.retail],
      ["Wholesale Customers", kpis.customers.wholesale],
      ["New Enquiries", kpis.new_enquiries]
    ];
    document.getElementById("kpiGrid").innerHTML = cards
      .map(([k, v]) => `<div class="kpi-card"><div class="kpi-label">${esc(k)}</div><div class="kpi-val">${esc(v)}</div></div>`)
      .join("");

    const low = kpis.low_stock_products || [];
    document.getElementById("lowStockBox").innerHTML = low.length
      ? `<ul>${low.map((p) => `<li><span class="badge badge-warn">LOW</span> <strong>${esc(p.name_en)}</strong> — ${esc(p.stock_kg)} kg (threshold: ${esc(p.low_stock_threshold_kg)} kg)</li>`).join("")}</ul>`
      : "<p style='color:var(--muted);'>All active products are above threshold.</p>";
  }

  async function loadOrders() {
    const status = document.getElementById("orderFilterStatus").value;
    const { orders } = await api(`/api/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ""}`);
    document.getElementById("ordersTable").innerHTML = orders.length
      ? `<table><thead><tr><th>Order</th><th>Customer</th><th>Weight / Total</th><th>Status</th><th>Update</th></tr></thead><tbody>
          ${orders.map((o) => `<tr>
            <td><strong>${esc(o.order_ref)}</strong><br><small>${esc((o.created_at || "").slice(0, 10))}</small></td>
            <td>${esc(o.customer_name)}<br><small>${esc(o.customer_phone)} • ${esc(o.customer_type)}</small></td>
            <td>${esc(o.total_weight_kg)} kg<br><strong>${esc(inr(o.total_inr))}</strong></td>
            <td><span class="badge">${esc(o.status)}</span><br><small>${esc(o.payment_status)}</small></td>
            <td>
              <select class="input" data-ord-status="${esc(o.order_ref)}" style="margin-bottom:4px;">
                ${["pending", "confirmed", "packed", "dispatched", "delivered", "cancelled"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
              <input class="input" data-ord-lr="${esc(o.order_ref)}" placeholder="LR / Post Ref" value="${esc(o.lr_or_post_ref || "")}" style="margin-bottom:4px;">
              <button type="button" class="btn btn-sm" data-save-order="${esc(o.order_ref)}">Save</button>
            </td>
          </tr>`).join("")}
        </tbody></table>`
      : "<p style='color:var(--muted);'>No orders found.</p>";

    document.querySelectorAll("[data-save-order]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const ref = btn.dataset.saveOrder;
        const nextStatus = document.querySelector(`[data-ord-status="${ref}"]`).value;
        const lr = document.querySelector(`[data-ord-lr="${ref}"]`).value;
        try {
          await api(`/api/admin/orders/${encodeURIComponent(ref)}`, {
            method: "PATCH",
            body: JSON.stringify({ status: nextStatus, lr_or_post_ref: lr })
          });
          showGlobal("ok", `Updated ${ref}`);
          loadOrders();
        } catch (err) {
          showGlobal("err", err.message);
        }
      })
    );
  }

  async function loadInventory() {
    const { products, pricing_tiers } = await api("/api/catalog");
    document.getElementById("inventoryTable").innerHTML = `<table><thead><tr><th>Product</th><th>Stock (kg)</th><th>Threshold (kg)</th><th>Action</th></tr></thead><tbody>
      ${products.map((p) => `<tr>
        <td><strong>${esc(p.name_en)}</strong><br><small>${esc(p.sku)}</small></td>
        <td><input type="number" step="0.5" min="0" class="input" data-stock="${p.id}" value="${esc(p.stock_kg)}"></td>
        <td><input type="number" step="1" min="0" class="input" data-thresh="${p.id}" value="${esc(p.low_stock_threshold_kg)}"></td>
        <td><button type="button" class="btn btn-sm" data-save-inv="${p.id}">Update</button></td>
      </tr>`).join("")}
    </tbody></table>`;

    document.querySelectorAll("[data-save-inv]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.saveInv;
        try {
          await api(`/api/admin/inventory/${id}`, {
            method: "PATCH",
            body: JSON.stringify({
              stock_kg: Number(document.querySelector(`[data-stock="${id}"]`).value),
              low_stock_threshold_kg: Number(document.querySelector(`[data-thresh="${id}"]`).value)
            })
          });
          showGlobal("ok", "Inventory updated.");
        } catch (err) {
          showGlobal("err", err.message);
        }
      })
    );

    document.getElementById("tiersFormBox").innerHTML = `<table><thead><tr><th>Tier</th><th>Min kg</th><th>Rate / kg (INR)</th></tr></thead><tbody>
      ${pricing_tiers.map((t) => `<tr><td>${esc(t.tier_name)}</td><td>${esc(t.min_weight_kg)}</td><td><input type="number" step="0.5" class="input" data-tier-id="${t.id}" value="${esc(t.rate_per_kg_inr)}"></td></tr>`).join("")}
    </tbody></table><button type="button" class="btn btn-sm" id="saveTiersBtn" style="margin-top:10px;">Save Pricing Tiers</button>`;

    document.getElementById("saveTiersBtn")?.addEventListener("click", async () => {
      const tiers = Array.from(document.querySelectorAll("[data-tier-id]")).map((el) => ({
        id: Number(el.dataset.tierId),
        rate_per_kg_inr: Number(el.value)
      }));
      try {
        await api("/api/admin/pricing-tiers", { method: "PUT", body: JSON.stringify({ tiers }) });
        showGlobal("ok", "Pricing tiers saved.");
      } catch (err) {
        showGlobal("err", err.message);
      }
    });
  }

  async function loadEnquiries() {
    const { enquiries } = await api("/api/admin/enquiries");
    document.getElementById("enquiriesTable").innerHTML = enquiries.length
      ? `<table><thead><tr><th>Date</th><th>Name / Phone</th><th>Type</th><th>Message</th><th>Status</th></tr></thead><tbody>
          ${enquiries.map((e) => `<tr>
            <td>${esc((e.created_at || "").slice(0, 10))}</td>
            <td><strong>${esc(e.name)}</strong><br>${esc(e.phone)}</td>
            <td>${esc(e.inquiry_type)}</td>
            <td>${esc(e.message)}</td>
            <td><span class="badge">${esc(e.status)}</span></td>
          </tr>`).join("")}
        </tbody></table>`
      : "<p style='color:var(--muted);'>No enquiries yet.</p>";
  }

  async function loadExpenses() {
    const { expenses } = await api("/api/admin/expenses");
    document.getElementById("expensesTable").innerHTML = expenses.length
      ? `<table><thead><tr><th>Date</th><th>Channel</th><th>Campaign</th><th>Amount</th><th>Leads</th></tr></thead><tbody>
          ${expenses.map((e) => `<tr><td>${esc(e.expense_date)}</td><td>${esc(e.channel)}</td><td>${esc(e.campaign_name || "")}</td><td>${esc(inr(e.amount_inr))}</td><td>${esc(e.leads_count)}</td></tr>`).join("")}
        </tbody></table>`
      : "<p style='color:var(--muted);'>No expenses recorded yet.</p>";
  }

  async function loadBlog() {
    const { posts } = await api("/api/admin/blog");
    document.getElementById("blogTable").innerHTML = `<table><thead><tr><th>Title</th><th>Slug</th><th>Lang</th><th>Published</th></tr></thead><tbody>
      ${posts.map((p) => `<tr><td>${esc(p.title)}</td><td>${esc(p.slug)}</td><td>${esc(p.lang)}</td><td>${p.is_published ? "Yes" : "Draft"}</td></tr>`).join("")}
    </tbody></table>`;
  }

  async function loadAudit() {
    const { logs } = await api("/api/admin/audit-logs");
    document.getElementById("auditTable").innerHTML = `<table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Summary</th></tr></thead><tbody>
      ${logs.map((l) => `<tr><td>${esc((l.created_at || "").slice(0, 19).replace("T", " "))}</td><td>${esc(l.actor_email || "public")}</td><td>${esc(l.action)}</td><td>${esc(l.summary)}</td></tr>`).join("")}
    </tbody></table>`;
  }

  // Events
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = document.getElementById("loginMsg");
    msg.classList.add("hidden");
    try {
      const data = await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("loginEmail").value.trim(),
          password: document.getElementById("loginPassword").value
        })
      });
      currentUser = data.user;
      showApp();
    } catch (err) {
      msg.textContent = err.message;
      msg.classList.remove("hidden");
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    try { await api("/api/admin/logout", { method: "POST" }); } catch {}
    currentUser = null;
    showLogin();
  });

  document.querySelectorAll(".side-btn[data-tab]").forEach((btn) =>
    btn.addEventListener("click", () => loadTab(btn.dataset.tab))
  );
  document.getElementById("refreshBtn").addEventListener("click", () => loadTab(currentTab));
  document.getElementById("orderFilterStatus").addEventListener("change", loadOrders);

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    if (!API) return showGlobal("err", "API URL not configured.");
    window.open(`${API}/api/admin/orders/export`, "_blank", "noopener");
  });

  document.getElementById("expenseForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/admin/expenses", {
        method: "POST",
        body: JSON.stringify({
          expense_date: document.getElementById("expDate").value,
          channel: document.getElementById("expChannel").value,
          campaign_name: document.getElementById("expCampaign").value,
          amount_inr: Number(document.getElementById("expAmount").value),
          leads_count: Number(document.getElementById("expLeads").value || 0)
        })
      });
      e.target.reset();
      showGlobal("ok", "Expense logged.");
      loadExpenses();
    } catch (err) {
      showGlobal("err", err.message);
    }
  });

  document.getElementById("blogForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/admin/blog", {
        method: "POST",
        body: JSON.stringify({
          slug: document.getElementById("blogSlug").value,
          lang: document.getElementById("blogLang").value,
          category: document.getElementById("blogCategory").value,
          is_published: document.getElementById("blogPub").value === "1",
          title: document.getElementById("blogTitle").value,
          excerpt: document.getElementById("blogExcerpt").value,
          meta_description: document.getElementById("blogExcerpt").value,
          content_markdown: document.getElementById("blogBody").value
        })
      });
      showGlobal("ok", "Article saved.");
      loadBlog();
    } catch (err) {
      showGlobal("err", err.message);
    }
  });

  // Auto-check existing session
  (async () => {
    if (!API) return;
    try {
      const data = await api("/api/admin/me");
      currentUser = data.user;
      showApp();
    } catch {
      showLogin();
    }
  })();
})();
