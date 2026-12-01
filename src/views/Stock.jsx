"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Stock.jsx
import { useState, useEffect } from "react";
import { queryClient } from "@/lib/queryClient";
import PageHeader from "../components/UI/PageHeader";
import { KpiCard } from "../components/UI/Card";
import Button from "../components/UI/Button";
import DataTable from "../components/UI/DataTable";
import Pagination from "../components/UI/Pagination";
import Modal from "../components/UI/Modal";
import { Input, Select } from "../components/UI/Field";
import Icon from "../components/UI/Icon";
import toast from "../lib/toast";
import { usePagination } from "../hooks/usePagination";
import { formatMoney, formatDate } from "../lib/format";
import { DAMAGE_REASONS, DAMAGE_REASON_STYLE, MOVEMENT_TYPES } from "../lib/constants";
import { withDefaults, toErrorMessage } from "../lib/payload";
import {
  getStock,
  addStock,
  reportDamage,
  getDamageList,
  getProducts,
  getStockMovements,
} from "../api/endpoints";

export default function Stock() {
  const [tab, setTab] = useState("stock");
  const stockPg = usePagination(10);
  const damagePg = usePagination(10);
  const movementsPg = usePagination(10);

  const [addModal, setAddModal] = useState(false);
  const [damageModal, setDamageModal] = useState(false);

  const [stockForm, setStockForm] = useState({
    productSearch: "",
    product_id: "",
    cost_price: "",
    quantity: "",
    supplier: "",
    invoice_ref: "",
  });
  const [damageForm, setDamageForm] = useState({
    productSearch: "",
    product_id: "",
    quantity: "",
    reason: "damaged",
    notes: "",
  });

  const [debouncedStockSearch, setDebouncedStockSearch] = useState("");
  const [debouncedDamageSearch, setDebouncedDamageSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedStockSearch(stockForm.productSearch), 300);
    return () => clearTimeout(t);
  }, [stockForm.productSearch]);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedDamageSearch(damageForm.productSearch), 300);
    return () => clearTimeout(t);
  }, [damageForm.productSearch]);

  const { data: stockData, isLoading: stockLoading, isError: stockError, error: stockErr, refetch: refetchStock } = useAppQuery({
    queryKey: ["stock", stockPg.limit, stockPg.offset],
    queryFn: () => getStock({ limit: stockPg.limit, offset: stockPg.offset }),
    enabled: tab === "stock",
  });
  const { data: damageData, isLoading: damageLoading, isError: damageError, error: damageErr, refetch: refetchDamage } = useAppQuery({
    queryKey: ["damage-list", damagePg.limit, damagePg.offset],
    queryFn: () => getDamageList({ limit: damagePg.limit, offset: damagePg.offset }),
    enabled: tab === "damage",
  });
  const { data: movementsData, isLoading: movementsLoading, isError: movementError, error: movementErr, refetch: refetchMovements } = useAppQuery({
    queryKey: ["stock-movements", movementsPg.limit, movementsPg.offset],
    queryFn: () => getStockMovements({ limit: movementsPg.limit, offset: movementsPg.offset }),
    enabled: tab === "movements",
  });

  const { data: searchResultsStock } = useAppQuery({
    queryKey: ["products-search-stock", debouncedStockSearch],
    queryFn: () => getProducts({ search: debouncedStockSearch, limit: 10 }),
    enabled: debouncedStockSearch.length >= 1,
  });
  const { data: searchResultsDamage } = useAppQuery({
    queryKey: ["products-search-damage", debouncedDamageSearch],
    queryFn: () => getProducts({ search: debouncedDamageSearch, limit: 10 }),
    enabled: debouncedDamageSearch.length >= 1,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["stock"] });
    queryClient.invalidateQueries({ queryKey: ["damage-list"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
  };

  const addStockMut = useAppMutation({
    mutationFn: addStock,
    onSuccess: () => {
      toast.success("تمت إضافة المخزون بنجاح");
      invalidateAll();
      setAddModal(false);
      setStockForm({ productSearch: "", product_id: "", cost_price: "", quantity: "", supplier: "", invoice_ref: "" });
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشلت العملية")),
  });

  const damageMut = useAppMutation({
    mutationFn: reportDamage,
    onSuccess: () => {
      toast.success("تم تسجيل التلف بنجاح");
      invalidateAll();
      setDamageModal(false);
      setDamageForm({ productSearch: "", product_id: "", quantity: "", reason: "damaged", notes: "" });
    },
    onError: (e) => toast.error(toErrorMessage(e, "فشلت العملية")),
  });

  const stockItems = stockData?.batches || [];
  const stockTotal = stockData?.total ?? 0;
  const damageItems = damageData?.losses || [];
  const damageTotal = damageData?.total ?? 0;
  const damageSummary = damageData?.summary || {};
  const movements = movementsData?.movements || [];

  const stockColumns = [
    { key: "product_name", header: "المنتج", align: "left" },
    { key: "cost_price", header: "سعر الشراء", numeric: true, render: (r) => `${formatMoney(r.cost_price)} د.ت` },
    { key: "current_quantity", header: "الكمية المتاحة", numeric: true },
    { key: "initial_quantity", header: "الكمية الأولية", numeric: true },
    { key: "supplier", header: "المورد", align: "left", render: (r) => r.supplier || "—" },
    { key: "date_received", header: "تاريخ الاستلام", align: "left", render: (r) => formatDate(r.date_received) },
  ];

  const damageColumns = [
    { key: "product_name", header: "المنتج", align: "left" },
    { key: "quantity", header: "الكمية", numeric: true },
    {
      key: "reason",
      header: "السبب",
      align: "left",
      render: (r) => {
        const found = DAMAGE_REASONS.find((opt) => opt.key === r.reason);
        return (
          <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
            DAMAGE_REASON_STYLE[r.reason] || DAMAGE_REASON_STYLE.other
          }`}>
            {found ? found.label : r.reason}
          </span>
        );
      },
    },
    { key: "cost_price", header: "سعر الشراء", numeric: true, render: (r) => `${formatMoney(r.cost_price)} د.ت` },
    { key: "total_cost", header: "التكلفة الإجمالية", numeric: true, render: (r) => `${formatMoney((Number(r.quantity) || 0) * Number(r.cost_price))} د.ت` },
    { key: "occurred_at", header: "التاريخ", align: "left", render: (r) => formatDate(r.occurred_at) },
  ];

  const movementsColumns = [
    { key: "product_name", header: "المنتج", align: "left" },
    { key: "movement_type", header: "النوع", align: "left", render: (r) => MOVEMENT_TYPES[r.movement_type] || r.movement_type },
    {
      key: "quantity_change",
      header: "الكمية",
      numeric: true,
      render: (r) => {
        const val = Number(r.quantity_change || 0);
        return (
          <span className={val > 0 ? "text-success" : "text-danger"}>
            {val > 0 ? "+" : ""}{val}
          </span>
        );
      },
    },
    { key: "cost_price", header: "سعر الشراء", numeric: true, render: (r) => `${formatMoney(r.cost_price)} د.ت` },
    { key: "notes", header: "ملاحظات", align: "left" },
    { key: "created_at", header: "التاريخ", align: "left", render: (r) => formatDate(r.created_at) },
  ];

  return (
    <>
      <PageHeader
        title="المخزون"
        subtitle="إدارة دفعات المخزون والتالف والحركات"
        icon="boxes"
        action={
          <div className="flex gap-2 flex-wrap">
            <Button variant="success" icon="plus" onClick={() => setAddModal(true)}>إضافة مخزون</Button>
            <Button variant="danger" icon="alert" onClick={() => setDamageModal(true)}>تسجيل تلف</Button>
          </div>
        }
      />

      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { t: "stock", icon: "boxes", label: "دفعات المخزون" },
          { t: "damage", icon: "alert", label: "سجل التالف" },
          { t: "movements", icon: "clock", label: "حركات المخزون" },
        ].map((item) => (
          <button
            key={item.t}
            onClick={() => setTab(item.t)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
              tab === item.t
                ? "bg-accent text-accent-fg shadow-sm"
                : "bg-surface text-ink-2 border border-rule hover:bg-surface-2"
            }`}
          >
            <Icon name={item.icon} size={15} /> {item.label}
          </button>
        ))}
      </div>

      {tab === "damage" && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <KpiCard label="إجمالي التالف" value={damageSummary.total_count || 0} icon="list" iconBg="bg-sunken" iconColor="text-ink-2" />
          <KpiCard label="الكمية المفقودة" value={damageSummary.total_quantity || 0} icon="box" iconBg="bg-info-soft" iconColor="text-info" />
          <KpiCard label="التكلفة الإجمالية" value={`${formatMoney(damageSummary.total_cost)} د.ت`} icon="money" iconBg="bg-warning-soft" iconColor="text-warning" />
          <KpiCard label="تالف" value={damageSummary.damaged || 0} icon="alert" iconBg="bg-warning-soft" iconColor="text-warning" />
          <KpiCard label="مسروق" value={damageSummary.stolen || 0} icon="lock" iconBg="bg-danger-soft" iconColor="text-danger" />
        </div>
      )}

      {tab === "stock" && (
        <>
          <DataTable columns={stockColumns} rows={stockItems} loading={stockLoading} error={stockError ? toErrorMessage(stockErr, "فشل تحميل المخزون") : null} onRetry={refetchStock} emptyText="لا توجد دفعات مخزون" />
          <Pagination page={stockPg.page} limit={stockPg.limit} total={stockTotal} onPageChange={stockPg.goToPage} />
        </>
      )}

      {tab === "damage" && (
        <>
          <DataTable columns={damageColumns} rows={damageItems} loading={damageLoading} error={damageError ? toErrorMessage(damageErr, "فشل تحميل سجل التالف") : null} onRetry={refetchDamage} emptyText="لا توجد سجلات تلف" />
          <Pagination page={damagePg.page} limit={damagePg.limit} total={damageTotal} onPageChange={damagePg.goToPage} />
        </>
      )}

      {tab === "movements" && (
        <>
          <DataTable columns={movementsColumns} rows={movements} loading={movementsLoading} error={movementError ? toErrorMessage(movementErr, "فشل تحميل حركات المخزون") : null} onRetry={refetchMovements} emptyText="لا توجد حركات مخزون" />
          <Pagination page={movementsPg.page} limit={movementsPg.limit} total={movementsData?.total || 0} onPageChange={movementsPg.goToPage} />
        </>
      )}

      {/* Restock modal */}
      <Modal
        open={addModal}
        onClose={() => setAddModal(false)}
        title="إضافة مخزون جديد"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddModal(false)}>إلغاء</Button>
            <Button
              loading={addStockMut.isPending}
              onClick={() => {
                if (!stockForm.product_id) { toast.error("يرجى اختيار منتج"); return; }
                if (!stockForm.cost_price || Number(stockForm.cost_price) <= 0) { toast.error("سعر الشراء مطلوب"); return; }
                if (!stockForm.quantity || Number(stockForm.quantity) <= 0) { toast.error("الكمية مطلوبة"); return; }
                addStockMut.mutate(
                  withDefaults(
                    {
                      product_id: stockForm.product_id,
                      cost_price: Number(stockForm.cost_price),
                      quantity: Number(stockForm.quantity),
                      supplier: stockForm.supplier,
                      invoice_ref: stockForm.invoice_ref,
                    },
                    { supplier: "", invoice_ref: "" }
                  )
                );
              }}
            >
              حفظ المخزون
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <ProductSearch
            value={stockForm.productSearch}
            onChange={(v) => setStockForm({ ...stockForm, productSearch: v, product_id: "" })}
            results={searchResultsStock?.products || []}
            selectedId={stockForm.product_id}
            onSelect={(p) => setStockForm({ ...stockForm, productSearch: p.name, product_id: p.id })}
          />
          <Input label="سعر الشراء (د.ت)" type="number" step="0.001" value={stockForm.cost_price} onChange={(e) => setStockForm({ ...stockForm, cost_price: e.target.value })} required />
          <Input label="الكمية" type="number" value={stockForm.quantity} onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })} required />
          <Input label="المورد" value={stockForm.supplier} onChange={(e) => setStockForm({ ...stockForm, supplier: e.target.value })} />
          <Input label="رقم الفاتورة" value={stockForm.invoice_ref} onChange={(e) => setStockForm({ ...stockForm, invoice_ref: e.target.value })} />
        </div>
      </Modal>

      {/* Damage modal */}
      <Modal
        open={damageModal}
        onClose={() => setDamageModal(false)}
        title="تسجيل تلف أو فقدان"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDamageModal(false)}>إلغاء</Button>
            <Button
              variant="danger"
              loading={damageMut.isPending}
              onClick={() => {
                if (!damageForm.product_id) { toast.error("يرجى اختيار منتج"); return; }
                if (!damageForm.quantity || Number(damageForm.quantity) <= 0) { toast.error("الكمية مطلوبة"); return; }
                damageMut.mutate(
                  withDefaults(
                    {
                      product_id: damageForm.product_id,
                      quantity: Number(damageForm.quantity),
                      reason: damageForm.reason,
                      notes: damageForm.notes,
                    },
                    { notes: "" }
                  )
                );
              }}
            >
              حفظ
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <ProductSearch
            value={damageForm.productSearch}
            onChange={(v) => setDamageForm({ ...damageForm, productSearch: v, product_id: "" })}
            results={searchResultsDamage?.products || []}
            selectedId={damageForm.product_id}
            onSelect={(p) => setDamageForm({ ...damageForm, productSearch: p.name, product_id: p.id })}
          />
          <Input label="الكمية المفقودة أو التالفة" type="number" value={damageForm.quantity} onChange={(e) => setDamageForm({ ...damageForm, quantity: e.target.value })} required />
          <Select label="السبب" value={damageForm.reason} onChange={(e) => setDamageForm({ ...damageForm, reason: e.target.value })}>
            {DAMAGE_REASONS.map((opt) => (
              <option key={opt.key} value={opt.key}>{opt.label}</option>
            ))}
          </Select>
          <Input label="ملاحظات" value={damageForm.notes} onChange={(e) => setDamageForm({ ...damageForm, notes: e.target.value })} />
        </div>
      </Modal>
    </>
  );
}

function ProductSearch({ value, onChange, results, selectedId, onSelect }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink-2 mb-1.5">ابحث عن المنتج</label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="اكتب اسم المنتج..." />
      {value && !selectedId && results.length > 0 && (
        <ul className="mt-1 max-h-40 overflow-y-auto bg-surface border border-rule rounded-md shadow-md">
          {results.map((p) => (
            <li
              key={p.id}
              onClick={() => onSelect(p)}
              className="px-4 py-2.5 hover:bg-surface-2 cursor-pointer text-sm text-ink-2 border-b border-rule-soft last:border-0 flex justify-between"
            >
              <span>{p.name}</span>
              <span className="text-xs text-muted">مخزون: {p.current_stock || 0}</span>
            </li>
          ))}
        </ul>
      )}
      {selectedId && (
        <p className="text-xs text-success mt-1 inline-flex items-center gap-1">
          <Icon name="check" size={13} /> المنتج مختار: {value}
        </p>
      )}
    </div>
  );
}
