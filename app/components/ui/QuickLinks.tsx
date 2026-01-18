'use client';
import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';

interface SiteData {
  id: string;
  title: string;
  url: string;
  icon: string;
}

export default function QuickLinks() {
  const [sites, setSites] = useState<SiteData[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('fav-sites');
    if (saved) setSites(JSON.parse(saved));
    else {
      // Default placeholder if empty
      const defaults = [
        {
          id: '1',
          title: 'YouTube',
          url: 'youtube.com',
          icon: 'https://www.google.com/s2/favicons?sz=128&domain=youtube.com',
        },
      ];
      setSites(defaults);
    }
  }, []);

  const addSite = () => {
    if (sites.length >= 8) return;
    const title = prompt('Site Name:');
    const url = prompt('URL (e.g. github.com):');
    if (title && url) {
      const newSite = {
        id: Date.now().toString(),
        title,
        url,
        icon: `https://www.google.com/s2/favicons?sz=128&domain=${url}`,
      };
      const updated = [...sites, newSite];
      setSites(updated);
      localStorage.setItem('fav-sites', JSON.stringify(updated));
    }
  };

  const removeSite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sites.filter((s) => s.id !== id);
    setSites(updated);
    localStorage.setItem('fav-sites', JSON.stringify(updated));
  };

  const navigate = (url: string) => {
    const target = url.startsWith('http') ? url : `https://${url}`;
    (window as any).browser?.navigate(target); //
  };

  return (
    <div className='flex items-center justify-center gap-6 mb-12 flex-wrap max-w-[800px]'>
      {sites.map((site) => (
        <div
          key={site.id}
          className='flex flex-col items-center gap-3 group cursor-pointer'
          onClick={() => navigate(site.url)}
        >
          <div className='w-16 h-16 bg-zinc-800/80 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/5 group-hover:bg-zinc-700/80 group-hover:scale-105 transition-all shadow-lg relative'>
            <img
              src={site.icon}
              alt={site.title}
              className='w-9 h-9 object-contain'
            />
            <button
              onClick={(e) => removeSite(site.id, e)}
              className='absolute -top-1 -right-1 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity'
            >
              <X size={10} />
            </button>
          </div>
          <span className='text-[13px] font-medium text-white/90 truncate max-w-[80px]'>
            {site.title}
          </span>
        </div>
      ))}

      {sites.length < 8 && (
        <button
          onClick={addSite}
          className='w-16 h-16 rounded-2xl border border-dashed border-white/20 flex items-center justify-center hover:bg-white/5 transition-all'
        >
          <Plus className='text-white/40' />
        </button>
      )}
    </div>
  );
}
