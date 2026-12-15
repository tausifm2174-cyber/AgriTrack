import { useTranslation } from 'react-i18next';
import { Receipt, Scale, Wallet, TrendingUp, AlertCircle } from 'lucide-react';
import { formatCurrency, formatWeight } from '../../utils/formatters';

export default function SalesSummaryCards({ sales = [] }) {
  const { t } = useTranslation();
  const totalSales = sales.length;

  const totalQuantityKg = sales.reduce(
    (acc, curr) => acc + (curr.quantityKg || 0),
    0
  );

  const totalRevenue = sales.reduce(
    (acc, curr) => acc + (curr.totalAmount || 0),
    0
  );

  const pendingPayments = sales.reduce(
    (acc, curr) => acc + (curr.balanceDue || 0),
    0
  );

  // Average price per quintal (total revenue / (total kg / 100))
  const avgPricePerQuintal =
    totalQuantityKg > 0 ? Math.round(totalRevenue / (totalQuantityKg / 100)) : 0;

  return (
    <div className="agri-sales-summary-grid">
      {/* 1. Total Sales */}
      <div className="agri-sales-summary-card">
        <div className="agri-sales-summary-card__icon-box agri-sales-summary-card__icon-box--blue">
          <Receipt size={22} />
        </div>
        <div className="agri-sales-summary-card__content">
          <span className="agri-sales-summary-card__label">{t('sales.totalInvoices', 'Total Invoices')}</span>
          <span className="agri-sales-summary-card__value">{totalSales}</span>
          <span className="agri-sales-summary-card__subtext">{t('sales.activeRecords', 'Active trade records')}</span>
        </div>
      </div>

      {/* 2. Quantity Sold */}
      <div className="agri-sales-summary-card">
        <div className="agri-sales-summary-card__icon-box agri-sales-summary-card__icon-box--green">
          <Scale size={22} />
        </div>
        <div className="agri-sales-summary-card__content">
          <span className="agri-sales-summary-card__label">{t('sales.quantitySold', 'Quantity Sold')}</span>
          <span className="agri-sales-summary-card__value">
            {formatWeight(totalQuantityKg, 'kg')}
          </span>
          <span className="agri-sales-summary-card__subtext">
            {(totalQuantityKg / 100).toFixed(1)} {t('units.quintals', 'quintals')} {t('harvests.traded', 'traded')}
          </span>
        </div>
      </div>

      {/* 3. Total Revenue */}
      <div className="agri-sales-summary-card">
        <div className="agri-sales-summary-card__icon-box agri-sales-summary-card__icon-box--emerald">
          <Wallet size={22} />
        </div>
        <div className="agri-sales-summary-card__content">
          <span className="agri-sales-summary-card__label">{t('sales.totalRevenue', 'Money Earned from Sales')}</span>
          <span className="agri-sales-summary-card__value">
            {formatCurrency(totalRevenue)}
          </span>
          <span className="agri-sales-summary-card__subtext">
            {t('sales.grossValue', 'Total value of completed sales.')}
          </span>
        </div>
      </div>

      {/* 4. Average Sale Price */}
      <div className="agri-sales-summary-card">
        <div className="agri-sales-summary-card__icon-box agri-sales-summary-card__icon-box--purple">
          <TrendingUp size={22} />
        </div>
        <div className="agri-sales-summary-card__content">
          <span className="agri-sales-summary-card__label">{t('sales.avgRealizedPrice', 'Average Selling Price')}</span>
          <span className="agri-sales-summary-card__value">
            {formatCurrency(avgPricePerQuintal)}/q
          </span>
          <span className="agri-sales-summary-card__subtext">
            ₹{(avgPricePerQuintal / 100).toFixed(2)}/kg
          </span>
        </div>
      </div>

      {/* 5. Pending Payments */}
      <div className="agri-sales-summary-card">
        <div className="agri-sales-summary-card__icon-box agri-sales-summary-card__icon-box--amber">
          <AlertCircle size={22} />
        </div>
        <div className="agri-sales-summary-card__content">
          <span className="agri-sales-summary-card__label">{t('sales.pendingBalance', 'Pending Payments')}</span>
          <span
            className="agri-sales-summary-card__value"
            style={{ color: pendingPayments > 0 ? '#b45309' : 'var(--slate-900)' }}
          >
            {formatCurrency(pendingPayments)}
          </span>
          <span className="agri-sales-summary-card__subtext">
            {pendingPayments > 0 ? t('sales.awaitingSettlement', 'Money buyers still need to pay you.') : t('sales.allSettled', 'All sales settled')}
          </span>
        </div>
      </div>
    </div>
  );
}
