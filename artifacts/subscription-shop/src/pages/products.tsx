import { Link } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Star, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";
import { trackEvent } from "@/lib/analytics";
import { productSlug } from "@/lib/utils";

type Filter = "all" | "claude" | "chatgpt" | "grok";

function brandAccent(brand: string) {
  if (brand === "claude") return { bar: "from-violet-500 to-violet-400", btn: "bg-violet-600 hover:bg-violet-700", ring: "border-violet-400 ring-violet-200", badge: "bg-violet-600", check: "bg-emerald-100 text-emerald-700", tag: "bg-violet-100 text-violet-700 border-violet-200" };
  if (brand === "chatgpt") return { bar: "from-emerald-500 to-teal-400", btn: "bg-emerald-600 hover:bg-emerald-700", ring: "border-emerald-400 ring-emerald-200", badge: "bg-emerald-600", check: "bg-emerald-100 text-emerald-700", tag: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  return { bar: "from-orange-500 to-amber-400", btn: "bg-orange-500 hover:bg-orange-600", ring: "border-orange-400 ring-orange-200", badge: "bg-orange-500", check: "bg-orange-100 text-orange-700", tag: "bg-orange-100 text-orange-700 border-orange-200" };
}

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };
const TIER_LABELS: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };

export default function Products() {
  const { data: products, isLoading } = useListProducts();
  const { data: cart } = useGetCart();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (products && products.length > 0) {
      trackEvent("view_catalog", { item_count: products.length });
    }
  }, [products]);

  function handleAddToCart(productId: number) {
    const product = products?.find((p) => p.id === productId);
    addToCart.mutate({ data: { productId, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setAdded((prev) => ({ ...prev, [productId]: true }));
        setTimeout(() => setAdded((prev) => ({ ...prev, [productId]: false })), 1500);
        trackEvent("add_to_cart", {
          product_id: productId,
          product_name: product?.name,
          brand: product?.brand,
          price: product?.price,
        });
      },
    });
  }

  const brandOrder: Record<string, number> = { claude: 0, chatgpt: 1, grok: 2 };
  const filtered = (products?.filter((p) => filter === "all" || p.brand === filter) ?? [])
    .slice()
    .sort((a, b) => {
      const brandDiff = (brandOrder[a.brand] ?? 99) - (brandOrder[b.brand] ?? 99);
      if (brandDiff !== 0) return brandDiff;
      return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
    });

  const filterOptions: { value: Filter; label: string; cls: string }[] = [
    { value: "all", label: "Все", cls: "bg-primary border-primary text-primary-foreground" },
    { value: "claude", label: "Claude", cls: "bg-violet-600 border-violet-600 text-white" },
    { value: "chatgpt", label: "ChatGPT", cls: "bg-emerald-600 border-emerald-600 text-white" },
    { value: "grok", label: "Grok", cls: "bg-orange-500 border-orange-500 text-white" },
  ];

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
            "brand": {
              "@type": "Brand",
              "name": BRAND_LABELS[p.brand] ?? p.brand,
            },
            "offers": {
              "@type": "Offer",
              "price": p.price,
              "priceCurrency": "BYN",
              "availability": "https://schema.org/InStock",
            },
          },
        })),
      }
    : null;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://botnabulbe.store/" },
      { "@type": "ListItem", "position": 2, "name": "Все подписки", "item": "https://botnabulbe.store/products" },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Все планы подписки на ИИ — Claude Pro, ChatGPT Plus"
        description="Каталог подписок на ИИ-инструменты: Claude Pro, ChatGPT Plus, Grok и другие тарифы. Сравните планы и выберите лучший для своих задач на Бот на Бульбе."
        canonical="/products"
      />
      <Helmet>
        {itemListJsonLd && <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>}
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>


      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <nav aria-label="Хлебные крошки">
            <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
              <ArrowLeft size={14} aria-hidden="true" /> Назад в магазин
            </Link>
          </nav>
          <h1 className="text-3xl font-extrabold text-foreground">Все подписки</h1>
          <p className="text-muted-foreground mt-1">Выберите ИИ-подписку под свои задачи</p>
        </div>

        <div className="flex items-center gap-2 mb-8 flex-wrap" role="group" aria-label="Фильтр по бренду">
          {filterOptions.map(({ value, label, cls }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${filter === value ? cls : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"}`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">{filtered.length} планов</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Планы не найдены.</div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 list-none p-0">
            {filtered.map((product) => {
              const acc = brandAccent(product.brand);
              const justAdded = added[product.id] ?? false;
              return (
                <li key={product.id}>
                  <article className={`relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 h-full ${product.popular ? `${acc.ring} ring-1` : "border-border"}`}>
                    {product.popular && (
                      <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${acc.badge}`}>
                        <Star size={10} aria-hidden="true" /> Популярный
                      </div>
                    )}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${acc.bar}`} aria-hidden="true" />
                    <div className="p-5 flex flex-col flex-1 gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${acc.tag}`}>{BRAND_LABELS[product.brand] ?? product.brand}</span>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{TIER_LABELS[product.tier] ?? product.tier}</span>
                        </div>
                        <h2 className="font-bold text-lg text-card-foreground">
                          <Link href={`/products/${productSlug(product.brand, product.tier)}`} className="hover:underline underline-offset-2">
                            {product.name}
                          </Link>
                        </h2>
                        <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
                      </div>
                      <ul className="space-y-1.5 flex-1" aria-label="Возможности тарифа">
                        {(product.features as string[]).map((feature, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${acc.check}`} aria-hidden="true">✓</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
                        <div>
                          <div className="text-2xl font-extrabold">{product.price} BYN</div>
                          {product.pricePerMonth && <div className="text-xs text-muted-foreground">{product.pricePerMonth} BYN/мес</div>}
                          {product.tariff && <div className="text-xs text-muted-foreground mt-0.5">{product.tariff}</div>}
                        </div>
                        <button
                          onClick={() => handleAddToCart(product.id)}
                          aria-label={`Добавить ${product.name} в корзину`}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-150 ${justAdded ? "bg-green-500 scale-95" : acc.btn}`}
                        >
                          <ShoppingCart size={14} aria-hidden="true" />
                          {justAdded ? "Добавлено!" : "Подключить"}
                        </button>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
