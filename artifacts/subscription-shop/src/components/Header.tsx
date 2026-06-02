import { Link } from "wouter";
import { ShoppingCart, Phone, Send } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";

interface HeaderProps {
  activePage?: "products" | "orders" | "cart" | "admin";
}

export function Logo() {
  return (
    <Link href="/">
      <span className="flex items-center gap-3 select-none cursor-pointer">
        <img src="/logo.png" alt="Логотип Бот на Бульбе" className="h-20 w-auto object-contain" />
        <span className="font-extrabold text-3xl tracking-tight text-foreground leading-none">Бот на Бульбе</span>
      </span>
    </Link>
  );
}

export function Header({ activePage }: HeaderProps) {
  const { data: cart } = useGetCart();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link
            href="/products"
            className={`hover:text-foreground transition-colors ${activePage === "products" ? "text-foreground" : ""}`}
          >
            Все подписки
          </Link>
        </nav>
        <div className="flex items-center gap-2 ml-auto">
          <a
            href="tel:+375259130922"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Phone size={14} />
            +375 25 913-09-22
          </a>
          <a
            href="https://t.me/bot_na_bulbe"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition-colors"
          >
            <Send size={14} />
            <span className="hidden sm:inline">Telegram</span>
          </a>
          <Link href="/cart">
            <button className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity text-sm font-semibold">
              <ShoppingCart size={16} />
              Корзина
              {(cart?.itemCount ?? 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {cart?.itemCount}
                </span>
              )}
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}
