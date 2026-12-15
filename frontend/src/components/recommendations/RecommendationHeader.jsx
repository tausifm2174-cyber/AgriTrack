import { useTranslation } from 'react-i18next';
import { Compass, RotateCcw, Info, Sparkles } from 'lucide-react';
import { Button } from '../common';

/**
 * RecommendationHeader component
 * Displays Smart Crop Recommendations header, transparent scoring notice, and reset action.
 */
export default function RecommendationHeader({ onResetInputs }) {
  const { t } = useTranslation();

  return (
    <header className="agri-recom-header">
      <div className="agri-recom-header__left">
        <div className="agri-recom-header__badge">
          <Sparkles size={14} aria-hidden="true" />
          <span>{t('recommendations.badge', 'Smart Crop Recommendations')}</span>
        </div>

        <h1 className="agri-recom-header__title">
          <Compass size={28} className="text-primary" aria-hidden="true" />
          <span>{t('recommendations.smartTitle', 'Smart Crop Recommendations')}</span>
        </h1>

        <p className="agri-recom-header__desc">
          {t('recommendations.smartSubtitle', 'Matches your field soil tests, irrigation, season, and local weather against verified Indian agricultural guidelines.')}
        </p>

        <div className="agri-recom-header__disclaimer">
          <Info size={14} aria-hidden="true" />
          <span>
            <strong>{t('recommendations.sourceBackedTitle', 'Source-Backed Scoring')}:</strong>{' '}
            {t('recommendations.sourceBackedNotice', 'Missing soil parameters reduce confidence instead of assuming a match. Confirm fertiliser doses with a laboratory soil test.')}
          </span>
        </div>
      </div>

      <div className="agri-recom-header__actions">
        <Button
          variant="outline"
          icon={<RotateCcw size={14} aria-hidden="true" />}
          onClick={onResetInputs}
        >
          {t('recommendations.resetInputs', 'Reset Inputs')}
        </Button>
      </div>
    </header>
  );
}
