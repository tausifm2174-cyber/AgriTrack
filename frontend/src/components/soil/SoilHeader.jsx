import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { PageHeader, Button } from '../common';

/**
 * SoilHeader component
 * Displays title, subtitle, and primary action to log a laboratory soil test.
 */
export default function SoilHeader({ onAddSoilTest }) {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('soil.title', 'Soil Health')}
      subtitle={t('soil.subtitle', "Understand your field's soil condition and keep track of soil tests.")}
      actions={
        <Button
          variant="primary"
          icon={<Plus size={16} aria-hidden="true" />}
          onClick={onAddSoilTest}
        >
          {t('soil.addSoilRecord', 'Add Soil Record')}
        </Button>
      }
    />
  );
}
