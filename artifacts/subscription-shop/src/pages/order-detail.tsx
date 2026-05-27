import { Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";

export default function OrderDetail({ params }: { params: { id: string } }) {
  const orderId = parseInt(params.id, 10);
  const { data: order, isLoading } = useGetOrder(orderId, { query: { enabled: !!orderId, queryKey: ["orders", orderId] } });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft size={14} /> Назад к заказам
        </Link>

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
                {order.status === "paid" ? "Оплачен" : order.status}
              </span>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-semibold text-foreground mb-3">Покупатель</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-muted-foreground">Имя</div>
                  <div className="font-medium text-foreground">{order.customerName}</div>
                </div>
                {order.customerEmail && (
                  <div>
                    <div className="text-muted-foreground">Email</div>
                    <div className="font-medium text-foreground">{order.customerEmail}</div>
                  </div>
                )}
                {order.customerPhone && (
                  <div>
                    <div className="text-muted-foreground">Телефон</div>
                    <div className="font-medium text-foreground">{order.customerPhone}</div>
                  </div>
                )}
                {order.customerLogin && (
                  <div>
                    <div className="text-muted-foreground">Логин</div>
                    <div className="font-medium text-foreground">{order.customerLogin}</div>
                  </div>
                )}
                <div>
                  <div className="text-muted-foreground">Дата</div>
                  <div className="font-medium text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("ru-RU", { year: "numeric", month: "long", day: "numeric" })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-semibold text-foreground mb-4">Позиции</h2>
              <div className="space-y-3">
                {(order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>).map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <div className="font-medium text-foreground">{item.productName}</div>
                      <div className="text-sm text-muted-foreground">{item.quantity} шт. &times; {item.price.toFixed(2)} Br</div>
                    </div>
                    <div className="font-semibold">{(item.price * item.quantity).toFixed(2)} Br</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border flex justify-between font-bold text-lg">
                <span>Итого</span>
                <span>{Number(order.total).toFixed(2)} Br</span>
              </div>
            </div>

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
