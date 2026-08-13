// controllers/purchaseController.js
import pool from '../config/db.js';
import { recordAuditLog } from '../middlewares/loggerMiddleware.js';

export const createPurchase = async (req, res) => {
  try {
    const { baseId, equipmentTypeId, quantity, unitCost } = req.body;
    const userId = req.user.id;

    if (!baseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({ message: 'baseId, equipmentTypeId, and quantity are required.' });
    }
    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: 'quantity must be greater than zero.' });
    }

    const [result] = await pool.query(
      `INSERT INTO purchases (base_id, equipment_type_id, quantity, unit_cost, purchased_by)
       VALUES (?, ?, ?, ?, ?)`,
      [baseId, equipmentTypeId, quantity, unitCost || null, userId]
    );

    await recordAuditLog(
      userId,
      'PURCHASE',
      `Purchased ${quantity} units of equipment #${equipmentTypeId} for base #${baseId}.`
    );

    return res.status(201).json({ message: 'Purchase recorded successfully.', purchaseId: result.insertId });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listPurchases = async (req, res) => {
  try {
    const { baseId, equipmentTypeId } = req.query;

    const query = `
      SELECT pu.id, pu.quantity, pu.unit_cost, pu.created_at,
             b.name AS base_name, et.name AS equipment_name, et.category,
             u.username AS purchased_by
      FROM purchases pu
      JOIN bases b ON pu.base_id = b.id
      JOIN equipment_types et ON pu.equipment_type_id = et.id
      LEFT JOIN users u ON pu.purchased_by = u.id
      WHERE (? IS NULL OR pu.base_id = ?)
        AND (? IS NULL OR pu.equipment_type_id = ?)
      ORDER BY pu.created_at DESC
      LIMIT 200
    `;

    const b = baseId || null;
    const e = equipmentTypeId || null;

    const [rows] = await pool.query(query, [b, b, e, e]);
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
