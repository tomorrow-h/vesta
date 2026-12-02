import { translateUi, useUiTranslations } from "@/i18n/ui";
import { useCallback, useEffect, useState } from "react";
import { Card } from "@/admin/tailadmin/components/ui/card";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import SelectField from "@/components/admin/select-field";
import aboutService, { DEFAULT_ABOUT_DATA } from "../../../services/aboutService";
import "./AboutManagement.css";

export default function AboutManagement() {
  const tUi = useUiTranslations();
  const [form, setForm] = useState(DEFAULT_ABOUT_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await aboutService.getAdmin();
      setForm(result);
    } catch (err) {
      setError(err?.message || translateUi("unableToLoadAboutContent"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateTop = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateContent = (key, value) =>
    setForm((prev) => ({
      ...prev,
      content: { ...prev.content, [key]: value },
    }));

  const updateArrayItem = (section, index, field, value) =>
    setForm((prev) => {
      const list = [...prev.content[section]];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, content: { ...prev.content, [section]: list } };
    });

  const updateShowroom = (field, value) =>
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        showroom: { ...prev.content.showroom, [field]: value },
      },
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await aboutService.saveAdmin(form);
      setNotice(tUi("aboutContentSaved"));
    } catch (err) {
      setError(err?.message || tUi("unableToSaveAboutContent"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="admin-business admin-management about-mgmt">
        <div className="about-mgmt-loading">{tUi("loadingAboutContent")}</div>
      </section>
    );
  }

  return (
    <section className="admin-business admin-management management-page about-mgmt">
      <header className="management-page__header">
        <div className="management-page__heading">
          <h2>{tUi("aboutPageManagement")}</h2>
          <p>{tUi("editBrandContentFiguresProcessAndSeo")}</p>
        </div>
        <div className="management-page__actions">
          <Button type="button" variant="outline" onClick={loadData} disabled={saving}>
            {tUi("refresh2")}</Button>
          <Button type="submit" form="about-management-form" disabled={saving}>
            {saving ? tUi("saving") : tUi("saveChanges")}
          </Button>
        </div>
      </header>

      {notice && (
        <div className="about-mgmt-alert about-mgmt-alert--success" role="status">
          <span>{notice}</span>
          <Button type="button" variant="ghost" onClick={() => setNotice("")}>×</Button>
        </div>
      )}

      {error && (
        <div className="about-mgmt-alert about-mgmt-alert--error" role="alert">
          <span>{error}</span>
          <Button type="button" variant="ghost" onClick={() => setError("")}>×</Button>
        </div>
      )}

      <form id="about-management-form" className="about-mgmt-layout" onSubmit={handleSubmit}>
        <div className="about-mgmt-main">
          {/* BANNER */}
          <Card className="about-mgmt-card">
            <h3>{tUi("1PageBanner")}</h3>
            <div className="about-mgmt-grid">
              <div className="admin-filter-field">
                <FieldLabel htmlFor="about-title">{tUi("pageTitle")}</FieldLabel>
                <Input
                  id="about-title"
                  required
                  value={form.title}
                  onChange={(e) => updateTop("title", e.target.value)}
                />
              </div>
              <div className="admin-filter-field">
                <FieldLabel htmlFor="about-eyebrow">{tUi("eyebrowLabel")}</FieldLabel>
                <Input
                  id="about-eyebrow"
                  value={form.content.eyebrow}
                  onChange={(e) => updateContent("eyebrow", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-hero-heading">{tUi("heroHeading")}</FieldLabel>
                <Input
                  id="about-hero-heading"
                  value={form.content.heroHeading}
                  onChange={(e) => updateContent("heroHeading", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-hero-sub">{tUi("heroDescription")}</FieldLabel>
                <Textarea
                  id="about-hero-sub"
                  rows={3}
                  value={form.content.heroSubtitle}
                  onChange={(e) => updateContent("heroSubtitle", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-image">{tUi("bannerImageUrl")}</FieldLabel>
                <Input
                  id="about-image"
                  placeholder={tUi("httpsLeaveBlankToShowTheVesta")}
                  value={form.imagePath}
                  onChange={(e) => updateTop("imagePath", e.target.value)}
                />
              </div>
            </div>
          </Card>

          {/* STORY */}
          <Card className="about-mgmt-card">
            <h3>{tUi("2PhilosophyStory")}</h3>
            <div className="about-mgmt-grid">
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-story-title">{tUi("sectionHeading")}</FieldLabel>
                <Input
                  id="about-story-title"
                  value={form.content.storyTitle}
                  onChange={(e) => updateContent("storyTitle", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-story-lead">{tUi("featuredQuote")}</FieldLabel>
                <Textarea
                  id="about-story-lead"
                  rows={2}
                  value={form.content.storyLead}
                  onChange={(e) => updateContent("storyLead", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel htmlFor="about-story-body">{tUi("fullStory")}</FieldLabel>
                <Textarea
                  id="about-story-body"
                  rows={6}
                  value={form.content.storyBody}
                  onChange={(e) => updateContent("storyBody", e.target.value)}
                />
              </div>
            </div>
          </Card>

          {/* STATS */}
          <Card className="about-mgmt-card">
            <h3>{tUi("3KeyFigures")}</h3>
            <div className="about-mgmt-grid">
              {form.content.stats.map((item, idx) => (
                <div className="about-mgmt-subcard" key={idx}>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("figure")}{idx + 1}</FieldLabel>
                    <Input
                      value={item.value}
                      onChange={(e) => updateArrayItem("stats", idx, "value", e.target.value)}
                    />
                  </div>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("description")}</FieldLabel>
                    <Input
                      value={item.label}
                      onChange={(e) => updateArrayItem("stats", idx, "label", e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* VALUES */}
          <Card className="about-mgmt-card">
            <h3>{tUi("4CoreValues")}</h3>
            <div className="about-mgmt-stack">
              {form.content.values.map((item, idx) => (
                <div className="about-mgmt-subcard" key={idx}>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("valueTitle")}{idx + 1}</FieldLabel>
                    <Input
                      value={item.title}
                      onChange={(e) => updateArrayItem("values", idx, "title", e.target.value)}
                    />
                  </div>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("description")}</FieldLabel>
                    <Textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => updateArrayItem("values", idx, "description", e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* PROCESS */}
          <Card className="about-mgmt-card">
            <h3>{tUi("5FourStepProcess")}</h3>
            <div className="about-mgmt-grid">
              {form.content.process.map((item, idx) => (
                <div className="about-mgmt-subcard" key={idx}>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("step0")}{idx + 1}</FieldLabel>
                    <Input
                      value={item.title}
                      onChange={(e) => updateArrayItem("process", idx, "title", e.target.value)}
                    />
                  </div>
                  <div className="admin-filter-field">
                    <FieldLabel>{tUi("description")}</FieldLabel>
                    <Textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => updateArrayItem("process", idx, "description", e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* SHOWROOM */}
          <Card className="about-mgmt-card">
            <h3>{tUi("6ShowroomCallToAction")}</h3>
            <div className="about-mgmt-grid">
              <div className="admin-filter-field">
                <FieldLabel>{tUi("showroomHeading")}</FieldLabel>
                <Input
                  value={form.content.showroom.title}
                  onChange={(e) => updateShowroom("title", e.target.value)}
                />
              </div>
              <div className="admin-filter-field">
                <FieldLabel>{tUi("callToActionButton")}</FieldLabel>
                <Input
                  value={form.content.showroom.ctaText}
                  onChange={(e) => updateShowroom("ctaText", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel>{tUi("address2")}</FieldLabel>
                <Input
                  value={form.content.showroom.address}
                  onChange={(e) => updateShowroom("address", e.target.value)}
                />
              </div>
              <div className="admin-filter-field">
                <FieldLabel>{tUi("openingHours2")}</FieldLabel>
                <Input
                  value={form.content.showroom.hours}
                  onChange={(e) => updateShowroom("hours", e.target.value)}
                />
              </div>
              <div className="admin-filter-field">
                <FieldLabel>Hotline</FieldLabel>
                <Input
                  value={form.content.showroom.phone}
                  onChange={(e) => updateShowroom("phone", e.target.value)}
                />
              </div>
              <div className="admin-filter-field about-mgmt-full">
                <FieldLabel>{tUi("contactEmail")}</FieldLabel>
                <Input
                  value={form.content.showroom.email}
                  onChange={(e) => updateShowroom("email", e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* SIDEBAR: STATUS & SEO */}
        <aside className="about-mgmt-sidebar">
          <Card className="about-mgmt-card">
            <h3>{tUi("publicationStatus")}</h3>
            <SelectField
              label={tUi("visibility")}
              value={form.status}
              onChange={(e) => updateTop("status", e.target.value)}
            >
              <option value="published">{tUi("published")}</option>
              <option value="draft">{tUi("draft2")}</option>
            </SelectField>
          </Card>

          <Card className="about-mgmt-card">
            <h3>{tUi("seoSettings")}</h3>
            <div className="about-mgmt-stack">
              <div className="admin-filter-field">
                <FieldLabel htmlFor="about-meta-title">{tUi("metaTitle")}</FieldLabel>
                <Input
                  id="about-meta-title"
                  maxLength={255}
                  value={form.metaTitle}
                  onChange={(e) => updateTop("metaTitle", e.target.value)}
                />
              </div>
              <div className="admin-filter-field">
                <FieldLabel htmlFor="about-meta-desc">{tUi("metaDescription")}</FieldLabel>
                <Textarea
                  id="about-meta-desc"
                  rows={4}
                  maxLength={500}
                  value={form.metaDescription}
                  onChange={(e) => updateTop("metaDescription", e.target.value)}
                />
              </div>
            </div>
          </Card>
        </aside>
      </form>
    </section>
  );
}