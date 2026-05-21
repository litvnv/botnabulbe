import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";
import { ListProductsResponse, GetProductParams, GetProductResponse } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/products", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);
  const mapped = products.map((p) => ({
    ...p,
    price: Number(p.price),
    pricePerMonth: p.pricePerMonth != null ? Number(p.pricePerMonth) : null,
  }));
  res.json(ListProductsResponse.parse(mapped));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const mapped = {
    ...product,
    price: Number(product.price),
    pricePerMonth: product.pricePerMonth != null ? Number(product.pricePerMonth) : null,
  };
  res.json(GetProductResponse.parse(mapped));
});

export default router;
