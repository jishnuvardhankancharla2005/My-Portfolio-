import { ScrollText } from 'lucide-react';
import ScrollSection from '../components/ScrollSection';
import PageHeader from '../components/PageHeader';
import CertificationsView from '../components/CertificationsView';

const CertificationsSections = () => {
  return (
    <ScrollSection id="certifications" index={9} className="cert-scroll-section">
      <section className="cert-inner-section">
        <PageHeader
          icon={ScrollText}
          title="Licenses & Certifications"
          subtitle="Verified credentials, professional programs, NPTEL Elite honors, and technical badges showcasing my expertise."
        />

        <CertificationsView />
      </section>

      <style>{`
        .cert-scroll-section {
          min-height: auto;
        }

        .cert-inner-section {
          width: 100%;
        }

        .page-header-icon {
          color: var(--accent-purple);
        }
      `}</style>
    </ScrollSection>
  );
};

export default CertificationsSections;
