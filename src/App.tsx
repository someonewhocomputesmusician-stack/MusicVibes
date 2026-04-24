import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { 
  Home as HomeIcon, 
  Library, 
  Upload as UploadIcon, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2,
  Video as VideoIcon,
  Search as SearchIcon,
  User as UserIcon,
  Plus,
  BarChart2,
  Music,
  Layout,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './lib/auth';
import { PlayerProvider, usePlayer } from './lib/player';
import { useState, useRef } from 'react';

import HomeView from './views/Home';
import UploadView from './views/Upload';
import VideosView from './views/Videos';
import AlbumDetail from './views/AlbumDetail';
import SearchView from './views/Search';

function Sidebar() {
  const { pathname } = useLocation();
  const { user, signIn, logOut } = useAuth();

  const links = [
    { to: '/', icon: Layout, label: 'Dashboard' },
    { to: '/library', icon: Music, label: 'My Albums' },
    { to: '/videos', icon: VideoIcon, label: 'Video Vault' },
  ];

  return (
    <div className="w-64 bg-[#0F0F12] border-r border-white/5 flex flex-col p-6 hidden md:flex shrink-0">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        </div>
        <span className="font-black text-xl tracking-tighter italic">COMPUTE.</span>
      </div>

      <div className="space-y-8 flex-1">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 font-black mb-4 px-3">Studio Console</p>
          <nav className="space-y-1">
            {links.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={`sidebar-link ${pathname === to ? 'sidebar-link-active' : ''}`}
              >
                <Icon size={18} className={pathname === to ? 'text-indigo-400' : ''} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div>
           <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 font-black mb-4 px-3">Artist Pro</p>
           <nav className="space-y-1">
             <button className="sidebar-link w-full text-left">
               <BarChart2 size={18} />
               <span>Analytics</span>
             </button>
             <button className="sidebar-link w-full text-left">
               <UserIcon size={18} />
               <span>Team</span>
             </button>
           </nav>
        </div>
      </div>

      <div className="mt-auto">
        {user ? (
          <div className="space-y-6">
            <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
              <p className="text-[10px] text-indigo-300 font-black uppercase tracking-wider mb-2">Cloud Storage</p>
              <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mb-2">
                <div className="bg-indigo-400 h-full w-3/4"></div>
              </div>
              <p className="text-[9px] text-zinc-500">12.4 GB of 20 GB used</p>
            </div>
            <button onClick={logOut} className="sidebar-link w-full text-left text-zinc-500">
              Sign Out
            </button>
          </div>
        ) : (
          <button onClick={signIn} className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all">
            Join Studio
          </button>
        )}
      </div>
    </div>
  );
}

function Header() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#0A0A0C]/50 backdrop-blur-md sticky top-0 z-40">
      <div className="flex items-center gap-6 flex-1">
        <Link to="/upload" className="btn-primary flex items-center gap-2 flex-shrink-0">
          <Plus size={18} />
          <span className="hidden sm:inline">New Upload</span>
        </Link>

        <form onSubmit={handleSearch} className="max-w-md w-full relative group">
          <SearchIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search albums, artists, or videos..." 
            className="w-full bg-white/5 border border-white/5 rounded-full py-2.5 pl-11 pr-4 text-xs font-medium focus:outline-none focus:bg-white/10 focus:border-indigo-500/50 transition-all placeholder:text-zinc-600"
          />
          {searchQuery && (
            <button 
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </form>
      </div>
      
      {user && (
        <div className="flex items-center gap-4 ml-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold">{user.displayName}</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Artist Pro Account</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 overflow-hidden shadow-inner">
            <img src={user.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
          </div>
        </div>
      )}
    </header>
  );
}

function PlayerBar() {
  const { currentTrack, currentAlbum, playbackState, progress, togglePlayback, seek } = usePlayer();

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.footer 
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          exit={{ y: 200 }}
          className="h-24 bg-[#121216] border-t border-white/5 fixed bottom-0 left-0 right-0 z-50 px-8 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-4 w-1/4 min-w-0">
            <div className="w-12 h-12 bg-zinc-900 rounded-md overflow-hidden flex-shrink-0 shadow-lg border border-white/5">
              <img src={currentAlbum?.coverUrl} alt="Cover" className="w-full h-full object-cover" />
            </div>
            <div className="truncate">
              <p className="text-sm font-black truncate">{currentTrack.title}</p>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">{currentAlbum?.artistName}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 flex-1 max-w-xl px-8">
            <div className="flex items-center gap-8">
              <button className="text-zinc-500 hover:text-white transition-colors"><SkipBack size={18} strokeWidth={2.5} /></button>
              <button 
                onClick={togglePlayback}
                className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl"
              >
                {playbackState === 'playing' ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1" />}
              </button>
              <button className="text-zinc-500 hover:text-white transition-colors"><SkipForward size={18} strokeWidth={2.5} /></button>
            </div>
            <div className="w-full flex items-center gap-3">
              <span className="text-[9px] font-mono text-zinc-600 w-8 text-right">1:42</span>
              <div 
                className="flex-1 h-1 bg-zinc-800 rounded-full cursor-pointer relative group"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = (e.clientX - rect.left) / rect.width;
                  seek(p * 100);
                }}
              >
                <div 
                  className="absolute top-0 left-0 h-full bg-indigo-500 shadow-[0_0_10px_#6366f1]" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[9px] font-mono text-zinc-600 w-8">4:15</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-6 w-1/4">
            <Volume2 size={18} className="text-zinc-500" />
            <div className="w-24 h-1 bg-zinc-800 rounded-full relative overflow-hidden">
              <div className="w-2/3 h-full bg-zinc-500" />
            </div>
          </div>
        </motion.footer>
      )}
    </AnimatePresence>
  );
}

function Main() {
  const { pathname } = useLocation();
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0A0A0C]">
      <Header />
      <main className="flex-1 overflow-y-auto pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="p-8 h-full"
          >
            <Routes>
              <Route path="/" element={<HomeView />} />
              <Route path="/library" element={<HomeView />} />
              <Route path="/videos" element={<VideosView />} />
              <Route path="/upload" element={<UploadView />} />
              <Route path="/album/:id" element={<AlbumDetail />} />
              <Route path="/search" element={<SearchView />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <PlayerProvider>
          <div className="flex h-screen overflow-hidden bg-[#0A0A0C]">
            <Sidebar />
            <Main />
            <PlayerBar />
          </div>
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: '#121216',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold'
              }
            }}
          />
        </PlayerProvider>
      </AuthProvider>
    </Router>
  );
}
