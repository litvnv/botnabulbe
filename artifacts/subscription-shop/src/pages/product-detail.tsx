import { Link, useParams } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Star, ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";
import { trackEvent } from "@/lib/analytics";
import { productSlug } from "@/lib/utils";

const BRAND_LABELS: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", grok: "Grok" };
const TIER_LABELS: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };
const SITE_URL = "https://botnabulbe.store";

function brandAccent(brand: string) {
  if (brand === "claude") return { bar: "from-violet-500 to-violet-400", btn: "bg-violet-600 hover:bg-violet-700", ring: "border-violet-400 ring-violet-200", badge: "bg-violet-600", check: "bg-violet-100 text-violet-700", tag: "bg-violet-100 text-violet-700 border-violet-200" };
  if (brand === "chatgpt") return { bar: "from-emerald-500 to-teal-400", btn: "bg-emerald-600 hover:bg-emerald-700", ring: "border-emerald-400 ring-emerald-200", badge: "bg-emerald-600", check: "bg-emerald-100 text-emerald-700", tag: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  return { bar: "from-orange-500 to-amber-400", btn: "bg-orange-500 hover:bg-orange-600", ring: "border-orange-400 ring-orange-200", badge: "bg-orange-500", check: "bg-orange-100 text-orange-700", tag: "bg-orange-100 text-orange-700 border-orange-200" };
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: products, isLoading } = useListProducts();
  const { data: cart } = useGetCart();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState(false);

  const product = products?.find((p) => productSlug(p.brand, p.tier) === slug);

  function handleAddToCart() {
    if (!product) return;
    addToCart.mutate({ data: { productId: product.id, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
        trackEvent("add_to_cart", {
          product_id: product.id,
          product_name: product.name,
          brand: product.brand,
          price: product.price,
          source: "product_detail",
        });
      },
    });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <div className="h-8 w-32 rounded bg-muted animate-pulse mb-8" />
          <div className="h-64 rounded-2xl bg-muted animate-pulse" />
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Продукт не найден</h1>
          <p className="text-muted-foreground">Такого тарифа не существует.</p>
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
            <ArrowLeft size={14} /> Назад к каталогу
          </Link>
        </div>
      </div>
    );
  }

  const acc = brandAccent(product.brand);
  const brandLabel = BRAND_LABELS[product.brand] ?? product.brand;
  const tierLabel = TIER_LABELS[product.tier] ?? product.tier;
  const canonicalSlug = productSlug(product.brand, product.tier);
  const canonicalUrl = `/products/${canonicalSlug}`;

  const inCartQty = cart?.items.find((i) => i.productId === product.id)?.quantity ?? 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "url": `${SITE_URL}${canonicalUrl}`,
    "brand": {
      "@type": "Brand",
      "name": brandLabel,
    },
    "offers": {
      "@type": "Offer",
      "price": product.price,
      "priceCurrency": "BYN",
      "availability": "https://schema.org/InStock",
      "url": `${SITE_URL}${canonicalUrl}`,
      "seller": {
        "@type": "Organization",
        "name": "Бот на Бульбе",
        "url": SITE_URL,
      },
    },
    "category": "Подписки на ИИ",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Главная", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Все подписки", "item": `${SITE_URL}/products` },
      { "@type": "ListItem", "position": 3, "name": product.name, "item": `${SITE_URL}${canonicalUrl}` },
    ],
  };

  const seoTitle = `${product.name} — цена ${product.price} BYN, купить подписку`;
  const seoDescription = `${product.name}: ${product.description} Цена — ${product.price} BYN${product.tariff ? ` за ${product.tariff}` : ""}. Купить на Бот на Бульбе.`;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonical={canonicalUrl}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <nav aria-label="Хлебные крошки" className="mb-6">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
            <li><Link href="/" className="hover:text-foreground transition-colors">Главная</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/products" className="hover:text-foreground transition-colors">Подписки</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium truncate max-w-[200px]">{product.name}</li>
          </ol>
        </nav>

        <article className={`rounded-2xl border bg-card overflow-hidden shadow-sm ${product.popular ? `${acc.ring} ring-1` : "border-border"}`}>
          <div className={`h-2 w-full bg-gradient-to-r ${acc.bar}`} aria-hidden="true" />

          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-sm font-semibold border ${acc.tag}`}>{brandLabel}</span>
                  <span className="text-sm text-muted-foreground uppercase tracking-widest font-medium">{tierLabel}</span>
                  {product.popular && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide text-white ${acc.badge}`}>
                      <Star size={10} aria-hidden="true" /> Популярный
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-extrabold text-card-foreground">{product.name}</h1>
                <p className="text-muted-foreground leading-relaxed max-w-xl">{product.description}</p>
              </div>

              <div className="shrink-0 text-right">
                <div className="text-4xl font-extrabold text-card-foreground">{product.price} <span className="text-2xl">BYN</span></div>
                {product.pricePerMonth && product.pricePerMonth !== product.price && (
                  <div className="text-sm text-muted-foreground mt-0.5">{product.pricePerMonth} BYN/мес</div>
                )}
                {product.tariff && (
                  <div className="text-sm text-muted-foreground">{product.tariff}</div>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-card-foreground mb-4">Что включено</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Возможности тарифа">
                {(product.features as string[]).map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${acc.check}`} aria-hidden="true">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="text-sm text-card-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                {inCartQty > 0 && (
                  <p className="text-sm text-muted-foreground">
                    В корзине: <span className="font-semibold text-foreground">{inCartQty} шт.</span>
                  </p>
                )}
                <Link href="/cart" className="text-sm text-primary hover:underline">Перейти в корзину →</Link>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={addToCart.isPending}
                aria-label={`Добавить ${product.name} в корзину`}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-base font-semibold text-white transition-all duration-150 ${added ? "bg-green-500 scale-95" : acc.btn} disabled:opacity-60`}
              >
                <ShoppingCart size={18} aria-hidden="true" />
                {added ? "Добавлено!" : "Подключить"}
              </button>
            </div>
          </div>
        </article>

        <div className="mt-8">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={14} aria-hidden="true" /> Все подписки
          </Link>
        </div>
      </main>
    </div>
  );
}
