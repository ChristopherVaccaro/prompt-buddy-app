import { Folder, FolderOpen, GripVertical } from 'lucide-react';
import type { DragState, FolderOption } from '../types';

interface FolderTreeProps {
  folders: FolderOption[];
  activeFolderId: string;
  allFoldersActive: boolean;
  totalAssetCount: number;
  folderCounts: Record<string, number>;
  dragState: DragState | null;
  onSelectAllFolders: () => void;
  onSelectFolder: (folderId: string) => void;
  onFolderDragStart: (folderId: string) => void;
  onDragEnd: () => void;
  onDropOnFolder: (folderId: string) => void;
  onDropToRoot: () => void;
}

export const FolderTree = ({
  folders,
  activeFolderId,
  allFoldersActive,
  totalAssetCount,
  folderCounts,
  dragState,
  onSelectAllFolders,
  onSelectFolder,
  onFolderDragStart,
  onDragEnd,
  onDropOnFolder,
  onDropToRoot,
}: FolderTreeProps) => {
  const isDraggingFolder = dragState?.type === 'folder';

  return (
    <>
      <button className={`nav-item ${allFoldersActive ? 'active' : ''}`} type="button" onClick={onSelectAllFolders}>
        <Folder size={16} />
        <span>All folders</span>
        <strong>{totalAssetCount}</strong>
      </button>

      <button
        className={`drop-root-zone ${isDraggingFolder ? 'ready' : ''}`}
        type="button"
        onDragOver={(event) => {
          if (!isDraggingFolder) {
            return;
          }

          event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          onDropToRoot();
        }}
      >
        <Folder size={15} />
        <span>Drop a folder here to move it to the top level</span>
      </button>

      <div className="folder-list">
        {folders.map((folder) => (
          <button
            key={folder.id}
            className={`nav-item folder-tree-item ${activeFolderId === folder.id ? 'active' : ''} ${dragState?.id === folder.id ? 'dragging' : ''}`}
            type="button"
            draggable
            onClick={() => onSelectFolder(folder.id)}
            onDragStart={() => onFolderDragStart(folder.id)}
            onDragEnd={onDragEnd}
            onDragOver={(event) => {
              if (!dragState) {
                return;
              }

              event.preventDefault();
            }}
            onDrop={(event) => {
              event.preventDefault();
              onDropOnFolder(folder.id);
            }}
            title={folder.path}
            style={{ paddingLeft: `${0.9 + folder.depth * 1.05}rem` }}
          >
            <GripVertical size={14} className="drag-handle" />
            {activeFolderId === folder.id ? <FolderOpen size={16} /> : <Folder size={16} />}
            <span className="folder-tree-label">
              <span className="folder-dot" style={{ background: folder.color }} />
              <span>{folder.name}</span>
            </span>
            <strong>{folderCounts[folder.id] ?? 0}</strong>
          </button>
        ))}
      </div>
    </>
  );
};
