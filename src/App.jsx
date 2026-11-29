
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { CatalogTable } from "./components/CatalogTable";

function stripHtml(value = "") {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function App() {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedShow, setSelectedShow] = useState(null);
  const [editingShow, setEditingShow] = useState(null);

  const [form, setForm] = useState({
    title: "",
    year: "",
    genres: "",
    rating: "",
    poster: "",
    description: "",
  });

  const showsPerPage = 10;

  // 1. LOAD SHOWS FROM TVMAZE
  useEffect(() => {
    async function loadShows() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://api.tvmaze.com/shows?page=0"
        );

        if (!response.ok) {
          throw new Error("Unable to load TV shows.");
        }

        const data = await response.json();

        const formattedShows = data.slice(0, 100).map((show) => ({
          id: show.id,
          name: show.name,
          year: show.premiered?.slice(0, 4) || "Unknown",
          genres: show.genres || [],
          ratingAverage: show.rating?.average ?? null,
          poster: show.image?.medium || "",
          posterLarge:
            show.image?.original || show.image?.medium || "",
          summary: stripHtml(show.summary),
          runtime: show.runtime
            ? `${show.runtime} min`
            : "Unknown",
          status: show.status || "Unknown",
          language: show.language || "Unknown",
        }));

        setShows(formattedShows);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadShows();
  }, []);

  // 2. SORT SHOWS
  const sortedShows = useMemo(() => {
    const result = [...shows];

    if (sortBy === "rating") {
      result.sort(
        (a, b) =>
          (b.ratingAverage ?? 0) -
          (a.ratingAverage ?? 0)
      );
    } else {
      result.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  }, [shows, sortBy]);

  // 3. COUNT GENRES
  const genreCounts = useMemo(() => {
    const counts = {};

    shows.forEach((show) => {
      show.genres.forEach((genre) => {
        counts[genre] = (counts[genre] || 0) + 1;
      });
    });

    return counts;
  }, [shows]);

  // 4. PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(sortedShows.length / showsPerPage)
  );

  const startIndex = (currentPage - 1) * showsPerPage;

  const currentShows = sortedShows.slice(
    startIndex,
    startIndex + showsPerPage
  );

  // 5. UPDATE ADD SHOW FORM
  function updateForm(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // 6. ADD NEW SHOW
  function addShow(event) {
    event.preventDefault();

    const newShow = {
      id: Date.now(),
      name: form.title.trim(),
      year: form.year || "Unknown",
      genres: form.genres
        .split(",")
        .map((genre) => genre.trim())
        .filter(Boolean),
      ratingAverage: form.rating
        ? Number(form.rating)
        : null,
      poster: form.poster.trim(),
      posterLarge: form.poster.trim(),
      summary: form.description.trim(),
      runtime: "Unknown",
      status: "Unknown",
      language: "Unknown",
    };

    if (!newShow.name) return;

    setShows((current) => [newShow, ...current]);
    setSortBy("name");
    setCurrentPage(1);

    setForm({
      title: "",
      year: "",
      genres: "",
      rating: "",
      poster: "",
      description: "",
    });
  }

  // 7. EDIT SHOW
  function saveEdit(event) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    setShows((current) =>
      current.map((show) =>
        show.id === editingShow.id
          ? {
              ...show,
              name: data.get("title").trim(),
              ratingAverage: data.get("rating")
                ? Number(data.get("rating"))
                : null,
              summary: data.get("description").trim(),
            }
          : show
      )
    );

    setEditingShow(null);
  }

  return (
    <div className="shell">
      {/* HEADER */}
      <header className="masthead">
        <div className="topbar">
          <p className="brand">Marquee</p>
          <p className="brand-note">Show catalog</p>
        </div>
      </header>

      <main className="page">
        {/* INTRO */}
        <section className="intro">
          <p className="eyebrow">
            Live television catalog
          </p>
          <h1>Find a show worth watching.</h1>
        </section>

        {/* ERROR */}
        {error && (
          <p className="error">Error: {error}</p>
        )}

        {/* LOADING */}
        {loading ? (
          <p className="quiet">Loading shows...</p>
        ) : (
          <>
            {/* CATALOG */}
            <section className="live">
              <div className="live-head">
                <h2>All shows</h2>

                <div className="toolbar">
                  <p className="quiet">
                    {shows.length} shows loaded
                  </p>

                  <div className="sorts">
                    <button
                      type="button"
                      className={
                        sortBy === "name"
                          ? "chip is-on"
                          : "chip"
                      }
                      onClick={() => {
                        setSortBy("name");
                        setCurrentPage(1);
                      }}
                    >
                      Name
                    </button>

                    <button
                      type="button"
                      className={
                        sortBy === "rating"
                          ? "chip is-on"
                          : "chip"
                      }
                      onClick={() => {
                        setSortBy("rating");
                        setCurrentPage(1);
                      }}
                    >
                      Rating
                    </button>
                  </div>
                </div>
              </div>

              {/* GENRE COUNTS */}
              <div className="genre-list">
                <h3>Genres</h3>

                {Object.entries(genreCounts).map(
                  ([genre, count]) => (
                    <span
                      className="genre-chip"
                      key={genre}
                    >
                      {genre} ({count})
                    </span>
                  )
                )}
              </div>

              {/* SHOW TABLE */}
              <CatalogTable
                rows={currentShows}
                onEdit={setEditingShow}
                onOpen={setSelectedShow}
              />

              {/* PAGE BUTTONS */}
              <div className="pagination">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                >
                  Next
                </button>
              </div>
            </section>

            {/* SHOW DETAILS */}
            {selectedShow && (
              <article className="detail">
                {selectedShow.posterLarge ||
                selectedShow.poster ? (
                  <img
                    className="poster"
                    src={
                      selectedShow.posterLarge ||
                      selectedShow.poster
                    }
                    alt={`${selectedShow.name} poster`}
                  />
                ) : (
                  <span className="poster poster-empty">
                    {selectedShow.name.charAt(0)}
                  </span>
                )}

                <div>
                  <p className="eyebrow">Full record</p>
                  <h2>{selectedShow.name}</h2>

                  <p className="quiet">
                    {selectedShow.year} ·{" "}
                    {selectedShow.runtime} ·{" "}
                    {selectedShow.status} ·{" "}
                    {selectedShow.language}
                  </p>

                  <p className="quiet">
                    {selectedShow.genres.join(", ") ||
                      "No genres"}{" "}
                    · Rating{" "}
                    {selectedShow.ratingAverage ?? "—"}
                  </p>

                  <p className="full-summary">
                    {selectedShow.summary ||
                      "No description was provided."}
                  </p>

                  <button
                    type="button"
                    className="step"
                    onClick={() => setSelectedShow(null)}
                  >
                    Close
                  </button>
                </div>
              </article>
            )}

            {/* ADD SHOW FORM */}
            <form className="panel" onSubmit={addShow}>
              <p className="eyebrow">Add</p>
              <h2>New show</h2>

              <label>
                Title
                <input
                  name="title"
                  value={form.title}
                  onChange={updateForm}
                  required
                />
              </label>

              <label>
                Year
                <input
                  name="year"
                  value={form.year}
                  onChange={updateForm}
                />
              </label>

              <label>
                Genres
                <input
                  name="genres"
                  value={form.genres}
                  onChange={updateForm}
                  placeholder="Drama, Crime"
                />
              </label>

              <label>
                Rating
                <input
                  name="rating"
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.rating}
                  onChange={updateForm}
                />
              </label>

              <label>
                Poster URL
                <input
                  name="poster"
                  type="url"
                  value={form.poster}
                  onChange={updateForm}
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  rows={4}
                />
              </label>

              <button className="primary" type="submit">
                Add show
              </button>
            </form>
          </>
        )}
      </main>

      {/* EDIT DIALOG */}
      {editingShow && (
        <div
          className="dialog-back"
          role="presentation"
          onClick={() => setEditingShow(null)}
        >
          <form
            className="dialog"
            role="dialog"
            aria-label="Edit show"
            onClick={(event) => event.stopPropagation()}
            onSubmit={saveEdit}
          >
            <p className="eyebrow">Update</p>
            <h2>{editingShow.name}</h2>

            <label>
              Title
              <input
                name="title"
                defaultValue={editingShow.name}
                required
              />
            </label>

            <label>
              Rating
              <input
                name="rating"
                type="number"
                min="0"
                max="10"
                step="0.1"
                defaultValue={
                  editingShow.ratingAverage ?? ""
                }
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                defaultValue={editingShow.summary}
                rows={4}
              />
            </label>

            <div className="dialog-actions">
              <button className="primary" type="submit">
                Save
              </button>

              <button
                type="button"
                onClick={() => setEditingShow(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <p>
          Ten shows on each page. The live list is 100 shows,
          with posters and descriptions.
        </p>
      </footer>
    </div>
  );
}

export default App;
