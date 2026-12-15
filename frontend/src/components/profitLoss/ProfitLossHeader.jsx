import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PieChart, CreditCard, Wallet, Plus, AlertCircle } from 'lucide-react';
import { Button } from '../common';

export default function ProfitLossHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="agri-pl-header">
      <div className="agri-pl-header__left">
        <div className="agri-pl-header__badge">
          <PieChart size={14} />
          <span>{t('profitLoss.badge', 'Farm Money Summary • Profit & Loss')}</span>
        </div>
        <h1 className="agri-pl-header__title">{t('profitLoss.title', 'Farm Profit & Loss')}</h1>
        <p className="agri-pl-header__desc">
          {t('profitLoss.subtitle', 'Track money earned from crop sales, money spent on farm inputs, and profit left after expenses across all your fields.')}
        </p>

        {/* Financial Data Info */}
        <div className="agri-pl-disclaimer-banner" style={{ marginTop: '0.75rem' }}>
          <AlertCircle size={16} style={{ color: '#64748b', flexShrink: 0 }} />
          <span>{t('profitLoss.disclaimer', 'Summary of all recorded crop sales income and farm expenses.')}</span>
        </div>
      </div>

      <div className="agri-pl-header__actions">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/expenses')}
          aria-label={t('navigation.expenses', 'Expenses')}
        >
          <CreditCard size={16} />
          <span>{t('navigation.expenses', 'Expenses')}</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/revenue')}
          aria-label={t('navigation.revenue', 'Revenue')}
        >
          <Wallet size={16} />
          <span>{t('navigation.revenue', 'Revenue')}</span>
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/sales')}
          aria-label={t('sales.addSale', 'Record Sale')}
        >
          <Plus size={18} />
          <span>{t('sales.addSale', 'Record Sale')}</span>
        </Button>
      </div>
    </div>
  );
}

