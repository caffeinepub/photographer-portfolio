import { Badge } from "@/components/ui/badge";
import { useListCategories, useListPhotos } from "@/hooks/useQueries";
import { Star, X, ZoomIn } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Photo } from "../backend.d";

// Sample photos displayed when backend returns empty
const SAMPLE_PHOTOS: (Photo & { isSample: true; _sampleSrc: string })[] = [
  {
    id: "sample-1",
    title: "Mountain Dawn",
    description:
      "First light breaking over the snow-capped peaks, a moment of absolute silence before the world awakens.",
    category: "Landscapes",
    featured: true,
    uploadedAt: BigInt(0),
    blob: null as unknown as Photo["blob"],
    isSample: true,
    _sampleSrc: "/assets/generated/sample-landscape.dim_1200x800.jpg",
  },
  {
    id: "sample-2",
    title: "Golden Light",
    description:
      "A contemplative portrait bathed in the warm, fleeting glow of the golden hour.",
    category: "Portraits",
    featured: false,
    uploadedAt: BigInt(0),
    blob: null as unknown as Photo["blob"],
    isSample: true,
    _sampleSrc: "/assets/generated/sample-portrait.dim_800x1000.jpg",
  },
  {
    id: "sample-3",
    title: "Rainy Night",
    description:
      "The city transforms under the rain — reflections of neon on wet cobblestones tell a different story.",
    category: "Street",
    featured: true,
    uploadedAt: BigInt(0),
    blob: null as unknown as Photo["blob"],
    isSample: true,
    _sampleSrc: "/assets/generated/sample-street.dim_1200x800.jpg",
  },
  {
    id: "sample-4",
    title: "Ocean Sunset",
    description:
      "The sun dissolves into the ocean, painting the sky in colors that last only seconds but stay forever.",
    category: "Nature",
    featured: false,
    uploadedAt: BigInt(0),
    blob: null as unknown as Photo["blob"],
    isSample: true,
    _sampleSrc: "/assets/generated/sample-nature.dim_1200x800.jpg",
  },
];

type DisplayPhoto = Photo & { _sampleSrc?: string };

function getPhotoSrc(photo: DisplayPhoto): string {
  if ("_sampleSrc" in photo && photo._sampleSrc) return photo._sampleSrc;
  try {
    return photo.blob.getDirectURL();
  } catch {
    return "";
  }
}

