import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { Upload, Music, Film, Check, AlertCircle, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';

export default function UploadView() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'album' | 'video'>('album');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Form states
  const [title, setTitle] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioFiles, setAudioFiles] = useState<File[]>([]);

  const onDropCover = useCallback((acceptedFiles: File[]) => {
    setCover(acceptedFiles[0]);
  }, []);

  const onDropVideo = useCallback((acceptedFiles: File[]) => {
    setVideoFile(acceptedFiles[0]);
  }, []);

  const onDropAudio = useCallback((acceptedFiles: File[]) => {
    setAudioFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps: getCoverProps, getInputProps: getCoverInput } = useDropzone({
    onDrop: onDropCover,
    accept: { 'image/*': [] },
    multiple: false
  });

  const { getRootProps: getVideoProps, getInputProps: getVideoInput } = useDropzone({
    onDrop: onDropVideo,
    accept: { 'video/*': [] },
    multiple: false
  });

  const { getRootProps: getAudioProps, getInputProps: getAudioInput } = useDropzone({
    onDrop: onDropAudio,
    accept: { 'audio/*': [] }
  });

  const handleUploadAlbum = async () => {
    if (!user || !title || !cover || audioFiles.length === 0) {
      toast.error('Please fill all fields and add tracks');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // 1. Upload Cover
      const coverRef = ref(storage, `covers/${user.id}/${Date.now()}_${cover.name}`);
      const coverUpload = uploadBytesResumable(coverRef, cover);
      
      // Simplified progress for now
      coverUpload.on('state_changed', (snapshot) => {
        const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 20;
        setProgress(p);
      });

      await coverUpload;
      const coverUrl = await getDownloadURL(coverRef);

      // 2. Create Album Doc
      const albumDoc = await addDoc(collection(db, 'albums'), {
        title,
        artistId: user.id,
        artistName: user.displayName,
        coverUrl,
        createdAt: serverTimestamp(),
      });

      // 3. Upload Tracks
      for (let i = 0; i < audioFiles.length; i++) {
        const file = audioFiles[i];
        const trackProgressStart = 20 + (i / audioFiles.length) * 80;
        
        const audioRef = ref(storage, `tracks/${user.id}/${albumDoc.id}/${file.name}`);
        const audioUpload = uploadBytesResumable(audioRef, file);
        
        await audioUpload;
        const audioUrl = await getDownloadURL(audioRef);

        await addDoc(collection(db, `albums/${albumDoc.id}/tracks`), {
          title: file.name.replace(/\.[^/.]+$/, ""),
          albumId: albumDoc.id,
          artistId: user.id,
          audioUrl,
          trackNumber: i + 1,
          createdAt: serverTimestamp(),
        });
        
        setProgress(trackProgressStart + (1 / audioFiles.length) * 80);
      }

      toast.success('Album published successfully!');
      setTitle('');
      setCover(null);
      setAudioFiles([]);
    } catch (error) {
      console.error(error);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadVideo = async () => {
    if (!user || !title || !videoFile) {
      toast.error('Please add a title and video file');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const videoRef = ref(storage, `videos/${user.id}/${Date.now()}_${videoFile.name}`);
      const uploadTask = uploadBytesResumable(videoRef, videoFile);

      uploadTask.on('state_changed', (snapshot) => {
        setProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
      });

      await uploadTask;
      const videoUrl = await getDownloadURL(videoRef);

      await addDoc(collection(db, 'videos'), {
        title,
        artistId: user.id,
        videoUrl,
        thumbUrl: '', // In real app, generate thumbnail
        createdAt: serverTimestamp(),
      });

      toast.success('Video uploaded successfully!');
      setTitle('');
      setVideoFile(null);
    } catch (error) {
       console.error(error);
       toast.error('Video upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Creator Hub</h1>
        <p className="text-gray-400">Share your music and videos with the world</p>
      </header>

      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('album')}
          className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all ${
            activeTab === 'album' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          <Music size={20} />
          <span className="font-semibold">Release Album</span>
        </button>
        <button 
          onClick={() => setActiveTab('video')}
          className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all ${
            activeTab === 'video' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          <Film size={20} />
          <span className="font-semibold">Upload Video</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="glass-card p-8 rounded-3xl"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Release Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={activeTab === 'album' ? "Album Title" : "Video Title"}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              />
            </div>

            {activeTab === 'album' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Cover Artwork</label>
                  <div {...getCoverProps()} className="border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center cursor-pointer">
                    <input {...getCoverInput()} />
                    {cover ? (
                      <div className="flex items-center justify-center gap-2 text-blue-400">
                        <Check size={20} />
                        <span className="truncate">{cover.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <ImageIcon className="text-gray-500" />
                        <span className="text-sm text-gray-400">Drag & drop or click</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Tracks (MP3)</label>
                  <div {...getAudioProps()} className="border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center cursor-pointer">
                    <input {...getAudioInput()} />
                    {audioFiles.length > 0 ? (
                      <div className="flex items-center justify-center gap-2 text-blue-400">
                        <Check size={20} />
                        <span>{audioFiles.length} files added</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="text-gray-500" />
                        <span className="text-sm text-gray-400">Select music files</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Video File (MP4)</label>
                <div {...getVideoProps()} className="border-2 border-dashed border-white/10 rounded-2xl p-12 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center cursor-pointer">
                  <input {...getVideoInput()} />
                  {videoFile ? (
                    <div className="flex items-center justify-center gap-2 text-blue-400 text-xl font-medium">
                      <Check size={28} />
                      <span className="truncate">{videoFile.name}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <Film size={48} className="text-gray-500" />
                      <div className="space-y-1">
                        <p className="font-semibold text-lg">Drop your video here</p>
                        <p className="text-sm text-gray-400">High quality MP4 recommended</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-6">
              {uploading ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Loader2 size={16} className="animate-spin" />
                      <span>{activeTab === 'album' ? 'Processing release...' : 'Uploading video...'}</span>
                    </div>
                    <span className="font-mono">{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-blue-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button 
                  onClick={activeTab === 'album' ? handleUploadAlbum : handleUploadVideo}
                  className="w-full bg-white text-black py-4 rounded-xl font-bold text-lg hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Publish Now
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
