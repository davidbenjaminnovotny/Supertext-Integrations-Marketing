import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { strings } from '@/lib/i18n';

export default function NotFound() {
  const t = strings('en');
  return (
    <PageHero title={t.notFoundTitle} text={t.notFoundText}>
      <Link className="btn btn-primary" href="/en">{t.backHome}</Link>
    </PageHero>
  );
}