function PhotoCard({
  photo,
  index,
  onClick,
}: {
  photo: DisplayPhoto;
  index: number;
  onClick: () => void;
}) {
  const src = getPhotoSrc(photo);

  return (
    <motion.div
      className="relative overflow-hidden cursor-pointer group photo-card-hover bg-card"
      style={{
        gridRowEnd: `span ${index % 3 === 1 ? 2 : 1}`,
      }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.1, ease: "easeOut" }}
      onClick={onClick}
    >
      <div className="relative overflow-hidden aspect-[4/3] group-[&[style*='span 2']]:aspect-[3/4]">
        <img
          src={src}
          alt={photo.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />

        {/* Hover content */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
          <p className="font-display text-base font-semibold text-foreground leading-tight">
            {photo.title}
          </p>
          <Badge
            variant="outline"
            className="mt-1 text-xs border-gold/40 text-gold bg-transparent"
          >
            {photo.category}
          </Badge>
        </div>

        {/* Zoom icon */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-8 h-8 rounded-full bg-background/60 backdrop-blur-sm flex items-center justify-center">
            <ZoomIn className="w-4 h-4 text-foreground" />
          </div>
        </div>

        {/* Featured badge */}
        {photo.featured && (
          <div className="absolute top-3 left-3">
            <div className="w-7 h-7 rounded-full bg-gold/20 backdrop-blur-sm border border-gold/40 flex items-center justify-center">
              <Star className="w-3.5 h-3.5 text-gold fill-gold" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PhotoSkeleton({ index }: { index: number }) {
  return (
    <div
      className="shimmer rounded-none overflow-hidden"
      style={{
        gridRowEnd: `span ${index % 3 === 1 ? 2 : 1}`,
        aspectRatio: index % 3 === 1 ? "3/4" : "4/3",
      }}
    />
  );
}

function Lightbox({
  photo,
  onClose,
}: {
  photo: DisplayPhoto;
  onClose: () => void;
}) {
  const src = getPhotoSrc(photo);

  return (
    <motion.div
      className="fixed inset-0 z-[100] lightbox-backdrop flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      <motion.div
        className="relative max-w-5xl w-full max-h-[90vh] flex flex-col md:flex-row gap-0 overflow-hidden"
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 10 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="flex-1 min-w-0">
          <img
            src={src}
            alt={photo.title}
            className="w-full h-full object-contain md:object-cover max-h-[70vh] md:max-h-[90vh]"
          />
        </div>

        {/* Info panel */}
        <div className="md:w-72 bg-card/95 backdrop-blur-md p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/40">
          <div>
            <Badge
              variant="outline"
              className="text-xs border-gold/40 text-gold bg-transparent mb-3 tracking-widest uppercase"
            >
              {photo.category}
            </Badge>
            <h2 className="font-display text-2xl font-semibold text-foreground leading-tight mb-3">
              {photo.title}
            </h2>
            {photo.description && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {photo.description}
              </p>
            )}
            {photo.featured && (
              <div className="flex items-center gap-1.5 mt-4">
                <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                <span className="text-xs text-gold tracking-widest uppercase font-medium">
                  Featured Work
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/70 backdrop-blur-sm flex items-center justify-center text-foreground/80 hover:text-foreground hover:bg-background/90 transition-all"
          aria-label="Close lightbox"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function GallerySection() {
  const { data: photos, isLoading: photosLoading } = useListPhotos();
  const { data: categories } = useListCategories();
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [lightboxPhoto, setLightboxPhoto] = useState<DisplayPhoto | null>(null);

  const displayPhotos: DisplayPhoto[] = useMemo(() => {
    if (!photosLoading && (!photos || photos.length === 0)) {
      return SAMPLE_PHOTOS;
    }
    return photos || [];
  }, [photos, photosLoading]);

  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    for (const p of displayPhotos) cats.add(p.category);
    return Array.from(cats);
  }, [displayPhotos]);

  const filterOptions = useMemo(
    () => [
      "All",
      "Featured",
      ...(categories?.length ? categories : allCategories),
    ],
    [categories, allCategories],
  );

  const uniqueFilters = useMemo(() => {
    const seen = new Set<string>();
    return filterOptions.filter((f) => {
      if (seen.has(f)) return false;
      seen.add(f);
      return true;
    });
  }, [filterOptions]);

  const filteredPhotos = useMemo(() => {
    if (activeFilter === "All") return displayPhotos;
    if (activeFilter === "Featured")
      return displayPhotos.filter((p) => p.featured);
    return displayPhotos.filter((p) => p.category === activeFilter);
  }, [displayPhotos, activeFilter]);

  return (
    <section id="gallery" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          className="mb-14"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-medium mb-3">
            Portfolio
          </p>
          <h2 className="font-display text-5xl md:text-6xl font-semibold text-foreground leading-tight">
            The Collection
          </h2>
        </motion.div>

        {/* Filter bar */}
        <motion.div
          className="flex flex-wrap gap-2 mb-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {uniqueFilters.map((filter) => (
            <button
              type="button"
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 text-xs tracking-widest uppercase font-medium transition-all duration-200 border ${
                activeFilter === filter
                  ? "bg-gold text-background border-gold"
                  : "bg-transparent text-muted-foreground border-border/60 hover:border-gold/40 hover:text-foreground"
              }`}
            >
              {filter}
            </button>
          ))}
        </motion.div>

        {/* Grid */}
        {photosLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-[240px]">
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton items have no identity
              <PhotoSkeleton key={i} index={i} />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-[240px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {filteredPhotos.length === 0 ? (
                <motion.div
                  className="col-span-full py-20 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="font-display text-3xl text-muted-foreground/50 font-light">
                    No photos in this category yet.
                  </p>
                </motion.div>
              ) : (
                filteredPhotos.map((photo, i) => (
                  <PhotoCard
                    key={photo.id}
                    photo={photo}
                    index={i}
                    onClick={() => setLightboxPhoto(photo)}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <Lightbox
            photo={lightboxPhoto}
            onClose={() => setLightboxPhoto(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
