import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  BrainCircuit,
  Command,
  Copy,
  FileText,
  LayoutGrid,
  PencilLine,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { AssetComposer } from './components/AssetComposer';
import { FolderTree } from './components/FolderTree';
import { SkillWizard } from './components/SkillWizard';
import {
  createDefaultWizardForm,
  createDraftFromAsset,
  createEmptyDraft,
  createFolder,
  createSkillFromWizard,
  exportLibrary,
  formatRelativeDate,
  getFolderAssetCount,
  getFolderDescendantIds,
  getFolderOptions,
  importLibrary,
  loadState,
  moveFolder,
  saveState,
  searchAssets,
  upsertAssetFromDraft,
} from './lib/assets';
import type { AppState, Asset, AssetDraft, DragState, SearchResult, SkillWizardForm, ViewFilter } from './types';

const ALL_FOLDERS = 'all-folders';
const COLORS = ['#fb7185', '#f59e0b', '#38bdf8', '#8b5cf6', '#2dd4bf'];

const filterMatchesView = (asset: Asset, activeView: ViewFilter) => {
  if (activeView === 'favorites') {
    return asset.favorite;
  }

  if (activeView === 'all') {
    return true;
  }

  return asset.type === activeView;
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const highlightText = (value: string, query: string) => {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return value;
  }

  const matcher = new RegExp(`(${escapeRegExp(normalizedQuery)})`, 'ig');
  const segments = value.split(matcher);

  return segments.map((segment, index) =>
    segment.toLowerCase() === normalizedQuery.toLowerCase() ? (
      <mark key={`${segment}-${index}`}>{segment}</mark>
    ) : (
      <span key={`${segment}-${index}`}>{segment}</span>
    ),
  );
};

