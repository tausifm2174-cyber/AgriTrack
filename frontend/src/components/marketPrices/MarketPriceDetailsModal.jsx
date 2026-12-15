import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, PlusCircle, AlertTriangle } from 'lucide-react';
import { Button } from '../common';
import MarketTrendChart from './MarketTrendChart';
import { formatCurrency } from '../../utils/formatters';
import { translateCrop, translateVariety } from '../../utils/displayLabels';
import marketService from '../../services/marketService';

function getDateRange(range, baseDateStr) {
  const base = baseDateStr ? new Date(baseDateStr) : new Date();
  const to = base.toISOString().slice(0, 10);
  const fromDate = new Date(base);
  if (range === '90d') {
    fromDate.setDate(fromDate.getDate() - 90);
  } else if (range === '30d') {
    fromDate.setDate(fromDate.getDate() - 30);
  } else {
    fromDate.setDate(fromDate.getDate() - 5);
  }
  const from = fromDate.toISOString().slice(0, 10);
  return { from, to };
}

export default function MarketPriceDetailsModal({
  marketPrice,
  state = 'Karnataka',
  onClose,
  onCreateSale,
}) {
  const { t } = useTranslation();

  const [historyRange, setHistoryRange] = useState('90d');
  const [history, setHistory] = useState(marketPrice?.history || []);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    if (!marketPrice?.crop || !marketPrice?.market) return;
    let isMounted = true;

    async function loadHistory() {
      setIsLoadingHistory(true);
      const { from, to } = getDateRange(historyRange, marketPrice.date);
      const targetState =
        marketPrice.state ||
        state ||
        (marketPrice.location ? marketPrice.location.split(',').pop().trim() : '') ||
        'Karnataka';

      try {
        const rawHistory = await marketService.getPriceHistory({
          state: targetState,
          crop: marketPrice.crop,
          variety: marketPrice.variety,
          market: marketPrice.market,
          from,
          to,
        });
        if (isMounted) {
          setHistory(Array.isArray(rawHistory) ? rawHistory : []);
        }
      } catch {
        if (isMounted) {
          setHistory([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [
    marketPrice?.crop,
    marketPrice?.variety,
    marketPrice?.market,
    marketPrice?.state,
    marketPrice?.date,
    marketPrice?.location,
    historyRange,
    state,
  ]);

  if (!marketPrice) return null;

  const isRising = marketPrice.trend === 'RISING';
  const isFalling = marketPrice.trend === 'FALLING';
  const trendClass = isRising
    ? 'agri-trend-pill--rising'
    : isFalling
      ? 'agri-trend-pill--falling'
      : 'agri-trend-pill--stable';

  return (
    <div
      className="agri-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="market-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="agri-modal-dialog agri-modal-dialog--lg">
        {/* Header */}
        <div className="agri-modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)', fontFamily: 'monospace' }}>
                {marketPrice.id}
              </span>
              {(marketPrice.change != null || marketPrice.previousPrice != null) && (
                <span className={`agri-trend-pill ${trendClass}`}>
                  <span>
                    {isRising
                      ? t('marketPrices.rising', 'Rising')
                      : isFalling
                        ? t('marketPrices.falling', 'Falling')
                        : t('marketPrices.stable', 'Stable')}{' '}
                    {t('marketPrices.priceTrend', 'Trend')}
                  </span>
                </span>
              )}
              {marketPrice.qualityGrade && (
                <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                  {t('harvests.quality', 'Grade')} {marketPrice.qualityGrade}
                </span>
              )}
            </div>
            <h3 id="market-modal-title" className="agri-modal-title">
              {translateCrop(marketPrice.crop, t)} ({translateVariety(marketPrice.variety, t)})
            </h3>
            <p className="agri-modal-subtitle">
              {marketPrice.market} • {marketPrice.location} • {t('marketPrices.bulletinDate', 'Bulletin')}: {marketPrice.date}
            </p>
          </div>
          <button
            type="button"
            className="agri-modal-close-btn"
            onClick={onClose}
            aria-label={t('common.close', 'Close modal')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="agri-modal-body">
          {/* Key Rates Grid */}
          <div className="agri-market-detail-metrics">
            <div className="agri-market-detail-metric-card">
              <span className="agri-market-detail-metric-card__label">{t('marketPrices.benchmarkRate', 'Benchmark Rate')}</span>
              <span className="agri-market-detail-metric-card__value" style={{ color: 'var(--primary-700)' }}>
                {formatCurrency(marketPrice.pricePerQuintal)}
              </span>
              <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                {t('marketPrices.perQuintal100', 'Per quintal (100 kg)')}
              </span>
            </div>

            <div className="agri-market-detail-metric-card">
              <span className="agri-market-detail-metric-card__label">{t('marketPrices.ratePerKg', 'Rate Per Kg')}</span>
              <span className="agri-market-detail-metric-card__value">
                ₹{Number(marketPrice.pricePerKg).toFixed(2)}
              </span>
              <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                {t('marketPrices.directFarmRate', 'Direct farm gate unit rate')}
              </span>
            </div>

            {marketPrice.change != null && (
              <div className="agri-market-detail-metric-card">
                <span className="agri-market-detail-metric-card__label">{t('marketPrices.movement24h', '24h Movement')}</span>
                <span
                  className="agri-market-detail-metric-card__value"
                  style={{ color: isRising ? '#059669' : isFalling ? '#dc2626' : 'var(--slate-700)' }}
                >
                  {`${isRising ? '+' : ''}₹${marketPrice.change}`}
                </span>
                <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                  {marketPrice.previousPrice != null
                    ? `${isRising ? '+' : ''}${marketPrice.changePercent}% ${t('marketPrices.from', 'from')} ₹${marketPrice.previousPrice}`
                    : ''}
                </span>
              </div>
            )}

            {marketPrice.minPrice != null && marketPrice.maxPrice != null && (
              <div className="agri-market-detail-metric-card">
                <span className="agri-market-detail-metric-card__label">{t('marketPrices.dayRange', 'Day Range')}</span>
                <span className="agri-market-detail-metric-card__value" style={{ fontSize: '1.1rem' }}>
                  ₹{Number(marketPrice.minPrice).toLocaleString('en-IN')} – ₹{Number(marketPrice.maxPrice).toLocaleString('en-IN')}
                </span>
                <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                  {t('marketPrices.minMaxRange', 'Min – Max auction range')}
                </span>
              </div>
            )}

            {marketPrice.arrivalVolumeQ != null ? (
              <div className="agri-market-detail-metric-card">
                <span className="agri-market-detail-metric-card__label">{t('marketPrices.terminalArrivals', 'Terminal Arrivals')}</span>
                <span className="agri-market-detail-metric-card__value">
                  {marketPrice.arrivalVolumeQ} q
                </span>
                <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                  {t('marketPrices.reportedVolume', 'Reported market arrivals')}
                </span>
              </div>
            ) : (
              <div className="agri-market-detail-metric-card">
                <span className="agri-market-detail-metric-card__label">{t('harvests.quality', 'Quality Grade')}</span>
                <span className="agri-market-detail-metric-card__value" style={{ fontSize: '1.1rem' }}>
                  {marketPrice.qualityGrade || 'Standard'}
                </span>
                <span style={{ fontSize: '0.725rem', color: 'var(--slate-500)' }}>
                  {t('marketPrices.bulletinDate', 'Bulletin')}: {marketPrice.date}
                </span>
              </div>
            )}
          </div>

          {/* Historical Trend Chart */}
          <MarketTrendChart
            history={history}
            crop={marketPrice.crop}
            variety={marketPrice.variety}
            market={marketPrice.market}
            range={historyRange}
            onRangeChange={setHistoryRange}
            isLoading={isLoadingHistory}
            benchmarkRate={marketPrice.pricePerQuintal}
          />

          {/* Market & Source Info */}
          <div className="agri-form-grid agri-form-grid--2">
            <div style={{ backgroundColor: 'var(--slate-50)', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
                {t('marketPrices.mandiSpecs', 'Mandi & Location Specs')}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.875rem' }}>
                <div>{t('marketPrices.marketYard', 'Market Yard')}: <strong>{marketPrice.market}</strong></div>
                <div>{t('marketPrices.jurisdiction', 'Jurisdiction')}: <strong>{marketPrice.location}</strong></div>
                <div>{t('marketPrices.tradingSession', 'Trading Session')}: <strong>{t('marketPrices.spotAuction', 'Spot Wholesale Auction')}</strong></div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--slate-50)', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
                {t('marketPrices.qualitySource', 'Quality & Reporting Source')}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.875rem' }}>
                <div>{t('marketPrices.standard', 'Standard')}: <strong>{t('harvests.quality', 'Grade')} {marketPrice.qualityGrade || 'A'}</strong></div>
                <div>{t('marketPrices.sourceBulletin', 'Source Bulletin')}: <strong>{marketPrice.source || 'Ministry of Agriculture (Agmarknet)'}</strong></div>
                <div>{t('marketPrices.effectiveDate', 'Effective Date')}: <strong>{marketPrice.date}</strong></div>
              </div>
            </div>
          </div>

          {/* Source Notice */}
          <div className="agri-market-disclaimer-banner">
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <div>
              <strong>{t('marketPrices.officialSource', 'Official Agmarknet Source:')}</strong> {t('marketPrices.officialDisclaimer', 'APMC commodity benchmark prices are officially reported by the Ministry of Agriculture. Modal rates fluctuate daily based on wholesale spot arrivals, commodity variety, and physical quality grade.')}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="agri-modal-footer">
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onClose();
              onCreateSale(marketPrice);
            }}
            aria-label={t('marketPrices.createSaleReference', 'Create Sale with this reference price')}
          >
            <PlusCircle size={16} />
            <span>{t('marketPrices.createSaleReference', 'Create Sale Using This Reference')}</span>
          </Button>
          <Button variant="secondary" size="md" onClick={onClose}>
            {t('common.close', 'Close')}
          </Button>
        </div>
      </div>
    </div>
  );
}
