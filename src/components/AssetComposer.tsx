import { useEffect, useState } from 'react';
import type { AssetDraft, FolderOption } from '../types';
import { Modal } from './Modal';

interface AssetComposerProps {
  draft: AssetDraft;
  folders: FolderOption[];
  onClose: () => void;
  onSave: (draft: AssetDraft) => void;
}

export const AssetComposer = ({ draft, folders, onClose, onSave }: AssetComposerProps) => {
  const [localDraft, setLocalDraft] = useState<AssetDraft>(draft);

  useEffect(() => {
    setLocalDraft(draft);
  }, [draft]);

  const updateField = <Key extends keyof AssetDraft>(key: Key, value: AssetDraft[Key]) => {
    setLocalDraft((current) => ({ ...current, [key]: value }));
  };

  const canSave = localDraft.title.trim() && localDraft.content.trim();

  return (
    <Modal
      title={localDraft.id ? 'Edit asset' : 'Create asset'}
      description="Store prompts and skills in one place, then surface them instantly with real-time search."
      onClose={onClose}
      footer={
        <>
          <button className="ghost-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="button" onClick={() => onSave(localDraft)} disabled={!canSave}>
            {localDraft.id ? 'Save changes' : 'Create asset'}
          </button>
        </>
      }
    >
      <div className="form-grid two-column">
        <label className="field">
          <span>Type</span>
          <select value={localDraft.type} onChange={(event) => updateField('type', event.target.value as AssetDraft['type'])}>
            <option value="prompt">Prompt</option>
            <option value="skill">Skill</option>
          </select>
        </label>
        <label className="field">
          <span>Folder</span>
          <select value={localDraft.folderId} onChange={(event) => updateField('folderId', event.target.value)}>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Title</span>
          <input
            type="text"
            value={localDraft.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="Prompt or skill title"
          />
        </label>
        <label className="field">
          <span>Summary</span>
          <textarea
            rows={3}
            value={localDraft.summary}
            onChange={(event) => updateField('summary', event.target.value)}
            placeholder="A short description for quick scanning"
          />
        </label>
        <label className="field">
          <span>Tags</span>
          <input
            type="text"
            value={localDraft.tags}
            onChange={(event) => updateField('tags', event.target.value)}
            placeholder="Comma-separated tags"
          />
        </label>
        <label className="field">
          <span>Content</span>
          <textarea
            rows={14}
            value={localDraft.content}
            onChange={(event) => updateField('content', event.target.value)}
            placeholder="Paste the full prompt or markdown skill here"
          />
        </label>
      </div>
    </Modal>
  );
};
