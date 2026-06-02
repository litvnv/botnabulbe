import { Link, useLocation } from "wouter";
import { useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";
import { trackEvent } from "@/lib/analytics";

type Brand = "claude" | "chatgpt" | "grok";

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };
const BRAND_SUBTITLES: Record<string, string> = { claude: "от Anthropic", chatgpt: "от OpenAI", grok: "от xAI" };

function brandAccent(brand: string) {
  if (brand === "claude") return {
    btn: "bg-violet-600 hover:bg-violet-700",
    card: "border-violet-200 hover:border-violet-400 hover:shadow-violet-100",
    icon: "bg-violet-100 text-violet-700",
    badge: "bg-violet-100 text-violet-700 border-violet-200",
    bar: "bg-violet-600",
    ring: "ring-violet-300",
    popular: "bg-violet-600",
  };
  if (brand === "chatgpt") return {
    btn: "bg-emerald-600 hover:bg-emerald-700",
    card: "border-emerald-200 hover:border-emerald-400 hover:shadow-emerald-100",
    icon: "bg-emerald-100 text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-600",
    ring: "ring-emerald-300",
    popular: "bg-emerald-600",
  };
  return {
    btn: "bg-orange-500 hover:bg-orange-600",
    card: "border-orange-200 hover:border-orange-400 hover:shadow-orange-100",
    icon: "bg-orange-100 text-orange-700",
    badge: "bg-orange-100 text-orange-700 border-orange-200",
    bar: "bg-orange-500",
    ring: "ring-orange-300",
    popular: "bg-orange-500",
  };
}

function brandInitial(brand: string) {
  if (brand === "claude") return "C";
  if (brand === "chatgpt") return "G";
  return "X";
}

const BRANDS: Brand[] = ["claude", "chatgpt", "grok"];

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://botnabulbe.store/" },
    { "@type": "ListItem", "position": 2, "name": "Все подписки", "item": "https://botnabulbe.store/products" },
  ],
};

