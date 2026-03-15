/** @param {import('knex').Knex} knex */
exports.up = async function up(knex) {
  await knex.schema.createTable("users", (t) => {
    t.increments("user_id").primary();
    t.string("email").notNullable().unique();
    t.string("name").notNullable();
    t.string("phone_number").notNullable();
    t.string("encrypted_password").notNullable();
    t.string("location").notNullable();
    t.string("business_name").notNullable();
    t.enum("role", ["admin", "customer"]).notNullable().defaultTo("customer");
    t.enum("status", ["pending", "approved", "rejected"])
      .notNullable()
      .defaultTo("pending");
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("products", (t) => {
    t.increments("product_id").primary();
    t.string("productName").notNullable();
    t.string("image_url").notNullable();
    t.decimal("selling_price", 12, 2).notNullable();
    t.text("description").notNullable();
    t.string("category").nullable();
    t.string("company").nullable();
    t.integer("current_count").defaultTo(0);
  });

  await knex.schema.createTable("orders", (t) => {
    t.increments("order_id").primary();
    t.integer("user_id")
      .unsigned()
      .notNullable()
      .references("user_id")
      .inTable("users")
      .onDelete("CASCADE");
    t.timestamp("order_date").notNullable().defaultTo(knex.fn.now());
    t.enum("status", ["ordered", "shipped", "delivered"])
      .notNullable()
      .defaultTo("ordered");
    t.enum("payment_mode", ["online", "cod"]).notNullable();
    t.enum("payment_status", ["paid", "unpaid"])
      .notNullable()
      .defaultTo("unpaid");
    t.decimal("total_amount", 14, 2).notNullable().defaultTo(0);
    t.string("delivery_guy_name");
    t.date("expected_delivery_date");
  });

  await knex.schema.createTable("inventory_transaction", (t) => {
    t.increments("transaction_id").primary();
    t.integer("product_id")
      .unsigned()
      .notNullable()
      .references("product_id")
      .inTable("products")
      .onDelete("CASCADE");
    t.enum("type", ["stock_in", "stock_out"]).notNullable();
    t.integer("quantity_added").notNullable(); // positive for in, negative for out
    t.decimal("cost_price", 12, 2).notNullable();
    t.timestamp("transaction_date").notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("order_items", (t) => {
    t.increments("order_item_id").primary();
    t.integer("order_id")
      .unsigned()
      .notNullable()
      .references("order_id")
      .inTable("orders")
      .onDelete("CASCADE");
    t.integer("product_id")
      .unsigned()
      .notNullable()
      .references("product_id")
      .inTable("products")
      .onDelete("CASCADE");
    t.integer("quantity").notNullable();
    t.decimal("selling_price", 12, 2).notNullable();
    t.decimal("cost_price_at_sale", 12, 2).notNullable();
  });

  await knex.schema.createTable("operating_expense", (t) => {
    t.increments("expense_id").primary();
    t.string("description").notNullable();
    t.decimal("amount", 12, 2).notNullable();
    t.date("expense_date").notNullable();
  });

  await knex.schema.createTable("notifications", (t) => {
    t.increments("id").primary();
    t.integer("user_id")
      .unsigned()
      .references("user_id")
      .inTable("users")
      .onDelete("CASCADE");
    t.string("message").notNullable();
    t.enum("type", ["email", "app"]).notNullable();
    t.enum("status", ["read", "unread"]).notNullable().defaultTo("unread");
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("notifications");
  await knex.schema.dropTableIfExists("operating_expense");
  await knex.schema.dropTableIfExists("order_items");
  await knex.schema.dropTableIfExists("inventory_transaction");
  await knex.schema.dropTableIfExists("orders");
  await knex.schema.dropTableIfExists("products");
  await knex.schema.dropTableIfExists("users");
};
