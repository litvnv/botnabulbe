import { useLocation } from "wouter";
import {
  useGetCart,
  useCreateOrder,
  useUpdateCartItem,
  useRemoveFromCart,
  getGetCartQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { SEO } from "@/components/SEO";
import { trackEvent } from "@/lib/analytics";

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };

const BRAND_COLORS: Record<string, { primary: string; light: string; lighter: string; gradient: string }> = {
  claude:  { primary: "#D97757", light: "#F9EDE8", lighter: "#FDF5F2", gradient: "linear-gradient(135deg, #D97757 0%, #E8956B 100%)" },
  chatgpt: { primary: "#10A37F", light: "#E6F5F1", lighter: "#F0FAF7", gradient: "linear-gradient(135deg, #10A37F 0%, #1DC49A 100%)" },
  grok:    { primary: "#374151", light: "#E5E7EB", lighter: "#F9FAFB", gradient: "linear-gradient(135deg, #374151 0%, #6B7280 100%)" },
};

function brandColor(brand: string) {
  return BRAND_COLORS[brand] ?? BRAND_COLORS.grok;
}

function brandInitial(brand: string) {
  if (brand === "claude") return "C";
  if (brand === "chatgpt") return "G";
  return "X";
}

export default function Cart() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const { data: cart } = useGetCart();
  const createOrder = useCreateOrder();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const [form, setForm] = useState({ name: "", email: "", phone: "", login: "" });
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = "Введите ваше имя";
    const hasContact = form.email.trim() || form.phone.trim() || form.login.trim();
    if (!hasContact) errs.contact = "Укажите хотя бы один способ связи";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    createOrder.mutate(
      {
        data: {
          customerName: form.name,
          customerEmail: form.email.trim() || null,
          customerPhone: form.phone.trim() || null,
          customerLogin: form.login.trim() || null,
        }
      },
      {
        onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          trackEvent("purchase", {
            order_id: order.id,
            value: cart?.total,
            items: cart?.items?.map((item) => ({
              product_id: item.productId,
              product_name: item.product.name,
              brand: item.product.brand,
              price: item.product.price,
              quantity: item.quantity,
            })),
          });
          navigate(`/checkout/success?orderId=${order.id}`);
        },
        onSettled: () => setSubmitting(false),
      }
    );
  }

  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();

  function handleQuantity(productId: number, newQty: number) {
    if (newQty <= 0) {
      removeItem.mutate({ productId }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
      });
    } else {
      updateItem.mutate({ productId, data: { quantity: newQty } }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
      });
    }
  }

  const cartItems = cart?.items ?? [];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Оформление заказа"
        description="Оставьте контакты и мы свяжемся с вами для подключения подписки."
        canonical="/cart"
        noindex={true}
      />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-12">

        {/* Пустая корзина */}
        {cart && cartItems.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <div className="text-4xl mb-4">🛒</div>
            <h1 className="text-xl font-extrabold text-foreground mb-2">Корзина пуста</h1>
            <p className="text-sm text-muted-foreground mb-6">Добавьте подписку, чтобы оформить заказ.</p>
            <a
              href="/products"
              className="inline-block px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Перейти в каталог
            </a>
          </div>
        )}

        {/* Сводка заказа + форма */}
        {cartItems.length > 0 && (
          <div className="mb-5 space-y-2">
            {cartItems.map((item) => {
              const c = brandColor(item.product.brand);
              return (
                <div
                  key={item.productId}
                  className="rounded-2xl border-2 overflow-hidden"
                  style={{ borderColor: c.light, backgroundColor: c.lighter }}
                >
                  <div className="h-1 w-full" style={{ background: c.gradient }} />
                  <div className="px-4 py-3 flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-sm text-white shrink-0"
                      style={{ background: c.gradient }}
                    >
                      {brandInitial(item.product.brand)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold mb-0.5" style={{ color: c.primary }}>
                        {BRAND_LABELS[item.product.brand] ?? item.product.brand}
                      </div>
                      <div className="font-bold text-sm text-foreground truncate">{item.product.name}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleQuantity(item.productId, item.quantity - 1)}
                          className="w-7 h-7 rounded-full border border-border bg-background flex items-center justify-center text-sm font-bold text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
                          aria-label="Уменьшить количество"
                        >
                          {item.quantity === 1 ? <Trash2 size={12} /> : "−"}
                        </button>
                        <span className="w-5 text-center text-sm font-bold text-foreground">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleQuantity(item.productId, item.quantity + 1)}
                          className="w-7 h-7 rounded-full border border-border bg-background flex items-center justify-center text-sm font-bold text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
                          aria-label="Увеличить количество"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right min-w-[60px]">
                        <div className="text-base font-extrabold" style={{ color: c.primary }}>
                          {item.product.price * item.quantity} BYN
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {cart?.total != null && (
              <div className="flex justify-between items-center px-1 pt-2 border-t border-border mt-1">
                <span className="text-sm font-semibold text-foreground">Итого</span>
                <span className="font-extrabold text-foreground text-lg">{cart.total} BYN</span>
              </div>
            )}
          </div>
        )}

        {cartItems.length > 0 && <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-2xl font-extrabold text-foreground mb-4">Оформление заказа</h1>
          <div className="rounded-xl border border-border bg-muted/30 p-4 mb-6">
            <p className="text-sm font-semibold text-foreground mb-1">Как проходит активация?</p>
            <p className="text-sm text-muted-foreground mb-3">
              После оформления мы свяжемся с вами и отправим инструкцию для безопасной передачи данных аккаунта.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background border border-border text-xs text-muted-foreground flex-1">
                <span className="text-base">🔒</span>
                <span>Данные используются только для подключения подписки</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background border border-border text-xs text-muted-foreground flex-1">
                <span className="text-base">⚡</span>
                <span>Активация занимает 5–10 минут</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" aria-label="Форма оформления заказа">
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="customer-name">
                Ваше имя <span className="text-destructive" aria-label="обязательное поле">*</span>
              </label>
              <input
                id="customer-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Иван Иванов"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              {errors.name && <p className="text-xs text-destructive mt-1" role="alert">{errors.name}</p>}
            </div>

            <p className="text-xs text-muted-foreground pt-1">
              Укажите хотя бы один способ связи <span className="text-destructive">*</span>
            </p>

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="customer-login">
                Логин Telegram{" "}
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">рекомендуем — ответим быстрее</span>
              </label>
              <input
                id="customer-login"
                type="text"
                value={form.login}
                onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))}
                placeholder="@username"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="customer-phone">Телефон</label>
              <input
                id="customer-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+375 (29) 000-00-00"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="customer-email">Email</label>
              <input
                id="customer-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="ivan@example.com"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {errors.contact && <p className="text-xs text-destructive" role="alert">{errors.contact}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity disabled:opacity-60 mt-2"
            >
              {submitting ? "Оформляем заказ..." : "Оформить заказ"}
            </button>
          </form>
        </div>}
      </main>
    </div>
  );
}
