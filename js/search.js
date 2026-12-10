import { searchMovies, getMovieDetails } from "./api.js";

const FALLBACK_POSTER = "img/showmovies.jpeg";
const DEFAULT_SUGGESTIONS = ["samsara", "samsa", "samsam"];

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const clearBtn = document.getElementById("clearBtn");
const suggestionsList = document.getElementById("suggestionsList");
const resultsRow = document.getElementById("searchResults");
const loadMoreBtn = document.getElementById("loadMoreSearchBtn");

let timer = null;
let currentQuery = "";
let currentPage = 1;
let isLoading = false;

function toggleClear() {
  clearBtn?.classList.toggle("show", Boolean(input?.value.trim()));
}

function renderSuggestions(query) {
  if (!suggestionsList) return;
  const q = query.trim();

  if (!q) {
    suggestionsList.innerHTML = DEFAULT_SUGGESTIONS.map(
      (item) =>
        `<button type="button" class="suggestion-btn" data-q="${item}">${item}</button>`,
    ).join("");
    return;
  }

  const lower = q.toLowerCase();
  const list = [`${q}ra`, q, `${q}m`].filter(
    (v, idx, arr) => arr.indexOf(v) === idx,
  );

  suggestionsList.innerHTML = list
    .map((item) => {
      const label = item.toLowerCase().startsWith(lower)
        ? `<strong>${q}</strong>${item.slice(q.length)}`
        : item;
      return `<button type="button" class="suggestion-btn" data-q="${item}">${label}</button>`;
    })
    .join("");
}

function createCard(movie) {
  const poster =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;
  const year = movie.Year && movie.Year !== "N/A" ? movie.Year : "";
  const runtime = movie.Runtime && movie.Runtime !== "N/A" ? movie.Runtime : "";
  const detailUrl = `movie.html?id=${encodeURIComponent(movie.imdbID)}`;

  const card = document.createElement("article");
  card.className = "result-card";
  card.innerHTML = `
        <div class="result-thumb">
            <img src="${poster}" alt="${movie.Title}" loading="lazy">
        </div>
        <div class="result-title">${movie.Title}</div>
        <div class="result-meta">
            ${year ? `<span>${year}</span>` : ""}
            ${runtime ? `<span>${runtime}</span>` : ""}
        </div>
        <a href="${detailUrl}" class="result-more-link">En savoir plus →</a>
    `;

  card.addEventListener("click", (e) => {
    if (!e.target.closest("a")) {
      window.location.href = detailUrl;
    }
  });

  return card;
}

async function fetchAndRenderPage(query, page, append = false) {
  if (isLoading) return;
  isLoading = true;

  if (!append) {
    resultsRow.innerHTML = `<p class="search-status">Recherche en cours...</p>`;
    if (loadMoreBtn) loadMoreBtn.hidden = true;
  } else if (loadMoreBtn) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Chargement...";
  }

  try {
    const items = await searchMovies(query, page);
    const batch = append ? items : items.slice(0, 4);

    const detailed = await Promise.all(
      batch.map(async (item) => {
        try {
          const full = await getMovieDetails({ imdbID: item.imdbID });
          return full || item;
        } catch {
          return item;
        }
      }),
    );

    if (!append) {
      resultsRow.innerHTML = "";
    }

    if (!detailed.length) {
      if (!append) {
        resultsRow.innerHTML = `<p class="search-status">Aucun résultat trouvé pour « ${query} ».</p>`;
      }
      if (loadMoreBtn) loadMoreBtn.hidden = true;
      return;
    }

    detailed.forEach((movie) => resultsRow.appendChild(createCard(movie)));

    if (loadMoreBtn) {
      loadMoreBtn.hidden = items.length < 4;
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Charger plus de résultats";
    }
  } catch (error) {
    console.error(error);
    if (!append) {
      resultsRow.innerHTML = `<p class="search-status">Erreur de chargement OMDb.</p>`;
    }
    if (loadMoreBtn) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Charger plus de résultats";
    }
  } finally {
    isLoading = false;
  }
}

async function doSearch(query) {
  const q = query.trim();
  currentQuery = q;
  currentPage = 1;

  toggleClear();
  renderSuggestions(q);

  const url = new URL(window.location.href);
  if (q) {
    url.searchParams.set("q", q);
  } else {
    url.searchParams.delete("q");
  }
  window.history.replaceState({}, "", url);

  if (!q) {
    resultsRow.innerHTML = `<p class="search-status">Tape un titre de film (ex: samsa, batman, dune...).</p>`;
    if (loadMoreBtn) loadMoreBtn.hidden = true;
    return;
  }

  await fetchAndRenderPage(q, 1, false);
}

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  clearTimeout(timer);
  doSearch(input.value);
});

input?.addEventListener("input", () => {
  toggleClear();
  renderSuggestions(input.value);
  clearTimeout(timer);
  timer = setTimeout(() => doSearch(input.value), 350);
});

clearBtn?.addEventListener("click", (e) => {
  e.preventDefault();
  input.value = "";
  input.focus();
  doSearch("");
});

suggestionsList?.addEventListener("click", (e) => {
  const btn = e.target.closest(".suggestion-btn");
  if (!btn) return;
  e.preventDefault();
  const value = btn.getAttribute("data-q") || "";
  input.value = value;
  doSearch(value);
});

loadMoreBtn?.addEventListener("click", (e) => {
  e.preventDefault();
  if (!currentQuery || isLoading) return;
  currentPage += 1;
  fetchAndRenderPage(currentQuery, currentPage, true);
});

document.addEventListener("DOMContentLoaded", () => {
  const initial = new URLSearchParams(window.location.search).get("q") || "";
  if (input) input.value = initial;
  doSearch(initial);
});
