"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ProfileIcon,
  EditIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  UploadIcon,
  ShieldCheckIcon,
  KeyIcon,
  CloseIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherProfilePage() {
  const router = useRouter();
  const { t, language, isRTL } = useTeacherPreferences();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Original state loaded from backend
  const [initialData, setInitialData] = useState({
    id: "usr_loading",
    name: "Teacher User",
    email: "teacher@edutest.com",
    role: "Teacher",
    first_name: "",
    last_name: "",
    mobile_number: "",
    permanent_address: "",
    residential_address: "",
    school_name: "",
    school_logo: "",
    profile_image: "",
  });

  // Working editable form state
  const [formData, setFormData] = useState({ ...initialData });

  // Email Dual-Verification Modal State
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailCodes, setEmailCodes] = useState({ old_code: "", new_code: "" });
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
        if (!token) {
          router.push("/auth/login");
          return;
        }
        const headers = { Authorization: `Bearer ${token}` };

        const res = await fetch("/api/teacher/profile", { headers });
        if (res.status === 401) {
          router.push("/auth/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!ignore && data?.profile) {
            const p = data.profile;
            let fName = p.first_name || "";
            let lName = p.last_name || "";
            if (!fName && !lName && p.name) {
              const parts = p.name.split(" ");
              fName = parts[0] || "";
              lName = parts.slice(1).join(" ") || "";
            }

            const combined = {
              id: p.id || "usr_teacher",
              name: p.name || `${fName} ${lName}`.trim() || "Teacher User",
              email: p.email || "",
              role: (p.role || "Teacher").toUpperCase(),
              first_name: fName,
              last_name: lName,
              mobile_number: p.mobile_number || "",
              permanent_address: p.permanent_address || "",
              residential_address: p.residential_address || "",
              school_name: p.school_name || "",
              school_logo: p.school_logo || "",
              profile_image: p.profile_image || "",
            };

            setInitialData(combined);
            setFormData(combined);
          }
        }
      } catch (err) {
        console.error("Error fetching teacher profile:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [router]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ text: t("image_size_error"), type: "error" });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profile_image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveClick = async () => {
    const emailChanged = formData.email.trim().toLowerCase() !== initialData.email.trim().toLowerCase();

    if (emailChanged) {
      await initiateEmailChange();
      return;
    }

    await persistProfileData();
  };

  const persistProfileData = async () => {
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const res = await fetch("/api/teacher/profile", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          mobile_number: formData.mobile_number,
          permanent_address: formData.permanent_address,
          residential_address: formData.residential_address,
          school_name: formData.school_name,
          school_logo: formData.school_logo,
          profile_image: formData.profile_image,
        }),
      });

      const result = await res.json();
      if (res.ok) {
        setMessage({ text: t("profile_updated_success"), type: "success" });
        const updatedName = `${formData.first_name} ${formData.last_name}`.trim() || formData.name;
        const updatedObj = { ...formData, name: updatedName };
        setInitialData(updatedObj);
        setFormData(updatedObj);
        setIsEditing(false);

        if (typeof window !== "undefined") {
          localStorage.setItem("user_profile", JSON.stringify(updatedObj));
        }
      } else {
        setMessage({ text: result.detail || "Failed to update profile.", type: "error" });
      }
    } catch {
      setMessage({ text: "Network error saving profile.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Dual Email Verification Flow
  const initiateEmailChange = async () => {
    setSaving(true);
    setEmailError("");
    setEmailSuccess("");
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/email-change/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ new_email: formData.email.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        setEmailModalOpen(true);
        setEmailSuccess(`Verification codes sent to ${initialData.email} and ${formData.email}. Please enter both codes below.`);
      } else {
        setMessage({ text: data.detail || "Could not initiate email change.", type: "error" });
      }
    } catch {
      setMessage({ text: "Server error initiating email change.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyEmailCodes = async () => {
    if (!emailCodes.old_code.trim() || !emailCodes.new_code.trim()) {
      setEmailError("Please enter both 6-character verification codes.");
      return;
    }

    setEmailVerifying(true);
    setEmailError("");
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/email-change/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          old_email_code: emailCodes.old_code.trim().toUpperCase(),
          new_email_code: emailCodes.new_code.trim().toUpperCase(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEmailModalOpen(false);
        setMessage({ text: "Email verified and updated successfully!", type: "success" });
        setInitialData((prev) => ({ ...prev, email: formData.email.trim() }));
        await persistProfileData();
      } else {
        setEmailError(data.detail || "Verification failed. Check the codes and try again.");
      }
    } catch {
      setEmailError("Error connecting to server to verify codes.");
    } finally {
      setEmailVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {t("teacher_profile")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
            {t("profile_subtitle")}
          </p>
        </div>

        {/* Edit / Save Action Buttons */}
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setFormData({ ...initialData });
                  setIsEditing(false);
                  setMessage({ text: "", type: "" });
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                onClick={handleSaveClick}
                disabled={saving}
                className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl shadow-md shadow-purple-600/20 transition-all flex items-center gap-2"
              >
                {saving ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <CheckCircleIcon className="w-4 h-4" />
                    <span>{t("save_changes")}</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md shadow-purple-600/20 transition-all flex items-center gap-2"
            >
              <EditIcon className="w-4 h-4" />
              <span>{t("edit_profile")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {message.text && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
            message.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircleIcon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main 2 Divs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT DIV: Profile Image, Name, Role, User ID */}
        <div
          data-aos="fade-right"
          className="lg:col-span-4 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col items-center text-center space-y-4"
        >
          <div className="relative group">
            {formData.profile_image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={formData.profile_image}
                alt="Teacher Avatar"
                className="w-32 h-32 rounded-full object-cover ring-4 ring-purple-100 dark:ring-purple-950 shadow-sm"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-linear-to-tr from-purple-600 via-indigo-600 to-purple-800 text-white font-black text-4xl flex items-center justify-center ring-4 ring-purple-100 dark:ring-purple-950 shadow-sm">
                {formData.first_name ? formData.first_name.charAt(0).toUpperCase() : "T"}
              </div>
            )}

            {/* Upload Overlay */}
            {isEditing && (
              <label className="absolute bottom-1 right-1 p-2 bg-purple-600 text-white rounded-full cursor-pointer hover:bg-purple-700 shadow-md transition-all transform hover:scale-105">
                <UploadIcon className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="space-y-1 w-full">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              {formData.first_name || formData.last_name
                ? `${formData.first_name} ${formData.last_name}`.trim()
                : formData.name}
            </h2>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider">
              <span>{formData.role || "Teacher"}</span>
            </div>
            <div className="pt-2 text-xs text-slate-400 dark:text-slate-400 font-mono bg-slate-50 dark:bg-slate-800/80 py-1.5 px-3 rounded-lg border border-slate-100 dark:border-slate-700">
              {t("user_id")}: <span className="font-bold text-slate-600 dark:text-slate-200">{formData.id}</span>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between py-1 text-slate-500 dark:text-slate-400">
              <span>{t("account_status")}:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                {t("active_educator")}
              </span>
            </div>
            <div className="flex justify-between py-1 text-slate-500 dark:text-slate-400">
              <span>{t("school_affiliation")}:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-37.5">
                {formData.school_name || (language === "ur" ? "متعین نہیں" : "Not Specified")}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT DIV: First Name, Last Name, Email, Mobile Number, Permanent Address, Residential Address, School Name */}
        <div
          data-aos="fade-left"
          className="lg:col-span-8 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                {t("personal_school_details")}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400">
                {isEditing
                  ? (language === "ur" ? "خانے قابل ترمیم ہیں۔ تبدیلیاں محفوظ کرنے کے لیے 'تبدیلیاں محفوظ کریں' پر کلک کریں۔" : "Fields are currently editable. Click 'Save Changes' to update.")
                  : (language === "ur" ? "خانے لاک ہیں۔ ترمیم کے لیے اوپر 'پروفائل میں ترمیم کریں' پر کلک کریں۔" : "Fields are locked in view mode. Click 'Edit Profile' above to make changes.")}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                isEditing
                  ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              }`}
            >
              {isEditing ? (language === "ur" ? "ایڈیٹنگ موڈ" : "Editing Mode") : (language === "ur" ? "صرف پڑھنے کے لیے" : "Read-Only")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("first_name")}
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                placeholder={t("enter_first_name")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("last_name")}
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                placeholder={t("enter_last_name")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>

            {/* Email */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t("email_address")}
                </label>
                {isEditing && (
                  <span className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold flex items-center gap-1">
                    <ShieldCheckIcon className="w-3.5 h-3.5" />
                    {t("requires_dual_verification")}
                  </span>
                )}
              </div>
              <input
                type="email"
                disabled={!isEditing}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder={t("enter_email")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
              {isEditing && formData.email !== initialData.email && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-1">
                  {t("email_change_notice")} {initialData.email} {language === "ur" ? "اور" : "and"} {formData.email}.
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("mobile_number")}
              </label>
              <input
                type="tel"
                disabled={!isEditing}
                value={formData.mobile_number}
                onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                placeholder={t("enter_mobile")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>

            {/* School Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("school_name")}
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.school_name}
                onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                placeholder={t("enter_school")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>

            {/* Residential Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("residential_address")}
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.residential_address}
                onChange={(e) => setFormData({ ...formData, residential_address: e.target.value })}
                placeholder={t("enter_res_addr")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>

            {/* Permanent Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("permanent_address")}
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.permanent_address}
                onChange={(e) => setFormData({ ...formData, permanent_address: e.target.value })}
                placeholder={t("enter_perm_addr")}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl disabled:bg-slate-100/70 dark:disabled:bg-slate-900/80 disabled:text-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Dual Email Verification Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-700 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <ShieldCheckIcon className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                  {t("dual_email_verification")}
                </h3>
              </div>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === "ur"
                ? `اکاؤنٹ کی سیکیورٹی کے لیے، ہم نے دو الگ الگ 6 ہندسوں کے تصدیقی کوڈ بھیجے ہیں۔ اپنا لاگ ان ای میل ${formData.email} پر تبدیل کرنے کے لیے دونوں کوڈز درج کریں۔`
                : `For your account security, we have dispatched two separate 6-digit confirmation codes. Enter both below to authorize changing your login email to ${formData.email}.`}
            </p>

            {emailSuccess && (
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 rounded-xl text-xs font-semibold">
                {emailSuccess}
              </div>
            )}

            {emailError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 rounded-xl text-xs font-semibold">
                {emailError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  1. {t("code_to_current_email")} ({initialData.email}):
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={emailCodes.old_code}
                  onChange={(e) => setEmailCodes({ ...emailCodes, old_code: e.target.value.toUpperCase() })}
                  placeholder="849201"
                  className="w-full text-center tracking-widest font-mono font-bold text-base px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  2. {t("code_to_new_email")} ({formData.email}):
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={emailCodes.new_code}
                  onChange={(e) => setEmailCodes({ ...emailCodes, new_code: e.target.value.toUpperCase() })}
                  placeholder="593820"
                  className="w-full text-center tracking-widest font-mono font-bold text-base px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="flex-1 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                disabled={emailVerifying}
                onClick={handleVerifyEmailCodes}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl shadow-md shadow-purple-600/20 transition-all flex items-center justify-center gap-2"
              >
                <KeyIcon className="w-4 h-4" />
                <span>{emailVerifying ? t("verifying") : t("verify_update_email")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
