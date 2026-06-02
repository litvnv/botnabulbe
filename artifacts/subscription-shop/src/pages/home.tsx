import { Link } from "wouter";
import { useListProducts, useGetCart, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Zap, Star } from "lucide-react";
import { useState } from "react";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";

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
  tariff?: string | null;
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

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Бот на Бульбе",
  "url": "https://botnabulbe.store",
  "logo": "https://botnabulbe.store/logo.png",
  "description": "Магазин подписок на ИИ-инструменты: Claude, ChatGPT, Grok",
  "sameAs": ["https://t.me/bot_na_bulbe"]
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Бот на Бульбе",
  "url": "https://botnabulbe.store",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://botnabulbe.store/products?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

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
  const BRAND_ORDER: Record<string, number> = { claude: 0, chatgpt: 1, grok: 2 };
  const byBrand = (brand: string) =>
    (products?.filter((p) => p.brand === brand) ?? [])
      .slice()
      .sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Купить Claude и ChatGPT подписку — Бот на Бульбе"
        description="Покупайте подписки на Claude, ChatGPT и Grok по выгодным ценам. Официальные ИИ-планы — Basic, Pro, Team — с мгновенной доставкой на Бот на Бульбе."
        canonical="/"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(organizationJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
      </Helmet>


      <section aria-label="Главный баннер" className="border-b border-border bg-gradient-to-br from-background via-violet-50/30 to-emerald-50/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted text-xs text-muted-foreground font-medium mb-4">
            <Zap size={12} className="text-amber-500" />
            Официальные подписки — Мгновенная доставка
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground leading-tight tracking-tight mb-4">
            Популярные нейросети<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-orange-500 to-emerald-500">без зарубежной карты.</span>
          </h1>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {[
              { icon: "⭐", text: "Более 500 активированных подписок" },
              { icon: "⚡", text: "Доступ за 5 минут" },
              { icon: "🔒", text: "Гарантия замены при проблемах" },
              { icon: "💬", text: "Поддержка в Telegram 24/7" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted border border-border text-sm text-muted-foreground font-medium">
                <span>{icon}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-4">
            Покупайте подписки на <strong className="text-foreground">ChatGPT</strong>, <strong className="text-foreground">Claude</strong> и <strong className="text-foreground">Grok</strong> безопасно и быстро — без зарубежной карты.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/products">
              <button className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Все подписки
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Почему выбирают нас */}
      <section aria-label="Почему выбирают нас" className="border-b border-border bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <h2 className="text-xl font-bold text-foreground mb-5">Почему выбирают нас?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              "Активация на ваш личный аккаунт",
              "Не нужен зарубежный способ оплаты",
              "Быстрая ручная активация",
              "Помощь при возникновении любых проблем",
              "Гарантия работоспособности подписки",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-muted/40">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                  <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                  </svg>
                </span>
                <span className="text-sm font-medium text-foreground">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Популярные подписки */}
      {!isLoading && (products?.some((p) => p.popular)) && (
        <section aria-label="Популярные подписки" className="border-b border-border bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <div className="flex items-center gap-2 mb-6">
              <Star size={18} className="text-amber-500 fill-amber-400" />
              <h2 className="text-2xl font-bold text-foreground">Популярные подписки</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products!.filter((p) => p.popular).slice().sort((a, b) => (BRAND_ORDER[a.brand] ?? 99) - (BRAND_ORDER[b.brand] ?? 99)).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product as Product}
                  onAddToCart={handleAddToCart}
                  justAdded={added[product.id] ?? false}
                />
              ))}
            </div>
          </div>
        </section>
      )}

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
              <section key={brand} aria-label={`Подписки ${BRAND_LABELS[brand]}`}>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${acc.icon}`} aria-hidden="true">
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-sm text-muted-foreground">
          <div className="flex flex-col md:flex-row gap-8 justify-between">
            {/* Brand */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 mb-1">
                <img src="/logo.png" alt="Бот на Бульбе" className="h-7 w-7 object-contain" />
                <span className="font-extrabold text-foreground">Бот на Бульбе</span>
              </div>
              <p>Ваш надёжный источник ИИ-подписок</p>
              <p>Режим работы: 10:00 — 20:00</p>
              <div className="flex flex-col gap-1 mt-1">
                <a href="tel:+375259130922" className="hover:text-foreground transition-colors">+375 25 913-09-22</a>
                <a href="https://t.me/bot_na_bulbe" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Telegram: @bot_na_bulbe</a>
              </div>
            </div>

            {/* Legal */}
            <div className="flex flex-col gap-1">
              <p className="font-semibold text-foreground">Реквизиты</p>
              <p>Самозанятый Лихторович Роман Александрович</p>
              <p>УНП: KE9125063</p>
              <p>г. Минск, ул. Никифорова д. 23</p>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span>© {new Date().getFullYear()} Бот на Бульбе. Все права защищены.</span>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
              <a href="/oferta" className="hover:text-foreground transition-colors">Оферта</a>
              <a href="/privacy" className="hover:text-foreground transition-colors">Политика конфиденциальности</a>
              <a href="/personal-data" className="hover:text-foreground transition-colors">Согласие на обработку данных</a>
              <a href="/refund" className="hover:text-foreground transition-colors">Условия возврата</a>
            </div>
          </div>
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
    <article className={`relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${product.popular ? `${acc.ring} ring-1` : "border-border"}`}>
      {product.popular && (
        <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${acc.badge}`}>
          <Star size={10} aria-hidden="true" /> Популярный
        </div>
      )}
      <div className={`h-1.5 w-full bg-gradient-to-r ${acc.bar}`} aria-hidden="true" />
      <div className="p-5 flex flex-col flex-1 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${badgeClass}`}>{label}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{tierLabel[product.tier] ?? product.tier}</span>
          </div>
          <h3 className="font-bold text-lg text-card-foreground leading-tight">{product.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>
        <ul className="space-y-1.5 flex-1" aria-label="Возможности тарифа">
          {product.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground">
              <span className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${acc.check}`} aria-hidden="true">✓</span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold text-foreground">{product.price} BYN</div>
            {product.pricePerMonth && <div className="text-xs text-muted-foreground">{product.pricePerMonth} BYN/мес</div>}
            {product.tariff && <div className="text-xs text-muted-foreground mt-0.5">{product.tariff}</div>}
          </div>
          <button
            onClick={() => onAddToCart(product.id)}
            aria-label={`Добавить ${product.name} в корзину`}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-150 ${justAdded ? "bg-green-500 scale-95" : acc.btn}`}
          >
            <ShoppingCart size={14} aria-hidden="true" />
            {justAdded ? "Добавлено!" : "Подключить"}
          </button>
        </div>
      </div>
    </article>
  );
}
