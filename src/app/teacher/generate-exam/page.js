"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GenerateExamIcon,
  SparklesIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  DownloadIcon,
  EditIcon,
  PrinterIcon,
  UploadIcon,
  CloseIcon,
  TrashIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

const CLASSES = ["Class 9", "Class 10", "1st Year (Class 11)", "2nd Year (Class 12)"];
const SUBJECTS = ["Physics", "Chemistry", "Biology", "Mathematics", "Computer Science", "English"];

export default function GenerateExamPage() {
  const router = useRouter();
  const { t, translateSubject, translateClass, translateExamType, isRTL, language } = useTeacherPreferences();
  const [currentStep, setCurrentStep] = useState(1);
  const [syllabus, setSyllabus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Wizard selections
  const [selectedClass, setSelectedClass] = useState("Class 10");
  const [selectedSubject, setSelectedSubject] = useState("Physics");
  const [examType, setExamType] = useState("chapterwise"); // 'chapterwise' | 'half_book' | 'full_book'

  // Sub-selection for chapterwise or half book
  const [selectedChapter, setSelectedChapter] = useState("");
  const [selectedHalf, setSelectedHalf] = useState("1st Half");

  // Step 4: Configuration
  const [schoolName, setSchoolName] = useState("");
  const [schoolLogo, setSchoolLogo] = useState("");
  const [mcqsCount, setMcqsCount] = useState(10);
  const [shortCount, setShortCount] = useState(5);
  const [longCount, setLongCount] = useState(3);
  const [timeAllowed, setTimeAllowed] = useState("2 Hours");

  // Generated Result
  const [generatedExam, setGeneratedExam] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savedExamId, setSavedExamId] = useState(null);
  const [activeTab, setActiveTab] = useState("paper"); // 'paper' | 'keys'

  // Edit Modal inside Generate Exam
  const [editingModal, setEditingModal] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.push("/auth/login");
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };

    // 1. Fetch syllabus
    fetch("/api/teacher/syllabus", { headers })
      .then((res) => {
        if (res.status === 401) {
          router.push("/auth/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.success) setSyllabus(data);
      })
      .catch(() => {});

    // 2. Pre-fill school info from teacher profile
    fetch("/api/teacher/profile", { headers })
      .then((res) => {
        if (res.status === 401) {
          router.push("/auth/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.profile?.school_name) {
          setSchoolName(data.profile.school_name);
        }
        if (data?.profile?.school_logo) {
          setSchoolLogo(data.profile.school_logo);
        }
      })
      .catch(() => {});
  }, [router]);

  const availableChapters =
    syllabus?.chapters_map?.[selectedClass]?.[selectedSubject] || [
      "Chapter 1: Fundamental Concepts & Definitions",
      "Chapter 2: Laws, Principles & Core Theories",
      "Chapter 3: Equations, Reactions & Formulas",
      "Chapter 4: Applications & Practical Implementations",
      "Chapter 5: Advanced Problems & Case Studies",
    ];

  const currentChapter =
    selectedChapter && availableChapters.includes(selectedChapter)
      ? selectedChapter
      : availableChapters[0] || "";

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSchoolLogo(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleExamTypeProceed = () => {
    if (examType === "full_book") {
      generateFinalExam("Full Syllabus Comprehensive Examination");
    } else {
      setCurrentStep(4);
    }
  };

  const generateFinalExam = async (customChapterInfo = "") => {
    setLoading(true);
    setErrorMsg("");

    let chapterInfo = customChapterInfo;
    if (!chapterInfo) {
      if (examType === "chapterwise") {
        chapterInfo = currentChapter;
      } else if (examType === "half_book") {
        chapterInfo = `${selectedHalf} (Chapters 1 - 3)`;
      } else {
        chapterInfo = "Complete Full Book Syllabus";
      }
    }

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/exams/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: `${selectedClass} ${selectedSubject} Examination`,
          class_name: selectedClass,
          subject: selectedSubject,
          exam_type: examType === "full_book" ? "full_book" : examType === "half_book" ? "half_book" : "chapterwise",
          chapter_info: chapterInfo,
          school_name: schoolName || "EDUTEST ACADEMY",
          school_logo: schoolLogo || "",
          mcqs_count: Number(mcqsCount),
          short_questions_count: Number(shortCount),
          long_questions_count: Number(longCount),
        }),
      });

      const data = await res.json();
      if (res.ok && data?.exam) {
        setGeneratedExam(data.exam);
        setCurrentStep(5);
        autoSaveTest(data.exam);
      } else {
        setErrorMsg(data.detail || "Failed to generate exam.");
      }
    } catch {
      setErrorMsg("Network error communicating with exam generator.");
    } finally {
      setLoading(false);
    }
  };

  const autoSaveTest = async (examObj) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch("/api/teacher/exams/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: examObj.title,
          class_name: examObj.class_name,
          subject: examObj.subject,
          exam_type: examObj.exam_type,
          chapter_info: examObj.chapter_info,
          school_name: examObj.school_name,
          school_logo: examObj.school_logo,
          mcqs_count: examObj.mcqs_count,
          short_questions_count: examObj.short_questions_count,
          long_questions_count: examObj.long_questions_count,
          total_marks: examObj.total_marks,
          time_allowed: examObj.time_allowed,
          questions_data: examObj.questions_data,
        }),
      });

      const data = await res.json();
      if (res.ok && data?.exam_id) {
        setIsSaved(true);
        setSavedExamId(data.exam_id);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <span>{t("exam_generator_title")}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
              {t("step_wizard")}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
            {t("generator_subtitle")}
          </p>
        </div>

        {currentStep === 5 && (
          <button
            onClick={() => {
              setCurrentStep(1);
              setGeneratedExam(null);
              setIsSaved(false);
            }}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
          >
            {t("create_another_exam")}
          </button>
        )}
      </div>

      {/* Concise Step Indicator Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {[
            { num: 1, label: t("step_1") },
            { num: 2, label: t("step_2") },
            { num: 3, label: t("step_3") },
            { num: 4, label: t("step_4") },
            { num: 5, label: t("step_5") },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  currentStep === s.num
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-4 ring-purple-100 dark:ring-purple-950"
                    : currentStep > s.num
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                }`}
              >
                {currentStep > s.num ? "✓" : s.num}
              </div>
              <span
                className={`text-xs font-bold hidden sm:inline ${
                  currentStep === s.num ? "text-purple-600 dark:text-purple-400" : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {s.label}
              </span>
              {s.num < 5 && <div className="w-4 sm:w-10 h-0.5 bg-slate-200 dark:bg-slate-800 hidden sm:block mx-1" />}
            </div>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-2xl">
          {errorMsg}
        </div>
      )}

      {/* STEP 1: SELECT CLASS */}
      {currentStep === 1 && (
        <div data-aos="fade-up" className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
              {t("step_1_class")}
            </h2>
            <p className="text-xs text-slate-400">
              {t("select_class_desc")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CLASSES.map((cls) => {
              const isSelected = selectedClass === cls;
              return (
                <div
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md shadow-purple-600/10 ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-black text-xs flex items-center justify-center">
                      {cls.charAt(cls.length - 1)}
                    </span>
                    {isSelected && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
                  </div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">{translateClass(cls)}</h3>
                  <p className="text-xs text-slate-400 mt-1">{t("official_board_curriculum")}</p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-purple-600/20"
            >
              <span>{t("next_select_subject")}</span>
              <ChevronRightIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SELECT SUBJECT */}
      {currentStep === 2 && (
        <div data-aos="fade-up" className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
              {t("step_2_subject")}: {translateClass(selectedClass)}
            </h2>
            <p className="text-xs text-slate-400">
              {t("select_subject_desc")}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {SUBJECTS.map((sub) => {
              const isSelected = selectedSubject === sub;
              return (
                <div
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`p-4 rounded-2xl border cursor-pointer text-center transition-all ${
                    isSelected
                      ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md shadow-purple-600/10 ring-2 ring-purple-600/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="w-10 h-10 mx-auto rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-sm flex items-center justify-center mb-2">
                    {sub.charAt(0)}
                  </div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs truncate">{translateSubject(sub)}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">{language === "ur" ? "نصاب 2026" : "Syllabus 2026"}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <ChevronLeftIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
              <span>{t("back")}</span>
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-purple-600/20"
            >
              <span>{t("next_choose_exam_type")}</span>
              <ChevronRightIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SELECT EXAM TYPE */}
      {currentStep === 3 && (
        <div data-aos="fade-up" className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
              {t("step_3_scope")}
            </h2>
            <p className="text-xs text-slate-400">
              {t("select_scope_desc")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Option 1: Chapterwise */}
            <div
              onClick={() => setExamType("chapterwise")}
              className={`p-6 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                examType === "chapterwise"
                  ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md shadow-purple-600/10 ring-2 ring-purple-600/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 font-bold text-xs flex items-center justify-center">
                  01
                </span>
                {examType === "chapterwise" && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">{t("chapterwise")}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t("chapterwise_desc")}
              </p>
            </div>

            {/* Option 2: Half Book */}
            <div
              onClick={() => setExamType("half_book")}
              className={`p-6 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                examType === "half_book"
                  ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md shadow-purple-600/10 ring-2 ring-purple-600/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center">
                  1/2
                </span>
                {examType === "half_book" && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">{t("half_book")}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t("half_book_desc")}
              </p>
            </div>

            {/* Option 3: Full Book */}
            <div
              onClick={() => setExamType("full_book")}
              className={`p-6 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                examType === "full_book"
                  ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md shadow-purple-600/10 ring-2 ring-purple-600/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                  ALL
                </span>
                {examType === "full_book" && <CheckCircleIcon className="w-5 h-5 text-purple-600" />}
              </div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">{t("full_book")}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t("full_book_desc")}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <ChevronLeftIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
              <span>{t("back")}</span>
            </button>
            <button
              disabled={loading}
              onClick={handleExamTypeProceed}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-purple-600/20"
            >
              {loading ? (
                <span>{t("generating_paper")}</span>
              ) : (
                <>
                  <span>{examType === "full_book" ? t("generate_full_syllabus_exam_directly") : t("next_configure_questions")}</span>
                  <ChevronRightIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: CONFIGURATION */}
      {currentStep === 4 && (
        <div data-aos="fade-up" className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
              {t("step_4_config")}
            </h2>
            <p className="text-xs text-slate-400">
              {t("config_subtitle")}
            </p>
          </div>

          {examType === "chapterwise" && (
            <div className="p-4 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-2xl space-y-2">
              <label className="block text-xs font-extrabold text-purple-900 dark:text-purple-300">
                {t("choose_target_chapter")}:
              </label>
              <select
                value={currentChapter}
                onChange={(e) => setSelectedChapter(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20"
              >
                {availableChapters.map((ch, idx) => (
                  <option key={idx} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          )}

          {examType === "half_book" && (
            <div className="p-4 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-2xl space-y-2">
              <label className="block text-xs font-extrabold text-purple-900 dark:text-purple-300">
                {t("half_book")}:
              </label>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: "1st Half", label: t("first_half") },
                  { id: "2nd Half", label: t("second_half") }
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedHalf(item.id)}
                    className={`p-3 text-center rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                      selectedHalf === item.id
                        ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                    }`}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("school_name_label")}
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="EDUTEST ACADEMY"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                {language === "ur" ? "آپ کے پروفائل سے پہلے سے بھرا ہوا ہے، یہاں تبدیل کیا جا سکتا ہے۔" : "Pre-filled from your profile; can be changed here."}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t("upload_school_logo_optional")}
              </label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2">
                  <UploadIcon className="w-4 h-4" />
                  <span>{t("upload_school_logo_optional")}</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {schoolLogo && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4" />
                    {language === "ur" ? "لوگو منسلک ہو گیا" : "Logo Attached"}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm">
              {t("questions_structure_pacing")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t("mcqs_label")}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={mcqsCount}
                    onChange={(e) => setMcqsCount(e.target.value)}
                    className="w-24 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm text-center text-slate-800 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t("one_mark_each")}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t("short_questions_label")}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={shortCount}
                    onChange={(e) => setShortCount(e.target.value)}
                    className="w-24 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm text-center text-slate-800 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t("three_marks_each")}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t("long_questions_label")}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={longCount}
                    onChange={(e) => setLongCount(e.target.value)}
                    className="w-24 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm text-center text-slate-800 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t("five_marks_each")}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setCurrentStep(3)}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <ChevronLeftIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
              <span>{t("back")}</span>
            </button>
            <button
              disabled={loading}
              onClick={() => generateFinalExam()}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-purple-600/20"
            >
              {loading ? (
                <span>{t("generating_paper")}</span>
              ) : (
                <>
                  <SparklesIcon className="w-4 h-4" />
                  <span>{t("generate_exam_paper")}</span>
                  <ChevronRightIcon className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: GENERATED EXAM PAPER */}
      {currentStep === 5 && generatedExam && (
        <div data-aos="fade-up" className="space-y-6">
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                ✓
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                  {language === "ur" ? "امتحانی پرچہ کامیابی سے تیار ہو گیا!" : "Exam Paper Successfully Generated!"}
                </h3>
                <p className="text-xs text-slate-400">
                  {isSaved
                    ? (language === "ur" ? "آپ کے امتحانات کے آرکائیو میں محفوظ ہو گیا" : "Saved to your My Exams archive")
                    : (language === "ur" ? "ڈاؤن لوڈ اور کلاس روم امتحانات کے لیے تیار ہے" : "Ready for download & classroom administration")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/20"
              >
                <PrinterIcon className="w-3.5 h-3.5" />
                <span>{t("print_pdf")}</span>
              </button>

              <button
                onClick={() => setEditingModal(true)}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <EditIcon className="w-3.5 h-3.5" />
                <span>{t("edit_exam")}</span>
              </button>

              <Link
                href="/teacher/my-exams"
                className="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <CheckCircleIcon className="w-3.5 h-3.5" />
                <span>{t("view_all_my_exams")}</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab("paper")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all ${
                activeTab === "paper"
                  ? "border-purple-600 text-purple-600 dark:text-purple-400"
                  : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {t("question_paper")}
            </button>
            <button
              onClick={() => setActiveTab("keys")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all ${
                activeTab === "keys"
                  ? "border-purple-600 text-purple-600 dark:text-purple-400"
                  : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {t("official_answer_key")}
            </button>
          </div>

          {/* Formatted Paper Preview (Authentic white sheet for printing) */}
          <div className="bg-white border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm print:p-0 print:border-none print:shadow-none">
            {activeTab === "paper" ? (
              <div className="space-y-6 text-slate-900">
                <div className="text-center border-b-2 border-slate-800 pb-4 space-y-1">
                  {generatedExam.school_logo && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={generatedExam.school_logo}
                      alt="School Logo"
                      className="w-16 h-16 mx-auto object-contain mb-2"
                    />
                  )}
                  <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
                    {generatedExam.school_name || "EDUTEST ACADEMY"}
                  </h2>
                  <h3 className="text-base font-bold text-slate-800">
                    {generatedExam.title}
                  </h3>
                  <div className="flex flex-wrap justify-between text-xs font-bold pt-2 text-slate-700 border-t border-slate-200 mt-2">
                    <span>{t("step_1")}: {translateClass(generatedExam.class_name)}</span>
                    <span>{t("step_2")}: {translateSubject(generatedExam.subject)}</span>
                    <span>{t("time_allowed")}: {generatedExam.time_allowed || (language === "ur" ? "2 گھنٹے" : "2 Hours")}</span>
                    <span>{t("maximum_marks")}: {generatedExam.total_marks}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold border-b border-dashed border-slate-300 pb-3">
                  <div>{t("student_name")}: _______________________</div>
                  <div className={isRTL ? "text-left" : "text-right"}>{t("roll_number")}: _________________</div>
                </div>

                {/* SECTION A */}
                {generatedExam.questions_data?.mcqs?.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                      <span>{t("section_a")}</span>
                      <span>({generatedExam.questions_data.mcqs.length} {t("marks")})</span>
                    </div>
                    <div className="space-y-3 pl-2">
                      {generatedExam.questions_data.mcqs.map((mcq, idx) => (
                        <div key={idx} className="text-xs space-y-1">
                          <p className="font-bold text-slate-800">
                            Q{idx + 1}. {mcq.question}
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-3">
                            {mcq.options?.map((opt, oIdx) => (
                              <span key={oIdx} className="text-slate-600">
                                {["(A)", "(B)", "(C)", "(D)"][oIdx]} {opt}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SECTION B */}
                {generatedExam.questions_data?.short_questions?.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                      <span>{t("section_b")}</span>
                      <span>({generatedExam.questions_data.short_questions.length * 3} {t("marks")})</span>
                    </div>
                    <div className="space-y-2.5 pl-2">
                      {generatedExam.questions_data.short_questions.map((sq, idx) => (
                        <div key={idx} className="text-xs flex justify-between">
                          <p className="font-semibold text-slate-800">
                            Q{idx + 1}. {sq.question}
                          </p>
                          <span className="text-slate-500 font-bold shrink-0">[{sq.marks || 3}M]</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SECTION C */}
                {generatedExam.questions_data?.long_questions?.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                      <span>{t("section_c")}</span>
                      <span>({generatedExam.questions_data.long_questions.length * 5} {t("marks")})</span>
                    </div>
                    <div className="space-y-3 pl-2">
                      {generatedExam.questions_data.long_questions.map((lq, idx) => (
                        <div key={idx} className="text-xs flex justify-between">
                          <p className="font-semibold text-slate-800">
                            Q{idx + 1}. {lq.question}
                          </p>
                          <span className="text-slate-500 font-bold shrink-0">[{lq.marks || 5}M]</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6 text-slate-900">
                <div className="text-center pb-4 border-b border-slate-200">
                  <h3 className="font-black text-slate-800 text-base uppercase">
                    {t("official_answer_key")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {generatedExam.title} • {translateClass(generatedExam.class_name)} ({translateSubject(generatedExam.subject)})
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="font-extrabold text-xs text-purple-700 uppercase tracking-wider">
                    {t("section_a")} — {t("official_answer_key")}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {generatedExam.questions_data?.mcqs?.map((mcq, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="font-bold text-slate-700">Q{idx + 1}:</span>{" "}
                        <span className="text-purple-700 font-bold">{mcq.correct_answer || (language === "ur" ? "درست جواب" : "Key Available")}</span>
                      </div>
                    ))}
                  </div>

                  <h4 className="font-extrabold text-xs text-purple-700 uppercase tracking-wider pt-4">
                    {t("rubric")}
                  </h4>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2 text-slate-600">
                    {language === "ur" ? (
                      <>
                        <p>• <strong>حصہ اول (کثیر الانتخابی):</strong> ہر درست آپشن پر 1 مکمل نمبر دیا جائے۔ کوئی منفی مارکنگ نہیں ہے۔</p>
                        <p>• <strong>حصہ دوم (مختصر سوالات):</strong> ہر سوال کے 3 نمبر (1 نمبر تعریف/بنیادی تصور، 2 نمبر وضاحت یا مثال کے لیے)۔</p>
                        <p>• <strong>حصہ سوم (تفصیلی سوالات):</strong> ہر سوال کے 5 نمبر (2 نمبر جامع جواب، 2 نمبر ڈایاگرام/فارمولا، 1 نمبر نتیجہ کے لیے)۔</p>
                      </>
                    ) : (
                      <>
                        <p>• <strong>Section A (MCQs):</strong> Award 1 full mark per accurate option. No negative marking.</p>
                        <p>• <strong>Section B (Short Qs):</strong> 3 marks per response (1 mark for definition/concept, 2 marks for explanation or example).</p>
                        <p>• <strong>Section C (Long Qs):</strong> 5 marks per question (2 marks for comprehensive explanation, 2 marks for derivation/diagram, 1 mark for conclusion).</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT MODAL ON GENERATED EXAM */}
      {editingModal && generatedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl my-8 overflow-hidden animate-in fade-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
              <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm">
                {t("edit_exam_modal_title")}
              </h3>
              <button
                onClick={() => setEditingModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t("school_name")}
                </label>
                <input
                  type="text"
                  value={generatedExam.school_name || ""}
                  onChange={(e) => setGeneratedExam({ ...generatedExam, school_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t("exam_title")}
                </label>
                <input
                  type="text"
                  value={generatedExam.title || ""}
                  onChange={(e) => setGeneratedExam({ ...generatedExam, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* MCQs Edit */}
              <div className="space-y-2 pt-2">
                <h4 className="font-extrabold text-slate-800 dark:text-slate-200">
                  {t("mcqs")}
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {generatedExam.questions_data?.mcqs?.map((mcq, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Q{idx + 1}.</span>
                      <input
                        type="text"
                        value={mcq.question}
                        onChange={(e) => {
                          const copy = [...generatedExam.questions_data.mcqs];
                          copy[idx].question = e.target.value;
                          setGeneratedExam({
                            ...generatedExam,
                            questions_data: { ...generatedExam.questions_data, mcqs: copy },
                          });
                        }}
                        className="flex-1 px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setEditingModal(false)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                {t("apply_changes")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
