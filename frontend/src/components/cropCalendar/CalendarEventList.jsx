import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Sprout, Grid3X3, ArrowRight, Droplets, Activity, AlertCircle } from 'lucide-react';
import { StatusBadge, Button, EmptyState } from '../common';
import {
  navigateToCrop,
  navigateToField,
  navigateToFarm,
  navigateToActivity,
  navigateToIrrigation,
} from '../../utils/navigation';
import {
  translateCrop,
  translateVariety,
  translateStage,
  translateStatus,
  formatFieldName,
} from '../../utils/displayLabels';

/**
 * CalendarEventList component
 * Displays upcoming crop milestones and scheduled agronomic tasks.
 *
 * @param {Object} props
 * @param {Array} props.events - List of milestone events
 * @param {string} [props.selectedDate] - Currently filtered date if any
 * @param {Function} [props.onClearDateFilter] - Callback to clear selected date
 */
export default function CalendarEventList({
  events = [],
  selectedDate = '',
  onClearDateFilter,
  onSelectTask,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="agri-cal-list-section">
      <div className="agri-cal-list-header">
        <div>
          <h3 className="agri-cal-list-title">{t('cropCalendar.timeline', 'Upcoming Crop Milestones')}</h3>
          <p className="agri-cal-list-subtitle">
            {selectedDate
              ? `${t('cropCalendar.milestoneName', 'Showing scheduled activities for')} ${selectedDate}`
              : t('cropCalendar.subtitle', 'Chronological timeline of crop lifecycle stages and field management activities')}
          </p>
        </div>

        {selectedDate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearDateFilter}
          >
            {t('common.all', 'Show All Dates')}
          </Button>
        )}
      </div>

      {events.length === 0 ? (
        <div className="agri-cal-list-empty">
          <EmptyState
            icon={<Calendar size={36} aria-hidden="true" />}
            title={t('common.noData', 'No milestones scheduled')}
            description={t('common.noData', 'No agronomic events match the currently selected date or filters.')}
            action={
              selectedDate && (
                <Button variant="outline" size="sm" onClick={onClearDateFilter}>
                  {t('common.viewDetails', 'View All Scheduled Milestones')}
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="agri-cal-events-stack">
          {events.map((event) => {
            let typeColorClass = 'agri-cal-event-pill--green';
            if (event.eventType === 'irrigation') typeColorClass = 'agri-cal-event-pill--blue';
            if (event.eventType === 'harvest') typeColorClass = 'agri-cal-event-pill--purple';
            if (event.eventType === 'fertilizer') typeColorClass = 'agri-cal-event-pill--amber';
            if (event.eventType === 'crop_protection') typeColorClass = 'agri-cal-event-pill--red';

            return (
              <article key={event.id} className="agri-cal-event-card">
                {/* Left Date Column */}
                <div className="agri-cal-event-card__date-col">
                  <div className="agri-cal-event-card__badge-date">
                    <Clock size={13} aria-hidden="true" />
                    <span>{event.displayDate || event.date}</span>
                  </div>
                  <span className={`agri-cal-event-pill ${typeColorClass}`}>
                    {event.category || event.eventType}
                  </span>
                  {event.offsetLabel && (
                    <span className="agri-cal-event-card__offset" style={{ fontSize: '0.75rem', color: '#4b5563', fontWeight: 600 }}>
                      {event.offsetLabel}
                    </span>
                  )}
                </div>

                {/* Center Content */}
                <div className="agri-cal-event-card__main">
                  <div className="agri-cal-event-card__title-row">
                    <h4 className="agri-cal-event-card__title">{event.title}</h4>
                    <StatusBadge variant={event.statusVariant || 'info'}>
                      {translateStatus(event.status, t)}
                    </StatusBadge>
                  </div>

                  {/* Field & Crop Subtitle */}
                  <div className="agri-cal-event-card__context">
                    <button
                      type="button"
                      className="agri-cal-event-card__field"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => navigateToField(navigate, event.fieldId, event.farmId)}
                    >
                      <Grid3X3 size={13} aria-hidden="true" />
                      <strong>{formatFieldName(event.fieldName, t)}</strong>
                    </button>
                    {event.farmName && (
                      <button
                        type="button"
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#6b7280', fontSize: 'inherit' }}
                        onClick={() => navigateToFarm(navigate, event.farmId)}
                      >
                        ({t(`farms.demoNames.${event.farmId}`, event.farmName)})
                      </button>
                    )}
                    <span className="agri-cal-event-card__dot">•</span>
                    <button
                      type="button"
                      className="agri-cal-event-card__crop"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                      onClick={() => navigateToCrop(navigate, event.cropId, event.fieldId)}
                    >
                      <Sprout size={13} className="text-primary" aria-hidden="true" />
                      <span>{translateCrop(event.crop, t)} {event.variety ? `– ${translateVariety(event.variety, t)}` : ''}</span>
                    </button>
                    {event.stage && (
                      <>
                        <span className="agri-cal-event-card__dot">•</span>
                        <span className="agri-cal-event-card__stage">
                          {t('crops.currentStage', 'Stage')}: <strong>{translateStage(event.stage, t)}</strong>
                        </span>
                      </>
                    )}
                  </div>

                  {/* Description */}
                  {event.description && (
                    <p className="agri-cal-event-card__desc">{event.description}</p>
                  )}

                  {/* Schedule task agronomic metadata */}
                  {event.isScheduleTask && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.4rem', fontSize: '0.8rem', color: '#374151' }}>
                      {(event.recommendedMaterial || event.recommendedQuantity != null) && (
                        <div>
                          <strong>{t('cropCalendar.recommendedInput', 'Recommended Input')}:</strong>{' '}
                          {event.recommendedMaterial || ''}
                          {event.recommendedQuantity != null ? ` (${event.recommendedQuantity} ${event.quantityUnit || ''})` : ''}
                          {event.applicationMethod ? ` • ${event.applicationMethod}` : ''}
                        </div>
                      )}
                      {event.conditionTrigger && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#b45309' }}>
                          <AlertCircle size={13} aria-hidden="true" />
                          <span>
                            <strong>{t('cropCalendar.conditionalTrigger', 'Condition')}:</strong> {event.conditionTrigger}
                          </span>
                        </div>
                      )}
                      {event.weatherAdvisoryNote && (
                        <div style={{ color: '#0369a1' }}>
                          <strong>{t('cropCalendar.weatherNote', 'Weather Note')}:</strong> {event.weatherAdvisoryNote}
                        </div>
                      )}
                      {event.safetyPrecautions && (
                        <div style={{ color: '#991b1b' }}>
                          <strong>{t('cropCalendar.safetyNote', 'Safety')}:</strong> {event.safetyPrecautions}
                          {event.preHarvestIntervalDays ? ` (PHI: ${event.preHarvestIntervalDays}d)` : ''}
                        </div>
                      )}
                      {event.sourceCitation && (
                        <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                          {t('recommendations.sourceLabel', 'Source')}: {event.sourceCitation}
                        </div>
                      )}
                      {event.farmerObservation && (
                        <div style={{ color: '#1e293b', fontSize: '0.775rem', backgroundColor: '#f1f5f9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                          <strong>{t('cropCalendar.taskModal.recordedObservation', 'Observation')}:</strong> {event.farmerObservation}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Action Button */}
                <div className="agri-cal-event-card__action" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                  {event.isScheduleTask && onSelectTask && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectTask(event)}
                    >
                      {t('cropCalendar.taskModal.manageTask', 'Manage Task')}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<ArrowRight size={14} aria-hidden="true" />}
                    onClick={() => navigateToCrop(navigate, event.cropId, event.fieldId)}
                  >
                    {t('crops.cropDetails', 'Crop Details')}
                  </Button>
                  {event.linkedActivityId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Activity size={14} aria-hidden="true" />}
                      onClick={() => navigateToActivity(navigate, event.linkedActivityId, event.fieldId)}
                    >
                      {t('cropCalendar.viewActivity', 'Activity')}
                    </Button>
                  )}
                  {event.linkedIrrigationId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Droplets size={14} aria-hidden="true" />}
                      onClick={() => navigateToIrrigation(navigate, event.linkedIrrigationId, event.fieldId)}
                    >
                      {t('cropCalendar.viewIrrigation', 'Irrigation')}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
