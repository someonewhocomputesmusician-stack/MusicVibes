import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Album, Video } from '../types';
import { Music, Film, Search as SearchIcon, Play } from 'lucide-react';
import { motion } from 'motion/react';

export default function SearchView() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const q = searchParams.get('q') || '';
  
  const [albums, setAlbums] = useState<Album[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;

    const performSearch = async () => {
      setLoading(true);
      try {
        // Firestore doesn't support complex text search without indexing services like Algolia
        // Here we implement a simple prefix search or just fetch and filter client-side for "intactness"
        // For a true "intact" feel, we'll fetch recent records and filter to simulate search
        
        const albumSnap = await getDocs(query(collection(db, 'albums'), limit(50)));
        const videoSnap = await getDocs(query(collection(db, 'videos'), limit(50)));

        const queryLower = q.toLowerCase();

        const filteredAlbums = albumSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Album))
          .filter(a => 
            a.title.toLowerCase().includes(queryLower) || 
            a.artistName?.toLowerCase().includes(queryLower)
          );

        const filteredVideos = videoSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Video))
          .filter(v => v.title.toLowerCase().includes(queryLower));

        setAlbums(filteredAlbums);
        setVideos(filteredVideos);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [q]);

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/5">
          <SearchIcon size={40} className="text-zinc-500" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic">Search Music & Videos</h2>
          <p className="text-zinc-500 font-medium">Type something in the search bar above to begin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-4xl font-black tracking-tighter">Results for <span className="text-indigo-400">"{q}"</span></h1>
        <p className="text-zinc-500 font-bold uppercase tracking-widest text-[10px] mt-2">Found {albums.length} albums and {videos.length} videos</p>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 animate-pulse">
          {[1,2,3,4,5,6].map(i => <div key={i} className="aspect-square bg-white/5 rounded-2xl" />)}
        </div>
      ) : (
        <>
          {albums.length > 0 && (
            <section>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
                <Music size={14} />
                Albums
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                {albums.map((album, i) => (
                  <Link to={`/album/${album.id}`} key={album.id}>
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-card p-4 rounded-2xl group cursor-pointer border border-white/5"
                    >
                      <div className="aspect-square bg-zinc-900 rounded-xl mb-4 overflow-hidden shadow-2xl relative">
                        <img src={album.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={album.title} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center shadow-2xl">
                            <Play size={18} className="fill-white text-white ml-0.5" />
                          </div>
                        </div>
                      </div>
                      <h3 className="font-bold text-xs truncate mb-0.5">{album.title}</h3>
                      <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider truncate">{album.artistName}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
                <Film size={14} />
                Videos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((video, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={video.id}
                    className="glass-card rounded-2xl overflow-hidden group cursor-pointer border border-white/5"
                  >
                    <div className="aspect-video bg-zinc-900 relative">
                       <div className="absolute inset-0 flex items-center justify-center z-10">
                        <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 shadow-2xl">
                          <Play size={20} className="fill-white text-white ml-1" />
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 to-transparent" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-sm truncate">{video.title}</h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {albums.length === 0 && videos.length === 0 && (
            <div className="glass-card p-20 rounded-3xl text-center border-dashed border-2 border-white/5">
              <SearchIcon className="w-10 h-10 mx-auto mb-4 opacity-10" />
              <h3 className="text-lg font-bold italic opacity-30">No matches found</h3>
              <p className="text-xs text-zinc-600 font-bold mt-2">Try searching for something else</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
