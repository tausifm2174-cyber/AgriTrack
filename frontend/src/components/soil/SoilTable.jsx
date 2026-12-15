import { useTranslation } from 'react-i18next';
import { Eye, Edit3, FlaskConical, RotateCcw, Warehouse, Droplets } from 'lucide-react';
import SoilStatus from './SoilStatus';
import { Button, EmptyState } from '../common';
import { formatFieldName, translateSoilType, translateDrainage } from '../../utils/displayLabels';

/**
 * SoilTable component (Farmer-Friendly Redesign)
 * Renders soil health records in a structured tabular presentation emphasizing
 * field name, soil type, condition, drainage, and last tested date.
 */
export default function SoilTable({
  records = [],
  onViewDetails,
  onEditRecord,
  onResetFilters,
  isFiltered = false,
}) {
  const { t } = useTranslation();

  if (records.length === 0) {
    return (
      <EmptyState
        icon={<FlaskConical size={32} aria-hidden="true" />}
        title={t('common.noData', 'No soil records found')}
        description={
          isFiltered
            ? t('common.noData', 'No records match the current filter criteria.')
            : t('soil.noRecordsDesc', 'Add soil information for your fields to keep track of soil condition and soil tests.')
        }
        action={
          isFiltered && (
            <Button
              variant="outline"
              icon={<RotateCcw size={15} aria-hidden="true" />}
              onClick={onResetFilters}
            >
              {t('common.clear', 'Reset Filters')}
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className="agri-soil-table-container">
      <table className="agri-soil-table" aria-label={t('soil.title', 'Soil Health Records Table')}>
        <thead>
          <tr>
            <th scope="col">{t('fields.fieldName', 'Field')} & {t('fields.farm', 'Holding')}</th>
            <th scope="col">{t('fields.soilType', 'Soil Type')}</th>
            <th scope="col">{t('soil.soilCondition', 'Soil Condition')}</th>
            <th scope="col">{t('soil.drainage', 'Drainage')}</th>
            <th scope="col">{t('soil.lastTested', 'Last Tested')}</th>
            <th scope="col">{t('soil.advancedDetails', 'Lab Data')}</th>
            <th scope="col" style={{ textAlign: 'right' }}>{t('common.actions', 'Actions')}</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td>
                <div className="agri-soil-field-cell">
                  <span className="agri-soil-field-name">{formatFieldName(r.fieldName, t)}</span>
                  <span className="agri-soil-farm-name">
                    <Warehouse size={12} style={{ display: 'inline', marginRight: '3px' }} aria-hidden="true" />
                    {t(`farms.demoNames.${r.farmId}`, r.farmName || t('common.unassigned', 'Farm'))}
                  </span>
                </div>
              </td>
              <td>
                <span style={{ fontWeight: 500, color: 'var(--slate-800)' }}>
                  {translateSoilType(r.soilType, t)}
                </span>
              </td>
              <td>
                <SoilStatus status={r.status} variant={r.statusVariant} />
              </td>
              <td>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                  <Droplets size={13} style={{ color: 'var(--info-text)' }} aria-hidden="true" />
                  {translateDrainage(r.drainage, t)}
                </span>
              </td>
              <td style={{ fontSize: '0.85rem', color: 'var(--slate-600)' }}>
                {r.testDate || t('soil.notTestedYet', 'Not tested yet')}
              </td>
              <td>
                {r.hasLabData ? (
                  <span className="agri-soil-lab-pill">
                    {r.ph != null ? `${r.ph} pH` : 'NPK Logged'}
                  </span>
                ) : (
                  <span style={{ color: 'var(--slate-400)' }}>—</span>
                )}
              </td>
              <td style={{ textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  {onEditRecord && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Edit3 size={13} aria-hidden="true" />}
                      onClick={() => onEditRecord(r)}
                    >
                      {t('common.edit', 'Edit')}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Eye size={13} aria-hidden="true" />}
                    onClick={() => onViewDetails(r)}
                  >
                    {t('soil.soilReport', 'Details')}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
