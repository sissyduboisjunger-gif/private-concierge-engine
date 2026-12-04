import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const STEPS = [
  "Initializing Qualification Engine",
  "Calibrating Commercial Thresholds",
  "Private Workspace Ready",
];

const DOOR_BG = {
  aurelia_clinic: "#06100C",
  vanguard_law: "#060E1A",
  sterling_wealth: "#040806",
  mercer_realty: "#0F0C0A",
};

function IndustryEmblem({ presetId, color }) {
  if (presetId === "vanguard_law") {
    return (
      <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
        <motion.path
          d="M32 10V54 M16 18H48 M16 18L9 34H23L16 18Z M48 18L41 34H55L48 18Z M22 54H42"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  if (presetId === "sterling_wealth") {
    return (
      <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
        <motion.path
          d="M18 14H46L56 26L32 52L8 26L18 14Z M8 26H56 M22 14L32 52L42 14 M18 14L22 26L32 14L42 26L46 14"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  if (presetId === "mercer_realty") {
    return (
      <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
        <motion.path
          d="M10 52V26L32 10L54 26V52H10Z M24 52V35C24 30.58 27.58 27 32 27C36.42 27 40 30.58 40 35V52 M18 28H46"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  // Default: AURELIA (Clinical Cross + Botanical Star)
  return (
    <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
      <motion.path
        d="M27 12H37V27H52V37H37V52H27V37H12V27H27V12Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export default function IntroSequence({
  presetId = "aurelia_clinic",
  brandName = "AURELIA",
  accentHex = "#0F5E44",
  onComplete,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const doorColor = DOOR_BG[presetId] || "#060807";

  useEffect(() => {
    const t1 = setTimeout(() => setStepIndex(1), 800);
    const t2 = setTimeout(() => setStepIndex(2), 1600);
    const t3 = setTimeout(() => onComplete(), 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 1, transition: { duration: 0.85 } }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden select-none pointer-events-auto"
    >
      {/* Left Door */}
      <motion.div
        initial={{ x: "0%" }}
        exit={{ x: "-100%" }}
        transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 border-r border-white/10"
        style={{ backgroundColor: doorColor }}
      />

      {/* Right Door */}
      <motion.div
        initial={{ x: "0%" }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 border-l border-white/10"
        style={{ backgroundColor: doorColor }}
      />

      {/* Center Content */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.08 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-xl w-full"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 0.3, scale: 1.15 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute w-[420px] h-[420px] rounded-full blur-[110px] pointer-events-none"
          style={{ backgroundColor: accentHex }}
        />

        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex items-center justify-center"
        >
          <IndustryEmblem presetId={presetId} color={accentHex} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, letterSpacing: "0.45em" }}
          animate={{ opacity: 1, letterSpacing: "0.26em" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="text-[11px] uppercase font-semibold mb-3"
          style={{ color: accentHex }}
        >
          Private Concierge Engine
        </motion.div>

        <div className="overflow-hidden">
          <motion.h1
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-luxury text-5xl sm:text-6xl font-semibold tracking-wider text-white"
          >
            {brandName}
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.65 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="text-[11px] uppercase tracking-[0.22em] mt-3 text-zinc-300"
        >
          From First Inquiry to Qualified Consultation
        </motion.p>

        <div className="mt-9 w-64 mx-auto">
          <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
              style={{ backgroundColor: accentHex }}
            />
          </div>
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.8, y: 0 }}
            className="text-[10px] uppercase tracking-[0.18em] text-zinc-400 mt-3"
          >
            {STEPS[stepIndex]}
          </motion.div>
        </div>

        <button
          onClick={onComplete}
          className="mt-10 text-[10px] uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-colors cursor-pointer"
        >
          Skip Intro
        </button>
      </motion.div>
    </motion.div>
  );
}