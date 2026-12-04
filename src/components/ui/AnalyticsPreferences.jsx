import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CONSENT_KEY, PREFERENCES_EVENT, getAnalyticsChoice, setAnalyticsChoice, syncAnalyticsChoice, trackContactClick } from '../../services/analytics';
import styles from './AnalyticsPreferences.module.css';

export default function AnalyticsPreferences() {
  const [visible, setVisible] = useState(() => getAnalyticsChoice() === null);
  const [choice, setChoice] = useState(getAnalyticsChoice);
  const requestedFocus = useRef(false);
  const heading = useRef(null);

  useEffect(() => {
    const open = () => {
      requestedFocus.current = true;
      setChoice(getAnalyticsChoice());
      setVisible(true);
    };
    const onStorage = event => {
      if (event.key !== CONSENT_KEY && event.key !== null) return;
      const next = syncAnalyticsChoice();
      setChoice(next);
      setVisible(next === null);
    };
    document.addEventListener('click', trackContactClick, true);
    window.addEventListener(PREFERENCES_EVENT, open);
    window.addEventListener('storage', onStorage);
    return () => {
      document.removeEventListener('click', trackContactClick, true);
      window.removeEventListener(PREFERENCES_EVENT, open);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (visible && requestedFocus.current) {
      heading.current?.focus({ preventScroll: true });
      requestedFocus.current = false;
    }
  }, [visible]);

  const decide = next => {
    setAnalyticsChoice(next);
    setChoice(next);
    setVisible(false);
  };
  if (!visible) return null;
  return (
    <aside className={styles.panel} role="region" aria-labelledby="ihub-analytics-title">
      <div className={styles.eyebrow}>Your privacy</div>
      <h2 ref={heading} tabIndex={-1} id="ihub-analytics-title">Website analytics</h2>
      <p>Optional Google Analytics counts visits and completed requests. Microsoft Clarity helps us improve public pages using heatmaps and session recordings. Customer form pages are excluded from Clarity. You can use every service without analytics.</p>
      {choice && <p className={styles.current}>Current choice: {choice === 'allow' ? 'Analytics allowed' : 'Analytics declined'}</p>}
      <Link className={styles.policy} to="/privacy">Privacy policy &amp; preferences</Link>
      <div className={styles.actions}>
        <button type="button" onClick={() => decide('decline')}>Decline</button>
        <button type="button" onClick={() => decide('allow')}>Allow analytics</button>
      </div>
    </aside>
  );
}
