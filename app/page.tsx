'use client';

import { useState } from 'react';
import { useWallpaper } from '@/context/WallpaperContext';
import SettingsButton from './components/settings/SettingsButton';

export default function HomePage() {
  const { wallpaper } = useWallpaper();
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    let targetUrl: string;

    // URL vs Search Logic
    if (trimmed.includes('.') && !trimmed.includes(' ')) {
      targetUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    } else {
      targetUrl = `https://search.brave.com/search?q=${encodeURIComponent(trimmed)}&source=desktop`;
    }

    // Send to Electron
    (window as any).browser?.navigate(targetUrl);

    // THE FIX: Clear this input immediately
    setQuery('');
  };

  return (
    <div
      className='relative flex h-full w-full flex-col items-center justify-center bg-cover bg-center'
      style={{
        backgroundImage: wallpaper ? `url(${wallpaper})` : 'none',
        backgroundColor: '#18181b',
      }}
    >
      {/* Overlay to make text readable over wallpaper */}
      <div className='pointer-events-none absolute inset-0 bg-black/30' />

      <div className='z-10 w-full max-w-[700px] px-6 text-center space-y-8'>
        {/* LOGO & TITLE */}
        <div className='flex flex-col items-center mb-6 animate-in fade-in zoom-in duration-700'>
          {/* <img
            src='/horizon-logo.png'
            alt='Horizon'
            className='w-25 h-25 object-contain drop-shadow-2xl'
          /> */}
          <h1 className='text-white text-4xl font-light mt-4 tracking-wider'>
            Horizon
          </h1>
        </div>

        {/* SINGLE SEARCH INPUT */}
        <div className='relative group'>
          <div className='absolute left-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none'>
            <svg
              width='20'
              height='20'
              viewBox='0 0 24 24'
              fill='none'
              stroke='white'
              strokeWidth='2.5'
              className='opacity-50 group-focus-within:opacity-100 transition-opacity'
            >
              <circle cx='11' cy='11' r='8'></circle>
              <line x1='21' y1='21' x2='16.65' y2='16.65'></line>
            </svg>
          </div>

          <input
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder='Search Horizon or type a URL'
            className='
    
    relative z-10 w-full h-12 pl-14 pr-6 rounded-xl text-md 
    
   
    bg-black/20 backdrop-blur-sm text-white 
    border border-white/10 
    
    
    placeholder:text-white/40 placeholder:font-light
    
    
    outline-none transition-all duration-300
    hover:bg-black/30 hover:border-white/20
    focus:bg-black/40 
    
   
    shadow-[0_8px_32px_rgba(0,0,0,0.3)]
  '
          />
        </div>
      </div>

      <SettingsButton />
    </div>
  );
}
