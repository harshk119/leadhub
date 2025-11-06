import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

router.post("/",authenticateToken, (req, res) => {
  const { task, username } = req.body;
  if (!task) {
    return res.status(400).json({ error: "Task required" });
  }
  const now = new Date();
  const date = now.toISOString().split("T")[0];
  const time = now.toTimeString().split(" ")[0];
  const sql = `INSERT INTO tasks (task,date,time,username) VALUES (?,?,?,?)`;
  const params = [task, date, time, username];
  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to insert task:", err.message);
    }
    return res
      .status(201)
      .json({ id: this.lastID, task, date, time, username });
  });
});

router.get("/",authenticateToken, (req, res) => {
  const sql = `SELECT * FROM tasks ORDER BY id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch tasks:", err);
      res.status(500).json({ message: "Failed to fetch tasks" });
    } else {
      res.status(200).json(rows);
    }
  });
});

export default router;
