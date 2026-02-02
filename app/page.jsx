import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, Music2, CalendarHeart, Camera, Gift } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

/**
 * Valentine Proposal App (single-file)
 * - Sweet onboarding (names + vibe)
 * - Interactive story: reasons, memories, mini timeline, gallery placeholders
 * - Final proposal: Yes / Not yet (playful)
 *
 * Drop into a shadcn+Tailwind React app (Next.js or Vite) as a page/component.
 */

const DEFAULTS = {
  boyfriendName: "Jayanth",
  girlfriendName: "Poojitha",
  vibe: "Soft, emotional, long-distance love",
  title: "Hey Babe…",
  subtitle: "I made this because distance can't stop feelings",
  heroNote:
    "Babe, even though miles sit between us, you are part of my everyday life. Every message, every call, every small update from you makes my days better. I may not be next to you right now, but my heart has been with you the whole time. Today I just wanted to tell you something honestly, simply, and from my heart.",
  reasons: [
    "You make distance feel smaller just by being you.",
    "You support me even when you're far away.",
    "Talking to you is the best part of my day.",
    "No matter the distance, I choose you every single time.",
  ],
  timeline: [
    { label: "When we started talking", detail: "It felt easy and real from the start." },
    { label: "Late-night calls & texts", detail: "Distance disappeared every time we talked." },
    { label: "Missing each other", detail: "Hard moments that only made us stronger." },
    { label: "Today", detail: "Still choosing you, no matter the miles." },
  ],
  gallery: [
    { caption: "Your smile", hint: "Add her photo" },
    { caption: "Screenshots I treasure", hint: "Chats / calls" },
    { caption: "Us, someday", hint: "Future memory" },
    { caption: "Why I smile daily", hint: "Because of you" },
  ],
};

function classNames(...xs) {
  return xs.filter(Boolean).join(" ");
}

function useTypewriter(text, speed = 18) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return out;
}

function ConfettiCanvas({ onDone }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = [
      "#ff4d6d",
      "#ff758f",
      "#ffd6e0",
      "#f72585",
      "#b5179e",
      "#7209b7",
      "#4cc9f0",
    ];

    const N = 200;
    const parts = Array.from({ length: N }).map(() => {
      const x = Math.random() * canvas.width;
      const y = -20 - Math.random() * canvas.height * 0.4;
      const r = 3 + Math.random() * 4;
      const vx = (Math.random() - 0.5) * 2.2;
      const vy = 2.5 + Math.random() * 3.2;
      const rot = Math.random() * Math.PI;
      const vr = (Math.random() - 0.5) * 0.12;
      return {
        x,
        y,
        r,
        vx,
        vy,
        rot,
        vr,
        c: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.22 ? "heart" : "rect",
      };
    });

    const start = performance.now();
    const DURATION = 3800;

    const drawHeart = (x, y, s) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 0.2);
      ctx.bezierCurveTo(-0.6, -0.3, -1.1, 0.4, 0, 1.2);
      ctx.bezierCurveTo(1.1, 0.4, 0.6, -0.3, 0, 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (t) => {
      const elapsed = t - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        // wrap
        if (p.x < -30) p.x = canvas.width + 30;
        if (p.x > canvas.width + 30) p.x = -30;

        ctx.fillStyle = p.c;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.shape === "heart") {
          ctx.globalAlpha = 0.95;
          ctx.translate(0, -2);
          drawHeart(0, 0, p.r * 2.1);
        } else {
          ctx.globalAlpha = 0.9;
          ctx.fillRect(-p.r, -p.r, p.r * 2.2, p.r * 1.6);
        }
        ctx.restore();

        // reset when out of view
        if (p.y > canvas.height + 40) {
          p.y = -30 - Math.random() * 120;
          p.x = Math.random() * canvas.width;
        }
      });

      if (elapsed < DURATION) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onDone?.();
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [onDone]);

  return (
    <canvas
      ref={ref}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
}

function Pill({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-3 py-1 text-sm shadow-sm">
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </span>
  );
}

function FloatingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        id: i,
        left: 6 + Math.random() * 88,
        delay: Math.random() * 1.6,
        duration: 4.8 + Math.random() * 3.2,
        size: 12 + Math.random() * 14,
        opacity: 0.25 + Math.random() * 0.25,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          className="absolute bottom-[-40px]"
          style={{ left: `${h.left}%`, opacity: h.opacity }}
          initial={{ y: 0 }}
          animate={{ y: -820 }}
          transition={{
            delay: h.delay,
            duration: h.duration,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
          }}
        >
          <Heart className="" style={{ width: h.size, height: h.size }} />
        </motion.div>
      ))}
    </div>
  );
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

export default function ValentineProposalApp() {
  const [step, setStep] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const [settings, setSettings] = useState({
    boyfriendName: DEFAULTS.boyfriendName,
    girlfriendName: DEFAULTS.girlfriendName,
    vibe: DEFAULTS.vibe,
  });
  const [content, setContent] = useState({
    title: DEFAULTS.title,
    subtitle: DEFAULTS.subtitle,
    heroNote: DEFAULTS.heroNote,
    reasons: DEFAULTS.reasons,
    timeline: DEFAULTS.timeline,
    gallery: DEFAULTS.gallery,
  });

  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [noBounces, setNoBounces] = useState(0);

  const typed = useTypewriter(content.heroNote, 16);

  const vibeTheme = useMemo(() => {
    const v = settings.vibe.toLowerCase();
    if (v.includes("fun") || v.includes("play")) return "from-pink-200 via-rose-100 to-yellow-100";
    if (v.includes("bold") || v.includes("dram")) return "from-fuchsia-200 via-pink-100 to-purple-100";
    return "from-rose-200 via-pink-100 to-red-100";
  }, [settings.vibe]);

  const maxStep = 4;
  const progress = Math.round((clamp(step, 0, maxStep) / maxStep) * 100);

  const next = () => setStep((s) => clamp(s + 1, 0, maxStep));
  const back = () => setStep((s) => clamp(s - 1, 0, maxStep));

  const bounceNo = () => {
    const x = (Math.random() - 0.5) * 220;
    const y = (Math.random() - 0.5) * 120;
    setNoPos({ x, y });
    setNoBounces((b) => b + 1);
  };

  const onYes = () => {
    setConfetti(true);
    setStep(maxStep);
  };

  return (
    <div className={classNames("min-h-screen", "bg-gradient-to-b", vibeTheme)}>
      <div className="relative mx-auto max-w-4xl px-4 py-10">
        <FloatingHearts />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-2xl bg-white/70 p-2 shadow-sm">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm opacity-80">Valentine’s</div>
                <div className="text-lg font-semibold">Proposal App</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge className="bg-white/70 text-black hover:bg-white/70">Progress: {progress}%</Badge>
              <Badge className="bg-white/70 text-black hover:bg-white/70">For: {settings.girlfriendName}</Badge>
            </div>
          </div>

          <div className="mb-8 h-2 w-full overflow-hidden rounded-full bg-white/50">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
            />
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="setup"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <Card className="rounded-2xl bg-white/75 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-2xl">Let’s personalize this</CardTitle>
                    <div className="text-sm opacity-80">
                      Fill these in (or leave them as-is). You can also edit the message.
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Your name</div>
                        <Input
                          value={settings.boyfriendName}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, boyfriendName: e.target.value }))
                          }
                          placeholder="Your name"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Her name</div>
                        <Input
                          value={settings.girlfriendName}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, girlfriendName: e.target.value }))
                          }
                          placeholder="Her name"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Vibe</div>
                        <Input
                          value={settings.vibe}
                          onChange={(e) => setSettings((s) => ({ ...s, vibe: e.target.value }))}
                          placeholder="Soft & romantic"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Title</div>
                        <Input
                          value={content.title}
                          onChange={(e) => setContent((c) => ({ ...c, title: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Subtitle</div>
                        <Input
                          value={content.subtitle}
                          onChange={(e) =>
                            setContent((c) => ({ ...c, subtitle: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm font-medium">Opening message</div>
                      <Textarea
                        value={content.heroNote}
                        onChange={(e) =>
                          setContent((c) => ({ ...c, heroNote: e.target.value }))
                        }
                        rows={5}
                      />
                      <div className="text-xs opacity-70">Tip: keep it short and real.</div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Pill icon={Sparkles} label="Cute animation" />
                      <Pill icon={Music2} label="Playlist section" />
                      <Pill icon={Camera} label="Photo placeholders" />
                      <Pill icon={CalendarHeart} label="Mini timeline" />
                      <Pill icon={Gift} label="Final question" />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <Button variant="ghost" onClick={() => {
                        setSettings({
                          boyfriendName: DEFAULTS.boyfriendName,
                          girlfriendName: DEFAULTS.girlfriendName,
                          vibe: DEFAULTS.vibe,
                        });
                        setContent({
                          title: DEFAULTS.title,
                          subtitle: DEFAULTS.subtitle,
                          heroNote: DEFAULTS.heroNote,
                          reasons: DEFAULTS.reasons,
                          timeline: DEFAULTS.timeline,
                          gallery: DEFAULTS.gallery,
                        });
                      }}>
                        Reset
                      </Button>
                      <Button onClick={next}>Continue</Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-6 rounded-2xl bg-white/45 p-4 text-sm leading-relaxed shadow-sm">
                  <div className="font-semibold">Quick questions (answer when you want, I can customize)</div>
                  <ul className="mt-2 list-disc pl-5 opacity-90">
                    <li>Any nickname you both use?</li>
                    <li>One favorite memory you want included?</li>
                    <li>Do you want it funny, emotional, or both?</li>
                    <li>Are you proposing in person after she clicks “Yes”?</li>
                  </ul>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="hero"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <Card className="rounded-2xl bg-white/75 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-3xl">{content.title}</CardTitle>
                    <div className="text-sm opacity-80">{content.subtitle}</div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="rounded-2xl bg-white/70 p-5 shadow-sm">
                      <div className="text-sm opacity-70">From {settings.boyfriendName} to {settings.girlfriendName}</div>
                      <div className="mt-3 text-lg leading-relaxed">
                        <span className="whitespace-pre-wrap">{typed}</span>
                        <span className="opacity-40">▍</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <Pill icon={Heart} label="You’re my favorite" />
                        <Pill icon={Sparkles} label="Always choosing you" />
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" onClick={back}>Back</Button>
                        <Button onClick={next}>Next</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="reasons"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <Card className="rounded-2xl bg-white/75 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-2xl">A few reasons I love you</CardTitle>
                    <div className="text-sm opacity-80">Tap a card to edit it.</div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      {content.reasons.map((r, idx) => (
                        <EditableCard
                          key={idx}
                          title={`Reason #${idx + 1}`}
                          value={r}
                          onChange={(v) =>
                            setContent((c) => {
                              const next = [...c.reasons];
                              next[idx] = v;
                              return { ...c, reasons: next };
                            })
                          }
                        />
                      ))}
                    </div>

                    <div className="rounded-2xl bg-white/60 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Music2 className="h-4 w-4" />
                        A song that feels like us
                      </div>
                      <div className="mt-2 text-sm opacity-80">
                        If you want, paste a Spotify track link later and embed it.
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Input placeholder="(Optional) Spotify track URL" />
                        <Button variant="secondary" disabled>
                          Embed
                        </Button>
                      </div>
                      <div className="mt-2 text-xs opacity-60">
                        (I left embedding disabled by default to keep this file simple.)
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Button variant="ghost" onClick={back}>Back</Button>
                      <Button onClick={next}>Next</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="memories"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="rounded-2xl bg-white/75 shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">A mini timeline</CardTitle>
                      <div className="text-sm opacity-80">Little moments that built something real.</div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {content.timeline.map((t, idx) => (
                        <div key={idx} className="rounded-2xl bg-white/70 p-4">
                          <div className="text-sm font-semibold">{t.label}</div>
                          <div className="mt-1 text-sm opacity-80">{t.detail}</div>
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-2">
                        <Button variant="ghost" onClick={back}>Back</Button>
                        <Button onClick={next}>Next</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-2xl bg-white/75 shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">Photo corner</CardTitle>
                      <div className="text-sm opacity-80">
                        Swap these with real photos later.
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        {content.gallery.map((g, idx) => (
                          <div
                            key={idx}
                            className="group relative aspect-square overflow-hidden rounded-2xl border bg-white/60"
                            title="Replace with an <img> or Next/Image"
                          >
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="text-center">
                                <Camera className="mx-auto h-6 w-6 opacity-60" />
                                <div className="mt-2 text-xs opacity-70">{g.hint}</div>
                              </div>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-white/70 p-2 text-xs">
                              {g.caption}
                            </div>
                            <div className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 bg-black/5" />
                          </div>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-white/60 p-4 text-sm">
                        <div className="font-medium">Want the photos to be real?</div>
                        <div className="mt-1 opacity-80">
                          I can help you wire a simple gallery: upload to a folder, store URLs in an array, and render.
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="proposal"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <Card className="rounded-2xl bg-white/80 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-3xl">Okay… here it is</CardTitle>
                    <div className="text-sm opacity-80">
                      Take a breath and read this slowly.
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="rounded-2xl bg-white/70 p-5 shadow-sm">
                      <div className="text-lg leading-relaxed">
                        Babe, even though we’re miles apart, my feelings for you have never felt closer. I may not be able to hold your hand right now, but I hold you in my heart every single day. So here’s my question, from me to you...

Will you be my Valentine? 💗
                      </div>
                      <div className="mt-2 text-sm opacity-80">
                        (If you’re smiling right now, that means this reached you exactly the way I hoped.)
                      </div>
                    </div>

                    <div className="relative flex flex-col items-center gap-4">
                      <div className="flex items-center gap-3">
                        <Button
                          onClick={onYes}
                          className="rounded-full px-7"
                        >
                          Yes!
                        </Button>

                        <motion.div
                          animate={{ x: noPos.x, y: noPos.y }}
                          transition={{ type: "spring", stiffness: 220, damping: 16 }}
                        >
                          <Button
                            variant="secondary"
                            className="rounded-full"
                            onMouseEnter={bounceNo}
                            onFocus={bounceNo}
                            onClick={bounceNo}
                          >
                            Not yet
                          </Button>
                        </motion.div>
                      </div>
                      <div className="text-xs opacity-70">
                        {noBounces === 0
                          ? "Go on… try pressing “Not yet” 😄"
                          : noBounces < 4
                          ? "Babe, that button isn’t going to cooperate 😌"
                          : noBounces < 8
                          ? "Alright… I think we both know the answer 💕"
                          : "Distance or not… it’s always you ❤️"}
                      </div>

                      <div className="flex w-full items-center justify-between pt-2">
                        <Button variant="ghost" onClick={back}>Back</Button>
                        <Button variant="outline" onClick={() => setStep(0)}>Edit message</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-6 rounded-2xl bg-white/50 p-4 text-sm shadow-sm">
                  <div className="font-semibold">Pro tip for the real-life moment</div>
                  <div className="mt-1 opacity-85">
                    After she clicks “Yes”, send her a short voice note saying: “Babe, thank you for choosing me. I promise I’ll keep choosing you too, no matter the distance.”
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {confetti && <ConfettiCanvas onDone={() => setConfetti(false)} />}
    </div>
  );
}

function EditableCard({ title, value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
      <Card
        className="rounded-2xl bg-white/70 shadow-sm cursor-pointer"
        onClick={() => setEditing(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setEditing(true);
        }}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm leading-relaxed opacity-90">{value}</div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {editing && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditing(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>Edit</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setDraft(value);
                        setEditing(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        onChange(draft);
                        setEditing(false);
                      }}
                    >
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}