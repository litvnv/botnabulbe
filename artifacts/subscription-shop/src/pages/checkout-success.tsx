import { Link, useSearch } from "wouter";
import { CheckCircle } from "lucide-react";

export default function CheckoutSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get("orderId");

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
          <CheckCircle size={44} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">Order Confirmed!</h1>
        <p className="text-muted-foreground leading-relaxed">
          Your subscription is now active. Check your email for access details.
          {orderId && (
            <span className="block mt-1 font-medium text-foreground">Order #{orderId}</span>
          )}
        </p>

        <div className="flex flex-col gap-3 pt-2">
          {orderId && (
            <Link href={`/orders/${orderId}`}>
              <button className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity">
                View Order Details
              </button>
            </Link>
          )}
          <Link href="/">
            <button className="w-full py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
              Back to Store
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
