import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import tnMap from "../assets/Tamilnadu_Map.jpeg";
import "./Home.css";
import { useState } from "react";

const newsItems = [
  "Explore candidate backgrounds before making an informed choice",
  "Understand election performance through candidate records",
  "Review declared assets, liabilities and criminal case information",
  "Compare candidates using organised election information",
];

const features = [
  {
    number: "01",
    title: "Criminal Case Analysis",
    description:
      "Explore available candidate case records and understand the reported legal background of candidates.",
    icon: "§",
  },
  {
    number: "02",
    title: "Assets & Liabilities",
    description:
      "Review declared assets, liabilities and financial details in a clear, organised format.",
    icon: "₹",
  },
  {
    number: "03",
    title: "Election Performance",
    description:
      "Explore election results and candidate performance information wherever records are available.",
    icon: "↗",
  },
  {
    number: "04",
    title: "Candidate Comparison",
    description:
      "Compare selected candidates side by side to understand their available records and details.",
    icon: "⇄",
  },
];

function ProjectOverview() {
  return (
    <div className="overview-card">
      <div className="overview-topline">
        <span className="overview-dot" />
        PROJECT OVERVIEW
        <span className="overview-year">2026</span>
      </div>

      <h2>Election information, made easier to understand.</h2>

      <p className="overview-description">
        A candidate analysis platform designed to bring important election
        information together in one place.
      </p>

      <div className="overview-divider" />

      <div className="overview-item">
        <span className="overview-item-number">01</span>
        <div>
          <h3>Candidate Profiles</h3>
          <p>Basic details and background information</p>
        </div>
      </div>

      <div className="overview-item">
        <span className="overview-item-number">02</span>
        <div>
          <h3>Public Records</h3>
          <p>Declared financial and case information</p>
        </div>
      </div>

      <div className="overview-item">
        <span className="overview-item-number">03</span>
        <div>
          <h3>Comparative Insights</h3>
          <p>Election records presented for easier comparison</p>
        </div>
      </div>

      <div className="overview-note">
        <span>i</span>
        Academic project · Sample data may be used
      </div>
    </div>
  );
}

