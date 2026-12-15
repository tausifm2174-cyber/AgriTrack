import { useTranslation } from 'react-i18next';
import { Layers, CheckCircle2, AlertTriangle, Droplets } from 'lucide-react';

/**
 * SoilSummaryCards component
 * Displays high-level farmer-friendly summary KPIs for soil condition and health.
 */
export default function SoilSummaryCards({ summary }) {
  const { t } = useTranslation();
  const {
    fieldsTested = 0,
    goodSoil = 0,
    needsAttention = 0,
    wellDrained = 0,
  } = summary || {};

  const cards = [
    {
      id: 'kpi-tested',
      label: t('soil.kpiFields', 'Fields Monitored'),
      value: `${fieldsTested}`,
      sub: t('fields.title', 'Fields with soil records'),
      icon: <Layers size={22} aria-hidden="true" />,
      colorClass: 'agri-soil-summary-icon--green',
    },
    {
      id: 'kpi-good',
      label: t('soil.kpiGood', 'Healthy Soil'),
      value: `${goodSoil}`,
      sub: t('status.good', 'Good condition'),
      icon: <CheckCircle2 size={22} aria-hidden="true" />,
      colorClass: 'agri-soil-summary-icon--blue',
    },
    {
      id: 'kpi-attention',
      label: t('soil.kpiAttention', 'Needs Attention'),
      value: `${needsAttention}`,
      sub: t('status.warning', 'Review recommended'),
      icon: <AlertTriangle size={22} aria-hidden="true" />,
      colorClass: 'agri-soil-summary-icon--red',
    },
    {
      id: 'kpi-drainage',
      label: t('soil.kpiDrainage', 'Well Drained'),
      value: `${wellDrained}`,
      sub: t('soil.drainageTypes.good', 'Good drainage'),
      icon: <Droplets size={22} aria-hidden="true" />,
      colorClass: 'agri-soil-summary-icon--amber',
    },
  ];

  return (
    <section className="agri-soil-summary-grid" aria-label={t('soil.title', 'Soil Health Metrics')}>
      {cards.map((card) => (
        <div key={card.id} className="agri-soil-summary-card">
          <div className={`agri-soil-summary-icon ${card.colorClass}`}>
            {card.icon}
          </div>
          <div className="agri-soil-summary-info">
            <span className="agri-soil-summary-label">{card.label}</span>
            <span className="agri-soil-summary-value">{card.value}</span>
            <span className="agri-soil-summary-sub">{card.sub}</span>
          </div>
        </div>
      ))}
    </section>
  );
}
