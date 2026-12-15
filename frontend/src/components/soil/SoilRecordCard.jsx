import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Warehouse, Calendar, Eye, Edit3, ChevronDown, ChevronUp, Droplets, Info, Sparkles } from 'lucide-react';
import SoilStatus from './SoilStatus';
import { Button } from '../common';
import {
  formatFieldName,
  translateSoilType,
  translateStatus,
  translateDrainage,
} from '../../utils/displayLabels';
import { navigateToFarm, navigateToField } from '../../utils/navigation';

/**
 * SoilRecordCard component (Farmer-Friendly Redesign)
 * Substantially wider layout emphasizing Farm -> Field hierarchy,
 * 4-column primary farmer metrics, clear guidance, notes, and secondary lab test details.
 */
export default function SoilRecordCard({ record, onViewDetails, onEditRecord }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleGoToFarm = (e) => {
    e.stopPropagation();
    navigateToFarm(navigate, record.farmId);
  };

  const handleGoToField = (e) => {
    e.stopPropagation();
    navigateToField(navigate, record.fieldId, record.farmId);
  };

  const getPhBadgeClass = (ph) => {
    if (ph < 6.0) return 'agri-soil-ph-badge--acidic';
    if (ph > 7.5) return 'agri-soil-ph-badge--alkaline';
    return 'agri-soil-ph-badge--neutral';
  };

  return (
    <article className="agri-soil-card" aria-labelledby={`soil-title-${record.id}`}>
      {/* 1. Header with Farm Line, Field Title, and Status Badge */}
      <div className="agri-soil-card__header">
        <div className="agri-soil-card__title-group">
          <div className="agri-soil-farm-line">
            <Warehouse size={14} className="agri-soil-farm-icon" aria-hidden="true" />
            <span
              className="agri-soil-farm-name"
              onClick={handleGoToFarm}
              style={{ cursor: record.farmId ? 'pointer' : 'default', textDecoration: record.farmId ? 'underline' : 'none' }}
              title={t('farms.farm', 'View Farm')}
            >
              {t(`farms.demoNames.${record.farmId}`, record.farmName || t('common.unassigned', 'Farm'))}
            </span>
          </div>
          <h2
            id={`soil-title-${record.id}`}
            className="agri-soil-field-title"
            onClick={handleGoToField}
            style={{ cursor: record.fieldId ? 'pointer' : 'default', textDecoration: record.fieldId ? 'underline' : 'none' }}
            title={t('fields.field', 'View Field')}
          >
            {formatFieldName(record.fieldName, t)}
          </h2>
        </div>
        <SoilStatus status={record.status} variant={record.statusVariant} />
      </div>

      <div className="agri-soil-card__body">
        {/* 2. Primary 4-Column Metric Layout (Soil Type, Condition, Drainage, Last Tested) */}
        <div className="agri-soil-card__farmer-grid">
          <div className="agri-soil-tile">
            <span className="agri-soil-tile__label">{t('fields.soilType', 'Soil Type')}</span>
            <strong className="agri-soil-tile__value">{translateSoilType(record.soilType, t)}</strong>
          </div>

          <div className="agri-soil-tile">
            <span className="agri-soil-tile__label">{t('soil.soilCondition', 'Soil Condition')}</span>
            <strong className="agri-soil-tile__value">{translateStatus(record.soilCondition || record.status, t)}</strong>
          </div>

          <div className="agri-soil-tile">
            <span className="agri-soil-tile__label">{t('soil.drainage', 'Drainage')}</span>
            <strong className="agri-soil-tile__value">
              <Droplets size={13} style={{ display: 'inline', marginRight: '4px', color: 'var(--info-text)' }} aria-hidden="true" />
              {translateDrainage(record.drainage, t)}
            </strong>
          </div>

          <div className="agri-soil-tile">
            <span className="agri-soil-tile__label">{t('soil.lastTested', 'Last Tested')}</span>
            <strong className="agri-soil-tile__value">
              <Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
              {record.testDate || t('soil.notTestedYet', 'Not tested yet')}
            </strong>
          </div>
        </div>

        {/* 3. Farmer Guidance Message */}
        <div className={`agri-soil-guidance agri-soil-guidance--${record.statusVariant}`}>
          <Info size={18} aria-hidden="true" className="agri-soil-guidance__icon" />
          <p className="agri-soil-guidance__text">
            {t(`soil.${record.guidanceKey}`, 'Soil condition looks good. Continue your current soil-care practices.')}
          </p>
        </div>

        {/* 4. Notes */}
        {record.notes && (
          <div className="agri-soil-card-notes">
            <span className="agri-soil-card-notes__label">{t('soil.notes', 'Notes')}:</span>{' '}
            <span className="agri-soil-card-notes__text">{record.notes}</span>
          </div>
        )}

        {/* 5. Collapsible Advanced Soil Test Details (Collapsed by default) */}
        <div className="agri-soil-advanced-section">
          <button
            type="button"
            className="agri-soil-advanced-toggle"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Sparkles size={14} aria-hidden="true" />
              <span>{t('soil.advancedDetails', 'Advanced Soil Test Details')}</span>
              {record.hasLabData && (
                <span className="agri-soil-lab-indicator">
                  {record.ph != null ? `${record.ph} pH` : 'Lab Data'}
                </span>
              )}
            </span>
            {showAdvanced ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>

          {showAdvanced && (
            <div className="agri-soil-advanced-content">
              <p className="agri-soil-advanced-helper">
                {t(
                  'soil.advancedDetailsHelper',
                  'Optional laboratory test values. You can leave these blank if you do not have a soil test report.'
                )}
              </p>

              {record.hasLabData ? (
                <div className="agri-soil-card__nutrients-box">
                  {/* pH Row */}
                  {record.ph != null && (
                    <div className="agri-soil-card__ph-row" style={{ marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--slate-700)' }}>
                        {t('soil.ph', 'Soil pH')}
                      </span>
                      <span className={`agri-soil-ph-badge ${getPhBadgeClass(record.ph)}`}>
                        {record.ph} pH • {translateStatus(record.phRating, t)}
                      </span>
                    </div>
                  )}

                  {/* Primary Nutrients */}
                  <div className="agri-soil-card__nutrient-bar-group">
                    <div className="agri-soil-card__nutrient-label-row">
                      <span>{t('soil.nitrogen', 'Nitrogen (N)')}</span>
                      <strong>{record.nitrogen != null ? `${record.nitrogen} kg/ha` : '-'}</strong>
                    </div>
                    {record.nitrogen != null && (
                      <div className="agri-field-card__progress-bar">
                        <div
                          className="agri-field-card__progress-fill"
                          style={{ width: `${Math.min(100, (record.nitrogen / 400) * 100)}%`, backgroundColor: '#3b82f6' }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="agri-soil-card__nutrient-bar-group">
                    <div className="agri-soil-card__nutrient-label-row">
                      <span>{t('soil.phosphorus', 'Phosphorus (P)')}</span>
                      <strong>{record.phosphorus != null ? `${record.phosphorus} kg/ha` : '-'}</strong>
                    </div>
                    {record.phosphorus != null && (
                      <div className="agri-field-card__progress-bar">
                        <div
                          className="agri-field-card__progress-fill"
                          style={{ width: `${Math.min(100, (record.phosphorus / 30) * 100)}%`, backgroundColor: '#f59e0b' }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="agri-soil-card__nutrient-bar-group">
                    <div className="agri-soil-card__nutrient-label-row">
                      <span>{t('soil.potassium', 'Potassium (K)')}</span>
                      <strong>{record.potassium != null ? `${record.potassium} kg/ha` : '-'}</strong>
                    </div>
                    {record.potassium != null && (
                      <div className="agri-field-card__progress-bar">
                        <div
                          className="agri-field-card__progress-fill"
                          style={{ width: `${Math.min(100, (record.potassium / 350) * 100)}%`, backgroundColor: '#8b5cf6' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Carbon & Moisture Metrics */}
                  {(record.organicCarbon != null || record.moisturePercent != null) && (
                    <div className="agri-field-card__specs" style={{ marginTop: '0.5rem' }}>
                      {record.organicCarbon != null && (
                        <div className="agri-field-card__spec-item">
                          <span className="agri-field-card__spec-label">{t('soil.organicCarbon', 'Organic Carbon')}</span>
                          <span className="agri-field-card__spec-value">{record.organicCarbon}%</span>
                        </div>
                      )}

                      {record.moisturePercent != null && (
                        <div className="agri-field-card__spec-item">
                          <span className="agri-field-card__spec-label">{t('soil.moisture', 'Soil Moisture')}</span>
                          <span className="agri-field-card__spec-value">{record.moisturePercent}%</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: '0.825rem', color: 'var(--slate-400)', fontStyle: 'italic', margin: '0.5rem 0' }}>
                  {t('soil.noLabData', 'No laboratory test values recorded for this record.')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 6. Footer Actions */}
      <div className="agri-soil-card__footer">
        {onEditRecord && (
          <Button
            variant="outline"
            size="sm"
            icon={<Edit3 size={14} aria-hidden="true" />}
            onClick={() => onEditRecord(record)}
          >
            {t('common.edit', 'Edit')}
          </Button>
        )}

        <Button
          variant="primary"
          size="sm"
          icon={<Eye size={14} aria-hidden="true" />}
          onClick={() => onViewDetails(record)}
        >
          {t('soil.soilReport', 'Soil Test Report')}
        </Button>
      </div>
    </article>
  );
}
