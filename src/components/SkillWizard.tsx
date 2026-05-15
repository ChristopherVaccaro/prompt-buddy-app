import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, WandSparkles } from 'lucide-react';
import { buildSkillMarkdown } from '../lib/assets';
import type { FolderOption, SkillWizardForm } from '../types';
import { Modal } from './Modal';

interface SkillWizardProps {
  folders: FolderOption[];
  initialValue: SkillWizardForm;
  onClose: () => void;
  onSave: (value: SkillWizardForm) => void;
}

const steps = ['Identity', 'Activation', 'Workflow', 'Preview'];

export const SkillWizard = ({ folders, initialValue, onClose, onSave }: SkillWizardProps) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<SkillWizardForm>(initialValue);

  const preview = useMemo(() => buildSkillMarkdown(form), [form]);

  const updateField = <Key extends keyof SkillWizardForm>(key: Key, value: SkillWizardForm[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const isLastStep = stepIndex === steps.length - 1;
  const canSave = form.title.trim() && form.summary.trim();

  return (
    <Modal
      title="Create a skill"
      description="Use a guided flow to turn your process into a reusable Markdown skill for Windsurf."
      onClose={onClose}
      footer={
        <>
          <button className="ghost-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <div className="wizard-footer-actions">
            <button className="ghost-button" type="button" onClick={() => setStepIndex((current) => Math.max(0, current - 1))} disabled={stepIndex === 0}>
              <ChevronLeft size={16} />
              Back
            </button>
            {isLastStep ? (
              <button className="primary-button" type="button" onClick={() => onSave(form)} disabled={!canSave}>
                <WandSparkles size={16} />
                Save skill
              </button>
            ) : (
              <button className="primary-button" type="button" onClick={() => setStepIndex((current) => Math.min(steps.length - 1, current + 1))}>
                Next
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="wizard-progress" aria-label="Wizard progress">
        {steps.map((step, index) => (
          <div key={step} className={`wizard-step ${index === stepIndex ? 'active' : ''} ${index < stepIndex ? 'complete' : ''}`}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </div>
        ))}
      </div>

      {stepIndex === 0 ? (
        <div className="form-grid two-column">
          <label className="field">
            <span>Skill title</span>
            <input value={form.title} onChange={(event) => updateField('title', event.target.value)} placeholder="Windsurf API Troubleshooting" />
          </label>
          <label className="field">
            <span>Folder</span>
            <select value={form.folderId} onChange={(event) => updateField('folderId', event.target.value)}>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field field-full">
            <span>Summary</span>
            <textarea
              rows={4}
              value={form.summary}
              onChange={(event) => updateField('summary', event.target.value)}
              placeholder="What should this skill help the user accomplish?"
            />
          </label>
          <label className="field">
            <span>Audience</span>
            <input value={form.audience} onChange={(event) => updateField('audience', event.target.value)} placeholder="Who is this skill for?" />
          </label>
          <label className="field">
            <span>Tags</span>
            <input value={form.tags} onChange={(event) => updateField('tags', event.target.value)} placeholder="Comma-separated tags" />
          </label>
        </div>
      ) : null}

      {stepIndex === 1 ? (
        <div className="form-grid">
          <label className="field">
            <span>Use this skill when</span>
            <textarea
              rows={5}
              value={form.whenToUse}
              onChange={(event) => updateField('whenToUse', event.target.value)}
              placeholder="One scenario per line"
            />
          </label>
          <label className="field">
            <span>Inputs to gather</span>
            <textarea
              rows={5}
              value={form.inputs}
              onChange={(event) => updateField('inputs', event.target.value)}
              placeholder="Files, questions, or context needed before execution"
            />
          </label>
        </div>
      ) : null}

      {stepIndex === 2 ? (
        <div className="form-grid">
          <label className="field">
            <span>Workflow steps</span>
            <textarea
              rows={7}
              value={form.workflowSteps}
              onChange={(event) => updateField('workflowSteps', event.target.value)}
              placeholder="One execution step per line"
            />
          </label>
          <label className="field">
            <span>Output expectations</span>
            <textarea
              rows={5}
              value={form.outputCharacteristics}
              onChange={(event) => updateField('outputCharacteristics', event.target.value)}
              placeholder="Formatting, quality bar, constraints, or tone"
            />
          </label>
        </div>
      ) : null}

      {stepIndex === 3 ? (
        <div className="form-grid preview-layout">
          <label className="field">
            <span>Example request</span>
            <textarea
              rows={5}
              value={form.exampleRequest}
              onChange={(event) => updateField('exampleRequest', event.target.value)}
              placeholder="Optional example request that should trigger the skill"
            />
          </label>
          <div className="preview-pane">
            <div className="preview-pane-header">
              <strong>Generated Markdown</strong>
              <span>Ready to save as a skill asset</span>
            </div>
            <pre>{preview}</pre>
          </div>
        </div>
      ) : null}
    </Modal>
  );
};
