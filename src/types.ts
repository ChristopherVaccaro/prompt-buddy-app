export type AssetType = 'prompt' | 'skill';

export type AssetSource = 'sample' | 'user';

export type SourceFilter = 'all' | AssetSource;

export type ViewFilter = 'all' | 'prompt' | 'skill' | 'favorites';

export interface Folder {
  id: string;
  name: string;
  color: string;
  parentId: string | null;
  order: number;
}

export interface FolderOption extends Folder {
  depth: number;
  path: string;
  label: string;
}

export interface Asset {
  id: string;
  type: AssetType;
  title: string;
  summary: string;
  content: string;
  folderId: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  source: AssetSource;
}

export interface AppState {
  assets: Asset[];
  folders: Folder[];
  theme: 'dark' | 'light';
}

export interface LibraryExportEnvelope {
  app: 'Prompt Buddy';
  version: number;
  exportedAt: string;
  state: AppState;
}

export interface SearchResult extends Asset {
  score: number;
  excerpt: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface DragState {
  type: 'asset' | 'folder';
  id: string;
}

export interface AssetDraft {
  id?: string;
  type: AssetType;
  title: string;
  summary: string;
  folderId: string;
  tags: string;
  content: string;
  favorite: boolean;
}

export interface SkillWizardForm {
  title: string;
  summary: string;
  folderId: string;
  tags: string;
  audience: string;
  whenToUse: string;
  inputs: string;
  workflowSteps: string;
  outputCharacteristics: string;
  exampleRequest: string;
}
