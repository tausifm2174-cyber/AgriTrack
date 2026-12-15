import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, ShieldCheck, Info, Mail, CheckCircle2 } from 'lucide-react';
import PageHeader from '../common/PageHeader';
import StatusBadge from '../common/StatusBadge';
import defaultAvatar from '../../assets/farmer-avatar.jpg';

/**
 * ProfileHeader Component
 * @param {Object} props
 * @param {string} props.name
 * @param {string} props.role
 * @param {string} props.email
 * @param {string} props.location
 * @param {string} props.status
 * @param {string} [props.avatarUrl]
 */
export default function ProfileHeader({
  name = 'Farmer',
  role = 'Farmer',
  email = '',
  location = 'Demo Village, Karnal, Haryana',
  status = 'Demo Account',
  avatarUrl,
}) {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'AG';

  return (
    <div className="agri-profile-header-wrap">
      <PageHeader
        title={t('profile.title', 'Farmer Profile & Settings')}
        subtitle={t('profile.subtitle', 'Manage farmer identity, holding portfolio, operational units, and notification preferences.')}
      />

      {/* Demo Mode Notice */}
      <div className="agri-demo-banner" role="status" style={{ marginTop: '0.75rem', marginBottom: '1.25rem' }}>
        <Info size={16} className="agri-demo-banner__icon" aria-hidden="true" />
        <span className="agri-demo-banner__text">
          <strong>{t('notifications.demoModeTitle', 'Demo Mode')}</strong> — {t('profile.demoModeDesc', 'Data shown in this application is sample data for demonstration purposes. Preferences are maintained in frontend browser session state.')}
        </span>
        <span className="agri-demo-banner__badge">{t('notifications.frontendDemo', 'Frontend Demo')}</span>
      </div>

      {/* Identity Card */}
      <div className="agri-profile-hero">
        <div className="agri-profile-identity">
          <div className="agri-profile-avatar-wrapper">
            <div className="agri-profile-avatar-lg">
              {!imgError ? (
                <img
                  src={avatarUrl || defaultAvatar}
                  alt={name ? `${name} - ${role}` : t('profile.farmerPhoto', 'Farmer profile picture')}
                  className="agri-profile-avatar-img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <span className="agri-profile-avatar-fallback">{initials}</span>
              )}
            </div>
            <div className="agri-profile-avatar-badge" title={t('profile.verifiedFarmer', 'Verified Farmer')}>
              <ShieldCheck size={14} aria-hidden="true" />
            </div>
          </div>

          <div className="agri-profile-name-group">
            <div className="agri-profile-name-title-row">
              <h2>{name}</h2>
              <span className="agri-profile-verified-chip">
                <CheckCircle2 size={13} aria-hidden="true" />
                {t('profile.verifiedFarmer', 'Verified Farmer')}
              </span>
            </div>

            {email && (
              <div className="agri-profile-email-row">
                <Mail size={13} aria-hidden="true" />
                <span>{email}</span>
              </div>
            )}

            <div className="agri-profile-meta-pills">
              <span className="agri-profile-meta-item">
                <ShieldCheck size={14} className="text-primary" aria-hidden="true" />
                <strong>{role === 'Farmer' ? t('profile.farmerRole', 'Farmer') : role}</strong>
              </span>
              <span>•</span>
              <span className="agri-profile-meta-item">
                <MapPin size={14} aria-hidden="true" />
                {location}
              </span>
              <span>•</span>
              <StatusBadge variant="success">
                {status === 'Demo Account' ? t('profile.demoAccount', 'Demo Account') : status}
              </StatusBadge>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', display: 'block' }}>
            {t('profile.systemPlatform', 'System Platform')}
          </span>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--slate-700)' }}>
            AgriTrack v1.0 (Phase 12)
          </span>
        </div>
      </div>
    </div>
  );
}

