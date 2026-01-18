'use client';
import { useState } from 'react';
import { Settings } from 'lucide-react';
import SettingsPanel from './SettingsPanel';

export default function SettingsButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(true)}
        className='
          fixed bottom-6 right-6 z-[100]
          w-12 h-12
          rounded-full
          bg-black/60
          backdrop-blur
          border border-white/20
          text-white
          flex items-center justify-center
          hover:scale-110 transition
            cursor-pointer
          
        '
      >
        <Settings size={20} />
      </button>

      {open && <SettingsPanel onClose={() => setOpen(false)} />}
    </>
  );
}
