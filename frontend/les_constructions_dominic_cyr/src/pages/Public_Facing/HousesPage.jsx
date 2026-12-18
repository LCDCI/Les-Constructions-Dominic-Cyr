import { useEffect, useState } from 'react';
import { MdArrowBackIos, MdArrowForwardIos } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ProjectsFooter from '../../components/Footers/ProjectsFooter';
import { usePageTranslations } from '../../hooks/usePageTranslations';
import ProjectBanner from '../../components/ProjectBanner';
import { getFileUrl } from '../../utils/filesService';
import { normalizeLanguage } from '../../utils/language';
import { projectApi } from '../../features/projects/api/projectApi';
import { fetchPublicSiteContent } from '../../features/siteContent/api/siteContentApi';
import '../../styles/Public_Facing/houses.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE || '/api/v1';

export default function HousesPage() {
  const { t } = usePageTranslations('houses');
  const { i18n } = useTranslation();
  const { projectIdentifier, houseId } = useParams();
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [project, setProject] = useState(null);
  const [pageContent, setPageContent] = useState({});
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (!projectIdentifier) return undefined;
    let active = true;
    projectApi
      .getProjectById(projectIdentifier)
      .then(projectData => {
        if (active) setProject(projectData);
      })
      .catch(() => {
        if (active) setProject(null);
      });
    return () => {
      active = false;
    };
  }, [projectIdentifier]);

  useEffect(() => {
    if (!projectIdentifier) return undefined;
    let active = true;
    const language = normalizeLanguage(i18n.language);

    fetchPublicSiteContent(language, `houses-${projectIdentifier}`)
      .then(items => {
        if (!active) return;
        const content = Object.fromEntries(
          (Array.isArray(items) ? items : [])
            .filter(item => item.contentText)
            .map(item => [item.pageKey, item.contentText])
        );
        setPageContent({
          title: t('title', 'Houses'),
          subtitle: t(
            'subtitle',
            'Explore available home designs for this project.'
          ),
          introSubtitle: t('introSubtitle', 'Available house models'),
          introText: t(
            'introText',
            'Explore the house models available for this project.'
          ),
          ...content,
        });
      })
      .catch(() => {
        if (!active) return;
        setPageContent({
          title: t('title', 'Houses'),
          subtitle: t(
            'subtitle',
            'Explore available home designs for this project.'
          ),
          introSubtitle: t('introSubtitle', 'Available house models'),
          introText: t(
            'introText',
            'Explore the house models available for this project.'
          ),
        });
      });

    return () => {
      active = false;
    };
  }, [i18n.language, projectIdentifier, t]);

  useEffect(() => {
    let cancelled = false;

    const fetchHouses = async () => {
      try {
        setLoading(true);
        const query = projectIdentifier
          ? `?projectIdentifier=${encodeURIComponent(projectIdentifier)}`
          : '';
        const response = await fetch(`${API_BASE_URL}/houses${query}`);
        if (!response.ok) throw new Error('fetchFailed');
        const data = await response.json();
        if (!cancelled) setHouses(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        if (!cancelled) setError(fetchError.message || 'fetchFailed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHouses();
    return () => {
      cancelled = true;
    };
  }, [projectIdentifier]);

  useEffect(() => {
    if (!houseId) {
      setSelectedHouse(null);
      setSelectedImageIndex(0);
      return;
    }
    const house = houses.find(item => item.houseIdentifier === houseId);
    if (house) {
      setSelectedHouse(house);
      setSelectedImageIndex(0);
    }
  }, [houseId, houses]);

  const getImageUrl = imageIdentifier => {
    if (!imageIdentifier) return '/fallback.jpg';
    return getFileUrl(imageIdentifier);
  };

  const getHouseImages = house =>
    [house.imageIdentifier, house.secondImageIdentifier].filter(Boolean);

  const getHouseDescription = house => {
    const isFrench = normalizeLanguage(i18n.language) === 'fr';
    return (
      (isFrench ? house.descriptionFr : house.descriptionEn) ||
      house.description ||
      (isFrench ? house.descriptionEn : house.descriptionFr) ||
      ''
    );
  };

  const hasHouseValue = value =>
    value !== null && value !== undefined && String(value).trim() !== '';

  const selectedImages = selectedHouse ? getHouseImages(selectedHouse) : [];
  const selectedImage =
    selectedImages[selectedImageIndex] || selectedImages[0] || null;

  if (loading) {
    return (
      <div
        className="houses-page"
        style={{
          '--tertiary-color': project?.tertiaryColor || undefined,
          '--project-tertiary': project?.tertiaryColor || project?.buyerColor,
          '--project-buyer': project?.buyerColor || project?.tertiaryColor,
        }}
      >
        <div className="houses-state">{t('loading', 'Loading houses...')}</div>
      </div>
    );
  }

  return (
    <div
      className="houses-page"
      style={{
        '--primary-color': project?.primaryColor || '#aab2a6',
        '--project-primary': project?.primaryColor || '#aab2a6',
        '--tertiary-color': project?.tertiaryColor || project?.buyerColor,
        '--project-tertiary': project?.tertiaryColor || project?.buyerColor,
        '--project-buyer': project?.buyerColor || project?.tertiaryColor,
      }}
    >
      <ProjectBanner projectIdentifier={projectIdentifier} project={project}>
        <div className="houses-banner-content">
          <h1 className="houses-banner-title">
            {pageContent.title || t('title', 'Houses')}
          </h1>
          <span className="houses-banner-subtitle">
            {pageContent.subtitle ||
              t('subtitle', 'Explore available home designs for this project.')}
          </span>
          <span
            className="houses-banner-divider"
            style={{ backgroundColor: project?.tertiaryColor || '#ffffff' }}
            aria-hidden="true"
          />
        </div>
      </ProjectBanner>

      <main className="houses-content">
        <div className="houses-container">
          <h1 className="sr-only">
            {projectIdentifier === 'proj-001-foresta'
              ? 'Föresta homes in Saint-Alphonse-de-Granby'
              : 'Residential homes'}
          </h1>
          {(pageContent.introSubtitle || pageContent.introText) && (
            <section className="houses-intro-content" aria-label="House models">
              {pageContent.introSubtitle && (
                <h2>{pageContent.introSubtitle}</h2>
              )}
              {pageContent.introText && <p>{pageContent.introText}</p>}
            </section>
          )}
          {error ? (
            <p className="houses-state houses-error">
              {t(error, t('fetchFailed', 'Failed to load houses.'))}
            </p>
          ) : houses.length === 0 ? (
            <p className="houses-state">{t('empty', 'No houses found.')}</p>
          ) : (
            <div className="houses-grid">
              {houses.map(house => {
                return (
                  <article key={house.houseIdentifier} className="house-card">
                    <div className="house-image-container">
                      <img
                        src={getImageUrl(house.imageIdentifier)}
                        alt={house.houseName || t('imageAlt', 'House')}
                        className="house-image"
                        onError={event => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = '/fallback.jpg';
                        }}
                      />
                    </div>
                    <h2 className="house-title">{house.houseName}</h2>
                    {house.location && (
                      <p className="house-location">{house.location}</p>
                    )}
                    {getHouseDescription(house) && (
                      <p className="house-description">
                        {getHouseDescription(house)}
                      </p>
                    )}
                    <div className="house-details">
                      {hasHouseValue(house.numberOfBedrooms) && (
                        <span>
                          {t('bedrooms', 'Bedrooms')}: {house.numberOfBedrooms}
                        </span>
                      )}
                      {hasHouseValue(house.numberOfBathrooms) && (
                        <span>
                          {t('bathrooms', 'Bathrooms')}:{' '}
                          {house.numberOfBathrooms}
                        </span>
                      )}
                      {hasHouseValue(house.numberOfRooms) && (
                        <span>
                          {t('rooms', 'Rooms')}: {house.numberOfRooms}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="house-button"
                      onClick={() => {
                        setSelectedHouse(house);
                        setSelectedImageIndex(0);
                      }}
                    >
                      {t('viewHouse', 'View this house')}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      {selectedHouse && (
        <div
          className="house-image-modal-overlay"
          role="presentation"
          onClick={() => setSelectedHouse(null)}
        >
          <div
            className="house-image-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="house-image-modal-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="house-image-modal-close"
              onClick={() => setSelectedHouse(null)}
              aria-label={t('close', 'Close')}
            >
              ×
            </button>
            {selectedImages.length > 1 && (
              <>
                <button
                  type="button"
                  className="house-image-modal-nav house-image-modal-prev"
                  onClick={() =>
                    setSelectedImageIndex(
                      index =>
                        (index - 1 + selectedImages.length) %
                        selectedImages.length
                    )
                  }
                  aria-label={t('previousImage', 'Previous image')}
                >
                  <MdArrowBackIos />
                </button>
                <button
                  type="button"
                  className="house-image-modal-nav house-image-modal-next"
                  onClick={() =>
                    setSelectedImageIndex(
                      index => (index + 1) % selectedImages.length
                    )
                  }
                  aria-label={t('nextImage', 'Next image')}
                >
                  <MdArrowForwardIos />
                </button>
              </>
            )}
            <img
              src={getImageUrl(selectedImage)}
              alt={selectedHouse.houseName || t('imageAlt', 'House')}
              className="house-image-modal-photo"
            />
            {selectedImages.length > 1 && (
              <div
                className="house-image-modal-pagination"
                role="group"
                aria-label={t('imageCarousel', 'Image carousel')}
              >
                <span aria-live="polite">
                  {selectedImageIndex + 1} / {selectedImages.length}
                </span>
                <div className="house-image-modal-indicators">
                  {selectedImages.map((image, index) => (
                    <button
                      key={image}
                      type="button"
                      className={`house-image-modal-indicator${index === selectedImageIndex ? ' active' : ''}`}
                      onClick={() => setSelectedImageIndex(index)}
                      aria-label={`${t('imageAlt', 'House')} ${index + 1}`}
                      aria-pressed={index === selectedImageIndex}
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="house-image-modal-caption">
              <h2 id="house-image-modal-title">{selectedHouse.houseName}</h2>
              {selectedHouse.location && <p>{selectedHouse.location}</p>}
              {getHouseDescription(selectedHouse) && (
                <p>{getHouseDescription(selectedHouse)}</p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="houses-back-button-container">
        <button
          type="button"
          className="houses-back-button"
          onClick={() => navigate(`/projects/${projectIdentifier}/overview`)}
        >
          {t('backToProject', 'Retour au projet résidentiel')}
        </button>
      </div>
      <ProjectsFooter projectId={projectIdentifier} />
    </div>
  );
}
