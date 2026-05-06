import { useCallback, useState } from 'react';
import styles from './FileUpload.module.css';

export default function FileUpload({ onUpload, loading }) {
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.match(/\.xlsx?$/i)) {
      alert('.xlsx 또는 .xls 파일만 업로드할 수 있습니다.');
      return;
    }
    onUpload(file);
  }, [onUpload]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const onInputChange = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = '';
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>EXCEL DASHBOARD</p>
        <h1 className={styles.headline}>DATA.<br />VISUALIZED.</h1>
        <p className={styles.sub}>
          엑셀 파일을 업로드하면 표·차트·지표가 즉시 생성됩니다
        </p>
      </div>

      <div
        className={`${styles.dropzone} ${dragging ? styles.dragging : ''} ${loading ? styles.loading : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        {loading ? (
          <div className={styles.spinner}>
            <div className={styles.spinnerRing} />
            <p className={styles.loadingText}>파일 분석 중...</p>
          </div>
        ) : (
          <>
            <div className={styles.uploadIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className={styles.dropText}>파일을 여기로 드래그하거나</p>
            <label className={styles.browseBtn}>
              파일 선택
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={onInputChange}
                style={{ display: 'none' }}
              />
            </label>
            <p className={styles.hint}>.xlsx / .xls 파일 지원</p>
          </>
        )}
      </div>
    </div>
  );
}
