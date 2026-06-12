import { NextRequest, NextResponse } from 'next/server';
import { insertOrder, getOrders, createTable } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    await createTable();
    const body = await req.json();
    await insertOrder(body);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    await createTable();
    const rows = await getOrders();
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}
