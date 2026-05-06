import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import styles from './Chart.module.css';

function shortNum(n) {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (Math.abs(n) >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)         return (n / 1_000).toFixed(0) + 'K';
  return n.toLocaleString('ko-KR');
}

const CustomTooltip = ({ active, payload, label, profitLabel }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      <p className={styles.tooltipValue}>
        <span className={styles.dot} style={{ background: val >= 0 ? '#e60000' : '#ac1811' }} />
        {profitLabel}: {val.toLocaleString('ko-KR')}
      </p>
    </div>
  );
};

export default function OperatingProfitChart({ data }) {
  const { aggregations, columns } = data;
  const byCorporation = aggregations.byCorporation;
  const profitLabel = columns.profit || '영업이익';
  const corpLabel   = columns.corporation || '법인';

  const chartData = Object.entries(byCorporation)
    .map(([name, v]) => ({ name, value: v.profit }))
    .sort((a, b) => b.value - a.value);

  if (!chartData.length) {
    return (
      <div className={styles.card}>
        <p className={styles.title}>법인별 {profitLabel}</p>
        <div className={styles.empty}>
          <p>"{corpLabel}" 컬럼 데이터를 찾을 수 없습니다</p>
        </div>
      </div>
    );
  }

  const hasNegative = chartData.some(d => d.value < 0);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <p className={styles.title}>법인별 {profitLabel}</p>
        <span className={styles.badge}>{chartData.length}개 법인</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 10 }}>
          <CartesianGrid horizontal={false} stroke="#f2f2f2" />
          <XAxis
            type="number"
            tickFormatter={shortNum}
            tick={{ fontSize: 11, fill: '#7e7e7e', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={90}
            tick={{ fontSize: 12, fill: '#25282b', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip profitLabel={profitLabel} />} cursor={{ fill: 'rgba(230,0,0,0.05)' }} />
          {hasNegative && <ReferenceLine x={0} stroke="#bebebe" strokeWidth={1} />}
          <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={28}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.value >= 0 ? (i === 0 ? '#e60000' : '#25282b') : '#ac1811'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
