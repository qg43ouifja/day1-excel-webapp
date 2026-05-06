import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList
} from 'recharts';
import styles from './Chart.module.css';

const COLORS = ['#e60000', '#25282b', '#7e7e7e', '#bebebe', '#3860be', '#ac1811'];

function shortNum(n) {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (Math.abs(n) >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)         return (n / 1_000).toFixed(0) + 'K';
  return n.toLocaleString('ko-KR');
}

const CustomTooltip = ({ active, payload, label, salesLabel }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      <p className={styles.tooltipValue}>
        <span className={styles.dot} style={{ background: '#e60000' }} />
        {salesLabel}: {payload[0].value.toLocaleString('ko-KR')}
      </p>
    </div>
  );
};

export default function RegionalSalesChart({ data }) {
  const { aggregations, columns } = data;
  const byRegion = aggregations.byRegion;
  const salesLabel = columns.sales || '매출';
  const regionLabel = columns.region || '지역';

  const chartData = Object.entries(byRegion)
    .map(([name, v]) => ({ name, value: v.sales }))
    .sort((a, b) => b.value - a.value);

  if (!chartData.length) {
    return (
      <div className={styles.card}>
        <p className={styles.title}>지역별 {salesLabel}</p>
        <div className={styles.empty}>
          <p>"{regionLabel}" 컬럼 데이터를 찾을 수 없습니다</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <p className={styles.title}>지역별 {salesLabel}</p>
        <span className={styles.badge}>{chartData.length}개 지역</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
          <CartesianGrid vertical={false} stroke="#f2f2f2" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: '#7e7e7e', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tickFormatter={shortNum}
            tick={{ fontSize: 11, fill: '#7e7e7e', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip salesLabel={salesLabel} />} cursor={{ fill: 'rgba(230,0,0,0.05)' }} />
          <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={60}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={i === 0 ? '#e60000' : COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
