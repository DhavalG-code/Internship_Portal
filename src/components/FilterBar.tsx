'use client';

import React from 'react';
import { Sector, SourcePlatform, FilterState, SECTOR_LABELS, SECTOR_COLORS, SOURCE_LABELS, SOURCE_COLORS } from '@/types';
import { Input } from '@/components/ui';

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const SECTORS: Sector[] = [
  'ai_ml', 'quant_finance', 'product', 'consulting',
  'founders_office', 'frontend', 'backend', 'fullstack',
  'devops', 'data_engineering', 'cybersecurity',
];

const SOURCES: SourcePlatform[] = ['greenhouse', 'lever', 'hackernews', 'linkedin', 'wellfound'];

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  const toggleSector = (sector: Sector) => {
    const next = filters.sectors.includes(sector)
      ? filters.sectors.filter((s) => s !== sector)
      : [...filters.sectors, sector];
    onChange({ ...filters, sectors: next });
  };

  const toggleSource = (source: SourcePlatform) => {
    const next = filters.sources.includes(source)
      ? filters.sources.filter((s) => s !== source)
      : [...filters.sources, source];
    onChange({ ...filters, sources: next });
  };

  const totalActive = filters.sectors.length + filters.sources.length + (filters.search ? 1 : 0);

  const clearAll = () => {
    onChange({ sectors: [], sources: [], search: '' });
  };

  const chipBase: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '5px 12px',
    borderRadius: 'var(--radius-full)',
    fontSize: 'var(--text-xs)',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all var(--duration-fast) var(--ease-out)',
    whiteSpace: 'nowrap',
    border: '1px solid transparent',
    userSelect: 'none' as const,
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)',
    }}>
      {/* Search */}
      <Input
        icon={<SearchIcon />}
        placeholder="Search roles, companies, skills..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
        id="search-input"
        style={{
          height: 40,
          fontSize: 'var(--text-sm)',
        }}
      />

      {/* Sector filters */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-2)',
        }}>
          <span style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            color: 'var(--text-tertiary)',
            textTransform: 'uppercase' as const,
            letterSpacing: '0.08em',
          }}>
            Sectors
          </span>
          {totalActive > 0 && (
            <button
              onClick={clearAll}
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--accent-primary)',
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                fontWeight: 500,
              }}
            >
              Clear all ({totalActive})
            </button>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {SECTORS.map((sector) => {
            const active = filters.sectors.includes(sector);
            const color = SECTOR_COLORS[sector];
            return (
              <button
                key={sector}
                id={`filter-sector-${sector}`}
                onClick={() => toggleSector(sector)}
                style={{
                  ...chipBase,
                  background: active ? `${color}20` : 'var(--bg-elevated)',
                  color: active ? color : 'var(--text-secondary)',
                  borderColor: active ? `${color}40` : 'var(--border-subtle)',
                }}
              >
                <span style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: color,
                  opacity: active ? 1 : 0.4,
                  transition: 'opacity var(--duration-fast)',
                }} />
                {SECTOR_LABELS[sector]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Source filters */}
      <div>
        <span style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 600,
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase' as const,
          letterSpacing: '0.08em',
          display: 'block',
          marginBottom: 'var(--space-2)',
        }}>
          Sources
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {SOURCES.map((source) => {
            const active = filters.sources.includes(source);
            const color = SOURCE_COLORS[source];
            return (
              <button
                key={source}
                id={`filter-source-${source}`}
                onClick={() => toggleSource(source)}
                style={{
                  ...chipBase,
                  background: active ? `${color}20` : 'var(--bg-elevated)',
                  color: active ? color : 'var(--text-secondary)',
                  borderColor: active ? `${color}40` : 'var(--border-subtle)',
                }}
              >
                <span style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: color,
                  opacity: active ? 1 : 0.4,
                  transition: 'opacity var(--duration-fast)',
                }} />
                {SOURCE_LABELS[source]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
