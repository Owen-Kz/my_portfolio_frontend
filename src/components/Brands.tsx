import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Instagram, Globe, ArrowUpRight, Plus } from "lucide-react";
import { fetchPublic } from "@/lib/apiBase";

interface Brand {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  instagramUrl: string;
  websiteUrl: string;
}

// Stored links may miss the scheme, e.g. "instagram.com/name".
// Without it the browser treats the link as a page on this site.
const normalizeUrl = (url: string) => {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^(https?:)?\/\//i.test(trimmed) || /^(mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const Brands = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchPublic<Brand>("/brands");
        setBrands(data.items || []);
      } catch (err) {
        console.error("Failed to load brands:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (!isLoading && brands.length === 0) return null;

  return (
    <section className="py-32 bg-[#050505]/90 text-white overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="mb-20 space-y-4">
          <span className="text-xs font-black tracking-[0.5em] text-white/30 uppercase">Collaborations</span>
          <h2 className="text-6xl md:text-9xl font-black tracking-tighter leading-none italic uppercase">
            Brands I've <br /> <span className="text-white/10">Worked With</span>
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {brands.map((brand, index) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
                onClick={() => setExpandedId((prev) => (prev === brand.id ? null : brand.id))}
                className="group relative rounded-[2.5rem] bg-white/5 border border-white/10 p-8 hover:border-white/25 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center">
                    {brand.logoUrl ? (
                      <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-contain p-2" />
                    ) : (
                      <span className="text-2xl font-black uppercase">{brand.name.charAt(0)}</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {brand.instagramUrl && (
                      <a
                        href={normalizeUrl(brand.instagramUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${brand.name} on Instagram`}
                        onClick={(e) => e.stopPropagation()}
                        className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                      >
                        <Instagram className="w-4 h-4" />
                      </a>
                    )}
                    {brand.websiteUrl && (
                      <a
                        href={normalizeUrl(brand.websiteUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${brand.name} website`}
                        onClick={(e) => e.stopPropagation()}
                        className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-3">{brand.name}</h3>
                  {(brand.description || brand.websiteUrl || brand.instagramUrl) && (
                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 shrink-0 rounded-full border flex items-center justify-center transition-all ${
                        expandedId === brand.id
                          ? "rotate-45 bg-white text-black border-white"
                          : "bg-white/5 text-white/40 border-white/10 group-hover:text-white group-hover:border-white/30"
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  )}
                </div>

                {expandedId === brand.id && brand.description && (
                  <div
                    className="prose prose-sm prose-invert max-w-none text-sm text-white/50 leading-relaxed [&_a]:text-white"
                    dangerouslySetInnerHTML={{ __html: brand.description }}
                  />
                )}

                {expandedId === brand.id && (brand.websiteUrl || brand.instagramUrl) && (
                  <a
                    href={normalizeUrl(brand.websiteUrl || brand.instagramUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-6 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-white/30 hover:text-white transition-colors"
                  >
                    Visit brand <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Brands;
