import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";
import {
  GetCartResponse,
  AddToCartBody,
  UpdateCartItemBody,
  UpdateCartItemParams,
  RemoveFromCartParams,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// In-memory cart per session (simple approach without DB session)
// We'll use a single global cart for demo purposes
const cart: Map<number, number> = new Map(); // productId -> quantity

async function buildCartResponse() {
  const items = [];
  let total = 0;
  let itemCount = 0;

  for (const [productId, quantity] of cart.entries()) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
    if (product) {
      const price = Number(product.price);
      const subtotal = price * quantity;
      total += subtotal;
      itemCount += quantity;
      items.push({
        productId,
        quantity,
        subtotal,
        product: {
          ...product,
          price,
          pricePerMonth: product.pricePerMonth != null ? Number(product.pricePerMonth) : null,
        },
      });
    }
  }

  return GetCartResponse.parse({ items, total, itemCount });
}

router.get("/cart", async (_req, res): Promise<void> => {
  const result = await buildCartResponse();
  res.json(result);
});

router.delete("/cart", async (_req, res): Promise<void> => {
  cart.clear();
  res.json(GetCartResponse.parse({ items: [], total: 0, itemCount: 0 }));
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, quantity } = parsed.data;
  const existing = cart.get(productId) ?? 0;
  cart.set(productId, existing + quantity);

  const result = await buildCartResponse();
  res.json(result);
});

router.put("/cart/items/:productId", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId } = params.data;
  const { quantity } = parsed.data;

  if (quantity <= 0) {
    cart.delete(productId);
  } else {
    cart.set(productId, quantity);
  }

  const result = await buildCartResponse();
  res.json(result);
});

router.delete("/cart/items/:productId", async (req, res): Promise<void> => {
  const params = RemoveFromCartParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  cart.delete(params.data.productId);

  const result = await buildCartResponse();
  res.json(result);
});

export { cart };
export default router;
