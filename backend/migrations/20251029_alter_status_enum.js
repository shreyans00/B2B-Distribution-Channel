/** @param {import('knex').Knex} knex */
exports.up = async function up(knex) {
  // Alter orders.status to include approval lifecycle values
  await knex.schema.alterTable("orders", (t) => {
    t.enum("status", [
      "pending_approval",
      "approved",
      "shipped",
      "delivered",
      "rejected",
    ])
      .notNullable()
      .defaultTo("pending_approval")
      .alter();
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async function down(knex) {
  await knex.schema.alterTable("orders", (t) => {
    t.enum("status", ["ordered", "shipped", "delivered"])
      .notNullable()
      .defaultTo("ordered")
      .alter();
  });
};
