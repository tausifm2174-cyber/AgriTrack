import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CloudRain, Thermometer, Wind, Info, AlertTriangle, Clock } from 'lucide-react';
import { StatusBadge } from '../common';

const STALE_THRESHOLD_MS = 60 * 60 * 1000; // 60 minutes

/**
 * WeatherPlanningBanner component
 * Displays live farm weather context (when available), explicit status
 * (loaded, empty, error, loading, cached/stale), and schedule-level weather advisory notes
 * without automatically altering verified agronomic schedules.
 */
export default function WeatherPlanningBanner({
  weather = null,
  weatherStatus = 'idle',
  farmName = '',
  weatherTasks = [],
}) {
  const { t } = useTranslation();
  const [renderedAtMs] = useState(() => Date.now());

  if (weatherStatus === 'idle' && !weather && (!weatherTasks || weatherTasks.length === 0)) {
    return null;
  }

  const hasValidObservedAt = Boolean(weather?.observedAt && !Number.isNaN(Date.parse(weather.observedAt)));
  const isStale = hasValidObservedAt
    ? renderedAtMs - Date.parse(weather.observedAt) > STALE_THRESHOLD_MS
    : false;
  const isCached = Boolean(weather?.cached);

  const windDisplay =
    weather?.windSpeedKmh != null
      ? `${weather.windSpeedKmh} km/h`
      : weather?.windSpeed || null;

  return (
    <section
      aria-label={t('cropCalendar.weatherPlanning.title', 'Weather-Aware Planning')}
      style={{
        backgroundColor: weatherStatus === 'error' ? '#fffbeb' : '#f0f9ff',
        border: weatherStatus === 'error' ? '1px solid #fde68a' : '1px solid #bae6fd',
        borderRadius: '10px',
        padding: '0.85rem 1.1rem',
        marginBottom: '1rem',
        fontSize: '0.825rem',
        color: weatherStatus === 'error' ? '#92400e' : '#0c4a6e',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
          {weatherStatus === 'error' ? (
            <AlertTriangle size={16} aria-hidden="true" />
          ) : (
            <CloudRain size={16} aria-hidden="true" />
          )}
          <span>
            {t('cropCalendar.weatherPlanning.title', 'Weather-Aware Planning')}
            {farmName ? ` — ${farmName}` : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          {weatherStatus === 'loaded' && isCached && (
            <StatusBadge variant="neutral">
              {t('cropCalendar.weatherPlanning.cached', 'Cached')}
            </StatusBadge>
          )}
          {weatherStatus === 'loaded' && isStale && (
            <StatusBadge variant="warning">
              {t('cropCalendar.weatherPlanning.stale', 'Stale')}
            </StatusBadge>
          )}
          <StatusBadge variant="info">
            {t('cropCalendar.weatherPlanning.advisoryOnly', 'Advisory Only')}
          </StatusBadge>
        </div>
      </div>

      {weatherStatus === 'loading' && (
        <p style={{ margin: '0 0 0.45rem 0', color: '#0369a1' }}>
          {t('cropCalendar.weatherPlanning.loading', 'Loading farm weather conditions...')}
        </p>
      )}

      {weatherStatus === 'loaded' && weather && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: weatherTasks.length > 0 ? '0.55rem' : '0.3rem' }}>
          {weather.temperature != null && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
              <Thermometer size={14} aria-hidden="true" />
              {weather.temperature}°C {weather.condition ? `(${weather.condition})` : ''}
            </span>
          )}
          {weather.humidity != null && (
            <span>{t('weather.humidity', 'Humidity')}: <strong>{weather.humidity}%</strong></span>
          )}
          {windDisplay && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <Wind size={13} aria-hidden="true" />
              {t('weather.wind', 'Wind')}: <strong>{windDisplay}</strong>
            </span>
          )}
          {weather.lastUpdated && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#475569', fontSize: '0.75rem' }}>
              <Clock size={12} aria-hidden="true" />
              {t('cropCalendar.weatherPlanning.lastUpdated', 'Last updated')}: {weather.lastUpdated}
            </span>
          )}
        </div>
      )}

      {weatherStatus === 'error' && (
        <p style={{ margin: '0 0 0.45rem 0', color: '#92400e', fontWeight: 500 }}>
          {t('cropCalendar.weatherPlanning.unavailableError', 'Live farm weather could not be loaded (weather service unavailable). Check local conditions before spraying or irrigating.')}
        </p>
      )}

      {weatherStatus === 'empty' && (
        <p style={{ margin: '0 0 0.45rem 0', color: '#0369a1' }}>
          {t('cropCalendar.weatherPlanning.noData', 'No weather data recorded for this farm yet. Check local conditions before spraying or irrigating.')}
        </p>
      )}

      {weatherTasks.length > 0 && (
        <ul style={{ margin: '0.25rem 0 0.35rem 0', paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          {weatherTasks.slice(0, 3).map((tsk) => (
            <li key={tsk.id}>
              <strong>{tsk.title}</strong> ({tsk.plannedDate}): {tsk.weatherAdvisoryNote}
            </li>
          ))}
        </ul>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: weatherStatus === 'error' ? '#b45309' : '#0369a1', marginTop: '0.25rem' }}>
        <Info size={13} aria-hidden="true" />
        <span>
          {t('cropCalendar.weatherPlanning.disclaimer', 'Weather alerts are informational and do not automatically modify your crop schedule dates.')}
        </span>
      </div>
    </section>
  );
}
