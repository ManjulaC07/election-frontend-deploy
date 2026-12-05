import { useEffect, useState } from "react";
import "./CandidateList.css";

const API_URL = "http://localhost:8081/api/candidates";

function getSelectedConstituency() {
  const hash = window.location.hash;
  const prefix = "#candidate-list/";

  if (!hash.startsWith(prefix)) {
    return "";
  }

  try {
    return decodeURIComponent(hash.slice(prefix.length));
  } catch {
    return "";
  }
}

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

function CandidateList() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedConstituency, setSelectedConstituency] =
    useState(getSelectedConstituency);

  const [search, setSearch] = useState("");
  const [partyFilter, setPartyFilter] = useState("All");
  const [caseFilter, setCaseFilter] = useState("All");

  useEffect(() => {
    let active = true;

    async function fetchCandidates() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected data received from the server.");
        }

        if (active) {
          setCandidates(data);
        }
      } catch (err) {
        if (active) {
          setError(
            "Unable to load candidate data. Make sure the Spring Boot backend is running."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchCandidates();

    return () => {
      active = false;
    };
  }, []);

  const parties = [
    "All",
    ...new Set(candidates.map((candidate) => candidate.party).filter(Boolean)),
  ];

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesConstituency =
      selectedConstituency === "" ||
      (candidate.constituency || "").toLowerCase() ===
        selectedConstituency.toLowerCase();

    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      (candidate.name || "").toLowerCase().includes(searchText) ||
      (candidate.constituency || "").toLowerCase().includes(searchText) ||
      (candidate.party || "").toLowerCase().includes(searchText);

    const matchesParty =
      partyFilter === "All" || candidate.party === partyFilter;

    const cases = Number(candidate.criminalCases ?? 0);

    const matchesCases =
      caseFilter === "All" ||
      (caseFilter === "With cases" && cases > 0) ||
      (caseFilter === "No cases" && cases === 0);

    return (
      matchesConstituency &&
      matchesSearch &&
      matchesParty &&
      matchesCases
    );
  });

  function resetFilters() {
    setSearch("");
    setPartyFilter("All");
    setCaseFilter("All");
  }

  function showAllCandidates() {
    setSelectedConstituency("");
    resetFilters();
    window.location.hash = "#candidate-list";
  }

  return (
    <main className="candidate-page">
      <header className="candidate-page-header">
        <a href="#home" className="candidate-back-link">
          ← Back to Home
        </a>

        <span className="candidate-eyebrow">
          ELECTION CANDIDATE ANALYZER
        </span>

        <h1>
          Candidate <em>Directory.</em>
        </h1>

        <p>
          Explore candidate profiles and review their sample
          background information.
        </p>
      </header>

      <section className="candidate-directory">
        <div className="candidate-directory-heading">
          <div>
            <span className="candidate-section-label">
              CANDIDATE RECORDS
            </span>

            <h2>
              {selectedConstituency
                ? selectedConstituency
                : "Explore Candidates"}
            </h2>

            <p>
              {selectedConstituency
                ? `Showing candidates for ${selectedConstituency}.`
                : "Search and filter the available sample profiles."}
            </p>
          </div>

          {selectedConstituency && (
            <button
              type="button"
              className="candidate-reset-button"
              onClick={showAllCandidates}
            >
              View All Constituencies
            </button>
          )}
        </div>

        <div className="candidate-filters">
          <input
            type="search"
            placeholder="Search name, party or constituency..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search candidates"
          />

          <select
            value={partyFilter}
            onChange={(event) => setPartyFilter(event.target.value)}
            aria-label="Filter by party"
          >
            {parties.map((party) => (
              <option key={party} value={party}>
                {party === "All" ? "All Parties" : party}
              </option>
            ))}
          </select>

          <select
            value={caseFilter}
            onChange={(event) => setCaseFilter(event.target.value)}
            aria-label="Filter by criminal case sample count"
          >
            <option value="All">All Case Records</option>
            <option value="With cases">With Sample Cases</option>
            <option value="No cases">No Sample Cases</option>
          </select>

          <button
            type="button"
            className="candidate-reset-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        <div className="candidate-results-count">
          <span>
            {filteredCandidates.length} sample candidate
            {filteredCandidates.length !== 1 ? "s" : ""} found
          </span>

          <span>DEMONSTRATION DATA</span>
        </div>

        {loading ? (
          <div className="candidate-empty-state">
            <h3>Loading candidates...</h3>
            <p>Fetching sample records from the database.</p>
          </div>
        ) : error ? (
          <div className="candidate-empty-state">
            <h3>Unable to load candidates</h3>
            <p>{error}</p>
            <button
              type="button"
              className="candidate-reset-button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : filteredCandidates.length > 0 ? (
          <div className="candidate-grid">
            {filteredCandidates.map((candidate) => (
              <article className="candidate-card" key={candidate.id}>
                <div className="candidate-card-top">
                  <div className="candidate-avatar">
                    {(candidate.name || "NA")
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <span className="candidate-party-tag">
                    {candidate.partyCode ||
                      (candidate.party || "NA")
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 3)
                        .toUpperCase()}
                  </span>
                </div>

                <h3>{candidate.name || "Name unavailable"}</h3>

                <p className="candidate-party-name">
                  {candidate.party || "Party unavailable"}
                </p>

                <div className="candidate-card-details">
                  <div>
                    <span>Constituency</span>
                    <strong>
                      {candidate.constituency || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Age</span>
                    <strong>
                      {candidate.age != null
                        ? `${candidate.age} years`
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Education</span>
                    <strong>{candidate.education || "Not available"}</strong>
                  </div>

                  <div>
                    <span>Sample Declared Assets</span>
                    <strong>{formatAssets(candidate.assetsLakhs)}</strong>
                  </div>

                  <div>
                    <span>Sample Case Count</span>
                    <strong>{candidate.criminalCases ?? 0}</strong>
                  </div>
                </div>

                <a
                  href={`#candidate-details/${candidate.id}`}
                  className="candidate-view-details"
                >
                  View Details <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="candidate-empty-state">
            <h3>No matching candidates found</h3>
            <p>
              Try another search or select a different constituency.
            </p>

            <button
              type="button"
              className="candidate-reset-button"
              onClick={showAllCandidates}
            >
              View All Candidates
            </button>
          </div>
        )}

        <p className="candidate-disclaimer">
          All candidate names, financial figures and case counts on
          this page are fictional sample data. They do not represent
          real candidates or actual election records.
        </p>
      </section>
    </main>
  );
}

export default CandidateList;
