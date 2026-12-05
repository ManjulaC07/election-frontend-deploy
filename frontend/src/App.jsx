import { useState, useEffect } from "react";
import "./App.css";

import Home from "./pages/Home";
import CandidateList from "./pages/CandidateList";
import CandidateDetails from "./pages/CandidateDetails";
import CandidateComparison from "./pages/CandidateComparison";
import Dashboard from "./pages/Dashboard";

function getPageFromHash() {
  const hash = window.location.hash;

  if (hash.startsWith("#candidate-details/")) {
    return "details";
  }

  if (hash === "#compare") {
    return "comparison";
  }

  if (hash === "#dashboard") {
    return "dashboard";
  }

  if (
    hash === "#candidate-list" ||
    hash.startsWith("#candidate-list/")
  ) {
    return "candidates";
  }

  return "home";
}

function App() {
  const [page, setPage] = useState(getPageFromHash);

  useEffect(() => {
    function handleHashChange() {
      setPage(getPageFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  if (page === "details") {
    return <CandidateDetails />;
  }

  if (page === "comparison") {
    return <CandidateComparison />;
  }

  if (page === "candidates") {
    return <CandidateList />;
  }

  if (page === "dashboard") {
    return <Dashboard />;
  } 

  return <Home />;
}

export default App;