import { useLocation } from "wouter";
import {
  useGetCart,
  useCreateOrder,
  getGetCartQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { SEO } from "@/components/SEO";
import { trackEvent } from "@/lib/analytics";

export default function Cart() {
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

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Оформление заказа"
        description="Оставьте контакты и мы свяжемся с вами для подключения подписки."
        canonical="/cart"
        noindex={true}
      />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-2xl font-extrabold text-foreground mb-2">Оформление заказа</h1>
          <p className="text-sm text-muted-foreground mb-4">
            Оставьте свои контакты — мы свяжемся с вами для подключения подписки.
          </p>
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

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="customer-phone">Телефон (Telegram / Viber)</label>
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
              <label className="block text-sm font-medium mb-1" htmlFor="customer-login">Логин Telegram</label>
              <input
                id="customer-login"
                type="text"
                value={form.login}
                onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))}
                placeholder="@username"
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
        </div>
      </main>
    </div>
  );
}
