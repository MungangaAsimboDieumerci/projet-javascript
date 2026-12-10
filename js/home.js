import { getMovieDetails, getMovies2024 } from "./api.js";
import { initSliders } from "./slider.js";

const SECTIONS = [
  {
    containerId: "trendingRow",
    showRank: true,
    maxItems: 10,
    titles: [
      "Spider-Man: No Way Home",
      "Dune: Part Two",
      "The Batman",
      "Black Panther",
      "Avengers: Endgame",
      "Interstellar",
      "Avatar: The Way of Water",
      "Inception",
      "Oppenheimer",
      "The Dark Knight",
    ],
  },
  {
    containerId: "actionRow",
    showRank: false,
    titles: [
      "Mad Max: Fury Road",
      "John Wick: Chapter 4",
      "Top Gun: Maverick",
      "Gladiator",
      "Mission: Impossible - Fallout",
    ],
  },
  {
    containerId: "scifiRow",
    showRank: false,
    titles: [
      "Blade Runner 2049",
      "Arrival",
      "The Matrix",
      "Guardians of the Galaxy",
      "Rogue One",
    ],
  },
];

const FALLBACK_POSTER = "img/showmovies.jpeg";
let page2024 = 1;
let loading2024 = false;

function truncatePlot(plot) {
  if (!plot || plot === "N/A") return "Résumé indisponible.";
  return plot.length > 85 ? `${plot.slice(0, 82).trim()}...` : plot;
}

function createMovieCard(movie, rank, showRank) {
  const posterUrl =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;
  const rating =
    movie.imdbRating && movie.imdbRating !== "N/A"
      ? `&#9733; ${movie.imdbRating}`
      : "N/A";
  const year = movie.Year || "";
  const rankBadge = showRank ? `<span class="rank-badge">${rank}</span>` : "";
  const detailUrl = `movie.html?id=${encodeURIComponent(movie.imdbID)}`;
  const shortPlot = truncatePlot(movie.Plot);

  const card = document.createElement("article");
  card.className = "movie-card";
  card.innerHTML = `
        <div class="movie-poster">
            ${rankBadge}
            <img src="${posterUrl}" alt="${movie.Title}" loading="lazy">
            <div class="movie-overlay">
                <a href="${detailUrl}" class="play-btn">&#9654; En savoir plus</a>
            </div>
        </div>
        <div class="movie-info">
            <h3>${movie.Title}</h3>
            <p class="movie-short-plot">${shortPlot}</p>
            <div class="movie-meta">
                <span>${year}</span>
                <span class="rating">${rating}</span>
            </div>
            <a href="${detailUrl}" class="movie-more-link" style="color:red;text-decoration:none">En savoir plus →</a>
        </div>
    `;

  card.addEventListener("click", (e) => {
    if (!e.target.closest("a")) {
      window.location.href = detailUrl;
    }
  });

  return card;
}

async function loadSection({ containerId, titles, showRank, maxItems }) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const settled = await Promise.allSettled(
    titles.map((title) => getMovieDetails({ title })),
  );

  const validMovies = settled
    .filter((item) => item.status === "fulfilled" && item.value)
    .map((item) => item.value)
    .slice(0, maxItems || settled.length);

  container.innerHTML = "";

  if (validMovies.length === 0) {
    container.innerHTML = `<p class="error-msg">Aucun film disponible pour cette section.</p>`;
    return;
  }

  validMovies.forEach((movie, idx) => {
    container.appendChild(createMovieCard(movie, idx + 1, showRank));
  });
}

async function load2024Batch(append = false) {
  const container = document.getElementById("row2024");
  const btn = document.getElementById("loadMore2024Btn");
  if (!container || loading2024) return;

  loading2024 = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Chargement...";
  }

  try {
    const list = await getMovies2024(page2024);
    const batch = list.slice(0, 6);

    const detailed = await Promise.allSettled(
      batch.map((item) => getMovieDetails({ imdbID: item.imdbID })),
    );

    const movies = detailed
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => r.value);

    if (!append) {
      container.innerHTML = "";
    }

    if (movies.length === 0) {
      if (!append) {
        container.innerHTML = `<p class="error-msg">Aucun film de 2024 trouvé.</p>`;
      }
      if (btn) btn.style.display = "none";
      return;
    }

    movies.forEach((movie) => {
      container.appendChild(createMovieCard(movie, null, false));
    });

    if (append) {
      container.scrollBy({ left: 420, behavior: "smooth" });
    }

    page2024 += 1;
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Charger plus de films de 2024";
    }
  } catch (error) {
    console.error("Erreur chargement films 2024 :", error);
    if (!append) {
      container.innerHTML = `<p class="error-msg">Erreur lors du chargement des films de 2024.</p>`;
    }
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Charger plus de films de 2024";
    }
  } finally {
    loading2024 = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initSliders();
  SECTIONS.forEach(loadSection);
  load2024Batch(false);

  const loadMore2024Btn = document.getElementById("loadMore2024Btn");
  loadMore2024Btn?.addEventListener("click", (e) => {
    e.preventDefault();
    load2024Batch(true);
  });
});
