const API_BASE_URL = "http://localhost:3001";

export async function fetchExpenses(query = "") {
  const response = await fetch(`${API_BASE_URL}/expenses${query}`);
  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }
  return response.json();
}

export async function createExpense(expense) {
  const response = await fetch(`${API_BASE_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(expense)
  });

  if (!response.ok) {
    throw new Error("Failed to create expense");
  }
}
