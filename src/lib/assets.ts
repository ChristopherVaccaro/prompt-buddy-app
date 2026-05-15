import { seedState } from '../data/seed';
import type { AppState, Asset, AssetDraft, Folder, FolderOption, LibraryExportEnvelope, SearchResult, SkillWizardForm, TagCount } from '../types';

const STORAGE_KEY = 'prompt-buddy-state-v2';
const LEGACY_STORAGE_KEY = 'prompt-buddy-state-v1';
const CURATED_CONTENT_RELEASE_KEY = 'prompt-buddy-curated-content-release';
const CURRENT_CURATED_CONTENT_RELEASE = 1;

const normalize = (value: string) => value.trim().toLowerCase();

const parseTags = (value: string) =>
  value
    .split(/[\n,]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

const toBulletLines = (value: string) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `- ${line}`)
    .join('\n');

const formatExcerpt = (text: string, query: string) => {
  const cleanText = text.replace(/\s+/g, ' ').trim();

  if (!cleanText) {
    return 'No preview available yet.';
  }

  const normalizedQuery = normalize(query);
  const index = cleanText.toLowerCase().indexOf(normalizedQuery);

  if (normalizedQuery && index >= 0) {
    const start = Math.max(0, index - 70);
    const end = Math.min(cleanText.length, index + normalizedQuery.length + 140);
    const prefix = start > 0 ? '…' : '';
    const suffix = end < cleanText.length ? '…' : '';
    return `${prefix}${cleanText.slice(start, end).trim()}${suffix}`;
  }

  return cleanText.length > 180 ? `${cleanText.slice(0, 180).trim()}…` : cleanText;
};

const normalizeFolderOrders = (folders: Folder[]) => {
  const grouped = new Map<string | null, Folder[]>();

  folders.forEach((folder) => {
    const key = folder.parentId;
    const group = grouped.get(key) ?? [];
    group.push(folder);
    grouped.set(key, group);
  });

  return Array.from(grouped.values())
    .flatMap((group) =>
      [...group]
        .sort((left, right) => left.order - right.order || left.name.localeCompare(right.name))
        .map((folder, index) => ({
          ...folder,
          order: index,
        })),
    )
    .sort((left, right) => left.name.localeCompare(right.name));
};

const mergeMissingSeedContent = (state: AppState): AppState => {
  const existingFolderIds = new Set(state.folders.map((folder) => folder.id));
  const existingAssetIds = new Set(state.assets.map((asset) => asset.id));

  return {
    ...state,
    folders: [...state.folders, ...seedState.folders.filter((folder) => !existingFolderIds.has(folder.id))],
    assets: [...state.assets, ...seedState.assets.filter((asset) => !existingAssetIds.has(asset.id))],
  };
};

