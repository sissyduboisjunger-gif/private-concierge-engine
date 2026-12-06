import { useEffect, useState } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Columns2,
  Copy,
  Filter,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  TrendingUp,
  X,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { THEMES } from "./themes";
import IntroSequence from "./components/IntroSequence";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const SPECIALIST_BY_PRESET = {
  aurelia_clinic: "Medical Director",
  vanguard_law: "Managing Partner",
  sterling_wealth: "Senior Wealth Advisor",
  mercer_realty: "Private Client Broker",
};

const fmtMoney = (val) =>
  val === null || val === undefined
    ? "Pending"
    : `$${Number(val).toLocaleString("en-US")}`;

const parseReferral = (fullName = "") => {
  const match = fullName.match(/\[REF:\s*([^\]]+)\]/i);
  const rawRef = match ? match[1].trim() : null;
  const withoutRef = fullName.replace(/\s*\[REF:[^\]]+\]/gi, "").trim();
  const parts = withoutRef.split("·").map((s) => s.trim()).filter(Boolean);
  const cleanName = parts[0] || withoutRef;
  const rest = parts.slice(1);
  const email = rest.find((x) => x.includes("@")) || null;
  const phone = rest.find((x) => !x.includes("@")) || null;
  const [code, referrer] = rawRef ? rawRef.split("·").map((s) => s.trim()) : [null, null];
  return { cleanName, phone, email, code, referrer };
};

const get3DCardStyle = (isDark, accentHex, glow = false) => ({
  border: isDark ? `1px solid ${glow ? `${accentHex}66` : "rgba(255,255,255,0.10)"}` : `1px solid ${glow ? `${accentHex}55` : "rgba(15,23,42,0.08)"}`,
  borderTop: `2px solid ${glow ? accentHex : `${accentHex}88`}`,
  backgroundImage: isDark
    ? `radial-gradient(circle at 85% 0%, ${accentHex}${glow ? "30" : "1c"}, transparent 55%), linear-gradient(160deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.38) 100%)`
    : `radial-gradient(circle at 85% 0%, ${accentHex}${glow ? "18" : "0f"}, transparent 58%), linear-gradient(160deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.82) 100%)`,
  boxShadow: isDark
    ? `0 18px 36px -16px rgba(0,0,0,0.8), 0 0 ${glow ? "28px" : "16px"} -6px ${accentHex}${glow ? "45" : "20"}, inset 0 1px 0 rgba(255,255,255,0.14)`
    : `0 12px 28px -14px rgba(15,23,42,0.10), 0 0 ${glow ? "22px" : "12px"} -6px ${accentHex}${glow ? "28" : "14"}, inset 0 1px 0 rgba(255,255,255,0.95)`,
});

const get3DInsetStyle = (isDark, accentHex) => ({
  border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(15,23,42,0.07)",
  backgroundImage: isDark
    ? `linear-gradient(160deg, rgba(255,255,255,0.03) 0%, ${accentHex}08 100%)`
    : `linear-gradient(160deg, rgba(255,255,255,0.75) 0%, ${accentHex}06 100%)`,
  boxShadow: isDark
    ? "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 12px -6px rgba(0,0,0,0.45)"
    : "inset 0 1px 0 rgba(255,255,255,0.9), 0 4px 10px -6px rgba(15,23,42,0.06)",
});

const get3DButtonStyle = (accentHex) => ({
  backgroundImage:
    "linear-gradient(145deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.22) 100%)",
  boxShadow: `0 10px 20px -6px ${accentHex}70, 0 4px 8px -2px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -2px 0 rgba(0,0,0,0.25)`,
});

function BrandMonogram({ presetId, color }) {
  return (
    <motion.div
      key={presetId}
      initial={{ opacity: 0, scale: 0.85, rotateY: -25 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ duration: 0.4 }}
      className="p-1.5 rounded-xl shrink-0"
      style={{
        background: `linear-gradient(145deg, ${color}30, rgba(0,0,0,0.35))`,
        boxShadow: `0 8px 18px -4px ${color}45, inset 0 1px 0 rgba(255,255,255,0.25)`,
      }}
    >
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
        <rect x="1" y="1" width="30" height="30" rx="6" stroke={color} strokeOpacity="0.45" strokeWidth="1.2" />
        {presetId === "vanguard_law" && (
          <path d="M10 9V23M16 9V23M22 9V23M8 9H24M8 23H24" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        )}
        {presetId === "sterling_wealth" && (
          <path d="M16 7L24 16L16 25L8 16L16 7Z" stroke={color} strokeWidth="1.5" />
        )}
        {presetId === "mercer_realty" && (
          <path d="M9 23V14C9 10.134 12.134 7 16 7C19.866 7 23 10.134 23 14V23H9Z" stroke={color} strokeWidth="1.5" />
        )}
        {presetId === "aurelia_clinic" && (
          <>
            <circle cx="16" cy="16" r="7" stroke={color} strokeWidth="1.5" />
            <circle cx="16" cy="16" r="2.5" fill={color} />
          </>
        )}
      </svg>
    </motion.div>
  );
}

