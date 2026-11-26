import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all inventory items
router.get("/items", async (req, res) => {
  try {
    const { category, status } = req.query;
    let query = "SELECT * FROM inventory_items WHERE 1=1";
    const params = [];

    if (category && category !== "All") {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    if (status && status !== "All") {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += " ORDER BY name ASC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch inventory items", details: err.message });
  }
});

// POST new inventory item
router.post("/items", async (req, res) => {
  try {
    const {
      name,
      category,
      sku,
      quantityOnHand,
      unitOfMeasure,
      reorderLevel,
      unitCostCedi,
      location,
      supplierId,
      supplierName,
      description,
    } = req.body;

    const id = `INV-ITEM-${Date.now().toString().slice(-4)}`;
    const status = (quantityOnHand || 0) <= (reorderLevel || 10) ? "Low Stock" : "In Stock";

    const query = `
      INSERT INTO inventory_items (
        id, name, category, sku, quantity_on_hand, unit_of_measure, reorder_level,
        unit_cost_cedi, location, supplier_id, supplier_name, status, last_restocked, description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_DATE, $13)
      RETURNING *;
    `;

    const values = [
      id,
      name,
      category,
      sku || `SKU-${Date.now().toString().slice(-6)}`,
      quantityOnHand || 0,
      unitOfMeasure || "Units",
      reorderLevel || 10,
      unitCostCedi || 0,
      location || "Central Store",
      supplierId || null,
      supplierName || null,
      status,
      description || "",
    ];

    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to add inventory item", details: err.message });
  }
});

// GET all assets
router.get("/assets", async (req, res) => {
  try {
    const { category, condition, status } = req.query;
    let query = "SELECT * FROM inventory_assets WHERE 1=1";
    const params = [];

    if (category && category !== "All") {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    if (condition && condition !== "All") {
      params.push(condition);
      query += ` AND condition = $${params.length}`;
    }
    if (status && status !== "All") {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += " ORDER BY name ASC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch assets", details: err.message });
  }
});

// GET all suppliers
router.get("/suppliers", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM suppliers ORDER BY name ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch suppliers", details: err.message });
  }
});

// GET all stock movements
router.get("/movements", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM stock_movements ORDER BY date DESC, created_at DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stock movements", details: err.message });
  }
});

// GET all purchase requests
router.get("/purchase-requests", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM purchase_requests ORDER BY date_requested DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch purchase requests", details: err.message });
  }
});

// GET all maintenance records
router.get("/maintenance", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM maintenance_records ORDER BY date_logged DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch maintenance records", details: err.message });
  }
});

export default router;
