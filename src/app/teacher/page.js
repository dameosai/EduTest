"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MyExamsIcon,
  GenerateExamIcon,
  DownloadIcon,
  EditIcon,
  ClockIcon,
  CheckCircleIcon,
  SparklesIcon,
  ChevronRightIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherDashboard() {
  const router = useRouter();
  const { t, translateSubject, translateClass, translateExamType, translateMonth, isRTL } = useTeacherPreferences();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total_exams: 0,
    recent_exams_count: 0,
    total_questions_in_bank: 5400,
    classes_covered: 4,
    subjects_covered: 6,
    monthly_trend: [
      { label: "Jun", count: 4 },
      { label: "Jul", count: 8 },
      { label: "Aug", count: 14 },
      { label: "Sep", count: 22 },
      { label: "Oct", count: 35 },
      { label: "Nov", count: 18 },
    ],
    recent_activities: [],
  });
  const [recentExams, setRecentExams] = useState([]);
  const [teacherName, setTeacherName] = useState("Teacher");

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
        if (!token) {
          router.push("/auth/login");
          return;
        }
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Dashboard stats
        const dashRes = await fetch("/api/teacher/dashboard", { headers });
        if (dashRes.status === 401) {
          localStorage.removeItem("auth_token");
          router.push("/auth/login");
          return;
        }

        if (dashRes.ok) {
          const dashData = await dashRes.json();
          if (!ignore) {
            if (dashData?.stats) {
              setStats((prev) => ({ ...prev, ...dashData.stats }));
            }
            if (dashData?.teacher?.name) {
              setTeacherName(dashData.teacher.name);
            }
          }
        }

        // 2. Recent exams
        const examsRes = await fetch("/api/teacher/exams", { headers });
        if (examsRes.status === 401) {
          localStorage.removeItem("auth_token");
          router.push("/auth/login");
          return;
        }

        if (examsRes.ok) {
          const examsData = await examsRes.json();
          if (!ignore && examsData?.exams) {
            setRecentExams(examsData.exams.slice(0, 5));
          }
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [router]);

  // Find max count for bar graph height scaling
  const maxTrendCount = Math.max(...(stats.monthly_trend?.map((t) => t.count) || [10]), 10);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div
        data-aos="fade-down"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-linear-to-r from-purple-700 via-purple-600 to-indigo-600 rounded-3xl text-white shadow-xl shadow-purple-600/15"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-xs">
            <SparklesIcon className="w-3.5 h-3.5 text-purple-200" />
            <span>{t("ai_assessment_suite")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t("welcome_back")}, {teacherName}!
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm max-w-xl">
            {t("banner_desc")}
          </p>
        </div>

        <Link
          href="/teacher/generate-exam"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-purple-700 hover:bg-purple-50 font-bold text-sm shadow-md transition-all transform hover:scale-[1.02] shrink-0"
        >
          <GenerateExamIcon className="w-4 h-4" />
          <span>{t("generate_new_exam")}</span>
        </Link>
      </div>

      {/* 3 Stat Cards BEFORE the Graph (Strictly matching prompt) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* Card 1: Total Exams Generated */}
        <div
          data-aos="fade-up"
          data-aos-delay="100"
          className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
              {t("total_exams_generated")}
            </p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">
              {loading ? "..." : stats.total_exams}
            </h2>
            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>↑ {t("active_across_grades")}</span>
            </p>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <MyExamsIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Question Bank */}
        <div
          data-aos="fade-up"
          data-aos-delay="200"
          className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
              {t("active_question_bank")}
            </p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">
              {loading ? "..." : `${stats.total_questions_in_bank}+`}
            </h2>
            <p className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1">
              <span>{t("mcqs_short_long_qs")}</span>
            </p>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <SparklesIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Classes & Subjects Covered */}
        <div
          data-aos="fade-up"
          data-aos-delay="300"
          className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
              {t("active_classes_subjects")}
            </p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">
              {loading ? "..." : `${stats.classes_covered} ${t("grades_count_label")} / ${stats.subjects_covered} ${t("subjects_count_label")}`}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {t("syllabus_coverage_desc")}
            </p>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircleIcon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Bar Graph + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Bar Graph */}
        <div
          data-aos="fade-up"
          data-aos-delay="200"
          className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                {t("overview_tests_created")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("monthly_trend_subtitle")}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
              {t("academic_year_2026")}
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="pt-8 pb-4">
            <div className="h-56 flex items-end justify-between gap-3 sm:gap-6 px-2">
              {stats.monthly_trend.map((bar, idx) => {
                const heightPercent = Math.round((bar.count / maxTrendCount) * 100);
                const isCurrent = idx === stats.monthly_trend.length - 1;
                return (
                  <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="relative w-full flex justify-center items-end h-44">
                      {/* Hover Tooltip */}
                      <span className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-2 py-0.5 rounded-md shadow-xs pointer-events-none whitespace-nowrap">
                        {bar.count} {t("tests")}
                      </span>

                      {/* Bar Fill */}
                      <div
                        style={{ height: `${Math.max(heightPercent, 12)}%` }}
                        className={`w-full max-w-10.5 rounded-t-xl transition-all duration-500 ease-out group-hover:opacity-90 ${
                          isCurrent
                            ? "bg-linear-to-t from-purple-700 to-purple-500 shadow-md shadow-purple-500/20"
                            : "bg-purple-200 dark:bg-purple-950/60 group-hover:bg-purple-300 dark:group-hover:bg-purple-900"
                        }`}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      {translateMonth(bar.label)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" />
              {t("regular_class_assessments")}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {t("average_tests_per_month")}
            </span>
          </div>
        </div>

        {/* Right 1 Col: Activity Div */}
        <div
          data-aos="fade-up"
          data-aos-delay="300"
          className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                {t("recent_activities")}
              </h3>
              <Link
                href="/teacher/logs"
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-0.5"
              >
                <span>{t("view_all")}</span>
                <ChevronRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* List of Recent 5 Activities */}
            <div className="space-y-3.5">
              {stats.recent_activities && stats.recent_activities.length > 0 ? (
                stats.recent_activities.slice(0, 5).map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                      <ClockIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        {log.action}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {log.details || log.category}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">
                      {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs">
                  <ClockIcon className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                  {t("no_recent_activities")}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
            <Link
              href="/teacher/logs"
              className="block w-full py-2.5 text-center text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 rounded-xl transition-colors"
            >
              {t("audit_history")}
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Exams Section */}
      <div
        data-aos="fade-up"
        data-aos-delay="400"
        className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
              {t("recently_created_exams")}
            </h3>
            <p className="text-xs text-slate-400">
              {t("recently_created_exams_desc")}
            </p>
          </div>
          <Link
            href="/teacher/my-exams"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 rounded-xl transition-colors"
          >
            <span>{t("view_all_my_exams")}</span>
            <ChevronRightIcon className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
          </Link>
        </div>

        {recentExams.length > 0 ? (
          <div className="overflow-x-auto mt-4">
            <table className={`w-full ${isRTL ? "text-right" : "text-left"} text-xs`}>
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">{t("exam_title")}</th>
                  <th className="py-3 px-3">{t("class_subject")}</th>
                  <th className="py-3 px-3">{t("type")}</th>
                  <th className="py-3 px-3">{t("marks")}</th>
                  <th className={`py-3 px-3 ${isRTL ? "text-left" : "text-right"}`}>{t("actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {recentExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      {exam.title}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{translateClass(exam.class_name)}</span>
                      <span className="text-slate-400"> • {translateSubject(exam.subject)}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300">
                        {translateExamType(exam.exam_type)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                      {exam.total_marks} {t("marks")}
                    </td>
                    <td className={`py-3.5 px-3 ${isRTL ? "text-left" : "text-right"}`}>
                      <div className={`flex items-center ${isRTL ? "justify-start" : "justify-end"} gap-2`}>
                        <Link
                          href={`/teacher/my-exams?view=${exam.id}`}
                          className="p-1.5 text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-lg transition-colors"
                          title={t("download_view")}
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/teacher/my-exams?edit=${exam.id}`}
                          className="p-1.5 text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-lg transition-colors"
                          title={t("edit_exam")}
                        >
                          <EditIcon className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <MyExamsIcon className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">{t("no_exams_generated")}</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {t("no_exams_generated_desc")}
            </p>
            <Link
              href="/teacher/generate-exam"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all"
            >
              <GenerateExamIcon className="w-4 h-4" />
              <span>{t("generate_new_exam")}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
