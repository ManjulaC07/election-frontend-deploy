
import { useEffect, useMemo, useState } from "react";
import "./Dashboard.css";

const API_URL = "http://localhost:8081/api/candidates";

const COLORS = [
  "#873B50",
  "#B56A78",
  "#C49A5A",
  "#647C72",
  "#7B7899",
  "#D19B86",
  "#53677D",
  "#A8A080",
];

const read = (obj, camel, snake) =>
  obj?.[camel] ?? obj?.[snake] ?? null;

const number = (value) => {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
};

const formatNumber = (value) =>
  number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 1,
  });

const formatLakhs = (value) =>
  `₹${formatNumber(value)} L`;

function Dashboard() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedParty, setSelectedParty] = useState("All parties");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCandidates() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The API did not return a candidate list.");
        }

        setCandidates(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to load candidate data."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCandidates();

    return () => controller.abort();
  }, []);

  const getParty = (candidate) =>
    read(candidate, "partyCode", "party_code") ||
    candidate.party ||
    "Unknown";

  const getAssets = (candidate) =>
    number(read(candidate, "assetsLakhs", "assets_lakhs"));

  const getLiabilities = (candidate) =>
    number(
      read(candidate, "liabilitiesLakhs", "liabilities_lakhs")
    );

  const getCriminalCases = (candidate) =>
    number(
      read(candidate, "criminalCases", "criminal_cases")
    );

  const getVoteShare = (candidate) =>
    number(read(candidate, "voteShare", "vote_share"));

  const getVotes = (candidate) =>
    number(read(candidate, "votesReceived", "votes_received"));

  const getWins = (candidate) => number(candidate.wins);

  const getTurnout = (candidate) =>
    number(
      read(candidate, "turnoutPercentage", "turnout_percentage")
    );

  const partyData = useMemo(() => {
    const groups = {};

    candidates.forEach((candidate) => {
      const party = getParty(candidate);
      groups[party] = (groups[party] || 0) + 1;
    });

    const sorted = Object.entries(groups)
      .map(([party, count]) => ({ party, count }))
      .sort((a, b) => b.count - a.count);

    const topParties = sorted.slice(0, 7);
    const remaining = sorted.slice(7);

    if (remaining.length > 0) {
      topParties.push({
        party: "Other parties",
        count: remaining.reduce((sum, item) => sum + item.count, 0),
      });
    }

    return topParties.map((item, index) => ({
      ...item,
      color: COLORS[index % COLORS.length],
      percentage: candidates.length
        ? (item.count / candidates.length) * 100
        : 0,
    }));
  }, [candidates]);

  const stats = useMemo(() => {
    const total = candidates.length;

    const constituencies = new Set(
      candidates
        .map((candidate) => candidate.constituency)
        .filter(Boolean)
    ).size;

    const totalCases = candidates.reduce(
      (sum, candidate) => sum + getCriminalCases(candidate),
      0
    );

    const totalAssets = candidates.reduce(
      (sum, candidate) => sum + getAssets(candidate),
      0
    );

    const averageAssets = total
      ? totalAssets / total
      : 0;

    const candidatesWithCases = candidates.filter(
      (candidate) => getCriminalCases(candidate) > 0
    ).length;

    return [
      {
        label: "Total candidates",
        value: formatNumber(total),
        note: "Candidate records retrieved",
        icon: "01",
      },
      {
        label: "Constituencies",
        value: formatNumber(constituencies),
        note: "Distinct constituency names",
        icon: "02",
      },
      {
        label: "Reported criminal cases",
        value: formatNumber(totalCases),
        note: `${formatNumber(candidatesWithCases)} records with cases`,
        icon: "03",
      },
      {
        label: "Average declared assets",
        value: formatLakhs(averageAssets),
        note: "Average per candidate record",
        icon: "04",
      },
    ];
  }, [candidates]);

  const topVoteShare = useMemo(
    () =>
      [...candidates]
        .filter((candidate) => getVoteShare(candidate) > 0)
        .sort((a, b) => getVoteShare(b) - getVoteShare(a))
        .slice(0, 8),
    [candidates]
  );

  const performance = useMemo(
    () =>
      [...candidates]
        .sort((a, b) => {
          const shareDifference = getVoteShare(b) - getVoteShare(a);

          if (shareDifference !== 0) return shareDifference;

          return getVotes(b) - getVotes(a);
        })
        .slice(0, 15),
    [candidates]
  );

  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();

    return performance.filter((candidate) => {
      const matchesParty =
        selectedParty === "All parties" ||
        getParty(candidate) === selectedParty;

      const matchesSearch =
        !query ||
        [
          candidate.name,
          candidate.party,
          getParty(candidate),
          candidate.constituency,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      return matchesParty && matchesSearch;
    });
  }, [performance, search, selectedParty]);

  const parties = useMemo(
    () =>
      [...new Set(candidates.map(getParty))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [candidates]
  );

  const maxPartyCount = Math.max(
    1,
    ...partyData.map((item) => item.count)
  );

  const maxVoteShare = Math.max(
    1,
    ...topVoteShare.map(getVoteShare)
  );

  if (loading) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-state">
          <span className="dashboard-loader" />
          <p>Connecting to your candidate database...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-state dashboard-error">
          <span className="dashboard-state-icon">!</span>
          <p className="dashboard-kicker">CONNECTION STATUS</p>
          <h1>Unable to load dashboard</h1>
          <p>{error}</p>
          <p>
            Check that Spring Boot is running on port 8081.
          </p>
          <button
            className="dashboard-primary-button"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
          <a className="dashboard-home-link" href="/">
            ← Back to Home
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-header">
          <a href="/" className="dashboard-brand">
            <span className="dashboard-brand-mark">E</span>
            <span>
              <strong>Election</strong>
              <small>CANDIDATE ANALYZER</small>
            </span>
          </a>

          <a className="dashboard-back-link" href="/">
            <span aria-hidden="true">←</span>
            Back to Home
          </a>
        </header>

        <section className="dashboard-hero">
          <div className="dashboard-hero-copy">
            <p className="dashboard-kicker">
              YOUR DATA, MADE CLEARER
            </p>
            <h1>
              Election
              <br />
              <span>Dashboard.</span>
            </h1>
            <p className="dashboard-subtitle">
              Explore candidate records, party representation,
              declared assets and recorded election performance
              in one place.
            </p>

            <div className="dashboard-live-indicator">
              <span />
              Connected to candidate API
            </div>
          </div>

          <div className="dashboard-hero-art" aria-hidden="true">
            <div className="dashboard-art-ring dashboard-ring-one" />
            <div className="dashboard-art-ring dashboard-ring-two" />
            <div className="dashboard-art-center">
              <span>EC</span>
              <small>INSIGHTS</small>
            </div>
            <span className="dashboard-art-label label-top">
              DATA
            </span>
            <span className="dashboard-art-label label-bottom">
              ANALYSIS
            </span>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">AT A GLANCE</p>
              <h2>Database overview</h2>
            </div>
            <span className="dashboard-section-note">
              {formatNumber(candidates.length)} records loaded
            </span>
          </div>

          <div className="dashboard-stats">
            {stats.map((stat, index) => (
              <article
                className="dashboard-stat-card"
                key={stat.label}
                style={{ "--stat-index": index }}
              >
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-index">
                    {stat.icon}
                  </span>
                  <span className="dashboard-stat-line" />
                </div>
                <p>{stat.label}</p>
                <h3>{stat.value}</h3>
                <span className="dashboard-stat-note">
                  {stat.note}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">PARTY REPRESENTATION</p>
              <h2>Who is represented?</h2>
            </div>
            <span className="dashboard-section-note">
              {formatNumber(parties.length)} distinct party values
            </span>
          </div>

          <div className="dashboard-panel dashboard-party-panel">
            {partyData.length === 0 ? (
              <p className="dashboard-empty">
                No candidate records available.
              </p>
            ) : (
              <>
                <div className="dashboard-panel-intro">
                  <div>
                    <span className="dashboard-mini-label">
                      CANDIDATE DISTRIBUTION
                    </span>
                    <h3>Candidate records by party</h3>
                  </div>
                  <span className="dashboard-total-pill">
                    {formatNumber(candidates.length)} total
                  </span>
                </div>

                <div className="dashboard-party-layout">
                  <div className="dashboard-party-list">
                    {partyData.map((item) => (
                      <div
                        className="dashboard-party-row"
                        key={item.party}
                      >
                        <div className="dashboard-party-row-top">
                          <div className="dashboard-party-name">
                            <span
                              className="dashboard-party-dot"
                              style={{
                                backgroundColor: item.color,
                              }}
                            />
                            <span>{item.party}</span>
                          </div>
                          <strong>
                            {formatNumber(item.count)}
                          </strong>
                        </div>

                        <div className="dashboard-bar-track">
                          <div
                            className="dashboard-bar-fill"
                            style={{
                              width: `${
                                (item.count / maxPartyCount) * 100
                              }%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>

                        <span className="dashboard-party-percent">
                          {item.percentage.toFixed(1)}% of records
                        </span>
                      </div>
                    ))}
                  </div>

                  <aside className="dashboard-party-summary">
                    <div className="dashboard-summary-decoration">
                      <span />
                      <span />
                      <span />
                    </div>
                    <p>PARTY OVERVIEW</p>
                    <h3>{formatNumber(parties.length)}</h3>
                    <span>Distinct party values in the database</span>
                    <div className="dashboard-summary-divider" />
                    <strong>{formatNumber(candidates.length)}</strong>
                    <span>Candidate records in total</span>
                  </aside>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">ELECTION PERFORMANCE</p>
              <h2>Vote-share overview</h2>
            </div>
            <span className="dashboard-section-note">
              Highest recorded values
            </span>
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-intro">
              <div>
                <span className="dashboard-mini-label">
                  CANDIDATE COMPARISON
                </span>
                <h3>Top candidates by recorded vote share</h3>
              </div>
            </div>

            {topVoteShare.length === 0 ? (
              <p className="dashboard-empty">
                Vote-share values are not available in the returned
                candidate records.
              </p>
            ) : (
              <div className="dashboard-vote-chart">
                {topVoteShare.map((candidate, index) => {
                  const share = getVoteShare(candidate);

                  return (
                    <div
                      className="dashboard-vote-row"
                      key={candidate.id ?? `${candidate.name}-${index}`}
                    >
                      <div className="dashboard-vote-person">
                        <span className="dashboard-vote-rank">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <strong>{candidate.name || "Unknown candidate"}</strong>
                          <span>
                            {getParty(candidate)}
                            {candidate.constituency
                              ? ` · ${candidate.constituency}`
                              : ""}
                          </span>
                        </div>
                      </div>

                      <div className="dashboard-vote-track">
                        <div
                          className="dashboard-vote-fill"
                          style={{
                            width: `${
                              (Math.min(100, Math.max(0, share)) /
                                maxVoteShare) *
                              100
                            }%`,
                            backgroundColor:
                              COLORS[index % COLORS.length],
                          }}
                        />
                      </div>

                      <strong className="dashboard-vote-value">
                        {share.toFixed(2)}%
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="dashboard-chart-footnote">
              This chart uses the vote-share values returned by your
              database. Missing or zero values are not shown.
            </p>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">CANDIDATE EXPLORER</p>
              <h2>Candidate records</h2>
              <p className="dashboard-heading-description">
                Search the highest-ranked records shown below.
              </p>
            </div>
            <span className="dashboard-section-note">
              Top {performance.length} records
            </span>
          </div>

          <div className="dashboard-panel dashboard-records-panel">
            <div className="dashboard-filters">
              <label className="dashboard-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search candidate or constituency..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>

              <select
                aria-label="Filter by party"
                value={selectedParty}
                onChange={(event) =>
                  setSelectedParty(event.target.value)
                }
              >
                <option>All parties</option>
                {parties.map((party) => (
                  <option key={party} value={party}>
                    {party}
                  </option>
                ))}
              </select>
            </div>

            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Party</th>
                    <th>Constituency</th>
                    <th>Votes</th>
                    <th>Vote share</th>
                    <th>Cases</th>
                    <th>Assets</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate, index) => (
                    <tr
                      key={candidate.id ?? `${candidate.name}-${index}`}
                    >
                      <td>
                        <div className="dashboard-table-person">
                          <span>
                            {(candidate.name || "?")
                              .trim()
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                          <strong>
                            {candidate.name || "Unknown candidate"}
                          </strong>
                        </div>
                      </td>
                      <td>
                        <span className="dashboard-party-badge">
                          {getParty(candidate)}
                        </span>
                      </td>
                      <td>{candidate.constituency || "—"}</td>
                      <td>{formatNumber(getVotes(candidate))}</td>
                      <td>
                        <strong className="dashboard-table-share">
                          {getVoteShare(candidate).toFixed(2)}%
                        </strong>
                      </td>
                      <td>{formatNumber(getCriminalCases(candidate))}</td>
                      <td>{formatLakhs(getAssets(candidate))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredCandidates.length === 0 && (
                <p className="dashboard-empty">
                  No records match your search and party filter.
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          <a href="/" className="dashboard-footer-brand">
            ELECTION CANDIDATE ANALYZER
          </a>
          <span>
            Analysis based on records returned by your database API.
          </span>
          <a href="/" className="dashboard-footer-link">
            Back to Home ↑
          </a>
        </footer>
      </div>
    </main>
  );
}

export default Dashboard;