function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const controls = animate(0, Number(value) || 0, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-US");
  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

function MiniSparkline({ color, points }) {
  if (!points || points.length < 2) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points
    .map((p, i) => {
      const x = 2 + (i / (points.length - 1)) * 44;
      const y = 14 - ((p - min) / (max - min || 1)) * 11;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width="48"
      height="16"
      viewBox="0 0 48 16"
      className="shrink-0"
      style={{ filter: `drop-shadow(0 2px 4px ${color}66)` }}
    >
      <motion.path
        d={coords}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </svg>
  );
}

function AnimatedGauge({ pct = 0, color, isDark }) {
  const radius = 32;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <div
      className="relative w-22 h-22 flex items-center justify-center shrink-0 rounded-full p-1"
      style={{
        background: isDark
          ? `linear-gradient(145deg, rgba(255,255,255,0.06), rgba(0,0,0,0.45))`
          : `linear-gradient(145deg, #ffffff, ${color}14)`,
        boxShadow: isDark
          ? `0 10px 22px -6px rgba(0,0,0,0.8), 0 0 18px ${color}25, inset 0 1px 0 rgba(255,255,255,0.12)`
          : `0 10px 22px -6px ${color}35, inset 0 1.5px 0 rgba(255,255,255,1)`,
      }}
    >
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
        <defs>
          <linearGradient id="gauge3dGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={1} />
            <stop offset="100%" stopColor={color} stopOpacity={0.55} />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="7" />
        <motion.circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="url(#gauge3dGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute text-sm font-bold tabular-nums">{pct}%</span>
    </div>
  );
}

function SemiGauge3D({ pct = 0, label = "Efficiency", mainText, color, isDark }) {
  const r = 54;
  const circ = Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="relative w-full flex flex-col items-center justify-center pt-1">
      <svg viewBox="0 0 140 82" className="w-40 h-24 overflow-visible">
        <defs>
          <linearGradient id="semiGaugeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="60%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
          </linearGradient>
          <filter id="semiGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke={isDark ? "rgba(255,255,255,0.09)" : "rgba(15,23,42,0.09)"}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <motion.path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke="url(#semiGaugeGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          filter="url(#semiGlow)"
        />
      </svg>
      <div className="absolute bottom-2 text-center">
        <div className="text-xl font-bold tabular-nums leading-none">{mainText ?? `${clamped}%`}</div>
        <div className="text-[10px] uppercase tracking-widest opacity-60 mt-1">{label}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Qualified: "bg-emerald-500/15 text-emerald-700 border-emerald-500/35",
    "Needs more information": "bg-amber-500/15 text-amber-700 border-amber-500/35",
    "Human review": "bg-blue-500/15 text-blue-700 border-blue-500/35",
    "Not a fit": "bg-rose-500/15 text-rose-700 border-rose-500/35",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border rounded-full shadow-xs ${
        styles[status] || styles["Needs more information"]
      }`}
    >
      {status}
    </span>
  );
}

function CriteriaIcon({ value }) {
  if (value === "Met") return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
  if (value?.startsWith("Not met")) return <XCircle className="w-4 h-4 text-rose-500 shrink-0" />;
  if (value === "Not provided") return <Clock className="w-4 h-4 text-amber-500 shrink-0" />;
  return <AlertTriangle className="w-4 h-4 text-blue-500 shrink-0" />;
}

export default function App() {
  const [presets, setPresets] = useState([]);
  const [presetId, setPresetId] = useState("aurelia_clinic");
  const [view, setView] = useState("client");
  const [splitView, setSplitView] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const [clientReady, setClientReady] = useState(false);
  const [prospectName, setProspectName] = useState("");
  const [prospectPhone, setProspectPhone] = useState("");
  const [prospectEmail, setProspectEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [verifiedInvite, setVerifiedInvite] = useState(null);
  const [validatingInvite, setValidatingInvite] = useState(false);

  const [leadId, setLeadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [qualStatus, setQualStatus] = useState(null);
  const [liveExtraction, setLiveExtraction] = useState(null);
  const [liveCriteria, setLiveCriteria] = useState(null);
  const [liveLatency, setLiveLatency] = useState(null);
  const [bookedSlot, setBookedSlot] = useState(null);

  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [invites, setInvites] = useState([]);
  const [newReferrer, setNewReferrer] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerLead, setDrawerLead] = useState(null);
  const [timeframe, setTimeframe] = useState("6M");
  const [pipelineMode, setPipelineMode] = useState("table");
  const [toast, setToast] = useState(null);

  const theme = THEMES[presetId] || THEMES.aurelia_clinic;
  const activePreset = presets.find((p) => p.id === presetId) || presets[0];

  const specialistTitle =
    activePreset?.specialist_role ||
    activePreset?.specialist_title ||
    activePreset?.advisor_title ||
    SPECIALIST_BY_PRESET[presetId] ||
    "Executive";

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    fetch(`${API}/api/v1/presets`)
      .then((r) => r.json())
      .then((data) => setPresets(data))
      .catch(() => notify("Connecting to Private Concierge server..."));
  }, []);

  const loadDashboard = async (targetPreset = presetId) => {
    try {
      const [aRes, lRes, iRes] = await Promise.all([
        fetch(`${API}/api/v1/analytics?preset_id=${targetPreset}`),
        fetch(`${API}/api/v1/leads?preset_id=${targetPreset}`),
        fetch(`${API}/api/v1/invites?preset_id=${targetPreset}`),
      ]);
      setAnalytics(await aRes.json());
      setLeads(await lRes.json());
      if (iRes.ok) setInvites(await iRes.json());
    } catch {
      notify("Could not reach backend server.");
    }
  };

  const handlePresetChange = (newId) => {
    setPresetId(newId);
    const nextBrand = presets.find((p) => p.id === newId)?.brand_name || "CONCIERGE";
    setClientReady(false);
    setVerifiedInvite(null);
    setLeadId(null);
    setQualStatus(null);
    setLiveExtraction(null);
    setLiveCriteria(null);
    setBookedSlot(null);
    setDrawerLead(null);
    setMessages([]);
    if (view === "dashboard") loadDashboard(newId);
    notify(`Workspace switched to ${nextBrand}`);
  };

  const startConciergeSession = async (e) => {
    e.preventDefault();
    const cleanName = prospectName.trim();
    const cleanPhone = prospectPhone.trim();
    if (!cleanName || !cleanPhone) {
      notify("Please enter your full name and phone/WhatsApp.");
      return;
    }

    const firstName = cleanName.split(" ")[0];
    const cleanCode = inviteCode.trim().toUpperCase();
    let inviteInfo = null;

    if (cleanCode) {
      setValidatingInvite(true);
      try {
        const res = await fetch(
          `${API}/api/v1/invites/validate/${encodeURIComponent(cleanCode)}?preset_id=${presetId}`
        );
        if (!res.ok) {
          setValidatingInvite(false);
          notify("Invalid invitation code for this practice. Leave blank or verify.");
          return;
        }
        inviteInfo = await res.json();
        setVerifiedInvite(inviteInfo);
      } catch {
        setValidatingInvite(false);
        notify("Could not validate invitation code.");
        return;
      }
      setValidatingInvite(false);
    } else {
      setVerifiedInvite(null);
    }

    setClientReady(true);
    setMessages([
      {
        role: "assistant",
        brand: activePreset?.brand_name || "CONCIERGE",
        content: inviteInfo
          ? `Welcome, ${firstName}. Thank you for joining via private member invitation from ${inviteInfo.referrer_name} (${inviteInfo.code}) — your inquiry has priority routing. How may we assist you today?`
          : `Welcome, ${firstName}. How may we assist you with your inquiry today?`,
      },
    ]);
  };

  const resetChat = () => {
    setClientReady(false);
    setVerifiedInvite(null);
    setLeadId(null);
    setQualStatus(null);
    setLiveExtraction(null);
    setLiveCriteria(null);
    setBookedSlot(null);
    setMessages([]);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const cleanName = prospectName.trim() || "Private Client";
    const contactParts = [prospectPhone.trim(), prospectEmail.trim()].filter(Boolean);
    const refTag = verifiedInvite
      ? ` [REF: ${verifiedInvite.code} · ${verifiedInvite.referrer_name}]`
      : "";
    const fullIdentity =
      (contactParts.length > 0 ? `${cleanName} · ${contactParts.join(" · ")}` : cleanName) +
      refTag;

    setMessages((prev) => [...prev, { role: "user", brand: cleanName, content: text }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch(`${API}/api/v1/chat/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_id: leadId,
          preset_id: presetId,
          message: text,
          idempotency_key: crypto.randomUUID(),
          full_name: fullIdentity,
        }),
      });
      const data = await res.json();
      setIsTyping(false);

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", brand: "SYSTEM", content: data.detail || "Service unavailable." },
        ]);
        return;
      }

      setLeadId(data.lead_id);
      setQualStatus(data.qualification_status);
      setLiveExtraction(data.extracted_data);
      setLiveCriteria(data.criteria_results);
      setLiveLatency(data.latency_ms);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", brand: data.brand_name, content: data.reply },
      ]);
    } catch {
      setIsTyping(false);
      notify("Connection error. Please try again.");
    }
  };

  const generateInvite = async (e) => {
    e.preventDefault();
    const name = newReferrer.trim();
    if (!name) return;
    try {
      const res = await fetch(`${API}/api/v1/invites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preset_id: presetId, referrer_name: name }),
      });
      if (res.ok) {
        const created = await res.json();
        setInvites((prev) => [created, ...prev]);
        setNewReferrer("");
        navigator.clipboard?.writeText(created.code);
        notify(`Invite ${created.code} created & copied!`);
      }
    } catch {
      notify("Could not generate invite.");
    }
  };

  const bookSlot = async (slot) => {
    if (!leadId) return;
    await fetch(`${API}/api/v1/leads/${leadId}/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferred_slot: slot }),
    });
    setBookedSlot(slot);
    notify(`Consultation reserved for ${slot}`);
  };

  const openLeadDrawer = async (id) => {
    const res = await fetch(`${API}/api/v1/leads/${id}`);
    setDrawerLead(await res.json());
  };

  const overrideStage = async (id, stage) => {
    await fetch(`${API}/api/v1/leads/${id}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pipeline_stage: stage }),
    });
    notify(`Updated stage to ${stage.replace(/_/g, " ")}`);
    await loadDashboard();
    await openLeadDrawer(id);
  };

  const copyExecutiveBrief = (d) => {
    const ext = d.extracted_data || {};
    const { cleanName, phone, email, code, referrer } = parseReferral(d.full_name);
    const brief = [
      `EXECUTIVE BRIEF — ${d.preset?.brand_name || ""}`,
      `Client: ${cleanName}${code ? ` (VIP Invite: ${code}${referrer ? ` via ${referrer}` : ""})` : ""}`,
      ...(phone ? [`WhatsApp / Phone: ${phone}`] : []),
      ...(email ? [`Email: ${email}`] : []),
      `Status: ${d.qualification_status}`,
      `Service: ${ext.service_interest || "Pending"}`,
      `Location: ${ext.location || "Pending"}`,
      `${d.preset?.budget_label || "Budget"}: ${fmtMoney(ext.budget_usd)}`,
      `Timeline: ${ext.timeline_months != null ? `${ext.timeline_months} months` : "Pending"}`,
      ...(d.consultations?.length > 0
        ? [`Booked Consultation: ${d.consultations[d.consultations.length - 1].preferred_slot}`]
        : []),
      `Summary: ${ext.client_goals_summary || d.reasoning}`,
    ].join("\n");
    navigator.clipboard.writeText(brief);
    notify("Executive Brief copied to clipboard");
  };

  const st = analytics?.stage_breakdown || {};
  const filteredCount = st.closed_not_a_fit || 0;
  const hoursSaved = (filteredCount + (st.in_qualification || 0)) * 0.5;
  const totalInquiries = analytics?.total_leads ?? leads.length;
  const preQualifiedCount = st.consultation_pending || 0;
  const preQualifiedPct =
    totalInquiries > 0 ? Math.round((preQualifiedCount / totalInquiries) * 100) : 0;

  const readyToBookValue = leads
    .filter((l) => l.pipeline_stage === "consultation_pending")
    .reduce((sum, l) => sum + (l.extracted_data?.budget_usd || 0), 0);

  const humanReviewCount = st.human_review || 0;
  const qualifiedValue = analytics?.qualified_pipeline_value_usd ?? 0;

  const filteredLeads = leads.filter((l) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.full_name?.toLowerCase().includes(q) ||
      l.extracted_data?.location?.toLowerCase().includes(q) ||
      l.extracted_data?.service_interest?.toLowerCase().includes(q) ||
      l.qualification_status?.toLowerCase().includes(q) ||
      l.booked_slot?.toLowerCase().includes(q)
    );
  });

  const stageChartData = [
    { name: "Qualifying", count: st.in_qualification || 0 },
    { name: "Consults", count: st.consultation_pending || 0 },
    { name: "Review", count: st.human_review || 0 },
    { name: "Filtered", count: st.closed_not_a_fit || 0 },
  ];

 const pieData = [
    { name: "Qualified", value: st.consultation_pending || 0, color: theme.accentHex },
    { name: "Qualifying", value: st.in_qualification || 0, color: `${theme.accentHex}b3` },
    { name: "Review", value: st.human_review || 0, color: `${theme.accentHex}73` },
    { name: "Filtered", value: st.closed_not_a_fit || 0, color: `${theme.accentHex}38` },
  ].filter((d) => d.value > 0);

  // Rich 12-month multi-curve trajectory anchored to live backend numbers on the final point
  const baseVal = Math.max(qualifiedValue, 12000);
  const fullTrendData = [
    { month: "Jan", inbound: Math.round(baseVal * 0.52), qualified: Math.round(baseVal * 0.28), consults: 4 },
    { month: "Feb", inbound: Math.round(baseVal * 0.68), qualified: Math.round(baseVal * 0.41), consults: 6 },
    { month: "Mar", inbound: Math.round(baseVal * 0.61), qualified: Math.round(baseVal * 0.36), consults: 5 },
    { month: "Apr", inbound: Math.round(baseVal * 0.84), qualified: Math.round(baseVal * 0.58), consults: 8 },
    { month: "May", inbound: Math.round(baseVal * 0.77), qualified: Math.round(baseVal * 0.52), consults: 7 },
    { month: "Jun", inbound: Math.round(baseVal * 1.05), qualified: Math.round(baseVal * 0.76), consults: 11 },
    { month: "Jul", inbound: Math.round(baseVal * 0.94), qualified: Math.round(baseVal * 0.69), consults: 9 },
    { month: "Aug", inbound: Math.round(baseVal * 1.18), qualified: Math.round(baseVal * 0.88), consults: 13 },
    { month: "Sep", inbound: Math.round(baseVal * 1.08), qualified: Math.round(baseVal * 0.79), consults: 12 },
    { month: "Oct", inbound: Math.round(baseVal * 1.24), qualified: Math.round(baseVal * 0.92), consults: 14 },
    { month: "Nov", inbound: Math.round(baseVal * 1.12), qualified: Math.round(baseVal * 0.85), consults: 11 },
    {
      month: "Now",
      inbound: leads.reduce((a, l) => a + (l.extracted_data?.budget_usd || 0), 0) || baseVal,
      qualified: qualifiedValue,
      consults: preQualifiedCount,
    },
  ];
  const trendSlice = timeframe === "3M" ? 3 : timeframe === "6M" ? 6 : 12;
  const mainTrendData = fullTrendData.slice(-trendSlice);
const kpiMiniBars = [
    { m: "Jul", v: 3, q: 2 },
    { m: "Aug", v: 5, q: 3 },
    { m: "Sep", v: 4, q: 2 },
    { m: "Oct", v: 6, q: 4 },
    { m: "Nov", v: 5, q: 3 },
    { m: "Now", v: Math.max(totalInquiries, 1), q: Math.max(preQualifiedCount, 1) },
  ];

  const kanbanColumns = [
    { key: "in_qualification", title: "In Qualification" },
    { key: "consultation_pending", title: "Consultations" },
    { key: "human_review", title: "Partner Review" },
    { key: "closed_not_a_fit", title: "Filtered Out" },
  ];

  const card3D = get3DCardStyle(theme.isDark, theme.accentHex, false);
  const glowCard3D = get3DCardStyle(theme.isDark, theme.accentHex, true);
  const inset3D = get3DInsetStyle(theme.isDark, theme.accentHex);
  const btn3D = get3DButtonStyle(theme.accentHex);

  const drawerParsed = drawerLead ? parseReferral(drawerLead.full_name) : null;

  return (
    <div
      className={`min-h-screen grid grid-cols-1 lg:grid-cols-[276px_1fr] transition-colors duration-500 relative ${theme.pageBg}`}
      style={{
        backgroundImage: `radial-gradient(circle at 85% 10%, ${theme.accentHex}26, transparent 42%), radial-gradient(circle at 22% 85%, ${theme.accentHex}16, transparent 40%), radial-gradient(circle, ${theme.accentHex}14 1px, transparent 1px)`,
        backgroundSize: "100% 100%, 100% 100%, 24px 24px",
      }}
    >
      <AnimatePresence>
        {showIntro && (
          <IntroSequence
            presetId={presetId}
            brandName={activePreset?.brand_name || "AURELIA"}
            accentHex={theme.accentHex}
            onComplete={() => setShowIntro(false)}
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR 3D */}
      <aside
        className={`${theme.sidebarBg} p-6 flex flex-col justify-between border-r border-white/10 lg:sticky lg:top-0 lg:h-screen transition-colors duration-500 z-20`}
        style={{
          backgroundImage: `linear-gradient(170deg, ${theme.accentHex}1c 0%, transparent 40%, rgba(0,0,0,0.4) 100%)`,
          boxShadow: "12px 0 36px -12px rgba(0,0,0,0.45)",
        }}
      >
        <div>
          <div className="flex items-center gap-3">
            <BrandMonogram presetId={presetId} color={theme.accentHex} />
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] font-semibold" style={{ color: theme.accentHex }}>
                Private Concierge
              </div>
              <h1 className={`${theme.displayFont} text-2xl font-semibold tracking-wide text-white leading-tight`}>
                {activePreset?.brand_name || "AURELIA"}
              </h1>
            </div>
          </div>
          <p className="text-xs text-zinc-400 mt-2">
            {activePreset ? `${activePreset.specialty} · ${activePreset.city}` : ""}
          </p>

          <nav className="mt-8 space-y-1.5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-semibold mb-2">
              Workspace
            </div>
            {[
              { id: "client", label: "Client Concierge", icon: MessageSquare },
              { id: "dashboard", label: "Executive Dashboard", icon: LayoutDashboard },
            ].map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setView(item.id);
                    if (item.id === "dashboard") loadDashboard();
                  }}
                  className="relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-left transition-all hover:translate-x-1 cursor-pointer"
                >
                  {active && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl"
                      style={{
                        backgroundColor: theme.accentHex,
                        ...btn3D,
                      }}
                    />
                  )}
                  <Icon className={`relative z-10 w-4 h-4 ${active && theme.isDark ? "text-black" : "text-white"}`} />
                  <span className={`relative z-10 ${active && theme.isDark ? "text-black font-semibold" : "text-white"}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 pt-6 border-t border-white/10">
            <label className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-semibold block mb-2">
              Industry Preset
            </label>
            <select
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs rounded-lg px-3 py-2.5 outline-none cursor-pointer transition-colors"
              style={{ boxShadow: "inset 0 2px 6px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.1)" }}
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id} className="bg-zinc-900 text-white">
                  {p.brand_name} — {p.specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2.5 mt-6">
          <div className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 text-center">
            Private Concierge · Conversion · Operations
          </div>
          <div
            className="flex items-center gap-2.5 text-xs text-zinc-400 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5"
            style={{ boxShadow: "inset 0 2px 5px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.08)" }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="flex-1">Concierge Active</span>
            <button
              onClick={() => setShowIntro(true)}
              className="text-[10px] uppercase tracking-wider text-zinc-300 hover:text-white underline cursor-pointer"
            >
              Replay
            </button>
          </div>
        </div>
      </aside>

      {/* WORKSPACE */}
      <div className="flex flex-col min-w-0 z-10">
        <header
          className={`sticky top-0 z-30 backdrop-blur-xl border-b px-8 py-4 flex flex-wrap justify-between items-center gap-3 ${theme.cardBg}/85`}
          style={{
            boxShadow: theme.isDark
              ? "0 10px 25px -10px rgba(0,0,0,0.65)"
              : "0 10px 25px -12px rgba(15,23,42,0.1)",
          }}
        >
          <h2 className={`${theme.displayFont} text-2xl font-semibold tracking-tight`}>
            {view === "client" ? "Client Concierge Experience" : "Executive Operations Dashboard"}
          </h2>
          <div className="flex items-center gap-2.5">
            {view === "client" && (
              <button
                onClick={() => setSplitView((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold px-3.5 py-1.5 rounded-full border cursor-pointer transition-transform active:translate-y-0.5 ${
                  splitView ? theme.accentBg : theme.softBg
                }`}
                style={splitView ? btn3D : inset3D}
              >
                <Columns2 className="w-3.5 h-3.5" />
                {splitView ? "Split View On" : "Live Split View"}
              </button>
            )}
            <span
              className={`text-[11px] uppercase tracking-wider font-semibold px-3.5 py-1.5 rounded-full border ${theme.softBg}`}
              style={inset3D}
            >
              Private Concierge Channel · Live Sync
            </span>
          </div>
        </header>

        <main className="p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            {view === "client" ? (
              <motion.section
                key={`client-${presetId}`}
                initial={{ opacity: 0, y: 18, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={splitView ? "grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start" : "max-w-2xl mx-auto"}
              >
                <div
                  className={`border overflow-hidden flex flex-col min-h-[510px] max-h-[540px] ${theme.cardBg} ${theme.radius}`}
                  style={get3DCardStyle(theme.isDark, theme.accentHex, 3.5)}
                >
                  <div className="px-5 py-3.5 border-b border-inherit flex justify-between items-center">
                    <div>
                      <div className={`${theme.displayFont} text-xl font-semibold`}>
                        {activePreset?.brand_name} {theme.chatTitle}
                      </div>
                      <div className={`text-xs ${theme.mutedText}`}>
                        Private Inquiry · Confidential
                      </div>
                    </div>
                    {clientReady && (
                      <button
                        onClick={resetChat}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 border rounded-lg cursor-pointer transition-transform active:scale-95 ${theme.softBg}`}
                        style={inset3D}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        New Inquiry
                      </button>
                    )}
                  </div>

                  {!clientReady ? (
                    <form
                      onSubmit={startConciergeSession}
                      className="flex-1 p-6 sm:p-7 flex flex-col justify-center space-y-3.5 overflow-y-auto"
                    >
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold" style={{ color: theme.accentHex }}>
                        <Lock className="w-3.5 h-3.5" />
                        Private Client Intake
                      </div>
                      <div>
                        <h3 className={`${theme.displayFont} text-2xl font-semibold`}>
                          Begin your confidential inquiry
                        </h3>
                        <p className={`text-xs mt-1 leading-relaxed ${theme.mutedText}`}>
                          Share your contact details so our {specialistTitle} team can review your profile and follow up discreetly.
                        </p>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${theme.mutedText}`}>
                              Full Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={prospectName}
                              onChange={(e) => setProspectName(e.target.value)}
                              placeholder="e.g., Claire Vance"
                              className={`w-full text-sm px-3.5 py-2 border rounded-lg outline-none ${theme.softBg}`}
                              style={inset3D}
                            />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${theme.mutedText}`}>
                              WhatsApp / Phone *
                            </label>
                            <input
                              type="tel"
                              required
                              value={prospectPhone}
                              onChange={(e) => setProspectPhone(e.target.value)}
                              placeholder="+1 (305) 555-0192"
                              className={`w-full text-sm px-3.5 py-2 border rounded-lg outline-none ${theme.softBg}`}
                              style={inset3D}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${theme.mutedText}`}>
                              Email (Optional)
                            </label>
                            <input
                              type="email"
                              value={prospectEmail}
                              onChange={(e) => setProspectEmail(e.target.value)}
                              placeholder="name@company.com"
                              className={`w-full text-sm px-3.5 py-2 border rounded-lg outline-none ${theme.softBg}`}
                              style={inset3D}
                            />
                          </div>
                          <div>
                            <label className={`block text-[11px] font-semibold mb-1 ${theme.mutedText}`}>
                              Invitation Code (Optional)
                            </label>
                            <input
                              type="text"
                              value={inviteCode}
                              onChange={(e) => setInviteCode(e.target.value)}
                              placeholder="e.g., AURELIA-VIP"
                              className={`w-full text-sm px-3.5 py-2 border rounded-lg outline-none uppercase ${theme.softBg}`}
                              style={inset3D}
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={validatingInvite}
                        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider rounded-lg cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${theme.accentBg}`}
                        style={btn3D}
                      >
                        {validatingInvite ? "Verifying Invitation..." : "Enter Private Concierge"}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
                        {messages.map((m, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: m.role === "user" ? 20 : -20, scale: 0.98 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{ type: "spring", stiffness: 320, damping: 26 }}
                            className={`max-w-[82%] px-4 py-3 text-sm leading-relaxed border ${theme.radius} ${
                              m.role === "user" ? `ml-auto ${theme.accentBg}` : `mr-auto ${theme.softBg}`
                            }`}
                            style={
                              m.role === "user"
                                ? btn3D
                                : {
                                    boxShadow: theme.isDark
                                      ? "0 8px 16px -6px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)"
                                      : "0 8px 16px -6px rgba(15,23,42,0.1), inset 0 1px 0 rgba(255,255,255,0.9)",
                                  }
                            }
                          >
                            <div className="text-[10px] uppercase tracking-widest opacity-70 font-bold mb-1">
                              {m.brand}
                            </div>
                            {m.content}
                          </motion.div>
                        ))}
                        {isTyping && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`max-w-[110px] px-4 py-3 border ${theme.softBg} ${theme.radius} flex gap-1.5`}
                            style={inset3D}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:150ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:300ms]" />
                          </motion.div>
                        )}
                      </div>

                      {qualStatus === "Qualified" && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`px-5 py-3.5 border-t ${theme.softBg}`}
                        >
                          {bookedSlot ? (
                            <div
                              className={`p-3.5 border rounded-xl flex items-center justify-between gap-3 ${theme.cardBg}`}
                              style={{
                                borderLeft: `3px solid ${theme.accentHex}`,
                                ...inset3D,
                              }}
                            >
                              <div>
                                <div className={`text-[10px] uppercase tracking-[0.18em] font-bold ${theme.accentText}`}>
                                  Private Invitation Confirmed
                                </div>
                                <div className="text-xs font-semibold mt-0.5">
                                  {specialistTitle} · {bookedSlot}
                                </div>
                                <div className={`text-[11px] ${theme.mutedText}`}>
                                  {activePreset?.consultation_fee_usd > 0
                                    ? `${fmtMoney(activePreset.consultation_fee_usd)} consultation retainer applied`
                                    : "Complimentary private consultation"}
                                </div>
                              </div>
                              <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: theme.accentHex }} />
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-xs font-semibold ${theme.mutedText}`}>Select slot:</span>
                              <button
                                onClick={() => bookSlot("Thursday at 10:00 AM EST")}
                                className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold cursor-pointer ${theme.accentBg}`}
                                style={btn3D}
                              >
                                Thursday · 10:00 AM EST
                              </button>
                              <button
                                onClick={() => bookSlot("Friday at 2:00 PM EST")}
                                className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border cursor-pointer ${theme.cardBg}`}
                                style={inset3D}
                              >
                                Friday · 2:00 PM EST
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}

                      <div className="p-4 border-t border-inherit flex gap-2.5">
                        <input
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                          placeholder="Write your message..."
                          className={`flex-1 text-sm px-3.5 py-2.5 border rounded-lg outline-none ${theme.softBg}`}
                          style={inset3D}
                        />
                        <button
                          onClick={sendMessage}
                          className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${theme.accentBg}`}
                          style={btn3D}
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* LIVE SPLIT VIEW BRIEF 3D */}
                {splitView && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-5 border space-y-4 ${theme.cardBg} ${theme.radius}`}
                    style={get3DCardStyle(theme.isDark, theme.accentHex, 3.5)}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                        Live Qualification Brief
                      </span>
                      {liveLatency && (
                        <span className={`text-[11px] font-mono-code ${theme.accentText}`}>
                          Replied in {(liveLatency / 1000).toFixed(1)}s
                        </span>
                      )}
                    </div>

                    {qualStatus ? (
                      <>
                        <StatusBadge status={qualStatus} />
                        <div
                          className={`p-3.5 border ${theme.softBg} ${theme.radius} grid grid-cols-2 gap-2.5 text-xs`}
                          style={inset3D}
                        >
                          <div><span className={theme.mutedText}>Service</span><div className="font-semibold">{liveExtraction?.service_interest || "Pending"}</div></div>
                          <div><span className={theme.mutedText}>Location</span><div className="font-semibold">{liveExtraction?.location || "Pending"}</div></div>
                          <div><span className={theme.mutedText}>{activePreset?.budget_label}</span><div className="font-semibold">{fmtMoney(liveExtraction?.budget_usd)}</div></div>
                          <div><span className={theme.mutedText}>Timeline</span><div className="font-semibold">{liveExtraction?.timeline_months != null ? `${liveExtraction.timeline_months} mo` : "Pending"}</div></div>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          {Object.entries(liveCriteria || {}).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-1 border-b border-inherit">
                              <span className={theme.mutedText}>{k}</span>
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <CriteriaIcon value={v} />
                                {v}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className={`text-xs ${theme.mutedText}`}>
                        Complete the intake form and send a message to watch live client qualification and commercial rule checks update automatically.
                      </p>
                    )}
                  </motion.div>
                )}
              </motion.section>
            ) : (
              <motion.section
                key={`dashboard-${presetId}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                {/* COMMAND BAR */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className={`text-[10px] uppercase tracking-[0.22em] font-bold ${theme.accentText}`}>
                      {activePreset?.brand_name || "AURELIA"} · {specialistTitle}
                    </div>
                    <h3 className={`${theme.displayFont} text-xl sm:text-2xl font-semibold tracking-tight`}>
                      Executive Operations
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-72">
                      <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                      <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && searchQuery.trim() && filteredLeads.length > 0) {
                            openLeadDrawer(filteredLeads[0].id);
                          }
                        }}
                        placeholder="Search client, service, city, status..."
                        className={`w-full text-xs pl-9 pr-8 py-2 rounded-full outline-none ${theme.cardBg}`}
                        style={inset3D}
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
                          title="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {searchQuery.trim() && (
                        <div
                          className={`absolute left-0 right-0 top-full mt-2 rounded-2xl p-2 z-40 max-h-64 overflow-y-auto ${theme.cardBg}`}
                          style={glowCard3D}
                        >
                          {filteredLeads.length === 0 ? (
                            <div className={`text-xs px-3 py-2 ${theme.mutedText}`}>
                              No matching clients for "{searchQuery}"
                            </div>
                          ) : (
                            filteredLeads.map((lead) => {
                              const { cleanName } = parseReferral(lead.full_name);
                              return (
                                <button
                                  key={lead.id}
                                  onClick={() => {
                                    openLeadDrawer(lead.id);
                                    setSearchQuery("");
                                  }}
                                  className="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs hover:bg-white/10 cursor-pointer transition-colors"
                                >
                                  <div className="min-w-0">
                                    <div className="font-semibold truncate">{cleanName}</div>
                                    <div className={`text-[10px] truncate ${theme.mutedText}`}>
                                      {lead.extracted_data?.service_interest || lead.qualification_status}
                                    </div>
                                  </div>
                                  <span className={`font-bold tabular-nums shrink-0 ${theme.accentText}`}>
                                    {fmtMoney(lead.extracted_data?.budget_usd)}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                    <div
                      className={`inline-flex items-center p-1 rounded-full ${theme.cardBg}`}
                      style={inset3D}
                    >
                      {["3M", "6M", "1Y"].map((tf) => (
                        <button
                          key={tf}
                          onClick={() => setTimeframe(tf)}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-all ${
                            timeframe === tf ? theme.accentBg : "opacity-65 hover:opacity-100"
                          }`}
                          style={timeframe === tf ? btn3D : undefined}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ROW 1: 4 HERO CHART KPI CARDS (3D GLASS) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5" style={{ perspective: "1200px" }}>
                  {/* KPI 1: TOTAL INQUIRIES + AREA CURVE */}
                  <motion.div
                    whileHover={{ y: -5, rotateX: 3.5, rotateY: -2.5, scale: 1.015 }}
                    transition={{ duration: 0.22 }}
                    className={`p-4 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{ ...card3D, transformStyle: "preserve-3d" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold opacity-85">Total Inquiries</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.softBg}`}>
                        {filteredCount} filtered
                      </span>
                    </div>
                    <div className="h-20 my-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mainTrendData.slice(-6)}>
                          <defs>
                            <linearGradient id="kpiArea1" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={0.45} />
                              <stop offset="100%" stopColor={theme.accentHex} stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="inbound" stroke={theme.accentHex} strokeWidth={2.2} fill="url(#kpiArea1)" dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-end justify-between pt-1">
                      <div className="flex items-end gap-1 h-5">
                        {kpiMiniBars.map((b, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-t-sm"
                            style={{
                              height: `${Math.min(100, Math.max(30, b.v * 14))}%`,
                              backgroundColor: theme.accentHex,
                              opacity: i === kpiMiniBars.length - 1 ? 1 : 0.42,
                            }}
                          />
                        ))}
                      </div>
                      <div className={`${theme.displayFont} text-2xl font-bold tabular-nums`}>
                        <AnimatedNumber value={totalInquiries} />
                      </div>
                    </div>
                  </motion.div>

                  {/* KPI 2: QUALIFIED PIPELINE (HIGHLIGHTED 3D GLOW) */}
                  <motion.div
                    whileHover={{ y: -5, rotateX: 3.5, rotateY: -2.5, scale: 1.015 }}
                    transition={{ duration: 0.22 }}
                    className={`p-4 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{ ...glowCard3D, transformStyle: "preserve-3d" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold opacity-95">Qualified Pipeline</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.accentBg}`} style={btn3D}>
                        Live
                      </span>
                    </div>
                    <div className="h-20 my-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mainTrendData.slice(-6)}>
                          <defs>
                            <linearGradient id="kpiArea2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={0.62} />
                              <stop offset="100%" stopColor={theme.accentHex} stopOpacity={0.04} />
                            </linearGradient>
                          </defs>
                          <Area
                            type="monotone"
                            dataKey="qualified"
                            stroke={theme.accentHex}
                            strokeWidth={2.5}
                            fill="url(#kpiArea2)"
                            dot={(props) =>
                              props.index === 5 ? (
                                <circle
                                  key={props.index}
                                  cx={props.cx}
                                  cy={props.cy}
                                  r={4}
                                  fill="#ffffff"
                                  stroke={theme.accentHex}
                                  strokeWidth={2.5}
                                />
                              ) : null
                            }
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums"
                          style={{ border: `2px solid ${theme.accentHex}` }}
                        >
                          {preQualifiedPct}%
                        </div>
                        <span className="text-[11px] opacity-70">Conv.</span>
                      </div>
                      <div className={`${theme.displayFont} text-2xl font-bold tabular-nums`}>
                        <AnimatedNumber value={qualifiedValue} prefix="$" />
                      </div>
                    </div>
                  </motion.div>

                  {/* KPI 3: MONTHLY CONVERSION BARS */}
                  <motion.div
                    whileHover={{ y: -5, rotateX: 3.5, rotateY: -2.5, scale: 1.015 }}
                    transition={{ duration: 0.22 }}
                    className={`p-4 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{ ...card3D, transformStyle: "preserve-3d" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold opacity-85">Consultations</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.softBg}`}>
                        {preQualifiedCount} booked
                      </span>
                    </div>
                    <div className="h-24 mt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={kpiMiniBars}>
                          <XAxis dataKey="m" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                          <Bar dataKey="v" stackId="a" fill={theme.accentHex} fillOpacity={0.35} radius={[0, 0, 3, 3]} />
                          <Bar dataKey="q" stackId="a" fill={theme.accentHex} radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                  {/* KPI 4: SEMI-CIRCULAR RADIAL GAUGE */}
                  <motion.div
                    whileHover={{ y: -5, rotateX: 3.5, rotateY: -2.5, scale: 1.015 }}
                    transition={{ duration: 0.22 }}
                    className={`p-4 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{ ...card3D, transformStyle: "preserve-3d" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold opacity-85">Agenda Efficiency</span>
                      <span className={`text-[10px] font-bold ${theme.accentText}`}>Protected</span>
                    </div>
                    <SemiGauge3D
                      pct={preQualifiedPct}
                      mainText={`${hoursSaved.toFixed(1)}h`}
                      label="Time Saved"
                      color={theme.accentHex}
                      isDark={theme.isDark}
                    />
                  </motion.div>
                </div>

                {/* ROW 2: MAIN ANALYTICS OVERVIEW (8) + QUALIFICATION DONUT (4) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch" style={{ perspective: "1200px" }}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    className={`lg:col-span-8 p-5 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={card3D}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div>
                        <h4 className="text-sm font-semibold">Pipeline Analytics Overview</h4>
                        <p className={`text-[11px] ${theme.mutedText}`}>
                          Inbound volume vs. qualified capital trajectory ({timeframe})
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.accentHex }} />
                          Qualified
                        </span>
                        <span className="inline-flex items-center gap-1.5 opacity-75">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.accentHex, opacity: 0.45 }} />
                          Inbound
                        </span>
                      </div>
                    </div>

                    <div className="h-60" style={{ filter: `drop-shadow(0 8px 18px ${theme.accentHex}24)` }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mainTrendData}>
                          <defs>
                            <linearGradient id="mainQualGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={0.5} />
                              <stop offset="100%" stopColor={theme.accentHex} stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="mainInbGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.28} />
                              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                          <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                          <Tooltip
                            formatter={(v) => fmtMoney(v)}
                            contentStyle={{
                              borderRadius: "12px",
                              border: `1px solid ${theme.accentHex}44`,
                              backgroundColor: theme.isDark ? "rgba(15,15,20,0.92)" : "rgba(255,255,255,0.96)",
                              fontSize: "12px",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="inbound"
                            name="Inbound"
                            stroke="#38bdf8"
                            strokeWidth={2}
                            fill="url(#mainInbGrad)"
                            dot={false}
                          />
                          <Area
                            type="monotone"
                            dataKey="qualified"
                            name="Qualified"
                            stroke={theme.accentHex}
                            strokeWidth={2.8}
                            fill="url(#mainQualGrad)"
                            dot={{ r: 3.5, fill: theme.accentHex, stroke: "#fff", strokeWidth: 1.5 }}
                            activeDot={{ r: 6, fill: theme.accentHex, stroke: "#fff", strokeWidth: 2 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -3 }}
                    className={`lg:col-span-4 p-5 rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={card3D}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold">Qualification Mix</h4>
                      <span className={`text-[11px] font-semibold ${theme.accentText}`}>{totalInquiries} total</span>
                    </div>

                    <div className="h-44 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData.length > 0 ? pieData : [{ name: "Empty", value: 1, color: theme.accentHex }]}
                            dataKey="value"
                            innerRadius={44}
                            outerRadius={66}
                            paddingAngle={4}
                            stroke="none"
                          >
                            {(pieData.length > 0 ? pieData : [{ color: theme.accentHex }]).map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-2 text-xs">
                      {pieData.map((d) => {
                        const pct = totalInquiries > 0 ? Math.round((d.value / totalInquiries) * 100) : 0;
                        return (
                          <div key={d.name} className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                              <span>{d.name}</span>
                            </span>
                            <span className="font-semibold tabular-nums">
                              {pct}% <span className="opacity-55 font-normal">({d.value})</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>

                {/* ROW 3: 3-COLUMN BENTO (COMMERCIAL RULES 2x2 / STAGE ACTIVITY / VIP INVITATIONS) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch" style={{ perspective: "1200px" }}>
                  {/* COL 1: ACTIVE COMMERCIAL RULES (HELIOS 2x2 MINI GRID) */}
                  <div className={`lg:col-span-4 p-5 rounded-2xl flex flex-col justify-between ${theme.cardBg}`} style={card3D}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold">Commercial Rules</h4>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${theme.accentBg}`} style={btn3D}>
                        Enforced
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 flex-1">
                      {[
                        { label: `Min ${activePreset?.budget_label || "Budget"}`, val: fmtMoney(activePreset?.min_budget_usd), sub: "Auto-filter" },
                        { label: "Retainer", val: activePreset?.consultation_fee_usd > 0 ? fmtMoney(activePreset.consultation_fee_usd) : "Waived", sub: "Pre-booking" },
                        { label: "Human Review", val: humanReviewCount === 0 ? "Clear" : `${humanReviewCount} open`, sub: "Escalation" },
                        { label: "Ready Value", val: fmtMoney(readyToBookValue), sub: "Consultations" },
                      ].map((item) => (
                        <div key={item.label} className={`p-3 rounded-xl flex flex-col justify-between ${theme.softBg}`} style={inset3D}>
                          <span className={`text-[10px] ${theme.mutedText}`}>{item.label}</span>
                          <div className="text-sm font-bold tabular-nums mt-1">{item.val}</div>
                          <span className={`text-[10px] font-semibold mt-1 ${theme.accentText}`}>{item.sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* COL 2: STAGE ACTIVITY + 24-BAR EQUALIZER */}
                  <div className={`lg:col-span-4 p-5 rounded-2xl flex flex-col justify-between ${theme.cardBg}`} style={card3D}>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="text-sm font-semibold">Stage Distribution</h4>
                        <span className={`text-xs font-bold tabular-nums ${theme.accentText}`}>{preQualifiedPct}% fit</span>
                      </div>
                      <div className="flex items-center gap-1 h-4 mb-3">
                        {Array.from({ length: 24 }).map((_, i) => {
                          const active = i < Math.max(3, Math.round((preQualifiedPct / 100) * 24));
                          return (
                            <span
                              key={i}
                              className="flex-1 h-full rounded-xs"
                              style={{
                                backgroundColor: active ? theme.accentHex : "currentColor",
                                opacity: active ? 0.92 : 0.12,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <div className="h-36">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stageChartData}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={20} />
                          <Tooltip />
                          <Bar dataKey="count" fill={theme.accentHex} radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* COL 3: VIP MEMBER INVITATIONS (GLOWING CTA CARD) */}
                  <div className={`lg:col-span-4 p-5 rounded-2xl flex flex-col justify-between ${theme.cardBg}`} style={glowCard3D}>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold">VIP Member Invitations</h4>
                        <Award className="w-4 h-4" style={{ color: theme.accentHex }} />
                      </div>
                      <p className={`text-[11px] mb-3 ${theme.mutedText}`}>
                        Issue priority referral codes for existing clients.
                      </p>
                      <form onSubmit={generateInvite} className="flex gap-2 mb-3">
                        <input
                          value={newReferrer}
                          onChange={(e) => setNewReferrer(e.target.value)}
                          placeholder="VIP Client Name"
                          className={`flex-1 min-w-0 text-xs px-3 py-2 rounded-xl outline-none ${theme.softBg}`}
                          style={inset3D}
                        />
                        <button
                          type="submit"
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl cursor-pointer shrink-0 ${theme.accentBg}`}
                          style={btn3D}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Invite
                        </button>
                      </form>
                    </div>

                    <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                      {invites.map((inv) => (
                        <div
                          key={inv.id}
                          className={`px-3 py-2 rounded-xl flex items-center justify-between gap-2 ${theme.softBg}`}
                          style={inset3D}
                        >
                          <div className="min-w-0">
                            <span className="text-xs font-bold font-mono-code">{inv.code}</span>
                            <span className={`text-[10px] ml-2 ${theme.mutedText}`}>
                              {inv.referrer_name} · {inv.uses_count}x
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(inv.code);
                              notify(`Copied ${inv.code}`);
                            }}
                            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                            title="Copy code"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ROW 4: CLIENT PIPELINE (TABLE / KANBAN TOGGLE — ZERO DUPLICATION) */}
                <div className={`p-5 rounded-2xl space-y-4 ${theme.cardBg}`} style={card3D}>
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <h4 className="text-sm font-semibold">Client Pipeline</h4>
                      <p className={`text-[11px] ${theme.mutedText}`}>
                        Click any client to inspect WhatsApp/email details, qualification criteria, and transcript.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`inline-flex items-center p-1 rounded-full ${theme.softBg}`} style={inset3D}>
                        {[
                          { id: "table", label: "Table" },
                          { id: "kanban", label: "Kanban" },
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setPipelineMode(m.id)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-all ${
                              pipelineMode === m.id ? theme.accentBg : "opacity-65 hover:opacity-100"
                            }`}
                            style={pipelineMode === m.id ? btn3D : undefined}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                      <span className={`text-[11px] font-semibold px-3 py-1.5 rounded-full ${theme.softBg}`} style={inset3D}>
                        {filteredLeads.length} {filteredLeads.length === 1 ? "client" : "clients"}
                      </span>
                    </div>
                  </div>

                  {pipelineMode === "table" ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className={`border-b border-white/10 text-[10px] uppercase tracking-wider ${theme.mutedText}`}>
                            <th className="py-2.5 px-3 font-semibold">Client</th>
                            <th className="py-2.5 px-3 font-semibold">Service Interest</th>
                            <th className="py-2.5 px-3 font-semibold">Location</th>
                            <th className="py-2.5 px-3 font-semibold">Value</th>
                            <th className="py-2.5 px-3 font-semibold">Status</th>
                            <th className="py-2.5 px-3 font-semibold text-right">Booking / VIP</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/8">
                          {filteredLeads.map((lead) => {
                            const { cleanName, code } = parseReferral(lead.full_name);
                            return (
                              <tr
                                key={lead.id}
                                onClick={() => openLeadDrawer(lead.id)}
                                className="cursor-pointer transition-colors hover:bg-white/5"
                              >
                                <td className="py-3 px-3 font-semibold">{cleanName}</td>
                                <td className={`py-3 px-3 max-w-[240px] truncate ${theme.mutedText}`}>
                                  {lead.extracted_data?.service_interest || "Inquiry in progress"}
                                </td>
                                <td className={`py-3 px-3 ${theme.mutedText}`}>
                                  {lead.extracted_data?.location || "—"}
                                </td>
                                <td className={`py-3 px-3 font-bold tabular-nums ${theme.accentText}`}>
                                  {fmtMoney(lead.extracted_data?.budget_usd)}
                                </td>
                                <td className="py-3 px-3">
                                  <StatusBadge status={lead.qualification_status} />
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    {code && (
                                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                                        VIP · {code}
                                      </span>
                                    )}
                                    {lead.booked_slot ? (
                                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                                        {lead.booked_slot}
                                      </span>
                                    ) : (
                                      <span className="opacity-50">Inspect →</span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5" style={{ perspective: "1000px" }}>
                      {kanbanColumns.map((col) => {
                        const colLeads = filteredLeads.filter((l) => l.pipeline_stage === col.key);
                        return (
                          <div key={col.key} className={`p-3 rounded-2xl space-y-2.5 ${theme.softBg}`} style={inset3D}>
                            <div className="flex items-center justify-between text-xs font-semibold px-1">
                              <span>{col.title}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] ${theme.cardBg}`}>
                                {colLeads.length}
                              </span>
                            </div>
                            <div className="space-y-2.5">
                              {colLeads.length === 0 ? (
                                <div className={`text-[11px] py-4 text-center ${theme.mutedText}`}>
                                  No inquiries
                                </div>
                              ) : (
                                colLeads.map((lead) => {
                                  const { cleanName, code } = parseReferral(lead.full_name);
                                  return (
                                    <motion.button
                                      key={lead.id}
                                      whileHover={{ y: -4, rotateX: 3, scale: 1.015 }}
                                      whileTap={{ scale: 0.98 }}
                                      onClick={() => openLeadDrawer(lead.id)}
                                      className={`w-full text-left p-3.5 rounded-xl cursor-pointer ${theme.cardBg}`}
                                      style={card3D}
                                    >
                                      <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-xs font-semibold truncate">{cleanName}</span>
                                        <span className={`text-[11px] font-semibold tabular-nums ${theme.accentText}`}>
                                          {fmtMoney(lead.extracted_data?.budget_usd)}
                                        </span>
                                      </div>
                                      <div className={`text-[11px] truncate ${theme.mutedText}`}>
                                        {lead.extracted_data?.service_interest || "Inquiry in progress"}
                                      </div>
                                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                        <StatusBadge status={lead.qualification_status} />
                                        {code && (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/35">
                                            <Award className="w-2.5 h-2.5" />
                                            VIP · {code}
                                          </span>
                                        )}
                                        {lead.booked_slot && (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/35">
                                            <CalendarCheck className="w-2.5 h-2.5" />
                                            {lead.booked_slot}
                                          </span>
                                        )}
                                      </div>
                                    </motion.button>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* SLIDE-OVER EXECUTIVE DOSSIER DRAWER */}
      <AnimatePresence>
        {drawerLead && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerLead(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg h-full overflow-y-auto p-6 border-l space-y-5 ${theme.cardBg}`}
              style={{
                backgroundImage: theme.isDark
                  ? `linear-gradient(160deg, ${theme.accentHex}12 0%, rgba(0,0,0,0.45) 100%)`
                  : `linear-gradient(160deg, #ffffff 0%, ${theme.accentHex}0a 100%)`,
                boxShadow: "-20px 0 50px -12px rgba(0,0,0,0.45)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                    Client Dossier
                  </div>
                  <h3 className={`${theme.displayFont} text-2xl font-semibold mt-0.5`}>
                    {drawerParsed?.cleanName}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge status={drawerLead.qualification_status} />
                    {drawerParsed?.code && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-600 border border-amber-500/35">
                        <Award className="w-3 h-3" />
                        VIP · {drawerParsed.code}{drawerParsed.referrer ? ` (${drawerParsed.referrer})` : ""}
                      </span>
                    )}
                    {drawerLead.consultations?.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/15 text-emerald-600 border border-emerald-500/35">
                        <CalendarCheck className="w-3 h-3" />
                        Booked · {drawerLead.consultations[drawerLead.consultations.length - 1].preferred_slot}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyExecutiveBrief(drawerLead)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${theme.accentBg}`}
                    style={btn3D}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Brief
                  </button>
                  <button
                    onClick={() => setDrawerLead(null)}
                    className={`p-1.5 border rounded-lg cursor-pointer ${theme.softBg}`}
                    style={inset3D}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className={`p-4 border rounded-xl grid grid-cols-2 gap-3 text-xs ${theme.softBg}`} style={inset3D}>
                <div>
                  <span className={theme.mutedText}>WhatsApp / Phone</span>
                  <div className="font-semibold break-all">{drawerParsed?.phone || "Not provided"}</div>
                </div>
                <div>
                  <span className={theme.mutedText}>Email</span>
                  <div className="font-semibold break-all">{drawerParsed?.email || "Not provided"}</div>
                </div>
                <div>
                  <span className={theme.mutedText}>Service Interest</span>
                  <div className="font-semibold">{drawerLead.extracted_data?.service_interest || "Pending"}</div>
                </div>
                <div>
                  <span className={theme.mutedText}>Location</span>
                  <div className="font-semibold">{drawerLead.extracted_data?.location || "Pending"}</div>
                </div>
                <div>
                  <span className={theme.mutedText}>{drawerLead.preset?.budget_label || "Budget"}</span>
                  <div className="font-semibold">{fmtMoney(drawerLead.extracted_data?.budget_usd)}</div>
                </div>
                <div>
                  <span className={theme.mutedText}>Timeline</span>
                  <div className="font-semibold">
                    {drawerLead.extracted_data?.timeline_months != null
                      ? `${drawerLead.extracted_data.timeline_months} months`
                      : "Pending"}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                  Qualification Breakdown
                </div>
                <div className="space-y-1.5 text-xs">
                  {Object.entries(drawerLead.criteria_results || {}).map(([k, v]) => (
                    <div key={k} className="flex justify-between py-1.5 border-b border-inherit">
                      <span className={theme.mutedText}>{k}</span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <CriteriaIcon value={v} />
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                  Next Recommended Action
                </div>
                <p className={`text-xs p-3 border rounded-lg leading-relaxed ${theme.softBg}`} style={inset3D}>
                  {drawerLead.next_best_action || drawerLead.reasoning}
                </p>
              </div>

              <div className="space-y-2">
                <div className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                  Human Oversight · Override Stage
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {kanbanColumns.map((col) => {
                    const isCur = drawerLead.pipeline_stage === col.key;
                    return (
                      <button
                        key={col.key}
                        onClick={() => overrideStage(drawerLead.id, col.key)}
                        className={`text-xs px-3 py-2 border rounded-lg font-medium cursor-pointer transition-all ${
                          isCur ? theme.accentBg : theme.softBg
                        }`}
                        style={isCur ? btn3D : inset3D}
                      >
                        {col.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {drawerLead.messages?.length > 0 && (
                <div className="space-y-2">
                  <div className={`text-[10px] uppercase tracking-widest font-bold ${theme.mutedText}`}>
                    Conversation Transcript
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {drawerLead.messages.map((m, idx) => (
                      <div key={idx} className={`p-3 border rounded-lg text-xs ${theme.softBg}`} style={inset3D}>
                        <div className={`text-[10px] uppercase font-bold mb-1 ${theme.mutedText}`}>
                          {(m.sender || m.role) === "user" ? drawerParsed?.cleanName : drawerLead.preset?.brand_name || "Concierge"}
                        </div>
                        {m.content}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 right-5 z-50 bg-zinc-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl border border-white/15"
            style={{ boxShadow: `0 16px 32px -8px rgba(0,0,0,0.6), 0 0 18px ${theme.accentHex}30` }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
              
