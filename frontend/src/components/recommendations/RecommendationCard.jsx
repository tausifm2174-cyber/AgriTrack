import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  Clock,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
} from 'lucide-react';
import { StatusBadge, Button } from '../common';
import { translateCrop, translateVariety } from '../../utils/displayLabels';

/**
 * RecommendationCard component
 * Displays backend-authoritative suitability score, confidence level, varieties,
 * reasons for/against, missing soil parameters, cultivation conditions, sources,
 * and "Select Crop & Generate Calendar" action.
 */
export default function RecommendationCard({
  crop,
  targetFieldId = '',
  onSelectCropForCalendar,
}) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const handlePlanCrop = () => {
    if (targetFieldId) {
      navigate(`/crops?fieldId=${encodeURIComponent(targetFieldId)}`);
    } else {
      navigate('/crops');
    }
  };

  const score = crop.suitabilityScore ?? 0;
  const label = crop.suitabilityLabel || 'MODERATE';
  const confidence = crop.confidenceLevel || 'MODERATE';
  const varieties = crop.recommendedVarieties || [];
  const reasonsFor = crop.reasonsFor || [];
  const warnings = crop.reasonsAgainstOrWarnings || [];
  const missingParams = crop.missingParameters || [];
  const soilFactors = crop.soilFactorsEvaluated && typeof crop.soilFactorsEvaluated === 'object'
    ? Object.entries(crop.soilFactorsEvaluated)
    : [];
  const sources = crop.sources || [];

  const getScoreColorClass = (val) => {
    if (val >= 75) return 'agri-recom-card__score--high';
    if (val >= 55) return 'agri-recom-card__score--mid';
    if (val >= 35) return 'agri-recom-card__score--low';
    return 'agri-recom-card__score--poor';
  };

  const getSuitabilityVariant = (lbl) => {
    if (lbl === 'HIGH') return 'success';
    if (lbl === 'MODERATE') return 'info';
    if (lbl === 'LOW') return 'warning';
    return 'danger';
  };

  const getConfidenceVariant = (conf) => {
    if (conf === 'HIGH') return 'success';
    if (conf === 'MODERATE') return 'warning';
    return 'danger';
  };

  return (
    <article className="agri-recom-card" aria-label={`${t('recommendations.title', 'Recommendation')} for ${crop.cropName}`}>
      {/* Top Header */}
      <div className="agri-recom-card__header">
        <div className="agri-recom-card__title-row">
          <div className="agri-recom-card__name-group">
            <Sprout size={20} className="text-primary" aria-hidden="true" />
            <div>
              <h3 className="agri-recom-card__title">
                {translateCrop(crop.cropName, t)}
                {crop.scientificName && (
                  <span style={{ fontWeight: 400, fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--slate-500)', marginLeft: '0.45rem' }}>
                    ({crop.scientificName})
                  </span>
                )}
              </h3>
              <span className="agri-recom-card__category">
                {crop.cropCategory} • {crop.referenceEventType}
              </span>
            </div>
          </div>

          <div className="agri-recom-card__badge-stack" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <StatusBadge variant={getSuitabilityVariant(label)}>
              {t(`recommendations.suitability_${label}`, label)}
            </StatusBadge>
            <StatusBadge variant={getConfidenceVariant(confidence)}>
              {t('recommendations.confidence', 'Confidence')}: {confidence}
            </StatusBadge>
            <div className={`agri-recom-card__score-pill ${getScoreColorClass(score)}`}>
              <span>{score}% {t('recommendations.match', 'Score')}</span>
            </div>
          </div>
        </div>

        {/* Suitable Varieties */}
        {varieties.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--slate-600)' }}>
              {t('recommendations.suitableVarieties', 'Suitable Varieties')}:
            </span>
            {varieties.map((v) => (
              <span
                key={v.id}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '999px',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#166534',
                  fontWeight: 600,
                }}
                title={v.diseaseResistance || v.varietyType}
              >
                {translateVariety(v.varietyName, t)} ({v.varietyType})
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Key Agronomic Guidance Grid */}
      <div className="agri-recom-card__specs-grid">
        <div className="agri-recom-card__spec-item">
          <span className="agri-recom-card__spec-label">
            <Calendar size={13} aria-hidden="true" />
            {t('recommendations.sowingWindow', 'Sowing / Planting Window')}
          </span>
          <span className="agri-recom-card__spec-val">{crop.sowingWindowNotes}</span>
        </div>

        <div className="agri-recom-card__spec-item">
          <span className="agri-recom-card__spec-label">
            <Clock size={13} aria-hidden="true" />
            {t('recommendations.maturity', 'Crop Duration')}
          </span>
          <span className="agri-recom-card__spec-val">
            {crop.durationMinDays}–{crop.durationMaxDays} {t('units.days', 'days')}
          </span>
        </div>

        <div className="agri-recom-card__spec-item">
          <span className="agri-recom-card__spec-label">
            <Droplets size={13} aria-hidden="true" />
            {t('recommendations.waterDemand', 'Water Requirement')}
          </span>
          <span className="agri-recom-card__spec-val">{crop.waterRequirementCategory}</span>
        </div>
      </div>

      {/* Soil Test Recommendation / Missing Params Alert — visible whenever any parameter is missing */}
      {(crop.soilTestRecommended || missingParams.length > 0) && (
        <div className="agri-recom-card__quick-warning" style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
          <FlaskConical size={14} color="#b45309" aria-hidden="true" />
          <span>
            {crop.soilTestRecommended
              ? t('recommendations.soilTestAlert', 'Soil test recommended — missing: {{params}}.', {
                  params: missingParams.join(', '),
                })
              : t('recommendations.partialMissingAlert', 'Missing field/soil parameters: {{params}}. Score reflects available measurements only.', {
                  params: missingParams.join(', '),
                })}
          </span>
        </div>
      )}

      {/* Primary Warning Preview */}
      {!(crop.soilTestRecommended || missingParams.length > 0) && warnings.length > 0 && (
        <div className="agri-recom-card__quick-warning">
          <ShieldAlert size={14} className="text-warning" aria-hidden="true" />
          <span>{warnings[0]}</span>
        </div>
      )}

      {/* Expandable Evaluation & Sources */}
      {isExpanded && (
        <div className="agri-recom-card__eval-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {soilFactors.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 0.4rem 0', fontSize: '0.825rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                {t('recommendations.evaluatedFactorsTitle', 'Evaluated Soil & Field Factors')}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.45rem' }}>
                {soilFactors.map(([factorName, factorVal]) => {
                  const valStr = String(factorVal ?? '');
                  const isMissing = /^(missing|unavailable|not recorded|unknown)$/i.test(valStr.trim());
                  return (
                    <div
                      key={factorName}
                      style={{
                        padding: '0.45rem 0.6rem',
                        borderRadius: '6px',
                        border: isMissing ? '1px solid #fde68a' : '1px solid #e2e8f0',
                        backgroundColor: isMissing ? '#fffbeb' : '#f8fafc',
                        fontSize: '0.78rem',
                      }}
                    >
                      <div style={{ color: '#64748b', fontSize: '0.72rem', fontWeight: 600 }}>{factorName}</div>
                      <div style={{ fontWeight: 700, color: isMissing ? '#b45309' : '#0f172a', marginTop: '0.1rem' }}>
                        {isMissing ? t('recommendations.factorMissing', 'Missing (Not Measured)') : valStr}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {reasonsFor.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.825rem', fontWeight: 700, color: '#065f46' }}>
                {t('recommendations.whySuitable', 'Why Suitable')}
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.825rem', color: 'var(--slate-700)' }}>
                {reasonsFor.map((r, idx) => (
                  <li key={idx} style={{ marginBottom: '0.2rem' }}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {warnings.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.825rem', fontWeight: 700, color: '#b45309' }}>
                {t('recommendations.limitationsAndWarnings', 'Limitations & Warnings')}
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.825rem', color: 'var(--slate-700)' }}>
                {warnings.map((w, idx) => (
                  <li key={idx} style={{ marginBottom: '0.2rem' }}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {crop.limitationsNotes && (
            <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)', backgroundColor: 'var(--slate-50)', padding: '0.6rem 0.75rem', borderRadius: '6px' }}>
              <strong>{t('recommendations.cultivationNote', 'Cultivation Note')}:</strong> {crop.limitationsNotes}
            </div>
          )}

          {varieties.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.825rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                {t('recommendations.varietyDetailsTitle', 'Recommended Varieties & Baseline Reference')}
              </h4>
              <p style={{ margin: '0 0 0.45rem 0', fontSize: '0.75rem', color: '#64748b' }}>
                {t('recommendations.baselineNpkDisclaimer', 'Baseline NPK values below are institutional reference rates (not soil-test-adjusted prescriptions).')}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem' }}>
                {varieties.map((v) => (
                  <div
                    key={v.id}
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      fontSize: '0.78rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>
                      {translateVariety(v.varietyName, t)}{v.varietyType ? ` (${v.varietyType})` : ''}
                    </div>
                    {v.developedBy && (
                      <div style={{ color: '#475569', marginTop: '0.15rem' }}>{v.developedBy}</div>
                    )}
                    {v.durationMinDays != null && v.durationMaxDays != null && (
                      <div style={{ color: '#475569', marginTop: '0.15rem' }}>
                        {t('recommendations.maturity', 'Duration')}: {v.durationMinDays}–{v.durationMaxDays} {t('units.days', 'days')}
                      </div>
                    )}
                    {v.yieldPotentialTPerHa && (
                      <div style={{ color: '#475569', marginTop: '0.15rem' }}>
                        {t('recommendations.yieldPotential', 'Yield Potential')}: {v.yieldPotentialTPerHa}
                      </div>
                    )}
                    {v.npkRecommendationKgPerHa && (
                      <div style={{ color: '#475569', marginTop: '0.15rem' }}>
                        {t('recommendations.baselineNpk', 'Baseline NPK (kg/ha)')}: <strong>{v.npkRecommendationKgPerHa}</strong>
                      </div>
                    )}
                    {v.diseaseResistance && (
                      <div style={{ color: '#065f46', marginTop: '0.15rem' }}>
                        {t('recommendations.resistance', 'Traits')}: {v.diseaseResistance}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {sources.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.825rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                {t('recommendations.verifiedSources', 'Verified Agronomic Sources')}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem' }}>
                {sources.map((src) => {
                  const isVerified = String(src.verificationStatus || '').toUpperCase() === 'VERIFIED';
                  return (
                    <div key={src.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                      <StatusBadge variant={isVerified ? 'success' : 'neutral'}>
                        {isVerified
                          ? t('recommendations.sourceVerified', 'VERIFIED')
                          : t('recommendations.sourceGeneral', 'GENERAL GUIDANCE')}
                      </StatusBadge>
                      <a
                        href={src.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--primary-700)', textDecoration: 'underline' }}
                      >
                        <span>{src.organization} — {src.title}</span>
                        <ExternalLink size={12} />
                      </a>
                      {(src.region || src.publicationDate) && (
                        <span style={{ color: '#64748b', fontSize: '0.75rem' }}>
                          ({[src.region, src.publicationDate].filter(Boolean).join(' • ')})
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer Controls */}
      <div className="agri-recom-card__footer" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <button
          type="button"
          className="agri-recom-card__expand-btn"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
        >
          <span>
            {isExpanded
              ? t('recommendations.hideRuleEval', 'Hide Details & Sources')
              : t('recommendations.whyRecommendation', 'Why this recommendation? (Details & Sources)')}
          </span>
          {isExpanded ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
        </button>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowRight size={14} aria-hidden="true" />}
            onClick={handlePlanCrop}
          >
            {t('recommendations.viewInCrops', 'View in Crops')}
          </Button>
          {onSelectCropForCalendar && (
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 size={14} aria-hidden="true" />}
              onClick={() => onSelectCropForCalendar(crop)}
            >
              {t('recommendations.selectAndGenerateCalendar', 'Select Crop & Generate Calendar')}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
