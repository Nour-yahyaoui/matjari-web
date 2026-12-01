"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Sales.jsx
import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "@/lib/router";
import { queryClient } from "@/lib/queryClient";
import PageHeader from "../components/UI/PageHeader";
import Card from "../components/UI/Card";
import Button from "../components/UI/Button";
import DataTable from "../components/UI/DataTable";
import Pagination from "../components/UI/Pagination";
import { Input } from "../components/UI/Field";
import Icon from "../components/UI/Icon";
import Bidi from "../components/UI/Bidi";
import toast from "../lib/toast";
import { usePagination } from "../hooks/usePagination";
import { formatMoney, formatDateTime } from "../lib/format";
import { toErrorMessage } from "../lib/payload";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "https://matjari-backend.vercel.app";
const getToken = () => localStorage.getItem("pos_token");

async function apiCall(endpoint, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
}

const getProducts = (params) =>
  apiCall(`/api/products?${new URLSearchParams(params).toString()}`);
const getSales = (params) =>
  apiCall(`/api/sales?${new URLSearchParams(params).toString()}`);
const createSale = (data) =>
  apiCall("/api/sales", { method: "POST", body: JSON.stringify(data) });
const deleteSale = (id) => apiCall(`/api/sales/${id}`, { method: "DELETE" });

async function scanBarcode(barcode) {
  const token = getToken();
  const response = await fetch(
    `${API_URL}/api/barcode?barcode=${encodeURIComponent(barcode)}&action=pos-add`,
    { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } }
  );
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Failed to scan barcode");
  }
  return response.json();
}

