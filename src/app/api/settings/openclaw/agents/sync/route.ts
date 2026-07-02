import { NextResponse } from 'next/server';
import { SyncOpenClawAgentCatalogUseCase } from '@/modules/ai/application/SyncOpenClawAgentCatalogUseCase';

export async function POST() {
  try {
    const useCase = new SyncOpenClawAgentCatalogUseCase();
    const result = await useCase.execute();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
