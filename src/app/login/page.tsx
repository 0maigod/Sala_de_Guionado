"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, LogIn, Code } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleDevLogin = async () => {
    setIsLoading(true);
    try {
      // Usaremos un endpoint de API falso o simplemente setearemos la cookie en el cliente
      // Para este MVP local, seteamos una cookie de prueba de forma sencilla.
      // En un entorno real, esto haría un POST a un backend que devuelve el JWT.
      
      const res = await fetch('/api/auth/dev-login', { method: 'POST' });
      if (res.ok) {
        router.push('/projects');
      } else {
        console.error("Fallo al autenticar en modo dev");
        setIsLoading(false);
      }
    } catch (e) {
      console.error(e);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8 shadow-2xl flex flex-col items-center">
        
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-cyan)] shadow-[var(--glass-shadow)] flex items-center justify-center font-bold text-3xl mb-8">
          S
        </div>
        
        <h1 className="text-2xl font-bold font-heading text-[var(--text-primary)] mb-2">Sala de Guionistas</h1>
        <p className="text-[var(--text-secondary)] text-center mb-8">
          Inicia sesión para acceder a tus proyectos y continuar escribiendo.
        </p>

        <button 
          onClick={handleDevLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 bg-[var(--bg-hover)] border border-[var(--border-primary)] hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)] text-[var(--text-primary)] px-6 py-4 rounded-xl font-medium transition-all"
        >
          {isLoading ? (
            <span className="animate-pulse">Autenticando...</span>
          ) : (
            <>
              <Code size={20} />
              Acceso Rápido (Dev Mode)
            </>
          )}
        </button>

        <p className="mt-8 text-xs text-[var(--text-tertiary)] text-center">
          Esta es una pantalla de acceso de desarrollo. En producción, aquí se integraría OAuth o tu proveedor de identidad.
        </p>
      </div>
    </div>
  );
}
