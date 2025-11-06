import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

router.post("/",authenticateToken, (req, res) => {
  const { call, username } = req.body;
  if (!call) {
    return res.status(400).json({ error: "Call required" });
  }
  const now = new Date();
  const date = now.toISOString().split("T")[0];
  const time = now.toTimeString().split(" ")[0];
  const sql = `INSERT INTO calls (call_description,date,time,username) VALUES (?,?,?,?)`;
  const params = [call, date, time, username];
  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to insert call:", err.message);
    }
    return res
      .status(201)
      .json({ id: this.lastID, call, date, time, username });
  });
});
  
router.get("/",authenticateToken, (req, res) => {
  const sql = `SELECT * FROM calls ORDER BY id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch calls:", err);
      res.status(500).json({ message: "Failed to fetch calls" });
    } else {
      res.status(200).json(rows);
    }
  });
});

export default router;
