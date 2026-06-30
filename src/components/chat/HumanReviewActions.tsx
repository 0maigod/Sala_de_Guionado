import React, { useState } from 'react';

interface HumanReviewActionsProps {
  proposalStatus: string;
  onAction: (action: 'reject' | 'request_revision' | 'approve_dry_run' | 'dry_run' | 'approve_application' | 'apply', payload?: any) => void;
  disabled?: boolean;
}

export function HumanReviewActions({ proposalStatus, onAction, disabled }: HumanReviewActionsProps) {
  const [feedback, setFeedback] = useState('');
  const [showFeedbackInput, setShowFeedbackInput] = useState<'reject' | 'revision' | null>(null);

  if (proposalStatus === 'rejected') {
     return <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm text-center font-medium">Propuesta Rechazada</div>;
  }

  if (proposalStatus === 'applied') {
     return <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded text-sm text-center font-medium">Propuesta Aplicada al Canon</div>;
  }

  const handleActionClick = (action: 'reject' | 'revision') => {
    if (showFeedbackInput === action) {
       // Submit
       if (action === 'reject') onAction('reject', { reason: feedback });
       if (action === 'revision') onAction('request_revision', { feedback });
       setShowFeedbackInput(null);
       setFeedback('');
    } else {
       setShowFeedbackInput(action);
    }
  };

  const isApproved = proposalStatus === 'approved_for_dry_run';

  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <h3 className="font-bold text-gray-800 mb-4 text-center">Acciones de Revisión</h3>
      
      {showFeedbackInput && (
        <div className="mb-4">
          <textarea
            className="w-full border rounded p-2 text-sm"
            rows={3}
            placeholder={showFeedbackInput === 'reject' ? 'Motivo del rechazo...' : 'Instrucciones para la nueva versión...'}
            value={feedback}
            onChange={e => setFeedback(e.target.value)}
          />
        </div>
      )}

      <div className="flex gap-3 justify-center">
        {(!isApproved && proposalStatus !== 'dry_run_passed' && proposalStatus !== 'approved_for_application') && (
          <>
            <button 
              className="px-4 py-2 bg-red-100 text-red-700 font-medium rounded hover:bg-red-200 transition-colors disabled:opacity-50"
              onClick={() => handleActionClick('reject')}
              disabled={disabled}
            >
              {showFeedbackInput === 'reject' ? 'Confirmar Rechazo' : 'Rechazar'}
            </button>
            <button 
              className="px-4 py-2 bg-amber-100 text-amber-700 font-medium rounded hover:bg-amber-200 transition-colors disabled:opacity-50"
              onClick={() => handleActionClick('revision')}
              disabled={disabled}
            >
              {showFeedbackInput === 'revision' ? 'Solicitar' : 'Nueva Versión'}
            </button>
            {proposalStatus !== 'dry_run_failed' && (
              <button 
                className="px-4 py-2 bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
                onClick={() => onAction('approve_dry_run')}
                disabled={disabled}
              >
                Aprobar para Validación
              </button>
            )}
          </>
        )}
        
        {isApproved && (
          <button 
            className="px-6 py-2 bg-purple-600 text-white font-medium rounded hover:bg-purple-700 transition-colors shadow-md w-full disabled:opacity-50"
            onClick={() => onAction('dry_run')}
            disabled={disabled}
          >
            Ejecutar Validación (Dry-Run)
          </button>
        )}

        {proposalStatus === 'dry_run_passed' && (
          <button 
            className="px-6 py-2 bg-emerald-600 text-white font-medium rounded hover:bg-emerald-700 transition-colors shadow-md w-full disabled:opacity-50"
            onClick={() => onAction('approve_application')}
            disabled={disabled}
          >
            Aprobar para Aplicación
          </button>
        )}

        {proposalStatus === 'approved_for_application' && (
          <button 
            className="px-6 py-2 bg-green-600 text-white font-medium rounded hover:bg-green-700 transition-colors shadow-md w-full border-2 border-green-700 disabled:opacity-50"
            onClick={() => onAction('apply')}
            disabled={disabled}
          >
            Aplicar al Canon Definitivo
          </button>
        )}
      </div>
      
      {showFeedbackInput && (
        <div className="text-center mt-2">
          <button 
            className="text-xs text-gray-500 hover:text-gray-700"
            onClick={() => { setShowFeedbackInput(null); setFeedback(''); }}
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}
