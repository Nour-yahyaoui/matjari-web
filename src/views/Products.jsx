"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Products.jsx
import { useState } from "react";
import { queryClient } from "@/lib/queryClient";
import PageHeader from "../components/UI/PageHeader";
import Card from "../components/UI/Card";
import Button from "../components/UI/Button";
import DataTable from "../components/UI/DataTable";
import Pagination from "../components/UI/Pagination";
import Modal from "../components/UI/Modal";
import { Input } from "../components/UI/Field";
import BarcodeInput from "../components/UI/BarcodeInput";
import Icon from "../components/UI/Icon";
import Bidi from "../components/UI/Bidi";
import toast from "../lib/toast";
import { usePagination } from "../hooks/usePagination";
import { formatMoney } from "../lib/format";
import { withDefaults, toErrorMessage } from "../lib/payload";
import { useSearchParams } from "@/lib/router";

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
const createProduct = (data) =>
  apiCall("/api/products", { method: "POST", body: JSON.stringify(data) });
const updateProduct = (id, data) =>
  apiCall(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(data) });
const deleteProduct = (id) => apiCall(`/api/products/${id}`, { method: "DELETE" });

async function scanBarcode(barcode) {
  const token = getToken();
  const response = await fetch(
    `${API_URL}/api/barcode?barcode=${encodeURIComponent(barcode)}&action=search`,
    { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } }
  );
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Failed to scan barcode");
  }
  return response.json();
}

const EMPTY_FORM = {
  name: "",
  cost_price: "",
  initial_quantity: "",
  barcode: "",
  category: "",
  min_stock_alert: "5",
};

// Optional fields always sent with a default so the backend never sees a
// missing key: barcode/category as "", min_stock_alert as 5.
const DEFAULTS = {
  barcode: "",
  category: "",
  min_stock_alert: 5,
};

export default function Products() {
  const { page, limit, offset, goToPage } = usePagination(10);
  const [searchParams] = useSearchParams();
  const headerSearch = searchParams.get("search") || "";
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading, isError, error, refetch } = useAppQuery({
    queryKey: ["products", limit, offset, headerSearch],
    queryFn: () => getProducts({ limit, offset, search: headerSearch || undefined }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  const createMut = useAppMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      toast.success("تمت إضافة المنتج");
      invalidate();
      closeModal();
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشلت العملية")),
  });

  const updateMut = useAppMutation({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: () => {
      toast.success("تم تحديث المنتج");
      invalidate();
      closeModal();
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشلت العملية")),
  });

  const deleteMut = useAppMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("تم حذف المنتج");
      invalidate();
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشلت العملية")),
  });

  const scanLookupMut = useAppMutation({
    mutationFn: async (code) => {
      const data = await scanBarcode(code);
      if (data.success && data.data?.product) return data.data.product;
      return null;
    },
    onSuccess: (product, code) => {
      if (product) {
        openEdit(product);
        toast.success(`تم العثور على «${product.name}»`);
      } else {
        setEditing(null);
        setForm({ ...EMPTY_FORM, barcode: code });
        setModalOpen(true);
        toast.info("منتج جديد، أكمل بياناته");
      }
    },
    onError: () => toast.error("فشل البحث عن المنتج"),
  });

  const handleScan = (code) => {
    if (modalOpen) {
      setForm((f) => ({ ...f, barcode: code }));
      return;
    }
    scanLookupMut.mutate(code);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name || "",
      cost_price: product.latest_cost_price || product.cost_price || "",
      initial_quantity: product.current_stock || product.initial_quantity || "0",
      barcode: product.barcode || "",
      category: product.category || "",
      min_stock_alert: product.min_stock_alert || "5",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = withDefaults(
      {
        name: form.name.trim(),
        cost_price: Number(form.cost_price),
        initial_quantity: Number(form.initial_quantity) || 0,
        barcode: form.barcode,
        category: form.category,
        min_stock_alert: Number(form.min_stock_alert),
      },
      DEFAULTS
    );
    if (editing) updateMut.mutate({ id: editing.id, data: payload })
    else createMut.mutate(payload);
  };

  const products = data?.products || [];
  const total = data?.total ?? products.length;

  const columns = [
    { key: "name", header: "المنتج", align: "left" },
    {
      key: "category",
      header: "التصنيف",
      align: "left",
      render: (r) => r.category || "—",
    },
    {
      key: "barcode",
      header: "الباركود",
      align: "left",
      render: (r) => (r.barcode ? <Bidi text={r.barcode} className="tabular" /> : "—"),
    },
    {
      key: "latest_cost_price",
      header: "سعر الشراء",
      numeric: true,
      render: (r) => `${formatMoney(r.latest_cost_price)} د.ت`,
    },
    { key: "current_stock", header: "الكمية", numeric: true },
    {
      key: "actions",
      header: "",
      align: "left",
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => openEdit(r)}
            aria-label="تعديل"
            className="text-ink-2 hover:text-accent rounded-md p-1.5 hover:bg-sunken transition-colors"
          >
            <Icon name="pencil" size={16} />
          </button>
          <button
            onClick={() => {
              if (confirm(`هل أنت متأكد من حذف المنتج «${r.name}»؟`)) {
                deleteMut.mutate(r.id);
              }
            }}
            aria-label="حذف"
            className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors"
          >
            <Icon name="trash" size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="المنتجات"
        subtitle="إدارة قائمة المنتجات والأسعار والتصنيفات"
        icon="laptop"
        action={
          <Button icon="plus" onClick={openCreate}>
            إضافة منتج
          </Button>
        }
      />

      <Card className="p-4">
        <BarcodeInput
          onScan={handleScan}
          className="max-w-sm"
          placeholder="امسح باركود منتج للإضافة أو التعديل..."
        />
      </Card>

      <DataTable
        columns={columns}
        rows={products}
        loading={isLoading}
        error={isError ? toErrorMessage(error, "فشل تحميل المنتجات") : null}
        onRetry={() => refetch()}
        emptyText="لا توجد منتجات"
        emptyAction={
          <Button icon="plus" onClick={openCreate}>
            إضافة أول منتج
          </Button>
        }
      />
      <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "تعديل منتج" : "إضافة منتج"}
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              loading={createMut.isPending || updateMut.isPending}
            >
              حفظ
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="اسم المنتج"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="الباركود"
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
          />
          <Input
            label="التصنيف"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="مثلاً: إلكترونيات، ملابس، أدوات..."
          />
          <Input
            label="سعر الشراء (د.ت)"
            type="number"
            step="0.001"
            value={form.cost_price}
            onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
            required
          />
          <Input
            label="الكمية الأولية"
            type="number"
            value={form.initial_quantity}
            onChange={(e) => setForm({ ...form, initial_quantity: e.target.value })}
            required
          />
          <Input
            label="حد الإنذار الأدنى"
            type="number"
            value={form.min_stock_alert}
            onChange={(e) => setForm({ ...form, min_stock_alert: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
