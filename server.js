const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// === MySQL connection ===
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "psac_db"
});

// Test connection
db.getConnection((err) => {
  if (err) console.error("MySQL Connection Error:", err);
  else console.log("MySQL Connected!");
});

// === Routes ===

// Get all products
app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM products", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

// Add a new product
app.post("/api/products", (req, res) => {
  const { title, description, imgURL, category } = req.body;
  const sql = "INSERT INTO products (title, description, imgURL, category) VALUES (?, ?, ?, ?)";
  db.query(sql, [title, description, imgURL, category], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Product added!", id: result.insertId });
  });
});

// Appointment Routes
app.post("/api/appointment", (req, res) => {
  const { customerName, contactNumber, carModel, serviceType, bookingDate, bookingTime, description } = req.body;
  const sql = "INSERT INTO appointments (customerName, contactNumber, carModel, serviceType, bookingDate, bookingTime, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')";
  db.query(sql, [customerName, contactNumber, carModel, serviceType, bookingDate, bookingTime, description], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Appointment booked!", id: result.insertId });
  });
});

app.get("/api/appointments", (req, res) => {
  db.query("SELECT * FROM appointments ORDER BY bookingDate DESC, bookingTime DESC", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

app.get("/api/appointments/pending", (req, res) => {
  db.query("SELECT * FROM appointments WHERE status = 'pending' ORDER BY bookingDate DESC, bookingTime DESC", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

app.get("/api/appointments/approved", (req, res) => {
  db.query("SELECT * FROM appointments WHERE status = 'approved' ORDER BY bookingDate DESC, bookingTime DESC", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

app.put("/api/appointments/:id/status", (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  const sql = "UPDATE appointments SET status = ? WHERE id = ?";
  db.query(sql, [status, id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Appointment " + status + "!" });
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
