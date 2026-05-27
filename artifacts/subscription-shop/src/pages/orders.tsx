import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { ArrowLeft, Package } from "lucide-react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://subai.shop/" },
    { "@type": "ListItem", "position": 2, "name": "Мои заказы", "item": "https://subai.shop/orders" },
  ],
};

export default function Orders() {
  const { data: orders, isLoading } = useListOrders();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Мои заказы"
        description="История ваших заказов на SubAI.shop — просмотрите купленные ИИ-подписки и детали оформленных заказов."
        canonical="/orders"
        noindex={true}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>

      <Header activePage="orders" />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <nav aria-label="Хлебные крошки">
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft size={14} aria-hidden="true" /> Назад в магазин
          </Link>
        </nav>
        <h1 className="text-3xl font-extrabold text-foreground mb-8">История заказов</h1>

        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}</div>
        ) : !orders?.length ? (
          <div className="text-center py-24 space-y-4">
            <Package size={56} className="mx-auto text-muted-foreground/30" aria-hidden="true" />
            <p className="text-xl font-semibold text-muted-foreground">Заказов пока нет</p>
            <p className="text-sm text-muted-foreground">Купленные подписки появятся здесь</p>
            <Link href="/products">
              <button className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Выбрать план
              </button>
            </Link>
          </div>
        ) : (
          <ul className="space-y-4 list-none p-0">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`}>
                  <article className="block p-5 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/30 transition-all cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="font-semibold text-foreground">Заказ #{order.id}</h2>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${order.status === "paid" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                        {order.status === "paid" ? "Оформлен заказ" : order.status}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground mb-2">{order.customerName} &mdash; {order.customerEmail}</div>
                    <div className="text-xs text-muted-foreground mb-3">
                      {new Date(order.createdAt).toLocaleDateString("ru-RU", { year: "numeric", month: "long", day: "numeric" })}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {(order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>).length} поз.
                      </span>
                      <span className="font-bold text-foreground">{Number(order.total)} Br</span>
                    </div>
                  </article>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
