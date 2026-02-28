import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitMessage } from "@/hooks/useQueries";
import { AlertCircle, CheckCircle, Send } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export default function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const { mutateAsync: submitMessage, isPending, isError } = useSubmitMessage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitMessage(form);
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    } catch {
      // error state handled by isError
    }
  };

  return (
    <section id="contact" className="py-24 px-6 border-t border-border/40">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs tracking-[0.4em] uppercase text-gold font-medium mb-4">
              Let's Talk
            </p>
            <h2 className="font-display text-5xl md:text-6xl font-semibold text-foreground leading-tight mb-6">
              Get In Touch
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8 max-w-md">
              Whether you're interested in booking a session, licensing an
              image, or just want to talk about photography — I'd love to hear
              from you.
            </p>

            <div className="space-y-4">
              {[
                { label: "Response Time", value: "Within 24 hours" },
                { label: "Availability", value: "Worldwide travel considered" },
                {
                  label: "Specialties",
                  value: "Landscapes · Portraits · Street",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  className="flex items-center gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                >
                  <div className="w-px h-8 bg-gold/40" />
                  <div>
                    <p className="text-xs tracking-widest uppercase text-muted-foreground/60 font-medium">
                      {item.label}
                    </p>
                    <p className="text-sm text-foreground/80">{item.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            {submitted ? (
              <motion.div
                className="flex flex-col items-center justify-center h-full py-16 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <CheckCircle className="w-12 h-12 text-gold mb-4" />
                <h3 className="font-display text-2xl font-semibold text-foreground mb-2">
                  Message Sent
                </h3>
                <p className="text-muted-foreground text-sm">
                  Thank you for reaching out. I'll get back to you within 24
                  hours.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 text-muted-foreground hover:text-gold"
                >
                  Send another message
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    Your Name
                  </Label>
                  <Input
                    id="name"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Jane Smith"
                    className="bg-card border-border/60 focus:border-gold/60 rounded-none h-11 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="jane@example.com"
                    autoComplete="email"
                    className="bg-card border-border/60 focus:border-gold/60 rounded-none h-11 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="message"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="message"
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Tell me about your project or inquiry..."
                    rows={5}
                    className="bg-card border-border/60 focus:border-gold/60 rounded-none text-sm resize-none"
                  />
                </div>

                {isError && (
                  <div className="flex items-center gap-2 text-destructive text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Failed to send. Please try again.</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full bg-gold text-background hover:bg-gold/90 rounded-none h-11 font-medium tracking-widest uppercase text-xs gap-2 transition-all duration-300 hover:scale-[1.01] disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <span className="w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
