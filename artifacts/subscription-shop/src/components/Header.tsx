import { Link } from "wouter";
import { Phone, Send } from "lucide-react";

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
            href="tel:+375259130922"
            aria-label="Позвонить"
            className="sm:hidden flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
          >
            <Phone size={16} />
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
        </div>
      </div>
    </header>
  );
}
