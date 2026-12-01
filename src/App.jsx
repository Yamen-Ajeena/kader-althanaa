import MonitorView from "./components/MonitorView";
import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Users,
  UserPlus,
  Shield,
  RefreshCw,
  LogOut,
  Search,
  ChevronLeft,
  ClipboardCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { api } from "./api";
import { getPhaseMeta } from "./constants";
import LoginView from "./components/LoginView";
import EvaluationModal from "./components/EvaluationModal";
import StudentFormModal from "./components/StudentFormModal";
import StudentProfileView from "./components/StudentProfileView";
import AdminView from "./components/AdminView";

const SESSION_KEY = "thanaa_kader_session_v1";

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`;
  return parts[0]?.slice(0, 2) || "ط";
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("students"); // students | admin
  const [filter, setFilter] = useState("all"); // all | pending | done | alert
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [evalTarget, setEvalTarget] = useState(null);
  const [studentModal, setStudentModal] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchAll = useCallback(
    async (authObj) => {
      if (!authObj) return;
      setLoading(true);
      try {
        const res = await api.getDashboardData({
          teacherId: authObj.teacherId,
          pin: authObj.pin,
        });
        setData(res);
      } catch (err) {
        showToast(err.message, "error");
        if (
          err.message.includes("الرمز السري") ||
          err.message.includes("موقوف")
        ) {
          localStorage.removeItem(SESSION_KEY);
          setSession(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (!session) return;
    let cancelled = false;

    api
      .getDashboardData({
        teacherId: session.teacherId,
        pin: session.pin,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        showToast(err.message, "error");
        if (
          err.message.includes("الرمز السري") ||
          err.message.includes("موقوف")
        ) {
          localStorage.removeItem(SESSION_KEY);
          setSession(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session, showToast]);

  const handleLogin = (newSession) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setData(null);
    setSelectedProfile(null);
    setTab("students");
  };

  const auth = session
    ? { teacherId: session.teacherId, pin: session.pin }
    : null;
  const activePhase = Number(data?.settings?.Active_Phase) || 1;
  const phaseMeta = getPhaseMeta(activePhase);
  const isAdmin = data?.user?.Role === "Admin";
  const isMonitor = data?.user?.Role === "Monitor";
  const canAddStudent =
    !isMonitor && (isAdmin || data?.settings?.Allow_Teacher_Add_Student);

  const teacherMap = useMemo(() => {
    const map = {};
    (data?.teachers || []).forEach((t) => {
      map[t.Teacher_ID] = t.Teacher_Name;
    });
    return map;
  }, [data]);

  const getStudentPhaseInfo = useCallback(
    (student) => {
      const completedPhases = new Set();
      (data?.evaluations || []).forEach((e) => {
        if (e.Student_ID === student.Student_ID)
          completedPhases.add(Number(e.Phase));
      });
      const course = (data?.courses || []).find(
        (c) => c.Student_ID === student.Student_ID,
      );
      if (course) completedPhases.add(6);

      if (activePhase <= 5) {
        const ev = (data?.evaluations || []).find(
          (e) =>
            e.Student_ID === student.Student_ID &&
            Number(e.Phase) === activePhase,
        );
        const hasAlert =
          ev &&
          (ev.Needs_Admin_Action === "نعم" ||
            ev.Lesson_Commitment === "منقطع" ||
            ev.Quran_Continuity === "منقطع");
        return {
          done: Boolean(ev),
          hasAlert: Boolean(hasAlert),
          completedPhases,
          ev,
        };
      }

      return {
        done: Boolean(course),
        hasAlert: course?.Attendance_Status === "غياب",
        completedPhases,
        course,
      };
    },
    [data, activePhase],
  );

  // القائمة بعد فلترة الأستاذ والبحث (لحساب عدّادات التبويبات بدقة)
  const baseStudents = useMemo(() => {
    return (data?.students || []).filter((s) => {
      if (isAdmin && teacherFilter !== "all" && s.Teacher_ID !== teacherFilter)
        return false;
      if (search.trim() && !s.Full_Name.includes(search.trim())) return false;
      return true;
    });
  }, [data, isAdmin, teacherFilter, search]);

  const filterCounts = useMemo(() => {
    let pending = 0;
    let done = 0;
    let alert = 0;
    baseStudents.forEach((s) => {
      const info = getStudentPhaseInfo(s);
      if (info.done) done += 1;
      else pending += 1;
      if (info.hasAlert) alert += 1;
    });
    return { all: baseStudents.length, pending, done, alert };
  }, [baseStudents, getStudentPhaseInfo]);

  const filteredStudents = useMemo(() => {
    return baseStudents.filter((s) => {
      const info = getStudentPhaseInfo(s);
      if (filter === "pending") return !info.done;
      if (filter === "done") return info.done;
      if (filter === "alert") return info.hasAlert;
      return true;
    });
  }, [baseStudents, filter, getStudentPhaseInfo]);

  const activeList = (data?.students || []).filter((s) => s.Status === "نشط");
  const evaluatedCount = activeList.filter(
    (s) => getStudentPhaseInfo(s).done,
  ).length;
  const progressPct = activeList.length
    ? Math.round((evaluatedCount / activeList.length) * 100)
    : 0;

  if (!session) {
    return <LoginView onLoginSuccess={handleLogin} />;
  }

  const showHero =
    !isMonitor && !selectedProfile && tab === "students" && Boolean(data);

  return (
    <div className="min-h-dvh bg-[#F3F5F8]">
      {/* Architectural Deep Brand Header */}
      <header className="no-print bg-[#004691] text-white relative overflow-hidden">
        {/* لمسة هندسية خفيفة مستوحاة من هلال الشعار */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 w-52 h-52 rounded-full border-[18px] border-white/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-6 top-6 w-24 h-24 rounded-full border-[6px] border-[#F5A623]/15"
        />

        <div className="max-w-lg mx-auto px-4 relative z-10">
          {/* Top User Bar */}
          <div className="h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 shrink-0 shadow-xs">
                <img
                  src="/logo.png"
                  alt="جامع الثناء"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.parentElement.style.display = "none";
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {data?.user?.Teacher_Name || session.user?.Teacher_Name}
                </p>
                <p className="text-[11px] text-white/75 truncate">
                  {isAdmin
                    ? "الإدارة العامة للكادر"
                    : isMonitor
                      ? "مراقب المتابعة"
                      : "أستاذ حلقة"}{" "}
                  • جامع الثناء • جامع الثناء
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => fetchAll(session)}
                title="تحديث البيانات"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin text-[#F5A623]" : ""}`}
                />
              </button>
              <button
                onClick={handleLogout}
                title="تسجيل الخروج"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Phase Summary (Embedded in Brand Header) */}
          {showHero && (
            <div className="pt-2 pb-6 space-y-3.5">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#F5A623]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623]" />
                    <span>{phaseMeta.short} النشطة الآن</span>
                  </div>
                  <h1 className="text-[15px] font-bold text-white mt-1 leading-snug">
                    {phaseMeta.title}
                  </h1>
                </div>

                <div className="text-left shrink-0 tabular-nums">
                  <div className="text-2xl font-bold leading-none text-white">
                    {progressPct}
                    <span className="text-sm font-medium text-[#F5A623] mr-0.5">
                      %
                    </span>
                  </div>
                  <p className="text-[11px] text-white/70 mt-1">
                    {evaluatedCount} من {activeList.length}
                  </p>
                </div>
              </div>

              {/* Sleek Gold-on-Navy Progress Bar */}
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F5A623] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 pt-4">
        {!data ? (
          <div className="py-20 flex flex-col items-center gap-3 text-slate-500 text-sm">
            <Loader2 className="w-7 h-7 animate-spin text-[#004691]" />
            <span>جارٍ مزامنة بيانات الطلاب...</span>
          </div>
        ) : isMonitor ? (
          <MonitorView
            settings={data.settings}
            monitorStats={data.monitorStats || []}
          />
        ) : selectedProfile ? (
          <StudentProfileView
            student={
              data.students.find(
                (s) => s.Student_ID === selectedProfile.Student_ID,
              ) || selectedProfile
            }
            teacherName={teacherMap[selectedProfile.Teacher_ID] || "—"}
            evaluations={data.evaluations || []}
            course={(data.courses || []).find(
              (c) => c.Student_ID === selectedProfile.Student_ID,
            )}
            activePhase={activePhase}
            onBack={() => setSelectedProfile(null)}
            onEditStudent={(s) => setStudentModal({ student: s })}
            onEvaluate={(s, p) => setEvalTarget({ student: s, phase: p })}
          />
        ) : tab === "admin" && isAdmin ? (
          <AdminView
            settings={data.settings}
            teachers={data.teachers}
            students={data.students}
            evaluations={data.evaluations}
            courses={data.courses}
            onUpdateSettings={async (payload) => {
              await api.updateSettings(auth, payload);
              await fetchAll(session);
              showToast("تم تحديث إعدادات المنصة");
            }}
            onOpenStudent={(s) => {
              setSelectedProfile(s);
              setTab("students");
            }}
          />
        ) : (
          <div className="space-y-3.5 pb-24">
            {/* Search & Teacher Select */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث باسم الطالب..."
                  className="w-full h-11 pr-10 pl-3 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#004691]"
                />
              </div>
              {isAdmin && (
                <select
                  value={teacherFilter}
                  onChange={(e) => setTeacherFilter(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 max-w-36 focus:outline-none focus:border-[#004691]"
                >
                  <option value="all">كل الأساتذة</option>
                  {(data?.teachers || [])
                    .filter((t) => t.Role === "Teacher")
                    .map((t) => (
                      <option key={t.Teacher_ID} value={t.Teacher_ID}>
                        {t.Teacher_Name}
                      </option>
                    ))}
                </select>
              )}
            </div>

            {/* Underline Filter Tabs (No Floating Pills) */}
            <div className="flex items-center gap-5 border-b border-slate-200 overflow-x-auto no-scrollbar px-1">
              {[
                ["all", "الكل", filterCounts.all],
                ["pending", "بانتظار التقييم", filterCounts.pending],
                ["done", "تم التقييم", filterCounts.done],
                ["alert", "تنبيهات", filterCounts.alert],
              ].map(([k, label, count]) => {
                const active = filter === k;
                return (
                  <button
                    key={k}
                    onClick={() => setFilter(k)}
                    className={`relative pb-2.5 pt-1 text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                      active
                        ? "text-[#004691]"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active
                          ? "text-[#004691] font-bold"
                          : k === "alert" && count > 0
                            ? "text-red-600 font-bold"
                            : "text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                    {active && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#004691] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Unified Editorial Students List */}
            {filteredStudents.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
                لا يوجد طلاب مطابقون للبحث الحالي.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                {filteredStudents.map((student) => {
                  const info = getStudentPhaseInfo(student);
                  const lowJuz = Number(student.Initial_Juz_Count) < 5;

                  return (
                    <div
                      key={student.Student_ID}
                      onClick={() => setSelectedProfile(student)}
                      className="p-4 hover:bg-slate-50/80 active:bg-slate-50 transition cursor-pointer flex items-center gap-3.5"
                    >
                      {/* Monogram Avatar with Minimal Status Dot */}
                      <div className="relative shrink-0">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold tracking-tight ${
                            info.hasAlert
                              ? "bg-red-50 text-red-700"
                              : info.done
                                ? "bg-[#004691] text-white"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {getInitials(student.Full_Name)}
                        </div>
                        <span
                          title={
                            info.hasAlert
                              ? "تنبيه متابعة"
                              : info.done
                                ? "تم التقييم"
                                : "بانتظار التقييم"
                          }
                          className={`absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                            info.hasAlert
                              ? "bg-red-600"
                              : info.done
                                ? "bg-[#F5A623]"
                                : "bg-slate-300"
                          }`}
                        />
                      </div>

                      {/* Main Info + 6-Phase Micro Tracker */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-[15px] font-bold text-slate-900 truncate">
                            {student.Full_Name}
                          </h3>
                          {info.hasAlert && (
                            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                          )}
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {student.Academic_Level}
                          {isAdmin
                            ? ` · ${teacherMap[student.Teacher_ID] || ""}`
                            : ""}
                          {" · "}
                          <span
                            className={
                              lowJuz ? "text-amber-700 font-semibold" : ""
                            }
                          >
                            {student.Initial_Juz_Count} أجزاء
                          </span>
                        </p>

                        {/* 6-Phase Micro Progress Bars */}
                        <div
                          className="flex items-center gap-1 mt-2.5 max-w-36"
                          title="تقدم الطالب عبر المراحل الست"
                        >
                          {[1, 2, 3, 4, 5, 6].map((p) => {
                            const isDone = info.completedPhases.has(p);
                            const isCurrent = p === activePhase;
                            return (
                              <span
                                key={p}
                                className={`h-1 flex-1 rounded-full transition-colors ${
                                  isDone
                                    ? p === 6
                                      ? "bg-[#F5A623]"
                                      : "bg-[#004691]"
                                    : isCurrent
                                      ? "bg-[#004691]/30"
                                      : "bg-slate-200"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Single Compact Action + Chevron */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEvalTarget({ student, phase: activePhase });
                          }}
                          className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition active:scale-[0.97] ${
                            info.done
                              ? "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                              : "bg-[#004691] text-white hover:bg-[#003570]"
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>
                            {info.done ? "تعديل" : `تقييم م${activePhase}`}
                          </span>
                        </button>
                        <ChevronLeft className="w-4 h-4 text-slate-300" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar with Top Indicator */}
      {!selectedProfile && !isMonitor && data && (
        <nav className="no-print fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200">
          <div className="max-w-lg mx-auto h-16 px-4 flex items-center justify-around">
            <button
              onClick={() => setTab("students")}
              className={`relative h-full flex flex-col items-center justify-center gap-1 text-xs font-semibold px-5 transition ${
                tab === "students"
                  ? "text-[#004691]"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {tab === "students" && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-[#004691] rounded-b-full" />
              )}
              <Users className="w-5 h-5" />
              <span>الطلاب</span>
            </button>

            {canAddStudent && (
              <button
                onClick={() => setStudentModal({ student: null })}
                className="h-full flex flex-col items-center justify-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#004691] px-5 transition"
              >
                <UserPlus className="w-5 h-5" />
                <span>إضافة طالب</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setTab("admin")}
                className={`relative h-full flex flex-col items-center justify-center gap-1 text-xs font-semibold px-5 transition ${
                  tab === "admin"
                    ? "text-[#004691]"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab === "admin" && (
                  <span className="absolute top-0 inset-x-4 h-0.5 bg-[#004691] rounded-b-full" />
                )}
                <Shield className="w-5 h-5" />
                <span>الإدارة</span>
              </button>
            )}
          </div>
        </nav>
      )}

      {/* Modals */}
      {evalTarget && (
        <EvaluationModal
          student={evalTarget.student}
          initialPhase={evalTarget.phase}
          evaluations={data?.evaluations || []}
          course={(data?.courses || []).find(
            (c) => c.Student_ID === evalTarget.student.Student_ID,
          )}
          onClose={() => setEvalTarget(null)}
          onSaveEval={async (payload) => {
            await api.upsertEvaluation(auth, payload);
            await fetchAll(session);
            showToast("تم حفظ التقييم الدوري بنجاح");
          }}
          onSaveCourse={async (payload) => {
            await api.upsertCourse(auth, payload);
            await fetchAll(session);
            showToast("تم حفظ تقييم دورة المشرفين بنجاح");
          }}
        />
      )}

      {studentModal && (
        <StudentFormModal
          student={studentModal.student}
          user={data.user}
          teachers={data.teachers}
          onClose={() => setStudentModal(null)}
          onSave={async (payload) => {
            await api.upsertStudent(auth, payload);
            await fetchAll(session);
            showToast(
              studentModal.student
                ? "تم تحديث بيانات الطالب"
                : "تمت إضافة الطالب بنجاح",
            );
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`no-print fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-md border ${
            toast.type === "error"
              ? "bg-red-700 text-white border-red-800"
              : "bg-slate-900 text-white border-slate-800"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
