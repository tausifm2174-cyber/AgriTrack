import { useTranslation } from 'react-i18next';
import { CheckCircle2, AlertCircle, Sprout, Layers } from 'lucide-react';

/**
 * RecommendationSummary component
 * Displays high-level result metrics from backend suitability scoring.
 */
export default function RecommendationSummary({ recommendations = [], inputs = {}, activeField = null }) {
  const { t } = useTranslation();
  const highCount = recommendations.filter((r) => r.suitabilityLabel === 'HIGH').length;
  const moderateCount = recommendations.filter((r) => r.suitabilityLabel === 'MODERATE').length;
  const lowCount = recommendations.filter((r) => r.suitabilityLabel === 'LOW' || r.suitabilityLabel === 'UNSUITABLE').length;
  const topRec = recommendations[0] || null;

  return (
    <section className="agri-recom-summary-grid" aria-label={t('recommendations.summaryOverview', 'Recommendation Engine Overview')}>
      {/* 1. High Suitability */}
      <div className="agri-recom-summary-card">
        <div className="agri-recom-summary-icon agri-recom-summary-icon--green">
          <CheckCircle2 size={22} aria-hidden="true" />
        </div>
        <div className="agri-recom-summary-info">
          <span className="agri-recom-summary-label">{t('recommendations.highSuitability', 'High Suitability')}</span>
          <span className="agri-recom-summary-value">{highCount} {t('navigation.crops', 'Crops')}</span>
          <span className="agri-recom-summary-sub">{t('recommendations.scoreHighBackend', 'Suitability score ≥ 75%')}</span>
        </div>
      </div>

      {/* 2. Moderate Suitability */}
      <div className="agri-recom-summary-card">
        <div className="agri-recom-summary-icon agri-recom-summary-icon--blue">
          <Sprout size={22} aria-hidden="true" />
        </div>
        <div className="agri-recom-summary-info">
          <span className="agri-recom-summary-label">{t('recommendations.moderatelySuitable', 'Moderate Suitability')}</span>
          <span className="agri-recom-summary-value">{moderateCount} {t('navigation.crops', 'Crops')}</span>
          <span className="agri-recom-summary-sub">{t('recommendations.scoreMidBackend', 'Suitability score 55%–74%')}</span>
        </div>
      </div>

      {/* 3. Low / Conditional */}
      <div className="agri-recom-summary-card">
        <div className="agri-recom-summary-icon agri-recom-summary-icon--amber">
          <AlertCircle size={22} aria-hidden="true" />
        </div>
        <div className="agri-recom-summary-info">
          <span className="agri-recom-summary-label">{t('recommendations.lowOrConditional', 'Low / Needs Attention')}</span>
          <span className="agri-recom-summary-value">{lowCount} {t('navigation.crops', 'Crops')}</span>
          <span className="agri-recom-summary-sub">{t('recommendations.adjustmentsReq', 'Requires soil or timing adjustments')}</span>
        </div>
      </div>

      {/* 4. Target Field Profile */}
      <div className="agri-recom-summary-card">
        <div className="agri-recom-summary-icon agri-recom-summary-icon--purple">
          <Layers size={22} aria-hidden="true" />
        </div>
        <div className="agri-recom-summary-info">
          <span className="agri-recom-summary-label">{t('recommendations.targetProfile', 'Selected Field Profile')}</span>
          <span className="agri-recom-summary-value">
            {activeField?.name || t('fields.field', 'Field')} • {inputs.season}
          </span>
          <span className="agri-recom-summary-sub">
            {topRec
              ? `${t('recommendations.confidence', 'Confidence')}: ${topRec.confidenceLevel}`
              : (activeField?.soilType || '')}
          </span>
        </div>
      </div>
    </section>
  );
}
