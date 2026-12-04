import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getServicePage } from '../data/serviceSeo.js';
import { renderServiceArticle } from '../data/serviceSeoMarkup.js';

export default function ServiceSeoPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = getServicePage(location.pathname);
  const markup = useMemo(() => page ? renderServiceArticle(page) : '', [page]);

  // Native anchors remain crawlable and usable without JavaScript. During normal
  // SPA use, internal clicks pass through the existing router and ClarityBoundary.
  const onClick = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor || !event.currentTarget.contains(anchor) || anchor.target || anchor.hasAttribute('download')) return;
    const href = anchor.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//')) return;
    event.preventDefault();
    navigate(href);
  };

  // Only exact, registered routes reach this page. Markup is generated solely
  // from the static service catalog; all text and attributes are escaped.
  return <div onClick={onClick} dangerouslySetInnerHTML={{ __html: markup }} />;
}
