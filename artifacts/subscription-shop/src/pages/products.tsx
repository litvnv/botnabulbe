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
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-base text-white"
                style={{ background: brandColor(selectedBrand).gradient }}
              >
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
              const c = brandColor(brand);
              const count = brandPlans(brand).length;
              return (
                <button
                  key={brand}
                  onClick={() => selectBrand(brand)}
                  className="group flex items-center gap-3 p-3 rounded-xl border-2 bg-card hover:shadow-md transition-all duration-200 text-left"
                  style={{ borderColor: c.light, backgroundColor: c.lighter }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm shrink-0"
                    style={{ background: c.gradient, color: "#fff" }}
                  >
                    {brandInitial(brand)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: c.primary }}>{BRAND_LABELS[brand]}</div>
                    <div className="text-xs text-muted-foreground">{count} {count === 1 ? "план" : count < 5 ? "плана" : "планов"}</div>
                  </div>
                  <ChevronRight size={16} className="shrink-0 transition-colors" style={{ color: c.primary }} />
                </button>
              );
            })}
          </div>
        ) : (
          /* ── Шаг 2: кнопки планов + карточки ── */
          <>
            {(() => {
              const plans = brandPlans(selectedBrand);
              const c = brandColor(selectedBrand);
              return (
                <div className="flex items-center gap-2 flex-wrap mb-5">
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="px-3 py-1.5 rounded-full text-sm font-semibold border transition-all"
                    style={selectedPlan === null
                      ? { background: c.gradient, color: "#fff", borderColor: "transparent" }
                      : { borderColor: "#e2e8f0", color: "#64748b" }}
                  >
                    Все
                  </button>
                  {plans.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlan(selectedPlan === p.id ? null : p.id)}
                      className="px-3 py-1.5 rounded-full text-sm font-semibold border transition-all"
                      style={selectedPlan === p.id
                        ? { background: c.gradient, color: "#fff", borderColor: "transparent" }
                        : { borderColor: "#e2e8f0", color: "#64748b" }}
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
                const c = brandColor(product.brand);
                const isPending = pending === product.id;
                return (
                  <article
                    key={product.id}
                    className="relative flex flex-col rounded-2xl border-2 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                    style={{
                      borderColor: product.popular ? c.primary : c.light,
                      backgroundColor: "#fff",
                      boxShadow: product.popular ? `0 0 0 2px ${c.primary}22` : undefined,
                    }}
                  >
                    {product.popular && (
                      <span
                        className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide text-white px-2 py-0.5 rounded-full"
                        style={{ background: c.gradient }}
                      >
                        ★ Популярный
                      </span>
                    )}
                    <div className="h-1.5 w-full" style={{ background: c.gradient }} />
                    <div className="p-5 flex flex-col flex-1 gap-4">
                      <div className="space-y-1">
                        <h2 className="font-bold text-lg text-card-foreground pr-16">{product.name}</h2>
                        {product.description && <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>}
                      </div>
                      {(product.features as string[]).length > 0 && (
                        <ul className="space-y-1.5 flex-1" aria-label="Возможности тарифа">
                          {(product.features as string[]).map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span
                                className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                                style={{ background: c.gradient }}
                                aria-hidden="true"
                              >✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
                        <div>
                          <div className="text-2xl font-extrabold" style={{ color: c.primary }}>{product.price} BYN</div>
                          {product.pricePerMonth && <div className="text-xs text-muted-foreground">{product.pricePerMonth} BYN/мес</div>}
                          {product.tariff && <div className="text-xs text-muted-foreground mt-0.5">{product.tariff}</div>}
                        </div>
                        <button
                          onClick={() => handleSelect(product.id)}
                          disabled={isPending}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-150 disabled:opacity-60"
                          style={{ background: c.gradient }}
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
