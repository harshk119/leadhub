import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

router.post("/", authenticateToken, (req, res) => {
  const { note } = req.body;
  if (!note) {
    return res.status(400).json({ error: "Note required" });
  }
  const userPayload = (req as any).user;
  const username = userPayload.name;
  const now = new Date();
  const date = now.toISOString().split("T")[0];
  const time = now.toTimeString().split(" ")[0];
  const sql = `INSERT INTO notes (note,date,time,username) VALUES (?,?,?,?)`;
  const params = [note, date, time, username];
  if (!username) {
    // This is a good sanity check
    return res.status(400).json({ error: "Username not found in token" });
  }

  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to insert note:", err.message);
    }
    return res
      .status(201)
      .json({ id: this.lastID, note, date, time, username });
  });
});

router.get("/", authenticateToken, (req, res) => {
  const sql = `SELECT * FROM notes ORDER BY id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch notes:", err);
      res.status(500).json({ message: "Failed to fetch notes" });
    } else {
      res.status(200).json(rows);
    }
  });
});

export default router;
