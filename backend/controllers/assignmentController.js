// controllers/assignmentController.js
import pool from '../config/db.js';
import { recordAuditLog } from '../middlewares/loggerMiddleware.js';

export const createAssignment = async (req, res) => {
  try {
    const { baseId, equipmentTypeId, quantity, assignedTo } = req.body;
    const userId = req.user.id;

    if (!baseId || !equipmentTypeId || !quantity || !assignedTo) {
      return res.status(400).json({
        message: 'baseId, equipmentTypeId, quantity, and assignedTo are required.'
      });
    }
    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: 'quantity must be greater than zero.' });
    }

    const [result] = await pool.query(
      `INSERT INTO assignments (base_id, equipment_type_id, quantity, assigned_to, assigned_by)
       VALUES (?, ?, ?, ?, ?)`,
      [baseId, equipmentTypeId, quantity, assignedTo, userId]
    );

    await recordAuditLog(
      userId,
      'ASSIGNMENT',
      `Assigned ${quantity} units of equipment #${equipmentTypeId} to ${assignedTo} at base #${baseId}.`
    );

    return res.status(201).json({ message: 'Assignment recorded successfully.', assignmentId: result.insertId });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listAssignments = async (req, res) => {
  try {
    const { baseId } = req.query;
    const b = baseId || null;

    const [rows] = await pool.query(
      `SELECT a.id, a.quantity, a.assigned_to, a.status, a.created_at,
              b.name AS base_name, et.name AS equipment_name, et.category,
              u.username AS assigned_by
       FROM assignments a
       JOIN bases b ON a.base_id = b.id
       JOIN equipment_types et ON a.equipment_type_id = et.id
       LEFT JOIN users u ON a.assigned_by = u.id
       WHERE (? IS NULL OR a.base_id = ?)
       ORDER BY a.created_at DESC
       LIMIT 200`,
      [b, b]
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const createExpenditure = async (req, res) => {
  try {
    const { baseId, equipmentTypeId, quantity, reason } = req.body;
    const userId = req.user.id;

    if (!baseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({ message: 'baseId, equipmentTypeId, and quantity are required.' });
    }
    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: 'quantity must be greater than zero.' });
    }

    const [result] = await pool.query(
      `INSERT INTO expenditures (base_id, equipment_type_id, quantity, reason, recorded_by)
       VALUES (?, ?, ?, ?, ?)`,
      [baseId, equipmentTypeId, quantity, reason || null, userId]
    );

    await recordAuditLog(
      userId,
      'EXPENDITURE',
      `Recorded expenditure of ${quantity} units of equipment #${equipmentTypeId} at base #${baseId}.`
    );

    return res.status(201).json({ message: 'Expenditure recorded successfully.', expenditureId: result.insertId });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listExpenditures = async (req, res) => {
  try {
    const { baseId } = req.query;
    const b = baseId || null;

    const [rows] = await pool.query(
      `SELECT e.id, e.quantity, e.reason, e.created_at,
              b.name AS base_name, et.name AS equipment_name, et.category,
              u.username AS recorded_by
       FROM expenditures e
       JOIN bases b ON e.base_id = b.id
       JOIN equipment_types et ON e.equipment_type_id = et.id
       LEFT JOIN users u ON e.recorded_by = u.id
       WHERE (? IS NULL OR e.base_id = ?)
       ORDER BY e.created_at DESC
       LIMIT 200`,
      [b, b]
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
