import { useTranslation } from 'react-i18next';
import { Eye, PlusCircle, ArrowUpRight, ArrowDownRight, Minus, MapPin, Calendar } from 'lucide-react';
import { Button } from '../common';
import { formatCurrency } from '../../utils/formatters';
import { translateCrop, translateVariety } from '../../utils/displayLabels';

export default function MarketPriceCard({ marketPrice, onViewDetails, onCreateSale }) {
  const { t } = useTranslation();
  const isRising = marketPrice.trend === 'RISING';
  const isFalling = marketPrice.trend === 'FALLING';
  const trendClass = isRising
    ? 'agri-trend-pill--rising'
    : isFalling
    ? 'agri-trend-pill--falling'
    : 'agri-trend-pill--stable';

  const hasRealTrend = marketPrice.change != null || marketPrice.previousPrice != null;

  return (
    <div className="agri-market-card">
      <div className="agri-market-card__header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)', fontFamily: 'monospace' }}>
              {marketPrice.id}
            </span>
            {hasRealTrend && (
              <span className={`agri-trend-pill ${trendClass}`}>
                {isRising ? (
                  <ArrowUpRight size={13} />
                ) : isFalling ? (
                  <ArrowDownRight size={13} />
                ) : (
                  <Minus size={13} />
                )}
                <span>
                  {isRising
                    ? t('marketPrices.rising', 'Rising')
                    : isFalling
                    ? t('marketPrices.falling', 'Falling')
                    : t('marketPrices.stable', 'Stable')}
                </span>
              </span>
            )}
          </div>
          <h3 className="agri-market-card__title">
            {translateCrop(marketPrice.crop, t)} ({translateVariety(marketPrice.variety, t)})
          </h3>
          <div className="agri-market-card__subtitle" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MapPin size={13} />
            <span>
              {marketPrice.market} • {marketPrice.location}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="agri-market-card__price-quintal">
            {formatCurrency(marketPrice.pricePerQuintal)}
          </div>
          <div className="agri-market-card__price-kg">
            ₹{Number(marketPrice.pricePerKg).toFixed(2)}/kg
          </div>
        </div>
      </div>

      <div className="agri-market-card__body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--slate-500)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={14} />
            <span>{t('marketPrices.bulletinDate', 'Bulletin Date')}: {marketPrice.date}</span>
          </div>
          {marketPrice.change != null && (
            <div style={{ fontWeight: 700, color: isRising ? '#059669' : isFalling ? '#dc2626' : 'var(--slate-600)' }}>
              {isRising ? '+' : ''}₹{marketPrice.change}
              {marketPrice.changePercent != null ? ` (${isRising ? '+' : ''}${marketPrice.changePercent}%)` : ''}
            </div>
          )}
        </div>

        <div className="agri-market-card__stats-grid">
          {marketPrice.previousPrice != null && (
            <div className="agri-market-card__stat-item">
              <span className="agri-market-card__stat-label">{t('marketPrices.prevRate', 'Previous Rate')}</span>
              <span className="agri-market-card__stat-value">
                {formatCurrency(marketPrice.previousPrice)}/q
              </span>
            </div>
          )}
          {marketPrice.minPrice != null && marketPrice.maxPrice != null && (
            <div className="agri-market-card__stat-item">
              <span className="agri-market-card__stat-label">{t('marketPrices.dayRange', 'Day Range')}</span>
              <span className="agri-market-card__stat-value">
                ₹{marketPrice.minPrice} – ₹{marketPrice.maxPrice}
              </span>
            </div>
          )}
          {marketPrice.arrivalVolumeQ != null && (
            <div className="agri-market-card__stat-item">
              <span className="agri-market-card__stat-label">{t('marketPrices.arrivals', 'Arrival Volume')}</span>
              <span className="agri-market-card__stat-value">
                {marketPrice.arrivalVolumeQ} q
              </span>
            </div>
          )}
          <div className="agri-market-card__stat-item">
            <span className="agri-market-card__stat-label">{t('harvests.quality', 'Quality Grade')}</span>
            <span className="agri-market-card__stat-value">
              {t('harvests.quality', 'Grade')} {marketPrice.qualityGrade}
            </span>
          </div>
        </div>
      </div>

      <div className="agri-market-card__footer">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewDetails(marketPrice)}
          aria-label={`${t('marketPrices.viewTrend', 'View trend for')} ${marketPrice.crop}`}
        >
          <Eye size={14} />
          <span>{t('marketPrices.trendChart', 'Trend Chart')}</span>
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onCreateSale(marketPrice)}
          aria-label={`${t('sales.addSale', 'Create sale from')} ${marketPrice.crop}`}
        >
          <PlusCircle size={14} />
          <span>{t('sales.addSale', 'Create Sale')}</span>
        </Button>
      </div>
    </div>
  );
}
