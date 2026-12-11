"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  SettingsIcon,
  BellIcon,
  ShieldCheckIcon,
  KeyIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  SystemIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherSettingsPage() {
  const router = useRouter();
  const { theme, setTheme, language, setLanguage, t } = useTeacherPreferences();
  const [activeTab, setActiveTab] = useState("notifications");

  // Notifications state (loaded from DB)
  const [notifications, setNotifications] = useState({
    email_exam_alerts: true,
    weekly_digest: true,
    syllabus_updates: true,
    system_announcements: false,
  });
  const [notifSaved, setNotifSaved] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);

  // Privacy state (loaded from DB)
  const [privacy, setPrivacy] = useState({
    code_on_email: true,
    two_step_auth: false,
  });
  const [privacySaved, setPrivacySaved] = useState(false);

  // 2FA Setup Modal State (Google/Microsoft Authenticator)
  const [showTwoFaSetup, setShowTwoFaSetup] = useState(false);
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [twoFaSetupData, setTwoFaSetupData] = useState({ secret: "", otpauth_url: "", qr_code: "" });
  const [twoFaCode, setTwoFaCode] = useState("");
  const [twoFaError, setTwoFaError] = useState("");
  const [twoFaSuccess, setTwoFaSuccess] = useState("");

  // Disable 2FA Modal State
  const [showTwoFaDisable, setShowTwoFaDisable] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disableLoading, setDisableLoading] = useState(false);
  const [disableError, setDisableError] = useState("");

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: "",
  });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMessage, setPwdMessage] = useState({ text: "", type: "" });

  // Load Settings and 2FA Status from Database
  useEffect(() => {
    let ignore = false;
    async function loadSettingsFromDB() {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      if (!token) {
        router.push("/auth/login");
        return;
      }
      try {
        const res = await fetch("/api/teacher/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          localStorage.removeItem("auth_token");
          router.push("/auth/login");
          return;
        }
        if (!ignore && res.ok) {
          const data = await res.json();
          if (data?.settings) {
            setNotifications({
              email_exam_alerts: Boolean(data.settings.email_exam_alerts),
              weekly_digest: Boolean(data.settings.weekly_digest),
              syllabus_updates: Boolean(data.settings.syllabus_updates),
              system_announcements: Boolean(data.settings.system_announcements),
            });
            setPrivacy((prev) => ({
              ...prev,
              code_on_email: Boolean(data.settings.code_on_email),
              two_step_auth: Boolean(data.settings.two_step_auth),
            }));
          }
        }
      } catch {
        // keep defaults
      } finally {
        if (!ignore) setSettingsLoading(false);
      }
    }

    loadSettingsFromDB();

    return () => {
      ignore = true;
    };
  }, [router]);

  // Save Notifications Preferences to Database
  const handleSaveNotifications = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return;
    try {
      const res = await fetch("/api/teacher/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...notifications,
          code_on_email: privacy.code_on_email,
        }),
      });
      if (res.ok) {
        setNotifSaved(true);
        setTimeout(() => setNotifSaved(false), 3000);
      }
    } catch {
      // ignore
    }
  };

  // Save Privacy Preferences to Database
  const handleSavePrivacy = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return;
    try {
      const res = await fetch("/api/teacher/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...notifications,
          code_on_email: privacy.code_on_email,
        }),
      });
      if (res.ok) {
        setPrivacySaved(true);
        setTimeout(() => setPrivacySaved(false), 3000);
      }
    } catch {
      // ignore
    }
  };

  // Open 2FA Setup
  const handleOpenTwoFaSetup = async () => {
    setTwoFaError("");
    setTwoFaSuccess("");
    setTwoFaCode("");
    setTwoFaLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    try {
      const res = await fetch("/api/teacher/2fa/setup", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setTwoFaSetupData(data);
        setShowTwoFaSetup(true);
      } else {
        alert(data.detail || "Failed to initialize 2-Step Verification.");
      }
    } catch {
      alert("Network error starting 2-Step Verification.");
    } finally {
      setTwoFaLoading(false);
    }
  };

  // Verify and Enable 2FA
  const handleVerifyAndEnableTwoFa = async () => {
    if (!twoFaCode || twoFaCode.length < 6) {
      setTwoFaError(language === "ur" ? "براہ کرم 6 ہندسوں کا کوڈ درج کریں۔" : "Please enter the complete 6-digit code.");
      return;
    }
    setTwoFaError("");
    setTwoFaLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    try {
      const res = await fetch("/api/teacher/2fa/verify-and-enable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          secret: twoFaSetupData.secret,
          code: twoFaCode,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPrivacy((prev) => ({ ...prev, two_step_auth: true }));
        setTwoFaSuccess(data.message || "2-Step Verification activated successfully!");
        setTimeout(() => {
          setShowTwoFaSetup(false);
          setTwoFaSuccess("");
        }, 1500);
      } else {
        setTwoFaError(data.detail || "Invalid code. Please try again.");
      }
    } catch {
      setTwoFaError("Network error verifying code.");
    } finally {
      setTwoFaLoading(false);
    }
  };

  // Disable 2FA
  const handleDisableTwoFa = async () => {
    if (!disablePassword) {
      setDisableError(language === "ur" ? "پاس ورڈ درج کرنا لازمی ہے۔" : "Password is required to disable 2-Step Verification.");
      return;
    }
    setDisableError("");
    setDisableLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    try {
      const res = await fetch("/api/teacher/2fa/disable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: disablePassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setPrivacy((prev) => ({ ...prev, two_step_auth: false }));
        setShowTwoFaDisable(false);
        setDisablePassword("");
      } else {
        setDisableError(data.detail || "Failed to disable 2-Step Verification.");
      }
    } catch {
      setDisableError("Network error disabling 2-Step Verification.");
    } finally {
      setDisableLoading(false);
    }
  };

  // Active Devices state
  const [devices, setDevices] = useState([
    {
      id: 1,
      device: "Chrome on Windows 11 (Current Session)",
      ip: "127.0.0.1",
      location: "Islamabad, PK",
      active: true,
      lastActive: "Active Now",
    },
    {
      id: 2,
      device: "Safari on iPhone 15 Pro",
      ip: "182.185.12.4",
      location: "Lahore, PK",
      active: false,
      lastActive: "2 days ago",
    },
    {
      id: 3,
      device: "Chrome on macOS Sonoma",
      ip: "119.160.67.21",
      location: "Karachi, PK",
      active: false,
      lastActive: "1 week ago",
    },
  ]);
  const [devicesTerminated, setDevicesTerminated] = useState(false);

  // Password Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdMessage({ text: "", type: "" });

    if (passwordForm.new_password !== passwordForm.confirm_new_password) {
      setPwdMessage({ text: t("pwd_match_error"), type: "error" });
      return;
    }

    if (passwordForm.new_password.length < 6) {
      setPwdMessage({ text: t("pwd_length_error"), type: "error" });
      return;
    }

    setPwdLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          current_password: passwordForm.current_password,
          new_password: passwordForm.new_password,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPwdMessage({ text: t("pwd_success"), type: "success" });
        setPasswordForm({ current_password: "", new_password: "", confirm_new_password: "" });
      } else {
        setPwdMessage({ text: data.detail || (language === "ur" ? "پاس ورڈ تبدیل کرنے میں ناکامی۔" : "Failed to change password."), type: "error" });
      }
    } catch {
      setPwdMessage({ text: language === "ur" ? "پاس ورڈ تبدیل کرتے وقت نیٹ ورک خرابی پیش آگئی۔" : "Network error updating password.", type: "error" });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleTerminateOtherSessions = () => {
    setDevices((prev) => prev.filter((d) => d.active));
    setDevicesTerminated(true);
    setTimeout(() => setDevicesTerminated(false), 3000);
  };

  const subSidebarTabs = [
    { id: "notifications", label: t("notification_preference"), icon: BellIcon },
    { id: "privacy", label: t("privacy_security"), icon: ShieldCheckIcon },
    { id: "password", label: t("password"), icon: KeyIcon },
    { id: "devices", label: t("active_devices"), icon: ClockIcon },
    { id: "theme", label: t("theme_appearance"), icon: SunIcon },
    { id: "language", label: t("language_region"), icon: GlobeIcon },
    { id: "donation", label: t("donation"), icon: CheckCircleIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          {t("account_settings")}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
          {t("settings_subtitle")}
        </p>
      </div>

      {/* Settings Container: Sub-Sidebar + Content View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SUB-SIDEBAR */}
        <div data-aos="fade-right" className="lg:col-span-4 space-y-1">
          <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-1">
            <p className="px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {t("main_menu")}
            </p>
            {subSidebarTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENT VIEW FOR ACTIVE TAB */}
        <div data-aos="fade-left" className="lg:col-span-8 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
          {/* TAB 1: NOTIFICATION PREFERENCE */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("notification_preference")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("notification_sub")}
                </p>
              </div>

              {notifSaved && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t("notif_saved_success")}</span>
                </div>
              )}

              <div className="space-y-4">
                {[
                  {
                    key: "email_exam_alerts",
                    title: t("notif_receipts"),
                    desc: t("notif_receipts_desc"),
                  },
                  {
                    key: "weekly_digest",
                    title: t("notif_weekly_digest"),
                    desc: t("notif_weekly_digest_desc"),
                  },
                  {
                    key: "syllabus_updates",
                    title: t("notif_syllabus"),
                    desc: t("notif_syllabus_desc"),
                  },
                  {
                    key: "system_announcements",
                    title: t("notif_platform"),
                    desc: t("notif_platform_desc"),
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <div>
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{item.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) =>
                          setNotifications({ ...notifications, [item.key]: e.target.checked })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:inset-s-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600" />
                    </label>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={handleSaveNotifications}
                  className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md shadow-purple-600/20"
                >
                  {t("save_preferences")}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PRIVACY */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("privacy_security")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("privacy_sub")}
                </p>
              </div>

              {privacySaved && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t("privacy_saved_success")}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* 1. Code on Email (Active) */}
                <div className="flex items-start justify-between gap-4 p-4 bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 rounded-2xl">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{t("code_on_email")}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                        {t("active_badge")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("code_on_email_desc")}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={privacy.code_on_email}
                      onChange={(e) => setPrivacy({ ...privacy, code_on_email: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:inset-s-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600" />
                  </label>
                </div>

                {/* 2. Code on WhatsApp (Disabled per prompt) */}
                <div className="flex items-start justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-2xl opacity-75">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{t("code_on_whatsapp")}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {t("disabled_badge")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {t("code_on_whatsapp_desc")}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 italic">{t("not_available")}</span>
                </div>

                {/* 3. Code on Mobile Number (Disabled per prompt) */}
                <div className="flex items-start justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-2xl opacity-75">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{t("code_on_mobile")}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {t("disabled_badge")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {t("code_on_mobile_desc")}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 italic">{t("not_available")}</span>
                </div>

                {/* 4. 2-Step Verification (Google / Microsoft Authenticator) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-purple-50/40 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/50 rounded-2xl">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                        {t("two_step_auth") || "2-Step Verification (Authenticator App)"}
                      </h4>
                      {privacy.two_step_auth ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                          <CheckCircleIcon className="w-3 h-3 text-emerald-600" />
                          <span>{language === "ur" ? "فعال اور محفوظ" : "Active & Protected"}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {language === "ur" ? "غیر فعال" : "Disabled"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                      {language === "ur"
                        ? "اپنے اکاؤنٹ کو گوگل یا مائیکروسافٹ Authenticator ایپ کے 6 ہندسوں والے متحرک کوڈ (TOTP) کے ذریعے محفوظ بنائیں تاکہ کوئی غیر مجاز شخص آپ کے پرچوں اور ڈیٹا تک رسائی حاصل نہ کر سکے۔"
                        : "Secure your account using Google Authenticator, Microsoft Authenticator, or Authy. Every sign in will require a temporary 6-digit TOTP security code."}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {privacy.two_step_auth ? (
                      <button
                        onClick={() => setShowTwoFaDisable(true)}
                        className="px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200 dark:border-rose-800 rounded-xl transition-colors cursor-pointer"
                      >
                        {language === "ur" ? "2FA غیر فعال کریں" : "Disable 2FA"}
                      </button>
                    ) : (
                      <button
                        onClick={handleOpenTwoFaSetup}
                        disabled={twoFaLoading}
                        className="px-5 py-2.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ShieldCheckIcon className="w-4 h-4" />
                        <span>{twoFaLoading ? "..." : (language === "ur" ? "Authenticator سیٹ اپ کریں" : "Set Up Authenticator App")}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={handleSavePrivacy}
                  className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md shadow-purple-600/20"
                >
                  {t("save_privacy_settings")}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PASSWORD */}
          {activeTab === "password" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("password")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("password_sub")}
                </p>
              </div>

              {pwdMessage.text && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    pwdMessage.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                  }`}
                >
                  {pwdMessage.type === "success" ? (
                    <CheckCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertCircleIcon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span>{pwdMessage.text}</span>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t("current_password")}
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.current_password}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, current_password: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t("new_password")}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.new_password}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, new_password: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t("confirm_new_password")}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.confirm_new_password}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, confirm_new_password: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={pwdLoading}
                    className="px-6 py-2.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl shadow-md shadow-purple-600/20 flex items-center gap-2"
                  >
                    <KeyIcon className="w-4 h-4" />
                    <span>{pwdLoading ? t("updating") : t("update_password")}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 4: ACTIVE DEVICES */}
          {activeTab === "devices" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                    {t("active_devices")}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t("devices_sub")}
                  </p>
                </div>
                <button
                  onClick={handleTerminateOtherSessions}
                  className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl transition-colors"
                >
                  {t("logout_all_devices")}
                </button>
              </div>

              {devicesTerminated && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl">
                  {t("devices_terminated_msg")}
                </div>
              )}

              <div className="space-y-3">
                {devices.map((d) => (
                  <div
                    key={d.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                      d.active
                        ? "bg-purple-50/40 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/50"
                        : "bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-sm">
                        💻
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{d.device}</h4>
                          {d.active && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                              {t("this_device")}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          IP: {d.ip} • {d.location} • {d.lastActive === "Active Now" ? t("active_now") : d.lastActive}
                        </p>
                      </div>
                    </div>

                    {!d.active && (
                      <button
                        onClick={() => setDevices((prev) => prev.filter((item) => item.id !== d.id))}
                        className="text-xs font-bold text-rose-600 hover:text-rose-800"
                      >
                        {t("revoke")}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: THEME & DISPLAY */}
          {activeTab === "theme" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("theme_appearance")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("theme_sub")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Light Theme Card */}
                <div
                  onClick={() => setTheme("light")}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-3 ${
                    theme === "light"
                      ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/40 shadow-md ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                      <SunIcon className="w-5 h-5" />
                    </div>
                    {theme === "light" && <CheckCircleIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                      {t("theme_light")}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {t("theme_description_light")}
                    </p>
                  </div>
                </div>

                {/* Dark Theme Card */}
                <div
                  onClick={() => setTheme("dark")}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-3 ${
                    theme === "dark"
                      ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/40 shadow-md ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                      <MoonIcon className="w-5 h-5" />
                    </div>
                    {theme === "dark" && <CheckCircleIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                      {t("theme_dark")}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {t("theme_description_dark")}
                    </p>
                  </div>
                </div>

                {/* System Default Card */}
                <div
                  onClick={() => setTheme("system")}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-3 ${
                    theme === "system"
                      ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/40 shadow-md ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <SystemIcon className="w-5 h-5" />
                    </div>
                    {theme === "system" && <CheckCircleIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                      {t("theme_system")}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {t("theme_description_system")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: LANGUAGE & REGION (NEW) */}
          {activeTab === "language" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("language_region")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("lang_sub")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* English */}
                <div
                  onClick={() => setLanguage("en")}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-3 ${
                    language === "en"
                      ? "border-purple-600 bg-purple-50/40 dark:bg-purple-950/20 shadow-md ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">🇺🇸</span>
                    {language === "en" && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                        English (United States / International)
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Default
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Platform headings, paper parameters, and tooltips in international academic English.
                    </p>
                  </div>
                </div>

                {/* Urdu */}
                <div
                  onClick={() => setLanguage("ur")}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-3 ${
                    language === "ur"
                      ? "border-purple-600 bg-purple-50/40 dark:bg-purple-950/20 shadow-md ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">🇵🇰</span>
                    {language === "ur" && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                        اردو (Urdu - Pakistan National Curriculum)
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                        قومی زبان
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      اردو زبان میں ڈیش بورڈ، امتحانی پیپر جنریٹر، اور ترتیبات کے تمام لیبلز اور رہنمائی۔
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: DONATION (handled through admin panel) */}
          {activeTab === "donation" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t("donation")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("donation_sub")}
                </p>
              </div>

              {/* Handled through admin panel card */}
              <div className="p-6 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 rounded-3xl space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black text-xl">
                  🤝
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                    {t("donation_admin_panel")}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                    {t("donation_admin_desc")}
                  </p>
                </div>

                <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-bold text-slate-800 dark:text-slate-100">{t("donation_how_to")}</p>
                  <p>{t("donation_step_1")}</p>
                  <p>{t("donation_step_2")}</p>
                  <p>{t("donation_step_3")}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2FA SETUP MODAL (Google / Microsoft Authenticator) */}
      {showTwoFaSetup && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div data-aos="zoom-in" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                    {language === "ur" ? "2-مرحلہ جاتی تصدیق سیٹ اپ کریں" : "Set Up 2-Step Verification"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {language === "ur" ? "گوگل یا مائیکروسافٹ Authenticator ایپ" : "Google / Microsoft Authenticator"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTwoFaSetup(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {twoFaError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl flex items-center gap-2">
                <AlertCircleIcon className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{twoFaError}</span>
              </div>
            )}

            {twoFaSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{twoFaSuccess}</span>
              </div>
            )}

            {/* Step 1: Scan QR Code */}
            <div className="space-y-2 text-center">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {language === "ur" ? "1. اپنے موبائل میں ایپ کھول کر یہ QR کوڈ اسکین کریں:" : "1. Open Authenticator app and scan this QR code:"}
              </p>
              {twoFaSetupData.qr_code && (
                <div className="bg-white p-3 rounded-2xl inline-block border border-slate-200 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={twoFaSetupData.qr_code}
                    alt="Authenticator QR Code"
                    className="w-44 h-44 mx-auto object-contain"
                  />
                </div>
              )}
            </div>

            {/* Step 2: Manual Key Fallback */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                {language === "ur" ? "اگر کیمرہ کام نہ کرے تو یہ کی (Key) درج کریں:" : "Or enter this secret key manually:"}
              </span>
              <div className="font-mono text-xs font-black text-purple-700 dark:text-purple-300 select-all tracking-wider">
                {twoFaSetupData.secret}
              </div>
            </div>

            {/* Step 3: Enter Code */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-200">
                {language === "ur" ? "2. ایپ میں ظاہر ہونے والا 6 ہندسوں کا کوڈ درج کریں:" : "2. Enter the 6-digit code shown in the app:"}
              </label>
              <input
                type="text"
                maxLength={6}
                value={twoFaCode}
                onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full text-center tracking-[0.3em] font-mono font-black text-lg py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowTwoFaSetup(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                {language === "ur" ? "منسوخ کریں" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleVerifyAndEnableTwoFa}
                disabled={twoFaLoading || twoFaCode.length < 6}
                className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl shadow-md shadow-purple-600/20 transition-all cursor-pointer"
              >
                {twoFaLoading ? "..." : (language === "ur" ? "تصدیق کر کے فعال کریں" : "Verify & Activate")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA DISABLE MODAL */}
      {showTwoFaDisable && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div data-aos="zoom-in" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm sm:text-base text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertCircleIcon className="w-5 h-5" />
                <span>{language === "ur" ? "2-مرحلہ جاتی تصدیق غیر فعال کریں" : "Disable 2-Step Verification"}</span>
              </h3>
              <button
                onClick={() => setShowTwoFaDisable(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {language === "ur"
                ? "کیا آپ واقعی 2FA سیکیورٹی کو بند کرنا چاہتے ہیں؟ تصدیق کے لیے اپنے اکاؤنٹ کا موجودہ پاس ورڈ درج کریں:"
                : "Are you sure you want to disable 2-Step Verification? To confirm, please enter your account password:"}
            </p>

            {disableError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl">
                {disableError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                {t("current_password")}
              </label>
              <input
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowTwoFaDisable(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                {language === "ur" ? "منسوخ کریں" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleDisableTwoFa}
                disabled={disableLoading || !disablePassword}
                className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-xl shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                {disableLoading ? "..." : (language === "ur" ? "غیر فعال کریں" : "Confirm Disable")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
