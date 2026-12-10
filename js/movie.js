import { getMovieDetails } from "./api.js";

const FALLBACK_POSTER = "img/showmovies.jpeg";

const backdropEl = document.getElementById("movieBackdrop");
const contentEl = document.getElementById("movieContent");

function showToast(message) {
  document.querySelector(".movie-toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "movie-toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2400);
}

function renderTabContent(tabName, movie) {
  if (tabName === "episodes") {
    const isSeries = movie.Type === "series";
    const seasons =
      movie.totalSeasons && movie.totalSeasons !== "N/A"
        ? `${movie.totalSeasons} saison${Number(movie.totalSeasons) > 1 ? "s" : ""}`
        : "Long métrage";

    return `
            <p class="detail-item-value" style="margin-bottom: 8px;">${isSeries ? "Format série" : "Format film"} — ${seasons}</p>
            <p class="movie-plot" style="margin-bottom: 0;">${movie.Plot && movie.Plot !== "N/A" ? movie.Plot : "Synopsis indisponible."}</p>
        `;
  }

  if (tabName === "associated") {
    const firstGenre = (movie.Genre || "Action").split(",")[0].trim();
    return `
            <p class="movie-plot" style="margin-bottom: 14px;">Découvre d'autres titres proches du genre <strong>${firstGenre}</strong> sur ShowMoviess.</p>
            <a href="search.html?q=${encodeURIComponent(firstGenre)}" class="offer-cta" style="color: #38bdf8;">
                Voir plus de titres « ${firstGenre} » →
            </a>
        `;
  }

  return `
        <div class="details-grid">
            <div>
                <span class="detail-item-label">Réalisation</span>
                <span class="detail-item-value">${movie.Director && movie.Director !== "N/A" ? movie.Director : "N/A"}</span>
            </div>
            <div>
                <span class="detail-item-label">Acteurs principaux</span>
                <span class="detail-item-value">${movie.Actors && movie.Actors !== "N/A" ? movie.Actors : "N/A"}</span>
            </div>
            <div>
                <span class="detail-item-label">Langue / Pays</span>
                <span class="detail-item-value">${movie.Language || "N/A"} • ${movie.Country || "N/A"}</span>
            </div>
            <div>
                <span class="detail-item-label">Récompenses</span>
                <span class="detail-item-value">${movie.Awards && movie.Awards !== "N/A" ? movie.Awards : "Aucune mention"}</span>
            </div>
        </div>
    `;
}

