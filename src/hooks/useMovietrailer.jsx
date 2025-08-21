import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addTrailerVideo } from '../assets/Movieslice';
import { API_OPTION } from '../assets/Contsant';

const useMovietrailer = (movieId) => {
  const dispatch = useDispatch();
  
  const getMovieVideos = async () => {
    try {
      if (!movieId) return;
      
      console.log(`Fetching trailer for movie ID: ${movieId} from TMDB API...`);
      
      const response = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}/videos`,
        API_OPTION
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Trailer data received:", data);
      
      // Find the best trailer
      const videos = data.results || [];
      const trailer = videos.find(video => 
        video.type === "Trailer" && video.site === "YouTube"
      ) || videos.find(video => 
        video.site === "YouTube"
      );
      
      if (trailer) {
        console.log("Trailer found:", trailer);
        dispatch(addTrailerVideo(trailer));
      } else {
        console.log("No trailer found");
        dispatch(addTrailerVideo(null));
      }
      
    } catch (error) {
      console.error('Error fetching trailer:', error);
      
      // Fallback trailer only if API fails
      const fallbackTrailer = {
        id: "L3pk_TBkihU",
        key: "L3pk_TBkihU",
        name: "Official Trailer",
        site: "YouTube",
        type: "Trailer",
        official: true
      };
      
      console.log('Using fallback trailer');
      dispatch(addTrailerVideo(fallbackTrailer));
    }
  };

  useEffect(() => {
    if (movieId) {
      getMovieVideos();
    }
  }, [movieId, dispatch]);

  return null;
};

export default useMovietrailer;