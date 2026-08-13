// seed.js — populates bases, equipment types, and one sample user per role.
// Run with: npm run seed  (after schema.sql has been applied)
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import pool from './config/db.js';

dotenv.config();

const run = async () => {
  const connection = await pool.getConnection();
  try {
    console.log('Seeding bases...');
    await connection.query(`
      INSERT INTO bases (name, location) VALUES
        ('Fort Alpha', 'Colorado, USA'),
        ('Fort Bravo', 'Texas, USA'),
        ('Camp Charlie', 'Nevada, USA')
      ON DUPLICATE KEY UPDATE name = VALUES(name)
    `);

    console.log('Seeding equipment types...');
    await connection.query(`
      INSERT INTO equipment_types (name, category) VALUES
        ('M4 Carbine', 'WEAPON'),
        ('M9 Pistol', 'WEAPON'),
        ('Humvee', 'VEHICLE'),
        ('MRAP', 'VEHICLE'),
        ('5.56mm Ammo (box)', 'AMMUNITION'),
        ('9mm Ammo (box)', 'AMMUNITION')
      ON DUPLICATE KEY UPDATE name = VALUES(name)
    `);

    const [bases] = await connection.query('SELECT id, name FROM bases ORDER BY id LIMIT 1');
    const fortAlphaId = bases[0] ? bases[0].id : 1;

    console.log('Seeding users...');
    const users = [
      { username: 'admin_user', password: 'AdminPass123!', role: 'ADMIN', baseId: null },
      { username: 'commander_alpha', password: 'CommandPass123!', role: 'BASE_COMMANDER', baseId: fortAlphaId },
      { username: 'logistics_officer', password: 'LogisticsPass123!', role: 'LOGISTICS_OFFICER', baseId: fortAlphaId }
    ];

    for (const u of users) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      await connection.query(
        `INSERT INTO users (username, password_hash, role, base_id)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role), base_id = VALUES(base_id)`,
        [u.username, passwordHash, u.role, u.baseId]
      );
    }

    console.log('Seed complete. Sample credentials:');
    users.forEach(u => console.log(`  ${u.role.padEnd(18)} ${u.username} / ${u.password}`));
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  } finally {
    connection.release();
    await pool.end();
  }
};

run();
