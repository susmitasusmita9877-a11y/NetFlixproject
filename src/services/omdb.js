import axios from 'axios';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = 'https://www.omdbapi.com';

export const searchMovies = async (query) => {
  const { data } = await axios.get(BASE_URL, {
    params: { s: query, apikey: API_KEY }
  });
  if (data.Response === 'False') throw new Error(data.Error || 'No results');
  return data.Search;
};

export const getMovieById = async (imdbId) => {
  const { data } = await axios.get(BASE_URL, {
    params: { i: imdbId, apikey: API_KEY }
  });
  if (data.Response === 'False') throw new Error(data.Error || 'Movie not found');
  return data;
};
