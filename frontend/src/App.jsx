

import { useEffect, useState } from "react";
import { fetchExpenses, createExpense } from "./api";
import "./index.css";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadExpenses() {
    setLoading(true);
    setError("");

    try {
      const query = categoryFilter
        ? `?category=${categoryFilter}&sort=date_desc`
        : "?sort=date_desc";

      const data = await fetchExpenses(query);
      setExpenses(data);
    } catch (err) {
      setError("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
  }, [categoryFilter]);

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const expense = {
      amount: Number(form.amount.value),
      category: form.category.value,
      description: form.description.value,
      date: form.date.value,
      idempotencyKey: crypto.randomUUID()
    };

    try {
      await createExpense(expense);
      form.reset();
      loadExpenses();
    } catch {
      alert("Failed to save expense");
    }
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="container">
      <h2>Expense Tracker</h2>

      <form onSubmit={handleSubmit}>
        <input name="amount" type="number" step="0.01" placeholder="Amount" required />
        <input name="category" placeholder="Category" required />
        <input name="description" placeholder="Description" />
        <input name="date" type="date" required />
        <button type="submit">Add Expense</button>
      </form>

      <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
        <option value="">All Categories</option>
        <option value="Food">Food</option>
        <option value="Travel">Travel</option>
        <option value="Shopping">Shopping</option>
      </select>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Total: ₹{total.toFixed(2)}</h3>

      {expenses.length === 0 ? (
  <p className="empty">No expenses yet</p>
) : (
  <ul>
    {expenses.map((e) => (
      <li key={e.id}>
        <div>
          <strong>{e.category}</strong>
          <div style={{ fontSize: "12px", color: "#666" }}>
            {e.date} — {e.description || "No description"}
          </div>
        </div>
        <span>₹{e.amount}</span>
      </li>
    ))}
  </ul>
)}

    </div>
  );
}

export default App;
