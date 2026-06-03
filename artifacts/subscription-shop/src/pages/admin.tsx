import { Link } from "wouter";
import {
  useListProducts,
  useGetStats,
  useListOrders,
  useDeleteProduct,
  useUpdateProduct,
  useCreateProduct,
  useUpdateOrderStatus,
  useDeleteOrder,
  getListProductsQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { SEO } from "@/components/SEO";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2, Pencil, Plus, X, BarChart3, Package, ShoppingCart, TrendingUp, Lock, LineChart as LineChartIcon } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

type Period = "today" | "week" | "month" | "all";

function filterByPeriod<T extends { createdAt: string }>(items: T[], period: Period): T[] {
  if (period === "all") return items;
  const now = new Date();
  const from = new Date(now);
  if (period === "today") { from.setHours(0, 0, 0, 0); }
  else if (period === "week") { from.setDate(now.getDate() - 7); }
  else if (period === "month") { from.setMonth(now.getMonth() - 1); }
  return items.filter((o) => new Date(o.createdAt) >= from);
}

const PERIOD_LABELS: Record<Period, string> = { today: "Сегодня", week: "Неделя", month: "Месяц", all: "Всё время" };

const STATUS_OPTIONS = [
  { value: "paid", label: "Оформлен заказ", color: "bg-green-100 text-green-700" },
  { value: "done", label: "Выполнен", color: "bg-blue-100 text-blue-700" },
  { value: "cancelled", label: "Отменён", color: "bg-red-100 text-red-700" },
];

function statusLabel(status: string) {
  return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
}
function statusColor(status: string) {
  return STATUS_OPTIONS.find((s) => s.value === status)?.color ?? "bg-muted text-muted-foreground";
}

const ADMIN_AUTH_KEY = "admin_auth";

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        sessionStorage.setItem(ADMIN_AUTH_KEY, "1");
        onSuccess();
      } else {
        const data = await res.json() as { error?: string };
        setError(data.error ?? "Неверный пароль");
      }
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Бот на Бульбе" className="h-24 w-24 object-contain mx-auto" />
          <h1 className="mt-2 text-2xl font-extrabold text-foreground">Бот на Бульбе</h1>
          <p className="mt-1 text-sm text-muted-foreground">Панель администратора</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Lock size={16} />
            <span className="text-sm font-medium">Введите пароль</span>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
            autoFocus
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Проверка..." : "Войти"}
          </button>
        </form>
        <p className="text-center mt-4 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">← На главную</Link>
        </p>
      </div>
    </div>
  );
}

type ProductForm = {
  name: string;
  description: string;
  price: string;
  brand: string;
  tier: string;
  features: string;
  popular: boolean;
  pricePerMonth: string;
  tariff: string;
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  brand: "claude",
  tier: "basic",
  features: "",
  popular: false,
  pricePerMonth: "",
  tariff: "",
};

function brandAccent(brand: string) {
  if (brand === "claude") return "bg-violet-100 text-violet-700";
  if (brand === "chatgpt") return "bg-emerald-100 text-emerald-700";
  return "bg-orange-100 text-orange-700";
}

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };
const TIER_LABELS: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(ADMIN_AUTH_KEY) === "1");

  return (
    <>
      <SEO
        title="Административная панель"
        description="Управление продуктами и заказами Бот на Бульбе."
        noindex={true}
      />
      {!authed ? <AdminLogin onSuccess={() => setAuthed(true)} /> : <AdminPanel />}
    </>
  );
}

