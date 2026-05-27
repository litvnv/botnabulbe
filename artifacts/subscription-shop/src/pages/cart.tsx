import { Link, useLocation } from "wouter";
import {
  useGetCart,
  useUpdateCartItem,
  useRemoveFromCart,
  useClearCart,
  useCreateOrder,
  getGetCartQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { trackEvent } from "@/lib/analytics";

function brandColor(brand: string) {
  if (brand === "claude") return "bg-violet-100 text-violet-700";
  if (brand === "chatgpt") return "bg-emerald-100 text-emerald-700";
  return "bg-orange-100 text-orange-700";
}
function brandInitial(brand: string) {
  if (brand === "claude") return "C";
  if (brand === "chatgpt") return "G";
  return "X";
}

export default function Cart() {
  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const [form, setForm] = useState({ name: "", email: "", phone: "", login: "" });
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  function invalidateCart() {
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
  }

  function handleQuantity(productId: number, quantity: number) {
    updateItem.mutate({ productId, data: { quantity } }, { onSuccess: invalidateCart });
  }

  function handleRemove(productId: number) {
    removeItem.mutate({ productId }, { onSuccess: invalidateCart });
  }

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

  const isEmpty = !cart?.items?.length;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Корзина"
        description="Просмотрите выбранные ИИ-подписки и оформите заказ на SubAI.shop."
        canonical="/cart"
        noindex={true}
      />

      <Header activePage="cart" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <nav aria-label="Навигация">
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft size={14} aria-hidden="true" /> Продолжить покупки
          </Link>
        </nav>
        <h1 className="text-3xl font-extrabold text-foreground mb-8">Ваша корзина</h1>

        {isLoading ? (
          <div className="space-y-4">{[1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}</div>
        ) : isEmpty ? (
          <div className="text-center py-24 space-y-4">
            <ShoppingCart size={56} className="mx-auto text-muted-foreground/30" aria-hidden="true" />
            <p className="text-xl font-semibold text-muted-foreground">Корзина пуста</p>
            <p className="text-sm text-muted-foreground">Добавьте ИИ-подписки, чтобы начать</p>
            <Link href="/products">
              <button className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Выбрать план
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-3">
              {cart!.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg shrink-0 ${brandColor(item.product.brand)}`} aria-hidden="true">
                    {brandInitial(item.product.brand)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground truncate">{item.product.name}</div>
                    <div className="text-sm text-muted-foreground">{item.product.price} Br за шт.</div>
                  </div>
                  <div className="flex items-center gap-2" role="group" aria-label={`Количество ${item.product.name}`}>
                    <button onClick={() => handleQuantity(item.productId, item.quantity - 1)} aria-label="Уменьшить количество" className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors">
                      <Minus size={12} aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                    <button onClick={() => handleQuantity(item.productId, item.quantity + 1)} aria-label="Увеличить количество" className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors">
                      <Plus size={12} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="w-24 text-right font-semibold">{item.subtotal} Br</div>
                  <button onClick={() => handleRemove(item.productId)} aria-label={`Удалить ${item.product.name}`} className="text-muted-foreground hover:text-destructive transition-colors ml-1">
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button onClick={() => clearCart.mutate(undefined, { onSuccess: invalidateCart })} className="text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 mt-2">
                <Trash2 size={13} aria-hidden="true" /> Очистить корзину
              </button>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-border bg-card p-6 sticky top-24">
                <h2 className="font-bold text-lg mb-4">Итог заказа</h2>
                <div className="space-y-2 mb-4">
                  {cart!.items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span className="text-muted-foreground truncate mr-2">{item.product.name} x{item.quantity}</span>
                      <span className="font-medium shrink-0">{item.subtotal} Br</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 mb-6 flex justify-between font-bold text-lg">
                  <span>Итого</span>
                  <span>{cart!.total} Br</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3" aria-label="Форма оформления заказа">
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="customer-name">Ваше имя <span className="text-destructive" aria-label="обязательное поле">*</span></label>
                    <input
                      id="customer-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Иван Иванов"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    {errors.name && <p className="text-xs text-destructive mt-1" role="alert">{errors.name}</p>}
                  </div>

                  <p className="text-xs text-muted-foreground pt-1">Укажите хотя бы один способ связи <span className="text-destructive" aria-label="обязательное поле">*</span></p>

                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="customer-email">Email</label>
                    <input
                      id="customer-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="ivan@example.com"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="customer-login">Логин (Telegram / Viber)</label>
                    <input
                      id="customer-login"
                      type="text"
                      value={form.login}
                      onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))}
                      placeholder="@username"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  {errors.contact && <p className="text-xs text-destructive" role="alert">{errors.contact}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {submitting ? "Оформляем заказ..." : "Оформить заказ"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
