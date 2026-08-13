// controllers/assetController.js
import pool from '../config/db.js';

export const getDashboardMetrics = async (req, res) => {
  try {
    const { baseId, equipmentTypeId, startDate, endDate } = req.query;

    const b = baseId || null;
    const e = equipmentTypeId || null;
    const s = startDate || null;
    const en = endDate || null;

    const query = `
      WITH purchase_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_purchases
        FROM purchases
        WHERE (? IS NULL OR base_id = ?)
          AND (? IS NULL OR equipment_type_id = ?)
          AND (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
      ),
      transfer_in_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_transfer_in
        FROM transfers
        WHERE (? IS NULL OR destination_base_id = ?)
          AND (? IS NULL OR equipment_type_id = ?)
          AND (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
      ),
      transfer_out_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_transfer_out
        FROM transfers
        WHERE (? IS NULL OR source_base_id = ?)
          AND (? IS NULL OR equipment_type_id = ?)
          AND (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
      ),
      assigned_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_assigned
        FROM assignments
        WHERE (? IS NULL OR base_id = ?)
          AND (? IS NULL OR equipment_type_id = ?)
          AND (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
      ),
      expended_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_expended
        FROM expenditures
        WHERE (? IS NULL OR base_id = ?)
          AND (? IS NULL OR equipment_type_id = ?)
          AND (? IS NULL OR created_at >= ?)
          AND (? IS NULL OR created_at <= ?)
      )
      SELECT
        p.total_purchases,
        ti.total_transfer_in,
        ts.total_transfer_out,
        a.total_assigned,
        ex.total_expended,
        (p.total_purchases + ti.total_transfer_in - ts.total_transfer_out) AS net_movement
      FROM purchase_summary p, transfer_in_summary ti, transfer_out_summary ts,
           assigned_summary a, expended_summary ex;
    `;

    const params = [
      b, b, e, e, s, s, en, en,
      b, b, e, e, s, s, en, en,
      b, b, e, e, s, s, en, en,
      b, b, e, e, s, s, en, en,
      b, b, e, e, s, s, en, en
    ];

    const [rows] = await pool.query(query, params);
    const metrics = rows[0];

    const openingBalance = 0;
    const netMovement = Number(metrics.net_movement);
    const closingBalance =
      openingBalance + netMovement - Number(metrics.total_assigned) - Number(metrics.total_expended);

    return res.status(200).json({
      openingBalance,
      purchases: Number(metrics.total_purchases),
      transfersIn: Number(metrics.total_transfer_in),
      transfersOut: Number(metrics.total_transfer_out),
      netMovement,
      assigned: Number(metrics.total_assigned),
      expended: Number(metrics.total_expended),
      closingBalance
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listBases = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, location FROM bases ORDER BY name');
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listEquipmentTypes = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, category FROM equipment_types ORDER BY category, name'
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
