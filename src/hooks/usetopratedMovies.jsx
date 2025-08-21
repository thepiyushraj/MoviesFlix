import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addTopratedMovies } from '../assets/Movieslice';
import { API_OPTION } from '../assets/Contsant';

const usetopratedMovies = () => {
  const dispatch = useDispatch();
  const topRatedMovies = useSelector((store) => store.movies.topRatedMovies);
  
  const getTopRatedMovies = async () => {
    try {
      // Don't fetch if we already have data
      if (topRatedMovies && topRatedMovies.length > 0) return;
      
      console.log('Fetching top rated movies from TMDB API...');
      
      const response = await fetch(
        "https://api.themoviedb.org/3/movie/top_rated?page=1", 
        API_OPTION
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const json = await response.json();
      console.log('Top Rated Movies fetched successfully:', json.results);
      dispatch(addTopratedMovies(json.results));
      
    } catch (error) {
      console.error('Error fetching top rated movies:', error);
      
      // Fallback to mock data only if API fails
      const mockTopRatedMovies = [
        {
          id: 238,
          title: "The Shawshank Redemption",
          poster_path: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
          backdrop_path: "/iNh3BivHyg5sQRPP1KOkzguEX0H.jpg",
          overview: "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison.",
          release_date: "1994-09-23",
          vote_average: 8.7
        }
      ];
      
      console.log('Using fallback data for top rated movies');
      dispatch(addTopratedMovies(mockTopRatedMovies));
    }
  };

  useEffect(() => {
    getTopRatedMovies();
  }, []);

  return null;
};

export default usetopratedMovies;