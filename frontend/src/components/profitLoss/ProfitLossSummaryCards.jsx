import { useTranslation } from 'react-i18next';
import { Wallet, CreditCard, TrendingUp, TrendingDown, Percent, Scale, Tag } from 'lucide-react';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

export default function ProfitLossSummaryCards({
  totalRevenue = 0,
  totalExpenses = 0,
  netProfit = 0,
  netMargin = 0,
  costPerQuintal = 0,
  harvestYieldKg = 0,
  averageMandiRate = 0,
}) {
  const { t } = useTranslation();
  const isProfitable = netProfit >= 0;

  return (
    <div className="agri-pl-summary-grid">
      {/* 1. Total Revenue */}
      <div className="agri-pl-summary-card">
        <div className="agri-pl-summary-card__icon-box agri-pl-summary-card__icon-box--green">
          <Wallet size={22} />
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.totalRevenue', 'Money Earned from Sales')}</span>
          <span className="agri-pl-summary-card__value" style={{ color: '#059669' }}>
            {formatCurrency(totalRevenue)}
          </span>
          <span className="agri-pl-summary-card__subtext">
            {t('profitLoss.recognizedSales', 'Total value of completed sales.')}
          </span>
        </div>
      </div>

      {/* 2. Total Expenses */}
      <div className="agri-pl-summary-card">
        <div className="agri-pl-summary-card__icon-box agri-pl-summary-card__icon-box--red">
          <CreditCard size={22} />
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.totalExpenses', 'Money Spent')}</span>
          <span className="agri-pl-summary-card__value" style={{ color: '#dc2626' }}>
            {formatCurrency(totalExpenses)}
          </span>
          <span className="agri-pl-summary-card__subtext">
            {t('profitLoss.operationalCosts', 'Seeds, fertilizer, labor and other farm expenses.')}
          </span>
        </div>
      </div>

      {/* 3. Net Profit / Loss */}
      <div className="agri-pl-summary-card">
        <div
          className={`agri-pl-summary-card__icon-box ${
            isProfitable ? 'agri-pl-summary-card__icon-box--green' : 'agri-pl-summary-card__icon-box--red'
          }`}
        >
          {isProfitable ? <TrendingUp size={22} /> : <TrendingDown size={22} />}
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.netProfit', 'Profit After Expenses')}</span>
          <span
            className="agri-pl-summary-card__value"
            style={{ color: isProfitable ? '#059669' : '#dc2626' }}
          >
            {isProfitable ? `+${formatCurrency(netProfit)}` : formatCurrency(netProfit)}
          </span>
          <span className="agri-pl-summary-card__subtext">
            {isProfitable ? t('profitLoss.profitRealized', 'Money remaining after recorded expenses.') : t('profitLoss.lossIncurred', 'Expenses exceeded sales.')}
          </span>
        </div>
      </div>

      {/* 4. Net Margin */}
      <div className="agri-pl-summary-card">
        <div className="agri-pl-summary-card__icon-box agri-pl-summary-card__icon-box--blue">
          <Percent size={22} />
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.netMargin', 'Profit Percentage')}</span>
          <span
            className="agri-pl-summary-card__value"
            style={{ color: isProfitable ? '#2563eb' : '#dc2626' }}
          >
            {formatPercentage(netMargin)}
          </span>
          <span className="agri-pl-summary-card__subtext">
            {t('profitLoss.profitMarginSales', 'Profit share of total sales')}
          </span>
        </div>
      </div>

      {/* 5. Cost per Quintal */}
      <div className="agri-pl-summary-card">
        <div className="agri-pl-summary-card__icon-box agri-pl-summary-card__icon-box--purple">
          <Scale size={22} />
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.costPerQuintal', 'Cost to Produce 1 Quintal')}</span>
          <span className="agri-pl-summary-card__value">
            {formatCurrency(costPerQuintal)}/q
          </span>
          <span className="agri-pl-summary-card__subtext">
            ₹{(costPerQuintal / 100).toFixed(2)}/kg {t('profitLoss.productionCost', 'production cost')}
          </span>
        </div>
      </div>

      {/* 6. Harvest Yield & Mandi Benchmark */}
      <div className="agri-pl-summary-card">
        <div className="agri-pl-summary-card__icon-box agri-pl-summary-card__icon-box--slate">
          <Tag size={22} />
        </div>
        <div className="agri-pl-summary-card__content">
          <span className="agri-pl-summary-card__label">{t('profitLoss.mandiBenchmark', 'Current Market Price')}</span>
          <span className="agri-pl-summary-card__value" style={{ fontSize: '1.2rem' }}>
            {formatCurrency(averageMandiRate)}/q
          </span>
          <span className="agri-pl-summary-card__subtext">
            {(harvestYieldKg / 100).toFixed(1)} q {t('profitLoss.totalHarvest', 'total harvest')}
          </span>
        </div>
      </div>
    </div>
  );
}

