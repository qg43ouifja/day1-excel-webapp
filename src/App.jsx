import { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import MetricCards from './components/MetricCards';
import DataTable from './components/DataTable';
import RegionalSalesChart from './components/RegionalSalesChart';
import QuarterlySalesChart from './components/QuarterlySalesChart';
import OperatingProfitChart from './components/OperatingProfitChart';
import SearchFilter from './components/SearchFilter';
import { parseExcelData } from './utils/excelParser';
import styles from './App.module.css';

export default function App() {
  const [data, setData]           = useState(null);
  const [fileName, setFileName]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [searchQuery, setSearch]  = useState('');
  const [activeFilters, setFilters] = useState({});

  const handleUpload = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    setSearch('');
    setFilters({});
    try {
      const parsed = await parseExcelData(file);
      setData(parsed);
      setFileName(file.name);
    } catch (err) {
      setError(err.message || '파일 처리 중 오류가 발생했습니다.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFilterChange = useCallback((col, val) => {
    setFilters(prev => ({ ...prev, [col]: val }));
  }, []);

  const handleReset = () => {
    setData(null);
    setFileName('');
    setError(null);
    setSearch('');
    setFilters({});
  };

  // Show upload page
  if (!data && !loading) {
    return (
      <>
        {error && (
          <div className={styles.errorBanner}>
            <span>⚠ {error}</span>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}
        <FileUpload onUpload={handleUpload} loading={loading} />
      </>
    );
  }

  if (loading) {
    return <FileUpload onUpload={handleUpload} loading={true} />;
  }

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <div className={styles.logoMark}>◉</div>
            <span className={styles.logoText}>EXCEL DASHBOARD</span>
          </div>
          <div className={styles.headerRight}>
            <span className={styles.fileName}>{fileName}</span>
            <button className={styles.uploadNewBtn} onClick={handleReset}>
              새 파일 업로드
            </button>
          </div>
        </div>
      </header>

      {/* Red band */}
      <div className={styles.redBand} />

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.container}>

          {/* Column detection badge row */}
          <div className={styles.detectionRow}>
            <span className={styles.detectionLabel}>감지된 컬럼</span>
            {Object.entries(data.columns).map(([role, col]) =>
              col ? (
                <span key={role} className={styles.colBadge}>
                  <span className={styles.colRole}>{ROLE_LABELS[role]}</span>
                  {col}
                </span>
              ) : null
            )}
          </div>

          {/* Metric cards */}
          <MetricCards data={data} />

          {/* Charts grid */}
          <div className={styles.chartsGrid}>
            <RegionalSalesChart data={data} />
            <QuarterlySalesChart data={data} />
            <OperatingProfitChart data={data} />
          </div>

          {/* Table section */}
          <section className={styles.tableSection}>
            <SearchFilter
              data={data}
              searchQuery={searchQuery}
              onSearchChange={setSearch}
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
            />
            <DataTable
              data={data}
              searchQuery={searchQuery}
              activeFilters={activeFilters}
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>◉</div>
          <p className={styles.footerText}>Excel Dashboard — 브라우저에서 직접 처리, 서버 전송 없음</p>
        </div>
      </footer>
    </div>
  );
}

const ROLE_LABELS = {
  region:      '지역 · ',
  corporation: '법인 · ',
  quarter:     '분기 · ',
  sales:       '매출 · ',
  profit:      '이익 · ',
};
