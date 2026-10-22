import { useEffect, useState } from 'react';

const sources = {
  dark: '/assets/branding/iral-logo.svg',
  light: '/assets/branding/iral-logo-white.svg',
  icon: '/assets/branding/iral-logo-icon.svg',
};

export function BrandLogo({ variant = 'dark', showTagline = true, className = '', alt = 'IRAL — All Your Business. One Platform.' }) {
  const source = sources[variant] || sources.dark;
  return <img src={source} alt={alt} className={`${showTagline || variant === 'icon' ? '' : 'iral-logo-wordmark'} object-contain ${className}`} />;
}

export function OrganizationHeaderLogo({ logoUrl, organizationName, className = '' }) {
  const [source, setSource] = useState(logoUrl || sources.dark);
  useEffect(() => setSource(logoUrl || sources.dark), [logoUrl]);
  return <img src={source} onError={() => setSource(sources.dark)} alt={logoUrl ? `${organizationName || 'Organization'} logo` : 'IRAL'} className={`object-contain ${className}`} />;
}
