import { useEffect, useState } from "react";
import "./CandidateDetails.css";

const API_URL = "http://localhost:8081/api/candidates";

function formatAssets(value) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Not available";
  }

  if (amount >= 100) {
    return `₹${(amount / 100).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })} Crore`;
  }

  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })} Lakh`;
}

function formatNumber(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  return Number(value).toLocaleString("en-IN");
}

function CandidateDetails() {
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const candidateId = Number(
    window.location.hash.split("/")[1]
  );

  useEffect(() => {
    let active = true;

    async function fetchCandidate() {
      if (!Number.isInteger(candidateId) || candidateId < 1) {
        setError("Please select a valid candidate.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/${candidateId}`
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Candidate not found."
              : `Server returned ${response.status}`
          );
        }

        const data = await response.json();

        if (active) {
          setCandidate(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load candidate details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchCandidate();

    return () => {
      active = false;
    };
  }, [candidateId]);

  if (loading) {
    return (
      <main className="details-page">
        <a href="#candidate-list" className="details-back-link">
          ← Back to Candidates
        </a>
        <section className="details-not-found">
          <h1>Loading Candidate...</h1>
          <p>Fetching the profile from the sample database.</p>
        </section>
      </main>
    );
  }

  if (error || !candidate) {
    return (
      <main className="details-page">
        <a href="#candidate-list" className="details-back-link">
          ← Back to Candidates
        </a>
        <section className="details-not-found">
          <h1>Candidate Details Unavailable</h1>
          <p>{error || "Candidate not found."}</p>
          <a href="#candidate-list" className="details-primary-link">
            Explore Candidates
          </a>
        </section>
      </main>
    );
  }

  const totalAssets = Number(candidate.assetsLakhs ?? 0);
  const movableAssets = candidate.movableAssetsLakhs;
  const immovableAssets = candidate.immovableAssetsLakhs;
  const liabilities = candidate.liabilitiesLakhs;
  const voteShare = Number(candidate.voteShare ?? 0);
  const criminalCases = Number(candidate.criminalCases ?? 0);
  const wins = Number(candidate.wins ?? 0);
  const electionsParticipated = Number(
    candidate.electionsParticipated ?? 0
  );

  const electionStats = [
    {
      label: "Elections Participated",
      value: electionsParticipated,
    },
    {
      label: "Sample Wins",
      value: wins,
    },
    {
      label: "Votes Received",
      value: formatNumber(candidate.votesReceived),
    },
    {
      label: "Vote Share",
      value: `${voteShare}%`,
    },
    {
      label: "Win Margin",
      value: formatNumber(candidate.winMargin),
    },
    {
      label: "Constituency Turnout",
      value:
        candidate.turnoutPercentage != null
          ? `${candidate.turnoutPercentage}%`
          : "Not available",
    },
  ];

  return (
    <main className="details-page">
      <header className="details-header">
        <a href="#candidate-list" className="details-back-link">
          ← Back to Candidates
        </a>

        <span className="details-eyebrow">
          ELECTION CANDIDATE ANALYZER
        </span>

        <h1>
          Candidate <em>Profile.</em>
        </h1>

        <p>
          Explore the candidate's profile, financial information,
          case count and election performance.
        </p>
      </header>

      <section className="details-content">
        <div className="details-profile-card">
          <div className="details-avatar">
            {(candidate.name || "NA")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)}
          </div>

          <div className="details-profile-info">
            <span className="details-sample-tag">
              FICTIONAL SAMPLE PROFILE
            </span>

            <h2>{candidate.name}</h2>
            <p>{candidate.party}</p>

            <span className="details-constituency">
              {candidate.constituency}
            </span>
          </div>
        </div>

        <section className="details-section">
          <div className="details-section-heading">
            <span>01 / PROFILE</span>
            <h2>Basic Information</h2>
          </div>

          <div className="details-info-grid">
            <article className="details-info-card">
              <span>Political Party</span>
              <strong>{candidate.party}</strong>
            </article>

            <article className="details-info-card">
              <span>Constituency</span>
              <strong>{candidate.constituency}</strong>
            </article>

            <article className="details-info-card">
              <span>Age</span>
              <strong>
                {candidate.age != null
                  ? `${candidate.age} years`
                  : "Not available"}
              </strong>
            </article>

            <article className="details-info-card">
              <span>Education</span>
              <strong>{candidate.education || "Not available"}</strong>
            </article>
          </div>
        </section>

        <section className="details-section">
          <div className="details-section-heading">
            <span>02 / FINANCIALS</span>
            <h2>Assets, Liabilities &amp; Income</h2>
            <p>
              Illustrative financial figures and income-source details.
            </p>
          </div>

          <div className="details-info-grid">
            <article className="details-info-card details-financial-card">
              <span>Total Sample Assets</span>
              <strong>{formatAssets(candidate.assetsLakhs)}</strong>
            </article>

            <article className="details-info-card details-financial-card">
              <span>Total Sample Liabilities</span>
              <strong>{formatAssets(liabilities)}</strong>
            </article>

            <article className="details-info-card">
              <span>Movable Assets</span>
              <strong>{formatAssets(movableAssets)}</strong>
              <small>Illustrative value</small>
            </article>

            <article className="details-info-card">
              <span>Immovable Assets</span>
              <strong>{formatAssets(immovableAssets)}</strong>
              <small>Illustrative value</small>
            </article>
          </div>

          <div className="details-income-grid">
            <article className="details-income-card">
              <div className="details-income-icon">₹</div>
              <div>
                <span>Candidate's Income Source</span>
                <h3>{candidate.selfIncomeSource || "Not available"}</h3>
                <p>Fictional sample information</p>
              </div>
            </article>

            <article className="details-income-card">
              <div className="details-income-icon">₹</div>
              <div>
                <span>Spouse's Income Source</span>
                <h3>{candidate.spouseIncomeSource || "Not available"}</h3>
                <p>Fictional sample information</p>
              </div>
            </article>
          </div>
        </section>

        <section className="details-section">
          <div className="details-section-heading">
            <span>03 / CASE RECORDS</span>
            <h2>Criminal Case Information</h2>
            <p>
              Sample case count stored in the candidate database.
              Individual case records have not been added yet.
            </p>
          </div>

          <div className="details-case-summary">
            <article className="details-summary-card">
              <span>Sample Case Count</span>
              <strong>{criminalCases}</strong>
            </article>

            <article className="details-summary-card">
              <span>Individual Case Details</span>
              <strong>Not available</strong>
            </article>

            <article className="details-summary-card">
              <span>Case Status Breakdown</span>
              <strong>Not available</strong>
            </article>
          </div>

          <article className="details-no-cases">
            <h3>Individual Case Records Not Added</h3>
            <p>
              The current database stores only the total sample case
              count. FIR numbers, court names, legal sections and case
              statuses are not available in the database yet.
            </p>
          </article>

          <p className="details-info-note">
            All records are fictional demonstration data. A case count
            alone does not indicate guilt or a conviction.
          </p>
        </section>

        <section className="details-section">
          <div className="details-section-heading">
            <span>04 / ELECTION</span>
            <h2>Election Performance</h2>
            <p>
              Sample election statistics stored in the database.
            </p>
          </div>

          <div className="details-election-highlight">
            <div>
              <span>Sample Vote Share</span>
              <strong>{voteShare}%</strong>
            </div>

            <div className="details-vote-bar">
              <div
                className="details-vote-bar-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, voteShare))}%`,
                }}
              />
            </div>

            <p>Illustrative vote share for the sample profile.</p>
          </div>

          <div className="details-election-grid">
            {electionStats.map((stat) => (
              <article className="details-election-card" key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </article>
            ))}
          </div>

          <p className="details-info-note">
            Election statistics are fictional demonstration values,
            not real election results.
          </p>
        </section>

        <div className="details-disclaimer">
          <strong>Fictional Demonstration Data</strong>
          <p>
            Every candidate profile, financial figure, case count and
            election statistic on this page is imaginary. This dataset
            is only for demonstrating the Election Candidate Analyzer.
          </p>
        </div>

        <a href="#candidate-list" className="details-primary-link">
          ← Return to Candidate Directory
        </a>
      </section>
    </main>
  );
}

export default CandidateDetails;
