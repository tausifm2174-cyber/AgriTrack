import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';
import farmService from '../services/farmService';
import fieldService from '../services/fieldService';
import soilService from '../services/soilService';
import cropService from '../services/cropService';
import advisoryService from '../services/advisoryService';
import cropPlanningService from '../services/cropPlanningService';
import { adaptFarm, adaptField, adaptSoilRecord, adaptAdvisory } from '../utils/adapters';
import { EmptyState, Button } from '../components/common';
import {
  RecommendationHeader,
  RecommendationInputPanel,
  RecommendationSummary,
  RecommendationList,
  AdvisoryCard,
  GenerateCalendarModal,
} from '../components/recommendations';
import '../components/recommendations/recommendations.css';

/**
 * RecommendationsPage (Step 3 — Smart Crop Recommendations & Calendar Generation)
 * Evaluates crop suitability using the authoritative backend /crop-recommendations/evaluate API
 * and lets farmers generate a complete source-backed lifecycle calendar.
 */
export default function RecommendationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFieldId = searchParams.get('fieldId');
  const initialFarmId = searchParams.get('farmId');

  const [farms, setFarms] = useState([]);
  const [fields, setFields] = useState([]);
  const [soilRecords, setSoilRecords] = useState([]);
  const [cropCycles, setCropCycles] = useState([]);
  const [advisories, setAdvisories] = useState([]);

  const [recommendations, setRecommendations] = useState([]);
  const [isLoadingBase, setIsLoadingBase] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [evalError, setEvalError] = useState(null);
  const [evalNonce, setEvalNonce] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedCropForCalendar, setSelectedCropForCalendar] = useState(null);

  const [inputs, setInputs] = useState({
    farmId: initialFarmId || '',
    fieldId: initialFieldId || '',
    season: 'Kharif',
    waterSource: 'Borewell',
    irrigationAvailable: 'true',
    irrigationMethod: '',
    preferredCategory: 'ALL',
    expectedPlantingDate: new Date().toISOString().slice(0, 10),
    soilTypeOverride: '',
    phOverride: '',
    nitrogenOverride: '',
    phosphorusOverride: '',
    potassiumOverride: '',
  });

  // Load farms, fields, soil records, and existing crop cycles on mount
  useEffect(() => {
    let isMounted = true;
    async function loadBaseData() {
      setIsLoadingBase(true);
      setLoadError(null);
      try {
        const [rawFarms, rawFields, rawSoil, rawCrops] = await Promise.all([
          farmService.getAllFarms(),
          fieldService.getAllFields(),
          soilService.getAllSoilRecords(),
          cropService.getAllCropCycles().catch(() => []),
        ]);

        if (!isMounted) return;

        const fieldsList = Array.isArray(rawFields) ? rawFields : [];
        const adaptedFarms = Array.isArray(rawFarms) ? rawFarms.map((f) => adaptFarm(f, fieldsList)) : [];
        const adaptedFields = fieldsList.map((f) => adaptField(f));
        const adaptedSoil = Array.isArray(rawSoil) ? rawSoil.map((s) => adaptSoilRecord(s)) : [];

        setFarms(adaptedFarms);
        setFields(adaptedFields);
        setSoilRecords(adaptedSoil);
        setCropCycles(Array.isArray(rawCrops) ? rawCrops : []);

        const defaultFarm = adaptedFarms.find((f) => String(f.id) === String(initialFarmId)) || adaptedFarms[0];
        const farmFields = defaultFarm ? adaptedFields.filter((f) => String(f.farmId) === String(defaultFarm.id)) : adaptedFields;
        const defaultField = farmFields.find((f) => String(f.id) === String(initialFieldId)) || farmFields[0];

        if (defaultFarm) {
          setInputs((prev) => ({
            ...prev,
            farmId: String(defaultFarm.id),
            fieldId: defaultField ? String(defaultField.id) : '',
            irrigationMethod: defaultField?.irrigationType || '',
            irrigationAvailable: defaultField?.irrigationType?.toLowerCase().includes('rainfed') ? 'false' : 'true',
          }));
        }
      } catch (err) {
        if (!isMounted) return;
        setLoadError(err?.message || t('recommendations.loadFailed', 'Failed to load farms and field soil records.'));
      } finally {
        if (isMounted) setIsLoadingBase(false);
      }
    }
    loadBaseData();
    return () => { isMounted = false; };
  }, [initialFarmId, initialFieldId, refreshKey, t]);

  // Evaluate crop recommendations from backend whenever field or evaluation inputs change
  useEffect(() => {
    let isMounted = true;
    const timerId = setTimeout(async () => {
      if (!inputs.fieldId) {
        if (isMounted) setRecommendations([]);
        return;
      }
      if (isMounted) {
        setIsEvaluating(true);
        setEvalError(null);
      }
      try {
        const payload = {
          fieldId: Number(inputs.fieldId),
          season: inputs.season || null,
          waterSource: inputs.waterSource || null,
          irrigationAvailable: inputs.irrigationAvailable === 'true',
          irrigationMethod: inputs.irrigationMethod || null,
          preferredCategory: inputs.preferredCategory || 'ALL',
          expectedPlantingDate: inputs.expectedPlantingDate || null,
          soilTypeOverride: inputs.soilTypeOverride || null,
          phOverride: inputs.phOverride !== '' ? Number(inputs.phOverride) : null,
          nitrogenOverride: inputs.nitrogenOverride !== '' ? Number(inputs.nitrogenOverride) : null,
          phosphorusOverride: inputs.phosphorusOverride !== '' ? Number(inputs.phosphorusOverride) : null,
          potassiumOverride: inputs.potassiumOverride !== '' ? Number(inputs.potassiumOverride) : null,
        };
        const data = await cropPlanningService.evaluateRecommendations(payload);
        if (isMounted) {
          setRecommendations(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setEvalError(
            err?.response?.data?.message ||
            err?.message ||
            t('recommendations.evalFailed', 'Failed to evaluate crop recommendations.')
          );
          setRecommendations([]);
        }
      } finally {
        if (isMounted) {
          setIsEvaluating(false);
        }
      }
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timerId);
    };
  }, [inputs, evalNonce, t]);

  // Fetch live advisories when farm changes
  useEffect(() => {
    let isMounted = true;
    async function fetchAdvisories() {
      if (!inputs.farmId) return;
      try {
        const rawAdvisories = await advisoryService.getFarmAdvisories(inputs.farmId);
        if (isMounted && Array.isArray(rawAdvisories)) {
          setAdvisories(rawAdvisories.map(adaptAdvisory).filter(Boolean));
        }
      } catch {
        if (isMounted) setAdvisories([]);
      }
    }
    fetchAdvisories();
    return () => { isMounted = false; };
  }, [inputs.farmId]);

  const handleInputChange = (name, value) => {
    setInputs((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'farmId') {
        const farmFields = fields.filter((f) => String(f.farmId) === String(value));
        const firstField = farmFields[0];
        next.fieldId = firstField ? String(firstField.id) : '';
        next.irrigationMethod = firstField?.irrigationType || '';
        next.irrigationAvailable = firstField?.irrigationType?.toLowerCase().includes('rainfed') ? 'false' : 'true';
        next.soilTypeOverride = '';
        next.phOverride = '';
        next.nitrogenOverride = '';
        next.phosphorusOverride = '';
        next.potassiumOverride = '';
      }
      return next;
    });
  };

  const handleFieldSelect = (fieldId) => {
    const matchedField = fields.find((f) => String(f.id) === String(fieldId));
    setInputs((prev) => ({
      ...prev,
      farmId: matchedField ? String(matchedField.farmId) : prev.farmId,
      fieldId: String(fieldId),
      irrigationMethod: matchedField?.irrigationType || prev.irrigationMethod,
      irrigationAvailable: matchedField?.irrigationType?.toLowerCase().includes('rainfed') ? 'false' : 'true',
      soilTypeOverride: '',
      phOverride: '',
      nitrogenOverride: '',
      phosphorusOverride: '',
      potassiumOverride: '',
    }));
    if (matchedField) {
      setSearchParams({ fieldId, farmId: matchedField.farmId });
    }
  };

  const handleReset = () => {
    const defaultFarm = farms[0];
    const defaultFields = defaultFarm ? fields.filter((f) => String(f.farmId) === String(defaultFarm.id)) : fields;
    const defaultField = defaultFields[0];
    setInputs({
      farmId: defaultFarm ? String(defaultFarm.id) : '',
      fieldId: defaultField ? String(defaultField.id) : '',
      season: 'Kharif',
      waterSource: 'Borewell',
      irrigationAvailable: defaultField?.irrigationType?.toLowerCase().includes('rainfed') ? 'false' : 'true',
      irrigationMethod: defaultField?.irrigationType || '',
      preferredCategory: 'ALL',
      expectedPlantingDate: new Date().toISOString().slice(0, 10),
      soilTypeOverride: '',
      phOverride: '',
      nitrogenOverride: '',
      phosphorusOverride: '',
      potassiumOverride: '',
    });
    setSearchParams({});
  };

  const handleUpdateAdvisoryStatus = async (id, newStatus) => {
    try {
      const updated = await advisoryService.updateStatus(id, newStatus);
      if (updated) {
        setAdvisories((prev) =>
          prev.map((adv) => (String(adv.id) === String(id) ? { ...adv, status: newStatus } : adv))
        );
      }
    } catch {
      // ignore
    }
  };

  const activeFarm = useMemo(
    () => farms.find((f) => String(f.id) === String(inputs.farmId)) || farms[0] || null,
    [farms, inputs.farmId]
  );

  const activeField = useMemo(
    () => fields.find((f) => String(f.id) === String(inputs.fieldId)) || null,
    [fields, inputs.fieldId]
  );

  const activeSoilRecord = useMemo(() => {
    if (!inputs.fieldId) return null;
    const matches = soilRecords.filter((s) => String(s.fieldId) === String(inputs.fieldId));
    if (matches.length === 0) return null;
    return matches.sort((a, b) => String(b.testDate || '').localeCompare(String(a.testDate || '')))[0];
  }, [soilRecords, inputs.fieldId]);

  const findExistingCycleForCrop = (cropName) => {
    if (!activeField || !cropName) return null;
    return (
      cropCycles.find(
        (c) =>
          String(c.fieldId) === String(activeField.id) &&
          (c.cropName || '').toLowerCase() === cropName.toLowerCase() &&
          (c.status || '').toLowerCase() !== 'completed'
      ) || null
    );
  };

  return (
    <div className="agri-recommendations-page">
      <RecommendationHeader onResetInputs={handleReset} />

      {isLoadingBase ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--slate-500)' }}>
          <Loader2 size={30} className="animate-spin" style={{ margin: '0 auto 0.75rem', color: 'var(--primary-600)' }} />
          <p>{t('recommendations.loadingData', 'Loading farms, fields, and soil test records...')}</p>
        </div>
      ) : loadError ? (
        <div className="agri-alert agri-alert--error" style={{ margin: '1.5rem 0' }}>
          <AlertTriangle size={18} />
          <span>{loadError}</span>
          <Button variant="outline" size="sm" onClick={() => setRefreshKey((k) => k + 1)} style={{ marginLeft: 'auto' }}>
            <RefreshCw size={14} />
            <span>{t('common.retry', 'Retry')}</span>
          </Button>
        </div>
      ) : farms.length === 0 || fields.length === 0 ? (
        <EmptyState
          title={t('recommendations.noFieldsTitle', 'No fields available for evaluation')}
          message={t('recommendations.noFieldsDesc', 'Add a farm and field parcel first so AgriTrack can evaluate soil suitability and generate crop calendars.')}
          actionText={t('navigation.fields', 'Go to Fields')}
          onAction={() => navigate('/fields')}
        />
      ) : (
        <>
          <RecommendationInputPanel
            inputs={inputs}
            onInputChange={handleInputChange}
            onFieldSelect={handleFieldSelect}
            farms={farms}
            fields={fields}
            activeField={activeField}
            activeSoilRecord={activeSoilRecord}
          />

          <RecommendationSummary
            recommendations={recommendations}
            inputs={inputs}
            activeField={activeField}
          />

          <AdvisoryCard
            advisories={advisories}
            farmName={activeFarm?.name || ''}
            onUpdateStatus={handleUpdateAdvisoryStatus}
          />

          {evalError ? (
            <div className="agri-alert agri-alert--error" style={{ margin: '1rem 0' }}>
              <AlertTriangle size={18} />
              <span>{evalError}</span>
              <Button variant="outline" size="sm" onClick={() => setEvalNonce((n) => n + 1)} style={{ marginLeft: 'auto' }}>
                <RefreshCw size={14} />
                <span>{t('common.retry', 'Retry')}</span>
              </Button>
            </div>
          ) : isEvaluating ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--slate-500)' }}>
              <Loader2 size={26} className="animate-spin" style={{ margin: '0 auto 0.5rem', color: 'var(--primary-600)' }} />
              <p>{t('recommendations.evaluating', 'Evaluating crop suitability from soil and climate data...')}</p>
            </div>
          ) : (
            <RecommendationList
              recommendations={recommendations}
              targetFieldId={inputs.fieldId}
              onSelectCropForCalendar={setSelectedCropForCalendar}
            />
          )}
        </>
      )}

      {selectedCropForCalendar && activeField && (
        <GenerateCalendarModal
          recommendation={selectedCropForCalendar}
          farm={activeFarm}
          field={activeField}
          defaultSeason={inputs.season}
          defaultPlantingDate={inputs.expectedPlantingDate}
          existingCropCycle={findExistingCycleForCrop(selectedCropForCalendar.cropName)}
          onClose={() => setSelectedCropForCalendar(null)}
          onGenerated={() => setRefreshKey((k) => k + 1)}
        />
      )}
    </div>
  );
}
