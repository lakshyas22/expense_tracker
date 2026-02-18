import sqlite3 from "sqlite3";
import { open } from "sqlite";

export const db = await open({
  filename: "expenses.db",
  driver: sqlite3.Database
});

await db.exec(await import("fs").then(f =>
  f.readFileSync("./schema.sql", "utf8")
));
