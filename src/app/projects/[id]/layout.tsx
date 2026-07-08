import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }> | { id: string };
}) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;

  if (!projectId || projectId === 'undefined') {
    redirect('/projects');
  }

  const user = await requireAuthenticatedUser();
  
  // 1. Verificación estricta de membresía para este proyecto específico (Lanza 401/Redirect si falla)
  await requireProjectMembership(projectId, user.id);

  // 2. Uso de key={projectId} como defensa adicional para forzar el unmount/remount en React
  //    garantizando que el estado efímero del proyecto anterior sea destruido (Req 4, 5, 11).
  return (
    <div key={projectId} className="w-full h-full flex overflow-hidden">
      {children}
    </div>
  );
}
