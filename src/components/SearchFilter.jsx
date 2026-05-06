import { useMemo } from 'react';
import styles from './SearchFilter.module.css';

export default function SearchFilter({ data, searchQuery, onSearchChange, activeFilters, onFilterChange }) {
  const { headers, rows, columnRoles } = data;

  // Only show dropdowns for text/category columns (not numeric)
  const filterCols = useMemo(() =>
    headers.filter(h => {
      const role = columnRoles[h];
      return ['text', 'region', 'corporation', 'quarter'].includes(role);
    }),
    [headers, columnRoles]
  );

  const options = useMemo(() => {
    const result = {};
    filterCols.forEach(col => {
      const vals = [...new Set(rows.map(r => String(r[col])).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'ko', { numeric: true })
      );
      result[col] = vals;
    });
    return result;
  }, [filterCols, rows]);

  const hasActiveFilters = searchQuery?.trim() ||
    Object.values(activeFilters || {}).some(v => v && v !== '__all__');

  const clearAll = () => {
    onSearchChange('');
    filterCols.forEach(col => onFilterChange(col, '__all__'));
  };

  return (
    <div className={styles.bar}>
      <div className={styles.searchWrap}>
        <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="전체 데이터 검색..."
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button className={styles.clearBtn} onClick={() => onSearchChange('')}>×</button>
        )}
      </div>

      <div className={styles.filters}>
        {filterCols.slice(0, 4).map(col => (
          <div key={col} className={styles.filterWrap}>
            <label className={styles.filterLabel}>{col}</label>
            <select
              className={`${styles.filterSelect} ${activeFilters?.[col] && activeFilters[col] !== '__all__' ? styles.active : ''}`}
              value={activeFilters?.[col] || '__all__'}
              onChange={e => onFilterChange(col, e.target.value)}
            >
              <option value="__all__">전체</option>
              {options[col]?.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        ))}
      </div>

      {hasActiveFilters && (
        <button className={styles.resetBtn} onClick={clearAll}>
          필터 초기화
        </button>
      )}
    </div>
  );
}
