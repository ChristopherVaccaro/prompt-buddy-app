import { Download, Filter, SlidersHorizontal, Upload, X } from 'lucide-react';
import type { SourceFilter, TagCount } from '../types';

interface FilterPanelProps {
  sourceFilter: SourceFilter;
  selectedTags: string[];
  tagCounts: TagCount[];
  onSourceChange: (value: SourceFilter) => void;
  onToggleTag: (tag: string) => void;
  onClear: () => void;
  onImport: () => void;
  onExport: () => void;
}

export const FilterPanel = ({
  sourceFilter,
  selectedTags,
  tagCounts,
  onSourceChange,
  onToggleTag,
  onClear,
  onImport,
  onExport,
}: FilterPanelProps) => {
  return (
    <section className="filter-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Filters</p>
          <h3>Search facets and library file actions</h3>
        </div>
        <div className="filter-actions">
          <button className="ghost-button compact" type="button" onClick={onImport}>
            <Upload size={16} />
            Import JSON
          </button>
          <button className="ghost-button compact" type="button" onClick={onExport}>
            <Download size={16} />
            Export JSON
          </button>
          <button className="ghost-button compact" type="button" onClick={onClear}>
            <X size={16} />
            Clear filters
          </button>
        </div>
      </div>

      <div className="filter-grid">
        <div className="facet-card">
          <div className="facet-card-header">
            <SlidersHorizontal size={16} />
            <strong>Source</strong>
          </div>
          <div className="source-filter-row">
            {[
              { label: 'All', value: 'all' },
              { label: 'Sample', value: 'sample' },
              { label: 'User', value: 'user' },
            ].map((option) => (
              <button
                key={option.value}
                className={`chip-button ${sourceFilter === option.value ? 'active' : ''}`}
                type="button"
                onClick={() => onSourceChange(option.value as SourceFilter)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="facet-card facet-card-wide">
          <div className="facet-card-header">
            <Filter size={16} />
            <strong>Tags</strong>
          </div>
          <div className="tag-filter-row">
            {tagCounts.length ? (
              tagCounts.slice(0, 18).map((item) => (
                <button
                  key={item.tag}
                  className={`chip-button ${selectedTags.includes(item.tag) ? 'active' : ''}`}
                  type="button"
                  onClick={() => onToggleTag(item.tag)}
                >
                  <span>{item.tag}</span>
                  <strong>{item.count}</strong>
                </button>
              ))
            ) : (
              <div className="empty-inline-state">No tags available in this result set yet.</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