const readCuratedContentRelease = () => {
  if (typeof window === 'undefined') {
    return CURRENT_CURATED_CONTENT_RELEASE;
  }

  const raw = window.localStorage.getItem(CURATED_CONTENT_RELEASE_KEY);
  const parsed = Number(raw ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const migrateState = (state: AppState): AppState => {
  const folders = normalizeFolderOrders(
    state.folders.map((folder, index) => ({
      ...folder,
      parentId: 'parentId' in folder ? folder.parentId ?? null : null,
      order: 'order' in folder ? folder.order ?? index : index,
    })),
  );

  const validFolderIds = new Set(folders.map((folder) => folder.id));
  const fallbackFolderId = folders[0]?.id ?? '';

  return {
    ...state,
    folders,
    assets: state.assets.map((asset) => ({
      ...asset,
      folderId: validFolderIds.has(asset.folderId) ? asset.folderId : fallbackFolderId,
    })),
  };
};

const getFolderName = (folders: Folder[], folderId: string) => folders.find((folder) => folder.id === folderId)?.name ?? 'Unfiled';

export const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `asset-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const getFolderOptions = (folders: Folder[]): FolderOption[] => {
  const childrenMap = new Map<string | null, Folder[]>();

  folders.forEach((folder) => {
    const key = folder.parentId;
    const group = childrenMap.get(key) ?? [];
    group.push(folder);
    childrenMap.set(key, group);
  });

  childrenMap.forEach((group, key) => {
    childrenMap.set(
      key,
      [...group].sort((left, right) => left.order - right.order || left.name.localeCompare(right.name)),
    );
  });

  const visit = (parentId: string | null, depth: number, ancestors: string[]): FolderOption[] => {
    const group = childrenMap.get(parentId) ?? [];

    return group.flatMap((folder) => {
      const pathParts = [...ancestors, folder.name];
      const current: FolderOption = {
        ...folder,
        depth,
        path: pathParts.join(' / '),
        label: `${'— '.repeat(depth)}${folder.name}`,
      };

      return [current, ...visit(folder.id, depth + 1, pathParts)];
    });
  };

  return visit(null, 0, []);
};

export const getFolderDescendantIds = (folders: Folder[], folderId: string): string[] => {
  const result = new Set<string>([folderId]);
  let changed = true;

  while (changed) {
    changed = false;

    folders.forEach((folder) => {
      if (folder.parentId && result.has(folder.parentId) && !result.has(folder.id)) {
        result.add(folder.id);
        changed = true;
      }
    });
  }

  return Array.from(result);
};

export const isFolderDescendant = (folders: Folder[], candidateId: string, ancestorId: string) => {
  const descendants = getFolderDescendantIds(folders, ancestorId);
  return descendants.includes(candidateId) && candidateId !== ancestorId;
};

export const moveFolder = (folders: Folder[], folderId: string, nextParentId: string | null) => {
  if (nextParentId === folderId) {
    return folders;
  }

  if (nextParentId && isFolderDescendant(folders, nextParentId, folderId)) {
    return folders;
  }

  const siblings = folders.filter((folder) => folder.parentId === nextParentId && folder.id !== folderId);
  const nextOrder = siblings.length;

  return normalizeFolderOrders(
    folders.map((folder) =>
      folder.id === folderId
        ? {
            ...folder,
            parentId: nextParentId,
            order: nextOrder,
          }
        : folder,
    ),
  );
};

export const createFolder = (folders: Folder[], name: string, parentId: string | null, color: string) => {
  const siblings = folders.filter((folder) => folder.parentId === parentId);
  const folderId = createId();
  const folder: Folder = {
    id: folderId,
    name: name.trim(),
    color,
    parentId,
    order: siblings.length,
  };

  return {
    folders: normalizeFolderOrders([...folders, folder]),
    folderId,
  };
};

export const getFolderAssetCount = (assets: Asset[], folders: Folder[], folderId: string) => {
  const allowedFolderIds = new Set(getFolderDescendantIds(folders, folderId));
  return assets.filter((asset) => allowedFolderIds.has(asset.folderId)).length;
};

export const getTagCounts = (assets: Asset[]): TagCount[] => {
  const counts = new Map<string, number>();

  assets.forEach((asset) => {
    asset.tags.forEach((tag) => {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    });
  });

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((left, right) => right.count - left.count || left.tag.localeCompare(right.tag));
};

export const loadState = (): AppState => {
  if (typeof window === 'undefined') {
    return migrateState(seedState);
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);

    if (!raw) {
      return migrateState(seedState);
    }

    const parsed = JSON.parse(raw) as AppState;

    if (!Array.isArray(parsed.assets) || !Array.isArray(parsed.folders)) {
      return migrateState(seedState);
    }

    const migrated = migrateState(parsed);
    return readCuratedContentRelease() < CURRENT_CURATED_CONTENT_RELEASE ? mergeMissingSeedContent(migrated) : migrated;
  } catch {
    return migrateState(seedState);
  }
};

export const saveState = (state: AppState) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateState(state)));
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  window.localStorage.setItem(CURATED_CONTENT_RELEASE_KEY, String(CURRENT_CURATED_CONTENT_RELEASE));
};

export const exportLibrary = (state: AppState) => {
  const payload: LibraryExportEnvelope = {
    app: 'Prompt Buddy',
    version: 2,
    exportedAt: new Date().toISOString(),
    state: migrateState(state),
  };

  return JSON.stringify(payload, null, 2);
};

export const importLibrary = (raw: string): AppState | null => {
  try {
    const parsed = JSON.parse(raw) as AppState | LibraryExportEnvelope;

    if ('state' in parsed && parsed.app === 'Prompt Buddy') {
      return mergeMissingSeedContent(migrateState(parsed.state));
    }

    if ('assets' in parsed && 'folders' in parsed) {
      return mergeMissingSeedContent(migrateState(parsed));
    }

    return null;
  } catch {
    return null;
  }
};

export const searchAssets = (assets: Asset[], folders: Folder[], query: string): SearchResult[] => {
  const normalizedQuery = normalize(query);

  if (!normalizedQuery) {
    return [...assets]
      .sort((left, right) => Number(right.favorite) - Number(left.favorite) || right.updatedAt.localeCompare(left.updatedAt))
      .map((asset) => ({
        ...asset,
        score: 0,
        excerpt: formatExcerpt(asset.summary || asset.content, ''),
      }));
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return assets
    .map((asset) => {
      const folderName = getFolderName(folders, asset.folderId);
      const title = asset.title.toLowerCase();
      const summary = asset.summary.toLowerCase();
      const content = asset.content.toLowerCase();
      const tags = asset.tags.join(' ').toLowerCase();
      const folder = folderName.toLowerCase();
      const type = asset.type.toLowerCase();
      const source = asset.source.toLowerCase();
      const combined = `${title} ${summary} ${content} ${tags} ${folder} ${type} ${source}`;

      let score = 0;
      let matchedTokens = 0;

      if (combined.includes(normalizedQuery)) {
        score += 40;
      }

      tokens.forEach((token) => {
        let tokenScore = 0;

        if (title.includes(token)) {
          tokenScore += title.startsWith(token) ? 40 : 28;
        }

        if (summary.includes(token)) {
          tokenScore += 18;
        }

        if (tags.includes(token)) {
          tokenScore += 16;
        }

        if (folder.includes(token)) {
          tokenScore += 14;
        }

        if (type.includes(token)) {
          tokenScore += 10;
        }

        if (source.includes(token)) {
          tokenScore += 8;
        }

        if (content.includes(token)) {
          tokenScore += 12;
        }

        if (tokenScore > 0) {
          matchedTokens += 1;
          score += tokenScore;
        }
      });

      if (score === 0) {
        return null;
      }

      score += matchedTokens === tokens.length ? 30 : matchedTokens * 5;
      score += asset.favorite ? 8 : 0;

      return {
        ...asset,
        score,
        excerpt: formatExcerpt(`${asset.summary}\n${asset.content}`, normalizedQuery),
      } satisfies SearchResult;
    })
    .filter((asset): asset is SearchResult => Boolean(asset))
    .sort((left, right) => right.score - left.score || Number(right.favorite) - Number(left.favorite) || right.updatedAt.localeCompare(left.updatedAt));
};

export const createDraftFromAsset = (asset: Asset): AssetDraft => ({
  id: asset.id,
  type: asset.type,
  title: asset.title,
  summary: asset.summary,
  folderId: asset.folderId,
  tags: asset.tags.join(', '),
  content: asset.content,
  favorite: asset.favorite,
});

export const createEmptyDraft = (folderId: string, type: Asset['type'] = 'prompt'): AssetDraft => ({
  type,
  title: '',
  summary: '',
  folderId,
  tags: '',
  content: '',
  favorite: false,
});

export const upsertAssetFromDraft = (assets: Asset[], draft: AssetDraft): { assets: Asset[]; assetId: string } => {
  const now = new Date().toISOString();
  const assetId = draft.id ?? createId();
  const nextAsset: Asset = {
    id: assetId,
    type: draft.type,
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    content: draft.content.trim(),
    folderId: draft.folderId,
    tags: parseTags(draft.tags),
    favorite: draft.favorite,
    createdAt: draft.id ? assets.find((asset) => asset.id === draft.id)?.createdAt ?? now : now,
    updatedAt: now,
    source: 'user',
  };

  const nextAssets = draft.id
    ? assets.map((asset) => (asset.id === draft.id ? nextAsset : asset))
    : [nextAsset, ...assets];

  return { assets: nextAssets, assetId };
};

export const buildSkillMarkdown = (form: SkillWizardForm) => {
  const name = form.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const usageLines = toBulletLines(form.whenToUse) || '- Add situations where this skill should be triggered.';
  const inputLines = toBulletLines(form.inputs) || '- Describe the expected context, files, or user inputs.';
  const workflowLines = toBulletLines(form.workflowSteps) || '- Outline the execution steps this skill should follow.';
  const outputLines = toBulletLines(form.outputCharacteristics) || '- Describe the quality bar, formatting, and behavior expectations.';

  const exampleRequest = form.exampleRequest.trim()
    ? `\n## Example Request\n\n${form.exampleRequest.trim()}\n`
    : '';

  return `---
name: ${name || 'new-skill'}
description: ${form.summary.trim() || 'Describe what this skill helps the user accomplish.'}
audience: ${form.audience.trim() || 'General'}
---

# ${form.title.trim() || 'New Skill'}

${form.summary.trim() || 'Add a short overview for this skill.'}

## Use This Skill When

${usageLines}

## Inputs To Gather

${inputLines}

## Workflow

${workflowLines}

## Output Expectations

${outputLines}${exampleRequest}`.trim();
};

export const createSkillFromWizard = (assets: Asset[], form: SkillWizardForm) => {
  const draft: AssetDraft = {
    type: 'skill',
    title: form.title,
    summary: form.summary,
    folderId: form.folderId,
    tags: form.tags,
    content: buildSkillMarkdown(form),
    favorite: false,
  };

  return upsertAssetFromDraft(assets, draft);
};

export const createDefaultWizardForm = (folderId: string) => ({
  title: '',
  summary: '',
  folderId,
  tags: 'windsurf, skill',
  audience: 'Windsurf builders and editors',
  whenToUse: '',
  inputs: '',
  workflowSteps: '',
  outputCharacteristics: '',
  exampleRequest: '',
});

export const formatRelativeDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
