import React, { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./CandidateComparison.css";

const API_URL = "http://localhost:8081/api/candidates";

const COLORS = {
  burgundy: "#A65365",
  rose: "#D9A0A9",
  gold: "#C7A15A",
  track: "#F0E6E3",
  text: "#382F32",
  muted: "#827579",
};

const getValue = (candidate, ...keys) => {
  if (!candidate) return null;

  for (const key of keys) {
    const value = candidate[key];
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }

  return null;
};

const getNumber = (candidate, ...keys) => {
  const value = getValue(candidate, ...keys);
  if (value === null) return 0;

  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const formatLakhs = (value) => `₹${formatNumber(value)} L`;

const getName = (candidate) =>
  getValue(candidate, "name") || "Candidate";

const getParty = (candidate) =>
  getValue(candidate, "party") || "Party not available";

const getConstituency = (candidate) =>
  getValue(candidate, "constituency") || "Constituency not available";

const getPhoto = (candidate) =>
  getValue(candidate, "photoUrl", "photo_url");

function CandidateAvatar({ candidate, large = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const photo = getPhoto(candidate);

  useEffect(() => {
    setImageFailed(false);
  }, [photo]);

  const initials = getName(candidate)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`compare-avatar ${large ? "avatar-large" : ""}`}>
      {photo && !imageFailed ? (
        <img
          src={photo}
          alt={getName(candidate)}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>{initials || "C"}</span>
      )}
    </div>
  );
}

function CandidateSelector({
  label,
  candidates,
  selectedId,
  onChange,
  candidate,
}) {
  return (
    <div className="candidate-selector">
      <label className="eyebrow">{label}</label>

      <select
        value={selectedId}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      >
        {candidates.map((item) => (
          <option key={item.id} value={String(item.id)}>
            {getName(item)} — {getConstituency(item)}
          </option>
        ))}
      </select>

      {candidate && (
        <div className="selector-preview">
          <CandidateAvatar candidate={candidate} />
          <div className="selector-details">
            <strong>{getName(candidate)}</strong>
            <span>{getParty(candidate)}</span>
            <small>{getConstituency(candidate)}</small>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHeading({ number, title, description }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="comparison-tooltip">
      {label && <strong>{label}</strong>}

      {payload.map((item, index) => (
        <div key={`${item.dataKey}-${index}`} className="tooltip-line">
          <span
            className="tooltip-dot"
            style={{ background: item.color || item.fill }}
          />
          <span>{item.name}: </span>
          <b>{formatNumber(item.value)}</b>
        </div>
      ))}
    </div>
  );
}

function VoteShareDonut({ candidate, color }) {
  const share = getNumber(candidate, "voteShare", "vote_share");
  const safeShare = Math.min(100, Math.max(0, share));

  const data = [
    { name: "Vote share", value: safeShare },
    { name: "Remaining share", value: 100 - safeShare },
  ];

  return (
    <div className="donut-item">
      <div className="donut-chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="69%"
              outerRadius="91%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={1}
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="#EFE7E3" />
            </Pie>
            <Tooltip
              formatter={(value, name) => [
                `${formatNumber(value)}%`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="donut-center">
          <strong>{formatNumber(share)}%</strong>
          <span>Vote share</span>
        </div>
      </div>

      <strong className="donut-name">{getName(candidate)}</strong>
      <span className="donut-party">{getParty(candidate)}</span>
    </div>
  );
}

function ComparisonMetric({
  label,
  firstValue,
  secondValue,
  format = formatNumber,
}) {
  const first = Number(firstValue) || 0;
  const second = Number(secondValue) || 0;
  const max = Math.max(first, second, 1);

  return (
    <div className="metric-comparison">
      <div className="metric-value-line">
        <strong className="value-first">{format(firstValue)}</strong>
        <span>{label}</span>
        <strong className="value-second">{format(secondValue)}</strong>
      </div>

      <div className="metric-track">
        <div
          className="metric-fill fill-first"
          style={{ width: `${(first / max) * 100}%` }}
        />
      </div>

      <div className="metric-track">
        <div
          className="metric-fill fill-second"
          style={{ width: `${(second / max) * 100}%` }}
        />
      </div>
    </div>
  );
}

function ProfilePanel({ candidate, label, color }) {
  const assets = getNumber(candidate, "assetsLakhs", "assets_lakhs");
  const liabilities = getNumber(
    candidate,
    "liabilitiesLakhs",
    "liabilities_lakhs"
  );

  return (
    <article className="profile-panel">
      <div className="profile-topline">
        <span>{label}</span>
        <span className="profile-dot" style={{ background: color }} />
      </div>

      <div className="profile-identity">
        <CandidateAvatar candidate={candidate} large />
        <div>
          <h3>{getName(candidate)}</h3>
          <p>{getParty(candidate)}</p>
          <span>{getConstituency(candidate)}</span>
        </div>
      </div>

      <div className="profile-summary">
        <div>
          <span>Total declared assets</span>
          <strong>{formatLakhs(assets)}</strong>
        </div>
        <div>
          <span>Declared liabilities</span>
          <strong>{formatLakhs(liabilities)}</strong>
        </div>
      </div>
    </article>
  );
}

export default function CandidateComparison() {
  const [candidates, setCandidates] = useState([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCandidates() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load candidates");
        }

        const result = await response.json();
        const list = Array.isArray(result) ? result : [];

        setCandidates(list);

        if (list.length > 0) {
          setFirstId(String(list[0].id));

          const second = list.find(
            (item) => String(item.id) !== String(list[0].id)
          );

          setSecondId(second ? String(second.id) : String(list[0].id));
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            "Candidates load aagala. Spring Boot backend running-la irukka nu check pannu."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCandidates();
    return () => controller.abort();
  }, []);

  const firstCandidate = candidates.find(
    (candidate) => String(candidate.id) === firstId
  );

  const secondCandidate = candidates.find(
    (candidate) => String(candidate.id) === secondId
  );

  const financialData = useMemo(() => {
    if (!firstCandidate || !secondCandidate) return [];

    return [
      {
        metric: "Total assets",
        first: getNumber(firstCandidate, "assetsLakhs", "assets_lakhs"),
        second: getNumber(secondCandidate, "assetsLakhs", "assets_lakhs"),
      },
      {
        metric: "Liabilities",
        first: getNumber(
          firstCandidate,
          "liabilitiesLakhs",
          "liabilities_lakhs"
        ),
        second: getNumber(
          secondCandidate,
          "liabilitiesLakhs",
          "liabilities_lakhs"
        ),
      },
      {
        metric: "Movable assets",
        first: getNumber(
          firstCandidate,
          "movableAssetsLakhs",
          "movable_assets_lakhs"
        ),
        second: getNumber(
          secondCandidate,
          "movableAssetsLakhs",
          "movable_assets_lakhs"
        ),
      },
      {
        metric: "Immovable assets",
        first: getNumber(
          firstCandidate,
          "immovableAssetsLakhs",
          "immovable_assets_lakhs"
        ),
        second: getNumber(
          secondCandidate,
          "immovableAssetsLakhs",
          "immovable_assets_lakhs"
        ),
      },
    ];
  }, [firstCandidate, secondCandidate]);

  const performanceData = useMemo(() => {
    if (!firstCandidate || !secondCandidate) return [];

    return [
      {
        metric: "Vote share",
        first: getNumber(firstCandidate, "voteShare", "vote_share"),
        second: getNumber(secondCandidate, "voteShare", "vote_share"),
      },
      {
        metric: "Voter turnout",
        first: getNumber(
          firstCandidate,
          "turnoutPercentage",
          "turnout_percentage"
        ),
        second: getNumber(
          secondCandidate,
          "turnoutPercentage",
          "turnout_percentage"
        ),
      },
    ];
  }, [firstCandidate, secondCandidate]);

  const performanceKpis = useMemo(() => {
    if (!firstCandidate || !secondCandidate) return [];

    return [
      {
        label: "Votes received",
        first: getNumber(firstCandidate, "votesReceived", "votes_received"),
        second: getNumber(secondCandidate, "votesReceived", "votes_received"),
        format: formatNumber,
      },
      {
        label: "Election wins",
        first: getNumber(firstCandidate, "wins"),
        second: getNumber(secondCandidate, "wins"),
        format: formatNumber,
      },
      {
        label: "Win margin",
        first: getNumber(firstCandidate, "winMargin", "win_margin"),
        second: getNumber(secondCandidate, "winMargin", "win_margin"),
        format: formatNumber,
      },
      {
        label: "Criminal cases declared",
        first: getNumber(firstCandidate, "criminalCases", "criminal_cases"),
        second: getNumber(secondCandidate, "criminalCases", "criminal_cases"),
        format: formatNumber,
      },
    ];
  }, [firstCandidate, secondCandidate]);

  const hasDifferentCandidates =
    firstCandidate &&
    secondCandidate &&
    String(firstCandidate.id) !== String(secondCandidate.id);

  if (loading) {
    return (
      <main className="comparison-page">
        <div className="comparison-state">Loading candidates...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="comparison-page">
        <div className="comparison-state comparison-error">{error}</div>
      </main>
    );
  }

  if (candidates.length < 2) {
    return (
      <main className="comparison-page">
        <div className="comparison-state">
          Comparison-ku at least two candidates thevai.
        </div>
      </main>
    );
  }

  return (
    <main className="comparison-page">
      <div className="comparison-container">
        <button
          type="button"
          className="back-home-button"
          onClick={() => {
            window.location.href = "/";
          }}
        >
          <span aria-hidden="true">←</span>
          Back to Home
        </button>

        <header className="comparison-header">
          <div>
            <span className="eyebrow">ELECTION CANDIDATE ANALYZER</span>
            <h1>
              Compare <span>candidates.</span>
            </h1>
            <p>
              Explore candidate declarations and election performance through
              clear, data-driven comparisons.
            </p>
          </div>

          <div className="header-mark" aria-hidden="true">
            VS
          </div>
        </header>

        <section className="selection-section">
          <SectionHeading
            number="01"
            title="Choose your candidates"
            description="Select two candidates to compare their available records."
          />

          <div className="candidate-selectors">
            <CandidateSelector
              label="CANDIDATE A"
              candidates={candidates}
              selectedId={firstId}
              onChange={setFirstId}
              candidate={firstCandidate}
            />

            <div className="versus-label">VS</div>

            <CandidateSelector
              label="CANDIDATE B"
              candidates={candidates}
              selectedId={secondId}
              onChange={setSecondId}
              candidate={secondCandidate}
            />
          </div>

          {!hasDifferentCandidates && (
            <p className="selection-warning">
              Charts paakka rendu different candidates select pannu.
            </p>
          )}
        </section>

        {hasDifferentCandidates && (
          <>
            <section className="profile-section">
              <SectionHeading
                number="02"
                title="Candidate overview"
                description="A side-by-side look at the selected candidates."
              />

              <div className="profile-comparison">
                <ProfilePanel
                  candidate={firstCandidate}
                  label="CANDIDATE A"
                  color={COLORS.burgundy}
                />
                <ProfilePanel
                  candidate={secondCandidate}
                  label="CANDIDATE B"
                  color={COLORS.gold}
                />
              </div>
            </section>

            <section className="chart-section">
              <SectionHeading
                number="03"
                title="Financial comparison"
                description="Compare declared asset and liability values. Amounts are in ₹ lakhs."
              />

              <div className="chart-legend-custom">
                <span>
                  <i style={{ background: COLORS.burgundy }} />
                  {getName(firstCandidate)}
                </span>
                <span>
                  <i style={{ background: COLORS.gold }} />
                  {getName(secondCandidate)}
                </span>
              </div>

              <div className="chart-area financial-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={financialData}
                    margin={{ top: 14, right: 12, left: 0, bottom: 8 }}
                    barGap={8}
                    barCategoryGap="25%"
                  >
                    <CartesianGrid
                      stroke="#EEE5E1"
                      strokeDasharray="4 5"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="metric"
                      tick={{ fill: COLORS.muted, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fill: COLORS.muted, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => formatNumber(value)}
                      width={64}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      formatter={(value) =>
                        value === "first"
                          ? getName(firstCandidate)
                          : getName(secondCandidate)
                      }
                    />
                    <Bar
                      dataKey="first"
                      name="first"
                      fill={COLORS.burgundy}
                      radius={[7, 7, 0, 0]}
                      maxBarSize={42}
                    />
                    <Bar
                      dataKey="second"
                      name="second"
                      fill={COLORS.gold}
                      radius={[7, 7, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="financial-comparison-list">
                {financialData.map((item) => (
                  <ComparisonMetric
                    key={item.metric}
                    label={item.metric}
                    firstValue={item.first}
                    secondValue={item.second}
                    format={formatLakhs}
                  />
                ))}
              </div>
            </section>

            <section className="chart-section">
              <SectionHeading
                number="04"
                title="Vote share"
                description="Each ring shows one candidate's reported vote share out of 100%."
              />

              <div className="vote-share-layout">
                <VoteShareDonut
                  candidate={firstCandidate}
                  color={COLORS.burgundy}
                />
                <div className="vote-share-divider" />
                <VoteShareDonut
                  candidate={secondCandidate}
                  color={COLORS.gold}
                />
              </div>

              <p className="chart-note">
                The remaining portion represents the share outside that
                candidate's reported vote share; it is not attributed to the
                other selected candidate.
              </p>
            </section>

            <section className="chart-section">
              <SectionHeading
                number="05"
                title="Election performance"
                description="Compare vote share and turnout percentages using the same scale."
              />

              <div className="chart-legend-custom">
                <span>
                  <i style={{ background: COLORS.burgundy }} />
                  {getName(firstCandidate)}
                </span>
                <span>
                  <i style={{ background: COLORS.gold }} />
                  {getName(secondCandidate)}
                </span>
              </div>

              <div className="chart-area performance-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={performanceData}
                    margin={{ top: 16, right: 12, left: 0, bottom: 8 }}
                    barGap={14}
                    barCategoryGap="32%"
                  >
                    <CartesianGrid
                      stroke="#EEE5E1"
                      strokeDasharray="4 5"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="metric"
                      tick={{ fill: COLORS.muted, fontSize: 13 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: COLORS.muted, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      formatter={(value) => `${formatNumber(value)}%`}
                      content={<ChartTooltip />}
                    />
                    <Legend
                      formatter={(value) =>
                        value === "first"
                          ? getName(firstCandidate)
                          : getName(secondCandidate)
                      }
                    />
                    <Bar
                      dataKey="first"
                      name="first"
                      fill={COLORS.burgundy}
                      radius={[7, 7, 0, 0]}
                      maxBarSize={48}
                    />
                    <Bar
                      dataKey="second"
                      name="second"
                      fill={COLORS.gold}
                      radius={[7, 7, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="performance-kpis">
                {performanceKpis.map((item) => (
                  <ComparisonMetric
                    key={item.label}
                    label={item.label}
                    firstValue={item.first}
                    secondValue={item.second}
                    format={item.format}
                  />
                ))}
              </div>
            </section>

            <section className="chart-section details-section">
              <SectionHeading
                number="06"
                title="Detailed comparison"
                description="The available records for both selected candidates."
              />

              <div className="comparison-table-wrap">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Information</th>
                      <th>{getName(firstCandidate)}</th>
                      <th>{getName(secondCandidate)}</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>Party</td>
                      <td>{getParty(firstCandidate)}</td>
                      <td>{getParty(secondCandidate)}</td>
                    </tr>
                    <tr>
                      <td>Constituency</td>
                      <td>{getConstituency(firstCandidate)}</td>
                      <td>{getConstituency(secondCandidate)}</td>
                    </tr>
                    <tr>
                      <td>Age</td>
                      <td>{getValue(firstCandidate, "age") ?? "—"}</td>
                      <td>{getValue(secondCandidate, "age") ?? "—"}</td>
                    </tr>
                    <tr>
                      <td>Education</td>
                      <td>{getValue(firstCandidate, "education") || "—"}</td>
                      <td>{getValue(secondCandidate, "education") || "—"}</td>
                    </tr>
                    <tr>
                      <td>Total assets</td>
                      <td>
                        {formatLakhs(
                          getNumber(firstCandidate, "assetsLakhs", "assets_lakhs")
                        )}
                      </td>
                      <td>
                        {formatLakhs(
                          getNumber(secondCandidate, "assetsLakhs", "assets_lakhs")
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Liabilities</td>
                      <td>
                        {formatLakhs(
                          getNumber(
                            firstCandidate,
                            "liabilitiesLakhs",
                            "liabilities_lakhs"
                          )
                        )}
                      </td>
                      <td>
                        {formatLakhs(
                          getNumber(
                            secondCandidate,
                            "liabilitiesLakhs",
                            "liabilities_lakhs"
                          )
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Criminal cases declared</td>
                      <td>
                        {formatNumber(
                          getNumber(firstCandidate, "criminalCases", "criminal_cases")
                        )}
                      </td>
                      <td>
                        {formatNumber(
                          getNumber(secondCandidate, "criminalCases", "criminal_cases")
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Votes received</td>
                      <td>
                        {formatNumber(
                          getNumber(firstCandidate, "votesReceived", "votes_received")
                        )}
                      </td>
                      <td>
                        {formatNumber(
                          getNumber(secondCandidate, "votesReceived", "votes_received")
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Vote share</td>
                      <td>
                        {formatNumber(
                          getNumber(firstCandidate, "voteShare", "vote_share")
                        )}
                        %
                      </td>
                      <td>
                        {formatNumber(
                          getNumber(secondCandidate, "voteShare", "vote_share")
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Election wins</td>
                      <td>{formatNumber(getNumber(firstCandidate, "wins"))}</td>
                      <td>{formatNumber(getNumber(secondCandidate, "wins"))}</td>
                    </tr>
                    <tr>
                      <td>Win margin</td>
                      <td>
                        {formatNumber(
                          getNumber(firstCandidate, "winMargin", "win_margin")
                        )}
                      </td>
                      <td>
                        {formatNumber(
                          getNumber(secondCandidate, "winMargin", "win_margin")
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Voter turnout</td>
                      <td>
                        {formatNumber(
                          getNumber(
                            firstCandidate,
                            "turnoutPercentage",
                            "turnout_percentage"
                          )
                        )}
                        %
                      </td>
                      <td>
                        {formatNumber(
                          getNumber(
                            secondCandidate,
                            "turnoutPercentage",
                            "turnout_percentage"
                          )
                        )}
                        %
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <footer className="comparison-footer">
              <span className="footer-mark">ECA</span>
              <p>
                This comparison reflects the data available in the application.
                Declared criminal cases are not proof of guilt. Verify official
                records before drawing conclusions.
              </p>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
