import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Sprout, Calendar, CheckCircle2, Clock, AlertTriangle, SkipForward, CalendarClock, FlaskConical } from 'lucide-react';
import { StatusBadge } from '../common';
import { translateCrop, translateVariety, translateStage, formatFieldName } from '../../utils/displayLabels';

/**
 * LifecycleProgressCard component
 * Displays crop growth-stage progress and accurate task status breakdown
 * (Completed, Upcoming, Overdue, Postponed, Skipped) for generated schedules.
 * Supports switching between multiple active schedules cleanly.
 */
export default function LifecycleProgressCard({ schedules = [], selectedScheduleId, onSelectSchedule }) {
  const { t } = useTranslation();
  const [localSelectedId, setLocalSelectedId] = useState('');

  const validSchedules = Array.isArray(schedules) ? schedules : [];
  const effectiveId = selectedScheduleId || localSelectedId || (validSchedules[0]?.id ? String(validSchedules[0].id) : '');
  const activeSchedule = validSchedules.find((s) => String(s.id) === String(effectiveId)) || validSchedules[0] || null;

  const handleSelectChange = (val) => {
    setLocalSelectedId(val);
    if (onSelectSchedule) onSelectSchedule(val);
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const tasks = useMemo(() => (Array.isArray(activeSchedule?.tasks) ? activeSchedule.tasks : []), [activeSchedule]);

  const stats = useMemo(() => {
    let completed = 0;
    let skipped = 0;
    let postponed = 0;
    let overdue = 0;
    let upcoming = 0;

    tasks.forEach((tsk) => {
      const st = String(tsk.status || 'PENDING').toUpperCase();
      if (st === 'COMPLETED') completed += 1;
      else if (st === 'SKIPPED') skipped += 1;
      else if (st === 'POSTPONED') postponed += 1;
      else if (st === 'OVERDUE' || (tsk.plannedDate && tsk.plannedDate < todayIso)) overdue += 1;
      else upcoming += 1;
    });

    const total = tasks.length;
    const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Group growth stages chronologically by first task appearance
    const stageOrder = [];
    const stageMap = {};
    tasks.forEach((tsk) => {
      const stg = tsk.growthStageName || t('cropCalendar.lifecycle.generalStage', 'Field Operations');
      if (!stageMap[stg]) {
        stageMap[stg] = { name: stg, total: 0, completed: 0 };
        stageOrder.push(stageMap[stg]);
      }
      stageMap[stg].total += 1;
      if (String(tsk.status || '').toUpperCase() === 'COMPLETED') {
        stageMap[stg].completed += 1;
      }
    });

    return { total, completed, skipped, postponed, overdue, upcoming, progressPct, stages: stageOrder };
  }, [tasks, todayIso, t]);

  if (!activeSchedule) {
    return null;
  }

  const refType = String(activeSchedule.referenceEventType || 'DAS').toUpperCase();
  const refExplanation = refType === 'DAT'
    ? t('cropCalendar.lifecycle.datShort', 'DAT (Days After Transplanting)')
    : t('cropCalendar.lifecycle.dasShort', 'DAS (Days After Sowing)');

  return (
    <section
      aria-label={t('cropCalendar.lifecycle.title', 'Crop Lifecycle Progress')}
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1.1rem 1.25rem',
        marginBottom: '1rem',
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.85rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Sprout size={18} className="text-primary" aria-hidden="true" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
              {translateCrop(activeSchedule.cropName, t)}
              {activeSchedule.varietyName ? ` – ${translateVariety(activeSchedule.varietyName, t)}` : ''}
            </h3>
            <StatusBadge variant="info">{refType}</StatusBadge>
            <StatusBadge variant={activeSchedule.soilTestAvailable ? 'success' : 'warning'}>
              <FlaskConical size={11} style={{ marginRight: '0.25rem' }} aria-hidden="true" />
              {activeSchedule.soilTestAvailable
                ? t('cropCalendar.lifecycle.soilTested', 'Soil Test Recorded')
                : t('cropCalendar.lifecycle.baselineSchedule', 'Baseline Schedule (No Soil Test)')}
            </StatusBadge>
          </div>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem', color: '#475569' }}>
            {formatFieldName(activeSchedule.fieldName, t)} • {refExplanation} •{' '}
            <Calendar size={12} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" />{' '}
            {t('cropCalendar.lifecycle.planted', 'Planting')}: <strong>{activeSchedule.plantingDate}</strong>
            {activeSchedule.expectedHarvestStart && activeSchedule.expectedHarvestEnd && (
              <>
                {' '}• {t('recommendations.expectedHarvestWindow', 'Expected Harvest Window')}:{' '}
                <strong>{activeSchedule.expectedHarvestStart} – {activeSchedule.expectedHarvestEnd}</strong>
              </>
            )}
          </p>
        </div>

        {schedules.length > 1 && (
          <div style={{ minWidth: '220px' }}>
            <label htmlFor="lifecycle-schedule-select" className="sr-only">
              {t('cropCalendar.lifecycle.selectSchedule', 'Select Crop Schedule')}
            </label>
            <select
              id="lifecycle-schedule-select"
              className="agri-cal-filter-select"
              value={String(activeSchedule.id)}
              onChange={(e) => handleSelectChange(e.target.value)}
            >
              {schedules.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {translateCrop(s.cropName, t)} ({translateVariety(s.varietyName, t) || s.referenceEventType}) — {formatFieldName(s.fieldName, t)} ({s.plantingDate})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
          <span>{t('cropCalendar.lifecycle.completionProgress', 'Task Completion Progress')}</span>
          <span>
            {stats.completed} / {stats.total} ({stats.progressPct}%)
          </span>
        </div>
        <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${stats.progressPct}%`,
              height: '100%',
              backgroundColor: '#16a34a',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>

      {/* Status Breakdown Counters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <div style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#166534', fontWeight: 600 }}>
            <CheckCircle2 size={13} aria-hidden="true" />
            <span>{t('status.completed', 'Completed')}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#14532d', marginTop: '0.1rem' }}>{stats.completed}</div>
        </div>

        <div style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#1d4ed8', fontWeight: 600 }}>
            <Clock size={13} aria-hidden="true" />
            <span>{t('status.upcoming', 'Upcoming')}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e3a8a', marginTop: '0.1rem' }}>{stats.upcoming}</div>
        </div>

        <div style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#b91c1c', fontWeight: 600 }}>
            <AlertTriangle size={13} aria-hidden="true" />
            <span>{t('status.overdue', 'Overdue')}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#7f1d1d', marginTop: '0.1rem' }}>{stats.overdue}</div>
        </div>

        <div style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#334155', fontWeight: 600 }}>
            <CalendarClock size={13} aria-hidden="true" />
            <span>{t('status.postponed', 'Postponed')}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginTop: '0.1rem' }}>{stats.postponed}</div>
        </div>

        <div style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.78rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#64748b', fontWeight: 600 }}>
            <SkipForward size={13} aria-hidden="true" />
            <span>{t('status.skipped', 'Skipped')}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#475569', marginTop: '0.1rem' }}>{stats.skipped}</div>
        </div>
      </div>

      {/* Growth-Stage Progress Pills */}
      {stats.stages.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginRight: '0.2rem' }}>
            {t('cropCalendar.lifecycle.growthStages', 'Growth Stages')}:
          </span>
          {stats.stages.map((stg) => {
            const done = stg.completed === stg.total && stg.total > 0;
            return (
              <span
                key={stg.name}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  border: done ? '1px solid #86efac' : '1px solid #e2e8f0',
                  backgroundColor: done ? '#f0fdf4' : '#f8fafc',
                  color: done ? '#166534' : '#334155',
                  fontWeight: 600,
                }}
              >
                {translateStage(stg.name, t)} ({stg.completed}/{stg.total})
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
