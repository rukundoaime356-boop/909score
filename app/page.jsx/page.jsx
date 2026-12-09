
"use client";

import { useEffect, useState } from "react";

const leagues = [
  { id: "all", name: "All Matches" },
  { id: "2", name: "UEFA Champions League" },
  { id: "39", name: "Premier League" },
  { id: "140", name: "La Liga" },
  { id: "78", name: "Bundesliga" },
  { id: "135", name: "Serie A" },
  { id: "61", name: "Ligue 1" }
];

export default function Home() {
  const [matches, setMatches] = useState([]);
  const [league, setLeague] = useState("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  async function loadMatches() {
    setLoading(true);
    setError("");

    try {
      const date = new Date().toISOString().slice(0, 10);
      const response = await fetch(`/api/fixtures?date=${date}`);

      if (!response.ok) throw new Error("Could not load matches");

      const data = await response.json();
      setMatches(data.response || []);
    } catch (err) {
      setError("Football data is not connected yet. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMatches();
    const timer = setInterval(loadMatches, 60000);
    return () => clearInterval(timer);
  }, []);

  const filtered = matches.filter((m) => {
    const leagueMatch = league === "all" ||
      String(m.league.id) === league;

    const names = `${m.teams.home.name} ${m.teams.away.name}`.toLowerCase();
    const searchMatch = names.includes(search.toLowerCase());

    const state = m.fixture.status.short;
    const live = ["1H", "2H", "HT", "ET", "P", "LIVE", "BT"].includes(state);
    const finished = ["FT", "AET", "PEN"].includes(state);

    const statusMatch =
      status === "all" ||
      (status === "live" && live) ||
      (status === "finished" && finished) ||
      (status === "upcoming" && !live && !finished);

    return leagueMatch && searchMatch && statusMatch;
  });

  return (
    <>
      <header className="topbar">
        <div className="brand">909<b>score</b></div>
        <span>THE HOME OF FOOTBALL</span>
      </header>

      <main className="container">
        <section className="hero">
          <h1>Football, in real time.</h1>
          <p>Live scores, fixtures and match statistics.</p>
          <button className="refresh" onClick={loadMatches}>
            ↻ Refresh scores
          </button>
        </section>

        <div className="toolbar">
          <h2>Matches</h2>
          <span>{filtered.length} matches</span>
        </div>

        <div className="toolbar">
          <input
            placeholder="Search teams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: "#20242c",
              color: "white",
              padding: 12,
              border: "1px solid #444",
              borderRadius: 8,
              width: "100%"
            }}
          />
        </div>

        <div className="filters toolbar">
          {["all", "live", "upcoming", "finished"].map((s) => (
            <button
              key={s}
              className={status === s ? "active" : ""}
              onClick={() => setStatus(s)}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="grid">
          <aside className="panel side">
            <div className="panel-title">COMPETITIONS</div>
            {leagues.map((l) => (
              <button
                key={l.id}
                className={`league ${league === l.id ? "chosen" : ""}`}
                onClick={() => setLeague(l.id)}
              >
                {l.name}
              </button>
            ))}
          </aside>

          <section className="panel">
            <div className="score-heading">
              <strong>Today's football</strong>
              <span>LIVE CENTRE</span>
            </div>

            {loading && <div className="message">Loading matches...</div>}

            {!loading && error && (
              <div className="message">
                {error}
                <br />
                <button className="refresh" onClick={loadMatches}>
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <div className="message">No matches found.</div>
            )}

            {!loading && !error && filtered.map((m) => {
              const live = ["1H", "2H", "HT", "ET", "P", "LIVE", "BT"]
                .includes(m.fixture.status.short);

              return (
                <button
                  className="match"
                  key={m.fixture.id}
                  onClick={() => setSelected(m)}
                >
                  <span className="match-time">
                    {live ? "LIVE" : m.fixture.status.short === "FT"
                      ? "FT"
                      : new Date(m.fixture.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                  </span>

                  <span className="teams">
                    <span>
                      <img className="crest" src={m.teams.home.logo} alt="" />
                      {m.teams.home.name}
                    </span>
                    <span>
                      <img className="crest" src={m.teams.away.logo} alt="" />
                      {m.teams.away.name}
                    </span>
                  </span>

                  <span className="scores">
                    <b>{m.goals.home ?? "-"}</b>
                    <b>{m.goals.away ?? "-"}</b>
                  </span>
                  <span>›</span>
                </button>
              );
            })}

            <div className="updated">
              Scores refresh automatically every 60 seconds.
            </div>
          </section>
        </div>

        <footer>909score © 2026 · Football lives here.</footer>
      </main>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>
              ×
            </button>
            <h2>Match details</h2>
            <h3>{selected.teams.home.name} vs {selected.teams.away.name}</h3>
            <h1>
              {selected.goals.home ?? "-"} : {selected.goals.away ?? "-"}
            </h1>
            <p>{selected.league.name}</p>
            <p>Match status: {selected.fixture.status.long}</p>
            <p>Statistics will be available when the statistics service is connected.</p>
          </div>
        </div>
      )}
    </>
  );
}
