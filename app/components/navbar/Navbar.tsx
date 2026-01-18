'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Plus,
  MoreVertical,
  X,
  Home,
  Link2,
  Check,
} from 'lucide-react';

const DASHBOARD_URL = 'http://localhost:3000';

export default function ModernBrowserUI() {
  const [tabs, setTabs] = useState([
    {
      id: 1,
      title: 'New Tab',
      url: DASHBOARD_URL,
      isActive: true,
    },
  ]);
  const [urlInput, setUrlInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeTab = tabs.find((t) => t.isActive);

  useEffect(() => {
    if (!(window as any).browser) return;

    const unsubUrl = (window as any).browser.onUrlChange((newUrl: string) => {
      const displayUrl = newUrl
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/$/, '');

      if (!isEditing) {
        setUrlInput(
          newUrl === DASHBOARD_URL || newUrl === 'about:blank'
            ? ''
            : displayUrl,
        );
      }

      setTabs((prev) =>
        prev.map((tab) => (tab.isActive ? { ...tab, url: newUrl } : tab)),
      );
    });

    const unsubPageData = (window as any).browser.onPageData(
      (data: { title: string; url: string }) => {
        setTabs((prev) =>
          prev.map((tab) =>
            tab.isActive ? { ...tab, title: data.title || 'New Tab' } : tab,
          ),
        );
      },
    );

    return () => {
      unsubUrl?.();
      unsubPageData?.();
    };
  }, [isEditing]);

  // IPC Handlers
  const handleBack = () => (window as any).browser?.goBack();
const handleForward = () => (window as any).browser?.goForward();
const handleReload = () => (window as any).browser?.reload();

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.select();
  };

  const handleDoubleClick = () => {
    setIsEditing(true);
    if (activeTab) setUrlInput(activeTab.url);
  };

  const copyToClipboard = async () => {
    if (!activeTab?.url) return;
    try {
      await navigator.clipboard.writeText(activeTab.url);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  const addTab = () => {
    const newId = Date.now();
    const newTabs = [
      ...tabs.map((t) => ({ ...t, isActive: false })),
      { id: newId, title: 'New Tab', url: DASHBOARD_URL, isActive: true },
    ];
    setTabs(newTabs);
    setUrlInput('');
    setIsEditing(false);
    (window as any).browser?.navigate({ url: DASHBOARD_URL, id: newId });
  };

  const switchTab = (id: number) => {
    const targetTab = tabs.find((t) => t.id === id);
    if (!targetTab) return;

    setTabs((prev) => prev.map((t) => ({ ...t, isActive: t.id === id })));

    // Tell Electron to show this tab
    (window as any).browser?.navigate({ url: targetTab.url, id: targetTab.id });

    // Update URL Input
    const displayUrl =
      targetTab.url === DASHBOARD_URL
        ? ''
        : targetTab.url
            .replace(/^https?:\/\//, '')
            .replace(/^www\./, '')
            .replace(/\/$/, '');
    setUrlInput(displayUrl);
    setIsEditing(false);
  };

  const handleNavigate = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      let query = urlInput.trim();
      if (!query || !activeTab) return;

      const isUrl = query.includes('.') && !query.includes(' ');

      const targetUrl = isUrl
        ? query.startsWith('http')
          ? query
          : `https://${query}`
        : `https://search.brave.com/search?q=${encodeURIComponent(query)}`;

      setIsEditing(false);
      inputRef.current?.blur();
      (window as any).browser?.navigate({ url: targetUrl, id: activeTab.id });
    }
  };

  const closeTab = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const newTabs = tabs.filter((t) => t.id !== id);
    if (newTabs.length === 0) {
      (window as any).windowControls?.close();
      return;
    }
    if (tabs.find((t) => t.id === id)?.isActive) {
      const firstTab = newTabs[newTabs.length - 1];
      firstTab.isActive = true;
      (window as any).browser?.navigate({ url: firstTab.url, id: firstTab.id });
    }
    setTabs(newTabs);
  };

  return (
    <div className='flex flex-col select-none bg-zinc-900 font-sans'>
      {/* LAYER 1: TABS */}
      <div className='h-[35px] flex items-center draggable bg-zinc-700/30 border-b border-white/[0.03]'>
        <div className='flex-1 flex items-end px-3 gap-1 h-full non-draggable'>
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              className={`group flex items-center h-[32px] min-w-[160px] max-w-[200px] px-3 rounded-t-sm transition-all text-[11px] font-medium border-t border-x cursor-pointer ${
                tab.isActive
                  ? 'bg-zinc-900 text-zinc-100 border-white/[0.08]'
                  : 'bg-transparent text-zinc-500 border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <span className='truncate flex-1 tracking-wide'>{tab.title}</span>
              <X
                size={12}
                onClick={(e) => closeTab(e, tab.id)}
                className='ml-2 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all cursor-pointer'
              />
            </div>
          ))}
          <button
            onClick={addTab}
            className='p-2 mb-1 text-zinc-600 hover:text-zinc-300 cursor-pointer'
          >
            <Plus size={14} />
          </button>
        </div>

        <div className='flex h-full non-draggable'>
          <WindowBtn onClick={() => (window as any).windowControls?.minimize()}>
            <div className='w-3 h-[1.2px] bg-zinc-400' />
          </WindowBtn>
          <WindowBtn onClick={() => (window as any).windowControls?.maximize()}>
            <div className='w-2.5 h-2.5 border-[1.2px] border-zinc-400 rounded-[1px]' />
          </WindowBtn>
          <WindowBtn
            onClick={() => (window as any).windowControls?.close()}
            isClose
          >
            <svg width='10' height='10' viewBox='0 0 12 12'>
              <path
                d='M1 1L11 11M11 1L1 11'
                stroke='currentColor'
                strokeWidth='1.2'
              />
            </svg>
          </WindowBtn>
        </div>
      </div>

      {/* LAYER 2: NAVIGATION & URL BAR */}
      <div className='h-[52px] flex items-center px-4 gap-4 border-b border-white/[0.05] bg-zinc-900'>
        <div className='flex items-center gap-1 non-draggable'>
          <NavAction icon={<ChevronLeft size={18} />} onClick={handleBack} />
          <NavAction
            icon={<ChevronRight size={18} />}
            onClick={handleForward}
          />
          <NavAction icon={<RotateCw size={16} />} onClick={handleReload} />
          <NavAction
            icon={<Home size={18} />}
            onClick={() => {
              if (!activeTab) return;
              setUrlInput('');
              (window as any).browser?.navigate({
                url: DASHBOARD_URL,
                id: activeTab.id,
              });
            }}
          />
        </div>

        <div className='flex-1 flex justify-center'>
          <div className='w-full max-w-[800px] h-[34px] bg-zinc-950/50 border border-white/[0.08] rounded-lg flex items-center px-4 gap-3 focus-within:border-zinc-500 non-draggable'>
            <button
              onClick={copyToClipboard}
              className='p-1 hover:bg-white/10 rounded transition-colors'
            >
              {showCopied ? (
                <Check size={12} className='text-green-500' />
              ) : (
                <Link2 size={12} className='text-zinc-600' />
              )}
            </button>

            <input
              ref={inputRef}
              className='bg-transparent border-none outline-none text-[13px] text-zinc-300 w-full placeholder-zinc-700 font-sans font-medium'
              placeholder='Search or enter URL'
              value={urlInput}
              onFocus={handleFocus}
              onDoubleClick={handleDoubleClick}
              onBlur={() => setIsEditing(false)}
              onChange={(e) => {
                setIsEditing(true);
                setUrlInput(e.target.value);
              }}
              onKeyDown={handleNavigate}
            />
          </div>
        </div>

        <div className='flex items-center non-draggable'>
          <NavAction
            icon={<MoreVertical size={18} />}
            onClick={() => (window as any).browser?.openDevTools()}
          />
        </div>
      </div>
    </div>
  );
}

function NavAction({
  icon,
  onClick,
}: {
  icon: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className='p-2 text-zinc-500 hover:text-zinc-200 hover:bg-white/5 rounded-lg transition-all cursor-pointer'
    >
      {icon}
    </button>
  );
}

function WindowBtn({
  children,
  onClick,
  isClose,
}: {
  children: React.ReactNode;
  onClick: () => void;
  isClose?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-[48px] h-full flex items-center justify-center transition-all text-zinc-500 ${isClose ? 'hover:bg-red-500 hover:text-white' : 'hover:bg-white/5 hover:text-zinc-200'}`}
    >
      {children}
    </button>
  );
}
