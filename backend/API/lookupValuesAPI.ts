import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

// Add new lookup value
router.post("/",authenticateToken, (req, res) => {
  const lookupValue = req.body;
  const insertLookup = `INSERT INTO lookup_values(type,value)VALUES(?,?)`;
  const params = [lookupValue.lookupType, lookupValue.lookupValue];
  db.run(insertLookup, params, function (err) {
    if (err) {
      console.error("Failed to insert lookup", err);
      res.status(500).json({ message: "Failed to save lookup" });
    } else {
      console.log(`Lookup inserted with ID ${this.lastID}`);
      res.status(201).json({ id: this.lastID, ...lookupValue });
      db.get(
        "SELECT * FROM lookup_values WHERE id = ?",
        [this.lastID],
        (err, row) => {
          console.log("Inserted lookup_values row:", row);
        }
      );
    }
  });
});

// Get all lookup values
// router.get("/", (req, res) => {
//   const selectLookupValues = `SELECT * FROM lookup_values ORDER BY id`;
//   db.all(selectLookupValues, [], (err, rows) => {
//     if (err) {
//       console.error("Failed to fetch lookup values:", err);
//       res.status(500).json({ message: "Failed to fetch lookup values" });
//     } else {
//       res.status(200).json(rows);
//     }
//   });
// });

router.get("/",authenticateToken, (req, res) => {
  const { type } = req.query;

  if (type) {
    db.all(
      "SELECT id, type AS lookupType, value AS lookupValue FROM lookup_values WHERE type = ?",
      [type as string],
      (err, rows) => {
        if (err) {
          console.error("Failed to fetch lookup values:", err);
          return res
            .status(500)
            .json({ message: "Failed to fetch lookup values" });
        }
        return res.json(rows);
      }
    );
  } else {
    db.all("SELECT * FROM lookup_values ORDER BY id", [], (err, rows) => {
      if (err) {
        console.error("Failed to fetch lookup values:", err);
        return res
          .status(500)
          .json({ message: "Failed to fetch lookup values" });
      }
      return res.json(rows);
    });
  }
});

// router.get("/", (req, res) => {
//   const { type } = req.query;

//   if (type) {
//     db.all(
//       "SELECT * FROM lookup_values WHERE type = ?",
//       [type],
//       (err, rows) => {
//         if (err) {
//           console.error("Failed to fetch lookup values:", err);
//           return res
//             .status(500)
//             .json({ message: "Failed to fetch lookup values" });
//         }
//         return res.json(rows);
//       }
//     );
//   } else {
//     db.all("SELECT * FROM lookup_values ORDER BY id", [], (err, rows) => {
//       if (err) {
//         console.error("Failed to fetch lookup values:", err);
//         return res
//           .status(500)
//           .json({ message: "Failed to fetch lookup values" });
//       }
//       return res.json(rows);
//     });
//   }
// });

// Update lookup values
router.put("/:id",authenticateToken, (req, res) => {
  const { id } = req.params;
  const { lookupType, lookupValue } = req.body;

  if (!lookupType || !lookupValue) {
    return res
      .status(400)
      .json({ message: "Both type and value are required" });
  }

  const sql = `
    UPDATE lookup_values 
    SET type = ?, value = ? 
    WHERE id = ?
  `;

  db.run(sql, [lookupType, lookupValue, id], function (err) {
    if (err) {
      console.error("Failed to update lookup value", err);
      return res.status(500).json({ message: "Failed to update lookup value" });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "Lookup value not found" });
    }

    db.get("SELECT * FROM lookup_values WHERE id = ?", [id], (err2, row) => {
      if (err2) {
        console.error("Failed to fetch updated lookup value", err2);
        return res.status(500).json({ message: "Updated but fetch failed" });
      }
      res.json(row);
    });
  });
});

router.delete("/:id",authenticateToken, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM lookup_values WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

router.get("/check-type",authenticateToken, (req, res) => {
  const { type, value } = req.query;

  if (!type || !value) {
    return res.status(400).json({ message: "Type and value are required" });
  }

  db.get(
    "SELECT * FROM lookup_values WHERE type = ? AND value = ?",
    [type, value],
    (err, row) => {
      if (err) {
        console.error("Error checking lookup value:", err);
        return res.status(500).json({ message: "Database error" });
      }

      // If no row, then it's unique
      return res.json({ isUnique: !row });
    }
  );
});

export default router;

