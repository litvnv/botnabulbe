import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Products from "@/pages/products";
import ProductDetail from "@/pages/product-detail";
import Cart from "@/pages/cart";
import Orders from "@/pages/orders";
import OrderDetail from "@/pages/order-detail";
import CheckoutSuccess from "@/pages/checkout-success";
import Admin from "@/pages/admin";
import { Oferta, PrivacyPolicy, PersonalDataConsent, RefundPolicy } from "@/pages/legal";
import { useEffect } from "react";
import { trackPageView } from "@/lib/analytics";
import { Header } from "@/components/Header";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 10_000,
    },
  },
});

function RouteTracker() {
  const [location] = useLocation();
  useEffect(() => {
    trackPageView(location);
  }, [location]);
  return null;
}

function AppHeader() {
  const [location] = useLocation();
  if (location === "/admin") return null;
  const activePage =
    location === "/products" ? "products" :
    location === "/cart" ? "cart" :
    location.startsWith("/orders") ? "orders" :
    undefined;
  return <Header activePage={activePage} />;
}

function Router() {
  return (
    <>
      <RouteTracker />
      <AppHeader />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/products" component={Products} />
        <Route path="/products/:slug" component={ProductDetail} />
        <Route path="/cart" component={Cart} />
        <Route path="/orders" component={Orders} />
        <Route path="/orders/:id" component={OrderDetail} />
        <Route path="/checkout/success" component={CheckoutSuccess} />
        <Route path="/admin" component={Admin} />
        <Route path="/oferta" component={Oferta} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/personal-data" component={PersonalDataConsent} />
        <Route path="/refund" component={RefundPolicy} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
