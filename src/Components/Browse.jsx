import React from 'react';
import Header from './Header';
import useNowPlaying from '../hooks/useNowPlaying';
import Maincontainer from './maincontainer';
import Secondarycontainer from './Secondarycontainer';
import usePopularMovies from '../hooks/usePopularMovies';
import useTopratedMovies from '../hooks/usetopratedMovies';
import useUpcomingMovies from '../hooks/useUpcomig';
import GptSearch from './GptSearch';
import { useSelector } from 'react-redux';


const Browse = () => {
  useNowPlaying();
  usePopularMovies();
  useTopratedMovies();
  useUpcomingMovies();
const gptSearch=useSelector((store)=>store.gpt.showGptsearch);
  return (
    <div className='relative'>
      <Header />
      {
        gptSearch?(      <GptSearch/>
        ):(<>
         <Maincontainer />
         <Secondarycontainer/>
        </>)
      }
     
    </div>
  );
};

export default Browse;