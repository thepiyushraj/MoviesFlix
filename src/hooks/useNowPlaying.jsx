import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addPlayingMovie } from "../assets/Movieslice";
import { API_OPTION } from "../assets/Contsant";

const useNowPlaying = () => {
  const dispatch = useDispatch();
  const nowPlayingMovie = useSelector((store) => store.movies.nowPlayingMovie);

  const getNowPlaying = async () => {
    try {
      // Don't fetch if we already have data
      if (nowPlayingMovie && nowPlayingMovie.length > 0) return;
      
      console.log("Fetching now playing movies from TMDB API...");
      
      const response = await fetch(
        "https://api.themoviedb.org/3/movie/now_playing?page=1", 
        API_OPTION
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const json = await response.json();
      console.log("Now playing movies fetched successfully:", json.results);
      dispatch(addPlayingMovie(json.results));
      
    } catch (error) {
      console.error("Fetch error:", error);
      
      // Fallback to mock data only if API fails
      const mockData = [
        {
          id: 550,
          title: "Fight Club",
          poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
          backdrop_path: "/87hTDiay2N2qWyX4Ds7ybXi9h8I.jpg",
          overview: "A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy.",
          release_date: "1999-10-15",
          vote_average: 8.433
        }
      ];
      
      console.log("Using fallback data for now playing");
      dispatch(addPlayingMovie(mockData));
    }
  };

  useEffect(() => {
    getNowPlaying();
  }, []);

  return null;
};

export default useNowPlaying;