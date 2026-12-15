import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { translateCrop, translateVariety } from '../../utils/displayLabels';

export default function MarketTrendChart({
  history = [],
  crop = '',
  variety = '',
  market = '',
  range = '5d',
  onRangeChange = null,
  isLoading = false,
  benchmarkRate = null,
}) {
  const { t } = useTranslation();

  // Calculate min and max for Y-axis domain padding
  const validPrices = (history || [])
    .flatMap((h) => [h.price, h.minPrice, h.maxPrice])
    .filter((v) => typeof v === 'number' && !isNaN(v) && v > 0);

  const minP = validPrices.length > 0 ? Math.floor(Math.min(...validPrices) * 0.95) : 0;
  const maxP = validPrices.length > 0 ? Math.ceil(Math.max(...validPrices) * 1.05) : 1000;

  const hasMinMax = (history || []).some((h) => h.minPrice != null && h.maxPrice != null);

  const modalPriceLabel = t('marketPrices.chartModalPrice', 'Modal Price');
  const minPriceLabel = t('marketPrices.chartMinPrice', 'Min Price');
  const maxPriceLabel = t('marketPrices.chartMaxPrice', 'Max Price');

  const latestHistoricalModal = history.length > 0 ? history[history.length - 1].price : null;

  return (
    <div className="agri-trend-chart-box">
      <div
        className="agri-trend-chart-box__header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span className="agri-trend-chart-box__title">
          {range === '90d'
            ? t('marketPrices.range90d', '90-Day')
            : range === '30d'
            ? t('marketPrices.range30d', '30-Day')
            : t('marketPrices.range5d', '5-Day')}{' '}
          {t('marketPrices.historicalPrices', 'Historical Prices')}
          {crop && market
            ? ` (${translateCrop(crop, t)}${variety ? ` • ${translateVariety(variety, t)}` : ''} • ${market})`
            : ''}
        </span>

        {onRangeChange && (
          <div
            style={{
              display: 'inline-flex',
              borderRadius: '6px',
              border: '1px solid var(--slate-200)',
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: range === '5d' ? 700 : 500,
                backgroundColor: range === '5d' ? 'var(--primary-600)' : '#ffffff',
                color: range === '5d' ? '#ffffff' : 'var(--slate-700)',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={() => onRangeChange('5d')}
            >
              {t('marketPrices.range5d', '5 Days')}
            </button>
            <button
              type="button"
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: range === '30d' ? 700 : 500,
                backgroundColor: range === '30d' ? 'var(--primary-600)' : '#ffffff',
                color: range === '30d' ? '#ffffff' : 'var(--slate-700)',
                border: 'none',
                borderLeft: '1px solid var(--slate-200)',
                cursor: 'pointer',
              }}
              onClick={() => onRangeChange('30d')}
            >
              {t('marketPrices.range30d', '30 Days')}
            </button>
            <button
              type="button"
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: range === '90d' ? 700 : 500,
                backgroundColor: range === '90d' ? 'var(--primary-600)' : '#ffffff',
                color: range === '90d' ? '#ffffff' : 'var(--slate-700)',
                border: 'none',
                borderLeft: '1px solid var(--slate-200)',
                cursor: 'pointer',
              }}
              onClick={() => onRangeChange('90d')}
            >
              {t('marketPrices.range90d', '90 Days')}
            </button>
          </div>
        )}
      </div>

      {/* Explanatory context bar clarifying data scope and benchmark relationship */}
      <div
        className="agri-trend-chart-context-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          padding: '0.45rem 0.75rem',
          backgroundColor: 'var(--slate-50)',
          border: '1px solid var(--slate-200)',
          borderRadius: '6px',
          fontSize: '0.775rem',
          color: 'var(--slate-600)',
          marginTop: '0.5rem',
          marginBottom: '0.5rem',
        }}
      >
        <span>
          {t('marketPrices.historyScopeNotice', 'Historical mandi prices for this commodity, variety, and market.')}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {benchmarkRate != null && (
            <span>
              {t('marketPrices.latestBenchmarkLabel', 'Latest benchmark')}:{' '}
              <strong style={{ color: 'var(--primary-700)' }}>
                ₹{Number(benchmarkRate).toLocaleString('en-IN')} / {t('units.quintal', 'Quintal')}
              </strong>
            </span>
          )}
          {latestHistoricalModal != null && (
            <span>
              {t('marketPrices.latestHistoricalModalLabel', 'Latest historical modal price')}:{' '}
              <strong style={{ color: 'var(--slate-800)' }}>
                ₹{Number(latestHistoricalModal).toLocaleString('en-IN')} / {t('units.quintal', 'Quintal')}
              </strong>
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--slate-500)', fontSize: '0.875rem' }}>
          {t('marketPrices.loadingHistory', 'Loading price history...')}
        </div>
      ) : !history || history.length === 0 ? (
        <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--slate-500)', fontSize: '0.85rem' }}>
          {t('marketPrices.noHistory', 'No historical price data available for this market.')}
        </div>
      ) : history.length === 1 ? (
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#ffffff',
            border: '1px solid var(--slate-200)',
            borderRadius: '8px',
            marginTop: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--slate-800)' }}>
              {t('marketPrices.singleRecordedDate', 'Recorded Bulletin')}: {history[0].date}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
              {t('marketPrices.singlePointNote', 'Only 1 trading date reported in this period')}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <div style={{ padding: '0.65rem', backgroundColor: 'var(--slate-50)', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>{modalPriceLabel}</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary-700)' }}>
                ₹{Number(history[0].price).toLocaleString('en-IN')}/q
              </div>
            </div>
            {history[0].minPrice != null && (
              <div style={{ padding: '0.65rem', backgroundColor: 'var(--slate-50)', borderRadius: '6px' }}>
                <div style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>{minPriceLabel}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#059669' }}>
                  ₹{Number(history[0].minPrice).toLocaleString('en-IN')}/q
                </div>
              </div>
            )}
            {history[0].maxPrice != null && (
              <div style={{ padding: '0.65rem', backgroundColor: 'var(--slate-50)', borderRadius: '6px' }}>
                <div style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>{maxPriceLabel}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#d97706' }}>
                  ₹{Number(history[0].maxPrice).toLocaleString('en-IN')}/q
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ width: '100%', height: 240, marginTop: '0.5rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                domain={[minP, maxP]}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                width={65}
              />
              <Tooltip
                formatter={(value, name, item) => {
                  const dataKey = item?.dataKey;
                  let label = name;
                  if (dataKey === 'price' || dataKey === 'modalPrice') {
                    label = modalPriceLabel;
                  } else if (dataKey === 'minPrice') {
                    label = minPriceLabel;
                  } else if (dataKey === 'maxPrice') {
                    label = maxPriceLabel;
                  }
                  return [
                    `₹${Number(value).toLocaleString('en-IN')} / ${t('units.quintal', 'Quintal')}`,
                    label,
                  ];
                }}
                labelFormatter={(label) => `${t('common.date', 'Date')}: ${label}`}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.8125rem',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              {hasMinMax && <Legend verticalAlign="top" height={28} iconSize={10} />}
              <Line
                type="monotone"
                dataKey="price"
                stroke="var(--primary-600)"
                strokeWidth={3}
                dot={{ r: 3, fill: 'var(--primary-600)', stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: 'var(--primary-700)' }}
                name={modalPriceLabel}
              />
              {hasMinMax && (
                <Line
                  type="monotone"
                  dataKey="minPrice"
                  stroke="#10b981"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                  name={minPriceLabel}
                />
              )}
              {hasMinMax && (
                <Line
                  type="monotone"
                  dataKey="maxPrice"
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                  name={maxPriceLabel}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
