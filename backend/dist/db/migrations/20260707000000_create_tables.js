"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(knex) {
    // 1. Users Table
    await knex.schema.createTable("users", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.string("email").notNullable().unique();
        table.string("password").notNullable();
        table.string("name").notNullable();
        table.timestamps(true, true);
    });
    // 2. Properties Table
    await knex.schema.createTable("properties", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.uuid("owner_id").references("id").inTable("users").onDelete("CASCADE").notNullable();
        table.string("title").notNullable();
        table.text("description").notNullable();
        table.string("city").notNullable();
        table.string("location").notNullable();
        table.integer("price").notNullable();
        table.string("type").notNullable(); // Apartment, House, Villa, etc.
        table.integer("bedrooms").notNullable();
        table.jsonb("images").defaultTo("[]"); // Store array of image urls or base64s
        table.timestamps(true, true);
        // Indexes for search performance
        table.index(["city"]);
        table.index(["price"]);
        table.index(["type"]);
        table.index(["bedrooms"]);
    });
    // 3. Inquiries (Leads) Table
    await knex.schema.createTable("inquiries", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.uuid("property_id").references("id").inTable("properties").onDelete("CASCADE").notNullable();
        table.uuid("user_id").references("id").inTable("users").onDelete("CASCADE").notNullable();
        table.string("name").notNullable();
        table.string("email").notNullable();
        table.string("phone").notNullable();
        table.text("message").notNullable();
        table.timestamp("created_at").defaultTo(knex.fn.now());
        // Indexes for lead matching and prevention checks
        table.index(["property_id", "user_id"]);
    });
}
async function down(knex) {
    await knex.schema.dropTableIfExists("inquiries");
    await knex.schema.dropTableIfExists("properties");
    await knex.schema.dropTableIfExists("users");
}
