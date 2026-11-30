import { useState } from "react";
import {
  Sliders,
  AlertTriangle,
  Users,
  Loader2,
  ChevronLeft,
} from "lucide-react";
import { PHASES } from "../constants";

export default function AdminView({
  settings,
  teachers,
  students,
  evaluations,
  courses,
  onUpdateSettings,
  onOpenStudent,
}) {
  const [saving, setSaving] = useState(false);
  const activePhase = Number(settings.Active_Phase) || 1;

  const handlePhaseChange = async (newPhase) => {
    setSaving(true);
    try {
      await onUpdateSettings({ Active_Phase: newPhase });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAdd = async () => {
    setSaving(true);
    try {
      await onUpdateSettings({
        Allow_Teacher_Add_Student: !settings.Allow_Teacher_Add_Student,
      });
    } finally {
      setSaving(false);
    }
  };

  // قائمة الإنذار المبكر (منقطع أو يحتاج تنسيق الإدارة في المرحلة النشطة أو آخر تقييم)
  const alerts = students
    .map((s) => {
      const ev = evaluations.find(
        (e) => e.Student_ID === s.Student_ID && Number(e.Phase) === activePhase,
      );
      if (!ev) return null;
      const flagged =
        ev.Needs_Admin_Action === "نعم" ||
        ev.Lesson_Commitment === "منقطع" ||
        ev.Quran_Continuity === "منقطع";
      return flagged ? { student: s, eval: ev } : null;
    })
    .filter(Boolean);

  // نسب إنجاز الأساتذة
  const teacherStats = teachers
    .filter(
      (t) =>
        t.Role === "Teacher" ||
        students.some(
          (s) => s.Teacher_ID === t.Teacher_ID && s.Status === "نشط",
        ),
    )
    .map((t) => {
      const list = students.filter(
        (s) => s.Teacher_ID === t.Teacher_ID && s.Status === "نشط",
      );
      const done = list.filter((s) =>
        activePhase <= 5
          ? evaluations.some(
              (e) =>
                e.Student_ID === s.Student_ID &&
                Number(e.Phase) === activePhase,
            )
          : courses.some((c) => c.Student_ID === s.Student_ID),
      ).length;
      return { teacher: t, total: list.length, done };
    });

  return (
    <div className="space-y-4 pb-24">
      {/* Phase & Permissions Control */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Sliders className="w-4 h-4 text-[#0052A5]" />
            <span>إعدادات المرحلة النشطة</span>
          </div>
          {saving && (
            <Loader2 className="w-4 h-4 animate-spin text-[#0052A5]" />
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PHASES.map((p) => {
            const active = activePhase === p.id;
            return (
              <button
                key={p.id}
                disabled={saving}
                onClick={() => handlePhaseChange(p.id)}
                className={`text-right px-3.5 py-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
                  active
                    ? "bg-[#EEF4FB] border-[#0052A5] text-[#003B7A] font-bold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>
                  {p.short} — {p.title}
                </span>
                {active && (
                  <span className="px-2 py-0.5 rounded-full bg-[#0052A5] text-white text-[10px]">
                    نشطة
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              السماح للأساتذة بإضافة طلاب جدد
            </p>
            <p className="text-xs text-slate-500">
              أغلقها بعد انتهاء فترة الترشيح
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleToggleAdd}
            className={`w-12 h-7 rounded-full transition relative shrink-0 ${
              settings.Allow_Teacher_Add_Student
                ? "bg-[#0052A5]"
                : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${
                settings.Allow_Teacher_Add_Student ? "left-1" : "left-6"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Early Warning Alerts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>قائمة الإنذار المبكر (م{activePhase})</span>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700">
            {alerts.length}
          </span>
        </div>

        {alerts.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            لا توجد حالات انقطاع أو تنبيهات في المرحلة الحالية.
          </p>
        ) : (
          <div className="space-y-2">
            {alerts.map(({ student, eval: ev }) => (
              <button
                key={student.Student_ID}
                onClick={() => onOpenStudent(student)}
                className="w-full text-right rounded-xl border border-red-200 bg-red-50/40 p-3 flex items-center justify-between gap-2 hover:bg-red-50"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {student.Full_Name}
                  </p>
                  <p className="text-xs text-red-700 mt-0.5">
                    الدرس: {ev.Lesson_Commitment} • القرآن:{" "}
                    {ev.Quran_Continuity}
                    {ev.Needs_Admin_Action === "نعم" ? " • طلب تنسيق" : ""}
                  </p>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Teachers Completion */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <Users className="w-4 h-4 text-[#0052A5]" />
          <span>نسبة إنجاز الأساتذة في المرحلة {activePhase}</span>
        </div>
        <div className="space-y-3">
          {teacherStats.map(({ teacher, total, done }) => {
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <div key={teacher.Teacher_ID} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {teacher.Teacher_Name}
                  </span>
                  <span className="text-slate-500 font-medium">
                    {done} / {total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0052A5] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
