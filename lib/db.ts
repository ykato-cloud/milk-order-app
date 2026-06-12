import { sql } from '@vercel/postgres';

export async function createTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      garden_name TEXT NOT NULL,
      facility_type TEXT NOT NULL,
      infants INTEGER NOT NULL DEFAULT 0,
      toddlers_34 INTEGER NOT NULL DEFAULT 0,
      toddlers_5 INTEGER NOT NULL DEFAULT 0,
      total_children INTEGER NOT NULL,
      recommended_bottles INTEGER NOT NULL
    )
  `;
}

export async function insertOrder(data: {
  gardenName: string;
  facilityType: string;
  infants: number;
  toddlers34: number;
  toddlers5: number;
  totalChildren: number;
  recommendedBottles: number;
}) {
  await sql`
    INSERT INTO orders (garden_name, facility_type, infants, toddlers_34, toddlers_5, total_children, recommended_bottles)
    VALUES (${data.gardenName}, ${data.facilityType}, ${data.infants}, ${data.toddlers34}, ${data.toddlers5}, ${data.totalChildren}, ${data.recommendedBottles})
  `;
}

export async function getOrders() {
  const result = await sql`
    SELECT * FROM orders ORDER BY created_at DESC LIMIT 100
  `;
  return result.rows;
}
