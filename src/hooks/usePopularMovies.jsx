import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addPopularMovies } from '../assets/Movieslice';
import { API_OPTION } from '../assets/Contsant';

const usePopularMovies = () => {
  const dispatch = useDispatch();
  const popularMovies = useSelector((store) => store.movies.popularMovies);
  
  const getPopularMovies = async () => {
    try {
      // Don't fetch if we already have data
      if (popularMovies && popularMovies.length > 0) return;
      
      console.log('Fetching popular movies from TMDB API...');
      
      const response = await fetch(
        "https://api.themoviedb.org/3/movie/popular?page=1", 
        API_OPTION
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const json = await response.json();
      console.log('Popular Movies fetched successfully:', json.results);
      dispatch(addPopularMovies(json.results));
      
    } catch (error) {
      console.error('Error fetching popular movies:', error);
      
      // Fallback to mock data only if API fails
      const mockPopularMovies = [
        {
          id: 550,
          title: "Avengers: Endgame",
          poster_path: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
          backdrop_path: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
          overview: "After the devastating events of Avengers: Infinity War, the universe is in ruins due to the efforts of the Mad Titan, Thanos.",
          release_date: "2019-04-24",
          vote_average: 8.3
        }
      ];
      
      console.log('Using fallback data for popular movies');
      dispatch(addPopularMovies(mockPopularMovies));
    }
  };

  useEffect(() => {
    getPopularMovies();
  }, []);

  return null;
};

export default usePopularMovies;