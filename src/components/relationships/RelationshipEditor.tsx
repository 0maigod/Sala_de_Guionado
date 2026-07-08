"use client";

import React, { useState } from 'react';
import { Sparkles, Activity } from 'lucide-react';
import { RelationshipViewModel } from './RelationshipViewModel';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';
import { RelationshipSharedField } from './RelationshipSharedField';
import { RelationshipDirectionalField } from './RelationshipDirectionalField';
import { RelationshipCandidatePreview } from './RelationshipCandidatePreview';

export function RelationshipEditor({ draft, fields, onSaveField }: { draft: RelationshipViewModel, fields: any[], onSaveField: any }) {
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [candidateMode, setCandidateMode] = useState<'missing_fields' | 'complete_relationship' | 'coherence_review' | null>(null);

  if (!draft) return null;

  const handleGenerate = (mode: 'missing_fields' | 'complete_relationship' | 'coherence_review') => {
    setCandidateMode(mode);
    setCandidateModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 p-6 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 flex flex-wrap items-center gap-3">
            <span>{draft.firstCharacter.name}</span>
            <span className="text-zinc-400 font-light">&</span>
            <span>{draft.secondCharacter.name}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-3 lg:gap-4 w-full lg:w-auto">
            <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mr-auto lg:mr-0 shrink-0">
              Progreso: {draft.progressCompleted}/8
            </div>
            
            {draft.isEditable && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleGenerate('missing_fields')}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Completar vacíos
                </button>
                <button
                  onClick={() => handleGenerate('complete_relationship')}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Proponer versión completa
                </button>
                <button
                  onClick={() => handleGenerate('coherence_review')}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-colors"
                >
                  <Activity className="w-4 h-4" />
                  Revisar coherencia
                </button>
              </div>
            )}
          </div>
        </div>

        {(!draft.isEditable) && (
          <div className="bg-amber-50 dark:bg-amber-900/30 p-4 rounded-md border border-amber-200 dark:border-amber-800">
            <p className="text-sm text-amber-800 dark:text-amber-400">
              {draft.isArchived 
                ? "La relación está archivada. Restaurala para continuar." 
                : "No puede editarse porque uno de los personajes está archivado."}
            </p>
          </div>
        )}
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-12">
        {RELATIONSHIP_EXPLORATION_V1.map((section) => {
          if (section.type === 'shared') {
            const fieldData = fields.find(f => f.sectionKey === section.key && f.perspective === 'shared') || {
              sectionKey: section.key, perspective: 'shared', content: '', answerStatus: 'open', interactionMode: 'manual', provenance: 'user', serverVersionId: null
            };
            return (
              <RelationshipSharedField 
                key={section.key}
                projectId={draft.projectId}
                draftId={draft.relationshipDraftId}
                section={section}
                fieldData={fieldData}
                isEditable={draft.isEditable}
                onSaveSuccess={onSaveField}
              />
            );
          } else {
            const aToBFieldData = fields.find(f => f.sectionKey === section.key && f.perspective === 'a_to_b') || {
              sectionKey: section.key, perspective: 'a_to_b', content: '', answerStatus: 'open', interactionMode: 'manual', provenance: 'user', serverVersionId: null
            };
            const bToAFieldData = fields.find(f => f.sectionKey === section.key && f.perspective === 'b_to_a') || {
              sectionKey: section.key, perspective: 'b_to_a', content: '', answerStatus: 'open', interactionMode: 'manual', provenance: 'user', serverVersionId: null
            };
            
            return (
              <RelationshipDirectionalField 
                key={section.key}
                projectId={draft.projectId}
                draftId={draft.relationshipDraftId}
                section={section}
                aToBFieldData={aToBFieldData}
                bToAFieldData={bToAFieldData}
                isEditable={draft.isEditable}
                charAName={draft.firstCharacter.name}
                charBName={draft.secondCharacter.name}
                onSaveSuccess={onSaveField}
              />
            );
          }
        })}
      </div>

      {candidateModalOpen && candidateMode && (
        <RelationshipCandidatePreview
           projectId={draft.projectId}
           draftId={draft.relationshipDraftId}
           mode={candidateMode}
           currentFields={fields}
           charAName={draft.firstCharacter.name}
           charBName={draft.secondCharacter.name}
           onClose={() => {
             setCandidateModalOpen(false);
             setCandidateMode(null);
           }}
           onApplied={() => {
             setCandidateModalOpen(false);
             setCandidateMode(null);
             onSaveField(); // refresh fields
           }}
        />
      )}
    </div>
  );
}
