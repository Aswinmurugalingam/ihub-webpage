import { Link } from 'react-router-dom';
import { SERVICE_PAGES } from '../../data/serviceSeo.js';

export default function ServiceGuides() {
  return <section className="ihub-seo-directory" aria-labelledby="ihub-guides-title">
    <div className="container">
      <span className="tag">Repair guides</span>
      <h2 id="ihub-guides-title">Find the right <span className="brand-text">repair service</span></h2>
      <p>Explore device-specific repair options, common faults and what to know before requesting an estimate.</p>
      <div className="ihub-seo-directory-grid">
        {SERVICE_PAGES.map(page => <Link key={page.slug} to={'/' + page.slug} className="ihub-seo-guide">
          <span className="ihub-seo-kicker">{page.category}</span>
          <strong>{page.name}</strong>
          <span className="ihub-seo-guide-link">Read repair guide <span aria-hidden="true">→</span></span>
        </Link>)}
      </div>
    </div>
  </section>;
}
