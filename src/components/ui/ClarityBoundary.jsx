import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ANALYTICS_CHOICE_EVENT, getAnalyticsChoice, syncAnalyticsChoice } from '../../services/analytics';
import { requiresClarityReload, syncClarityPage } from '../../services/clarity';
import PageLoader from './PageLoader';

export default function ClarityBoundary({ children }) {
  const location = useLocation();
  const [, refresh] = useState(0);
  const choice = getAnalyticsChoice();
  const blocked = requiresClarityReload(location, choice);

  useLayoutEffect(() => {
    const update = () => refresh(n => n + 1);
    // A page restored from the browser's back/forward cache may have stale consent.
    const restore = event => {
      if (event.persisted) syncAnalyticsChoice();
    };
    window.addEventListener(ANALYTICS_CHOICE_EVENT, update);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener(ANALYTICS_CHOICE_EVENT, update);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  useLayoutEffect(() => {
    syncClarityPage(location, getAnalyticsChoice());
  });

  // Never mount a protected route in a document in which Clarity has loaded.
  // Keep the existing full-screen loader while the browser refreshes the URL.
  return blocked ? <PageLoader /> : children;
}
