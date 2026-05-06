import * as XLSX from 'xlsx';

const COLUMN_PATTERNS = {
  region:      ['지역', '지역명', '지역구분', '국가', '국가명', 'region', 'country', 'area'],
  corporation: ['법인', '법인명', '법인코드', '회사', '회사명', '사업부문', 'corporation', 'company', 'entity'],
  sales:       ['연매출', '연간매출', '총매출', '매출합계', '매출', '매출액', 'annual sales', 'total sales', 'revenue'],
  profit:      ['연영업이익', '연간영업이익', '총영업이익', '영업이익합계', '영업이익', '영업손익', 'annual profit', 'total profit', 'operating profit'],
};

// Q1~Q4 패턴 별도 처리
const Q_PATTERNS = {
  q1_sales:  [/^Q1매출$/i, /^1분기매출$/i, /^1Q매출$/i, /^q1_sales$/i],
  q2_sales:  [/^Q2매출$/i, /^2분기매출$/i, /^2Q매출$/i, /^q2_sales$/i],
  q3_sales:  [/^Q3매출$/i, /^3분기매출$/i, /^3Q매출$/i, /^q3_sales$/i],
  q4_sales:  [/^Q4매출$/i, /^4분기매출$/i, /^4Q매출$/i, /^q4_sales$/i],
  q1_profit: [/^Q1영업이익$/i, /^1분기영업이익$/i],
  q2_profit: [/^Q2영업이익$/i, /^2분기영업이익$/i],
  q3_profit: [/^Q3영업이익$/i, /^3분기영업이익$/i],
  q4_profit: [/^Q4영업이익$/i, /^4분기영업이익$/i],
};

function detectColumnRole(header) {
  const h = String(header).toLowerCase().trim();
  for (const [role, patterns] of Object.entries(COLUMN_PATTERNS)) {
    if (patterns.some(p => h === p.toLowerCase() || h.includes(p.toLowerCase()))) return role;
  }
  return null;
}

function detectQColumn(header) {
  const h = String(header).trim();
  for (const [key, regexes] of Object.entries(Q_PATTERNS)) {
    if (regexes.some(r => r.test(h))) return key;
  }
  return null;
}

// 실제 컬럼 헤더 행 찾기 (제목/병합 행 건너뜀)
function findHeaderRowIndex(rawData) {
  for (let i = 0; i < Math.min(rawData.length, 20); i++) {
    const row = rawData[i];
    const nonEmpty = row.filter(c => c !== null && c !== undefined && c !== '');
    // 5개 이상 셀이 있는 첫 번째 행을 헤더로 간주
    if (nonEmpty.length >= 5) return i;
  }
  return 0;
}

