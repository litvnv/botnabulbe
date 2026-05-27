import { pgTable, text, serial, boolean, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  brand: text("brand").notNull(), // "claude" | "chatgpt" | "grok"
  tier: text("tier").notNull(),   // "basic" | "pro" | "team"
  features: jsonb("features").notNull().$type<string[]>(),
  popular: boolean("popular").notNull().default(false),
  pricePerMonth: numeric("price_per_month", { precision: 10, scale: 2 }),
  tariff: text("tariff"),         // custom subscription period label e.g. "1 месяц"
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