function renderMovie(movie) {
  document.title = `${movie.Title} - app.Showmovies.cd`;

  const poster =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;
  if (backdropEl) {
    backdropEl.style.backgroundImage = `url("${poster}")`;
  }

  const genres =
    movie.Genre && movie.Genre !== "N/A"
      ? movie.Genre.split(",")
          .map(
            (g) =>
              `<a href="search.html?q=${encodeURIComponent(g.trim())}">${g.trim()}</a>`,
          )
          .join(" • ")
      : "";

  const year = movie.Year && movie.Year !== "N/A" ? movie.Year : "";
  const runtime = movie.Runtime && movie.Runtime !== "N/A" ? movie.Runtime : "";
  const rated =
    movie.Rated && movie.Rated !== "N/A"
      ? `<span class="rated-badge">${movie.Rated}</span>`
      : "";
  const rating =
    movie.imdbRating && movie.imdbRating !== "N/A"
      ? `<span class="rating-pill">★ ${movie.imdbRating}</span>`
      : "";
  const plot =
    movie.Plot && movie.Plot !== "N/A"
      ? movie.Plot
      : "Aucun synopsis disponible pour ce titre.";

  const hasSeasons =
    movie.Type === "series" &&
    movie.totalSeasons &&
    movie.totalSeasons !== "N/A";
  const selectorText = hasSeasons
    ? `Saison 1 (${movie.totalSeasons} saisons)`
    : "Version HD / VOSTFR";

  contentEl.innerHTML = `
        <span class="movie-brand-tag">SHOWMOVIESS+</span>
        <h1 class="movie-main-title">${movie.Title}</h1>

        <div class="movie-hero-grid">
            <div>
                <div class="movie-actions-row">
                    <button type="button" class="circle-action-btn" id="watchlistBtn" title="Ajouter à ma liste">+</button>
                    <button type="button" class="circle-action-btn" id="likeBtn" title="J'aime">👍</button>
                    <button type="button" class="circle-action-btn" id="dislikeBtn" title="Pas pour moi">👎</button>
                    <button type="button" class="circle-action-btn" id="shareBtn" title="Partager">↗</button>
                </div>

                <div class="movie-offer-card">
                    <div class="offer-top-row">
                        <span class="offer-badge">ShowMoviess+</span>
                        <a href="index.html#showmovies-plus" class="offer-cta">Découvrir l'offre</a>
                    </div>
                    <p class="offer-sub">Accès illimité au catalogue ShowMoviess+ en haute définition.</p>
                    <p class="offer-terms">Disponible sur ordinateur, mobile et tablette.</p>
                </div>
            </div>

            <div>
                <p class="movie-plot">${plot}</p>
                <div class="movie-meta-line">
                    ${genres ? `<span>${genres}</span>` : ""}
                    ${year ? `<span>${year}</span>` : ""}
                    ${runtime ? `<span>${runtime}</span>` : ""}
                </div>
                <div class="movie-badges-line">
                    ${rated}
                    ${rating}
                </div>
            </div>
        </div>

        <div class="movie-bottom-bar">
            <button type="button" class="season-selector-btn" id="versionBtn">${selectorText} ▾</button>

            <div class="movie-tabs" role="tablist">
                <button type="button" class="movie-tab-btn" data-tab="episodes">Épisodes</button>
                <button type="button" class="movie-tab-btn" data-tab="associated">Contenu associé</button>
                <button type="button" class="movie-tab-btn active" data-tab="details">Détails</button>
            </div>

            <div class="movie-tab-panel" id="movieTabPanel">
                ${renderTabContent("details", movie)}
            </div>
        </div>
    `;

  const watchlistBtn = document.getElementById("watchlistBtn");
  const likeBtn = document.getElementById("likeBtn");
  const dislikeBtn = document.getElementById("dislikeBtn");
  const shareBtn = document.getElementById("shareBtn");
  const tabPanel = document.getElementById("movieTabPanel");

  watchlistBtn?.addEventListener("click", () => {
    watchlistBtn.classList.toggle("active");
    showToast(
      watchlistBtn.classList.contains("active")
        ? "Ajouté à ta liste"
        : "Retiré de ta liste",
    );
  });

  likeBtn?.addEventListener("click", () => {
    likeBtn.classList.toggle("active");
    dislikeBtn?.classList.remove("active");
    if (likeBtn.classList.contains("active")) showToast("Titre aimé");
  });

  dislikeBtn?.addEventListener("click", () => {
    dislikeBtn.classList.toggle("active");
    likeBtn?.classList.remove("active");
  });

  shareBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Lien copié dans le presse-papiers");
    } catch {
      showToast("Impossible de copier le lien");
    }
  });

  document.querySelectorAll(".movie-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".movie-tab-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.getAttribute("data-tab") || "details";
      if (tabPanel) tabPanel.innerHTML = renderTabContent(tab, movie);
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const imdbID = params.get("id");
  const title = params.get("title");

  if (!imdbID && !title) {
    contentEl.innerHTML = `<p class="movie-error">Aucun film spécifié. <a href="index.html" style="color:#38bdf8;">Retour à l'accueil</a></p>`;
    return;
  }

  try {
    const movie = await getMovieDetails({ imdbID, title });
    if (!movie) {
      contentEl.innerHTML = `<p class="movie-error">Film introuvable sur OMDb. <a href="index.html" style="color:#38bdf8;">Retour à l'accueil</a></p>`;
      return;
    }
    renderMovie(movie);
  } catch (error) {
    console.error("Erreur fiche film :", error);
    contentEl.innerHTML = `<p class="movie-error">Erreur lors du chargement des détails du film.</p>`;
  }
});
