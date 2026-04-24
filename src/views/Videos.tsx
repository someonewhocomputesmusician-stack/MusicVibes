import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Video } from '../types';
import ReactPlayer from 'react-player';
const Player = ReactPlayer as any;
import { Film, Play, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function VideosView() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
        setVideos(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  return (
    <div className="p-8">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Videos</h1>
        <p className="text-gray-400">Cinematic experiences from our creators</p>
      </header>

      {loading ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {[1,2,3].map(i => <div key={i} className="aspect-video bg-white/5 rounded-2xl animate-pulse" />)}
         </div>
      ) : videos.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center max-w-lg mx-auto mt-12">
          <Film className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium mb-1">No videos yet</h3>
          <p className="text-sm text-gray-400">Be the first to share a visual masterpiece.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {videos.map((video) => (
            <motion.div 
              key={video.id}
              layoutId={video.id}
              onClick={() => setSelectedVideo(video)}
              className="glass-card rounded-2xl overflow-hidden group cursor-pointer"
            >
              <div className="aspect-video bg-black relative group">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 duration-300 shadow-2xl">
                    <Play className="fill-white text-white ml-1" />
                  </div>
                </div>
                {/* Real app would use thumbUrl */}
                <div className="w-full h-full bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg truncate">{video.title}</h3>
                <p className="text-sm text-gray-400">By Artist</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedVideo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 md:p-12 lg:p-24"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div 
              layoutId={selectedVideo.id}
              className="relative w-full aspect-video max-w-6xl shadow-2xl rounded-3xl overflow-hidden glass"
              onClick={e => e.stopPropagation()}
            >
              <Player
                url={selectedVideo.videoUrl}
                controls
                playing
                width="100%"
                height="100%"
              />
              <button 
                onClick={() => setSelectedVideo(null)}
                className="absolute top-6 right-6 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <Maximize2 size={24} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
