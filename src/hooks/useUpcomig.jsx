import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addUpcomingMovies } from '../assets/Movieslice';
import { API_OPTION } from '../assets/Contsant';

const useUpcoming = () => {
  const dispatch = useDispatch();
  const upcomingMovies = useSelector((store) => store.movies.upcomingMovies);
  
  const getUpcomingMovies = async () => {
    try {
      // Don't fetch if we already have data
      if (upcomingMovies && upcomingMovies.length > 0) return;
      
      console.log('Fetching upcoming movies from TMDB API...');
      
      const response = await fetch(
        "https://api.themoviedb.org/3/movie/upcoming?page=1", 
        API_OPTION
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const json = await response.json();
      console.log('Upcoming Movies fetched successfully:', json.results);
      dispatch(addUpcomingMovies(json.results));
      
    } catch (error) {
      console.error('Error fetching upcoming movies:', error);
      
      // Fallback to mock data only if API fails
      const mockUpcomingMovies = [
        {
          id: 912649,
          title: "Venom: The Last Dance",
          poster_path: "/aosm8NMQ3UyoBVpSxyimorCQykC.jpg",
          backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
          overview: "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision.",
          release_date: "2024-10-22",
          vote_average: 6.8
        }
      ];
      
      console.log('Using fallback data for upcoming movies');
      dispatch(addUpcomingMovies(mockUpcomingMovies));
    }
  };

  useEffect(() => {
    getUpcomingMovies();
  }, []);

  return null;
};

export default useUpcoming;