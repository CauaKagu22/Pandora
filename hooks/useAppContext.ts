
import { useContext } from 'react';
import { AppContext } from '../contexts/AppContext';
import { AppContextType } from '../types';

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === null) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
