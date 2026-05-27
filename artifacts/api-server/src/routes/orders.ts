import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable } from "@workspace/db";
import {
  ListOrdersResponse,
  GetOrderParams,
  GetOrderResponse,
  CreateOrderBody,
} from "@workspace/api-zod";
import { eq, desc, count, sql } from "drizzle-orm";
import { cart } from "./cart";

const router: IRouter = Router();

function mapOrder(order: typeof ordersTable.$inferSelect) {
  return {
    ...order,
    total: Number(order.total),
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  res.json(ListOrdersResponse.parse(orders.map(mapOrder)));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(GetOrderResponse.parse(mapOrder(order)));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (cart.size === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  // Build order items from cart
  const items: Array<{ productId: number; quantity: number; price: number; productName: string }> = [];
  let total = 0;

  for (const [productId, quantity] of cart.entries()) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
    if (product) {
      const price = Number(product.price);
      items.push({ productId, quantity, price, productName: product.name });
      total += price * quantity;
    }
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      customerEmail: parsed.data.customerEmail ?? null,
      customerPhone: parsed.data.customerPhone ?? null,
      customerLogin: parsed.data.customerLogin ?? null,
      customerName: parsed.data.customerName,
      total: total.toFixed(2),
      status: "paid",
      items,
    })
    .returning();

  // Clear cart after order
  cart.clear();

  // Send Telegram notification
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botToken && chatId) {
    const itemLines = items.map((i) => `• ${i.productName} × ${i.quantity} — ${i.price * i.quantity} Br`).join("\n");
    const contacts = [
      parsed.data.customerPhone ? `📱 ${parsed.data.customerPhone}` : null,
      parsed.data.customerLogin ? `💬 ${parsed.data.customerLogin}` : null,
      parsed.data.customerEmail ? `✉️ ${parsed.data.customerEmail}` : null,
    ].filter(Boolean).join("\n");
    const text = [
      `🛒 *Новый заказ #${order.id}*`,
      ``,
      `👤 *${parsed.data.customerName}*`,
      contacts,
      ``,
      itemLines,
      ``,
      `💰 *Итого: ${total} Br*`,
    ].join("\n");
    fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
    }).catch(() => {});
  }

  res.status(201).json(GetOrderResponse.parse(mapOrder(order)));
});

router.get("/stats", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable);
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);

  // Recent orders in last 7 days
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recentOrders = orders.filter((o) => o.createdAt >= weekAgo).length;

  // Popular products by count
  const productCounts: Map<number, { count: number; name: string }> = new Map();
  for (const order of orders) {
    for (const item of order.items as Array<{ productId: number; quantity: number; price: number; productName: string }>) {
      const existing = productCounts.get(item.productId);
      if (existing) {
        existing.count += item.quantity;
      } else {
        productCounts.set(item.productId, { count: item.quantity, name: item.productName });
      }
    }
  }

  const popularProducts = Array.from(productCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 3)
    .map(([productId, data]) => ({
      productId,
      productName: data.name,
      orderCount: data.count,
    }));

  res.json({ totalOrders, totalRevenue, popularProducts, recentOrders });
});

export default router;
