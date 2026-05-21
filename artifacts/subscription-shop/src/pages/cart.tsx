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

export default function Cart() {
  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const [form, setForm] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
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
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Valid email is required";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    createOrder.mutate(
      { data: { customerName: form.name, customerEmail: form.email } },
      {
        onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          navigate(`/checkout/success?orderId=${order.id}`);
        },
        onSettled: () => setSubmitting(false),
      }
    );
  }

  const isEmpty = !cart?.items?.length;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <Link href="/cart">
            <button className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity text-sm font-semibold">
              <ShoppingCart size={16} />
              Cart
              {(cart?.itemCount ?? 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {cart?.itemCount}
                </span>
              )}
            </button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft size={14} /> Continue shopping
        </Link>
        <h1 className="text-3xl font-extrabold text-foreground mb-8">Your Cart</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : isEmpty ? (
          <div className="text-center py-24 space-y-4">
            <ShoppingCart size={56} className="mx-auto text-muted-foreground/30" />
            <p className="text-xl font-semibold text-muted-foreground">Your cart is empty</p>
            <p className="text-sm text-muted-foreground">Add some AI subscriptions to get started</p>
            <Link href="/products">
              <button className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Browse Plans
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-3">
              {cart!.items.map((item) => {
                const isViolet = item.product.brand === "claude";
                return (
                  <div key={item.productId} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg shrink-0 ${isViolet ? "bg-violet-100 text-violet-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {isViolet ? "C" : "G"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground truncate">{item.product.name}</div>
                      <div className="text-sm text-muted-foreground">${item.product.price.toFixed(2)} each</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <div className="w-20 text-right font-semibold">${item.subtotal.toFixed(2)}</div>
                    <button
                      onClick={() => handleRemove(item.productId)}
                      className="text-muted-foreground hover:text-destructive transition-colors ml-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}

              <button
                onClick={() => clearCart.mutate(undefined, { onSuccess: invalidateCart })}
                className="text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 mt-2"
              >
                <Trash2 size={13} /> Clear cart
              </button>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-border bg-card p-6 sticky top-24">
                <h2 className="font-bold text-lg mb-4">Order Summary</h2>
                <div className="space-y-2 mb-4">
                  {cart!.items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span className="text-muted-foreground truncate mr-2">{item.product.name} x{item.quantity}</span>
                      <span className="font-medium shrink-0">${item.subtotal.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 mb-6 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${cart!.total.toFixed(2)}</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Your Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="John Doe"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="john@example.com"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {submitting ? "Placing Order..." : "Place Order"}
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
