import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, ExternalLink, X, Layers, CheckCircle2, Medal, Maximize2, Minimize2 } from 'lucide-react';
import use3DTilt from '../hooks/use3DTilt';
import certifications from '../data/certifications.json';

/**
 * Renders an individual certification card with 3D tilt, live PDF preview,
 * and special visual highlights for Professional Programs and NPTEL Elite + Silver credentials.
 */
const CertCard = ({ cert, index, onSelectBundle, onSelectCert }) => {
  const { ref, handlers } = use3DTilt({ maxTilt: 10, scale: 1.03 });

  const handleOpen = () => {
    if (cert.isProfessional) {
      onSelectBundle(cert);
    } else if (cert.isModal) {
      onSelectCert(cert);
    } else if (cert.link) {
      window.open(cert.link, '_blank', 'noopener,noreferrer');
    }
  };

  const cardVariantClass = cert.isProfessional
    ? 'professional-card'
    : cert.isNptel
      ? 'nptel-card'
      : '';

  const buttonVariantClass = cert.isProfessional
    ? 'btn-primary'
    : cert.isNptel
      ? 'btn-nptel'
      : 'btn-secondary';

  const overlayBadgeText = cert.isProfessional
    ? `${cert.subCertificates.length} Course Series`
    : cert.isNptel
      ? 'IIT Proctored Exam'
      : 'Verified PDF';

  return (
    <div
      ref={ref}
      className={`glass-panel cert-card tilt-card ${cardVariantClass}`}
      style={{ animationDelay: `${Math.min(index, 8) * 0.08}s` }}
      {...handlers}
    >
      {cert.isProfessional && (
        <div className="professional-badge">
          <Award size={13} className="badge-icon" />
          <span>Professional Program</span>
        </div>
      )}

      {cert.isNptel && (
        <div className="nptel-badge">
          <Medal size={13} className="badge-icon" />
          <span>{cert.highlightBadge || 'NPTEL Elite + Silver'}</span>
        </div>
      )}

      <div
        className={`cert-image-wrapper ${cert.isModal || cert.isProfessional || cert.link ? 'clickable' : ''}`}
        onClick={handleOpen}
      >
        {cert.image.endsWith('.pdf') ? (
          <div className="pdf-live-preview-container">
            <iframe
              src={`${cert.image}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
              title={cert.title}
              className="pdf-preview-iframe"
              scrolling="no"
            />
            <div className="pdf-preview-overlay">
              <div
                className={`pdf-overlay-badge ${
                  cert.isProfessional ? '' : cert.isNptel ? 'pdf-nptel-badge' : 'pdf-single-badge'
                }`}
              >
                <span>{overlayBadgeText}</span>
              </div>
              <span className={`pdf-overlay-hint ${cert.isNptel ? 'nptel-overlay-hint' : ''}`}>
                {cert.isProfessional ? 'Explore Series \u2192' : 'View Full Screen \u2192'}
              </span>
            </div>
          </div>
        ) : (
          <img
            src={cert.image}
            alt={cert.title}
            className="cert-image"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x200/1e1e2e/8b5cf6?text=Certificate';
            }}
          />
        )}
      </div>

      <div className="cert-content">
        <h3 className="cert-title">{cert.title}</h3>
        <p className="cert-issuer">{cert.issuer}</p>

        {cert.isProfessional && (
          <div className="bundle-count-pill">
            <Layers size={13} />
            <span>{cert.subCertificates.length} Course Certificates Included</span>
          </div>
        )}

        {cert.isNptel && cert.highlightSummary && (
          <div className="nptel-highlight-pill">
            <Medal size={13} />
            <span>{cert.highlightSummary}</span>
          </div>
        )}

        {cert.link ? (
          <a
            href={cert.link}
            target="_blank"
            rel="noopener noreferrer"
            className="cert-link btn btn-secondary btn-sm magnetic-btn-3d"
          >
            <span>Verify Credential</span>
            <ExternalLink size={14} />
          </a>
        ) : (
          <button
            type="button"
            onClick={handleOpen}
            className={`cert-link btn ${buttonVariantClass} btn-sm magnetic-btn-3d`}
          >
            <span>{cert.isProfessional ? 'Explore Series' : 'View Certificate'}</span>
            <ExternalLink size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Shared Certifications grid and full-screen portal modals used by both
 * the Home page Certifications section and the /certifications route.
 */
const CertificationsView = () => {
  const [selectedCert, setSelectedCert] = useState(null);
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [activeSubCertIndex, setActiveSubCertIndex] = useState(0);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const modalContainerRef = useRef(null);

  const isModalOpen = Boolean(selectedCert || selectedBundle);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        } else {
          setSelectedCert(null);
          setSelectedBundle(null);
          setIsNativeFullscreen(false);
        }
      }
    };

    const handleFullscreenChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [isModalOpen]);

  const toggleNativeFullscreen = async () => {
    try {
      if (!document.fullscreenElement && modalContainerRef.current) {
        await modalContainerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen API; modal already occupies 100vw x 100vh.
    }
  };

  const closeModals = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setIsNativeFullscreen(false);
    setSelectedCert(null);
    setSelectedBundle(null);
  };

  const activeBundleCert = selectedBundle?.subCertificates[activeSubCertIndex];

  return (
    <>
      <div className="certifications-grid scroll-3d-section stagger-3d">
        {certifications.map((cert, index) => (
          <CertCard
            key={cert.title}
            cert={cert}
            index={index}
            onSelectBundle={(c) => {
              setSelectedBundle(c);
              setActiveSubCertIndex(0);
            }}
            onSelectCert={setSelectedCert}
          />
        ))}
      </div>

      {selectedCert &&
        createPortal(
          <div className="modal-overlay cert-fullscreen-overlay" onClick={closeModals}>
            <div
              ref={modalContainerRef}
              className="modal-content cert-fullscreen-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cert-modal-header">
                <div className="cert-modal-title-group">
                  {selectedCert.isNptel && (
                    <span className="cert-modal-pill nptel">
                      <Medal size={13} />
                      <span>{selectedCert.highlightBadge || 'NPTEL Elite + Silver'}</span>
                    </span>
                  )}
                  <div>
                    <h4 className="cert-modal-title">{selectedCert.title}</h4>
                    <p className="cert-modal-issuer">{selectedCert.issuer}</p>
                  </div>
                </div>

                <div className="cert-modal-actions">
                  <a
                    href={selectedCert.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-xs cert-modal-action-btn"
                  >
                    <ExternalLink size={14} />
                    <span>Open in New Tab</span>
                  </a>
                  <button
                    type="button"
                    className="cert-modal-icon-btn"
                    onClick={toggleNativeFullscreen}
                    aria-label={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
                    title={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
                  >
                    {isNativeFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                  </button>
                  <button
                    type="button"
                    className="cert-modal-icon-btn close"
                    onClick={closeModals}
                    aria-label="Close modal"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="cert-modal-body">
                {selectedCert.image.endsWith('.pdf') ? (
                  <iframe
                    src={`${selectedCert.image}#toolbar=1&navpanes=0&view=Fit`}
                    title={selectedCert.title}
                    className="modal-document"
                  />
                ) : (
                  <img src={selectedCert.image} alt={selectedCert.title} className="modal-image" />
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {selectedBundle &&
        createPortal(
          <div className="modal-overlay cert-bundle-overlay" onClick={closeModals}>
            <div
              ref={modalContainerRef}
              className={`modal-content bundle-modal-content ${isNativeFullscreen ? 'is-native-fullscreen' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bundle-modal-top-actions">
                {activeBundleCert && (
                  <a
                    href={activeBundleCert.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-xs cert-modal-action-btn"
                  >
                    <ExternalLink size={14} />
                    <span>Open in New Tab</span>
                  </a>
                )}
                <button
                  type="button"
                  className="cert-modal-icon-btn"
                  onClick={toggleNativeFullscreen}
                  aria-label={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
                  title={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
                >
                  {isNativeFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
                <button
                  type="button"
                  className="cert-modal-icon-btn close"
                  onClick={closeModals}
                  aria-label="Close series modal"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="bundle-modal-layout">
                <div className="bundle-modal-sidebar">
                  <div className="bundle-sidebar-header">
                    <div className="bundle-header-badge">
                      <Award size={16} />
                      <span>Professional Program</span>
                    </div>
                    <h4>{selectedBundle.title}</h4>
                    <p className="issuer-sub">Issued by {selectedBundle.issuer}</p>
                  </div>
                  <div className="bundle-sidebar-list">
                    {selectedBundle.subCertificates.map((sub, idx) => (
                      <button
                        type="button"
                        key={sub.title}
                        className={`bundle-sidebar-item ${idx === activeSubCertIndex ? 'active' : ''}`}
                        onClick={() => setActiveSubCertIndex(idx)}
                      >
                        <span className="item-number">{idx + 1}</span>
                        <span className="item-title">{sub.title}</span>
                        {idx === activeSubCertIndex && <CheckCircle2 size={16} className="item-active-check" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bundle-modal-viewer">
                  <iframe
                    key={activeSubCertIndex}
                    src={`${activeBundleCert.image}#toolbar=1&navpanes=0&view=Fit`}
                    title={activeBundleCert.title}
                    className="modal-document"
                  />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <style>{`
        .certifications-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          gap: var(--gap-lg);
        }

        .cert-card {
          padding: 0;
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: hidden;
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
          border: 1px solid rgba(255, 255, 255, 0.08);
          position: relative;
        }

        .cert-card:hover {
          transform: translateY(-6px);
          border-color: var(--accent-cyan);
          box-shadow:
            0 15px 35px rgba(6, 182, 212, 0.25),
            inset 0 0 15px rgba(6, 182, 212, 0.08);
        }

        .professional-card {
          border: 1px solid rgba(139, 92, 246, 0.5) !important;
          box-shadow:
            0 8px 30px rgba(139, 92, 246, 0.2),
            inset 0 0 20px rgba(139, 92, 246, 0.12);
        }

        .professional-card:hover {
          border-color: var(--accent-pink) !important;
          box-shadow:
            0 15px 45px rgba(217, 70, 239, 0.35),
            0 0 20px rgba(139, 92, 246, 0.3),
            inset 0 0 25px rgba(139, 92, 246, 0.2) !important;
        }

        /* Distinct Gold & Amber Highlight for NPTEL Elite + Silver Certifications */
        .nptel-card {
          border: 1px solid rgba(245, 158, 11, 0.55) !important;
          background: linear-gradient(180deg, rgba(245, 158, 11, 0.08) 0%, rgba(10, 8, 22, 0.45) 45%);
          box-shadow:
            0 8px 32px rgba(245, 158, 11, 0.18),
            inset 0 0 22px rgba(251, 191, 36, 0.1);
        }

        .nptel-card:hover {
          border-color: #fbbf24 !important;
          box-shadow:
            0 16px 45px rgba(245, 158, 11, 0.35),
            0 0 24px rgba(251, 191, 36, 0.25),
            inset 0 0 26px rgba(245, 158, 11, 0.18) !important;
        }

        .professional-badge,
        .nptel-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          z-index: 15;
          pointer-events: none;
        }

        .professional-badge {
          background: linear-gradient(135deg, var(--accent-purple), var(--accent-pink));
          color: white;
          box-shadow: 0 4px 15px rgba(139, 92, 246, 0.5);
        }

        .nptel-badge {
          background: linear-gradient(135deg, #f59e0b, #fbbf24);
          color: #140c02;
          box-shadow: 0 4px 18px rgba(245, 158, 11, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.35);
        }

        .cert-image-wrapper {
          height: 200px;
          background: #090714;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          position: relative;
        }

        .pdf-live-preview-container {
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
          background: #0f0c24;
        }

        .pdf-preview-iframe {
          width: 100%;
          height: 320px;
          border: none;
          pointer-events: none;
          transform: scale(1.05);
          transform-origin: top center;
          filter: contrast(1.05) brightness(0.95);
          transition: transform 0.4s ease, filter 0.4s ease;
        }

        .cert-card:hover .pdf-preview-iframe {
          transform: scale(1.09);
          filter: contrast(1.1) brightness(1.05);
        }

        .pdf-preview-overlay {
          position: absolute;
          inset: 0;
          z-index: 10;
          cursor: pointer;
          background: linear-gradient(180deg, rgba(10, 8, 22, 0.15) 0%, rgba(10, 8, 22, 0.75) 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 14px;
          transition: background 0.3s ease;
        }

        .cert-card:hover .pdf-preview-overlay {
          background: linear-gradient(180deg, rgba(10, 8, 22, 0.05) 0%, rgba(10, 8, 22, 0.5) 100%);
        }

        .pdf-overlay-badge {
          align-self: flex-start;
          font-size: 0.7rem;
          font-weight: 700;
          color: white;
          background: rgba(139, 92, 246, 0.85);
          backdrop-filter: blur(8px);
          padding: 4px 10px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
        }

        .pdf-single-badge {
          background: rgba(6, 182, 212, 0.85);
        }

        .pdf-nptel-badge {
          background: rgba(217, 119, 6, 0.92);
          border-color: rgba(253, 224, 71, 0.45);
        }

        .pdf-overlay-hint {
          align-self: flex-end;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-cyan);
          background: rgba(6, 182, 212, 0.15);
          border: 1px solid rgba(6, 182, 212, 0.35);
          backdrop-filter: blur(8px);
          padding: 4px 12px;
          border-radius: 999px;
          transition: all 0.25s ease;
        }

        .cert-card:hover .pdf-overlay-hint {
          background: var(--accent-cyan);
          color: #000000;
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
        }

        .nptel-overlay-hint {
          color: #fde68a;
          background: rgba(245, 158, 11, 0.18);
          border-color: rgba(251, 191, 36, 0.45);
        }

        .cert-card:hover .nptel-overlay-hint {
          background: #fbbf24;
          color: #140c02;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.45);
        }

        .cert-image-wrapper.clickable {
          cursor: pointer;
        }

        .cert-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }

        .cert-image-wrapper.clickable:hover .cert-image {
          transform: scale(1.06);
        }

        .cert-content {
          padding: var(--gap-md);
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }

        .cert-title {
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: var(--gap-xs);
          line-height: 1.35;
          color: var(--text-primary);
        }

        .cert-issuer {
          font-size: 0.92rem;
          color: var(--text-secondary);
          margin-bottom: var(--gap-2xs);
        }

        .bundle-count-pill,
        .nptel-highlight-pill {
          display: inline-flex;
          align-items: center;
          gap: var(--gap-xs);
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: var(--gap-md);
          padding: 4px 10px;
          border-radius: 6px;
          width: fit-content;
        }

        .bundle-count-pill {
          color: var(--accent-pink);
          background: rgba(217, 70, 239, 0.1);
          border: 1px solid rgba(217, 70, 239, 0.2);
        }

        .nptel-highlight-pill {
          color: #fbbf24;
          background: rgba(245, 158, 11, 0.14);
          border: 1px solid rgba(251, 191, 36, 0.35);
        }

        .cert-link {
          margin-top: auto;
          width: 100%;
        }

        .btn-nptel {
          background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
          color: #ffffff;
          border: 1px solid rgba(253, 224, 71, 0.45);
          box-shadow: 0 4px 18px rgba(245, 158, 11, 0.35);
        }

        .btn-nptel:hover {
          background: linear-gradient(135deg, #fbbf24 0%, #f97316 100%);
          color: #140c02;
          border-color: rgba(255, 255, 255, 0.5);
          box-shadow:
            0 10px 30px rgba(245, 158, 11, 0.55),
            0 0 20px rgba(251, 191, 36, 0.4);
          transform: translateY(-4px) scale(1.03);
        }

        .btn-sm {
          padding: 10px 18px;
          font-size: 0.85rem;
          border-radius: 8px;
        }

        .btn-xs {
          padding: 6px 12px;
          font-size: 0.78rem;
          border-radius: 8px;
        }

        /* Full-screen Portal Modals */
        .modal-overlay.cert-fullscreen-overlay,
        .modal-overlay.cert-bundle-overlay {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(3, 2, 11, 0.94);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          backdrop-filter: blur(14px);
          animation: fadeIn 0.22s ease;
        }

        .modal-overlay.cert-fullscreen-overlay {
          padding: 0;
        }

        .modal-overlay.cert-bundle-overlay {
          padding: 16px;
        }

        .cert-fullscreen-content {
          position: relative;
          width: 100vw;
          height: 100vh;
          background: #070511;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .cert-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 12px 20px;
          background: rgba(14, 11, 30, 0.98);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          flex-shrink: 0;
        }

        .cert-modal-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .cert-modal-pill.nptel {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          background: linear-gradient(135deg, #f59e0b, #fbbf24);
          color: #140c02;
          flex-shrink: 0;
        }

        .cert-modal-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .cert-modal-issuer {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .cert-modal-actions,
        .bundle-modal-top-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .bundle-modal-top-actions {
          position: absolute;
          top: 14px;
          right: 16px;
          z-index: 1000;
        }

        .cert-modal-icon-btn {
          background: rgba(10, 8, 22, 0.82);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .cert-modal-icon-btn:hover {
          background: var(--accent-cyan);
          border-color: var(--accent-cyan);
          color: #03020b;
          transform: scale(1.08);
        }

        .cert-modal-icon-btn.close:hover {
          background: var(--accent-purple);
          border-color: var(--accent-purple);
          color: #ffffff;
          transform: rotate(90deg) scale(1.08);
        }

        .cert-modal-body {
          flex: 1;
          min-height: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #05040b;
        }

        .bundle-modal-content {
          width: 96vw;
          max-width: 1440px;
          height: 92vh;
          background: #0b0918;
          border: 1px solid rgba(139, 92, 246, 0.35);
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 25px 70px rgba(0, 0, 0, 0.85), 0 0 30px rgba(139, 92, 246, 0.2);
          position: relative;
        }

        .bundle-modal-content.is-native-fullscreen {
          width: 100vw;
          max-width: none;
          height: 100vh;
          border-radius: 0;
          border: none;
        }

        .bundle-modal-layout {
          display: flex;
          width: 100%;
          height: 100%;
        }

        .bundle-modal-sidebar {
          width: 350px;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(14, 11, 30, 0.95);
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          height: 100%;
        }

        .bundle-sidebar-header {
          padding: var(--gap-lg) var(--gap-md);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(139, 92, 246, 0.05);
        }

        .bundle-header-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--gap-xs);
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--accent-purple);
          margin-bottom: var(--gap-xs);
        }

        .bundle-sidebar-header h4 {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.3;
          margin-bottom: 4px;
        }

        .issuer-sub {
          font-size: 0.88rem;
          color: var(--text-muted);
        }

        .bundle-sidebar-list {
          flex-grow: 1;
          overflow-y: auto;
          padding: var(--gap-sm);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .bundle-sidebar-item {
          display: flex;
          align-items: center;
          gap: var(--gap-2xs);
          padding: 14px var(--gap-sm);
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
          text-align: left;
          cursor: pointer;
          transition: all 0.25s ease;
          font-family: inherit;
          width: 100%;
          position: relative;
        }

        .bundle-sidebar-item:hover {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-primary);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .bundle-sidebar-item.active {
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.15));
          border-color: var(--accent-purple);
          color: #ffffff;
        }

        .item-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          font-size: 0.78rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .bundle-sidebar-item.active .item-number {
          background: var(--accent-purple);
          color: white;
        }

        .item-title {
          font-size: 0.88rem;
          font-weight: 600;
          line-height: 1.35;
          flex-grow: 1;
        }

        .item-active-check {
          color: var(--accent-cyan);
          flex-shrink: 0;
        }

        .bundle-modal-viewer {
          flex-grow: 1;
          height: 100%;
          background: #05040b;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .modal-document {
          width: 100%;
          height: 100%;
          border: none;
          display: block;
        }

        .modal-image {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          margin: auto;
          display: block;
        }

        @media (max-width: 900px) {
          .cert-modal-header {
            padding: 10px 14px;
          }

          .cert-modal-action-btn span {
            display: none;
          }

          .cert-modal-pill.nptel {
            display: none;
          }

          .bundle-modal-content {
            height: 94vh;
            width: 98vw;
            display: flex;
            flex-direction: column;
          }

          .bundle-modal-layout {
            flex-direction: column;
          }

          .bundle-modal-sidebar {
            width: 100%;
            height: auto;
            max-height: 220px;
            border-right: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          }

          .bundle-sidebar-header {
            padding: 14px 16px;
          }

          .bundle-sidebar-list {
            flex-direction: row;
            overflow-x: auto;
            overflow-y: hidden;
            padding: 10px 12px;
            white-space: nowrap;
          }

          .bundle-sidebar-item {
            width: 240px;
            flex-shrink: 0;
            white-space: normal;
          }

          .bundle-modal-viewer {
            flex-grow: 1;
            height: calc(100% - 220px);
          }
        }
      `}</style>
    </>
  );
};

export default CertificationsView;
