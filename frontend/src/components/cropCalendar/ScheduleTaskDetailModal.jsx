import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  X,
  CheckCircle2,
  SkipForward,
  CalendarClock,
  MessageSquarePlus,
  AlertTriangle,
  AlertCircle,
  CloudRain,
  ShieldAlert,
  BookOpen,
  Sprout,
  Grid3X3,
  Activity,
  Droplets,
  Loader2,
} from 'lucide-react';
import { Button, StatusBadge } from '../common';
import cropPlanningService from '../../services/cropPlanningService';
import {
  translateCrop,
  translateVariety,
  translateStage,
  translateStatus,
  formatFieldName,
} from '../../utils/displayLabels';
import {
  navigateToCrop,
  navigateToField,
  navigateToFarm,
  navigateToActivity,
  navigateToIrrigation,
} from '../../utils/navigation';

/**
 * ScheduleTaskDetailModal component
 * Displays full agronomic context for a generated crop schedule task and supports
 * Complete, Skip, Reschedule, and Observation actions via backend CropScheduleController APIs.
 */
export default function ScheduleTaskDetailModal({
  task,
  onClose,
  onUpdated,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeAction, setActiveAction] = useState('complete'); // 'complete' | 'skip' | 'reschedule' | 'observation'
  const [completionDate, setCompletionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rescheduleDate, setRescheduleDate] = useState(task?.date || '');
  const [reason, setReason] = useState('');
  const [observation, setObservation] = useState(task?.farmerObservation || '');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [waterVolumeLitres, setWaterVolumeLitres] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  if (!task) return null;

  const isCompleted = task.rawStatus === 'COMPLETED';
  const isSkipped = task.rawStatus === 'SKIPPED';
  const isIrrigation = task.taskCategory === 'IRRIGATION';

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (activeAction === 'reschedule' && !rescheduleDate) {
      setError(t('cropCalendar.taskModal.rescheduleDateRequired', 'Please select a new planned date.'));
      return;
    }
    if (activeAction === 'observation' && !observation.trim()) {
      setError(t('cropCalendar.taskModal.observationRequired', 'Please enter an observation before saving.'));
      return;
    }

    setIsSubmitting(true);
    try {
      let updated = null;
      if (activeAction === 'complete') {
        const payload = {
          date: completionDate || null,
          observation: observation.trim() || null,
        };
        if (isIrrigation && durationMinutes !== '' && Number(durationMinutes) > 0) {
          payload.durationMinutes = Number(durationMinutes);
        }
        if (isIrrigation && waterVolumeLitres !== '' && Number(waterVolumeLitres) > 0) {
          payload.waterVolumeLitres = Number(waterVolumeLitres);
        }
        updated = await cropPlanningService.completeTask(task.scheduleTaskId, payload);
        setSuccessMsg(t('cropCalendar.taskModal.completedSuccess', 'Task marked as completed and synchronized with farm records.'));
      } else if (activeAction === 'skip') {
        updated = await cropPlanningService.skipTask(task.scheduleTaskId, {
          reason: reason.trim() || null,
        });
        setSuccessMsg(t('cropCalendar.taskModal.skippedSuccess', 'Task marked as skipped.'));
      } else if (activeAction === 'reschedule') {
        updated = await cropPlanningService.rescheduleTask(task.scheduleTaskId, {
          date: rescheduleDate,
          reason: reason.trim() || null,
        });
        setSuccessMsg(t('cropCalendar.taskModal.rescheduledSuccess', 'Task rescheduled and marked as postponed.'));
      } else if (activeAction === 'observation') {
        updated = await cropPlanningService.addTaskObservation(task.scheduleTaskId, {
          observation: observation.trim(),
        });
        setSuccessMsg(t('cropCalendar.taskModal.observationSuccess', 'Observation saved.'));
      }

      if (onUpdated) onUpdated(updated);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t('cropCalendar.taskModal.actionFailed', 'Failed to update schedule task. Please try again.')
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
      aria-labelledby="sched-task-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="agri-modal-dialog agri-modal-dialog--md">
        <div className="agri-modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 id="sched-task-detail-title" className="agri-modal-title" style={{ margin: 0 }}>
                {task.title}
              </h3>
              <StatusBadge variant={task.statusVariant || 'info'}>
                {translateStatus(task.status, t)}
              </StatusBadge>
              {task.offsetLabel && (
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', backgroundColor: '#f1f5f9', color: '#334155' }}>
                  {task.offsetLabel}
                </span>
              )}
            </div>
            <p className="agri-modal-subtitle" style={{ marginTop: '0.3rem' }}>
              {translateCrop(task.crop, t)}
              {task.variety ? ` – ${translateVariety(task.variety, t)}` : ''} • {formatFieldName(task.fieldName, t)}
              {task.farmName ? ` (${t(`farms.demoNames.${task.farmId}`, task.farmName)})` : ''}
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

        <div className="agri-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Conditional Treatment Notice */}
          {task.isConditional && (
            <div
              style={{
                padding: '0.75rem',
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '8px',
                color: '#92400e',
                fontSize: '0.825rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.5rem',
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>{t('cropCalendar.taskModal.conditionalNoticeTitle', 'Conditional Task (Not Mandatory)')}:</strong>{' '}
                {task.conditionTrigger || t('cropCalendar.taskModal.conditionalNoticeFallback', 'Apply only if field scouting confirms the target condition.')}
              </div>
            </div>
          )}

          {/* Core Agronomic Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.825rem' }}>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{t('cropCalendar.taskModal.plannedDate', 'Planned Date')}</div>
              <div style={{ fontWeight: 600, color: '#0f172a' }}>{task.displayDate || task.date || '—'}</div>
            </div>
            {task.stage && (
              <div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{t('crops.currentStage', 'Growth Stage')}</div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{translateStage(task.stage, t)}</div>
              </div>
            )}
            {task.activityType && (
              <div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{t('activities.type', 'Activity Type')}</div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{task.activityType}</div>
              </div>
            )}
            {task.actualCompletionDate && (
              <div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{t('cropCalendar.taskModal.completedOn', 'Completed On')}</div>
                <div style={{ fontWeight: 600, color: '#15803d' }}>{task.actualCompletionDate}</div>
              </div>
            )}
          </div>

          {task.description && (
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#334155', lineHeight: 1.5 }}>{task.description}</p>
          )}

          {/* Inputs, Weather, Safety, Source */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.825rem' }}>
            {(task.recommendedMaterial || task.recommendedQuantity != null) && (
              <div>
                <strong>{t('cropCalendar.recommendedInput', 'Recommended Input')}:</strong>{' '}
                {task.recommendedMaterial || ''}
                {task.recommendedQuantity != null ? ` (${task.recommendedQuantity} ${task.quantityUnit || ''})` : ''}
                {task.applicationMethod ? ` • ${task.applicationMethod}` : ''}
              </div>
            )}
            {task.weatherAdvisoryNote && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369a1' }}>
                <CloudRain size={14} aria-hidden="true" />
                <span><strong>{t('cropCalendar.weatherNote', 'Weather Note')}:</strong> {task.weatherAdvisoryNote}</span>
              </div>
            )}
            {task.safetyPrecautions && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#991b1b' }}>
                <ShieldAlert size={14} aria-hidden="true" />
                <span>
                  <strong>{t('cropCalendar.safetyNote', 'Safety')}:</strong> {task.safetyPrecautions}
                  {task.preHarvestIntervalDays ? ` (PHI: ${task.preHarvestIntervalDays} ${t('units.days', 'days')})` : ''}
                </span>
              </div>
            )}
            {task.sourceCitation && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569' }}>
                <BookOpen size={14} aria-hidden="true" />
                <span><strong>{t('recommendations.sourceLabel', 'Source')}:</strong> {task.sourceCitation}</span>
              </div>
            )}
            {task.farmerObservation && (
              <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#f1f5f9', borderRadius: '6px', color: '#1e293b' }}>
                <strong>{t('cropCalendar.taskModal.recordedObservation', 'Observation')}:</strong> {task.farmerObservation}
              </div>
            )}
            {(task.offsetLabel || task.preHarvestIntervalDays != null) && (
              <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#475569', fontSize: '0.78rem' }}>
                <strong>{t('cropCalendar.taskModal.farmerGuideTitle', 'Quick Guide')}:</strong>{' '}
                {task.referenceEvent === 'DAT' && t('cropCalendar.taskModal.datHelper', 'DAT = Days After Transplanting seedlings into the main field.')}
                {task.referenceEvent === 'DAS' && t('cropCalendar.taskModal.dasHelper', 'DAS = Days After Sowing seed in the field.')}
                {task.referenceEvent === 'PRE_PLANTING' && t('cropCalendar.taskModal.prePlantingHelper', 'Pre-planting = Complete before sowing or transplanting.')}
                {task.preHarvestIntervalDays != null && (
                  <span>
                    {' '}{t('cropCalendar.taskModal.phiHelper', 'PHI ({{days}} days) = Minimum waiting period between application and harvest.', { days: task.preHarvestIntervalDays })}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Linked Record Navigation */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.65rem' }}>
            <Button variant="ghost" size="sm" icon={<Sprout size={14} />} onClick={() => navigateToCrop(navigate, task.cropId, task.fieldId)}>
              {t('crops.cropDetails', 'Crop')}
            </Button>
            <Button variant="ghost" size="sm" icon={<Grid3X3 size={14} />} onClick={() => navigateToField(navigate, task.fieldId, task.farmId)}>
              {t('fields.fieldName', 'Field')}
            </Button>
            {task.farmId && (
              <Button variant="ghost" size="sm" onClick={() => navigateToFarm(navigate, task.farmId)}>
                {t('farms.farmName', 'Farm')}
              </Button>
            )}
            {task.linkedActivityId && (
              <Button variant="ghost" size="sm" icon={<Activity size={14} />} onClick={() => navigateToActivity(navigate, task.linkedActivityId, task.fieldId)}>
                {t('cropCalendar.viewActivity', 'Activity')}
              </Button>
            )}
            {task.linkedIrrigationId && (
              <Button variant="ghost" size="sm" icon={<Droplets size={14} />} onClick={() => navigateToIrrigation(navigate, task.linkedIrrigationId, task.fieldId)}>
                {t('cropCalendar.viewIrrigation', 'Irrigation')}
              </Button>
            )}
          </div>

          {/* Action Selector Tabs */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <Button
                type="button"
                variant={activeAction === 'complete' ? 'primary' : 'outline'}
                size="sm"
                icon={<CheckCircle2 size={14} />}
                disabled={isCompleted}
                onClick={() => { setActiveAction('complete'); setError(null); setSuccessMsg(null); }}
              >
                {t('cropCalendar.taskModal.actionComplete', 'Mark Completed')}
              </Button>
              <Button
                type="button"
                variant={activeAction === 'reschedule' ? 'primary' : 'outline'}
                size="sm"
                icon={<CalendarClock size={14} />}
                disabled={isCompleted}
                onClick={() => { setActiveAction('reschedule'); setError(null); setSuccessMsg(null); }}
              >
                {t('cropCalendar.taskModal.actionReschedule', 'Reschedule')}
              </Button>
              <Button
                type="button"
                variant={activeAction === 'skip' ? 'primary' : 'outline'}
                size="sm"
                icon={<SkipForward size={14} />}
                disabled={isCompleted || isSkipped}
                onClick={() => { setActiveAction('skip'); setError(null); setSuccessMsg(null); }}
              >
                {t('cropCalendar.taskModal.actionSkip', 'Skip')}
              </Button>
              <Button
                type="button"
                variant={activeAction === 'observation' ? 'primary' : 'outline'}
                size="sm"
                icon={<MessageSquarePlus size={14} />}
                onClick={() => { setActiveAction('observation'); setError(null); setSuccessMsg(null); }}
              >
                {t('cropCalendar.taskModal.actionObservation', 'Observation')}
              </Button>
            </div>

            {error && (
              <div className="agri-alert agri-alert--error" style={{ padding: '0.65rem', fontSize: '0.825rem', marginBottom: '0.75rem' }}>
                <AlertTriangle size={15} />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="agri-alert agri-alert--success" style={{ padding: '0.65rem', fontSize: '0.825rem', marginBottom: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={15} />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleActionSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {activeAction === 'complete' && (
                <>
                  <div className="agri-form-group">
                    <label htmlFor="task-complete-date" className="agri-form-label">
                      {t('cropCalendar.taskModal.completionDate', 'Completion Date')}
                    </label>
                    <input
                      id="task-complete-date"
                      type="date"
                      className="agri-form-input"
                      value={completionDate}
                      onChange={(e) => setCompletionDate(e.target.value)}
                    />
                  </div>
                  {isIrrigation && (
                    <div className="agri-form-grid agri-form-grid--2">
                      <div className="agri-form-group">
                        <label htmlFor="task-irr-duration" className="agri-form-label">
                          {t('cropCalendar.taskModal.durationMinutes', 'Duration (minutes, optional)')}
                        </label>
                        <input
                          id="task-irr-duration"
                          type="number"
                          min="1"
                          className="agri-form-input"
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(e.target.value)}
                          placeholder="e.g. 45"
                        />
                      </div>
                      <div className="agri-form-group">
                        <label htmlFor="task-irr-volume" className="agri-form-label">
                          {t('cropCalendar.taskModal.waterVolume', 'Water Volume (L, optional)')}
                        </label>
                        <input
                          id="task-irr-volume"
                          type="number"
                          min="1"
                          step="0.1"
                          className="agri-form-input"
                          value={waterVolumeLitres}
                          onChange={(e) => setWaterVolumeLitres(e.target.value)}
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                  )}
                  <div className="agri-form-group">
                    <label htmlFor="task-complete-obs" className="agri-form-label">
                      {t('cropCalendar.taskModal.observationOptional', 'Field Observation (optional)')}
                    </label>
                    <textarea
                      id="task-complete-obs"
                      rows={2}
                      className="agri-form-input"
                      value={observation}
                      onChange={(e) => setObservation(e.target.value)}
                      placeholder={t('cropCalendar.taskModal.observationPlaceholder', 'Notes on crop stage, input applied, or field condition...')}
                    />
                  </div>
                </>
              )}

              {activeAction === 'reschedule' && (
                <>
                  <div className="agri-form-group">
                    <label htmlFor="task-resched-date" className="agri-form-label">
                      {t('cropCalendar.taskModal.newPlannedDate', 'New Planned Date')} *
                    </label>
                    <input
                      id="task-resched-date"
                      type="date"
                      className="agri-form-input"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                    />
                  </div>
                  <div className="agri-form-group">
                    <label htmlFor="task-resched-reason" className="agri-form-label">
                      {t('cropCalendar.taskModal.reasonOptional', 'Reason (optional)')}
                    </label>
                    <input
                      id="task-resched-reason"
                      type="text"
                      className="agri-form-input"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={t('cropCalendar.taskModal.rescheduleReasonPlaceholder', 'e.g. Delayed due to rain')}
                    />
                  </div>
                </>
              )}

              {activeAction === 'skip' && (
                <div className="agri-form-group">
                  <label htmlFor="task-skip-reason" className="agri-form-label">
                    {t('cropCalendar.taskModal.skipReason', 'Skip Reason (optional)')}
                  </label>
                  <input
                    id="task-skip-reason"
                    type="text"
                    className="agri-form-input"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={t('cropCalendar.taskModal.skipReasonPlaceholder', 'e.g. No pest threshold reached')}
                  />
                </div>
              )}

              {activeAction === 'observation' && (
                <div className="agri-form-group">
                  <label htmlFor="task-obs-text" className="agri-form-label">
                    {t('cropCalendar.taskModal.recordedObservation', 'Observation')} *
                  </label>
                  <textarea
                    id="task-obs-text"
                    rows={3}
                    className="agri-form-input"
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder={t('cropCalendar.taskModal.observationPlaceholder', 'Notes on crop stage, input applied, or field condition...')}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                  {t('common.close', 'Close')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting || (activeAction === 'complete' && isCompleted) || (activeAction === 'reschedule' && isCompleted) || (activeAction === 'skip' && (isCompleted || isSkipped))}
                  icon={isSubmitting ? <Loader2 size={14} className="animate-spin" /> : undefined}
                >
                  {isSubmitting
                    ? t('common.saving', 'Saving...')
                    : t('cropCalendar.taskModal.submitAction', 'Save Update')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
