import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Button } from '../common';
import soilService from '../../services/soilService';
import { adaptSoilRecord } from '../../utils/adapters';
import { formatFieldName } from '../../utils/displayLabels';

const SOIL_TYPE_OPTIONS = [
  { value: 'Loamy', labelKey: 'soil.types.loamy', defaultLabel: 'Loamy' },
  { value: 'Sandy', labelKey: 'soil.types.sandy', defaultLabel: 'Sandy' },
  { value: 'Clay', labelKey: 'soil.types.clay', defaultLabel: 'Clay' },
  { value: 'Black Soil', labelKey: 'soil.types.black', defaultLabel: 'Black Soil' },
  { value: 'Red Soil', labelKey: 'soil.types.red', defaultLabel: 'Red Soil' },
  { value: 'Alluvial', labelKey: 'soil.types.alluvial', defaultLabel: 'Alluvial' },
  { value: 'Other', labelKey: 'soil.types.other', defaultLabel: 'Other' },
  { value: 'Unknown', labelKey: 'soil.types.unknown', defaultLabel: 'Unknown' },
];

const SOIL_CONDITION_OPTIONS = [
  { value: 'Good', labelKey: 'status.good', defaultLabel: 'Good' },
  { value: 'Fair', labelKey: 'status.fair', defaultLabel: 'Fair' },
  { value: 'Needs Attention', labelKey: 'status.needsAttention', defaultLabel: 'Needs Attention' },
  { value: 'Unknown', labelKey: 'common.unknown', defaultLabel: 'Unknown' },
];

const DRAINAGE_OPTIONS = [
  { value: 'Good drainage', labelKey: 'soil.drainageTypes.good', defaultLabel: 'Good drainage' },
  { value: 'Moderate drainage', labelKey: 'soil.drainageTypes.moderate', defaultLabel: 'Moderate drainage' },
  { value: 'Poor drainage', labelKey: 'soil.drainageTypes.poor', defaultLabel: 'Poor drainage' },
  { value: 'Unknown', labelKey: 'soil.drainageTypes.unknown', defaultLabel: 'Unknown' },
];

const getInitialFormState = (initialRecord, fields) => {
  if (initialRecord) {
    return {
      fieldId: initialRecord.fieldId ? String(initialRecord.fieldId) : (fields[0]?.id ? String(fields[0].id) : ''),
      soilType: initialRecord.soilType || 'Loamy',
      soilCondition: initialRecord.soilCondition || initialRecord.status || 'Good',
      drainage: initialRecord.drainage || 'Good drainage',
      testDate: initialRecord.testDate || new Date().toISOString().split('T')[0],
      notes: initialRecord.notes || '',
      ph: initialRecord.ph != null ? String(initialRecord.ph) : '',
      nitrogen: initialRecord.nitrogen != null ? String(initialRecord.nitrogen) : '',
      phosphorus: initialRecord.phosphorus != null ? String(initialRecord.phosphorus) : '',
      potassium: initialRecord.potassium != null ? String(initialRecord.potassium) : '',
      organicMatter: initialRecord.organicCarbon != null ? String(initialRecord.organicCarbon) : '',
      moisture: initialRecord.moisturePercent != null ? String(initialRecord.moisturePercent) : '',
    };
  }
  return {
    fieldId: fields[0]?.id ? String(fields[0].id) : '',
    soilType: fields[0]?.soilType || 'Loamy',
    soilCondition: 'Good',
    drainage: 'Good drainage',
    testDate: new Date().toISOString().split('T')[0],
    notes: '',
    ph: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    organicMatter: '',
    moisture: '',
  };
};

/**
 * AddSoilTestModal component (Farmer-Friendly Redesign)
 * Supports both creating and editing soil health records with farmer-facing fields
 * upfront and optional advanced laboratory parameters in a collapsible section.
 */
