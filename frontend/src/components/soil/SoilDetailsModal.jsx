import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { X, AlertTriangle, Compass, Trash2, Edit3, Loader2, Warehouse, Calendar, Droplets, Info, Sparkles } from 'lucide-react';
import SoilStatus from './SoilStatus';
import { Button } from '../common';
import { formatFieldName, translateSoilType, translateStatus, translateDrainage } from '../../utils/displayLabels';
import soilService from '../../services/soilService';
import { navigateToFarm, navigateToField } from '../../utils/navigation';

/**
 * SoilDetailsModal component (Farmer-Friendly Redesign)
 * Displays farmer-friendly soil health summary, status guidance, notes,
 * and optional laboratory Macronutrient (NPK) / chemical analysis.
 */
export default function SoilDetailsModal({ record, onClose, onDeleteRecord, onEditRecord }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [showLabDetails, setShowLabDetails] = useState(false);

  if (!record) return null;

  const handleGoToField = () => {
    onClose();
    navigateToField(navigate, record.fieldId, record.farmId);
  };

  const handleGoToFarm = () => {
    onClose();
    navigateToFarm(navigate, record.farmId);
  };

  const handleGoToRecommendations = () => {
    onClose();
    navigate(`/recommendations?fieldId=${encodeURIComponent(record.fieldId)}&farmId=${encodeURIComponent(record.farmId)}`);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await soilService.deleteSoilRecord(record.id);
      onDeleteRecord?.(record.id);
      onClose();
    } catch (err) {
      setDeleteError(err.message || t('common.error', 'Failed to delete soil test record. Please try again.'));
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="agri-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="soil-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onClose();
      }}
    >
      <div className="agri-modal-dialog">
        {/* Header */}
        <div className="agri-modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span className="agri-farm-card__code">{record.sampleId || 'SOIL-TEST'}</span>
              <SoilStatus status={record.status} variant={record.statusVariant} />
            </div>
            <div className="agri-soil-hierarchy" style={{ marginBottom: '0.2rem' }}>
              <span
                className="agri-soil-farm-name"
                onClick={handleGoToFarm}
                style={{ cursor: record.farmId ? 'pointer' : 'default', textDecoration: record.farmId ? 'underline' : 'none', fontWeight: 600 }}
                title={t('farms.farm', 'View Farm')}
              >
                <Warehouse size={13} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                {t(`farms.demoNames.${record.farmId}`, record.farmName || t('common.unassigned', 'Farm'))}
              </span>
              <span className="agri-soil-hierarchy-arrow" aria-hidden="true">→</span>
              <h3
                id="soil-modal-title"
                className="agri-modal-title"
                style={{ display: 'inline', cursor: record.fieldId ? 'pointer' : 'default', textDecoration: record.fieldId ? 'underline' : 'none' }}
                onClick={handleGoToField}
                title={t('fields.field', 'View Field')}
              >
                {formatFieldName(record.fieldName, t)}
              </h3>
            </div>
            <p className="agri-modal-subtitle">
              <Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
              {t('soil.lastTested', 'Last Tested')}: {record.testDate || t('soil.notTestedYet', 'Not tested yet')}
            </p>
          </div>
          <button
            type="button"
            className="agri-modal-close-btn"
            onClick={onClose}
            aria-label={t('common.close', 'Close dialog')}
            disabled={isDeleting}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="agri-modal-body">
          {/* Delete Warning / Confirm Box */}
          {showDeleteConfirm && (
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                padding: '1rem',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <AlertTriangle size={20} className="text-danger" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: 600, color: '#991b1b' }}>
                    {t('common.confirmDelete', 'Confirm Deletion')}
                  </h4>
                  <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: '#b91c1c', lineHeight: 1.4 }}>
                    {t(
                      'soil.deleteWarning',
                      'Are you sure you want to delete this soil laboratory test record? This action cannot be undone.'
                    )}
                  </p>
                  {deleteError && (
                    <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: '#b91c1c', fontWeight: 600 }}>
                      {deleteError}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={isDeleting}
                      style={{
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: isDeleting ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      {isDeleting ? (
                        <>
                          <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                          <span>{t('common.deleting', 'Deleting...')}</span>
                        </>
                      ) : (
                        <span>{t('common.delete', 'Yes, Delete Record')}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={isDeleting}
                      style={{
                        backgroundColor: '#ffffff',
                        color: '#475569',
                        border: '1px solid #cbd5e1',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {t('common.cancel', 'Cancel')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 1. Farmer-Friendly Summary Tiles */}
          <div className="agri-soil-card__farmer-grid" style={{ marginBottom: '1.25rem' }}>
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
                <Droplets size={12} style={{ display: 'inline', marginRight: '3px', color: 'var(--info-text)' }} aria-hidden="true" />
                {translateDrainage(record.drainage, t)}
              </strong>
            </div>

            <div className="agri-soil-tile">
              <span className="agri-soil-tile__label">{t('soil.lastTested', 'Last Tested')}</span>
              <strong className="agri-soil-tile__value">{record.testDate || t('soil.notTestedYet', 'Not tested yet')}</strong>
            </div>
          </div>

          {/* 2. Informational Farmer Guidance */}
          <div className={`agri-soil-guidance agri-soil-guidance--${record.statusVariant}`} style={{ marginBottom: '1.25rem' }}>
            <Info size={18} aria-hidden="true" className="agri-soil-guidance__icon" />
            <p className="agri-soil-guidance__text">
              {t(`soil.${record.guidanceKey}`, 'Soil condition looks good. Continue your current soil-care practices.')}
            </p>
          </div>

          {/* 3. Farmer Notes */}
          {record.notes && (
            <div className="agri-detail-section" style={{ marginBottom: '1.25rem' }}>
              <h4 className="agri-detail-section-title">{t('soil.notes', 'Notes')}</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-700)', margin: 0, lineHeight: 1.5 }}>
                {record.notes}
              </p>
            </div>
          )}

          {/* 4. Collapsible Advanced Laboratory Details */}
          <div className="agri-form-advanced-card">
            <button
              type="button"
              className="agri-soil-advanced-toggle"
              onClick={() => setShowLabDetails((prev) => !prev)}
              aria-expanded={showLabDetails}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={14} aria-hidden="true" />
                <span>{t('soil.advancedDetails', 'Advanced Soil Test Details')}</span>
              </span>
              <span>{showLabDetails ? '▲' : '▼'}</span>
            </button>

            {showLabDetails && (
              <div style={{ marginTop: '0.75rem' }}>
                <p className="agri-soil-advanced-helper" style={{ marginBottom: '0.75rem' }}>
                  {t(
                    'soil.advancedDetailsHelper',
                    'Optional laboratory test values. You can leave these blank if you do not have a soil test report.'
                  )}
                </p>

                {record.hasLabData ? (
                  <>
                    {/* Macronutrient Profile (NPK) */}
                    <div className="agri-detail-section">
                      <h4 className="agri-detail-section-title">{t('soil.title', 'Macronutrient Profile (NPK)')}</h4>
                      <div className="agri-detail-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.nitrogen', 'Nitrogen (N)')}</span>
                          <span className="agri-detail-value">
                            {record.nitrogen != null ? `${record.nitrogen} kg/ha` : 'Not tested'}
                          </span>
                        </div>
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.phosphorus', 'Phosphorus (P)')}</span>
                          <span className="agri-detail-value">
                            {record.phosphorus != null ? `${record.phosphorus} kg/ha` : 'Not tested'}
                          </span>
                        </div>
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.potassium', 'Potassium (K)')}</span>
                          <span className="agri-detail-value">
                            {record.potassium != null ? `${record.potassium} kg/ha` : 'Not tested'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Chemical & Physical Properties */}
                    <div className="agri-detail-section">
                      <h4 className="agri-detail-section-title">{t('soil.title', 'Chemical & Physical Properties')}</h4>
                      <div className="agri-detail-grid">
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.ph', 'Soil pH')}</span>
                          <span className="agri-detail-value">
                            {record.ph != null ? `${record.ph} pH (${record.phRating || 'Optimal'})` : 'Not tested'}
                          </span>
                        </div>
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.organicCarbon', 'Organic Matter')}</span>
                          <span className="agri-detail-value">
                            {record.organicCarbon != null ? `${record.organicCarbon}%` : 'Not tested'}
                          </span>
                        </div>
                        <div className="agri-detail-item">
                          <span className="agri-detail-label">{t('soil.moisture', 'Moisture Level')}</span>
                          <span className="agri-detail-value">
                            {record.moisturePercent != null ? `${record.moisturePercent}%` : 'Not tested'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize: '0.825rem', color: 'var(--slate-400)', fontStyle: 'italic', margin: '0.5rem 0' }}>
                    {t('soil.noLabData', 'No laboratory test values recorded for this record.')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="agri-modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {!showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isDeleting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: 'transparent',
                  color: '#ef4444',
                  border: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '0.5rem',
                }}
              >
                <Trash2 size={16} />
                <span>{t('common.delete', 'Delete Record')}</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button
              variant="outline"
              onClick={handleGoToField}
              disabled={isDeleting}
            >
              {t('fields.field', 'View Field')}
            </Button>
            <Button
              variant="outline"
              onClick={handleGoToFarm}
              disabled={isDeleting}
            >
              {t('farms.farm', 'View Farm')}
            </Button>
            {onEditRecord && (
              <Button
                variant="outline"
                icon={<Edit3 size={15} aria-hidden="true" />}
                onClick={() => {
                  onClose();
                  onEditRecord(record);
                }}
                disabled={isDeleting}
              >
                {t('common.edit', 'Edit Record')}
              </Button>
            )}
            <Button
              variant="primary"
              icon={<Compass size={15} aria-hidden="true" />}
              onClick={handleGoToRecommendations}
              disabled={isDeleting}
            >
              {t('navigation.recommendations', 'Crop Recommendations')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
