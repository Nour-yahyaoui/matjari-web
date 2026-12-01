"use client";
// src/pages/Orders.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "@/lib/router";
import PageHeader from "../components/UI/PageHeader";
import Card from "../components/UI/Card";
import Button from "../components/UI/Button";
import DataTable from "../components/UI/DataTable";
import Pagination from "../components/UI/Pagination";
import { Input } from "../components/UI/Field";
import BarcodeInput from "../components/UI/BarcodeInput";
import Icon from "../components/UI/Icon";
import Bidi from "../components/UI/Bidi";
import toast from "../lib/toast";
import { usePagination } from "../hooks/usePagination";
import { formatMoney, shortId } from "../lib/format";
import {
  ORDER_STATUS,
  ORDER_STATUS_STYLE,
} from "../lib/constants";
import { withDefaults, toErrorMessage } from "../lib/payload";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "https://matjari-backend.vercel.app";
const getToken = () => localStorage.getItem("pos_token");

async function apiCall(endpoint, options = {}) {
  const token = getToken();
  if (!token) throw new Error("No authentication token found");
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `HTTP ${response.status}`);
  }
  return response.json();
}

const fetchOrders = async (params = {}) => {
  const token = getToken();
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(`${API_URL}/api/orders?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text.substring(0, 100)}`);
  }
  return response.json();
};

const ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export default function Orders() {
  const [tab, setTab] = useState("list");

  return (
    <>
      <PageHeader title="الطلبات" subtitle="إدارة طلبات العملاء" icon="clipboard" />

      <div className="flex gap-2 mb-4 flex-wrap">
        <button
          onClick={() => setTab("list")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
            tab === "list"
              ? "bg-accent text-accent-fg shadow-sm"
              : "bg-surface text-ink-2 border border-rule hover:bg-surface-2"
          }`}
        >
          <Icon name="list" size={15} /> قائمة الطلبات
        </button>
        <button
          onClick={() => setTab("flat")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
            tab === "flat"
              ? "bg-accent text-accent-fg shadow-sm"
              : "bg-surface text-ink-2 border border-rule hover:bg-surface-2"
          }`}
        >
          <Icon name="pencil" size={15} /> طلب يدوي
        </button>
      </div>

      {tab === "list" ? <OrderList /> : <FlatOrderForm />}
    </>
  );
}

