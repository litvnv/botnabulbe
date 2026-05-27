import { Link, useSearch } from "wouter";
import { CheckCircle } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function CheckoutSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get("orderId");

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <SEO
        title="Заказ оформлен"
        description="Ваш заказ успешно оформлен на SubAI.shop. Подписка активирована — проверьте почту."
        noindex={true}
      />
      <main className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto" aria-hidden="true">
          <CheckCircle size={44} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">Заказ оформлен!</h1>
        <p className="text-muted-foreground leading-relaxed">
          Ваша подписка активирована. Проверьте почту — там уже ждут данные для доступа.
          {orderId && <span className="block mt-1 font-medium text-foreground">Заказ #{orderId}</span>}
        </p>
        <div className="flex flex-col gap-3 pt-2">
          {orderId && (
            <Link href={`/orders/${orderId}`}>
              <button className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity">
                Посмотреть заказ
              </button>
            </Link>
          )}
          <Link href="/">
            <button className="w-full py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-muted transition-colors">
              Назад в магазин
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