function AdminPanel() {
  const { data: products, isLoading: productsLoading } = useListProducts();
  const { data: stats } = useGetStats();
  const { data: orders } = useListOrders();
  const deleteProduct = useDeleteProduct();
  const updateProduct = useUpdateProduct();
  const createProduct = useCreateProduct();
  const updateOrderStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"overview" | "products" | "orders" | "analytics">("overview");
  const [editId, setEditId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [orderPeriod, setOrderPeriod] = useState<Period>("all");
  const [overviewPeriod, setOverviewPeriod] = useState<Period>("all");
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);
  const [deleteOrderConfirm, setDeleteOrderConfirm] = useState<number | null>(null);
  const deleteOrder = useDeleteOrder();

  const filteredOrders = orders ? filterByPeriod(orders, orderPeriod) : [];

  // Overview stats computed client-side
  const overviewOrders = orders ? filterByPeriod(orders, overviewPeriod) : [];
  const overviewRevenue = overviewOrders
    .filter((o) => o.status === "done")
    .reduce((sum, o) => sum + Number(o.total), 0);
  const overviewDone = overviewOrders.filter((o) => o.status === "done").length;
  const overviewCancelled = overviewOrders.filter((o) => o.status === "cancelled").length;
  const overviewProductCounts: Map<number, { count: number; name: string }> = new Map();
  for (const order of overviewOrders.filter((o) => o.status === "done")) {
    for (const item of (order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>)) {
      const ex = overviewProductCounts.get(item.productId);
      if (ex) { ex.count += item.quantity; }
      else { overviewProductCounts.set(item.productId, { count: item.quantity, name: item.productName }); }
    }
  }
  const overviewPopular = Array.from(overviewProductCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 3)
    .map(([productId, data]) => ({ productId, productName: data.name, orderCount: data.count }));

  function invalidateProducts() {
    queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
  }

  function handleDeleteOrder(id: number) {
    deleteOrder.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          setDeleteOrderConfirm(null);
        },
        onError: () => setDeleteOrderConfirm(null),
      }
    );
  }

  function handleStatusChange(orderId: number, status: string) {
    setUpdatingStatus(orderId);
    updateOrderStatus.mutate(
      { id: orderId, data: { status } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() }),
        onSettled: () => setUpdatingStatus(null),
      }
    );
  }

  function openEdit(product: { id: number; name: string; description: string; price: number; brand: string; tier: string; features: string[]; popular: boolean; pricePerMonth: number | null; tariff: string | null }) {
    setEditId(product.id);
    setShowCreate(false);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      brand: product.brand,
      tier: product.tier,
      features: product.features.join("\n"),
      popular: product.popular,
      pricePerMonth: product.pricePerMonth != null ? String(product.pricePerMonth) : "",
      tariff: product.tariff ?? "",
    });
  }

  function openCreate() {
    setEditId(null);
    setShowCreate(true);
    setForm(emptyForm);
  }

  function closeForm() {
    setEditId(null);
    setShowCreate(false);
    setForm(emptyForm);
  }

  function handleSave() {
    const features = form.features.split("\n").map((s) => s.trim()).filter(Boolean);
    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      brand: form.brand,
      tier: form.tier,
      features,
      popular: form.popular,
      pricePerMonth: form.pricePerMonth ? parseFloat(form.pricePerMonth) : null,
      tariff: form.tariff || null,
    };

    setSaving(true);
    if (editId != null) {
      updateProduct.mutate(
        { id: editId, data: payload },
        {
          onSuccess: () => { invalidateProducts(); closeForm(); },
          onSettled: () => setSaving(false),
        }
      );
    } else {
      createProduct.mutate(
        { data: payload },
        {
          onSuccess: () => { invalidateProducts(); closeForm(); },
          onSettled: () => setSaving(false),
        }
      );
    }
  }

  function handleDelete(id: number) {
    deleteProduct.mutate(
      { id },
      { onSuccess: () => { invalidateProducts(); setDeleteConfirm(null); } }
    );
  }

  const isFormOpen = editId != null || showCreate;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <span className="flex items-center gap-2 select-none cursor-pointer">
                <img src="/logo.png" alt="Бот на Бульбе" className="h-9 w-9 object-contain" />
                <span className="font-extrabold text-xl tracking-tight text-foreground">Бот на Бульбе</span>
              </span>
            </Link>
            <span className="px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-xs font-bold">ADMIN</span>
          </div>
          <Link href="/">
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Перейти в магазин
            </button>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-foreground">Панель администратора</h1>
          <p className="text-muted-foreground mt-1">Управляйте товарами, просматривайте заказы и статистику</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border mb-8">
          {([
            { value: "overview", label: "Обзор", icon: BarChart3 },
            { value: "analytics", label: "Аналитика", icon: LineChartIcon },
            { value: "products", label: "Товары", icon: Package },
            { value: "orders", label: "Заказы", icon: ShoppingCart },
          ] as const).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                tab === value
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Period filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Статистика за: <span className="font-semibold text-foreground">{PERIOD_LABELS[overviewPeriod]}</span>
              </p>
              <div className="flex gap-1.5">
                {(["today", "week", "month", "all"] as Period[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setOverviewPeriod(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      overviewPeriod === p
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    }`}
                  >
                    {PERIOD_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Заказов" value={String(overviewOrders.length)} icon={ShoppingCart} />
              <StatCard label="Выручка (выполнен.)" value={`${Math.round(overviewRevenue)} BYN`} icon={TrendingUp} />
              <StatCard label="Выполнено" value={String(overviewDone)} icon={BarChart3} />
              <StatCard label="Отменено" value={String(overviewCancelled)} icon={Package} />
            </div>

            {overviewPopular.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-bold text-foreground mb-1">Популярные товары</h2>
                <p className="text-xs text-muted-foreground mb-4">По выполненным заказам за период</p>
                <div className="space-y-3">
                  {overviewPopular.map((p, i) => (
                    <div key={p.productId} className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{p.productName}</div>
                      </div>
                      <div className="text-sm text-muted-foreground">{p.orderCount} шт.</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {overviewOrders.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-bold text-foreground mb-4">Последние заказы</h2>
                <div className="space-y-2">
                  {overviewOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0 text-sm">
                      <div>
                        <span className="font-medium">#{order.id}</span>
                        <span className="text-muted-foreground ml-2">{order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("ru-RU")}
                        </span>
                        <span className="font-semibold">{Math.round(Number(order.total))} BYN</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusColor(order.status)}`}>
                          {statusLabel(order.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics tab */}
        {tab === "analytics" && (() => {
          const allOrders = orders ?? [];
          // Daily revenue for last 30 days
          const today = new Date();
          const days: { date: string; revenue: number; orders: number }[] = [];
          for (let i = 29; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const key = d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
            const dayOrders = allOrders.filter((o) => {
              const od = new Date(o.createdAt);
              return od.toDateString() === d.toDateString();
            });
            days.push({
              date: key,
              revenue: dayOrders.filter(o => o.status === "done").reduce((s, o) => s + Number(o.total), 0),
              orders: dayOrders.length,
            });
          }
          // Status breakdown
          const statusData = [
            { name: "Оформлен", value: allOrders.filter(o => o.status === "paid").length, color: "#10b981" },
            { name: "Выполнен", value: allOrders.filter(o => o.status === "done").length, color: "#6366f1" },
            { name: "Отменён", value: allOrders.filter(o => o.status === "cancelled").length, color: "#ef4444" },
          ].filter(s => s.value > 0);
          // Top products by revenue
          const productRevMap = new Map<string, number>();
          for (const order of allOrders.filter(o => o.status === "done")) {
            for (const item of (order.items as Array<{ productName: string; price: number; quantity: number }>)) {
              const cur = productRevMap.get(item.productName) ?? 0;
              productRevMap.set(item.productName, cur + item.price * item.quantity);
            }
          }
          const topProducts = Array.from(productRevMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([name, revenue]) => ({ name: name.length > 14 ? name.slice(0, 14) + "…" : name, revenue: Math.round(revenue) }));

          const totalRevenue = allOrders.filter(o => o.status === "done").reduce((s, o) => s + Number(o.total), 0);
          const convRate = allOrders.length > 0 ? Math.round((allOrders.filter(o => o.status === "done").length / allOrders.length) * 100) : 0;
          const avgOrder = allOrders.filter(o => o.status === "done").length > 0
            ? Math.round(totalRevenue / allOrders.filter(o => o.status === "done").length)
            : 0;

          return (
            <div className="space-y-6">
              {/* KPI row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Всего заказов", value: String(allOrders.length), sub: "за всё время" },
                  { label: "Общая выручка", value: `${Math.round(totalRevenue)} BYN`, sub: "выполненные заказы" },
                  { label: "Средний чек", value: `${avgOrder} BYN`, sub: "по выполненным" },
                  { label: "Конверсия", value: `${convRate}%`, sub: "заказов выполнено" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{kpi.label}</div>
                    <div className="text-2xl font-extrabold text-foreground">{kpi.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue chart */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-bold text-foreground mb-1">Выручка и заказы</h2>
                <p className="text-xs text-muted-foreground mb-4">Последние 30 дней</p>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={days} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: number, name: string) => [name === "revenue" ? `${v} BYN` : v, name === "revenue" ? "Выручка" : "Заказов"]} />
                    <Legend formatter={(v) => v === "revenue" ? "Выручка (BYN)" : "Заказов"} />
                    <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top products */}
                {topProducts.length > 0 && (
                  <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="font-bold text-foreground mb-1">Топ товаров</h2>
                    <p className="text-xs text-muted-foreground mb-4">По выручке из выполненных заказов</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={topProducts} layout="vertical" margin={{ left: 8, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11 }} unit=" BYN" />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                        <Tooltip formatter={(v: number) => [`${v} BYN`, "Выручка"]} />
                        <Bar dataKey="revenue" fill="#6366f1" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Status pie */}
                {statusData.length > 0 && (
                  <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="font-bold text-foreground mb-1">Статусы заказов</h2>
                    <p className="text-xs text-muted-foreground mb-4">Распределение всех заказов</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`} labelLine={false}>
                          {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v: number, name: string) => [v, name]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Products tab */}
        {tab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-xl text-foreground">Товары ({products?.length ?? 0})</h2>
              <button
                onClick={openCreate}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <Plus size={15} /> Добавить товар
              </button>
            </div>

            {/* Form */}
            {isFormOpen && (
              <div className="mb-6 rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">{editId != null ? "Редактировать товар" : "Новый товар"}</h3>
                  <button onClick={closeForm} className="text-muted-foreground hover:text-foreground transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-1">Название</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-1">
                      Описание
                      <span className={`ml-2 text-xs font-normal ${form.description.length > 120 ? "text-amber-600" : "text-muted-foreground"}`}>
                        {form.description.length} симв.{form.description.length > 120 ? " — в карточке обрежется до 2 строк" : ""}
                      </span>
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      rows={2}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Бренд</label>
                    <select
                      value={form.brand}
                      onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="claude">Claude</option>
                      <option value="chatgpt">ChatGPT</option>
                      <option value="grok">Grok</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Тариф</label>
                    <input
                      list="tier-options"
                      value={form.tier}
                      onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value }))}
                      placeholder="Basic, Pro, Team или свой вариант"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    <datalist id="tier-options">
                      <option value="basic" />
                      <option value="pro" />
                      <option value="team" />
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Цена (BYN)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Цена за месяц (BYN, необязательно)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.pricePerMonth}
                      onChange={(e) => setForm((f) => ({ ...f, pricePerMonth: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Тариф (необязательно)</label>
                    <input
                      type="text"
                      value={form.tariff}
                      onChange={(e) => setForm((f) => ({ ...f, tariff: e.target.value }))}
                      placeholder="Например: 1 месяц, 3 месяца, 1 год"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-1">Возможности (по одной на строку)</label>
                    <textarea
                      value={form.features}
                      onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
                      rows={4}
                      placeholder="GPT-4o доступ&#10;Генерация изображений&#10;Приоритетная поддержка"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="popular"
                      checked={form.popular}
                      onChange={(e) => setForm((f) => ({ ...f, popular: e.target.checked }))}
                      className="w-4 h-4 rounded"
                    />
                    <label htmlFor="popular" className="text-sm font-medium cursor-pointer">Отметить как популярный</label>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-5">
                  <button onClick={closeForm} className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                    Отмена
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || !form.name || !form.price}
                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {saving ? "Сохраняем..." : editId != null ? "Сохранить" : "Создать"}
                  </button>
                </div>
              </div>
            )}

            {productsLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}</div>
            ) : (
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Товар</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Бренд</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Тариф</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Цена</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products?.map((product) => (
                      <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">{product.name}</div>
                          {product.popular && (
                            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wide">Популярный</span>
                          )}
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${brandAccent(product.brand)}`}>
                            {BRAND_LABELS[product.brand] ?? product.brand}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {TIER_LABELS[product.tier] ?? product.tier}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">{product.price} BYN</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEdit(product as { id: number; name: string; description: string; price: number; brand: string; tier: string; features: string[]; popular: boolean; pricePerMonth: number | null; tariff: string | null })}
                              className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            >
                              <Pencil size={14} />
                            </button>
                            {deleteConfirm === product.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleDelete(product.id)}
                                  className="px-2 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-semibold"
                                >
                                  Удалить
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="px-2 py-1 rounded-md border border-border text-xs"
                                >
                                  Отмена
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirm(product.id)}
                                className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders tab */}
        {tab === "orders" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-bold text-xl text-foreground">
                Заказы ({filteredOrders.length}{orderPeriod !== "all" ? ` из ${orders?.length ?? 0}` : ""})
              </h2>
              <div className="flex gap-1.5">
                {(["today", "week", "month", "all"] as Period[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setOrderPeriod(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      orderPeriod === p
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    }`}
                  >
                    {PERIOD_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>
            {!filteredOrders.length ? (
              <div className="text-center py-16 text-muted-foreground">
                {orders?.length ? "Нет заказов за выбранный период" : "Заказов пока нет"}
              </div>
            ) : (
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Покупатель</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Контакт</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Дата</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Итого</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Статус</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-muted-foreground">#{order.id}</td>
                        <td className="px-4 py-3 font-medium">{order.customerName}</td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          <div className="space-y-0.5">
                            {order.customerEmail && <div className="text-xs">{order.customerEmail}</div>}
                            {order.customerPhone && <div className="text-xs">{order.customerPhone}</div>}
                            {order.customerLogin && <div className="text-xs">{order.customerLogin}</div>}
                            {!order.customerEmail && !order.customerPhone && !order.customerLogin && <span className="text-muted-foreground/50">—</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {new Date(order.createdAt).toLocaleDateString("ru-RU")}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">{Math.round(Number(order.total))} BYN</td>
                        <td className="px-4 py-3 text-right">
                          <select
                            value={order.status}
                            disabled={updatingStatus === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`text-[11px] font-bold rounded-full px-2 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60 ${statusColor(order.status)}`}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          {deleteOrderConfirm === order.id ? (
                            <div className="flex items-center gap-1 justify-end">
                              <button
                                onClick={() => handleDeleteOrder(order.id)}
                                className="px-2 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-semibold"
                              >
                                Удалить
                              </button>
                              <button
                                onClick={() => setDeleteOrderConfirm(null)}
                                className="px-2 py-1 rounded-md border border-border text-xs"
                              >
                                Отмена
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end">
                              <button
                                onClick={() => setDeleteOrderConfirm(order.id)}
                                className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-destructive"
                                title="Удалить заказ"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ size?: number; className?: string }> }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-extrabold text-foreground mt-1">{value}</p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
          <Icon size={17} className="text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
