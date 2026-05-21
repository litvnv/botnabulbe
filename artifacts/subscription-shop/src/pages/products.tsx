import { Link } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Star, ArrowLeft } from "lucide-react";
import { useState } from "react";

type Filter = "all" | "claude" | "chatgpt";

export default function Products() {
  const { data: products, isLoading } = useListProducts();
  const { data: cart } = useGetCart();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const [filter, setFilter] = useState<Filter>("all");

  function handleAddToCart(productId: number) {
    addToCart.mutate(
      { data: { productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setAdded((prev) => ({ ...prev, [productId]: true }));
          setTimeout(() => setAdded((prev) => ({ ...prev, [productId]: false })), 1500);
        },
      }
    );
  }

  const filtered = products?.filter((p) => filter === "all" || p.brand === filter) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-foreground transition-colors text-foreground">All Plans</Link>
            <Link href="/orders" className="hover:text-foreground transition-colors">Orders</Link>
          </nav>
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft size={14} /> Back to store
          </Link>
          <h1 className="text-3xl font-extrabold text-foreground">All Plans</h1>
          <p className="text-muted-foreground mt-1">Choose the AI subscription that powers your work</p>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {(["all", "claude", "chatgpt"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                filter === f
                  ? f === "claude"
                    ? "bg-violet-600 border-violet-600 text-white"
                    : f === "chatgpt"
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "bg-primary border-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
              }`}
            >
              {f === "all" ? "All" : f === "claude" ? "Claude" : "ChatGPT"}
            </button>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">{filtered.length} plans</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No plans found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => {
              const isViolet = product.brand === "claude";
              const justAdded = added[product.id] ?? false;
              return (
                <div
                  key={product.id}
                  className={`relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${
                    product.popular
                      ? isViolet
                        ? "border-violet-400 ring-1 ring-violet-200"
                        : "border-emerald-400 ring-1 ring-emerald-200"
                      : "border-border"
                  }`}
                >
                  {product.popular && (
                    <div
                      className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                        isViolet ? "bg-violet-600 text-white" : "bg-emerald-600 text-white"
                      }`}
                    >
                      <Star size={10} />
                      Popular
                    </div>
                  )}
                  <div className={`h-1.5 w-full ${isViolet ? "bg-gradient-to-r from-violet-500 to-violet-400" : "bg-gradient-to-r from-emerald-500 to-teal-400"}`} />
                  <div className="p-5 flex flex-col flex-1 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        {isViolet ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 border border-violet-200">Claude</span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">ChatGPT</span>
                        )}
                        <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{product.tier}</span>
                      </div>
                      <h3 className="font-bold text-lg text-card-foreground">{product.name}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
                    </div>
                    <ul className="space-y-1.5 flex-1">
                      {(product.features as string[]).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${isViolet ? "bg-violet-100 text-violet-700" : "bg-emerald-100 text-emerald-700"}`}>✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
                      <div>
                        <div className="text-2xl font-extrabold">${product.price.toFixed(2)}</div>
                        {product.pricePerMonth && <div className="text-xs text-muted-foreground">${product.pricePerMonth.toFixed(2)}/mo</div>}
                      </div>
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                          justAdded
                            ? "bg-green-500 text-white scale-95"
                            : isViolet
                            ? "bg-violet-600 text-white hover:bg-violet-700"
                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                        }`}
                      >
                        <ShoppingCart size={14} />
                        {justAdded ? "Added!" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
