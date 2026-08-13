// controllers/transferController.js
import pool from '../config/db.js';

export const createTransfer = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { sourceBaseId, destinationBaseId, equipmentTypeId, quantity } = req.body;
    const userId = req.user.id;

    if (!sourceBaseId || !destinationBaseId || !equipmentTypeId || !quantity) {
      connection.release();
      return res.status(400).json({
        message: 'sourceBaseId, destinationBaseId, equipmentTypeId, and quantity are required.'
      });
    }
    if (String(sourceBaseId) === String(destinationBaseId)) {
      connection.release();
      return res.status(400).json({ message: 'Source and destination base must differ.' });
    }
    if (Number(quantity) <= 0) {
      connection.release();
      return res.status(400).json({ message: 'quantity must be greater than zero.' });
    }

    await connection.beginTransaction();

    const [transferRes] = await connection.query(
      `INSERT INTO transfers (source_base_id, destination_base_id, equipment_type_id, quantity, initiated_by, status)
       VALUES (?, ?, ?, ?, ?, 'COMPLETED')`,
      [sourceBaseId, destinationBaseId, equipmentTypeId, quantity, userId]
    );

    const details = `Transferred ${quantity} units of equipment #${equipmentTypeId} from base #${sourceBaseId} to base #${destinationBaseId}.`;
    await connection.query(
      `INSERT INTO audit_logs (user_id, action, details) VALUES (?, 'TRANSFER', ?)`,
      [userId, details]
    );

    await connection.commit();

    return res.status(201).json({
      message: 'Transfer completed successfully.',
      transferId: transferRes.insertId
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ error: 'Transfer failed: ' + error.message });
  } finally {
    connection.release();
  }
};

export const listTransfers = async (req, res) => {
  try {
    const { baseId, equipmentTypeId } = req.query;

    const query = `
      SELECT t.id, t.quantity, t.status, t.created_at,
             sb.name AS source_base, db.name AS destination_base,
             et.name AS equipment_name, et.category,
             u.username AS initiated_by
      FROM transfers t
      JOIN bases sb ON t.source_base_id = sb.id
      JOIN bases db ON t.destination_base_id = db.id
      JOIN equipment_types et ON t.equipment_type_id = et.id
      LEFT JOIN users u ON t.initiated_by = u.id
      WHERE (? IS NULL OR t.source_base_id = ? OR t.destination_base_id = ?)
        AND (? IS NULL OR t.equipment_type_id = ?)
      ORDER BY t.created_at DESC
      LIMIT 200
    `;

    const b = baseId || null;
    const e = equipmentTypeId || null;

    const [rows] = await pool.query(query, [b, b, b, e, e]);
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
