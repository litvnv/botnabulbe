import { Link } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Zap, Star } from "lucide-react";
import { useState } from "react";

function BrandBadge({ brand }: { brand: string }) {
  if (brand === "claude") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 border border-violet-200">
        Claude
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
      ChatGPT
    </span>
  );
}

function TierLabel({ tier }: { tier: string }) {
  const map: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };
  return <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{map[tier] ?? tier}</span>;
}

export default function Home() {
  const { data: products, isLoading } = useListProducts();
  const { data: cart } = useGetCart();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState<Record<number, boolean>>({});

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

  const claudeProducts = products?.filter((p) => p.brand === "claude") ?? [];
  const chatgptProducts = products?.filter((p) => p.brand === "chatgpt") ?? [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-foreground transition-colors">All Plans</Link>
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

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-br from-background via-violet-50/30 to-emerald-50/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted text-xs text-muted-foreground font-medium mb-6">
            <Zap size={12} className="text-amber-500" />
            Official AI Subscriptions — Instant Delivery
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground leading-tight tracking-tight mb-4">
            The AI tools you need,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-emerald-500">one place.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Buy subscriptions to Claude and ChatGPT at great prices. Choose the plan that fits your workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/products">
              <button className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Browse All Plans
              </button>
            </Link>
            <Link href="/orders">
              <button className="px-6 py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
                My Orders
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Products */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Claude Section */}
            {claudeProducts.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                    <span className="text-violet-700 font-bold text-sm">C</span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Claude Plans</h2>
                  <span className="text-muted-foreground text-sm">by Anthropic</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {claudeProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      justAdded={added[product.id] ?? false}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* ChatGPT Section */}
            {chatgptProducts.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <span className="text-emerald-700 font-bold text-sm">G</span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">ChatGPT Plans</h2>
                  <span className="text-muted-foreground text-sm">by OpenAI</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {chatgptProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      justAdded={added[product.id] ?? false}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center text-sm text-muted-foreground">
          SubAI.shop &mdash; Your trusted source for AI subscriptions
        </div>
      </footer>
    </div>
  );
}

function ProductCard({
  product,
  onAddToCart,
  justAdded,
}: {
  product: { id: number; name: string; description: string; price: number; brand: string; tier: string; features: string[]; popular: boolean; pricePerMonth: number | null };
  onAddToCart: (id: number) => void;
  justAdded: boolean;
}) {
  const isViolet = product.brand === "claude";
  const accent = isViolet ? "violet" : "emerald";

  return (
    <div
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
            {product.brand === "claude" ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 border border-violet-200">Claude</span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">ChatGPT</span>
            )}
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
              {product.tier}
            </span>
          </div>
          <h3 className="font-bold text-lg text-card-foreground leading-tight">{product.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>

        <ul className="space-y-1.5 flex-1">
          {(product.features as string[]).map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground">
              <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${isViolet ? "bg-violet-100 text-violet-700" : "bg-emerald-100 text-emerald-700"}`}>
                ✓
              </span>
              {feature}
            </li>
          ))}
        </ul>

        <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold text-foreground">${product.price.toFixed(2)}</div>
            {product.pricePerMonth && (
              <div className="text-xs text-muted-foreground">${product.pricePerMonth.toFixed(2)}/mo</div>
            )}
          </div>
          <button
            onClick={() => onAddToCart(product.id)}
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
}
