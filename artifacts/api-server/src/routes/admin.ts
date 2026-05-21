import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/admin/verify", async (req, res): Promise<void> => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    res.status(500).json({ error: "Admin password not configured" });
    return;
  }

  if (password === adminPassword) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: "Неверный пароль" });
  }
});

export default router;
