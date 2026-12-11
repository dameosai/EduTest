"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  SupportIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  UploadIcon,
  ClockIcon,
  CloseIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherSupportPage() {
  const router = useRouter();
  const { t, language } = useTeacherPreferences();
  const [profile, setProfile] = useState({ name: "Teacher User", email: "teacher@edutest.com" });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Form State
  const [subject, setSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [priority, setPriority] = useState("medium"); // 'low' | 'medium' | 'high'
  const [imageAttachment, setImageAttachment] = useState(null);

  useEffect(() => {
    let ignore = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) {
      router.push("/auth/login");
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };

    // 1. Fetch teacher profile for auto-selecting name & email
    fetch("/api/teacher/profile", { headers })
      .then((res) => {
        if (res.status === 401) {
          router.push("/auth/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore && data?.profile) {
          setProfile({
            name: data.profile.name || "Teacher User",
            email: data.profile.email || "teacher@edutest.com",
          });
        }
      })
      .catch(() => {});

    // 2. Fetch existing tickets
    async function loadTickets() {
      try {
        const res = await fetch("/api/teacher/support", { headers });
        if (res.status === 401) {
          router.push("/auth/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setTickets(data?.tickets || []);
          }
        }
      } catch (err) {
        console.error("Failed to load tickets:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      ignore = true;
    };
  }, [router]);

  const refreshTickets = async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch("/api/teacher/support", { headers });
      if (res.ok) {
        const data = await res.json();
        setTickets(data?.tickets || []);
      }
    } catch (err) {
      console.error("Failed to refresh tickets:", err);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setMessage({
          text: language === "ur" ? "منسلکہ تصویر کا سائز 2MB سے کم ہونا چاہیے۔" : "Attachment size must be under 2MB.",
          type: "error",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setImageAttachment(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !ticketMessage.trim()) {
      setMessage({
        text: language === "ur" ? "براہ کرم موضوع اور تفصیلی پیغام دونوں درج کریں۔" : "Please enter both subject and message.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    setMessage({ text: "", type: "" });
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          subject: subject.trim(),
          message: ticketMessage.trim(),
          priority: priority,
          image_data: imageAttachment,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({
          text: language === "ur"
            ? `سپورٹ ٹکٹ #${data.ticket_id} کامیابی سے درج ہو گیا! ہماری تعلیمی ٹیم جلد جائزہ لے گی۔`
            : `Support ticket #${data.ticket_id} created successfully! Our team will respond shortly.`,
          type: "success",
        });
        setSubject("");
        setTicketMessage("");
        setPriority("medium");
        setImageAttachment(null);
        // Refresh ticket list
        refreshTickets();
      } else {
        setMessage({
          text: data.detail || (language === "ur" ? "سپورٹ ٹکٹ بنانے میں ناکامی پیش آئی۔" : "Failed to create support ticket."),
          type: "error",
        });
      }
    } catch {
      setMessage({
        text: language === "ur" ? "سپورٹ ٹکٹ جمع کرتے وقت نیٹ ورک کی خرابی۔" : "Error submitting support ticket.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityBadgeClass = (p) => {
    switch (p?.toLowerCase()) {
      case "high":
        return "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800";
      case "low":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      case "medium":
      default:
        return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    }
  };

  const translatePriority = (p) => {
    switch (p?.toLowerCase()) {
      case "high":
        return t("high");
      case "low":
        return t("low");
      case "medium":
      default:
        return t("medium");
    }
  };

  const translateStatus = (s) => {
    switch (s?.toLowerCase()) {
      case "in progress":
        return t("ticket_in_progress");
      case "resolved":
        return t("ticket_resolved");
      case "open":
      default:
        return t("ticket_open");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          {t("help_support_desk")}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
          {t("support_subtitle")}
        </p>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" ? (
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircleIcon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ text: "", type: "" })}>
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Grid: Ticket Form + Tickets List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / TOP: CREATE TICKET FORM */}
        <div data-aos="fade-right" className="lg:col-span-5 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <SupportIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>{t("submit_ticket")}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {t("ticket_tracking_hint")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Auto Selected Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("teacher_name_auto")}
              </label>
              <input
                type="text"
                readOnly
                value={profile.name}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 font-semibold cursor-not-allowed"
              />
            </div>

            {/* Auto Selected Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("account_email_auto")}
              </label>
              <input
                type="email"
                readOnly
                value={profile.email}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 font-semibold cursor-not-allowed"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("priority_level")}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "low", label: t("low") },
                  { id: "medium", label: t("medium") },
                  { id: "high", label: t("high") },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      priority === p.id
                        ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("subject")}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t("subject_placeholder")}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 text-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("message")}
              </label>
              <textarea
                required
                rows={4}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder={t("message_placeholder")}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 text-slate-800 dark:text-slate-100 resize-none"
              />
            </div>

            {/* Optional Image Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("attach_screenshot")}
              </label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-2">
                  <UploadIcon className="w-4 h-4" />
                  <span>{t("choose_image")}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {imageAttachment && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">✓ {t("attached")}</span>
                    <button
                      type="button"
                      onClick={() => setImageAttachment(null)}
                      className="text-xs text-rose-500 hover:text-rose-700 underline"
                    >
                      {t("remove")}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span>{t("generating_ticket")}</span>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  <span>{t("generate_ticket_btn")}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT / BOTTOM: TICKETS LIST */}
        <div data-aos="fade-left" className="lg:col-span-7 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-800 dark:text-slate-100">
                {t("my_support_tickets")} ({tickets.length})
              </h2>
              <p className="text-xs text-slate-400">
                {t("track_tickets_sub")}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              {t("loading_tickets")}
            </div>
          ) : tickets.length > 0 ? (
            <div className="space-y-3 max-h-155 overflow-y-auto pr-1">
              {tickets.map((ticketItem) => (
                <div
                  key={ticketItem.id || ticketItem.ticket_id}
                  className="p-4 bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-2 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                      {ticketItem.ticket_id}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${getPriorityBadgeClass(
                          ticketItem.priority
                        )}`}
                      >
                        {translatePriority(ticketItem.priority)}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                        {translateStatus(ticketItem.status)}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">{ticketItem.subject}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {ticketItem.message}
                  </p>

                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {language === "ur" ? `ارسال کردہ: ${ticketItem.name}` : `Submitted by ${ticketItem.name}`}
                    </span>
                    <span>
                      {new Date(ticketItem.created_at).toLocaleDateString(language === "ur" ? "ur-PK" : "en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-slate-400">
              <SupportIcon className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">{t("no_tickets_submitted")}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t("no_tickets_desc")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