export default function AddSoilTestModal({
  isOpen,
  onClose,
  onSoilTestAdded,
  onSoilTestUpdated,
  fields = [],
  initialRecord = null,
}) {
  const { t } = useTranslation();
  const isEditMode = Boolean(initialRecord?.id);

  const [formData, setFormData] = useState(() => getInitialFormState(initialRecord, fields));
  const [showAdvanced, setShowAdvanced] = useState(() => Boolean(initialRecord?.hasLabData));
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const fallbackFieldId = fields[0]?.id ? String(fields[0].id) : '';
  const selectedFieldId = formData.fieldId || fallbackFieldId;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedFieldId) {
      setErrorMsg(t('validation.required', 'Please select a field.'));
      return;
    }

    const selectedFieldObj = fields.find((f) => String(f.id) === String(selectedFieldId));

    const payload = {
      soilType: formData.soilType || 'Loamy',
      soilCondition: formData.soilCondition || 'Good',
      drainage: formData.drainage || 'Good drainage',
      ph: formData.ph ? parseFloat(formData.ph) : null,
      nitrogen: formData.nitrogen ? parseFloat(formData.nitrogen) : null,
      phosphorus: formData.phosphorus ? parseFloat(formData.phosphorus) : null,
      potassium: formData.potassium ? parseFloat(formData.potassium) : null,
      organicMatter: formData.organicMatter ? parseFloat(formData.organicMatter) : null,
      moisture: formData.moisture ? parseFloat(formData.moisture) : null,
      recordedAt: formData.testDate || null,
      notes: formData.notes ? formData.notes.trim() : null,
    };

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        const updated = await soilService.updateSoilRecord(initialRecord.id, payload);
        const adapted = adaptSoilRecord({
          ...updated,
          farmId: selectedFieldObj?.farmId || initialRecord.farmId || '',
          farmName: selectedFieldObj?.farmName || initialRecord.farmName || '',
          fieldName: selectedFieldObj?.name || initialRecord.fieldName || '',
        });
        setSubmitted(true);
        setTimeout(() => {
          onSoilTestUpdated?.(adapted);
          setSubmitted(false);
          setIsSubmitting(false);
          onClose();
        }, 800);
      } else {
        const created = await soilService.createSoilRecord(selectedFieldId, payload);
        const adapted = adaptSoilRecord({
          ...created,
          farmId: selectedFieldObj?.farmId || '',
          farmName: selectedFieldObj?.farmName || '',
          fieldName: selectedFieldObj?.name || '',
        });
        setSubmitted(true);
        setTimeout(() => {
          onSoilTestAdded?.(adapted);
          setSubmitted(false);
          setIsSubmitting(false);
          onClose();
        }, 800);
      }
    } catch (err) {
      setErrorMsg(err.message || t('common.error', 'Failed to save soil record. Please try again.'));
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="agri-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-soil-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitted && !isSubmitting) onClose();
      }}
    >
      <div className="agri-modal-dialog">
        <div className="agri-modal-header">
          <div>
            <h3 id="add-soil-title" className="agri-modal-title">
              {isEditMode
                ? t('soil.editSoilRecord', 'Edit Soil Record')
                : t('soil.addSoilRecord', 'Add Soil Record')}
            </h3>
            <p className="agri-modal-subtitle">
              {t('soil.subtitle', "Understand your field's soil condition and keep track of soil tests.")}
            </p>
          </div>
          <button
            type="button"
            className="agri-modal-close-btn"
            onClick={onClose}
            aria-label={t('common.close', 'Close dialog')}
            disabled={submitted || isSubmitting}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="agri-modal-body">
            {/* Error Alert */}
            {errorMsg && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  border: '1px solid #fecaca',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  marginBottom: '1.25rem',
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <CheckCircle size={48} className="text-success" style={{ margin: '0 auto 1rem auto' }} aria-hidden="true" />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--slate-900)' }}>
                  {isEditMode
                    ? t('messages.soilTestUpdated', 'Soil Record Updated Successfully!')
                    : t('messages.soilTestAdded', 'Soil Record Saved Successfully!')}
                </h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--slate-500)', marginTop: '0.25rem' }}>
                  {t('common.loading', 'Updating field health records...')}
                </p>
              </div>
            ) : (
              <div className="agri-form-grid">
                {/* 1. Target Field (Required) */}
                <div className="agri-form-group">
                  <label htmlFor="soil-field" className="agri-form-label agri-form-label--required">
                    {t('fields.fieldName', 'Target Field')}
                  </label>
                  <select
                    id="soil-field"
                    name="fieldId"
                    className="agri-form-select"
                    value={selectedFieldId}
                    onChange={handleChange}
                    disabled={isSubmitting || (isEditMode && Boolean(initialRecord?.fieldId))}
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {formatFieldName(f.name || f.fieldName, t)} {f.farmName ? `(${f.farmName})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Soil Type & Soil Condition */}
                <div className="agri-form-grid--2 agri-form-grid">
                  <div className="agri-form-group">
                    <label htmlFor="soil-type" className="agri-form-label">
                      {t('fields.soilType', 'Soil Type')}
                    </label>
                    <select
                      id="soil-type"
                      name="soilType"
                      className="agri-form-select"
                      value={formData.soilType}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    >
                      {SOIL_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey, opt.defaultLabel)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="agri-form-group">
                    <label htmlFor="soil-condition" className="agri-form-label">
                      {t('soil.soilCondition', 'Soil Condition')}
                    </label>
                    <select
                      id="soil-condition"
                      name="soilCondition"
                      className="agri-form-select"
                      value={formData.soilCondition}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    >
                      {SOIL_CONDITION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey, opt.defaultLabel)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Drainage & Last Test Date */}
                <div className="agri-form-grid--2 agri-form-grid">
                  <div className="agri-form-group">
                    <label htmlFor="soil-drainage" className="agri-form-label">
                      {t('soil.drainage', 'Drainage')}
                    </label>
                    <select
                      id="soil-drainage"
                      name="drainage"
                      className="agri-form-select"
                      value={formData.drainage}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    >
                      {DRAINAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey, opt.defaultLabel)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="agri-form-group">
                    <label htmlFor="soil-date" className="agri-form-label">
                      {t('soil.lastTested', 'Last Soil Test Date')}
                    </label>
                    <input
                      id="soil-date"
                      name="testDate"
                      type="date"
                      className="agri-form-input"
                      value={formData.testDate}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                {/* 4. Notes */}
                <div className="agri-form-group">
                  <label htmlFor="soil-notes" className="agri-form-label">
                    {t('soil.notes', 'Notes')}
                  </label>
                  <textarea
                    id="soil-notes"
                    name="notes"
                    rows="2"
                    placeholder={t('soil.notesPlaceholder', 'e.g. Soil becomes waterlogged after heavy rain...')}
                    className="agri-form-textarea"
                    value={formData.notes}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>

                {/* 5. Collapsible Advanced Section */}
                <div className="agri-form-advanced-card">
                  <button
                    type="button"
                    className="agri-soil-advanced-toggle"
                    onClick={() => setShowAdvanced((prev) => !prev)}
                    aria-expanded={showAdvanced}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Sparkles size={14} aria-hidden="true" />
                      <span>{t('soil.advancedDetails', 'Advanced Soil Test Details')}</span>
                    </span>
                    {showAdvanced ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                  </button>

                  {showAdvanced && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <p className="agri-soil-advanced-helper" style={{ marginBottom: '0.75rem' }}>
                        {t(
                          'soil.advancedDetailsHelper',
                          'Optional laboratory test values. You can leave these blank if you do not have a soil test report.'
                        )}
                      </p>

                      <div className="agri-form-grid--2 agri-form-grid">
                        <div className="agri-form-group">
                          <label htmlFor="soil-ph" className="agri-form-label">
                            {t('soil.ph', 'Soil pH')} (0.00 – 14.00)
                          </label>
                          <input
                            id="soil-ph"
                            name="ph"
                            type="number"
                            step="0.01"
                            min="0.00"
                            max="14.00"
                            placeholder="e.g. 6.8"
                            className="agri-form-input"
                            value={formData.ph}
                            onChange={handleChange}
                            disabled={isSubmitting}
                          />
                        </div>

                        <div className="agri-form-group">
                          <label htmlFor="soil-oc" className="agri-form-label">
                            {t('soil.organicCarbon', 'Organic Matter (%)')}
                          </label>
                          <input
                            id="soil-oc"
                            name="organicMatter"
                            type="number"
                            step="0.01"
                            min="0.00"
                            max="100.00"
                            placeholder="e.g. 0.72"
                            className="agri-form-input"
                            value={formData.organicMatter}
                            onChange={handleChange}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>

                      <div className="agri-form-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem' }}>
                        <div className="agri-form-group">
                          <label htmlFor="soil-n" className="agri-form-label">
                            {t('soil.nitrogen', 'Nitrogen (N)')} (kg/ha)
                          </label>
                          <input
                            id="soil-n"
                            name="nitrogen"
                            type="number"
                            step="0.1"
                            min="0"
                            placeholder="kg/ha"
                            className="agri-form-input"
                            value={formData.nitrogen}
                            onChange={handleChange}
                            disabled={isSubmitting}
                          />
                        </div>

                        <div className="agri-form-group">
                          <label htmlFor="soil-p" className="agri-form-label">
                            {t('soil.phosphorus', 'Phosphorus (P)')} (kg/ha)
                          </label>
                          <input
                            id="soil-p"
                            name="phosphorus"
                            type="number"
                            step="0.1"
                            min="0"
                            placeholder="kg/ha"
                            className="agri-form-input"
                            value={formData.phosphorus}
                            onChange={handleChange}
                            disabled={isSubmitting}
                          />
                        </div>

                        <div className="agri-form-group">
                          <label htmlFor="soil-k" className="agri-form-label">
                            {t('soil.potassium', 'Potassium (K)')} (kg/ha)
                          </label>
                          <input
                            id="soil-k"
                            name="potassium"
                            type="number"
                            step="0.1"
                            min="0"
                            placeholder="kg/ha"
                            className="agri-form-input"
                            value={formData.potassium}
                            onChange={handleChange}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>

                      <div className="agri-form-group">
                        <label htmlFor="soil-moist" className="agri-form-label">
                          {t('soil.moisture', 'Soil Moisture')} (%)
                        </label>
                        <input
                          id="soil-moist"
                          name="moisture"
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          placeholder="e.g. 40"
                          className="agri-form-input"
                          value={formData.moisture}
                          onChange={handleChange}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {!submitted && (
            <div className="agri-modal-footer">
              <Button variant="secondary" onClick={onClose} type="button" disabled={isSubmitting}>
                {t('common.cancel', 'Cancel')}
              </Button>
              <Button variant="primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>{t('common.saving', 'Saving...')}</span>
                  </>
                ) : (
                  <span>
                    {isEditMode
                      ? t('soil.editSoilRecord', 'Update Soil Record')
                      : t('soil.addSoilRecord', 'Save Soil Record')}
                  </span>
                )}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
