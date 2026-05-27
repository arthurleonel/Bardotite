import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "default_secret";

app.use(cors());
app.use(express.json());

// --- AUTH MIDDLEWARE ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- AUTH ROUTES ---
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(401).json({ message: "Usuário não encontrado" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: "Senha incorreta" });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: "Erro no servidor" });
  }
});

// --- USER ROUTES ---
app.post("/api/users", authenticateToken, async (req, res) => {
  if ((req as any).user.role !== 'admin') return res.status(403).json({ message: "Apenas administradores" });
  
  const { username, password, name, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, password: hashedPassword, name, role: role || 'user' }
    });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: "Usuário já existe" });
  }
});

// --- PRODUCT ROUTES ---
app.get("/api/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { name: 'asc' } });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar produtos" });
  }
});

app.post("/api/products", authenticateToken, async (req, res) => {
  try {
    const product = await prisma.product.create({ data: req.body });
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: "Erro ao criar produto" });
  }
});

app.put("/api/products/:id", authenticateToken, async (req, res) => {
  try {
    const product = await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: "Erro ao atualizar produto" });
  }
});

app.delete("/api/products/:id", authenticateToken, async (req, res) => {
  const productId = parseInt(req.params.id);
  try {
    await prisma.$transaction([
      prisma.inventoryLog.deleteMany({ where: { productId } }),
      prisma.product.delete({ where: { id: productId } })
    ]);
    res.sendStatus(204);
  } catch (error) {
    console.error("Erro ao deletar produto:", error);
    res.status(400).json({ error: "Erro ao deletar produto" });
  }
});

// --- SALE ROUTES ---
app.post("/api/sales", authenticateToken, async (req, res) => {
  const { items, totalAmount, totalCost, totalProfit, paymentMethod } = req.body;
  
  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Sale
      const sale = await tx.sale.create({
        data: {
          totalAmount,
          totalCost,
          totalProfit,
          paymentMethod,
          items: {
            create: items.map((item: any) => ({
              productId: item.id || item.productId, // Handle both formats
              name: item.name,
              quantity: item.quantity,
              priceAtSale: item.priceAtSale || item.sellPrice,
              costAtSale: item.costAtSale || item.costPrice,
              type: item.type
            }))
          }
        },
        include: { items: true }
      });

      // 2. Update stock and create logs
      for (const item of items) {
        const prodId = item.id || item.productId;
        const product = await tx.product.findUnique({ where: { id: prodId } });
        
        if (product && product.type === 'unit') {
          await tx.product.update({
            where: { id: prodId },
            data: { stockQuantity: { decrement: item.quantity } }
          });
        }

        if (product) {
          await tx.inventoryLog.create({
            data: {
              productId: prodId,
              productName: product.name,
              type: 'sale',
              quantity: item.quantity,
              reason: `Venda #${sale.id}`,
              costPrice: item.costAtSale || item.costPrice,
              sellPrice: item.priceAtSale || item.sellPrice,
              totalValue: (item.priceAtSale || item.sellPrice) * item.quantity,
              totalProfit: ((item.priceAtSale || item.sellPrice) - (item.costAtSale || item.costPrice)) * item.quantity,
            }
          });
        }
      }

      return sale;
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Erro ao registrar venda" });
  }
});

// --- INVENTORY LOGS ---
app.get("/api/inventory/logs", async (req, res) => {
  const limit = parseInt(req.query.limit as string) || 100;
  try {
    const logs = await prisma.inventoryLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' }
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar logs" });
  }
});

app.post("/api/inventory/logs", authenticateToken, async (req, res) => {
  const { productId, productName, type, quantity, reason, costPrice, sellPrice, totalValue, totalProfit } = req.body;
  try {
    const log = await prisma.inventoryLog.create({
      data: {
        productId: Number(productId),
        productName,
        type,
        quantity: Number(quantity),
        reason,
        costPrice: Number(costPrice),
        sellPrice: Number(sellPrice),
        totalValue: Number(totalValue),
        totalProfit: Number(totalProfit)
      }
    });
    res.json(log);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Erro ao criar log" });
  }
});

// --- SYSTEM RESET (ZERAR SISTEMA) ---
app.post("/api/system/reset", authenticateToken, async (req, res) => {
  if ((req as any).user.role !== 'admin') {
    return res.status(403).json({ message: "Apenas administradores podem zerar o sistema" });
  }

  try {
    await prisma.$transaction([
      prisma.saleItem.deleteMany(),
      prisma.sale.deleteMany(),
      prisma.inventoryLog.deleteMany(),
      prisma.product.deleteMany(),
    ]);
    res.json({ success: true, message: "Sistema zerado com sucesso" });
  } catch (error) {
    console.error("Erro ao zerar o sistema:", error);
    res.status(500).json({ error: "Erro ao zerar o sistema" });
  }
});

// --- VITE MIDDLEWARE ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Ensure at least one admin exists
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        password: hashedPassword,
        name: "Administrador",
        role: "admin"
      }
    });
    console.log("Admin user created: admin / admin123");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
