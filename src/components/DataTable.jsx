import { useState, useMemo } from 'react';
import styles from './DataTable.module.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function SortIcon({ dir }) {
  if (!dir) return <span className={styles.sortNeutral}>↕</span>;
  return <span className={styles.sortActive}>{dir === 'asc' ? '↑' : '↓'}</span>;
}

export default function DataTable({ data, searchQuery, activeFilters }) {
  const { headers, rows, columnRoles } = data;
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sort, setSort]         = useState({ col: null, dir: null });

  const filtered = useMemo(() => {
    let result = rows;

    // Text search
    if (searchQuery?.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(row =>
        headers.some(h => String(row[h] ?? '').toLowerCase().includes(q))
      );
    }

    // Column filters
    if (activeFilters) {
      Object.entries(activeFilters).forEach(([col, val]) => {
        if (val && val !== '__all__') {
          result = result.filter(row => String(row[col]) === val);
        }
      });
    }

    return result;
  }, [rows, headers, searchQuery, activeFilters]);

  const sorted = useMemo(() => {
    if (!sort.col) return filtered;
    return [...filtered].sort((a, b) => {
      const va = a[sort.col], vb = b[sort.col];
      if (typeof va === 'number' && typeof vb === 'number') {
        return sort.dir === 'asc' ? va - vb : vb - va;
      }
      return sort.dir === 'asc'
        ? String(va).localeCompare(String(vb), 'ko')
        : String(vb).localeCompare(String(va), 'ko');
    });
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage   = Math.min(page, totalPages);
  const pageRows   = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (col) => {
    setSort(prev => {
      if (prev.col !== col) return { col, dir: 'asc' };
      if (prev.dir === 'asc') return { col, dir: 'desc' };
      return { col: null, dir: null };
    });
    setPage(1);
  };

  const handlePageSize = (e) => {
    setPageSize(Number(e.target.value));
    setPage(1);
  };

  const isNumeric = (col) => columnRoles[col] === 'numeric' ||
    ['sales', 'profit'].includes(columnRoles[col]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableHeader}>
        <div className={styles.tableInfo}>
          <span className={styles.tableTitle}>원본 데이터</span>
          <span className={styles.tableCount}>
            {filtered.length.toLocaleString('ko-KR')} / {rows.length.toLocaleString('ko-KR')} 행
          </span>
        </div>
        <div className={styles.pageSizeWrap}>
          <label className={styles.pageSizeLabel}>행 수</label>
          <select className={styles.pageSizeSelect} value={pageSize} onChange={handlePageSize}>
            {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {headers.map(h => (
                <th
                  key={h}
                  className={`${styles.th} ${isNumeric(h) ? styles.thNum : ''}`}
                  onClick={() => handleSort(h)}
                >
                  <span className={styles.thContent}>
                    {h}
                    <SortIcon dir={sort.col === h ? sort.dir : null} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className={styles.emptyCell}>
                  검색 결과가 없습니다
                </td>
              </tr>
            ) : (
              pageRows.map((row, i) => (
                <tr key={i} className={styles.tr}>
                  {headers.map(h => (
                    <td
                      key={h}
                      className={`${styles.td} ${isNumeric(h) ? styles.tdNum : ''}`}
                    >
                      {isNumeric(h) && typeof row[h] === 'number'
                        ? row[h].toLocaleString('ko-KR')
                        : String(row[h] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            onClick={() => setPage(1)}
            disabled={safePage === 1}
          >«</button>
          <button
            className={styles.pageBtn}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={safePage === 1}
          >‹</button>

          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            let p;
            if (totalPages <= 7) {
              p = i + 1;
            } else if (safePage <= 4) {
              p = i + 1;
            } else if (safePage >= totalPages - 3) {
              p = totalPages - 6 + i;
            } else {
              p = safePage - 3 + i;
            }
            return (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === safePage ? styles.pageBtnActive : ''}`}
                onClick={() => setPage(p)}
              >{p}</button>
            );
          })}

          <button
            className={styles.pageBtn}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
          >›</button>
          <button
            className={styles.pageBtn}
            onClick={() => setPage(totalPages)}
            disabled={safePage === totalPages}
          >»</button>

          <span className={styles.pageInfo}>
            {safePage} / {totalPages} 페이지
          </span>
        </div>
      )}
    </div>
  );
}
