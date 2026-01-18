'use client';
import {
  X,
  Palette,
  Type,
  Image as ImageIcon,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useWallpaper } from '@/context/WallpaperContext';
import { useEffect, useRef } from 'react';

export default function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { setWallpaper } = useWallpaper();
  const panelRef = useRef<HTMLDivElement>(null);

  const handleWallpaperChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setWallpaper(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // ✅ CLICK OUTSIDE TO CLOSE
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className='fixed bottom-20 right-6 z-50 w-[320px]
                 rounded-xl bg-neutral-900
                 border border-white/10 shadow-2xl text-white overflow-hidden'
    >
      {/* Header */}
      <div className='flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5'>
        <span className='text-sm font-medium'>Settings</span>
        <button
          onClick={onClose}
          className='hover:bg-white/10 p-1 rounded-md transition-colors cursor-pointer'
        >
          <X className='w-4 h-4 text-zinc-400' />
        </button>
      </div>

      {/* Content */}
      <div className='p-2 space-y-1'>
        <label className='flex items-center justify-between cursor-pointer hover:bg-white/5 p-3 rounded-lg group transition-all'>
          <div className='flex items-center gap-3'>
            <ImageIcon className='w-4 h-4 text-zinc-400 group-hover:text-white' />
            <span className='text-sm'>Change Wallpaper</span>
          </div>
          <input
            type='file'
            accept='image/*'
            hidden
            onChange={handleWallpaperChange}
          />
          <ChevronRight className='w-3 h-3 text-zinc-600' />
        </label>

        <button className='w-full flex items-center justify-between cursor-pointer hover:bg-white/5 p-3 rounded-lg group transition-all'>
          <div className='flex items-center gap-3'>
            <Palette className='w-4 h-4 text-zinc-400 group-hover:text-white' />
            <span className='text-sm'>Appearance & Theme</span>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-[10px] text-zinc-500'>Dark</span>
            <ChevronRight className='w-3 h-3 text-zinc-600' />
          </div>
        </button>

        <button className='w-full flex items-center justify-between cursor-pointer hover:bg-white/5 p-3 rounded-lg group transition-all'>
          <div className='flex items-center gap-3'>
            <Type className='w-4 h-4 text-zinc-400 group-hover:text-white' />
            <span className='text-sm'>Typography & Fonts</span>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-[10px] text-zinc-500'>Geist</span>
            <ChevronRight className='w-3 h-3 text-zinc-600' />
          </div>
        </button>
      </div>

      <div className='px-4 py-2 border-t border-white/5 bg-black/20'>
        <p className='text-[10px] text-zinc-600 text-center'>
          Horizon Browser v1.0.0
        </p>
      </div>
    </motion.div>
  );
}