function Home() {
    const [constituencySearch, setConstituencySearch] = useState("");

const constituencies = [
  "Chennai Central",
  "Madurai North",
  "Coimbatore South",
  "Tiruchirappalli East",
  "Salem North",
  "Tirunelveli",
];

const filteredConstituencies = constituencies.filter((name) =>
  name.toLowerCase().includes(constituencySearch.trim().toLowerCase())
);
  return (
    <div className="eca-home">
      <Navbar />

      <div className="news-ticker" aria-label="Election information updates">
        <div className="ticker-label">
          <span className="ticker-live-dot" />
          ELECTION BRIEF
        </div>

        <div className="ticker-window">
          <div className="ticker-track">
            {[...newsItems, ...newsItems].map((item, index) => (
              <span className="ticker-item" key={`${item}-${index}`}>
                <span className="ticker-star">✦</span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <main>
        <section className="eca-hero" id="home">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="hero-eyebrow">
                <span />
                TAMIL NADU · ELECTION INFORMATION
              </div>

              <h1>
                Know Your
                <br />
                Candidate<span className="hero-period">.</span>
              </h1>

              <p className="hero-tamil">
                உங்கள் வேட்பாளரை அறிந்து கொள்ளுங்கள்
              </p>

              <p className="hero-description">
                Go beyond the name on the ballot. Explore candidate
                backgrounds, declared assets, case records and election
                performance through one organised platform.
              </p>

              <div className="hero-actions">
                <a className="primary-button" href="#features">
                  Explore the Project <span>↗</span>
                </a>
                <a className="secondary-button" href="#about">
                  Learn More <span>↓</span>
                </a>
              </div>

              <div className="hero-footnote">
                <span className="footnote-line" />
                INFORMATION · ANALYSIS · TRANSPARENCY
              </div>
            </div>

            <div className="hero-panel-wrap">
              <div className="panel-index">PROJECT / 001</div>
              <ProjectOverview />
              <div className="panel-caption">
                A clearer view of candidate information 
              </div>
            </div>
          </div>

          <div className="hero-bottom-label">
            <span>01</span>
            <span className="hero-bottom-line" />
            <span>DISCOVER · UNDERSTAND · COMPARE</span>
          </div>
        </section>

        <section className="intro-strip" id="about">
          <div className="intro-strip-inner">
            <span className="intro-kicker">THE PURPOSE</span>
            <p>
              Better access to election information helps people{" "}
              <em>make more informed decisions.</em>
            </p>
          </div>
        </section>

        
<section className="constituency-section" id="candidates">
  <div className="section-heading">
    <div>
      <span className="section-kicker">EXPLORE THE REGION</span>
      <h2>
        A closer look at <em>Tamil Nadu.</em>
      </h2>
    </div>
    <p>
      Search for a constituency and explore the candidate
      information available for that area.
    </p>
  </div>

  <div className="map-card">
    <div className="map-visual">
      <div className="map-grid-pattern" />
      <img
        src={tnMap}
        alt="Map of Tamil Nadu"
        className="tamilnadu-map"
      />
      <span className="map-stamp">TN / INDIA</span>
    </div>

    <div className="map-info">
      <span className="section-kicker">
        CONSTITUENCY EXPLORER
      </span>

      <h3>Find your constituency.</h3>

      <p>
        Enter a constituency name to explore the candidates
        listed for that area.
      </p>

      <div className="constituency-search">
        <label htmlFor="constituency-search-input">
          Search Constituency
        </label>

        <input
          id="constituency-search-input"
          type="text"
          placeholder="e.g. Chennai Central"
          value={constituencySearch}
          onChange={(event) =>
            setConstituencySearch(event.target.value)
          }
          list="constituency-options"
        />

        <datalist id="constituency-options">
          {filteredConstituencies.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        {constituencySearch.trim() !== "" && (
          <div className="constituency-search-results">
            {filteredConstituencies.length > 0 ? (
              filteredConstituencies.map((name) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => setConstituencySearch(name)}
                >
                  {name}
                </button>
              ))
            ) : (
              <p>No matching sample constituency found.</p>
            )}
          </div>
        )}

        <button
          type="button"
          className="constituency-search-button"
          disabled={
            !constituencies.some(
              (name) =>
                name.toLowerCase() ===
                constituencySearch.trim().toLowerCase()
            )
          }
          onClick={() => {
            const selected = constituencies.find(
              (name) =>
                name.toLowerCase() ===
                constituencySearch.trim().toLowerCase()
            );

            if (selected) {
              window.location.hash =
                `#candidate-list/${encodeURIComponent(selected)}`;
            }
          }}
        >
          View Candidates <span>→</span>
        </button>
      </div>

      <div className="map-disclaimer">
        <span>i</span>
        This demonstration currently uses sample constituency names.
      </div>
    </div>
  </div>
</section>



        <section className="features-section" id="features">
          <div className="section-heading features-heading">
            <div>
              <span className="section-kicker">WHAT YOU CAN EXPLORE</span>
              <h2>
                More than just <em>a name.</em>
              </h2>
            </div>
            <p>
              Key project modules help organise candidate records into
              understandable sections.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <div className="feature-card-top">
                  <span className="feature-number">{feature.number}</span>
                  <span className="feature-icon">{feature.icon}</span>
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <div className="feature-card-bottom">
                  <span>PROJECT MODULE</span>
                  <span className="feature-arrow">↗</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="closing-section">
          <div className="closing-content">
            <span className="section-kicker">LOOK BEYOND THE BALLOT</span>
            <h2>
              Information brings
              <br />
              <em>perspective.</em>
            </h2>
            <p>
              Explore the records. Understand the details. Make information
              easier to navigate.
            </p>
            <a className="closing-button" href="#home">
              Back to the beginning <span>↑</span>
            </a>
          </div>
          <div className="closing-decoration">ECA</div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;