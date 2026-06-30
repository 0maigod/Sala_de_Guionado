import AppLayout from '../components/layout/AppLayout';

export default function Home() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Scene 24 - Instructions</h1>
          <p className="text-[var(--text-secondary)]">
            Define the beat plan and the scene instructions for the upcoming scene.
          </p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="font-medium text-sm uppercase text-[var(--text-muted)] mb-4 tracking-wider">Beat Plan</h3>
          <div className="space-y-4 text-[var(--text-primary)]">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
              <span className="text-[var(--accent-purple)] text-xs font-bold uppercase mb-1 block">Beat 1</span>
              <p className="text-sm">Ramiro attempts to start his most dangerous trick, but the audience of children and parents completely ignores him in favor of snacks and shouting.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer ring-1 ring-[var(--accent-cyan)] shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <span className="text-[var(--accent-purple)] text-xs font-bold uppercase mb-1 block">Beat 2</span>
              <p className="text-sm">Ramiro successfully gets the crowd's attention for the sawing-in-half trick, but Sofi moves her feet and tells the children she isn't actually cut, leading to an explosion of laughter.</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
