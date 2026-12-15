import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Warehouse,
  FlaskConical,
  SlidersHorizontal,
  Droplets,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { translateSoilType } from '../../utils/displayLabels';

/**
 * RecommendationInputPanel component
 * Displays Farm & Field selection, actual field Soil Record summary (with missing param flags),
 * and seasonal/water cultivation inputs.
 */
export default function RecommendationInputPanel({
  inputs,
  onInputChange,
  onFieldSelect,
  farms = [],
  fields = [],
  activeField = null,
  activeSoilRecord = null,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showOverrides, setShowOverrides] = useState(false);

  const availableFields = inputs.farmId
    ? fields.filter((f) => String(f.farmId) === String(inputs.farmId))
    : fields;

  const missingSoilFields = [];
  if (!activeSoilRecord?.ph) missingSoilFields.push(t('soil.ph', 'Soil pH'));
  if (!activeSoilRecord?.nitrogen) missingSoilFields.push(t('soil.nitrogen', 'Nitrogen'));
  if (!activeSoilRecord?.phosphorus) missingSoilFields.push(t('soil.phosphorus', 'Phosphorus'));
  if (!activeSoilRecord?.potassium) missingSoilFields.push(t('soil.potassium', 'Potassium'));

  return (
    <div className="agri-recom-panel-card" role="region" aria-label={t('recommendations.evaluationParams', 'Field & Cultivation Inputs')}>
      <div className="agri-recom-panel-card__header">
        <div className="agri-recom-panel-card__title-group">
          <SlidersHorizontal size={18} className="text-primary" aria-hidden="true" />
          <h2 className="agri-recom-panel-card__title">{t('recommendations.evaluationParams', 'Field & Cultivation Inputs')}</h2>
        </div>
        <span className="agri-recom-panel-card__sub">
          {t('recommendations.autoPopulatedDesc', 'Soil and irrigation details are loaded automatically from your selected field.')}
        </span>
      </div>

      <div className="agri-recom-panel-grid">
        {/* Section 1: Farm & Field */}
        <div className="agri-recom-section">
          <h3 className="agri-recom-section__title">
            <Warehouse size={15} aria-hidden="true" />
            <span>{t('recommendations.targetLocation', 'Farm & Field')}</span>
          </h3>

          <div className="agri-form-grid--2 agri-form-grid">
            <div className="agri-form-group">
              <label htmlFor="recom-farm" className="agri-form-label">
                {t('farms.farm', 'Farm Holding')}
              </label>
              <select
                id="recom-farm"
                name="farmId"
                className="agri-form-select"
                value={inputs.farmId}
                onChange={(e) => onInputChange('farmId', e.target.value)}
              >
                {farms.map((f) => (
                  <option key={f.id} value={String(f.id)}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="agri-form-group">
              <label htmlFor="recom-field" className="agri-form-label">
                {t('recommendations.fieldParcel', 'Field Parcel')}
              </label>
              <select
                id="recom-field"
                name="fieldId"
                className="agri-form-select"
                value={inputs.fieldId}
                onChange={(e) => onFieldSelect(e.target.value)}
              >
                {availableFields.map((f) => (
                  <option key={f.id} value={String(f.id)}>
                    {f.name} ({f.areaAcres || f.area} {t('units.acres', 'Acres')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Recorded Soil Information Banner */}
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.75rem',
              borderRadius: '8px',
              backgroundColor: 'var(--slate-50)',
              border: '1px solid var(--slate-200)',
              fontSize: '0.825rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--slate-800)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <FlaskConical size={14} className="text-primary" />
                {t('recommendations.recordedSoilData', 'Recorded Soil Test Data')}
              </span>
              {activeField && (
                <button
                  type="button"
                  onClick={() => navigate(`/soil?fieldId=${encodeURIComponent(activeField.id)}`)}
                  style={{ background: 'none', border: 'none', color: 'var(--primary-700)', fontWeight: 600, cursor: 'pointer', fontSize: '0.775rem', padding: 0 }}
                >
                  {t('recommendations.updateSoilRecord', 'View / Update Soil Record')}
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.4rem', color: 'var(--slate-700)' }}>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>{t('soil.soilType', 'Soil Type')}: </span>
                <strong>{translateSoilType(activeSoilRecord?.soilType || activeField?.soilType, t) || t('common.unknown', 'Unknown')}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>{t('soil.ph', 'pH')}: </span>
                <strong>{activeSoilRecord?.ph != null ? activeSoilRecord.ph : t('soil.notTestedYet', 'Not tested')}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>N / P / K: </span>
                <strong>
                  {activeSoilRecord?.nitrogen != null ? activeSoilRecord.nitrogen : '—'} /{' '}
                  {activeSoilRecord?.phosphorus != null ? activeSoilRecord.phosphorus : '—'} /{' '}
                  {activeSoilRecord?.potassium != null ? activeSoilRecord.potassium : '—'}
                </strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>{t('soil.lastTested', 'Last Tested')}: </span>
                <strong>{activeSoilRecord?.testDate || t('soil.notTestedYet', 'Not tested yet')}</strong>
              </div>
            </div>

            {missingSoilFields.length > 0 && (
              <div style={{ marginTop: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#b45309', fontSize: '0.775rem' }}>
                <AlertTriangle size={13} />
                <span>
                  {t('recommendations.missingSoilNotice', 'Missing soil parameters: {{params}}. A laboratory soil test is recommended for higher accuracy.', {
                    params: missingSoilFields.join(', '),
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Season & Water Availability */}
        <div className="agri-recom-section">
          <h3 className="agri-recom-section__title">
            <Droplets size={15} aria-hidden="true" />
            <span>{t('recommendations.climateSeason', 'Season & Water Availability')}</span>
          </h3>

          <div className="agri-form-grid--2 agri-form-grid">
            <div className="agri-form-group">
              <label htmlFor="recom-season" className="agri-form-label">
                {t('crops.season', 'Target Season')}
              </label>
              <select
                id="recom-season"
                name="season"
                className="agri-form-select"
                value={inputs.season}
                onChange={(e) => onInputChange('season', e.target.value)}
              >
                <option value="Kharif">{t('crops.seasons.Kharif', 'Kharif (Monsoon)')}</option>
                <option value="Rabi">{t('crops.seasons.Rabi', 'Rabi (Winter)')}</option>
                <option value="Summer">{t('crops.seasons.Summer', 'Summer (Zaid)')}</option>
              </select>
            </div>

            <div className="agri-form-group">
              <label htmlFor="recom-irrigation-avail" className="agri-form-label">
                {t('recommendations.irrigationAvailable', 'Irrigation Available')}
              </label>
              <select
                id="recom-irrigation-avail"
                name="irrigationAvailable"
                className="agri-form-select"
                value={inputs.irrigationAvailable}
                onChange={(e) => onInputChange('irrigationAvailable', e.target.value)}
              >
                <option value="true">{t('common.yes', 'Yes (Irrigated)')}</option>
                <option value="false">{t('recommendations.rainfedOnly', 'No (Rainfed Only)')}</option>
              </select>
            </div>

            <div className="agri-form-group">
              <label htmlFor="recom-water-source" className="agri-form-label">
                {t('recommendations.waterSource', 'Water Source')}
              </label>
              <select
                id="recom-water-source"
                name="waterSource"
                className="agri-form-select"
                value={inputs.waterSource}
                onChange={(e) => onInputChange('waterSource', e.target.value)}
              >
                <option value="Borewell">{t('recommendations.waterBorewell', 'Borewell / Well')}</option>
                <option value="Canal">{t('recommendations.waterCanal', 'Canal / Tank')}</option>
                <option value="Farm Pond">{t('recommendations.waterPond', 'Farm Pond')}</option>
                <option value="Rainfed">{t('irrigation.methods.rainfed', 'Rainfed')}</option>
              </select>
            </div>

            <div className="agri-form-group">
              <label htmlFor="recom-category" className="agri-form-label">
                {t('recommendations.cropCategory', 'Preferred Crop Category')}
              </label>
              <select
                id="recom-category"
                name="preferredCategory"
                className="agri-form-select"
                value={inputs.preferredCategory}
                onChange={(e) => onInputChange('preferredCategory', e.target.value)}
              >
                <option value="ALL">{t('crops.allCrops', 'All Supported Crops')}</option>
                <option value="Vegetable">{t('recommendations.catVegetable', 'Vegetables')}</option>
                <option value="Millet">{t('recommendations.catMillet', 'Millets')}</option>
                <option value="Oilseed">{t('recommendations.catOilseed', 'Oilseeds')}</option>
              </select>
            </div>

            <div className="agri-form-group">
              <label htmlFor="recom-planting-date" className="agri-form-label">
                {t('recommendations.expectedPlantingDate', 'Expected Planting Date')}
              </label>
              <input
                id="recom-planting-date"
                type="date"
                className="agri-form-input"
                value={inputs.expectedPlantingDate}
                onChange={(e) => onInputChange('expectedPlantingDate', e.target.value)}
              />
            </div>

            <div className="agri-form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                type="button"
                className="agri-btn agri-btn--outline agri-btn--sm"
                onClick={() => setShowOverrides((s) => !s)}
                style={{ width: '100%', justifyContent: 'space-between' }}
              >
                <span>{t('recommendations.optionalSoilOverride', 'Optional Soil Overrides')}</span>
                {showOverrides ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>
          </div>

          {showOverrides && (
            <div className="agri-form-grid--2 agri-form-grid" style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--slate-200)' }}>
              <div className="agri-form-group">
                <label htmlFor="recom-ph-ovr" className="agri-form-label">{t('soil.ph', 'Soil pH Override')}</label>
                <input
                  id="recom-ph-ovr"
                  type="number"
                  step="0.1"
                  min="4.0"
                  max="9.5"
                  placeholder={activeSoilRecord?.ph || 'e.g. 6.5'}
                  className="agri-form-input"
                  value={inputs.phOverride}
                  onChange={(e) => onInputChange('phOverride', e.target.value)}
                />
              </div>
              <div className="agri-form-group">
                <label htmlFor="recom-n-ovr" className="agri-form-label">{t('soil.nitrogen', 'Nitrogen (kg/ha)')}</label>
                <input
                  id="recom-n-ovr"
                  type="number"
                  placeholder={activeSoilRecord?.nitrogen || 'e.g. 280'}
                  className="agri-form-input"
                  value={inputs.nitrogenOverride}
                  onChange={(e) => onInputChange('nitrogenOverride', e.target.value)}
                />
              </div>
              <div className="agri-form-group">
                <label htmlFor="recom-p-ovr" className="agri-form-label">{t('soil.phosphorus', 'Phosphorus (kg/ha)')}</label>
                <input
                  id="recom-p-ovr"
                  type="number"
                  placeholder={activeSoilRecord?.phosphorus || 'e.g. 20'}
                  className="agri-form-input"
                  value={inputs.phosphorusOverride}
                  onChange={(e) => onInputChange('phosphorusOverride', e.target.value)}
                />
              </div>
              <div className="agri-form-group">
                <label htmlFor="recom-k-ovr" className="agri-form-label">{t('soil.potassium', 'Potassium (kg/ha)')}</label>
                <input
                  id="recom-k-ovr"
                  type="number"
                  placeholder={activeSoilRecord?.potassium || 'e.g. 200'}
                  className="agri-form-input"
                  value={inputs.potassiumOverride}
                  onChange={(e) => onInputChange('potassiumOverride', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
