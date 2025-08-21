import React, { useRef } from 'react';
import lang from '../assets/LangaugeConstant';
import { useDispatch, useSelector } from 'react-redux';
import { model } from '../assets/client';
import { API_OPTION } from '../assets/Contsant';
import { addGptmovies } from '../assets/gptslice';

const GptSearchBar = () => {
  const dispatch = useDispatch();
  const searchtext = useRef(null);
  const langkey = useSelector((store) => store.config.lang);
  const languageData = lang[langkey] || lang['en'];
  
  const SearchinTmdb = async (movie) => {
    if (!movie || !String(movie).trim()) return [];

    const apiKey = import.meta.env.VITE_TMDB_API_KEY || '';
    const q = encodeURIComponent(String(movie).trim());
    const base = `https://api.themoviedb.org/3/search/movie?include_adult=false&language=en-US&page=1`;
    const url = apiKey ? `${base}&api_key=${apiKey}&query=${q}` : `${base}&query=${q}`;

    // retry + timeout settings
    const maxRetries = 3;
    const baseTimeoutMs = 12000; // 12s per attempt
    const baseBackoffMs = 500;

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        console.error('Offline: cannot reach TMDB');
        return [];
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), baseTimeoutMs);

      try {
        // avoid sending unnecessary headers that may trigger CORS preflight delays
        const fetchOpts = { signal: controller.signal };
        // if the project provides API_OPTION (e.g., bearer token), merge it carefully
        if (API_OPTION && typeof API_OPTION === 'object' && Object.keys(API_OPTION).length > 0) {
          // copy headers only if safe
          const { headers, ...rest } = API_OPTION;
          fetchOpts.headers = headers ? { ...headers } : undefined;
          Object.assign(fetchOpts, rest);
        }

        const res = await fetch(url, fetchOpts);
        clearTimeout(timeout);

        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          console.error(`TMDB response error (attempt ${attempt + 1}):`, res.status, txt);
          // retry on 5xx server errors
          if (res.status >= 500 && attempt < maxRetries - 1) {
            await sleep(baseBackoffMs * Math.pow(2, attempt));
            continue;
          }
          return [];
        }

        const json = await res.json().catch(() => ({}));
        return json.results || [];
      } catch (err) {
        clearTimeout(timeout);
        const isAbort = err?.name === 'AbortError';
        console.error(`TMDB request error (attempt ${attempt + 1}):`, isAbort ? 'timeout/abort' : err);
        if (attempt < maxRetries - 1) {
          await sleep(baseBackoffMs * Math.pow(2, attempt));
          continue;
        }
        return [];
      }
    }

    return [];
  };

  const handleGptSearch = async () => {
    const raw = searchtext.current?.value ?? '';
    const trimmed = String(raw).trim();
    if (!trimmed) return;

    const gptQuery =
      "Act as a Movie Recommendation System and suggest some movies for the query: " +
      trimmed +
      ". Only give me names of 5 movies, comma separated like the example result given ahead. Example result: gadar, solay, Don, Koi Mil gaya, Phir Herra Pheri";
    
    try {
      dispatch(addGptmovies({ tmdbMovies: [], MoviesRes: [], isLoading: true }));

      const result = await model.generateContent(gptQuery);

      // Normalize response text safely
      let text = '';
      if (result?.response) {
        const rtext = result.response.text;
        text = typeof rtext === 'function' ? await rtext() : (rtext ?? '');
      } else if (typeof result === 'string') {
        text = result;
      } else {
        text = result?.text ?? JSON.stringify(result ?? '');
      }

      const gptMovies = String(text)
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      if (gptMovies.length === 0) {
        dispatch(addGptmovies({ tmdbMovies: [], MoviesRes: [], isLoading: false, isError: true }));
        return;
      }

      const promiseArray = gptMovies.map((m) => SearchinTmdb(m));
      const tmdbRes = await Promise.all(promiseArray);

      dispatch(addGptmovies({ tmdbMovies: tmdbRes, MoviesRes: gptMovies, isLoading: false }));
    } catch (error) {
      console.error('Error fetching data from Google Generative AI API or TMDB:', error);
      dispatch(addGptmovies({ tmdbMovies: [], MoviesRes: [], isError: true, isLoading: false }));
    }
  };

  return (
    <div className="pt-[5%] md:pt-[8%] lg:pt-[10%] px-4 sm:px-6 md:px-8 flex justify-center">
      <form 
        className="w-full max-w-[90%] sm:max-w-[80%] md:max-w-[70%] lg:max-w-[60%] bg-black bg-opacity-80 rounded-lg shadow-lg"
        onSubmit={(e) => { e.preventDefault(); handleGptSearch(); }}
      >
        <div className="flex flex-col sm:flex-row items-center p-2 sm:p-3">
          <input 
            ref={searchtext}
            type="text"
            className="w-full sm:flex-grow p-2 sm:p-3 md:p-4 text-base sm:text-lg md:text-xl rounded-lg mb-2 sm:mb-0 sm:mr-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            placeholder={languageData.gptSearchplaceholder}
            style={{ zIndex: 1 }}
          />
          <button 
            type="submit"
            className="w-full sm:w-auto rounded-lg bg-red-600 hover:bg-red-700 transition-colors text-white font-semibold py-2 px-4 sm:py-3 sm:px-5 text-base sm:text-lg md:text-xl"
            style={{ zIndex: 0 }}
          >
            {languageData.search}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GptSearchBar;