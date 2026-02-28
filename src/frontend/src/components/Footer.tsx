import { useGetAbout } from "@/hooks/useQueries";

export default function Footer() {
  const { data: about } = useGetAbout();
  const photographerName = about?.photographerName || "Aleema Bashir";
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="py-10 px-6 border-t border-border/40">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/photographer-logo-transparent.dim_200x200.png"
            alt="Logo"
            className="w-6 h-6 object-contain opacity-60"
          />
          <span className="font-display text-sm text-muted-foreground/70">
            {photographerName}
          </span>
        </div>

        <p className="text-xs text-muted-foreground/50 text-center">
          © {year} {photographerName}. All rights reserved.
        </p>

        <p className="text-xs text-muted-foreground/40">
          Built with ♥ using{" "}
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gold transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
