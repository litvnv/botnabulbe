import { Link } from "wouter";
import { useListOrders, useGetCart } from "@workspace/api-client-react";
import { ShoppingCart, ArrowLeft, Package } from "lucide-react";

export default function Orders() {
  const { data: orders, isLoading } = useListOrders();
  const { data: cart } = useGetCart();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="font-mono font-bold text-xl tracking-tight text-foreground">SubAI<span className="text-primary">.</span>shop</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-foreground transition-colors">All Plans</Link>
            <Link href="/orders" className="hover:text-foreground transition-colors text-foreground">Orders</Link>
          </nav>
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft size={14} /> Back to store
        </Link>
        <h1 className="text-3xl font-extrabold text-foreground mb-8">Order History</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : !orders?.length ? (
          <div className="text-center py-24 space-y-4">
            <Package size={56} className="mx-auto text-muted-foreground/30" />
            <p className="text-xl font-semibold text-muted-foreground">No orders yet</p>
            <p className="text-sm text-muted-foreground">Your purchased subscriptions will appear here</p>
            <Link href="/products">
              <button className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Browse Plans
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <div className="block p-5 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/30 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-foreground">Order #{order.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      order.status === "paid" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
                    }`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    {order.customerName} &mdash; {order.customerEmail}
                  </div>
                  <div className="text-xs text-muted-foreground mb-3">
                    {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {(order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>).length} item(s)
                    </span>
                    <span className="font-bold text-foreground">${Number(order.total).toFixed(2)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
