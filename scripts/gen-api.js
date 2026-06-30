const fs = require('fs');

const routeContent = `import { NextRequest, NextResponse } from 'next/server';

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
`;

const dirs = [
  'src/app/api/projects/[id]/change-requests',
  'src/app/api/change-requests/[reqId]/analyze',
  'src/app/api/change-requests/[reqId]/impact-report',
  'src/app/api/impact-reports/[reportId]/generate-proposals',
  'src/app/api/proposals/[proposalId]/operations/[operationId]/decision',
  'src/app/api/proposals/[proposalId]/validate-selection',
  'src/app/api/proposals/[proposalId]/apply',
  'src/app/api/proposals/[proposalId]/operations',
  'src/app/api/proposals/[proposalId]'
];

for (const dir of dirs) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/route.ts`, routeContent);
}

console.log('Routes generated');