const App = () => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [query, setQuery] = useState('');
  const [activeView, setActiveView] = useState<ViewFilter>('all');
  const [activeFolderId, setActiveFolderId] = useState<string>(ALL_FOLDERS);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(state.assets[0]?.id ?? null);
  const [composerDraft, setComposerDraft] = useState<AssetDraft | null>(null);
  const [wizardValue, setWizardValue] = useState<SkillWizardForm | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const pendingScrollRestoreRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    document.documentElement.dataset.theme = 'dark';
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !pendingScrollRestoreRef.current) {
      return undefined;
    }

    const position = pendingScrollRestoreRef.current;
    let firstFrame = 0;
    let secondFrame = 0;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ left: position.x, top: position.y, behavior: 'auto' });
        pendingScrollRestoreRef.current = null;
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [activeView, activeFolderId, selectedAssetId, composerDraft, wizardValue, state.assets, state.folders]);

  const folderOptions = useMemo(() => getFolderOptions(state.folders), [state.folders]);
  const folderPathMap = useMemo(
    () => Object.fromEntries(folderOptions.map((folder) => [folder.id, folder.path])),
    [folderOptions],
  );
  const folderCounts = useMemo(
    () => Object.fromEntries(folderOptions.map((folder) => [folder.id, getFolderAssetCount(state.assets, state.folders, folder.id)])),
    [folderOptions, state.assets, state.folders],
  );

  const allSearchResults = useMemo(() => searchAssets(state.assets, state.folders, query), [state.assets, state.folders, query]);
  const folderScope = useMemo(
    () => (activeFolderId === ALL_FOLDERS ? null : new Set(getFolderDescendantIds(state.folders, activeFolderId))),
    [activeFolderId, state.folders],
  );

  const visibleAssets = useMemo(
    () =>
      allSearchResults.filter((asset) => {
        const folderMatch = !folderScope || folderScope.has(asset.folderId);
        return folderMatch && filterMatchesView(asset, activeView);
      }),
    [activeView, allSearchResults, folderScope],
  );

  useEffect(() => {
    if (!visibleAssets.length) {
      setSelectedAssetId(null);
      return;
    }

    if (!visibleAssets.some((asset) => asset.id === selectedAssetId)) {
      setSelectedAssetId(visibleAssets[0].id);
    }
  }, [selectedAssetId, visibleAssets]);

  const selectedAsset = visibleAssets.find((asset) => asset.id === selectedAssetId) ?? null;
  const selectedFolder = activeFolderId === ALL_FOLDERS ? null : folderOptions.find((folder) => folder.id === activeFolderId) ?? null;
  const activeViewLabel =
    activeView === 'all' ? 'All assets' : activeView === 'prompt' ? 'Prompts' : activeView === 'skill' ? 'Skills' : 'Favorites';

  const preserveWindowScroll = (callback: () => void) => {
    if (typeof window !== 'undefined') {
      pendingScrollRestoreRef.current = {
        x: window.scrollX,
        y: window.scrollY,
      };
    }

    callback();
  };

  const defaultFolderId = selectedFolder?.id ?? folderOptions[0]?.id ?? '';
  const defaultSkillFolderId = folderOptions.find((folder) => folder.path.toLowerCase().includes('skills'))?.id ?? defaultFolderId;

  const openComposer = (type: Asset['type']) => {
    preserveWindowScroll(() => {
      setComposerDraft(createEmptyDraft(type === 'skill' ? defaultSkillFolderId : defaultFolderId, type));
    });
  };

  const openWizard = () => {
    preserveWindowScroll(() => {
      setWizardValue(createDefaultWizardForm(defaultSkillFolderId));
    });
  };

  const handleSaveDraft = (draft: AssetDraft) => {
    preserveWindowScroll(() => {
      const result = upsertAssetFromDraft(state.assets, draft);
      setState((current) => ({ ...current, assets: result.assets }));
      setSelectedAssetId(result.assetId);
      setComposerDraft(null);
      setToast(draft.id ? 'Asset updated.' : 'Asset created.');
    });
  };

  const handleSaveSkill = (form: SkillWizardForm) => {
    preserveWindowScroll(() => {
      const result = createSkillFromWizard(state.assets, form);
      setState((current) => ({ ...current, assets: result.assets }));
      setSelectedAssetId(result.assetId);
      setWizardValue(null);
      setActiveView('skill');
      setToast('Skill created from wizard.');
    });
  };

  const toggleFavorite = (assetId: string) => {
    preserveWindowScroll(() => {
      setState((current) => ({
        ...current,
        assets: current.assets.map((asset) =>
          asset.id === assetId
            ? {
                ...asset,
                favorite: !asset.favorite,
                updatedAt: new Date().toISOString(),
              }
            : asset,
        ),
      }));
    });
  };

  const handleDelete = (assetId: string) => {
    const asset = state.assets.find((item) => item.id === assetId);

    if (!asset || !window.confirm(`Delete "${asset.title}"?`)) {
      return;
    }

    preserveWindowScroll(() => {
      setState((current) => ({
        ...current,
        assets: current.assets.filter((item) => item.id !== assetId),
      }));
      setToast('Asset deleted.');
    });
  };

  const handleCopy = async (asset: SearchResult) => {
    try {
      await navigator.clipboard.writeText(asset.content);
      setToast('Copied to clipboard.');
    } catch {
      setToast('Clipboard copy failed in this browser.');
    }
  };

  const handleMoveAsset = (assetId: string, folderId: string) => {
    preserveWindowScroll(() => {
      setState((current) => ({
        ...current,
        assets: current.assets.map((asset) =>
          asset.id === assetId
            ? {
                ...asset,
                folderId,
                updatedAt: new Date().toISOString(),
              }
            : asset,
        ),
      }));
      setToast('Asset moved.');
    });
  };

  const handleCreateFolder = () => {
    const name = newFolderName.trim();

    if (!name) {
      return;
    }

    const parentId = activeFolderId === ALL_FOLDERS ? null : activeFolderId;
    const result = createFolder(state.folders, name, parentId, COLORS[state.folders.length % COLORS.length]);

    preserveWindowScroll(() => {
      setState((current) => ({ ...current, folders: result.folders }));
      setActiveFolderId(result.folderId);
      setNewFolderName('');
      setToast(parentId ? 'Nested folder created.' : 'Folder created.');
    });
  };

  const handleExport = () => {
    const payload = exportLibrary(state);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prompt-buddy-library-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    setToast('Library exported as JSON.');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const raw = await file.text();
    const nextState = importLibrary(raw);

    if (!nextState) {
      setToast('That file is not a valid Prompt Buddy library export.');
      event.target.value = '';
      return;
    }

    preserveWindowScroll(() => {
      setState(nextState);
      setQuery('');
      setActiveFolderId(ALL_FOLDERS);
      setSelectedAssetId(nextState.assets[0]?.id ?? null);
      setToast('Library imported.');
    });
    event.target.value = '';
  };

  const handleDropOnFolder = (folderId: string) => {
    if (!dragState) {
      return;
    }

    if (dragState.type === 'asset') {
      handleMoveAsset(dragState.id, folderId);
    } else {
      preserveWindowScroll(() => {
        setState((current) => ({
          ...current,
          folders: moveFolder(current.folders, dragState.id, folderId),
        }));
        setToast('Folder nested.');
      });
    }

    setDragState(null);
  };

  const handleDropToRoot = () => {
    if (dragState?.type !== 'folder') {
      return;
    }

    preserveWindowScroll(() => {
      setState((current) => ({
        ...current,
        folders: moveFolder(current.folders, dragState.id, null),
      }));
      setDragState(null);
      setToast('Folder moved to top level.');
    });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar-panel">
        <div className="sidebar-brand">
          <div className="brand-badge" aria-hidden="true">
            <span className="brand-badge-orb" />
            <span className="brand-badge-text">PB</span>
          </div>
          <h1>Prompt Buddy</h1>
        </div>

        <div className="sidebar-section">
          <p className="section-label">Browse</p>
          <button className={`nav-item ${activeView === 'all' ? 'active' : ''}`} type="button" onClick={() => preserveWindowScroll(() => setActiveView('all'))}>
            <LayoutGrid size={16} />
            <span>All assets</span>
          </button>
          <button className={`nav-item ${activeView === 'prompt' ? 'active' : ''}`} type="button" onClick={() => preserveWindowScroll(() => setActiveView('prompt'))}>
            <FileText size={16} />
            <span>Prompts</span>
          </button>
          <button className={`nav-item ${activeView === 'skill' ? 'active' : ''}`} type="button" onClick={() => preserveWindowScroll(() => setActiveView('skill'))}>
            <BrainCircuit size={16} />
            <span>Skills</span>
          </button>
          <button className={`nav-item ${activeView === 'favorites' ? 'active' : ''}`} type="button" onClick={() => preserveWindowScroll(() => setActiveView('favorites'))}>
            <Star size={16} />
            <span>Favorites</span>
          </button>
        </div>

        <div className="sidebar-section grow">
          <div className="section-heading">
            <div>
              <p className="section-label">Folders</p>
            </div>
          </div>

          <FolderTree
            folders={folderOptions}
            activeFolderId={activeFolderId}
            allFoldersActive={activeFolderId === ALL_FOLDERS}
            totalAssetCount={state.assets.length}
            folderCounts={folderCounts}
            dragState={dragState}
            onSelectAllFolders={() => preserveWindowScroll(() => setActiveFolderId(ALL_FOLDERS))}
            onSelectFolder={(folderId) => preserveWindowScroll(() => setActiveFolderId(folderId))}
            onFolderDragStart={(folderId) => setDragState({ type: 'folder', id: folderId })}
            onDragEnd={() => setDragState(null)}
            onDropOnFolder={handleDropOnFolder}
            onDropToRoot={handleDropToRoot}
          />

          <div className="folder-create-row">
            <input
              type="text"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              placeholder={selectedFolder ? `Create inside ${selectedFolder.name}` : 'Create top-level folder'}
            />
            <button className="icon-button solid" type="button" onClick={handleCreateFolder} aria-label="Create folder">
              <Plus size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="workspace-panel">
        <section className="top-toolbar">
          <label className="search-bar">
            <Search size={18} />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search prompts, skills, folders, or content"
            />
            <span className="search-shortcut">
              <Command size={14} />
              Ctrl/Cmd + K
            </span>
          </label>
          <div className="header-actions">
            <button className="ghost-button" type="button" onClick={() => importInputRef.current?.click()}>
              Import JSON
            </button>
            <button className="ghost-button" type="button" onClick={handleExport}>
              Export JSON
            </button>
            <button className="ghost-button" type="button" onClick={openWizard}>
              <Sparkles size={16} />
              New skill
            </button>
            <button className="primary-button" type="button" onClick={() => openComposer(activeView === 'skill' ? 'skill' : 'prompt')}>
              <Plus size={16} />
              New asset
            </button>
          </div>
        </section>

        <section className="content-grid">
          <div className="asset-list-panel">
            <div className="panel-header">
              <div>
                <p className="section-label">Results</p>
                <h3>{selectedFolder?.path ?? activeViewLabel}</h3>
              </div>
              <span className="list-count">{visibleAssets.length} items</span>
            </div>

            <div className="asset-list">
              {visibleAssets.map((asset) => (
                <button
                  key={asset.id}
                  className={`asset-card ${asset.id === selectedAssetId ? 'selected' : ''} ${dragState?.id === asset.id ? 'dragging' : ''}`}
                  type="button"
                  draggable
                  onClick={() => preserveWindowScroll(() => setSelectedAssetId(asset.id))}
                  onDragStart={() => setDragState({ type: 'asset', id: asset.id })}
                  onDragEnd={() => setDragState(null)}
                >
                  <div className="asset-card-meta">
                    <span className={`pill ${asset.type}`}>{asset.type}</span>
                    <span className="asset-card-status">
                      {asset.favorite ? <Star size={15} className="favorite-active" /> : null}
                      <span>{formatRelativeDate(asset.updatedAt)}</span>
                    </span>
                  </div>
                  <h4>{highlightText(asset.title, query)}</h4>
                  <p>{highlightText(asset.excerpt, query)}</p>
                  <span className="asset-card-path">{folderPathMap[asset.folderId] ?? 'Unfiled'}</span>
                </button>
              ))}

              {!visibleAssets.length ? (
                <div className="empty-state">
                  <Sparkles size={18} />
                  <h4>No assets found.</h4>
                  <p>Try a broader search, switch folders, or import a saved library JSON file.</p>
                </div>
              ) : null}
            </div>
          </div>

          <aside className="detail-panel">
            {selectedAsset ? (
              <>
                <div className="panel-header detail-header">
                  <div>
                    <div className="detail-title-row">
                      <span className={`pill ${selectedAsset.type}`}>{selectedAsset.type}</span>
                      <button className="icon-button" type="button" onClick={() => toggleFavorite(selectedAsset.id)} aria-label="Toggle favorite">
                        <Star size={16} className={selectedAsset.favorite ? 'favorite-active' : ''} />
                      </button>
                    </div>
                    <h3>{selectedAsset.title}</h3>
                    <p>{selectedAsset.summary}</p>
                  </div>
                </div>

                <div className="detail-actions">
                  <button className="primary-button" type="button" onClick={() => handleCopy(selectedAsset)}>
                    <Copy size={16} />
                    Copy
                  </button>
                  <button className="ghost-button" type="button" onClick={() => preserveWindowScroll(() => setComposerDraft(createDraftFromAsset(selectedAsset)))}>
                    <PencilLine size={16} />
                    Edit
                  </button>
                  <button className="ghost-button danger" type="button" onClick={() => handleDelete(selectedAsset.id)}>
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>

                <div className="detail-info-list">
                  <label className="field detail-folder-field">
                    <span>Folder</span>
                    <select value={selectedAsset.folderId} onChange={(event) => handleMoveAsset(selectedAsset.id, event.target.value)}>
                      {folderOptions.map((folder) => (
                        <option key={folder.id} value={folder.id}>
                          {folder.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="detail-info-item">
                    <span>Path</span>
                    <strong>{folderPathMap[selectedAsset.folderId] ?? 'Unfiled'}</strong>
                  </div>
                  <div className="detail-info-item">
                    <span>Updated</span>
                    <strong>{formatRelativeDate(selectedAsset.updatedAt)}</strong>
                  </div>
                  <div className="detail-info-item">
                    <span>Origin</span>
                    <strong>{selectedAsset.source}</strong>
                  </div>
                </div>

                <div className="preview-pane detail-preview">
                  <strong className="detail-section-label">Content</strong>
                  <pre>{selectedAsset.content}</pre>
                </div>
              </>
            ) : (
              <div className="empty-state tall">
                <Search size={18} />
                <h4>Select an asset to preview it.</h4>
                <p>Open an item to copy, edit, move, or delete it.</p>
              </div>
            )}
          </aside>
        </section>
      </main>

      <input ref={importInputRef} type="file" accept="application/json,.json" className="hidden-file-input" onChange={handleImportFile} />

      {composerDraft ? <AssetComposer draft={composerDraft} folders={folderOptions} onClose={() => setComposerDraft(null)} onSave={handleSaveDraft} /> : null}

      {wizardValue ? <SkillWizard folders={folderOptions} initialValue={wizardValue} onClose={() => setWizardValue(null)} onSave={handleSaveSkill} /> : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
};

export default App;
