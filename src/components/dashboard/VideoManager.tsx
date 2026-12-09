import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Film, Link2, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApiClient } from "@/utils/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getEmbedUrl } from "@/utils/video";

interface Video {
  id: string;
  title: string;
  description: string;
  sourceType: "upload" | "youtube" | "drive";
  url: string;
  thumbnailUrl: string;
}

const emptyForm = {
  title: "",
  description: "",
  sourceType: "upload" as "upload" | "youtube" | "drive",
  url: "",
};

const VideoManager = () => {
  const { get, post, put, del, patch } = useApiClient();
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Video | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const itemsPerPage = 8;

  const loadVideos = async () => {
    try {
      setIsLoading(true);
      const data = await get(`/videos?page=${currentPage}&limit=${itemsPerPage}`);
      setVideos(data.items || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalItems(data.pagination?.totalItems || 0);
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, [currentPage]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setVideoFile(null);
    setPreviewUrl("");
    setError("");
    setIsFormOpen(true);
  };

  const openEdit = (video: Video) => {
    setEditing(video);
    setForm({
      title: video.title,
      description: video.description || "",
      sourceType: video.sourceType,
      url: video.url,
    });
    setVideoFile(null);
    setPreviewUrl(video.url);
    setError("");
    setIsFormOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    if (!editing && form.sourceType === "upload" && !videoFile) {
      setError("Choose a video file to upload");
      return;
    }
    if (form.sourceType !== "upload" && !form.url.trim()) {
      setError("Paste a video link");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const body = new FormData();
      body.append("title", form.title);
      body.append("description", form.description);
      body.append("sourceType", form.sourceType);

      if (form.sourceType === "upload") {
        if (videoFile) body.append("video", videoFile);
      } else {
        body.append("url", form.url);
      }

      if (editing) {
        await put(`/videos/${editing.id}`, body, true);
      } else {
        await post("/videos", body, true);
      }
      setIsFormOpen(false);
      await loadVideos();
    } catch (err: any) {
      setError(err.message || "Failed to save video");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (video: Video) => {
    if (!window.confirm(`Delete "${video.title}"?`)) return;
    try {
      await del(`/videos/${video.id}`);
      if (videos.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);
      } else {
        await loadVideos();
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete video");
    }
  };

  const handleMove = async (video: Video, direction: "up" | "down") => {
    try {
      await patch(`/videos/${video.id}/move`, { direction });
      await loadVideos();
    } catch (err: any) {
      setError(err.message || "Failed to reorder video");
    }
  };

  const renderPreview = (sourceType: string, url: string) => {
    if (!url) return <p className="text-xs text-white/30">No preview yet</p>;
    if (sourceType === "upload") {
      return <video src={url} className="w-full h-full object-cover" controls preload="metadata" />;
    }
    return (
      <iframe
        src={getEmbedUrl(sourceType, url)}
        title="Video preview"
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tighter">Edited Videos</h2>
          <p className="text-xs text-white/40 mt-1">Upload a file, a YouTube link or a Google Drive link.</p>
        </div>
        <Button onClick={openCreate} className="rounded-full bg-white text-black font-black uppercase tracking-widest text-[10px] px-6">
          <Plus className="w-4 h-4 mr-2" /> Add Video
        </Button>
      </div>

      {error && <p className="text-red-400 text-xs font-bold uppercase tracking-widest">{error}</p>}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin" />
        </div>
      ) : videos.length === 0 ? (
        <p className="text-sm text-white/40">No videos yet.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {videos.map((video, index) => (
            <motion.div layout key={video.id} className="rounded-[1.5rem] bg-white/5 border border-white/10 overflow-hidden">
              <div className="aspect-video bg-black">
                {renderPreview(video.sourceType, video.url)}
              </div>
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-black uppercase tracking-tight truncate">{video.title}</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest">{video.sourceType}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleMove(video, "up")}
                    disabled={currentPage === 1 && index === 0}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-20"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(video, "down")}
                    disabled={currentPage === totalPages && index === videos.length - 1}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-20"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button onClick={() => openEdit(video)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(video)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">
            Page {currentPage} of {totalPages} · {totalItems} videos
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all disabled:opacity-20 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                disabled={isLoading}
                className={`w-10 h-10 rounded-full text-[10px] font-black transition-all border ${
                  page === currentPage
                    ? 'bg-white text-black border-white'
                    : 'bg-white/5 text-white/40 border-white/10 hover:border-white/30'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages || isLoading}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all disabled:opacity-20 disabled:pointer-events-none"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
              onClick={() => setIsFormOpen(false)}
            />
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0A0A0A] border border-white/10 rounded-[3rem]"
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <h2 className="text-2xl font-black uppercase tracking-tighter italic">
                  {editing ? "Edit" : "New"} <span className="text-white/20">Video</span>
                </h2>
                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Title</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Video title"
                    className="bg-transparent border-white/10"
                  />
                </div>

                <>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "upload", label: "Upload file", icon: Upload },
                        { value: "youtube", label: "YouTube", icon: Link2 },
                        { value: "drive", label: "Google Drive", icon: Film },
                      ].map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          onClick={() => setForm((p) => ({ ...p, sourceType: option.value as typeof form.sourceType }))}
                          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                            form.sourceType === option.value
                              ? "bg-white text-black border-white"
                              : "bg-white/5 text-white/40 border-white/10 hover:border-white/30"
                          }`}
                        >
                          <option.icon className="w-4 h-4" />
                          {option.label}
                        </button>
                      ))}
                    </div>

                    {form.sourceType === "upload" ? (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Video File</Label>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileRef.current?.click()}
                          className="w-full py-6 rounded-2xl border-dashed border-white/20 text-[10px] uppercase tracking-widest"
                        >
                          <Upload className="w-4 h-4 mr-2" /> {videoFile ? videoFile.name : editing ? "Replace video file" : "Choose video file"}
                        </Button>
                        <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={handleFileChange} />
                        {editing && (
                          <p className="text-[10px] text-white/30 uppercase tracking-widest">
                            Leave empty to keep the current file.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">
                          {form.sourceType === "youtube" ? "YouTube URL" : "Google Drive URL"}
                        </Label>
                        <Input
                          value={form.url}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, url: e.target.value }));
                            setPreviewUrl(e.target.value);
                          }}
                          placeholder={form.sourceType === "youtube" ? "https://youtube.com/watch?v=..." : "https://drive.google.com/file/d/.../view"}
                          className="bg-transparent border-white/10"
                        />
                      </div>
                    )}
                </>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Preview</Label>
                  <div className="aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black">
                    {renderPreview(form.sourceType, form.sourceType === "upload" ? previewUrl : form.url)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Description</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    rows={4}
                    placeholder="Short description of the edit..."
                    className="bg-white/5 border-white/10"
                  />
                </div>

                {error && <p className="text-red-400 text-xs font-bold uppercase tracking-widest">{error}</p>}

                <Button disabled={isSubmitting} className="w-full py-6 rounded-full bg-white text-black font-black uppercase tracking-widest">
                  <Save className="mr-2 w-4 h-4" /> {isSubmitting ? "Saving..." : "Save Video"}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VideoManager;
