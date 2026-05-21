import { Link } from "wouter";
import { useGetOrder, useGetCart } from "@workspace/api-client-react";
import { ArrowLeft, ShoppingCart } from "lucide-react";

export default function OrderDetail({ params }: { params: { id: string } }) {
  const orderId = parseInt(params.id, 10);
  const { data: order, isLoading } = useGetOrder(orderId, { query: { enabled: !!orderId } });
  const { data: cart } = useGetCart();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <Link href="/cart">
            <button className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity text-sm font-semibold">
              <ShoppingCart size={16} />
              Cart
              {(cart?.itemCount ?? 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {cart?.itemCount}
                </span>
              )}
            </button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft size={14} /> Back to orders
        </Link>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-8 w-48 rounded bg-muted animate-pulse" />
            <div className="h-48 rounded-xl bg-muted animate-pulse" />
          </div>
        ) : !order ? (
          <div className="text-center py-24">
            <p className="text-xl font-semibold text-muted-foreground">Order not found</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-extrabold text-foreground">Order #{order.id}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                order.status === "paid" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
              }`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <h2 className="font-semibold text-foreground mb-3">Customer</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-muted-foreground">Name</div>
                  <div className="font-medium text-foreground">{order.customerName}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Email</div>
                  <div className="font-medium text-foreground">{order.customerEmail}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Date</div>
                  <div className="font-medium text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-semibold text-foreground mb-4">Items</h2>
              <div className="space-y-3">
                {(order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>).map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <div className="font-medium text-foreground">{item.productName}</div>
                      <div className="text-sm text-muted-foreground">Qty: {item.quantity} &times; ${item.price.toFixed(2)}</div>
                    </div>
                    <div className="font-semibold">${(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${Number(order.total).toFixed(2)}</span>
              </div>
            </div>

            <Link href="/products">
              <button className="w-full py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
                Buy More Subscriptions
              </button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
