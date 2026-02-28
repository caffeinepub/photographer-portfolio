import { useGetAbout } from "@/hooks/useQueries";
import { motion } from "motion/react";

const DEFAULT_BIO =
  "I am a passionate photographer capturing the beauty in everyday moments. With over 10 years of experience, I specialize in landscapes, portraits, and street photography. Every frame tells a story — it's my mission to find that story in the quiet spaces between heartbeats.";

const STATS = [
  { value: "10+", label: "Years of Experience" },
  { value: "3K+", label: "Photos Taken" },
  { value: "40+", label: "Exhibitions" },
  { value: "12", label: "Awards Won" },
];

export default function AboutSection() {
  const { data: about, isLoading } = useGetAbout();

  const photographerName = about?.photographerName || "Aleema Bashir";
  const bio = about?.bio || DEFAULT_BIO;

  return (
    <section id="about" className="py-24 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Portrait */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {/* Decorative frame offset */}
            <div className="absolute -top-4 -left-4 w-full h-full border border-gold/20 z-0" />
            <div className="relative z-10 overflow-hidden">
              <img
                src="/assets/generated/sample-portrait.dim_800x1000.jpg"
                alt={photographerName}
                className="w-full object-cover max-h-[600px]"
              />
              {/* Overlay gradient at bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/80 to-transparent" />
            </div>

            {/* Floating stat card */}
            <motion.div
              className="absolute -bottom-6 -right-6 bg-card/90 backdrop-blur-md border border-border/60 p-5 z-20"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <p className="font-display text-3xl font-bold text-gold leading-none">
                10+
              </p>
              <p className="text-xs text-muted-foreground tracking-widest uppercase mt-1">
                Years Crafting
              </p>
            </motion.div>
          </motion.div>

          {/* Right: Text content */}
          <motion.div
            className="lg:pl-8"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{
              duration: 0.9,
              delay: 0.2,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
          >
            <p className="text-xs tracking-[0.4em] uppercase text-gold font-medium mb-4">
              About
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-foreground leading-tight mb-6">
              {isLoading ? (
                <span className="inline-block w-64 h-10 shimmer" />
              ) : (
                photographerName
              )}
            </h2>

            {isLoading ? (
              <div className="space-y-3 mb-8">
                {[100, 85, 90, 70].map((w) => (
                  <div
                    key={w}
                    className="h-4 shimmer"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-base text-muted-foreground leading-relaxed mb-8">
                {bio}
              </p>
            )}

            {/* Divider */}
            <div className="w-16 h-px bg-gold/40 mb-8" />

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-6">
              {STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                >
                  <p className="font-display text-3xl font-bold text-gold leading-none">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground tracking-wider uppercase mt-1">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
