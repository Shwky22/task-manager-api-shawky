const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const dbPath = path.resolve(__dirname, "tasks.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("Database connection error:", err.message);
  else console.log("Connected to SQLite persistent database.");
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

app.post("/tasks", (req, res) => {
  const { title, description, status } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res
      .status(400)
      .json({ error: "Task title is mandatory and cannot be empty." });
  }

  const taskStatus = status || "pending";
  const taskDescription = description || null;

  const sql = `INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)`;
  db.run(sql, [title.trim(), taskDescription, taskStatus], function (err) {
    if (err) return res.status(500).json({ error: err.message });

    db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      return res.status(201).json(row);
    });
  });
});

app.get("/tasks", (req, res) => {
  db.all(`SELECT * FROM tasks ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.status(200).json(rows);
  });
});

app.get("/tasks/:id", (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row)
      return res.status(404).json({ error: `Task with ID ${id} not found.` });
    return res.status(200).json(row);
  });
});

app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row)
      return res.status(404).json({ error: `Task with ID ${id} not found.` });

    if (
      title !== undefined &&
      (typeof title !== "string" || title.trim() === "")
    ) {
      return res.status(400).json({ error: "Title cannot be empty." });
    }

    const updatedTitle = title !== undefined ? title.trim() : row.title;
    const updatedDescription =
      description !== undefined ? description : row.description;
    const updatedStatus = status !== undefined ? status : row.status;

    const sql = `UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?`;
    db.run(
      sql,
      [updatedTitle, updatedDescription, updatedStatus, id],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });

        db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, updatedRow) => {
          if (err) return res.status(500).json({ error: err.message });
          return res.status(200).json(updatedRow);
        });
      },
    );
  });
});

app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;

  db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row)
      return res.status(404).json({ error: `Task with ID ${id} not found.` });

    db.run(`DELETE FROM tasks WHERE id = ?`, [id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      return res
        .status(200)
        .json({ message: `Task with ID ${id} deleted successfully.` });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
