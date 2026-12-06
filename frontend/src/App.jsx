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

const get3DCardStyle = (isDark, accentHex, topWidth = 3) => ({
  borderTop: `${topWidth}px solid ${accentHex}`,
  backgroundImage: isDark
    ? `linear-gradient(145deg, rgba(255,255,255,0.08) 0%, ${accentHex}14 55%, rgba(0,0,0,0.35) 100%)`
    : `linear-gradient(145deg, rgba(255,255,255,0.95) 0%, ${accentHex}0d 65%, rgba(15,23,42,0.04) 100%)`,
  boxShadow: isDark
    ? `0 24px 44px -14px rgba(0,0,0,0.85), 0 12px 24px -10px ${accentHex}2a, inset 0 1.5px 0 rgba(255,255,255,0.18), inset 0 -2px 0 rgba(0,0,0,0.45)`
    : `0 22px 40px -14px rgba(15,23,42,0.22), 0 10px 22px -8px ${accentHex}24, inset 0 1.5px 0 rgba(255,255,255,1), inset 0 -2px 0 rgba(15,23,42,0.06)`,
});

const get3DInsetStyle = (isDark, accentHex) => ({
  backgroundImage: isDark
    ? `linear-gradient(160deg, rgba(0,0,0,0.38) 0%, ${accentHex}0a 100%)`
    : `linear-gradient(160deg, rgba(15,23,42,0.04) 0%, ${accentHex}08 100%)`,
  boxShadow: isDark
    ? "inset 0 3px 8px rgba(0,0,0,0.65), inset 0 -1px 0 rgba(255,255,255,0.07), 0 1px 0 rgba(255,255,255,0.05)"
    : "inset 0 3px 7px rgba(15,23,42,0.09), inset 0 -1px 0 rgba(255,255,255,0.9), 0 1px 0 rgba(255,255,255,0.85)",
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
  const [chartTab, setChartTab] = useState("funnel");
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

  const chronologicalLeads = [...leads].reverse();
  const realSeries = chronologicalLeads.reduce(
    (acc, lead, i) => {
      const prev = acc[acc.length - 1] || { total: 0, pipeline: 0, consults: 0, hours: 0, filtered: 0 };
      const isQual = lead.qualification_status === "Qualified";
      const isConsult = lead.pipeline_stage === "consultation_pending";
      const isFiltered = lead.pipeline_stage === "closed_not_a_fit";
      const isSaved = isFiltered || lead.pipeline_stage === "in_qualification";
      acc.push({
        total: i + 1,
        pipeline: prev.pipeline + (isQual ? lead.extracted_data?.budget_usd || 0 : 0),
        consults: prev.consults + (isConsult ? 1 : 0),
        hours: prev.hours + (isSaved ? 0.5 : 0),
        filtered: prev.filtered + (isFiltered ? 1 : 0),
      });
      return acc;
    },
    []
  );
const filteredLeads = leads.filter((l) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.full_name?.toLowerCase().includes(q) ||
      l.extracted_data?.location?.toLowerCase().includes(q) ||
      l.extracted_data?.service_interest?.toLowerCase().includes(q)
    );
  });

  const stageChartData = [
    { name: "Qualifying", count: st.in_qualification || 0 },
    { name: "Consultations", count: st.consultation_pending || 0 },
    { name: "Human Review", count: st.human_review || 0 },
    { name: "Filtered Out", count: st.closed_not_a_fit || 0 },
  ];

  const pieData = [
    { name: "Qualified", value: st.consultation_pending || 0, color: theme.accentHex },
    { name: "Qualifying", value: st.in_qualification || 0, color: "#f59e0b" },
    { name: "Review", value: st.human_review || 0, color: "#3b82f6" },
    { name: "Filtered", value: st.closed_not_a_fit || 0, color: "#f43f5e" },
  ].filter((d) => d.value > 0);

  const valueByStageData = [
    {
      stage: "Inbound",
      value: leads.reduce((a, l) => a + (l.extracted_data?.budget_usd || 0), 0),
    },
    {
      stage: "Qualifying",
      value: leads
        .filter((l) => l.pipeline_stage === "in_qualification")
        .reduce((a, l) => a + (l.extracted_data?.budget_usd || 0), 0),
    },
    {
      stage: "Qualified",
      value: analytics?.qualified_pipeline_value_usd || 0,
    },
  ];

  const kanbanColumns = [
    { key: "in_qualification", title: "In Qualification" },
    { key: "consultation_pending", title: "Consultations" },
    { key: "human_review", title: "Partner Review" },
    { key: "closed_not_a_fit", title: "Filtered Out" },
  ];

  const card3D = get3DCardStyle(theme.isDark, theme.accentHex, 3);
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
                {/* BENTO EXECUTIVE HEADER BAR */}
                <div
                  className={`p-4 border rounded-2xl flex flex-wrap items-center justify-between gap-3 ${theme.cardBg}`}
                  style={card3D}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${theme.accentBg}`} style={btn3D}>
                      <LayoutDashboard className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`text-[10px] uppercase tracking-[0.2em] font-bold ${theme.accentText}`}>
                        {activePreset?.brand_name || "AURELIA"} · Executive Operations
                      </div>
                      <h3 className={`${theme.displayFont} text-lg sm:text-xl font-semibold leading-tight`}>
                        {specialistTitle} Command Center
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                      <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search client, service, city..."
                        className={`w-full text-xs pl-9 pr-3.5 py-2 border rounded-full outline-none ${theme.softBg}`}
                        style={inset3D}
                      />
                    </div>
                    <div className={`px-3 py-2 border rounded-full text-[11px] font-semibold ${theme.softBg}`} style={inset3D}>
                      {totalInquiries} Active · {activePreset?.city || "Miami, FL"}
                    </div>
                  </div>
                </div>

                {/* BENTO ROW 1: 4 DENSE KPI CARDS WITH MINI BAR + SPARKLINE */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" style={{ perspective: "1200px" }}>
                  {[
                    { label: "Total Inquiries", raw: totalInquiries, prefix: "", suffix: "", dec: 0, badge: `${filteredCount} filtered`, icon: MessageSquare, pts: realSeries.map((r) => r.total) },
                    { label: "Qualified Pipeline", raw: analytics?.qualified_pipeline_value_usd ?? 0, prefix: "$", suffix: "", dec: 0, badge: "Qualified", icon: TrendingUp, pts: realSeries.map((r) => r.pipeline) },
                    { label: "Consultations", raw: preQualifiedCount, prefix: "", suffix: "", dec: 0, badge: `${preQualifiedPct}% rate`, icon: CalendarCheck, pts: realSeries.map((r) => r.consults) },
                    { label: "Calendar Protected", raw: hoursSaved, prefix: "", suffix: "h", dec: 1, badge: "Saved", icon: ShieldCheck, pts: realSeries.map((r) => r.hours) },
                  ].map((kpi, idx) => {
                    const Icon = kpi.icon;
                    const miniBars = stageChartData.map((d) => Math.max(d.count, 1));
                    const maxBar = Math.max(...miniBars, 1);
                    return (
                      <motion.div
                        key={kpi.label}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -5, rotateX: 4, rotateY: -3, scale: 1.02 }}
                        transition={{ delay: idx * 0.04, duration: 0.25 }}
                        className={`p-4 border rounded-2xl flex flex-col justify-between relative overflow-hidden ${theme.cardBg}`}
                        style={{
                          ...card3D,
                          transformStyle: "preserve-3d",
                          backgroundImage: theme.isDark
                            ? `radial-gradient(circle at 90% 10%, ${theme.accentHex}26, transparent 58%), linear-gradient(155deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.45) 100%)`
                            : `radial-gradient(circle at 90% 10%, ${theme.accentHex}14, transparent 58%), linear-gradient(155deg, #ffffff 0%, rgba(15,23,42,0.03) 100%)`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] uppercase tracking-[0.14em] font-bold ${theme.mutedText}`}>
                            {kpi.label}
                          </span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${theme.softBg}`}>
                            {kpi.badge}
                          </span>
                        </div>

                        <div className="flex items-end justify-between gap-2 mt-2.5">
                          <div className={`${theme.displayFont} text-2xl xl:text-3xl font-semibold tabular-nums leading-none`}>
                            <AnimatedNumber value={kpi.raw} prefix={kpi.prefix} suffix={kpi.suffix} decimals={kpi.dec} />
                          </div>
                          <div className={`p-1.5 rounded-lg shrink-0 ${theme.accentBg}`} style={btn3D}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                        </div>

                        <div className="flex items-end justify-between gap-2 mt-3 pt-2 border-t border-inherit">
                          <div className="flex items-end gap-1 h-4">
                            {miniBars.map((val, bIdx) => (
                              <span
                                key={bIdx}
                                className="w-1.5 rounded-t-sm"
                                style={{
                                  height: `${Math.max(25, Math.round((val / maxBar) * 100))}%`,
                                  backgroundColor: theme.accentHex,
                                  opacity: bIdx === idx ? 1 : 0.4,
                                }}
                              />
                            ))}
                          </div>
                          <MiniSparkline color={theme.accentHex} points={kpi.pts} />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                {/* BENTO ROW 2: DENSE 3-COLUMN ANALYTICS MOSAIC (4 / 4 / 4) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                  {/* COL 1: CAPITAL & COMMERCIAL RULES */}
                  <div
                    className={`lg:col-span-4 p-4 sm:p-5 border rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{
                      ...card3D,
                      backgroundImage: theme.isDark
                        ? `radial-gradient(circle at 15% 15%, ${theme.accentHex}22, transparent 58%), linear-gradient(155deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.45) 100%)`
                        : `radial-gradient(circle at 15% 15%, ${theme.accentHex}12, transparent 58%), linear-gradient(155deg, #ffffff 0%, rgba(15,23,42,0.03) 100%)`,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                          Ready-to-Book Value
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.accentBg}`}>
                          Active Rules
                        </span>
                      </div>
                      <div className={`${theme.displayFont} text-3xl font-semibold mt-1.5 tabular-nums`}>
                        {fmtMoney(readyToBookValue)}
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className={theme.mutedText}>Qualification Progress</span>
                          <span className="font-semibold tabular-nums">{preQualifiedPct}%</span>
                        </div>
                        <div className={`h-2 rounded-full overflow-hidden ${theme.softBg}`} style={inset3D}>
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${Math.max(preQualifiedPct, 6)}%`, backgroundColor: theme.accentHex }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
                      <div className={`p-2.5 border rounded-xl ${theme.softBg}`} style={inset3D}>
                        <span className={`block text-[10px] ${theme.mutedText}`}>Min {activePreset?.budget_label || "Budget"}</span>
                        <span className="font-semibold text-xs">{fmtMoney(activePreset?.min_budget_usd)}</span>
                      </div>
                      <div className={`p-2.5 border rounded-xl ${theme.softBg}`} style={inset3D}>
                        <span className={`block text-[10px] ${theme.mutedText}`}>Retainer</span>
                        <span className="font-semibold text-xs">
                          {activePreset?.consultation_fee_usd > 0 ? fmtMoney(activePreset.consultation_fee_usd) : "Waived"}
                        </span>
                      </div>
                      <div className={`p-2.5 border rounded-xl ${theme.softBg}`} style={inset3D}>
                        <span className={`block text-[10px] ${theme.mutedText}`}>Human Review</span>
                        <span className="font-semibold text-xs">
                          {humanReviewCount === 0 ? "All clear" : `${humanReviewCount} pending`}
                        </span>
                      </div>
                      <div className={`p-2.5 border rounded-xl ${theme.softBg}`} style={inset3D}>
                        <span className={`block text-[10px] ${theme.mutedText}`}>Authority</span>
                        <span className="font-semibold text-xs">Required</span>
                      </div>
                    </div>
                  </div>

                  {/* COL 2: STACKED SEGMENTED METER + QUALIFICATION DONUT */}
                  <div className="lg:col-span-4 flex flex-col gap-3.5">
                    <div className={`p-4 border rounded-2xl ${theme.cardBg}`} style={card3D}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                          Agenda Efficiency
                        </span>
                        <span className={`text-xs font-bold tabular-nums ${theme.accentText}`}>
                          {hoursSaved.toFixed(1)}h saved
                        </span>
                      </div>
                      <div className="text-xs font-semibold mb-2.5">
                        {preQualifiedCount} of {totalInquiries} {totalInquiries === 1 ? "inquiry" : "inquiries"} pre-qualified
                      </div>
                      <div className="flex items-center gap-1 h-5">
                        {Array.from({ length: 24 }).map((_, i) => {
                          const active = i < Math.max(2, Math.round((preQualifiedPct / 100) * 24));
                          return (
                            <span
                              key={i}
                              className="flex-1 h-full rounded-sm transition-all"
                              style={{
                                backgroundColor: active ? theme.accentHex : "currentColor",
                                opacity: active ? 0.95 : 0.12,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className={`p-4 border rounded-2xl flex-1 flex items-center justify-between gap-3 ${theme.cardBg}`} style={card3D}>
                      <div className="w-28 h-28 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData.length > 0 ? pieData : [{ name: "Empty", value: 1, color: theme.accentHex }]}
                              dataKey="value"
                              innerRadius={28}
                              outerRadius={46}
                              paddingAngle={3}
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
                      <div className="flex-1 space-y-1.5 text-[11px]">
                        <div className={`text-[10px] uppercase tracking-[0.14em] font-bold ${theme.mutedText}`}>
                          Qualification Mix
                        </div>
                        {pieData.map((d) => (
                          <div key={d.name} className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                              <span>{d.name}</span>
                            </span>
                            <span className="font-semibold tabular-nums">{d.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* COL 3: INQUIRY VOLUME BY STAGE BAR CHART */}
                  <div
                    className={`lg:col-span-4 p-4 sm:p-5 border rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={card3D}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                        Inquiry Volume by Stage
                      </span>
                      <span className={`text-[10px] font-semibold ${theme.accentText}`}>Live Counts</span>
                    </div>
                    <div className="h-48" style={{ filter: `drop-shadow(0 10px 14px ${theme.accentHex}28)` }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stageChartData}>
                          <defs>
                            <linearGradient id="bar3dGrad" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={1} />
                              <stop offset="55%" stopColor={theme.accentHex} stopOpacity={0.82} />
                              <stop offset="100%" stopColor={theme.accentHex} stopOpacity={0.42} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.14} />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                          <Tooltip />
                          <Bar dataKey="count" fill="url(#bar3dGrad)" radius={[8, 8, 2, 2]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* BENTO ROW 3: WIDE OPPORTUNITY FUNNEL (8) + RECENT INQUIRIES FEED (4) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                  <div
                    className={`lg:col-span-8 p-4 sm:p-5 border rounded-2xl flex flex-col justify-between ${theme.cardBg}`}
                    style={{
                      ...card3D,
                      backgroundImage: theme.isDark
                        ? `radial-gradient(circle at 50% 100%, ${theme.accentHex}1c, transparent 65%), linear-gradient(155deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.45) 100%)`
                        : `radial-gradient(circle at 50% 100%, ${theme.accentHex}10, transparent 65%), linear-gradient(155deg, #ffffff 0%, rgba(15,23,42,0.03) 100%)`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                          Pipeline Opportunity Funnel (USD)
                        </div>
                        <div className="text-xs opacity-80 mt-0.5">
                          Capital flow across Inbound, Qualifying, and Qualified stages
                        </div>
                      </div>
                      <span className={`text-xs font-bold tabular-nums ${theme.accentText}`}>
                        {fmtMoney(analytics?.qualified_pipeline_value_usd || 0)}
                      </span>
                    </div>
                    <div className="h-52" style={{ filter: `drop-shadow(0 10px 16px ${theme.accentHex}2a)` }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={valueByStageData}>
                          <defs>
                            <linearGradient id="area3dGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={0.58} />
                              <stop offset="65%" stopColor={theme.accentHex} stopOpacity={0.2} />
                              <stop offset="100%" stopColor={theme.accentHex} stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.14} />
                          <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                          <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                          <Tooltip formatter={(v) => fmtMoney(v)} />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke={theme.accentHex}
                            fill="url(#area3dGrad)"
                            strokeWidth={3}
                            dot={{ r: 4.5, fill: theme.accentHex, stroke: "#ffffff", strokeWidth: 1.5 }}
                            activeDot={{ r: 6.5, fill: theme.accentHex, stroke: "#ffffff", strokeWidth: 2 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className={`lg:col-span-4 p-4 sm:p-5 border rounded-2xl flex flex-col justify-between ${theme.cardBg}`} style={card3D}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                        Recent Activity
                      </span>
                      <span className={`text-[10px] font-semibold ${theme.accentText}`}>Click to open</span>
                    </div>
                    <div className="space-y-2 flex-1">
                      {filteredLeads.slice(0, 4).map((lead) => {
                        const { cleanName } = parseReferral(lead.full_name);
                        return (
                          <button
                            key={lead.id}
                            onClick={() => openLeadDrawer(lead.id)}
                            className={`w-full text-left p-2.5 border rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-transform hover:-translate-y-0.5 ${theme.softBg}`}
                            style={inset3D}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">{cleanName}</div>
                              <div className={`text-[10px] truncate ${theme.mutedText}`}>
                                {lead.extracted_data?.service_interest || "Inquiry in progress"}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={`text-xs font-bold tabular-nums ${theme.accentText}`}>
                                {fmtMoney(lead.extracted_data?.budget_usd)}
                              </div>
                              <div className="text-[9px] uppercase tracking-wider opacity-70">
                                {lead.qualification_status}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* BENTO ROW 4: CLIENT PIPELINE KANBAN */}
                <div className={`p-5 border rounded-2xl space-y-4 ${theme.cardBg}`} style={card3D}>
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <div className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                        Client Pipeline
                      </div>
                      <p className={`text-xs mt-0.5 ${theme.mutedText}`}>
                        Select any client card to inspect contact details, qualification criteria, and transcript.
                      </p>
                    </div>
                    <span className={`text-[11px] font-semibold px-3 py-1 rounded-full border ${theme.softBg}`} style={inset3D}>
                      {filteredLeads.length} {filteredLeads.length === 1 ? "client" : "clients"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4" style={{ perspective: "1000px" }}>
                    {kanbanColumns.map((col) => {
                      const colLeads = filteredLeads.filter((l) => l.pipeline_stage === col.key);
                      return (
                        <div key={col.key} className={`p-3 border rounded-2xl space-y-2.5 ${theme.softBg}`} style={inset3D}>
                          <div className="flex items-center justify-between text-xs font-semibold px-1">
                            <span>{col.title}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] border ${theme.cardBg}`}>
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
                                    whileHover={{ y: -5, rotateX: 4, scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => openLeadDrawer(lead.id)}
                                    className={`w-full text-left p-3.5 border rounded-xl cursor-pointer ${theme.cardBg}`}
                                    style={{
                                      borderLeft: `3px solid ${theme.accentHex}`,
                                      backgroundImage: theme.isDark
                                        ? `linear-gradient(145deg, rgba(255,255,255,0.06), ${theme.accentHex}10)`
                                        : `linear-gradient(145deg, #ffffff, ${theme.accentHex}0b)`,
                                      boxShadow: theme.isDark
                                        ? `0 12px 22px -8px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.12)`
                                        : `0 12px 22px -8px rgba(15,23,42,0.16), 0 4px 10px -4px ${theme.accentHex}1a, inset 0 1px 0 rgba(255,255,255,0.95)`,
                                    }}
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
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-600 border border-amber-500/35">
                                          <Award className="w-2.5 h-2.5" />
                                          VIP · {code}
                                        </span>
                                      )}
                                      {lead.booked_slot && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/15 text-emerald-600 border border-emerald-500/35">
                                          <CalendarCheck className="w-2.5 h-2.5" />
                                          Booked · {lead.booked_slot}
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
                </div>

                {/* BENTO ROW 5: VIP MEMBER INVITATIONS */}
                <div className={`p-5 border rounded-2xl space-y-4 ${theme.cardBg}`} style={card3D}>
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <div className={`text-[10px] uppercase tracking-[0.16em] font-bold ${theme.mutedText}`}>
                        VIP Member Invitations
                      </div>
                      <p className={`text-xs mt-0.5 ${theme.mutedText}`}>
                        Generate trackable referral codes for existing premium clients.
                      </p>
                    </div>
                    <form onSubmit={generateInvite} className="flex flex-wrap items-center gap-2">
                      <input
                        value={newReferrer}
                        onChange={(e) => setNewReferrer(e.target.value)}
                        placeholder="VIP Client Name (e.g. Claire Vance)"
                        className={`text-xs px-3 py-2 border rounded-xl outline-none w-52 ${theme.softBg}`}
                        style={inset3D}
                      />
                      <button
                        type="submit"
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer ${theme.accentBg}`}
                        style={btn3D}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Generate Invite
                      </button>
                    </form>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {invites.map((inv) => (
                      <div
                        key={inv.id}
                        className={`p-3 border rounded-xl flex items-center justify-between gap-2 ${theme.softBg}`}
                        style={inset3D}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold font-mono-code tracking-wider">
                            {inv.code}
                          </div>
                          <div className={`text-[11px] truncate ${theme.mutedText}`}>
                            Referred by {inv.referrer_name} · {inv.uses_count} {inv.uses_count === 1 ? "use" : "uses"}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(inv.code);
                            notify(`Copied ${inv.code}`);
                          }}
                          className={`p-1.5 border rounded-lg cursor-pointer shrink-0 ${theme.cardBg}`}
                          title="Copy code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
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
