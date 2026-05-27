import { Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Helmet } from "react-helmet-async";

export default function OrderDetail({ params }: { params: { id: string } }) {
  const orderId = parseInt(params.id, 10);
  const { data: order, isLoading } = useGetOrder(orderId, { query: { enabled: !!orderId, queryKey: ["orders", orderId] } });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://subai.shop/" },
      { "@type": "ListItem", "position": 2, "name": "Мои заказы", "item": "https://subai.shop/orders" },
      { "@type": "ListItem", "position": 3, "name": `Заказ #${orderId}`, "item": `https://subai.shop/orders/${orderId}` },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={order ? `Заказ #${order.id}` : `Заказ #${orderId}`}
        description={order ? `Детали заказа #${order.id} на SubAI.shop — ${order.customerName}.` : "Детали заказа на SubAI.shop."}
        noindex={true}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>

      <Header />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <nav aria-label="Хлебные крошки">
          <Link href="/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft size={14} aria-hidden="true" /> Назад к заказам
          </Link>
        </nav>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-8 w-48 rounded bg-muted animate-pulse" />
            <div className="h-48 rounded-xl bg-muted animate-pulse" />
          </div>
        ) : !order ? (
          <div className="text-center py-24">
            <p className="text-xl font-semibold text-muted-foreground">Заказ не найден</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-extrabold text-foreground">Заказ #{order.id}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${order.status === "paid" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                {order.status === "paid" ? "Оформлен заказ" : order.status}
              </span>
            </div>

            <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="customer-heading">
              <h2 id="customer-heading" className="font-semibold text-foreground mb-3">Покупатель</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Имя</dt>
                  <dd className="font-medium text-foreground">{order.customerName}</dd>
                </div>
                {order.customerEmail && (
                  <div>
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="font-medium text-foreground">{order.customerEmail}</dd>
                  </div>
                )}
                {order.customerPhone && (
                  <div>
                    <dt className="text-muted-foreground">Телефон</dt>
                    <dd className="font-medium text-foreground">{order.customerPhone}</dd>
                  </div>
                )}
                {order.customerLogin && (
                  <div>
                    <dt className="text-muted-foreground">Логин</dt>
                    <dd className="font-medium text-foreground">{order.customerLogin}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted-foreground">Дата</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("ru-RU", { year: "numeric", month: "long", day: "numeric" })}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="items-heading">
              <h2 id="items-heading" className="font-semibold text-foreground mb-4">Позиции</h2>
              <ul className="space-y-3 list-none p-0">
                {(order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>).map((item, i) => (
                  <li key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <div className="font-medium text-foreground">{item.productName}</div>
                      <div className="text-sm text-muted-foreground">{item.quantity} шт. &times; {item.price} Br</div>
                    </div>
                    <div className="font-semibold">{(item.price * item.quantity)} Br</div>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-border flex justify-between font-bold text-lg">
                <span>Итого</span>
                <span>{Number(order.total)} Br</span>
              </div>
            </section>

            <Link href="/products">
              <button className="w-full py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
                Купить ещё подписки
              </button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
