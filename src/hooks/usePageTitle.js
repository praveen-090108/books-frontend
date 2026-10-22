import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | IRAL` : 'IRAL | All Your Business. One Platform.';
  }, [title]);
}
