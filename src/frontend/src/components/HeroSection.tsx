import { Button } from "@/components/ui/button";
import { useGetAbout } from "@/hooks/useQueries";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";

function NameWords({ name }: { name: string }) {
  const words = name.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span key={word} className={idx % 2 === 1 ? "text-gold italic" : ""}>
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

export default function HeroSection() {
  const { data: about } = useGetAbout();
  const photographerName = about?.photographerName || "Aleema Bashir";

  const scrollToGallery = () => {
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="/assets/generated/hero-bg.dim_1920x900.jpg"
          alt="Hero background"
          className="w-full h-full object-cover object-center"
        />
        {/* Multi-layer overlay for cinematic depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/30" />
      </div>

      {/* Decorative grid lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.06]">
        <div className="absolute top-1/4 left-0 right-0 h-px bg-foreground" />
        <div className="absolute top-3/4 left-0 right-0 h-px bg-foreground" />
        <div className="absolute top-0 bottom-0 left-1/4 w-px bg-foreground" />
        <div className="absolute top-0 bottom-0 right-1/4 w-px bg-foreground" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Eyebrow */}
        <motion.p
          className="text-xs tracking-[0.4em] uppercase text-gold font-medium mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Fine Art Photography
        </motion.p>

        {/* Name */}
        <motion.h1
          className="font-display text-6xl md:text-8xl lg:text-9xl font-semibold leading-[0.9] tracking-tight text-foreground mb-6"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            delay: 0.4,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <NameWords name={photographerName} />
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="text-lg md:text-xl text-muted-foreground font-light tracking-wide max-w-xl mx-auto mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          Capturing moments,{" "}
          <span className="text-foreground/80 italic font-display">
            crafting stories
          </span>
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <Button
            onClick={scrollToGallery}
            className="bg-gold text-background hover:bg-gold/90 font-medium tracking-widest uppercase text-xs px-8 py-6 rounded-none border-none transition-all duration-300 hover:scale-[1.02]"
          >
            View Gallery
          </Button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToGallery}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-gold transition-colors"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
        aria-label="Scroll down"
      >
        <span className="text-xs tracking-[0.3em] uppercase font-medium">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.button>
    </section>
  );
}
