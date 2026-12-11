"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MyExamsIcon,
  GenerateExamIcon,
  DownloadIcon,
  EditIcon,
  TrashIcon,
  SearchIcon,
  CheckCircleIcon,
  CloseIcon,
  PlusIcon,
  PrinterIcon,
  UploadIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function MyExamsPage() {
  const router = useRouter();
  const { t, translateSubject, translateClass, translateExamType, isRTL } = useTeacherPreferences();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'

  // Modals
  const [previewExam, setPreviewExam] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    let ignore = false;

    async function loadExams() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
        if (!token) {
          router.push("/auth/login");
          return;
        }
        const headers = { Authorization: `Bearer ${token}` };
        const res = await fetch("/api/teacher/exams", { headers });
        if (res.status === 401) {
          router.push("/auth/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setExams(data?.exams || []);
          }
        }
      } catch (err) {
        console.error("Failed to load exams:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadExams();

    return () => {
      ignore = true;
    };
  }, [router]);

  const handleDelete = async (examId) => {
    if (!window.confirm("Are you sure you want to permanently delete this exam paper?")) return;

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch(`/api/teacher/exams/${examId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setExams((prev) => prev.filter((e) => e.id !== examId));
        setStatusMessage({ text: "Exam paper deleted successfully.", type: "success" });
      }
    } catch {
      setStatusMessage({ text: "Failed to delete exam.", type: "error" });
    }
  };

  // Edit exam question handlers
  const handleSaveEditedExam = async () => {
    if (!editingExam) return;
    setSavingEdit(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const res = await fetch(`/api/teacher/exams/${editingExam.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(editingExam),
      });

      if (res.ok) {
        setExams((prev) => prev.map((e) => (e.id === editingExam.id ? editingExam : e)));
        setEditingExam(null);
        setStatusMessage({ text: "Exam paper updated successfully!", type: "success" });
      } else {
        setStatusMessage({ text: "Failed to update exam.", type: "error" });
      }
    } catch {
      setStatusMessage({ text: "Error saving exam edits.", type: "error" });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleEditLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingExam((prev) => ({ ...prev, school_logo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter exams
  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      exam.title.toLowerCase().includes(search.toLowerCase()) ||
      exam.subject.toLowerCase().includes(search.toLowerCase()) ||
      (exam.school_name || "").toLowerCase().includes(search.toLowerCase());
    const matchesClass = classFilter === "all" || exam.class_name === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {t("my_generated_exams")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
            {t("exams_subtitle")}
          </p>
        </div>

        <Link
          href="/teacher/generate-exam"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20 transition-all"
        >
          <PlusIcon className="w-4 h-4" />
          <span>{t("generate_new_exam")}</span>
        </Link>
      </div>

      {statusMessage.text && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
            statusMessage.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage({ text: "", type: "" })}>
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 md:w-72">
            <SearchIcon className={`absolute ${isRTL ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500`} />
            <input
              type="text"
              placeholder={t("search_exams_placeholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full ${isRTL ? "pr-9 pl-4" : "pl-9 pr-4"} py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100`}
            />
          </div>

          {/* Class Filter */}
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="all">{t("all_grades")}</option>
            <option value="Class 9">{translateClass("Class 9")}</option>
            <option value="Class 10">{translateClass("Class 10")}</option>
            <option value="1st Year (Class 11)">{translateClass("Class 11")}</option>
            <option value="2nd Year (Class 12)">{translateClass("Class 12")}</option>
          </select>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setViewMode("cards")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "cards" ? "bg-white dark:bg-slate-700 text-purple-600 dark:text-purple-300 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t("cards_view")}
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "table" ? "bg-white dark:bg-slate-700 text-purple-600 dark:text-purple-300 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t("table_view")}
          </button>
        </div>
      </div>

      {/* Main Content: Cards or Table */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 text-xs">
          {t("loading")}
        </div>
      ) : filteredExams.length > 0 ? (
        viewMode === "cards" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                data-aos="fade-up"
                className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                      {translateExamType(exam.exam_type)}
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      {exam.total_marks} {t("marks")} • {exam.time_allowed || (language === "ur" ? "2 گھنٹے" : "2h")}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-1">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {translateClass(exam.class_name)} • {translateSubject(exam.subject)}
                    </p>
                  </div>

                  {exam.chapter_info && (
                    <div className="text-xs bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="font-bold text-slate-700 dark:text-slate-200">{t("topic")}:</span> {exam.chapter_info}
                    </div>
                  )}

                  {exam.school_name && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      🏫 {exam.school_name}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setPreviewExam(exam)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-xl transition-colors"
                  >
                    <DownloadIcon className="w-3.5 h-3.5" />
                    <span>{t("download_paper")}</span>
                  </button>

                  <button
                    onClick={() => setEditingExam({ ...exam })}
                    className="p-2 text-slate-500 hover:text-purple-600 dark:text-slate-400 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-xl transition-colors"
                    title={t("edit_exam")}
                  >
                    <EditIcon className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(exam.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                    title={t("delete_exam")}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs overflow-x-auto">
            <table className={`w-full ${isRTL ? "text-right" : "text-left"} text-xs`}>
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">{t("exam_title")}</th>
                  <th className="py-3 px-3">{t("class_subject")}</th>
                  <th className="py-3 px-3">{t("type")}</th>
                  <th className="py-3 px-3">{t("marks")}</th>
                  <th className="py-3 px-3">{t("time_allowed")}</th>
                  <th className={`py-3 px-3 ${isRTL ? "text-left" : "text-right"}`}>{t("actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      {exam.title}
                    </td>
                    <td className="py-3.5 px-3">
                      {translateClass(exam.class_name)} • {translateSubject(exam.subject)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300">
                        {translateExamType(exam.exam_type)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                      {exam.total_marks} {t("marks")}
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400">
                      {exam.time_allowed || (language === "ur" ? "2 گھنٹے" : "2 Hours")}
                    </td>
                    <td className={`py-3.5 px-3 ${isRTL ? "text-left" : "text-right"}`}>
                      <div className={`flex items-center ${isRTL ? "justify-start" : "justify-end"} gap-2`}>
                        <button
                          onClick={() => setPreviewExam(exam)}
                          className="p-1.5 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-lg"
                          title={t("download_view")}
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingExam({ ...exam })}
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                          title={t("edit_exam")}
                        >
                          <EditIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(exam.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                          title={t("delete_exam")}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
          <MyExamsIcon className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <h3 className="font-extrabold text-slate-700 dark:text-slate-200 text-sm">{t("no_matching_exams")}</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {search ? (language === "ur" ? "آپ کی تلاش کے مطابق کوئی امتحان نہیں ملا۔" : "No exams matched your search query.") : t("no_exams_generated_desc")}
          </p>
          <Link
            href="/teacher/generate-exam"
            className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20"
          >
            <PlusIcon className="w-4 h-4" />
            <span>{t("generate_new_exam")}</span>
          </Link>
        </div>
      )}

      {/* DOWNLOAD / PRINT PREVIEW MODAL */}
      {previewExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-purple-600" />
                <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm">
                  {t("exam_preview_modal_title")}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <PrinterIcon className="w-3.5 h-3.5" />
                  <span>{t("print_pdf")}</span>
                </button>
                <button
                  onClick={() => setPreviewExam(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Paper Content (Strictly authentic white paper for clear printing) */}
            <div className="p-8 overflow-y-auto space-y-6 text-slate-900 bg-white font-sans print:p-0" id="printable-exam">
              <div className="text-center border-b-2 border-slate-800 pb-4 space-y-1">
                {previewExam.school_logo && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewExam.school_logo}
                    alt="School Logo"
                    className="w-16 h-16 mx-auto object-contain mb-2"
                  />
                )}
                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
                  {previewExam.school_name || "EDUTEST ACADEMY"}
                </h2>
                <h3 className="text-base font-bold text-slate-800">
                  {previewExam.title}
                </h3>
                <div className="flex justify-between text-xs font-bold pt-2 text-slate-700 px-4">
                  <span>{t("step_1")}: {translateClass(previewExam.class_name)}</span>
                  <span>{t("step_2")}: {translateSubject(previewExam.subject)}</span>
                  <span>{t("time_allowed")}: {previewExam.time_allowed || (language === "ur" ? "2 گھنٹے" : "2 Hours")}</span>
                  <span>{t("maximum_marks")}: {previewExam.total_marks}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-semibold border-b border-dashed border-slate-300 pb-3">
                <div className="border-b border-slate-300 pb-1">{t("student_name")}: _______________________</div>
                <div className={`border-b border-slate-300 pb-1 ${isRTL ? "text-left" : "text-right"}`}>{t("roll_number")}: _________________</div>
              </div>

              {/* SECTION A */}
              {previewExam.questions_data?.mcqs?.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                    <span>{t("section_a")}</span>
                    <span>({previewExam.questions_data.mcqs.length} x 1 = {previewExam.questions_data.mcqs.length} {t("marks")})</span>
                  </div>
                  <div className="space-y-3">
                    {previewExam.questions_data.mcqs.map((mcq, idx) => (
                      <div key={idx} className="text-xs space-y-1.5 pl-2">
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
              {previewExam.questions_data?.short_questions?.length > 0 && (
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                    <span>{t("section_b")}</span>
                    <span>({previewExam.questions_data.short_questions.length} x 3 = {previewExam.questions_data.short_questions.length * 3} {t("marks")})</span>
                  </div>
                  <div className="space-y-2.5 pl-2">
                    {previewExam.questions_data.short_questions.map((sq, idx) => (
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
              {previewExam.questions_data?.long_questions?.length > 0 && (
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 rounded-md font-bold text-xs">
                    <span>{t("section_c")}</span>
                    <span>({previewExam.questions_data.long_questions.length} x 5 = {previewExam.questions_data.long_questions.length * 5} {t("marks")})</span>
                  </div>
                  <div className="space-y-3 pl-2">
                    {previewExam.questions_data.long_questions.map((lq, idx) => (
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

              {/* ANSWER KEY SECTION */}
              <div className="mt-8 pt-6 border-t-2 border-slate-800 space-y-3">
                <div className="bg-purple-100 text-purple-900 px-3 py-1.5 rounded-md font-black text-xs uppercase text-center">
                  {t("official_answer_key")}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {previewExam.questions_data?.mcqs?.map((mcq, idx) => (
                    <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="font-bold">Q{idx + 1}:</span> {mcq.correct_answer || (language === "ur" ? "جواب دستیاب ہے" : "Key Available")}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT EXAM MODAL */}
      {editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl my-8 overflow-hidden animate-in fade-in duration-200 border border-slate-100 dark:border-slate-800">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
              <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm">
                {t("edit_exam_modal_title")}
              </h3>
              <button
                onClick={() => setEditingExam(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t("school_name")}
                  </label>
                  <input
                    type="text"
                    value={editingExam.school_name || ""}
                    onChange={(e) => setEditingExam({ ...editingExam, school_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t("upload_school_logo")}
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer px-3 py-2 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 rounded-xl font-bold flex items-center gap-1.5">
                      <UploadIcon className="w-3.5 h-3.5" />
                      <span>{t("upload_school_logo")}</span>
                      <input type="file" accept="image/*" onChange={handleEditLogoUpload} className="hidden" />
                    </label>
                    {editingExam.school_logo && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">✓ Attached</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t("exam_title")}
                  </label>
                  <input
                    type="text"
                    value={editingExam.title}
                    onChange={(e) => setEditingExam({ ...editingExam, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t("marks")}
                  </label>
                  <input
                    type="number"
                    value={editingExam.total_marks}
                    onChange={(e) => setEditingExam({ ...editingExam, total_marks: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              {/* MCQs Editing List */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-200">
                    {t("mcqs")} ({editingExam.questions_data?.mcqs?.length || 0})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const mcqs = editingExam.questions_data?.mcqs || [];
                      const updated = [
                        ...mcqs,
                        { question: language === "ur" ? "نیا امتحانی سوال" : "New Question Statement", options: ["Option A", "Option B", "Option C", "Option D"], correct_answer: "Option A" },
                      ];
                      setEditingExam({
                        ...editingExam,
                        questions_data: { ...editingExam.questions_data, mcqs: updated },
                      });
                    }}
                    className="px-2 py-1 text-[11px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 rounded-lg hover:bg-purple-100"
                  >
                    {t("add_mcq")}
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {editingExam.questions_data?.mcqs?.map((mcq, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                      <div className="flex gap-2">
                        <span className="font-bold mt-1 text-slate-700 dark:text-slate-300">Q{idx + 1}.</span>
                        <input
                          type="text"
                          value={mcq.question}
                          onChange={(e) => {
                            const copy = [...editingExam.questions_data.mcqs];
                            copy[idx].question = e.target.value;
                            setEditingExam({ ...editingExam, questions_data: { ...editingExam.questions_data, mcqs: copy } });
                          }}
                          className="flex-1 px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = editingExam.questions_data.mcqs.filter((_, i) => i !== idx);
                            setEditingExam({ ...editingExam, questions_data: { ...editingExam.questions_data, mcqs: copy } });
                          }}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                disabled={savingEdit}
                onClick={handleSaveEditedExam}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 flex items-center gap-1.5"
              >
                <CheckCircleIcon className="w-4 h-4" />
                <span>{savingEdit ? t("saving") : t("apply_changes")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
