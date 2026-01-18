'use client';
import { createContext, useContext, useEffect, useState } from 'react';

type WallpaperContextType = {
  wallpaper: string | null;
  setWallpaper: (img: string) => void;
};

const WallpaperContext = createContext<WallpaperContextType | null>(null);

export function WallpaperProvider({ children }: { children: React.ReactNode }) {
  const [wallpaper, setWallpaperState] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('wallpaper');
    if (saved) setWallpaperState(saved);
  }, []);

  const setWallpaper = (img: string) => {
    localStorage.setItem('wallpaper', img);
    setWallpaperState(img);
  };

  return (
    <WallpaperContext.Provider value={{ wallpaper, setWallpaper }}>
      {children}
    </WallpaperContext.Provider>
  );
}

export function useWallpaper() {
  const ctx = useContext(WallpaperContext);
  if (!ctx) throw new Error('useWallpaper must be inside provider');
  return ctx;
}