export async function parseExcelData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
        if (rawData.length < 2) { reject(new Error('데이터가 충분하지 않습니다.')); return; }

        const headerRowIndex = findHeaderRowIndex(rawData);
        const rawHeaders = rawData[headerRowIndex];

        const validColIndices = rawHeaders
          .map((h, i) => (h !== '' && h !== null ? i : null))
          .filter(i => i !== null);
        const cleanHeaders = validColIndices.map(i => String(rawHeaders[i]).trim());

        const dataRows = rawData.slice(headerRowIndex + 1)
          .filter(row => row.some(c => c !== ''))
          .map(row => {
            const obj = {};
            validColIndices.forEach((colIdx, j) => {
              const header = cleanHeaders[j];
              const value  = row[colIdx];
              if (value === null || value === undefined || value === '') {
                obj[header] = '';
              } else {
                const num = Number(value);
                obj[header] = isNaN(num) ? String(value).trim() : num;
              }
            });
            return obj;
          });

        // 컬럼 역할 감지
        const columnRoles = {};
        const qColMap = {};   // { q1_sales: '컬럼명', q2_sales: '컬럼명', ... }

        cleanHeaders.forEach(header => {
          const qRole = detectQColumn(header);
          if (qRole) {
            qColMap[qRole] = header;
            columnRoles[header] = qRole;
            return;
          }
          const role = detectColumnRole(header);
          if (role) {
            columnRoles[header] = role;
          } else {
            const values    = dataRows.map(r => r[header]).filter(v => v !== '');
            const numericPct = values.filter(v => typeof v === 'number').length / Math.max(values.length, 1);
            columnRoles[header] = numericPct > 0.7 ? 'numeric' : 'text';
          }
        });

        // 핵심 컬럼 결정
        const byRole = (role) => Object.keys(columnRoles).filter(k => columnRoles[k] === role);
        const textCols    = byRole('text');
        const numericCols = byRole('numeric');

        // 지역: '지역' 컬럼 우선, 그 다음 '국가'
        const regionCandidates = byRole('region');
        const regionCol = regionCandidates.find(c => /^지역/.test(c))
          || regionCandidates[0]
          || textCols.find(c => c.includes('지역') || c.includes('국가'))
          || textCols[0];

        // 법인: 코드보다 '명' 이름 컬럼 우선
        const corpCandidates = byRole('corporation');
        const corpCol = corpCandidates.find(c => c.includes('명') && !c.includes('코드'))
          || corpCandidates.find(c => !c.includes('코드'))
          || corpCandidates[0]
          || textCols.find(c => c.includes('법인') || c.includes('회사'))
          || textCols[1] || textCols[0];
        const salesCol   = byRole('sales')[0]       || numericCols[0];
        const profitCol  = byRole('profit')[0]      || numericCols[1] || numericCols[0];
        // 분기 컬럼: 명시적 분기 컬럼 or Q1~Q4 컬럼이 있으면 null (quarterly 집계는 별도)
        const quarterColCandidates = cleanHeaders.filter(h =>
          ['분기', 'quarter', 'period', '기간'].some(k => h.toLowerCase().includes(k))
        );
        const quarterCol = quarterColCandidates[0] || null;

        const columns = { region: regionCol, corporation: corpCol, quarter: quarterCol, sales: salesCol, profit: profitCol };

        // 집계
        const agg = {
          totalSales:    0,
          totalProfit:   0,
          rowCount:      dataRows.length,
          byRegion:      {},
          byQuarter:     {},
          byCorporation: {},
        };

        const num = (row, col) => (col && typeof row[col] === 'number' ? row[col] : 0);

        dataRows.forEach(row => {
          const s = num(row, salesCol);
          const p = num(row, profitCol);
          agg.totalSales  += s;
          agg.totalProfit += p;

          const accum = (bucket, key) => {
            if (!key || row[key] === '') return;
            const k = String(row[key]);
            if (!bucket[k]) bucket[k] = { sales: 0, profit: 0 };
            bucket[k].sales  += s;
            bucket[k].profit += p;
          };

          accum(agg.byRegion,      regionCol);
          accum(agg.byCorporation, corpCol);

          // 명시적 분기 컬럼 집계
          if (quarterCol) accum(agg.byQuarter, quarterCol);
        });

        // Q1~Q4 컬럼이 있으면 분기별 집계를 대체/보완
        const hasQCols = ['q1_sales','q2_sales','q3_sales','q4_sales'].some(k => qColMap[k]);
        if (hasQCols && Object.keys(agg.byQuarter).length === 0) {
          ['Q1','Q2','Q3','Q4'].forEach((q, qi) => {
            const sc = qColMap[`q${qi+1}_sales`];
            const pc = qColMap[`q${qi+1}_profit`];
            if (!sc && !pc) return;
            agg.byQuarter[q] = { sales: 0, profit: 0 };
            dataRows.forEach(row => {
              agg.byQuarter[q].sales  += sc ? num(row, sc) : 0;
              agg.byQuarter[q].profit += pc ? num(row, pc) : 0;
            });
          });
        }

        // 분기 키 정렬
        agg.byQuarter = Object.fromEntries(
          Object.entries(agg.byQuarter).sort(([a], [b]) => a.localeCompare(b, 'ko', { numeric: true }))
        );

        resolve({ sheetName, headers: cleanHeaders, rows: dataRows, columnRoles, columns, aggregations: agg, qColMap });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsArrayBuffer(file);
  });
}
