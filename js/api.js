export const OMDB_API_KEY = "e551f87e";
const OMDB_BASE_URL = "https://www.omdbapi.com/";

/**
 * @param {string} query
 * @param {number} page
 * @returns {Promise<Array>}
 */

export async function searchMovies(query, page = 1) {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return [];

  const url = `${OMDB_BASE_URL}?apikey=${encodeURIComponent(OMDB_API_KEY)}&s=${encodeURIComponent(trimmedQuery)}&page=${page}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Erreur réseau au niveau du serveur OMDb (${response.status})`,
    );
  }

  const data = await response.json();
  if (data.Response === "False") {
    return [];
  }

  return data.Search || [];
}

/**
 * @param {object} params
 * @returns {Promise<object|null>} Détails du film
 */

export async function getMovieDetails({ imdbID, title }) {
  let queryParam = "";

  if (imdbID) {
    queryParam = `&i=${encodeURIComponent(imdbID.trim())}`;
  } else if (title) {
    queryParam = `&t=${encodeURIComponent(title.trim())}`;
  } else {
    throw new Error("Il faut fournir un imdbID ou un title.");
  }

  const url = `${OMDB_BASE_URL}?apikey=${encodeURIComponent(OMDB_API_KEY)}${queryParam}&plot=full`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Erreur réseau au niveau du serveur OMDb (${response.status})`,
    );
  }

  const data = await response.json();
  if (data.Response === "False") {
    return null;
  }

  return data;
}

/**
 * @param {number}
 * @returns {Promise<Array>} Liste des films de 2024
 */

export async function getMovies2024(page = 1) {
  const url = `${OMDB_BASE_URL}?apikey=${encodeURIComponent(OMDB_API_KEY)}&s=movie&type=movie&y=2024&page=${page}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur réseau OMDb (${response.status})`);
  }

  const data = await response.json();
  if (data.Response === "False") {
    return [];
  }

  return data.Search || [];
}
