import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Sprout, ArrowRight, AlertCircle } from 'lucide-react';
import { StatusBadge } from '../common';
import {
  translateCrop,
  translateVariety,
  translateStatus,
  formatFieldName,
} from '../../utils/displayLabels';

/**
 * UpcomingCropTasksCard component
 * Displays upcoming and due crop lifecycle schedule tasks on the Dashboard,
 * linking directly to the corresponding Crop Calendar task detail view.
 */
export default function UpcomingCropTasksCard({ tasks = [] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const visibleTasks = tasks.slice(0, 6);

  return (
    <div className="agri-dash-card">
      <div className="agri-dash-card__header">
        <div>
          <h3 className="agri-dash-card__title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Calendar size={18} className="text-primary" aria-hidden="true" />
            <span>{t('dashboard.upcomingCropTasks.title', 'Upcoming Crop Lifecycle Tasks')}</span>
          </h3>
          <p className="agri-dash-card__subtitle">
            {t('dashboard.upcomingCropTasks.subtitle', 'Due today and over the next 7 days from active crop calendars')}
          </p>
        </div>
        <Link to="/crop-calendar" className="agri-dash-card__link">
          {t('dashboard.viewCalendar', 'Open Calendar')}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="agri-dash-empty-box" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--slate-500)' }}>
          <Sprout size={24} style={{ margin: '0 auto 0.4rem', opacity: 0.6 }} aria-hidden="true" />
          <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
            {t('dashboard.upcomingCropTasks.empty', 'No crop lifecycle tasks due in the next 7 days.')}
          </p>
          <Link to="/recommendations" className="agri-dash-card__link" style={{ justifyContent: 'center' }}>
            {t('recommendations.smartTitle', 'Smart Crop Recommendations')}
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="agri-dash-list">
          {visibleTasks.map((task) => {
            const targetUrl = task.fieldId
              ? `/crop-calendar?taskId=${encodeURIComponent(task.scheduleTaskId)}&fieldId=${encodeURIComponent(task.fieldId)}`
              : `/crop-calendar?taskId=${encodeURIComponent(task.scheduleTaskId)}`;

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => navigate(targetUrl)}
                className="agri-dash-list-item"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--slate-100)',
                  padding: '0.65rem 0.25rem',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--slate-800)' }}>
                      {task.title}
                    </span>
                    {task.offsetLabel && (
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.1rem 0.4rem', borderRadius: '999px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                        {task.offsetLabel}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)', marginTop: '0.2rem' }}>
                    {translateCrop(task.crop, t)}
                    {task.variety ? ` (${translateVariety(task.variety, t)})` : ''} • {formatFieldName(task.fieldName, t)} • {task.date}
                  </div>
                  {task.isConditional && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#b45309', marginTop: '0.2rem' }}>
                      <AlertCircle size={12} aria-hidden="true" />
                      <span>{t('cropCalendar.taskModal.conditionalShort', 'Conditional — apply only if needed')}</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                  <StatusBadge variant={task.statusVariant || 'info'}>
                    {translateStatus(task.status, t)}
                  </StatusBadge>
                  <ArrowRight size={14} style={{ color: 'var(--slate-400)' }} aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
