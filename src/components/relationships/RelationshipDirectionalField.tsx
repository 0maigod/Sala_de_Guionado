import React from 'react';
import { RelationshipSharedField } from './RelationshipSharedField';

export function RelationshipDirectionalField({ 
  projectId, draftId, section, aToBFieldData, bToAFieldData, isEditable, onSaveSuccess, charAName, charBName
}: any) {
  return (
    <div className="flex flex-col gap-6" id={section.key}>
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-sm">{section.label}</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{section.description}</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Direction A -> B */}
        <div className="flex flex-col border-l-2 border-indigo-200 dark:border-indigo-900/50 pl-4">
          <label className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase mb-3 block">
            Qué {section.label.split(',')[0].toLowerCase()} {charAName} de {charBName}
          </label>
          <RelationshipSharedField 
            projectId={projectId}
            draftId={draftId}
            section={{ ...section, label: '', description: '' }} // hide header inside
            fieldData={aToBFieldData}
            isEditable={isEditable}
            onSaveSuccess={onSaveSuccess}
          />
        </div>

        {/* Direction B -> A */}
        <div className="flex flex-col border-l-2 border-emerald-200 dark:border-emerald-900/50 pl-4">
          <label className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase mb-3 block">
            Qué {section.label.split(',')[0].toLowerCase()} {charBName} de {charAName}
          </label>
          <RelationshipSharedField 
            projectId={projectId}
            draftId={draftId}
            section={{ ...section, label: '', description: '' }} // hide header inside
            fieldData={bToAFieldData}
            isEditable={isEditable}
            onSaveSuccess={onSaveSuccess}
          />
        </div>
      </div>
    </div>
  );
}
