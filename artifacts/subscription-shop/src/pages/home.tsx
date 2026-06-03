import { Link, useLocation } from "wouter";
import { useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Star, ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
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

const FAQ_ITEMS = [
  {
    q: "Нужен ли пароль от моего аккаунта?",
    a: "Нет, пароль не нужен. Для подключения подписки нам потребуется токен доступа — мы пришлём инструкцию, как его получить. Это безопасно: токен не даёт доступ к вашим данным и не раскрывает пароль.",
  },
  {
    q: "Как происходит оплата?",
    a: "Оплата производится через ЕРИП белорусской картой любого банка. После оформления заявки мы пришлём реквизиты для оплаты в Telegram.",
  },
  {
    q: "Что если подписку заблокируют или отзовут?",
    a: "Мы даём гарантию замены. Если с подпиской возникнут проблемы по нашей вине, мы бесплатно подключим новую или вернём деньги.",
  },
  {
    q: "Чем это отличается от покупки напрямую на сайте?",
    a: "Сервисы Claude, ChatGPT и Grok не принимают белорусские карты напрямую. Мы берём на себя всё техническое оформление и активируем подписку на ваш существующий аккаунт — без VPN и иностранных карт.",
  },
  {
    q: "Как быстро активируют подписку?",
    a: "В рабочее время (10:00–20:00) активация занимает от 5 до 30 минут после подтверждения оплаты. Если заявка поступила в нерабочее время, обрабатываем утром следующего дня.",
  },
  {
    q: "Поддерживается ли несколько устройств?",
    a: "Да, подписки Claude и ChatGPT работают на всех ваших устройствах одновременно — компьютер, телефон, планшет. Ограничений по количеству устройств нет.",
  },
];

function useUrgencyMessage() {
  return useMemo(() => {
    const now = new Date();
    const mskHour = (now.getUTCHours() + 3) % 24;
    if (mskHour >= 10 && mskHour < 20) {
      return { icon: "⚡", text: "Активируем за 5 минут" };
    }
    return { icon: "🕐", text: "Оставьте заявку — ответим утром" };
  }, []);
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section aria-label="Частые вопросы" className="border-b border-border bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-xl font-bold text-foreground mb-5">Частые вопросы</h2>
        <div className="divide-y divide-border rounded-2xl border border-border overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = open === idx;
            return (
              <div key={idx}>
                <button
                  onClick={() => setOpen(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left bg-card hover:bg-muted/40 transition-colors"
                >
                  <span className="text-sm font-semibold text-foreground">{item.q}</span>
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-muted-foreground transition-transform duration-200"
                    style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 bg-card text-sm text-muted-foreground leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: products, isLoading } = useListProducts();
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const [, navigate] = useLocation();
  const urgency = useUrgencyMessage();

  function handleAddToCart(productId: number) {
    addToCart.mutate(
      { data: { productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          navigate("/cart");
        },
      }
    );
  }

  const BRAND_ORDER: Record<string, number> = { claude: 0, chatgpt: 1, grok: 2 };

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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight tracking-tight mb-2.5">
            Подключим ChatGPT, Claude и Grok<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-orange-500 to-emerald-500">за 5 минут.</span>
          </h1>
          <div className="flex flex-wrap justify-center gap-1.5 mb-2.5">
            {[
              { icon: "✅", text: "Официальные подписки" },
              { icon: "⭐", text: "500+ успешных активаций" },
              { icon: "⚡", text: "Доступ за 5 минут" },
              { icon: "🔒", text: "Гарантия замены" },
              { icon: "💬", text: "Поддержка в Telegram 24/7" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted border border-border text-xs text-muted-foreground font-medium">
                <span>{icon}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-3">
            Оплата белорусской картой по ЕРИП. Персональная активация на ваш аккаунт.
          </p>

          <div className="flex flex-row items-center justify-center gap-2.5">
            <Link href="/products">
              <button className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity">
                Все подписки
              </button>
            </Link>
            <button
              onClick={() => document.getElementById("popular")?.scrollIntoView({ behavior: "smooth" })}
              className="px-5 py-2.5 rounded-lg border-2 border-border bg-background text-foreground font-semibold text-sm hover:border-primary hover:text-primary transition-colors"
            >
              ★ Популярные
            </button>
          </div>

          {/* Сообщение о срочности + якорная цена */}
          <div className="mt-3 flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
              <span>{urgency.icon}</span>
              <span>{urgency.text}</span>
            </div>
            <p className="text-xs text-muted-foreground">Тарифы от 75 BYN</p>
          </div>
        </div>
      </section>

      {/* Как это работает */}
      <section aria-label="Как это работает" className="border-b border-border bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <h2 className="text-base font-bold text-foreground mb-4">Как это работает?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              { n: "1", title: "Выберите подписку", text: "Выберите план и оформите заказ на сайте." },
              { n: "2", title: "Мы свяжемся с вами", text: "Напишем в Telegram и проведём вас по шагам." },
              { n: "3", title: "Мы активируем подписку", text: "Вручную подключим тариф к вашему аккаунту." },
              { n: "4", title: "Начинайте пользоваться", text: "Получите уведомление и пользуйтесь подпиской." },
            ].map((step) => (
              <div key={step.n} className="relative flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-extrabold text-xs shrink-0 z-10">
                  {step.n}
                </div>
                <div>
                  <div className="font-semibold text-xs text-foreground mb-0.5">{step.title}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            🔒 Подписка подключается на ваш личный аккаунт. Все ваши чаты, настройки и история сохраняются.
          </p>
        </div>
      </section>

      {/* Популярные подписки — только Pro-тарифы (p.popular && p.tier === "pro") */}
      {!isLoading && (products?.some((p) => p.popular && p.tier === "pro")) && (
        <section id="popular" aria-label="Популярные подписки" className="border-b border-border bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <div className="flex items-center gap-2 mb-6">
              <Star size={18} className="text-amber-500 fill-amber-400" />
              <h2 className="text-2xl font-bold text-foreground">Популярные подписки</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products!.filter((p) => p.popular && p.tier === "pro").slice().sort((a, b) => (BRAND_ORDER[a.brand] ?? 99) - (BRAND_ORDER[b.brand] ?? 99)).map((product) => (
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

      {/* FAQ */}
      <FaqSection />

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
  const c = brandColor(product.brand);
  const label = BRAND_LABELS[product.brand] ?? product.brand;
  const tierLabel: Record<string, string> = { basic: "Basic", pro: "Pro", team: "Team" };

  return (
    <article
      className="relative flex flex-col rounded-2xl border-2 bg-card overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
      style={{
        borderColor: (product.popular && product.tier === "pro") ? c.primary : c.light,
        boxShadow: (product.popular && product.tier === "pro") ? `0 0 0 2px ${c.primary}22` : undefined,
      }}
    >
      {product.popular && product.tier === "pro" && (
        <div
          className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white"
          style={{ background: c.gradient }}
        >
          <Star size={10} aria-hidden="true" /> Популярный
        </div>
      )}
      <div className="h-1.5 w-full" style={{ background: c.gradient }} aria-hidden="true" />
      <div className="p-5 flex flex-col flex-1 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border"
              style={{ backgroundColor: c.light, color: c.primary, borderColor: c.light }}
            >{label}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{tierLabel[product.tier] ?? product.tier}</span>
          </div>
          <h3 className="font-bold text-lg text-card-foreground leading-tight">{product.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{product.description}</p>
        </div>
        <ul className="space-y-1.5 flex-1" aria-label="Возможности тарифа">
          {product.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground">
              <span
                className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: c.gradient }}
                aria-hidden="true"
              >✓</span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold" style={{ color: c.primary }}>{product.price} BYN</div>
            {product.pricePerMonth && <div className="text-xs text-muted-foreground">{product.pricePerMonth} BYN/мес</div>}
            {product.tariff && <div className="text-xs text-muted-foreground mt-0.5">{product.tariff}</div>}
          </div>
          <button
            onClick={() => onAddToCart(product.id)}
            aria-label={`Добавить ${product.name} в корзину`}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-200 hover:brightness-110 hover:shadow-md hover:scale-105 active:scale-95"
            style={justAdded ? { backgroundColor: "#22c55e" } : { background: c.gradient }}
          >
            {justAdded ? (
              <>
                <span className="inline-block animate-bounce" aria-hidden="true">✓</span>
                Добавлено!
              </>
            ) : (
              <>
                <ShoppingCart size={14} aria-hidden="true" />
                Подключить
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
