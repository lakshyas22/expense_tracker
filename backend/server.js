import express from "express";
import crypto from "crypto";
import cors from "cors";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

/**
 * POST /expenses
 * Idempotent creation (important for retries)
 */
app.post("/expenses", async (req, res) => {
  const { amount, category, description, date, idempotencyKey } = req.body;

  if (!amount || amount <= 0 || !category || !date) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const id = idempotencyKey || crypto.randomUUID();

  try {
    await db.run(
      `INSERT INTO expenses VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        Math.round(amount * 100),
        category,
        description || "",
        date,
        new Date().toISOString()
      ]
    );
  } catch {
    // Duplicate insert → safe retry
  }

  res.status(201).json({ success: true });
});

/**
 * GET /expenses
 */
app.get("/expenses", async (req, res) => {
  const { category, sort } = req.query;

  let query = "SELECT * FROM expenses";
  let params = [];

  if (category) {
    query += " WHERE category = ?";
    params.push(category);
  }

  if (sort === "date_desc") {
    query += " ORDER BY date DESC";
  }

  const rows = await db.all(query, params);

  const expenses = rows.map(e => ({
    ...e,
    amount: e.amount / 100
  }));

  res.json(expenses);
});

app.listen(3001, () =>
  console.log("Backend running on http://localhost:3001")
);
