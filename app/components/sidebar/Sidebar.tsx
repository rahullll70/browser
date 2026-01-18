'use client';
import { useState, useEffect } from 'react';
import { Plus, Download, Terminal } from 'lucide-react';

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [tabs] = useState([{ id: 1, title: 'New Tab', url: 'home' }]);

  // Send the state to Electron so it can "push" the website
  useEffect(() => {
    if ((window as any).browser?.setSidebarState) {
      (window as any).browser.setSidebarState(open);
    }
  }, [open]);

  return (
    <>
      {/* TRIGGER: Sits in the 12px gap where the website is offset */}
      <div 
        onMouseEnter={() => setOpen(true)}
        className="fixed left-0 top-0 w-[12px] h-full z-[9998] bg-transparent"
      />

      <aside
        onMouseLeave={() => setOpen(false)}
        className={`fixed top-0 left-0 h-full bg-zinc-950 border-r border-white/5 
          transition-all duration-300 ease-in-out flex flex-col 
          ${open ? 'w-[260px]' : 'w-0'} overflow-hidden z-[9999] shadow-2xl`}
      >
        {/* TOP ICONS */}
        <div className="p-3 grid grid-cols-3 gap-2 shrink-0">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-zinc-800 aspect-square rounded-lg hover:bg-zinc-700 cursor-pointer transition-colors" />
          ))}
        </div>

        {/* MIDDLE TABS: flex-1 takes all space, pushing footer down */}
        <div className="flex-1 px-3 mt-4 overflow-y-auto scrollbar-hide">
          
          {tabs.map(tab => (
            <div key={tab.id} className="h-10 px-2 mb-1 rounded-lg bg-white/5 flex items-center border border-white/5 hover:bg-white/10 cursor-pointer transition-all">
              <div className="w-5 h-5 bg-zinc-700 rounded shrink-0 flex items-center justify-center text-[10px] font-bold">N</div>
              <span className="ml-3 text-sm truncate text-zinc-300">{tab.title}</span>
            </div>
          ))}
        </div>

        {/* BOTTOM SECTION: mt-auto anchors to bottom */}
        <div className="p-4 mt-auto border-t border-white/5 flex items-center justify-between bg-zinc-950 shrink-0">
          <button className="text-zinc-500 hover:text-white transition-colors p-1"><Download size={18} /></button>
          <button 
            onClick={() => (window as any).browser?.openDevTools()} 
            title="Inspect Website" 
            className="text-zinc-500 hover:text-cyan-400 transition-colors p-1"
          >
            <Terminal size={18} />
          </button>
          <button className="text-zinc-500 hover:text-white transition-colors p-1"><Plus size={18} /></button>
        </div>
      </aside>
    </>
  );
}