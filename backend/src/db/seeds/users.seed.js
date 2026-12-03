require("dotenv").config();

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed: NODE_ENV is production.");
  process.exit(1);
}
const bcrypt = require("bcryptjs");
const pool = require("../../config/db");

const seedUsers = [
  {
    fullName: "Test Customer",
    email: "customer@test.com",
    phone: "09170000001",
    password: "password123",
    role: "customer",
  },
  {
    fullName: "Test Rider",
    email: "rider@test.com",
    phone: "09170000002",
    password: "password123",
    role: "rider",
  },
  {
    fullName: "Test Admin",
    email: "admin@test.com",
    phone: "09170000003",
    password: "password123",
    role: "admin",
  },
];

async function seed() {
  console.log("Seeding users...");

  for (const u of seedUsers) {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [u.email]);

    if (existing.rows.length > 0) {
      console.log(`Skipping ${u.email} (already exists)`);
      continue;
    }

    const passwordHash = await bcrypt.hash(u.password, 10);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, role`,
      [u.fullName, u.email, u.phone, passwordHash, u.role]
    );

    const user = result.rows[0];

    if (user.role === "rider") {
      await pool.query(`INSERT INTO rider_profiles (user_id) VALUES ($1)`, [user.id]);
    }

    console.log(`✓ Created ${u.role}: ${u.email}`);
  }

  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:");
  console.error(err);
  process.exit(1);
});
