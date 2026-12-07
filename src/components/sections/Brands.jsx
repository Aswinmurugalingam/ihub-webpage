import { useRef } from 'react';
import useElementActivity from '../../hooks/useElementActivity';
import { BRANDS } from '../../data/siteData';
import styles from './Brands.module.css';

export default function Brands() {
  const ref = useRef(null);
  const isActive = useElementActivity(ref);
  const doubled = [...BRANDS, ...BRANDS];
  return (
    <section ref={ref} className={styles.brands} data-animation-active={isActive}>
      <div className={styles.label}>Trusted across India for every major brand</div>
      <div className={styles.trackWrap}>
        <div className={styles.maskL} />
        <div className={styles.maskR} />
        <div className={styles.track}>
          {doubled.map((b, i) => <span key={i}>{b}</span>)}
        </div>
      </div>
    </section>
  );
}
