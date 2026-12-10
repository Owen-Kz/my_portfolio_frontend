import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";
import { fetchPublic } from "@/lib/apiBase";
import { getEmbedUrl } from "@/utils/video";

interface Video {
  id: string;
  title: string;
  description: string;
  sourceType: "upload" | "youtube" | "drive";
  url: string;
  thumbnailUrl: string;
}

const Videos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchPublic<Video>("/videos");
        setVideos(data.items || []);
      } catch (err) {
        console.error("Failed to load videos:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (!isLoading && videos.length === 0) return null;

  const renderPreview = (video: Video) => {
    if (video.sourceType !== "upload") {
      return (
        <iframe
          src={getEmbedUrl(video.sourceType, video.url)}
          title={video.title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    if (video.thumbnailUrl) {
      return <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />;
    }
    return <video src={video.url} className="w-full h-full object-cover" preload="metadata" muted />;
  };

  return (
    <section className="py-32 bg-[#050505]/90 text-white overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="mb-20 space-y-4">
          <span className="text-xs font-black tracking-[0.5em] text-white/30 uppercase">Motion Work</span>
          <h2 className="text-6xl md:text-9xl font-black tracking-tighter leading-none italic uppercase">
            Frames <br /> <span className="text-white/10">In Motion</span>
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {videos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: (index % 2) * 0.1 }}
                className="group cursor-pointer"
                onClick={() => setActiveVideo(video)}
              >
                <div className="relative aspect-video overflow-hidden rounded-[2.5rem] bg-white/5 border border-white/10">
                  <div className="w-full h-full pointer-events-none">{renderPreview(video)}</div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/90 text-black flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 ml-1" fill="currentColor" />
                    </div>
                  </div>
                  <div className="absolute bottom-6 left-8 right-8">
                    <h3 className="text-2xl font-black uppercase tracking-tighter">{video.title}</h3>
                  </div>
                </div>
                {video.description && (
                  <p className="mt-4 text-sm text-white/40 leading-relaxed line-clamp-2">{video.description}</p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl overflow-y-auto"
            onClick={() => setActiveVideo(null)}
          >
            <div className="min-h-screen px-6 py-20 flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setActiveVideo(null)}
                className="fixed top-10 right-10 p-4 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white hover:text-black transition-all z-[210]"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="w-full max-w-5xl">
                <div className="aspect-video rounded-[2rem] overflow-hidden border border-white/10 bg-black">
                  {activeVideo.sourceType === "upload" ? (
                    <video src={activeVideo.url} className="w-full h-full" controls autoPlay playsInline />
                  ) : (
                    <iframe
                      src={`${getEmbedUrl(activeVideo.sourceType, activeVideo.url)}?autoplay=1`}
                      title={activeVideo.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
                <h2 className="mt-8 text-3xl md:text-5xl font-black uppercase tracking-tighter">
                  {activeVideo.title}
                </h2>
                {activeVideo.description && (
                  <p className="mt-4 text-white/50 leading-relaxed max-w-3xl">{activeVideo.description}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Videos;
