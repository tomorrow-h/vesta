import { useUiTranslations } from "@/i18n/ui";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useLocale } from "@/admin/tailadmin/i18n";
import aboutService, { parseAboutResponse } from "../../services/aboutService";
import "./About.css";

export default function About() {
  const tUi = useUiTranslations();
  const locale = useLocale();
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    aboutService
      .getPublic()
      .then((result) => {
        if (active && result) setResponse(result);
      })
      .catch(() => {
        // Giữ fallback mặc định nếu API chưa có dữ liệu hoặc chưa xuất bản.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const data = parseAboutResponse(response, locale);
  const { content, imagePath } = data;
  const paragraphs = String(content.storyBody || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="about-page">
      {/* HERO BANNER */}
      <section className="about-hero">
        <div className="about-container">

          <div className="about-hero-grid">
            <div className="about-hero-copy">
              <span className="about-eyebrow">{content.eyebrow}</span>
              <h1>{content.heroHeading}</h1>
              <p>{content.heroSubtitle}</p>
              <div className="about-hero-actions">
                <Link to="/products" className="about-btn about-btn--primary">
                  {tUi("exploreTheCollection")}</Link>
                <Link to="/contact" className="about-btn about-btn--ghost">
                  {tUi("requestAConsultation")}</Link>
              </div>
            </div>

            <div className="about-hero-visual">
              {imagePath ? (
                <img src={imagePath} alt={data.title} />
              ) : (
                <div className="about-monogram" aria-hidden="true">
                  <span>V</span>
                  <small>CRAFTED FOR LIVING</small>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STORY & PHILOSOPHY */}
      <section className="about-section about-story">
        <div className="about-container about-story-grid">
          <div>
            <span className="about-eyebrow">{tUi("designPhilosophy")}</span>
            <h2>{content.storyTitle}</h2>
            <p className="about-lead">{content.storyLead}</p>
          </div>
          <div className="about-story-body">
            {loading ? (
              <p>{tUi("loadingOurStory")}</p>
            ) : (
              paragraphs.map((text, idx) => <p key={idx}>{text}</p>)
            )}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="about-stats-band">
        <div className="about-container about-stats-grid">
          {content.stats.map((stat, idx) => (
            <div className="about-stat-item" key={idx}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="about-section">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-eyebrow">{tUi("coreValues")}</span>
            <h2>{tUi("whatGuidesOurWork")}</h2>
          </div>

          <div className="about-values-grid">
            {content.values.map((item, idx) => (
              <article className="about-value-card" key={idx}>
                <span className="about-value-index">0{idx + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4-STEP PROCESS */}
      <section className="about-section about-process-band">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-eyebrow">{tUi("ourProcess")}</span>
            <h2>{tUi("fourStepsToAHomeOfYour")}</h2>
          </div>

          <div className="about-process-grid">
            {content.process.map((step, idx) => (
              <div className="about-process-card" key={idx}>
                <span className="about-process-step">
                  {step.step || `0${idx + 1}`}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOWROOM & CTA */}
      <section className="about-section about-showroom">
        <div className="about-container">
          <div className="about-showroom-card">
            <div className="about-showroom-info">
              <span className="about-eyebrow">{tUi("showroomConsultation")}</span>
              <h2>{content.showroom.title}</h2>
              <ul>
                <li>
                  <span>{tUi("address")}</span>
                  <strong>{content.showroom.address}</strong>
                </li>
                <li>
                  <span>{tUi("openingHours")}</span>
                  <strong>{content.showroom.hours}</strong>
                </li>
                <li>
                  <span>Hotline:</span>
                  <strong>{content.showroom.phone}</strong>
                </li>
                <li>
                  <span>Email:</span>
                  <strong>{content.showroom.email}</strong>
                </li>
              </ul>
            </div>

            <div className="about-showroom-cta">
              <p>
                {tUi("exploreWoodAndUpholsterySamplesInPerson")}</p>
              <Link to="/contact" className="about-btn about-btn--gold">
                {content.showroom.ctaText || tUi("bookADesignConsultation")} →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}