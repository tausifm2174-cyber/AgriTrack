import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, Calendar, Sprout, CheckCircle2, AlertTriangle, Info, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../common';
import cropPlanningService from '../../services/cropPlanningService';
import { translateCrop, translateVariety } from '../../utils/displayLabels';

export default function GenerateCalendarModal({
  recommendation,
  farm,
  field,
  defaultSeason = 'Kharif',
  defaultPlantingDate = '',
  existingCropCycle = null,
  onClose,
  onGenerated,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const varieties = recommendation?.recommendedVarieties || [];
  const [selectedVarietyId, setSelectedVarietyId] = useState(varieties[0]?.id ? String(varieties[0].id) : '');
  const [plantingDate, setPlantingDate] = useState(
    defaultPlantingDate || new Date().toISOString().slice(0, 10)
  );
  const [season, setSeason] = useState(defaultSeason || 'Kharif');
  const [irrigationMethod, setIrrigationMethod] = useState(field?.irrigationType || 'Drip Irrigation');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [generatedSchedule, setGeneratedSchedule] = useState(null);

  if (!recommendation || !field) return null;

  const isDat = recommendation.referenceEventType === 'DAT';
  const selectedVariety = varieties.find((v) => String(v.id) === String(selectedVarietyId)) || varieties[0] || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!plantingDate) {
      setError(t('recommendations.plantingDateRequired', 'Please select a sowing or transplanting date.'));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        fieldId: Number(field.id),
        cropKnowledgeId: Number(recommendation.cropKnowledgeId),
        varietyId: selectedVarietyId ? Number(selectedVarietyId) : null,
        plantingDate,
        season,
        irrigationMethod,
        existingCropCycleId: existingCropCycle?.id ? Number(existingCropCycle.id) : null,
      };
      const result = await cropPlanningService.generateSchedule(payload);
      setGeneratedSchedule(result);
      if (onGenerated) onGenerated(result);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t('recommendations.generateFailed', 'Failed to generate crop lifecycle calendar. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="agri-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gen-cal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="agri-modal-dialog agri-modal-dialog--md">
        <div className="agri-modal-header">
          <div>
            <h3 id="gen-cal-title" className="agri-modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} className="text-primary" aria-hidden="true" />
              <span>{t('recommendations.generateCalendarTitle', 'Select Crop & Generate Calendar')}</span>
            </h3>
            <p className="agri-modal-subtitle">
              {farm?.name} • {field.name} ({field.areaAcres || field.area} {t('units.acres', 'Acres')})
            </p>
          </div>
          <button
            type="button"
            className="agri-modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label={t('common.close', 'Close')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="agri-modal-body">
          {generatedSchedule ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <CheckCircle2 size={22} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#065f46', fontSize: '1rem', fontWeight: 700 }}>
                    {t('recommendations.calendarGeneratedSuccess', 'Crop Lifecycle Calendar Generated!')}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#047857' }}>
                    {t('recommendations.calendarGeneratedSummary', '{{count}} source-backed lifecycle tasks scheduled for {{crop}} ({{variety}}) on {{field}}.', {
                      count: generatedSchedule.totalTasks || generatedSchedule.tasks?.length || 0,
                      crop: translateCrop(generatedSchedule.cropName, t),
                      variety: translateVariety(generatedSchedule.varietyName, t),
                      field: generatedSchedule.fieldName,
                    })}
                  </p>
                  <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.8rem', color: '#065f46' }}>
                    {t('recommendations.expectedHarvestWindow', 'Expected Harvest Window')}:{' '}
                    <strong>{generatedSchedule.expectedHarvestStart} – {generatedSchedule.expectedHarvestEnd}</strong>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <Button variant="outline" onClick={onClose}>
                  {t('common.close', 'Close')}
                </Button>
                <Button
                  variant="primary"
                  icon={<ArrowRight size={16} />}
                  onClick={() =>
                    navigate(`/crop-calendar?crop=${encodeURIComponent(generatedSchedule.cropName)}&fieldId=${encodeURIComponent(field.id)}`)
                  }
                >
                  {t('recommendations.openCropCalendar', 'Open Crop Calendar')}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {error && (
                <div className="agri-alert agri-alert--error" style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                  <AlertTriangle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {existingCropCycle && (
                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '8px',
                    fontSize: '0.825rem',
                    color: '#1e40af',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                  }}
                >
                  <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    {t('recommendations.existingCycleNotice', 'An active crop cycle already exists for {{crop}} on {{field}}. The schedule will attach to this existing cycle without creating a duplicate.', {
                      crop: translateCrop(recommendation.cropName, t),
                      field: field.name,
                    })}
                  </span>
                </div>
              )}

              {/* Crop & DAS/DAT Explanation */}
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--slate-50)', borderRadius: '8px', border: '1px solid var(--slate-200)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                  <Sprout size={16} className="text-primary" />
                  <span>{translateCrop(recommendation.cropName, t)}</span>
                </div>
                <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                  {isDat
                    ? t('recommendations.datExplanation', 'Schedule uses DAT (Days After Transplanting). Nursery tasks are scheduled before your selected transplanting date.')
                    : t('recommendations.dasExplanation', 'Schedule uses DAS (Days After Sowing). All field tasks are calculated from your selected sowing date.')}
                </p>
              </div>

              <div className="agri-form-grid agri-form-grid--2">
                <div className="agri-form-group">
                  <label htmlFor="gen-variety" className="agri-form-label">
                    {t('crops.variety', 'Variety')}
                  </label>
                  <select
                    id="gen-variety"
                    className="agri-form-select"
                    value={selectedVarietyId}
                    onChange={(e) => setSelectedVarietyId(e.target.value)}
                  >
                    {varieties.length === 0 ? (
                      <option value="">{t('common.standard', 'Standard')}</option>
                    ) : (
                      varieties.map((v) => (
                        <option key={v.id} value={v.id}>
                          {translateVariety(v.varietyName, t)} ({v.durationMinDays}–{v.durationMaxDays} {t('units.days', 'days')})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="agri-form-group">
                  <label htmlFor="gen-planting-date" className="agri-form-label">
                    {isDat
                      ? t('recommendations.transplantingDate', 'Transplanting Date')
                      : t('recommendations.sowingDate', 'Sowing Date')}
                  </label>
                  <input
                    id="gen-planting-date"
                    type="date"
                    className="agri-form-input"
                    value={plantingDate}
                    onChange={(e) => setPlantingDate(e.target.value)}
                    required
                  />
                </div>

                <div className="agri-form-group">
                  <label htmlFor="gen-season" className="agri-form-label">
                    {t('crops.season', 'Season')}
                  </label>
                  <select
                    id="gen-season"
                    className="agri-form-select"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                  >
                    <option value="Kharif">{t('crops.seasons.Kharif', 'Kharif')}</option>
                    <option value="Rabi">{t('crops.seasons.Rabi', 'Rabi')}</option>
                    <option value="Summer">{t('crops.seasons.Summer', 'Summer')}</option>
                  </select>
                </div>

                <div className="agri-form-group">
                  <label htmlFor="gen-irrigation" className="agri-form-label">
                    {t('fields.irrigationSystem', 'Irrigation Method')}
                  </label>
                  <select
                    id="gen-irrigation"
                    className="agri-form-select"
                    value={irrigationMethod}
                    onChange={(e) => setIrrigationMethod(e.target.value)}
                  >
                    <option value="Drip Irrigation">{t('irrigation.methods.drip', 'Drip Irrigation')}</option>
                    <option value="Sprinkler Irrigation">{t('irrigation.methods.sprinkler', 'Sprinkler Irrigation')}</option>
                    <option value="Furrow Irrigation">{t('irrigation.methods.furrow', 'Furrow Irrigation')}</option>
                    <option value="Rainfed">{t('irrigation.methods.rainfed', 'Rainfed')}</option>
                  </select>
                </div>
              </div>

              {selectedVariety && (
                <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)', backgroundColor: '#fff', border: '1px solid var(--slate-200)', padding: '0.65rem 0.75rem', borderRadius: '6px' }}>
                  <strong>{translateVariety(selectedVariety.varietyName, t)}:</strong>{' '}
                  {selectedVariety.diseaseResistance && `${selectedVariety.diseaseResistance} • `}
                  {selectedVariety.npkRecommendationKgPerHa && `NPK ${selectedVariety.npkRecommendationKgPerHa} kg/ha`}
                </div>
              )}

              <div className="agri-modal-footer" style={{ paddingTop: '0.5rem' }}>
                <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
                  {t('common.cancel', 'Cancel')}
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>{t('recommendations.generating', 'Generating Calendar...')}</span>
                    </>
                  ) : (
                    <span>{t('recommendations.confirmGenerate', 'Confirm & Generate Calendar')}</span>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
