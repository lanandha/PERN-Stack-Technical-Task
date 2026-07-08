import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // 1. Enable extension for generating UUIDs
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

  // 2. Create Users Table
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 3. Create Properties Table
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS properties (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      city VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      price INTEGER NOT NULL,
      type VARCHAR(255) NOT NULL,
      bedrooms INTEGER NOT NULL,
      images JSONB DEFAULT '[]',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Indexes for properties search performance
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);');
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);');
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(type);');
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_properties_bedrooms ON properties(bedrooms);');

  // 4. Create Inquiries Table
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Index for lead checks
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_inquiries_property_user ON inquiries(property_id, user_id);');
}

export async function down(knex: Knex): Promise<void> {
  // Drop tables with CASCADE to clean up foreign keys and indexes automatically
  await knex.raw('DROP TABLE IF EXISTS inquiries CASCADE;');
  await knex.raw('DROP TABLE IF EXISTS properties CASCADE;');
  await knex.raw('DROP TABLE IF EXISTS users CASCADE;');
}
