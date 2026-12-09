import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Image as ImageIcon, Instagram, Globe, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApiClient } from "@/utils/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import RichTextEditor from "./RichTextEditor";

interface Brand {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  instagramUrl: string;
  websiteUrl: string;
}

const emptyForm = {
  name: "",
  description: "",
  instagramUrl: "",
  websiteUrl: "",
};

// Store a full URL. Without a scheme the browser treats the link as a page on this site.
const normalizeUrl = (url: string) => {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^(https?:)?\/\//i.test(trimmed) || /^(mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const BrandManager = () => {
  const { get, post, put, del, patch } = useApiClient();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const itemsPerPage = 8;

  const loadBrands = async () => {
    try {
      setIsLoading(true);
      const data = await get(`/brands?page=${currentPage}&limit=${itemsPerPage}`);
      setBrands(data.items || []);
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
    loadBrands();
  }, [currentPage]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setLogoFile(null);
    setLogoPreview("");
    setError("");
    setIsFormOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setForm({
      name: brand.name,
      description: brand.description || "",
      instagramUrl: brand.instagramUrl || "",
      websiteUrl: brand.websiteUrl || "",
    });
    setLogoFile(null);
    setLogoPreview(brand.logoUrl || "");
    setError("");
    setIsFormOpen(true);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Brand name is required");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const body = new FormData();
      body.append("name", form.name);
      body.append("description", form.description);
      body.append("instagramUrl", normalizeUrl(form.instagramUrl));
      body.append("websiteUrl", normalizeUrl(form.websiteUrl));
      if (logoFile) body.append("logo", logoFile);

      if (editing) {
        await put(`/brands/${editing.id}`, body, true);
      } else {
        await post("/brands", body, true);
      }
      setIsFormOpen(false);
      await loadBrands();
    } catch (err: any) {
      setError(err.message || "Failed to save brand");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (!window.confirm(`Delete "${brand.name}"?`)) return;
    try {
      await del(`/brands/${brand.id}`);
      if (brands.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);
      } else {
        await loadBrands();
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete brand");
    }
  };

  const handleMove = async (brand: Brand, direction: "up" | "down") => {
    try {
      await patch(`/brands/${brand.id}/move`, { direction });
      await loadBrands();
    } catch (err: any) {
      setError(err.message || "Failed to reorder brand");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tighter">Brands I've Worked With</h2>
          <p className="text-xs text-white/40 mt-1">Order here controls the order on the site.</p>
        </div>
        <Button onClick={openCreate} className="rounded-full bg-white text-black font-black uppercase tracking-widest text-[10px] px-6">
          <Plus className="w-4 h-4 mr-2" /> Add Brand
        </Button>
      </div>

      {error && <p className="text-red-400 text-xs font-bold uppercase tracking-widest">{error}</p>}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin" />
        </div>
      ) : brands.length === 0 ? (
        <p className="text-sm text-white/40">No brands yet.</p>
      ) : (
        <div className="space-y-3">
          {brands.map((brand, index) => (
            <motion.div
              layout
              key={brand.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-[1.5rem] bg-white/5 border border-white/10"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                  {brand.logoUrl ? (
                    <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-contain p-1" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-white/30" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-black uppercase tracking-tight truncate">{brand.name}</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest line-clamp-1">
                    {brand.description?.replace(/<[^>]+>/g, " ") || "No description"}
                  </p>
                  <div className="flex gap-3 mt-1 text-white/40">
                    {brand.instagramUrl && <Instagram className="w-3 h-3" />}
                    {brand.websiteUrl && <Globe className="w-3 h-3" />}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleMove(brand, "up")}
                  disabled={currentPage === 1 && index === 0}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-20"
                  aria-label="Move up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMove(brand, "down")}
                  disabled={currentPage === totalPages && index === brands.length - 1}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-20"
                  aria-label="Move down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button onClick={() => openEdit(brand)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(brand)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">
            Page {currentPage} of {totalPages} · {totalItems} brands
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
                  {editing ? "Edit" : "New"} <span className="text-white/20">Brand</span>
                </h2>
                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Brand Name</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Brand name"
                      className="bg-transparent border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Instagram URL</Label>
                    <Input
                      value={form.instagramUrl}
                      onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
                      placeholder="https://instagram.com/brand"
                      className="bg-transparent border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Website URL</Label>
                    <Input
                      value={form.websiteUrl}
                      onChange={(e) => setForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                      placeholder="https://brand.com"
                      className="bg-transparent border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Logo</Label>
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Logo preview" className="w-full h-full object-contain p-1" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-white/30" />
                        )}
                      </div>
                      <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} className="rounded-full border-white/10 text-[10px] uppercase tracking-widest">
                        Choose Logo
                      </Button>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Description</Label>
                  <RichTextEditor
                    value={form.description}
                    onChange={(value) => setForm((p) => ({ ...p, description: value }))}
                    placeholder="Describe the collaboration..."
                  />
                </div>

                {error && <p className="text-red-400 text-xs font-bold uppercase tracking-widest">{error}</p>}

                <Button disabled={isSubmitting} className="w-full py-6 rounded-full bg-white text-black font-black uppercase tracking-widest">
                  <Save className="mr-2 w-4 h-4" /> {isSubmitting ? "Saving..." : "Save Brand"}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BrandManager;