export default function Sales() {
  const [tab, setTab] = useState("pos");

  return (
    <>
      <PageHeader title="المبيعات" subtitle="نقطة البيع وسجل عمليات البيع" icon="cart" />

      <div className="flex gap-2 mb-4 flex-wrap">
        <TabButton active={tab === "pos"} onClick={() => setTab("pos")} icon="cart" label="نقطة البيع" />
        <TabButton active={tab === "history"} onClick={() => setTab("history")} icon="watch" label="سجل المبيعات" />
      </div>

      {tab === "pos" ? <PosPanel /> : <SalesHistory />}
    </>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
        active
          ? "bg-accent text-accent-fg shadow-sm"
          : "bg-surface text-ink-2 border border-rule hover:bg-surface-2"
      }`}
    >
      <Icon name={icon} size={15} /> {label}
    </button>
  );
}

function PosPanel() {
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const barcodeInputRef = useRef(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    barcodeInputRef.current?.focus();
  }, []);

  // Auto-scan a barcode passed via the header quick search (?scan=...).
  useEffect(() => {
    const code = searchParams.get("scan");
    if (!code) return;
    const t = setTimeout(() => {
      setBarcodeInput(code);
      scanLookupMut.mutate(code);
    }, 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const refocus = () => setTimeout(() => barcodeInputRef.current?.focus(), 60);

  const { data: searchResults } = useAppQuery({
    queryKey: ["product-search-pos", searchTerm],
    queryFn: () => getProducts({ search: searchTerm, limit: 10 }),
    enabled: searchTerm.length >= 2,
  });

  const addToCart = (product) => {
    if (!product || !product.id) {
      toast.error("منتج غير صالح");
      return;
    }
    const costPrice = Number(product.latest_cost_price) || Number(product.cost_price) || 0;
    if (costPrice <= 0) {
      toast.error(`المنتج «${product.name}» ليس له سعر شراء`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.id === product.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          barcode: product.barcode,
          cost_price: costPrice,
          selling_price: "",
          quantity: 1,
          stock: Number(product.current_stock) || 0,
        },
      ];
    });
    setSearchTerm("");
    setShowSearch(false);
    toast.success(`تمت إضافة ${product.name}`);
    refocus();
  };

  const updateSellingPrice = (id, newPrice) =>
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, selling_price: newPrice } : i)));

  const handleBarcodeScan = async () => {
    const code = barcodeInput.trim();
    if (!code) {
      toast.error("أدخل الباركود");
      refocus();
      return;
    }
    if (isScanning) return;
    setIsScanning(true);
    try {
      const data = await scanBarcode(code);
      if (!data.success) throw new Error(data.error || "المنتج غير موجود");
      const productData = data.data?.product || data.product || data.data;
      if (!productData || !productData.id) {
        toast.error("المنتج غير موجود");
        return;
      }
      const stock = Number(productData.current_stock) || Number(productData.total_stock) || 0;
      if (stock <= 0) {
        toast.error(`لا يوجد مخزون للمنتج «${productData.name}»`);
        return;
      }
      addToCart({
        id: productData.id,
        name: productData.name,
        barcode: productData.barcode || code,
        latest_cost_price: productData.cost_price || productData.latest_cost_price || 0,
        current_stock: stock,
      });
      setBarcodeInput("");
      refocus();
    } catch (error) {
      toast.error(error.message || "فشل البحث");
      setBarcodeInput("");
      refocus();
    } finally {
      setIsScanning(false);
    }
  };

  const updateQty = (id, quantity) => {
    if (quantity < 1) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      refocus();
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
    refocus();
  };

  const total = cart.reduce(
    (sum, item) => sum + (parseFloat(item.selling_price) || 0) * item.quantity,
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const allHavePrice = cart.every((item) => parseFloat(item.selling_price) > 0);

  const checkoutMut = useAppMutation({
    mutationFn: async () => {
      if (cart.length === 0) throw new Error("السلة فارغة");
      for (const item of cart) {
        const price = parseFloat(item.selling_price);
        if (!price || price <= 0) {
          throw new Error(`الرجاء إدخال سعر البيع للمنتج «${item.name}»`);
        }
      }
      const results = [];
      for (const item of cart) {
        const result = await createSale({
          product_id: item.id,
          quantity: item.quantity,
          selling_price: parseFloat(item.selling_price),
        });
        results.push(result);
      }
      return results.length;
    },
    onSuccess: (count) => {
      toast.success(`تم تسجيل ${count} عملية بيع`);
      setCart([]);
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      refocus();
    },
    onError: (e) => {
      toast.error(toErrorMessage(e, "فشلت عملية البيع"));
      refocus();
    },
  });

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleBarcodeScan();
    }
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-4">
      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1.5">
          <Icon name="barcode" size={13} className="inline me-1" /> مسح الباركود
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Icon
              name="barcode"
              size={16}
              className="absolute inset-y-0 start-3.5 my-auto text-muted pointer-events-none"
            />
            <input
              ref={barcodeInputRef}
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 150)}
              placeholder="أدخل الباركود..."
              className="w-full px-10 py-2.5 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            />
          </div>
          <Button onClick={handleBarcodeScan} loading={isScanning} icon="search">
            بحث
          </Button>
        </div>

        {showSearch && searchTerm.length >= 2 && searchResults?.products?.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-surface border border-rule rounded-md shadow-md max-h-48 overflow-y-auto">
            {searchResults.products.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="w-full text-start px-4 py-2.5 hover:bg-surface-2 text-sm text-ink-2 border-b border-rule-soft last:border-0 transition-colors flex justify-between items-center gap-2"
              >
                <span className="truncate">{p.name}</span>
                <span className="text-xs text-muted shrink-0">
                  مخزون: {p.current_stock || 0}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule">
              <th className="px-3 py-2 text-xs font-semibold text-muted text-start">المنتج</th>
              <th className="px-3 py-2 text-xs font-semibold text-muted text-end">سعر الشراء</th>
              <th className="px-3 py-2 text-xs font-semibold text-end min-w-[130px]">
                <span className="text-success">سعر البيع *</span>
                <span className="block text-[10px] text-muted">(أدخل السعر)</span>
              </th>
              <th className="px-3 py-2 text-xs font-semibold text-muted text-end">الكمية</th>
              <th className="px-3 py-2 text-xs font-semibold text-muted text-end">الإجمالي</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {cart.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-xs text-muted">
                  <Icon name="barcode" size={26} className="mx-auto mb-2 block text-muted" />
                  امسح باركود أو ابحث عن منتج
                </td>
              </tr>
            )}
            {cart.map((item) => {
              const price = parseFloat(item.selling_price) || 0;
              const hasPrice = price > 0;
              return (
                <tr key={item.id} className="border-b border-rule-soft last:border-0">
                  <td className="px-3 py-2.5 text-ink-2 text-start">
                    <span className="font-medium">{item.name}</span>
                    {item.barcode && (
                      <span className="text-[10px] text-muted block tabular">
                        <Bidi text={item.barcode} />
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-muted text-xs tabular">
                    {formatMoney(item.cost_price)} د.ت
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col items-end gap-0.5">
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        value={item.selling_price}
                        onChange={(e) => updateSellingPrice(item.id, e.target.value)}
                        onBlur={refocus}
                        aria-label={`سعر البيع ${item.name}`}
                        className={`w-24 px-2 py-1 border rounded text-sm text-ink tabular focus:outline-none focus:ring-2 focus:ring-accent/40 ${
                          hasPrice
                            ? "bg-success-soft border-success/40"
                            : "bg-danger-soft border-danger/40"
                        }`}
                        placeholder="السعر"
                      />
                      {!hasPrice && (
                        <span className="text-[9px] text-danger">مطلوب</span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        aria-label="تقليل الكمية"
                        className="w-7 h-7 rounded bg-sunken flex items-center justify-center text-ink-2 hover:bg-rule transition-colors"
                      >
                        <Icon name="minus" size={13} />
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQty(item.id, Number(e.target.value))}
                        className="w-12 text-center bg-surface border border-rule rounded text-xs py-1 text-ink tabular focus:outline-none focus:ring-2 focus:ring-accent/40"
                        min="1"
                      />
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded bg-sunken flex items-center justify-center text-ink-2 hover:bg-rule transition-colors"
                      >
                        <Icon name="plus" size={13} />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-ink tabular text-end">
                    {hasPrice ? `${formatMoney(price * item.quantity)} د.ت` : "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label="إزالة"
                      className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-rule pt-4 gap-3">
        <div className="text-sm text-ink-2">
          <span>عدد المنتجات: </span>
          <span className="font-semibold text-ink">{cart.length}</span>
          <span className="mx-1 text-muted">·</span>
          <span>إجمالي القطع: </span>
          <span className="font-semibold text-ink">{totalItems}</span>
          <span className="mx-1 text-muted">·</span>
          <span>الإجمالي: </span>
          <span className="text-lg font-semibold text-accent tabular">
            {formatMoney(total)} د.ت
          </span>
          {!allHavePrice && cart.length > 0 && (
            <span className="ms-3 text-xs text-danger inline-flex items-center gap-1">
              <Icon name="alert" size={13} /> أدخل سعر البيع لجميع المنتجات
            </span>
          )}
        </div>
        <Button
          variant="success"
          icon="check"
          disabled={cart.length === 0 || checkoutMut.isPending || !allHavePrice}
          loading={checkoutMut.isPending}
          onClick={() => checkoutMut.mutate()}
          className="min-w-[140px]"
        >
          {checkoutMut.isPending ? "جاري..." : "إتمام البيع"}
        </Button>
      </div>
    </Card>
  );
}

function SalesHistory() {
  const { page, limit, offset, goToPage } = usePagination(10);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data, isLoading, isError, error, refetch } = useAppQuery({
    queryKey: ["sales", limit, offset, startDate, endDate],
    queryFn: () =>
      getSales({
        limit,
        offset,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const deleteMut = useAppMutation({
    mutationFn: deleteSale,
    onSuccess: () => {
      toast.success("تم حذف البيع");
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشل")),
  });

  const sales = data?.sales || [];
  const total = data?.total ?? sales.length;

  const columns = [
    { key: "product_name", header: "المنتج", align: "left", render: (r) => r.product_name || "—" },
    { key: "quantity_sold", header: "الكمية", numeric: true, render: (r) => r.quantity_sold || 0 },
    {
      key: "selling_price",
      header: "سعر البيع",
      numeric: true,
      render: (r) => `${formatMoney(r.selling_price)} د.ت`,
    },
    {
      key: "total",
      header: "الإجمالي",
      numeric: true,
      render: (r) => `${formatMoney((Number(r.quantity_sold) || 0) * Number(r.selling_price))} د.ت`,
    },
    { key: "sold_at", header: "التاريخ", align: "left", render: (r) => formatDateTime(r.sold_at) },
    {
      key: "actions",
      header: "",
      align: "left",
      render: (r) => (
        <button
          onClick={() => {
            if (confirm("هل أنت متأكد؟")) deleteMut.mutate(r.id);
          }}
          aria-label="حذف"
          className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors"
        >
          <Icon name="trash" size={15} />
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <Input label="من تاريخ" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="max-w-xs" />
        <Input label="إلى تاريخ" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="max-w-xs" />
      </div>

      <DataTable
        columns={columns}
        rows={sales}
        loading={isLoading}
        error={isError ? toErrorMessage(error, "فشل تحميل المبيعات") : null}
        onRetry={() => refetch()}
        emptyText="لا توجد مبيعات"
      />
      <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />
    </>
  );
}