function OrderList() {
  const navigate = useNavigate();
  const { page, limit, offset, goToPage } = usePagination(10);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  const loadParams = () => {
    const params = { limit, offset };
    if (searchQuery) params.search = searchQuery;
    if (statusFilter) params.status = statusFilter;
    return params;
  };

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchOrders(loadParams());
        if (!active) return;
        const list = data?.orders || [];
        setOrders(list);
        setTotal(data?.total ?? list.length);
      } catch (err) {
        if (active) setError(toErrorMessage(err, "فشل تحميل الطلبات"));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOrders();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, offset, searchQuery, statusFilter]);

  const refreshOrders = async () => {
    try {
      const data = await fetchOrders(loadParams());
      const list = data?.orders || [];
      setOrders(list);
      setTotal(data?.total ?? list.length);
    } catch (err) {
      toast.error(toErrorMessage(err, "فشل تحديث الطلبات"));
    }
  };

  const handleSearch = () => {
    setSearchQuery(searchInput.trim());
    goToPage(1);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };
  const clearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    goToPage(1);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(newStatus)) {
      toast.error(`لا يمكن تغيير الحالة من «${ORDER_STATUS[order.status]}» إلى «${ORDER_STATUS[newStatus]}»`);
      return;
    }
    if (newStatus === "delivered" && !order.is_price_set) {
      toast.error("يجب تحديد الأسعار قبل تسليم الطلب");
      navigate(`/orders/${orderId}/price`);
      return;
    }

    const confirmMsg =
      newStatus === "delivered"
        ? "سيتم إنشاء عملية بيع للمنتجات. هل أنت متأكد من تسليم الطلب؟"
        : `تغيير الحالة إلى «${ORDER_STATUS[newStatus]}»؟`;
    if (!confirm(confirmMsg)) return;

    setActionLoading((prev) => ({ ...prev, [orderId]: true }));
    try {
      const data = await apiCall("/api/order-status", {
        method: "PUT",
        body: JSON.stringify({ order_id: orderId, status: newStatus }),
      });
      // One toast per action — combine the status change and any sales created.
      if (newStatus === "delivered" && data?.summary) {
        toast.success(`تم تسليم الطلب · تم إنشاء ${data.summary.sales_count || 0} عملية بيع`);
      } else {
        toast.success(`تم تغيير الحالة إلى «${ORDER_STATUS[newStatus]}»`);
      }
      await refreshOrders();
    } catch (err) {
      toast.error(toErrorMessage(err, "فشل تغيير الحالة"));
    } finally {
      setActionLoading((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const handleCancel = async (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    if (order.status === "delivered") {
      toast.error("لا يمكن إلغاء طلب تم تسليمه");
      return;
    }
    if (order.status === "cancelled") {
      toast.error("الطلب ملغي بالفعل");
      return;
    }
    if (!confirm("هل أنت متأكد من إلغاء هذا الطلب؟")) return;
    setActionLoading((prev) => ({ ...prev, [orderId]: true }));
    try {
      await apiCall("/api/orders/cancel", {
        method: "POST",
        body: JSON.stringify({ order_id: orderId }),
      });
      toast.success("تم إلغاء الطلب");
      await refreshOrders();
    } catch (err) {
      toast.error(toErrorMessage(err, "فشل إلغاء الطلب"));
    } finally {
      setActionLoading((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const handleDelete = async (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    if (order.status !== "pending") {
      toast.error("لا يمكن حذف طلب تم تأكيده");
      return;
    }
    if (!confirm(`هل أنت متأكد من حذف الطلب #${shortId(orderId)}؟`)) return;
    setActionLoading((prev) => ({ ...prev, [orderId]: true }));
    try {
      await apiCall(`/api/orders?id=${orderId}`, { method: "DELETE" });
      toast.success("تم حذف الطلب");
      await refreshOrders();
    } catch (err) {
      toast.error(toErrorMessage(err, "فشل حذف الطلب"));
    } finally {
      setActionLoading((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const columns = [
    {
      key: "id",
      header: "رقم الطلب",
      align: "left",
      render: (r) => <span className="font-mono text-xs font-semibold tabular">{shortId(r.id)}</span>,
    },
    { key: "customer_name", header: "العميل", align: "left", render: (r) => r.customer_name || "—" },
    { key: "customer_phone", header: "الهاتف", align: "left", render: (r) => (r.customer_phone ? <Bidi text={r.customer_phone} className="tabular" /> : "—") },
    {
      key: "total_amount",
      header: "المبلغ",
      numeric: true,
      render: (r) => (r.total_amount ? `${formatMoney(r.total_amount)} د.ت` : "—"),
    },
    {
      key: "status",
      header: "الحالة",
      align: "left",
      render: (r) => (
        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
          ORDER_STATUS_STYLE[r.status] || ORDER_STATUS_STYLE.pending
        }`}>
          {ORDER_STATUS[r.status] || r.status}
        </span>
      ),
    },
    {
      key: "actions",
      header: "الإجراءات",
      align: "left",
      render: (r) => {
        const status = r.status || "pending";
        const id = r.id;
        const isPriceSet = r.is_price_set || false;
        const isLoading = actionLoading[id];
        const btn = (label, icon, onClick, variant = "outline") => (
          <Button
            variant={variant}
            size="sm"
            icon={icon}
            onClick={onClick}
            loading={isLoading}
            className="text-xs"
          >
            {label}
          </Button>
        );
        const iconBtn = (onClick, icon, label, color = "text-ink-2 hover:text-danger") => (
          <button
            onClick={onClick}
            aria-label={label}
            title={label}
            className={`rounded-md p-1.5 hover:bg-sunken transition-colors ${color}`}
          >
            <Icon name={icon} size={16} />
          </button>
        );

        if (status === "pending" && !isPriceSet) {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {btn("تحديد السعر", "tag", () => navigate(`/orders/${id}/price`), "warning")}
              {iconBtn(() => handleCancel(id), "x", "إلغاء الطلب", "text-ink-2 hover:text-warning")}
              {iconBtn(() => handleDelete(id), "trash", "حذف الطلب")}
            </div>
          );
        }
        if (status === "pending" && isPriceSet) {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {btn("تأكيد الطلب", "check", () => handleStatusChange(id, "confirmed"), "primary")}
              {iconBtn(() => handleCancel(id), "x", "إلغاء الطلب", "text-ink-2 hover:text-warning")}
            </div>
          );
        }
        if (status === "confirmed") {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {btn("بدء التحضير", "box", () => handleStatusChange(id, "preparing"))}
              {iconBtn(() => handleCancel(id), "x", "إلغاء الطلب", "text-ink-2 hover:text-warning")}
            </div>
          );
        }
        if (status === "preparing") {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {btn("جاهز للتسليم", "checkCircle", () => handleStatusChange(id, "ready"), "success")}
              {iconBtn(() => handleCancel(id), "x", "إلغاء الطلب", "text-ink-2 hover:text-warning")}
            </div>
          );
        }
        if (status === "ready") {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {btn("تسليم الطلب", "truck", () => handleStatusChange(id, "delivered"), "success")}
            </div>
          );
        }
        if (status === "delivered") {
          return <span className="text-xs font-medium text-success inline-flex items-center gap-1"><Icon name="check" size={13} /> تم التسليم</span>;
        }
        if (status === "cancelled") {
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-medium text-danger inline-flex items-center gap-1"><Icon name="x" size={13} /> ملغي</span>
              {iconBtn(() => handleDelete(id), "trash", "حذف الطلب")}
            </div>
          );
        }
        return null;
      },
    },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Icon name="search" size={16} className="absolute inset-y-0 end-3.5 my-auto text-muted pointer-events-none" />
          <input
            className="w-full pe-10 ps-3.5 py-2 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            placeholder="ابحث عن طلب..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <div className="flex gap-2">
          <Button icon="search" onClick={handleSearch}>بحث</Button>
          {searchInput && (
            <Button variant="ghost" icon="x" onClick={clearSearch}>مسح</Button>
          )}
        </div>

        <select
          className="px-3 py-2 bg-surface border border-rule rounded-md text-sm text-ink-2 focus:outline-none focus:ring-2 focus:ring-accent/40"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">جميع الحالات</option>
          {Object.entries(ORDER_STATUS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        <Button variant="outline" icon="refresh" onClick={refreshOrders}>تحديث</Button>
      </div>

      <DataTable
        columns={columns}
        rows={orders}
        loading={loading}
        error={error}
        onRetry={refreshOrders}
        emptyText="لا توجد طلبات"
      />
      <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />
    </>
  );
}

function FlatOrderForm() {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_address: "",
    notes: "",
    delivery_fee: 0,
  });
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const searchProducts = async (term) => {
    if (term.length < 2) {
      setResults([]);
      return;
    }
    try {
      const token = getToken();
      const response = await fetch(
        `${API_URL}/api/products?search=${encodeURIComponent(term)}&limit=10`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      setResults(data?.products || []);
    } catch {
      setResults([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("أضف منتجات إلى الطلب");
      return;
    }
    if (!form.customer_name.trim()) {
      toast.error("اسم العميل مطلوب");
      return;
    }

    setLoading(true);
    try {
      // Optional fields are always sent with a default — never omitted.
      const payload = withDefaults(
        {
          customer_name: form.customer_name.trim(),
          customer_phone: form.customer_phone,
          customer_address: form.customer_address,
          notes: form.notes,
          delivery_fee: Number(form.delivery_fee) || 0,
          items: items.map((item) => ({
            product_id: item.product_id,
            product_name: item.product_name,
            quantity: item.quantity,
          })),
        },
        { customer_phone: "", customer_address: "", notes: "", delivery_fee: 0 }
      );

      const response = await fetch(`${API_URL}/api/orders/flat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "فشل إنشاء الطلب");

      toast.success("تم إنشاء الطلب اليدوي بنجاح");
      setForm({ customer_name: "", customer_phone: "", customer_address: "", notes: "", delivery_fee: 0 });
      setItems([]);
    } catch (err) {
      toast.error(toErrorMessage(err, "فشلت العملية"));
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeScan = async (code) => {
    try {
      const token = getToken();
      const response = await fetch(
        `${API_URL}/api/barcode?barcode=${encodeURIComponent(code)}&action=pos-add`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      if (data.success && data.data?.product) {
        const product = data.data.product;
        addProduct({ id: product.id, name: product.name, barcode: product.barcode });
        toast.success(`تم إضافة ${product.name}`);
      } else {
        toast.error("المنتج غير موجود");
      }
    } catch (error) {
      toast.error(toErrorMessage(error, "فشل البحث عن المنتج"));
    }
  };

  const addProduct = (product) => {
    const existing = items.find((i) => i.product_id === product.id);
    if (existing) {
      setItems(items.map((i) => (i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i)));
    } else {
      setItems([...items, { product_id: product.id, product_name: product.name, quantity: 1 }]);
    }
  };

  const removeItem = (index) => setItems(items.filter((_, i) => i !== index));
  const updateQuantity = (index, qty) => {
    if (qty < 1) return;
    const newItems = [...items];
    newItems[index].quantity = qty;
    setItems(newItems);
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="اسم العميل" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} required />
          <Input label="رقم الهاتف" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} placeholder="+216XXXXXXXX" />
          <Input label="العنوان" value={form.customer_address} onChange={(e) => setForm({ ...form, customer_address: e.target.value })} />
          <Input label="رسوم التوصيل (د.ت)" type="number" step="0.001" value={form.delivery_fee} onChange={(e) => setForm({ ...form, delivery_fee: parseFloat(e.target.value) || 0 })} />
        </div>

        <div>
          <Input label="ملاحظات" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>

        <div className="relative">
          <BarcodeInput onScan={handleBarcodeScan} placeholder="امسح الباركود لإضافة منتج..." className="max-w-full" />
          <div className="mt-2">
            <input
              type="text"
              placeholder="أو اكتب اسم المنتج للبحث..."
              value={searchTerm}
              onChange={(e) => {
                const v = e.target.value;
                setSearchTerm(v);
                searchProducts(v);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onBlur={() => setTimeout(() => setShowResults(false), 200)}
              className="w-full px-3.5 py-2.5 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            />
            {showResults && searchTerm.length >= 2 && results.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-surface border border-rule rounded-md shadow-md max-h-48 overflow-y-auto">
                {results.map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addProduct({ id: p.id, name: p.name })}
                    className="w-full text-start px-4 py-2.5 hover:bg-surface-2 text-sm text-ink-2 border-b border-rule-soft last:border-0 transition-colors flex justify-between items-center gap-2"
                  >
                    <span className="truncate">{p.name}</span>
                    <span className="text-xs text-muted shrink-0">مخزون: {p.current_stock || 0}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div className="border border-rule rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-2">
                <tr>
                  <th className="px-4 py-2 text-xs font-semibold text-muted text-start">المنتج</th>
                  <th className="px-4 py-2 text-xs font-semibold text-muted text-end">الكمية</th>
                  <th className="px-4 py-2 text-xs font-semibold text-muted" />
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx} className="border-t border-rule-soft">
                    <td className="px-4 py-2.5 text-ink-2 text-start">{item.product_name}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5 justify-end">
                        <button type="button" onClick={() => updateQuantity(idx, item.quantity - 1)} aria-label="تقليل" className="w-7 h-7 rounded bg-sunken flex items-center justify-center text-ink-2 hover:bg-rule transition-colors">
                          <Icon name="minus" size={13} />
                        </button>
                        <span className="w-8 text-center font-semibold tabular">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(idx, item.quantity + 1)} aria-label="زيادة" className="w-7 h-7 rounded bg-sunken flex items-center justify-center text-ink-2 hover:bg-rule transition-colors">
                          <Icon name="plus" size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <button type="button" onClick={() => removeItem(idx)} aria-label="إزالة" className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors">
                        <Icon name="trash" size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-rule">
          <span className="text-sm text-ink-2">
            عدد المنتجات: <span className="font-semibold text-ink">{items.length}</span>
            <span className="mx-1 text-muted">·</span>
            إجمالي القطع: <span className="font-semibold text-ink">{items.reduce((sum, i) => sum + i.quantity, 0)}</span>
          </span>
          <Button type="submit" variant="success" icon="check" loading={loading} disabled={items.length === 0 || !form.customer_name} className="min-w-[160px]">
            {loading ? "جاري..." : "إنشاء الطلب"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
