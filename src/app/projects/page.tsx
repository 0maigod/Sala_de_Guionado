import { requireAuthenticatedUser } from '@/lib/auth';
import { db } from '@/db';
import { projects, projectMembers } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import Link from 'next/link';
import { FolderPlus, ChevronRight } from 'lucide-react';

export default async function ProjectsDashboard() {
  const user = await requireAuthenticatedUser();

  // Obtener proyectos accesibles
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

  const lastProject = userProjects[0]; // TODO: Mejorar utilizando 'lastAccessedAt' en la base de datos

  return (
    <div className="w-full h-full flex flex-col items-center p-8 bg-[var(--bg-primary)] overflow-y-auto">
      <div className="max-w-4xl w-full flex flex-col gap-8">
        
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold font-heading text-[var(--text-primary)]">Tus Proyectos</h1>
          <p className="text-[var(--text-secondary)]">Selecciona un proyecto para continuar o crea uno nuevo.</p>
        </header>

        {/* Continuar último proyecto (Req 3 y 11) */}
        {lastProject && (
          <section className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6 shadow-sm">
            <h2 className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-4">Continuar</h2>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{lastProject.name || 'Proyecto sin título'}</h3>
                <span className="text-xs text-[var(--text-secondary)]">Modificado {lastProject.updatedAt?.toLocaleDateString()}</span>
              </div>
              <Link 
                href={`/projects/${lastProject.id}/story-plan`}
                className="flex items-center gap-2 bg-[var(--accent-purple)] hover:bg-purple-600 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-[var(--btn-shadow)]"
              >
                Abrir Sala <ChevronRight size={18} />
              </Link>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* Card Crear Nuevo */}
          <button className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[var(--border-primary)] hover:border-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/5 rounded-xl p-8 transition-colors text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] min-h-[160px]">
            <FolderPlus size={32} />
            <span className="font-semibold">Crear proyecto</span>
          </button>

          {/* Listado de proyectos accesibles */}
          {userProjects.map((p) => (
            <Link 
              key={p.id}
              href={`/projects/${p.id}/story-plan`}
              className="flex flex-col gap-2 border border-[var(--border-primary)] bg-[var(--bg-secondary)] hover:border-[var(--accent-purple)] rounded-xl p-6 transition-colors shadow-sm group min-h-[160px]"
            >
              <h3 className="text-lg font-bold group-hover:text-[var(--accent-purple)] transition-colors line-clamp-2">
                {p.name || 'Proyecto sin título'}
              </h3>
              <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>{p.updatedAt?.toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
