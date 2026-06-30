import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: any }) {
  try {
    const body = await req.json();
    return NextResponse.json({ success: true, data: body });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function GET(req: NextRequest, { params }: { params: any }) {
  return NextResponse.json({ success: true, params });
}
