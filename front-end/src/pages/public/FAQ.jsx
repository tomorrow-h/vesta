import { useUiTranslations } from "@/i18n/ui";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../routes/paths";
import faqService, {
  FAQ_CATEGORIES,
  FAQ_CATEGORY_MAP,
} from "../../services/faqService";
import "./FAQ.css";

function AskQuestion() {
  const tUi = useUiTranslations();
  const { user, loading } = useAuth();
  const location = useLocation();
  const [category, setCategory] = useState("product");
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (sending || !question.trim()) return;
    setSending(true);
    setFeedback(null);
    try {
      await faqService.submitQuestion({ category, question: question.trim() });
      setQuestion("");
      setFeedback({ text: tUi("faqQuestionReceived"), error: false });
    } catch (error) {
      setFeedback({ text: error.data?.data?.errors?.question || error.message, error: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="faq-contact-box faq-ask" aria-labelledby="faq-ask-title">
      <div>
        <h3 id="faq-ask-title">{tUi("stillLookingForAnAnswer")}</h3>
        <p>{tUi("theVestaTeamIsHereToHelp")}</p>
      </div>
      {user ? (
        <form onSubmit={submit}>
          <label htmlFor="faq-ask-category">{tUi("faqTopics")}</label>
          <select id="faq-ask-category" value={category} onChange={event => setCategory(event.target.value)} disabled={sending}>
            {FAQ_CATEGORIES.map(item => <option key={item.value} value={item.value}>{tUi(item.label)}</option>)}
          </select>
          <label htmlFor="faq-ask-question">{tUi("faqQuestionLabel")}</label>
          <textarea id="faq-ask-question" value={question} onChange={event => setQuestion(event.target.value)}
            maxLength={500} rows={3} required disabled={sending} />
          {feedback && <p role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
          <button type="submit" className="faq-contact-btn" disabled={sending || !question.trim()}>
            {tUi(sending ? "faqSendingQuestion" : "faqSendQuestion")}
          </button>
        </form>
      ) : !loading && (
        <Link to={ROUTES.LOGIN} state={{ from: location }} className="faq-contact-btn">
          {tUi("faqLoginToAsk")}
        </Link>
      )}
    </section>
  );
}

export default function FAQ() {
  const tUi = useUiTranslations();
  const [faqs, setFaqs] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await faqService.getPublicAll({
        category,
        search: debouncedSearch,
      });
      const list = response?.data?.faqs ?? response?.faqs ?? [];
      setFaqs(Array.isArray(list) ? list : []);
      if (list.length > 0) {
        setOpenId((prev) =>
          list.some((item) => item.id === prev) ? prev : list[0].id
        );
      } else {
        setOpenId(null);
      }
    } catch (err) {
      setError(err?.message || tUi("unableToLoadFrequentlyAskedQuestions"));
      setFaqs([]);
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, tUi]);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="faq-page">
      {/* BANNER */}
      <section className="faq-hero">
        <div className="faq-container">

          <span className="faq-eyebrow">{tUi("vestaSupportCenter")}</span>
          <h1>{tUi("frequentlyAskedQuestions")}</h1>
          <p>
            {tUi("quickAnswersAboutProductsOrderingDeliveryInstallation")}</p>

          <div className="faq-search-box">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tUi("searchForATopicEGWarranty")}
              aria-label={tUi("searchQuestions")}
            />
            {search && (
              <button
                type="button"
                className="faq-search-clear"
                onClick={() => setSearch("")}
                aria-label={tUi("clearSearch")}
              >
                ×
              </button>
            )}
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="faq-body">
        <div className="faq-container">
          {/* CATEGORY FILTER TABS */}
          <div className="faq-tabs" role="tablist" aria-label={tUi("faqTopics")}>
            <button
              type="button"
              role="tab"
              aria-selected={category === "all"}
              className={category === "all" ? "active" : ""}
              onClick={() => setCategory("all")}
            >
              {tUi("allTopics")}</button>
            {FAQ_CATEGORIES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={category === item.value}
                className={category === item.value ? "active" : ""}
                onClick={() => setCategory(item.value)}
              >
                {tUi(item.label)}
              </button>
            ))}
          </div>

          {error && (
            <div className="faq-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={loadFaqs}>
                {tUi("tryAgain")}</button>
            </div>
          )}

          {loading ? (
            <div className="faq-state">
              <div className="faq-spinner" />
              <p>{tUi("loadingQuestions")}</p>
            </div>
          ) : faqs.length === 0 ? (
            <div className="faq-state">
              <h3>{tUi("noMatchingQuestions")}</h3>
              <p>
                {tUi("tryDifferentKeywordsOrChooseAnotherTopic")}</p>
              <button
                type="button"
                className="faq-reset-btn"
                onClick={() => {
                  setCategory("all");
                  setSearch("");
                }}
              >
                {tUi("viewAllQuestions")}</button>
            </div>
          ) : (
            <div className="faq-list">
              {faqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <article
                    key={faq.id}
                    className={`faq-item ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(faq.id)}
                    >
                      <div className="faq-question-text">
                        <span className="faq-badge">
                          {FAQ_CATEGORY_MAP[faq.category] ? tUi(FAQ_CATEGORY_MAP[faq.category]) : faq.category}
                        </span>
                        <strong>{faq.question}</strong>
                      </div>
                      <span className="faq-icon" aria-hidden="true">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>

                    <div className="faq-answer-wrap">
                      <div className="faq-answer">
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <AskQuestion />
        </div>
      </section>
    </div>
  );
}
