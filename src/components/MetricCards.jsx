import styles from './MetricCards.module.css';

function formatNumber(n) {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (Math.abs(n) >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 10_000)        return (n / 1_000).toFixed(1) + 'K';
  return n.toLocaleString('ko-KR');
}

function MetricCard({ label, value, sub, accent }) {
  return (
    <div className={`${styles.card} ${accent ? styles.accent : ''}`}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {sub && <p className={styles.sub}>{sub}</p>}
    </div>
  );
}

export default function MetricCards({ data }) {
  const { aggregations, columns, sheetName } = data;
  const { totalSales, totalProfit, rowCount, byRegion, byCorporation } = aggregations;

  const margin = totalSales !== 0 ? ((totalProfit / totalSales) * 100).toFixed(1) : null;
  const regionCount = Object.keys(byRegion).length;
  const corpCount   = Object.keys(byCorporation).length;

  const cards = [
    {
      label: columns.sales ? `총 ${columns.sales}` : '총 매출',
      value: totalSales ? formatNumber(totalSales) : '—',
      sub: totalSales ? `${totalSales.toLocaleString('ko-KR')} 원` : '매출 컬럼 미감지',
      accent: true,
    },
    {
      label: columns.profit ? `총 ${columns.profit}` : '총 영업이익',
      value: totalProfit ? formatNumber(totalProfit) : '—',
      sub: margin ? `마진율 ${margin}%` : '이익 컬럼 미감지',
    },
    {
      label: '데이터 행 수',
      value: rowCount.toLocaleString('ko-KR'),
      sub: `시트: ${sheetName}`,
    },
    {
      label: '지역 수',
      value: regionCount || '—',
      sub: columns.region ? `기준: ${columns.region}` : '지역 컬럼 미감지',
    },
    {
      label: '법인 수',
      value: corpCount || '—',
      sub: columns.corporation ? `기준: ${columns.corporation}` : '법인 컬럼 미감지',
    },
  ];

  return (
    <div className={styles.grid}>
      {cards.map((c, i) => (
        <MetricCard key={i} {...c} />
      ))}
    </div>
  );
}
