import express from "express";
import type { Task } from "./types.js";

const app = express();
app.use(express.json());

let tasks: Task[] = [
  { id: "task-id-1", title: "First task", done: false },
  { id: "task-id-2", title: "Second task", done: false },
];

app.get("/api", (_req, res) => {
  res.json({ ok: true }).send("Hello World!");
});

app.get("/api/tasks", (_req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const { title } = req.body as Task;
  if (!title || !title.trim())
    return res.status(400).json({ error: "title is required" });

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: title,
    done: false,
  };

  tasks = [newTask, ...tasks];
  res.status(201).json(newTask);
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = req.params.id;
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(400).json({ error: "task not found" });

  const { title, done } = req.body as Task;
  const current = tasks[idx];
  const updated: Task = {
    ...current,
    ...(typeof title === "string" ? { title: title.trim() } : {}),
    ...(typeof done === "boolean" ? { done } : {}),
  };
  tasks[idx] = updated;
  res.status(200).json(updated);
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = req.params.id;
  const before = tasks.length;
  // will update the array with everything except the id from request
  // filters out the id from the request
  tasks = tasks.filter((t) => t.id !== id);
  if (tasks.length === before)
    return res.status(400).json({ error: "task not found" });

  res.status(204).send();
});

const port = process.env.PORT ? Number(process.env.PORT) : 3001;
app.listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);
