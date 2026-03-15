/** @param {import('knex').Knex} knex */
exports.up = async function up(knex) {
  await knex.schema.alterTable("orders", (t) => {
    t.enum("approval_status", ["pending", "approved", "rejected"])
      .notNullable()
      .defaultTo("pending");
    t.string("rejection_reason");
    t.text("delivery_address");
    t.string("invoice_number");
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async function down(knex) {
  await knex.schema.alterTable("orders", (t) => {
    t.dropColumn("approval_status");
    t.dropColumn("rejection_reason");
    t.dropColumn("delivery_address");
    t.dropColumn("invoice_number");
  });
};
