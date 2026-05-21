import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";

interface HeaderProps {
  activePage?: "products" | "orders" | "cart" | "admin";
}

export function Logo() {
  return (
    <Link href="/">
      <span className="flex items-center gap-1.5 font-mono font-bold text-xl tracking-tight text-foreground select-none cursor-pointer">
        <span className="animate-pulse text-2xl">🥔</span>
        <span>Бот на Бульбе</span>
      </span>
    </Link>
  );
}

export function Header({ activePage }: HeaderProps) {
  const { data: cart } = useGetCart();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Logo />
        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link
            href="/products"
            className={`hover:text-foreground transition-colors ${activePage === "products" ? "text-foreground" : ""}`}
          >
            Все планы
          </Link>
          <Link
            href="/orders"
            className={`hover:text-foreground transition-colors ${activePage === "orders" ? "text-foreground" : ""}`}
          >
            Заказы
          </Link>
        </nav>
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
    </header>
  );
}
