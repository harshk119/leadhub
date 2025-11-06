// // routes/lookupAPI.ts
import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

// Add a lookup type
router.post("/", authenticateToken, (req, res) => {
  const { type } = req.body;
  if (!type) return res.status(400).json({ message: "Type is required" });

  db.run("INSERT INTO lookups (type) VALUES (?)", [type], function (err) {
    if (err) {
      console.error("Error inserting lookup", err);
      return res.status(500).json({ message: "Failed to add lookup" });
    }
    res.status(201).json({ id: this.lastID, type });
  });
});

// Fetch all lookup types
router.get("/", authenticateToken, (_, res) => {
  db.all("SELECT * FROM lookups", [], (err, rows) => {
    if (err)
      return res.status(500).json({ message: "Failed to fetch lookups" });
    res.json(rows);
  });
});

// // Update Lookup
// router.put("/:id", (req, res) => {
//   const { id } = req.params;
//   const { type } = req.body;
//   db.run(
//     "UPDATE lookups SET type = ? WHERE id = ?",
//     [type, id],
//     function (err) {
//       if (err)
//         return res.status(500).json({ message: "Failed to update lookup" });
//       res.json({ id: Number(id), type });
//     }
//   );
// });

// // Delete Lookup
// router.delete("/:id", (req, res) => {
//   const { id } = req.params;
//   db.run("DELETE FROM lookups WHERE id = ?", [id], function (err) {
//     if (err)
//       return res.status(500).json({ message: "Failed to delete lookup" });
//     res.json({ success: true });
//   });
// });

// Update Lookup

router.put("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { type } = req.body;

  // Get current lookup type
  db.get<{ type: string }>(
    "SELECT type FROM lookups WHERE id = ?",
    [id],
    (err, lookup) => {
      if (err || !lookup) {
        return res.status(404).json({ message: "Lookup not found" });
      }

      // Check if this lookup type has values
      db.get<{ count: number }>(
        "SELECT COUNT(*) as count FROM lookup_values WHERE type = ?",
        [lookup.type],
        (err2, row) => {
          if (err2) {
            return res.status(500).json({ message: "Check failed" });
          }

          if (row && row.count > 0) {
            return res.status(400).json({
              message: "Cannot update lookup because it has associated values",
            });
          }

          // No values -> allow update
          db.run(
            "UPDATE lookups SET type = ? WHERE id = ?",
            [type, id],
            function (err3) {
              if (err3) {
                return res
                  .status(500)
                  .json({ message: "Failed to update lookup" });
              }
              res.json({ id: Number(id), type });
            }
          );
        }
      );
    }
  );
});

// Delete Lookup
router.delete("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;

  // First, find the lookup type by ID
  db.get<{ type: string }>(
    "SELECT type FROM lookups WHERE id = ?",
    [id],
    (err, lookup) => {
      if (err || !lookup) {
        return res.status(404).json({ message: "Lookup not found" });
      }

      // Then, check if any lookup_values reference this type
      db.get<{ count: number }>(
        "SELECT COUNT(*) as count FROM lookup_values WHERE type = ?",
        [lookup.type],
        (err2, row) => {
          if (err2) {
            return res.status(500).json({ message: "Check failed" });
          }

          if (row && row.count > 0) {
            return res.status(400).json({
              message: "Cannot delete lookup because it has associated values",
            });
          }

          // If no associated values, proceed with deletion
          db.run("DELETE FROM lookups WHERE id = ?", [id], function (err3) {
            if (err3) {
              return res
                .status(500)
                .json({ message: "Failed to delete lookup" });
            }
            res.json({ success: true });
          });
        }
      );
    }
  );
});

// Check if lookup type is unique
// Check if lookup type is unique (with optional excludeId for updates)
router.get("/check-type", authenticateToken, (req, res) => {
  const { type, excludeId } = req.query;

  if (!type) {
    return res.status(400).json({ message: "Type is required" });
  }

  let sql = "SELECT COUNT(*) as count FROM lookups WHERE type = ?";
  const params: any[] = [type];

  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }

  db.get(sql, params, (err, row: any) => {
    if (err) {
      console.error("Error checking lookup type uniqueness", err);
      return res.status(500).json({ message: "Failed to check type" });
    }

    const isUnique = row.count === 0;
    res.json({ isUnique });
  });
});

export default router;
