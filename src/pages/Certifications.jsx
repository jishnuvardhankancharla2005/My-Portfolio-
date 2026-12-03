import { useScrollReveal } from '../hooks/useScrollReveal';
import CertificationsView from '../components/CertificationsView';

const Certifications = () => {
  useScrollReveal();

  return (
    <div className="certifications-page-container animate-fade-in">
      <header className="certifications-header-main">
        <h1 className="text-gradient text-3d">Licenses & Certifications</h1>
        <p className="subtitle">
          Verified credentials, professional programs, NPTEL Elite honors, and technical badges showcasing my expertise.
        </p>
      </header>

      <CertificationsView />

      <style>{`
        .certifications-page-container {
          display: flex;
          flex-direction: column;
          gap: 40px;
          padding: 76px 0 60px;
          max-width: var(--container-max);
          margin: 0 auto;
          padding-left: var(--gap-md);
          padding-right: var(--gap-md);
        }

        .certifications-header-main {
          text-align: center;
          margin-bottom: 20px;
        }
      `}</style>
    </div>
  );
};

export default Certifications;
