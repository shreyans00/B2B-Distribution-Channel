const bcrypt = require("bcrypt");

/** @param {import('knex').Knex} knex */
exports.seed = async function seed(knex) {
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const existing = await knex("users").where({ email }).first();
  if (existing) return;

  const password = process.env.ADMIN_PASSWORD || "admin123";
  const hash = password;

  await knex("users").insert({
    email,
    name: "Admin",
    phone_number: "0000000000",
    encrypted_password: hash,
    location: "HQ",
    business_name: "Distributor",
    role: "admin",
    status: "approved",
  });
};
