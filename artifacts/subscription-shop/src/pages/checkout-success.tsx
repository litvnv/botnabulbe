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
        description="Ваш заказ успешно оформлен на Бот на Бульбе. В ближайшее время мы с вами свяжемся."
        noindex={true}
      />
      <main className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto" aria-hidden="true">
          <CheckCircle size={44} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">Заказ оформлен!</h1>
        <p className="text-muted-foreground leading-relaxed">
          Ваш заказ оформлен. В ближайшее время мы с вами свяжемся.
          {orderId && <span className="block mt-1 font-medium text-foreground">Заказ #{orderId}</span>}
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <a href="https://t.me/bot_na_bulbe" target="_blank" rel="noopener noreferrer" className="w-full">
            <button className="w-full py-3 rounded-lg bg-[#229ED9] text-white font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 14.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
              </svg>
              Написать нам в Telegram
            </button>
          </a>
          <p className="text-xs text-muted-foreground -mt-1">Напишите нам для ускорения выполнения заказа</p>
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
