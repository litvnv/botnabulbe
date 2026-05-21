import { Link } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Zap, Star } from "lucide-react";
import { useState } from "react";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  brand: string;
  tier: string;
  features: string[];
  popular: boolean;
  pricePerMonth: number | null;
};

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };

function brandBadgeClass(brand: string) {
  if (brand === "claude") return "bg-violet-100 text-violet-700 border-violet-200";
  if (brand === "chatgpt") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  return "bg-orange-100 text-orange-700 border-orange-200";
}

function brandAccent(brand: string) {
  if (brand === "claude") return { bar: "from-violet-500 to-violet-400", btn: "bg-violet-600 hover:bg-violet-700", icon: "bg-violet-100 text-violet-700", ring: "border-violet-400 ring-violet-200", badge: "bg-violet-600", check: "bg-violet-100 text-violet-700" };
  if (brand === "chatgpt") return { bar: "from-emerald-500 to-teal-400", btn: "bg-emerald-600 hover:bg-emerald-700", icon: "bg-emerald-100 text-emerald-700", ring: "border-emerald-400 ring-emerald-200", badge: "bg-emerald-600", check: "bg-emerald-100 text-emerald-700" };
  return { bar: "from-orange-500 to-amber-400", btn: "bg-orange-500 hover:bg-orange-600", icon: "bg-orange-100 text-orange-700", ring: "border-orange-400 ring-orange-200", badge: "bg-orange-500", check: "bg-orange-100 text-orange-700" };
}

function brandInitial(brand: string) {
  if (brand === "claude") return "C";
  if (brand === "chatgpt") return "G";
  return "X";
}

function brandSubtitle(brand: string) {
  if (brand === "claude") return "от Anthropic";
  if (brand === "chatgpt") return "от OpenAI";
  return "от xAI";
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

  const brands = ["claude", "chatgpt", "grok"];
  const byBrand = (brand: string) => products?.filter((p) => p.brand === brand) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-foreground transition-colors">Все планы</Link>
            <Link href="/orders" className="hover:text-foreground transition-colors">Заказы</Link>
          </nav>
          <Link href="/cart">
            <button className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity text-sm font-semibold">
              <ShoppingCart size={16} />
              Корзина
              {(cart?.itemCount ?? 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {cart?.itemCount}
                </span>
              )}
            </button>
          </Link>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-br from-background via-violet-50/30 to-emerald-50/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted text-xs text-muted-foreground font-medium mb-6">
            <Zap size={12} className="text-amber-500" />
            Официальные подписки — Мгновенная доставка
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground leading-tight tracking-tight mb-4">
            Лучшие ИИ-инструменты<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-orange-500 to-emerald-500">в одном месте.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Покупайте подписки на Claude, ChatGPT и Grok по выгодным ценам. Выберите план под свои задачи.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/products">
              <button className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Все планы
              </button>
            </Link>
            <Link href="/orders">
              <button className="px-6 py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
                Мои заказы
              </button>
            </Link>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          brands.map((brand) => {
            const brandProducts = byBrand(brand);
            if (!brandProducts.length) return null;
            const acc = brandAccent(brand);
            return (
              <section key={brand}>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${acc.icon}`}>
                    {brandInitial(brand)}
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{BRAND_LABELS[brand]}</h2>
                  <span className="text-muted-foreground text-sm">{brandSubtitle(brand)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {brandProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product as Product}
                      onAddToCart={handleAddToCart}
                      justAdded={added[product.id] ?? false}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>

      <footer className="border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center text-sm text-muted-foreground">
          SubAI.shop &mdash; Ваш надёжный источник ИИ-подписок
        </div>
      </footer>
    </div>
  );
}

function ProductCard({ product, onAddToCart, justAdded }: { product: Product; onAddToCart: (id: number) => void; justAdded: boolean }) {
  const acc = brandAccent(product.brand);
  const label = BRAND_LABELS[product.brand] ?? product.brand;
  const badgeClass = brandBadgeClass(product.brand);
  const tierLabel: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };

  return (
    <div className={`relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${product.popular ? `${acc.ring} ring-1` : "border-border"}`}>
      {product.popular && (
        <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${acc.badge}`}>
          <Star size={10} /> Популярный
        </div>
      )}
      <div className={`h-1.5 w-full bg-gradient-to-r ${acc.bar}`} />
      <div className="p-5 flex flex-col flex-1 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${badgeClass}`}>{label}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{tierLabel[product.tier] ?? product.tier}</span>
          </div>
          <h3 className="font-bold text-lg text-card-foreground leading-tight">{product.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>
        <ul className="space-y-1.5 flex-1">
          {product.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground">
              <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${acc.check}`}>✓</span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold text-foreground">${product.price.toFixed(2)}</div>
            {product.pricePerMonth && <div className="text-xs text-muted-foreground">${product.pricePerMonth.toFixed(2)}/мес</div>}
          </div>
          <button
            onClick={() => onAddToCart(product.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-150 ${justAdded ? "bg-green-500 scale-95" : acc.btn}`}
          >
            <ShoppingCart size={14} />
            {justAdded ? "Добавлено!" : "В корзину"}
          </button>
        </div>
      </div>
    </div>
  );
}
