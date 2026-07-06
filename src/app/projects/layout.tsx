import { requireAuthenticatedUser } from '@/lib/auth';
import GlobalShell from '@/components/layout/GlobalShell';
import { db } from '@/db';
import { projects, projectMembers } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export default async function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Verificación de Autenticación (401 handled in auth util)
  const user = await requireAuthenticatedUser();

  // 2. Fetch accessible projects
  const userProjects = await db
    .select({
      id: projects.id,
      name: projects.name,
      updatedAt: projects.updatedAt,
    })
    .from(projects)
    .innerJoin(projectMembers, eq(projects.id, projectMembers.projectId))
    .where(eq(projectMembers.userId, user.id))
    .orderBy(desc(projects.updatedAt));

  return (
    <div className="flex flex-col h-screen w-full bg-[var(--bg-primary)]">
      {/* 2. El Shell Global visual con los datos reales del usuario */}
      <GlobalShell user={user} projects={userProjects} />
      
      {/* 3. Contenido anidado (dashboard de proyectos o vista de proyecto) */}
      <div className="flex-1 overflow-hidden relative flex">
        {children}
      </div>
    </div>
  );
}
