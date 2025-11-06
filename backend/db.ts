import * as sqlite3 from "sqlite3";
import * as path from "path";
import * as fs from "fs";

const dbFolder = path.join(__dirname, "..", "database");
if (!fs.existsSync(dbFolder)) fs.mkdirSync(dbFolder);

const dbPath = path.join(dbFolder, "leadhub.sqlite3");

export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("❌ DB error:", err.message);
  else console.log("✅ Connected to leadhub.sqlite3");
});

export function initTables() {
  db.run(
    `CREATE TABLE IF NOT EXISTS deal_activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deal_id INTEGER NOT NULL,
    activity_type TEXT NOT NULL,
    content TEXT,
    attachment_url TEXT,
    date TEXT DEFAULT (DATE('now')),
    time TEXT DEFAULT (TIME('now')),
    created_by TEXT NOT NULL,
    FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE
  )`,
    (err) => {
      if (err) {
        console.error(
          "❌ Could not create deal_activities table:",
          err.message
        );
      } else {
        console.log("✅ Deal activities table is ready");
      }
    }
  );
  
  db.run(
    `
CREATE TABLE IF NOT EXISTS deals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deal_owner TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    deal_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email_address  TEXT UNIQUE NOT NULL,
    deal_amount REAL NOT NULL,
    currency TEXT,
    deal_code TEXT,
    deal_type TEXT NOT NULL,
    category TEXT,
    probability REAL,
    expected_revenue REAL,
    lead_source TEXT,
    campaign_source TEXT NOT NULL   ,
    create_date TEXT,
    close_date TEXT,
    start_time TEXT,
    close_time TEXT,
    stage TEXT,
    priority TEXT,
    deal_prefix_number TEXT
)`,
    (err) => {
      if (err) {
        console.error("❌ Could not create deals table:", err.message);
      } else {
        console.log("✅ Deals table is ready");
        db.run(
          `
        CREATE TRIGGER IF NOT EXISTS set_deal_prefix_number
        AFTER INSERT ON deals
        FOR EACH ROW
        BEGIN
            UPDATE deals
            SET deal_prefix_number = 'DEL' || printf('%04d', NEW.id)
            WHERE rowid = NEW.rowid;
        END;
        `,
          (err2) => {
            if (err2) {
              console.error("❌ Could not create trigger:", err2.message);
            } else {
              console.log("✅ Trigger for deal_prefix_number is ready");
            }
          }
        );
      }
    }
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    note TEXT NOT NULL,
    date TEXT DEFAULT (DATE('now')),
    time TEXT DEFAULT (TIME('now')),
    username TEXT
  )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create notes table:", err.message);
      } else {
        console.log("✅ Notes table is ready");
      }
    }
  );
  db.run(
    `CREATE TABLE IF NOT EXISTS meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting TEXT NOT NULL,
    date TEXT DEFAULT (DATE('now')),
    time TEXT DEFAULT (TIME('now')),
    username TEXT
  )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create meetings table:", err.message);
      } else {
        console.log("✅ Meetings table is ready");
      }
    }
  );
  db.run(
    `CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task TEXT NOT NULL,
    date TEXT DEFAULT (DATE('now')),
    time TEXT DEFAULT (TIME('now')),
    username TEXT
  )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create tasks table:", err.message);
      } else {
        console.log("✅ Tasks table is ready");
      }
    }
  );
  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )`,
    (err) => {
      if (err) console.error("❌ Could not create users table:", err.message);
      else console.log("✅ Users table is ready");
    }
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    call_description TEXT NOT NULL,
    date TEXT DEFAULT (DATE('now')),
    time TEXT DEFAULT (TIME('now')),
    username TEXT
  )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create calls table:", err.message);
      } else {
        console.log("✅ Calls table is ready");
      }
    }
  );
  db.run(
    `CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
     type TEXT NOT NULL CHECK (type IN ('note', 'call', 'meeting', 'email', 'task', 'attachment')),
  content TEXT NOT NULL,
   created_at TEXT DEFAULT (DATETIME('now', 'localtime')),
    username TEXT
  )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create activities table:", err.message);
      } else {
        console.log("✅ Activities table is ready");
      }
    }
  );
  // db.run(`DROP TABLE activities`);
  db.run(
    `CREATE TABLE IF NOT EXISTS lookups(id INTEGER PRIMARY KEY AUTOINCREMENT,type TEXT UNIQUE NOT NULL)`
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS lookup_values(id INTEGER PRIMARY KEY AUTOINCREMENT,type TEXT NOT NULL,value TEXT NOT NULL)`
  );

  // db.run(`DROP TABLE lookup_values`);

  // db.run(`INSERT INTO lookups (type) VALUES ('DEAL_OWNERS')
  // `);
  // db.run(`INSERT INTO lookup_values (type,value) VALUES ('DEAL_OWNERS', 'Ally Aagaard')
  // `);
  db.run(
    `CREATE TABLE IF NOT EXISTS leads(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email_address TEXT NOT NULL,
    role TEXT NOT NULL,
    lead TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    contact_name TEXT NOT NULL, 
    company_name TEXT NOT NULL,
    create_date TEXT NOT NULL,
    image TEXT,
    lead_code TEXT
    )`,
    (err) => {
      if (err) {
        console.error("❌ Could not create leads table:", err.message);
      } else {
        console.log("✅ Leads table is ready");
        db.run(
          `
        CREATE TRIGGER IF NOT EXISTS set_lead_code
        AFTER INSERT ON leads
        FOR EACH ROW
        BEGIN
            UPDATE leads
            SET lead_code = 'LED' || printf('%04d', NEW.id)
            WHERE rowid = NEW.rowid;
        END;
        `,
          (err2) => {
            if (err2) {
              console.error("❌ Could not create trigger:", err2.message);
            } else {
              console.log("✅ Trigger for deal_code is ready");
            }
          }
        );
      }
    }
  );

  // (add other tables here in future)
}