export default function Products() {
  const { data: products, isLoading } = useListProducts();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);

  useEffect(() => {
    if (products && products.length > 0) {
      trackEvent("view_catalog", { item_count: products.length });
    }
  }, [products]);

  function handleSelect(productId: number) {
    const product = products?.find((p) => p.id === productId);
    setPending(productId);
    addToCart.mutate({ data: { productId, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        trackEvent("add_to_cart", {
          product_id: productId,
          product_name: product?.name,
          brand: product?.brand,
          price: product?.price,
        });
        navigate("/cart");
      },
      onSettled: () => setPending(null),
    });
  }

  const brandPlans = (brand: Brand) =>
    (products?.filter((p) => p.brand === brand) ?? [])
      .slice()
      .sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));

  function selectBrand(brand: Brand) {
    setSelectedBrand(brand);
    setSelectedPlan(null);
  }

  const itemListJsonLd = products
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": "Планы подписки на ИИ",
        "url": "https://botnabulbe.store/products",
        "numberOfItems": products.length,
        "itemListElement": products.map((p, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "item": {
            "@type": "Product",
            "name": p.name,
            "description": p.description,
            "brand": { "@type": "Brand", "name": BRAND_LABELS[p.brand] ?? p.brand },
            "offers": { "@type": "Offer", "price": p.price, "priceCurrency": "BYN", "availability": "https://schema.org/InStock" },
          },
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Все планы подписки на ИИ — Claude, ChatGPT, Grok"
        description="Выберите подписку на Claude, ChatGPT или Grok. Быстрая активация без зарубежной карты."
        canonical="/products"
      />
      <Helmet>
        {itemListJsonLd && <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>}
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <nav aria-label="Навигация">
            {selectedBrand ? (
              <button
                onClick={() => setSelectedBrand(null)}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
              >
                <ArrowLeft size={14} aria-hidden="true" /> Назад
              </button>
            ) : (
              <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
                <ArrowLeft size={14} aria-hidden="true" /> На главную
              </Link>
            )}
          </nav>

          {selectedBrand ? (
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-base ${brandAccent(selectedBrand).icon}`}>
                {brandInitial(selectedBrand)}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-foreground">{BRAND_LABELS[selectedBrand]}</h1>
                <p className="text-sm text-muted-foreground">{BRAND_SUBTITLES[selectedBrand]}</p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-extrabold text-foreground">Все подписки</h1>
              <p className="text-muted-foreground mt-1 text-sm">Выберите нейросеть</p>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : !selectedBrand ? (
          /* ── Шаг 1: выбор бренда ── */
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BRANDS.filter((b) => (products?.some((p) => p.brand === b))).map((brand) => {
              const acc = brandAccent(brand);
              const count = brandPlans(brand).length;
              return (
                <button
                  key={brand}
                  onClick={() => selectBrand(brand)}
                  className={`group flex items-center gap-3 p-3 rounded-xl border-2 bg-card hover:shadow-md transition-all duration-200 text-left ${acc.card}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm shrink-0 ${acc.icon}`}>
                    {brandInitial(brand)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-foreground">{BRAND_LABELS[brand]}</div>
                    <div className="text-xs text-muted-foreground">{count} {count === 1 ? "план" : count < 5 ? "плана" : "планов"}</div>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
                </button>
              );
            })}
          </div>
        ) : (
          /* ── Шаг 2: кнопки планов + карточки ── */
          <>
            {(() => {
              const plans = brandPlans(selectedBrand);
              const acc = brandAccent(selectedBrand);
              return (
                <div className="flex items-center gap-2 flex-wrap mb-5">
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-all ${selectedPlan === null ? `${acc.btn} text-white border-transparent` : "border-border text-muted-foreground hover:text-foreground"}`}
                  >
                    Все
                  </button>
                  {plans.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlan(selectedPlan === p.id ? null : p.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-all ${selectedPlan === p.id ? `${acc.btn} text-white border-transparent` : "border-border text-muted-foreground hover:text-foreground"}`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              );
            })()}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {brandPlans(selectedBrand).filter((p) => selectedPlan === null || p.id === selectedPlan).length === 0 ? (
              <p className="col-span-3 text-muted-foreground py-10 text-center">Нет доступных планов.</p>
            ) : (
              brandPlans(selectedBrand).filter((p) => selectedPlan === null || p.id === selectedPlan).map((product) => {
                const acc = brandAccent(product.brand);
                const isPending = pending === product.id;
                return (
                  <article
                    key={product.id}
                    className={`relative flex flex-col rounded-2xl border-2 bg-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${product.popular ? `${acc.card} ring-1 ${acc.ring}` : acc.card}`}
                  >
                    {product.popular && (
                      <span className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide text-white px-2 py-0.5 rounded-full ${acc.popular}`}>
                        ★ Популярный
                      </span>
                    )}
                    <div className={`h-1.5 w-full ${acc.bar}`} />
                    <div className="p-5 flex flex-col flex-1 gap-4">
                      <div className="space-y-1">
                        <h2 className="font-bold text-lg text-card-foreground pr-16">{product.name}</h2>
                        {product.description && <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>}
                      </div>
                      {(product.features as string[]).length > 0 && (
                        <ul className="space-y-1.5 flex-1" aria-label="Возможности тарифа">
                          {(product.features as string[]).map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${acc.icon}`} aria-hidden="true">✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
                        <div>
                          <div className="text-2xl font-extrabold">{product.price} BYN</div>
                          {product.pricePerMonth && <div className="text-xs text-muted-foreground">{product.pricePerMonth} BYN/мес</div>}
                          {product.tariff && <div className="text-xs text-muted-foreground mt-0.5">{product.tariff}</div>}
                        </div>
                        <button
                          onClick={() => handleSelect(product.id)}
                          disabled={isPending}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-150 disabled:opacity-60 ${acc.btn}`}
                        >
                          {isPending ? "..." : "Подключить"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
          </>
        )}
      </main>
    </div>
  );
}
