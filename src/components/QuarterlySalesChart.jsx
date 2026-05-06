import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, AreaChart
} from 'recharts';
import styles from './Chart.module.css';

function shortNum(n) {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (Math.abs(n) >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)         return (n / 1_000).toFixed(0) + 'K';
  return n.toLocaleString('ko-KR');
}

const CustomTooltip = ({ active, payload, label, salesLabel, profitLabel }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className={styles.tooltipValue}>
          <span className={styles.dot} style={{ background: p.color }} />
          {p.name}: {p.value.toLocaleString('ko-KR')}
        </p>
      ))}
    </div>
  );
};

export default function QuarterlySalesChart({ data }) {
  const { aggregations, columns } = data;
  const byQuarter = aggregations.byQuarter;
  const salesLabel  = columns.sales  || '매출';
  const profitLabel = columns.profit || '영업이익';
  const quarterLabel = columns.quarter || '분기';

  const chartData = Object.entries(byQuarter)
    .map(([name, v]) => ({ name, [salesLabel]: v.sales, [profitLabel]: v.profit }));

  if (!chartData.length) {
    return (
      <div className={styles.card}>
        <p className={styles.title}>분기별 매출 추이</p>
        <div className={styles.empty}>
          <p>"{quarterLabel}" 컬럼 데이터를 찾을 수 없습니다</p>
        </div>
      </div>
    );
  }

  const hasProfit = chartData.some(d => d[profitLabel] !== 0);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <p className={styles.title}>분기별 매출 추이</p>
        <div className={styles.legend}>
          <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#e60000' }} />{salesLabel}</span>
          {hasProfit && <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#25282b' }} />{profitLabel}</span>}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 40 }}>
          <defs>
            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#e60000" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#e60000" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#25282b" stopOpacity={0.10} />
              <stop offset="95%" stopColor="#25282b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#f2f2f2" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: '#7e7e7e', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
            angle={-25}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tickFormatter={shortNum}
            tick={{ fontSize: 11, fill: '#7e7e7e', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip salesLabel={salesLabel} profitLabel={profitLabel} />} />
          <Area type="monotone" dataKey={salesLabel}  stroke="#e60000" strokeWidth={2.5} fill="url(#salesGrad)"  dot={{ r: 4, fill: '#e60000', strokeWidth: 0 }} activeDot={{ r: 6 }} />
          {hasProfit && (
            <Area type="monotone" dataKey={profitLabel} stroke="#25282b" strokeWidth={2} fill="url(#profitGrad)" dot={{ r: 3, fill: '#25282b', strokeWidth: 0 }} activeDot={{ r: 5 }} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
