import { useState } from 'react';
import { X, History, Loader2, Check, AlertTriangle, Award } from 'lucide-react';
import {
  PHASES,
  COMMITMENT_OPTIONS,
  CONTINUITY_OPTIONS,
  ATTENDANCE_OPTIONS,
  FINAL_DECISIONS,
  isCourseMandatory,
  getPhaseMeta,
} from '../constants';

function Segmented({ options, value, onChange, toneMap = {} }) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = value === opt;
        const activeClass = toneMap[opt] || 'bg-[#0052A5] text-white border-[#0052A5]';
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`h-11 px-2 rounded-xl border text-xs sm:text-sm font-semibold transition active:scale-[0.98] ${
              active
                ? activeClass
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function ScoreRow({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-700 font-medium">{label}</span>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = Number(value) === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`w-9 h-9 rounded-lg text-sm font-bold border transition ${
                active
                  ? 'bg-[#F5A623] text-slate-950 border-[#E09212]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function EvaluationModal({
  student,
  initialPhase,
  evaluations,
  course,
  onClose,
  onSaveEval,
  onSaveCourse,
}) {
  const getEvalDefaults = (targetPhase) => {
    const found = evaluations.find(
      (e) => e.Student_ID === student.Student_ID && Number(e.Phase) === targetPhase
    );
    return {
      Lesson_Commitment: found?.Lesson_Commitment || 'ملتزم',
      Quran_Continuity: found?.Quran_Continuity || 'مستمر',
      Quran_Progress: found?.Quran_Progress || '',
      Academic_Or_Break_Perf: found?.Academic_Or_Break_Perf || '',
      Behavior_Values_Score: Number(found?.Behavior_Values_Score) || 5,
      Strengths_Notes: found?.Strengths_Notes || '',
      Obstacles_Notes: found?.Obstacles_Notes || '',
      Needs_Admin_Action: found?.Needs_Admin_Action || 'لا',
    };
  };

  const getCourseDefaults = () => ({
    Attendance_Status: course?.Attendance_Status || 'حضور كامل',
    Score_Vision: Number(course?.Score_Vision) || 4,
    Score_Quran_Teaching: Number(course?.Score_Quran_Teaching) || 4,
    Score_Lesson_Prep: Number(course?.Score_Lesson_Prep) || 4,
    Score_Delivery: Number(course?.Score_Delivery) || 4,
    Final_Decision: course?.Final_Decision || 'مشرف مساعد',
    Notes: course?.Notes || '',
  });

  const [phase, setPhase] = useState(Number(initialPhase) || 1);
  const [saving, setSaving] = useState(false);

  const existingEval = evaluations.find(
    (e) => e.Student_ID === student.Student_ID && Number(e.Phase) === phase
  );
  const prevEval =
    phase > 1 && phase <= 5
      ? evaluations.find(
          (e) => e.Student_ID === student.Student_ID && Number(e.Phase) === phase - 1
        )
      : null;

  const [evalForm, setEvalForm] = useState(() => getEvalDefaults(Number(initialPhase) || 1));
  const [courseForm, setCourseForm] = useState(() => getCourseDefaults());

  const handlePhaseChange = (newPhase) => {
    setPhase(newPhase);
    if (newPhase <= 5) {
      setEvalForm(getEvalDefaults(newPhase));
    } else {
      setCourseForm(getCourseDefaults());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (phase <= 5) {
        await onSaveEval({ Student_ID: student.Student_ID, Phase: phase, ...evalForm });
      } else {
        await onSaveCourse({ Student_ID: student.Student_ID, ...courseForm });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const mandatory = isCourseMandatory(student.Academic_Level);
  const phaseMeta = getPhaseMeta(phase);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-lg max-h-[92dvh] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              {student.Full_Name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {phaseMeta.short} — {phaseMeta.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Phase Switcher */}
        <div className="px-5 py-2.5 bg-[#F7F8FA] border-b border-slate-200 flex gap-1.5 overflow-x-auto shrink-0">
          {PHASES.map((p) => {
            const active = phase === p.id;
            const done =
              p.id <= 5
                ? evaluations.some(
                    (e) => e.Student_ID === student.Student_ID && Number(e.Phase) === p.id
                  )
                : Boolean(course);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePhaseChange(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition flex items-center gap-1 ${
                  active
                    ? 'bg-[#0052A5] text-white border-[#0052A5]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>م{p.id}</span>
                {done && (
                  <Check
                    className={`w-3.5 h-3.5 ${active ? 'text-[#F5A623]' : 'text-emerald-600'}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1">
          {phase <= 5 ? (
            <>
              {prevEval && (
                <div className="rounded-xl bg-[#FFFBF0] border border-[#F5A623]/40 border-r-4 border-r-[#F5A623] p-3.5 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#9A6300]">
                    <History className="w-3.5 h-3.5" />
                    <span>خلاصة المرحلة السابقة (م{phase - 1})</span>
                  </div>
                  <p className="text-slate-700">
                    الالتزام: <strong>{prevEval.Lesson_Commitment}</strong> • القرآن:{' '}
                    <strong>{prevEval.Quran_Progress || prevEval.Quran_Continuity}</strong>
                  </p>
                  {prevEval.Obstacles_Notes && prevEval.Obstacles_Notes !== 'لا يوجد' && (
                    <p className="text-red-700">معوقات سابقة: {prevEval.Obstacles_Notes}</p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  الالتزام بالدرس المسجدي
                </label>
                <Segmented
                  options={COMMITMENT_OPTIONS}
                  value={evalForm.Lesson_Commitment}
                  onChange={(v) => setEvalForm((f) => ({ ...f, Lesson_Commitment: v }))}
                  toneMap={{
                    ملتزم: 'bg-emerald-700 text-white border-emerald-700',
                    متذبذب: 'bg-amber-600 text-white border-amber-600',
                    منقطع: 'bg-red-700 text-white border-red-700',
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  الاستمرارية في الحفظ والتسميع القرآني
                </label>
                <Segmented
                  options={CONTINUITY_OPTIONS}
                  value={evalForm.Quran_Continuity}
                  onChange={(v) => setEvalForm((f) => ({ ...f, Quran_Continuity: v }))}
                  toneMap={{
                    مستمر: 'bg-emerald-700 text-white border-emerald-700',
                    منقطع: 'bg-red-700 text-white border-red-700',
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  التقدم في الخطة القرآنية
                </label>
                <input
                  type="text"
                  placeholder="مثال: أتمّ حفظ نصف جزء بضبط جيد"
                  value={evalForm.Quran_Progress}
                  onChange={(e) => setEvalForm((f) => ({ ...f, Quran_Progress: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {phase === 3
                    ? 'تقييم أداء العطلة الانتصافية'
                    : 'الأداء الدراسي وعلامات المذاكرة / الامتحان'}
                </label>
                <input
                  type="text"
                  placeholder={
                    phase === 3
                      ? 'مثال: حضور مميز في الأنشطة والدورات المكثفة'
                      : 'مثال: ممتاز - معدل 92%'
                  }
                  value={evalForm.Academic_Or_Break_Perf}
                  onChange={(e) =>
                    setEvalForm((f) => ({ ...f, Academic_Or_Break_Perf: e.target.value }))
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F8FA] px-3.5 py-2">
                <ScoreRow
                  label="السلوك والقيم والسمت المسجدي (من 5)"
                  value={evalForm.Behavior_Values_Score}
                  onChange={(v) => setEvalForm((f) => ({ ...f, Behavior_Values_Score: v }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    ملاحظات تعزز التقدم (نقاط القوة)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="مبادرات، تميّز في الخلق أو الإلقاء..."
                    value={evalForm.Strengths_Notes}
                    onChange={(e) =>
                      setEvalForm((f) => ({ ...f, Strengths_Notes: e.target.value }))
                    }
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    معوقات أو ملاحظات تحتاج متابعة
                  </label>
                  <textarea
                    rows={2}
                    placeholder="أسباب التقصير أو أي عائق مؤثر..."
                    value={evalForm.Obstacles_Notes}
                    onChange={(e) =>
                      setEvalForm((f) => ({ ...f, Obstacles_Notes: e.target.value }))
                    }
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 bg-white">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-sm font-semibold text-slate-800">
                    هل يحتاج تنسيقاً وتدخلاً من الإدارة؟
                  </span>
                </div>
                <div className="w-28 shrink-0">
                  <Segmented
                    options={['لا', 'نعم']}
                    value={evalForm.Needs_Admin_Action}
                    onChange={(v) => setEvalForm((f) => ({ ...f, Needs_Admin_Action: v }))}
                    toneMap={{
                      نعم: 'bg-red-700 text-white border-red-700',
                      لا: 'bg-slate-800 text-white border-slate-800',
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className={`rounded-xl p-3.5 border flex items-center justify-between ${
                  mandatory
                    ? 'bg-[#EEF4FB] border-[#0052A5]/25 text-[#003B7A]'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>حكم الحضور ({student.Academic_Level})</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-current/20">
                  {mandatory ? 'حضور إلزامي' : 'حضور مندوب'}
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  حالة حضور الدورة
                </label>
                <Segmented
                  options={ATTENDANCE_OPTIONS}
                  value={courseForm.Attendance_Status}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Attendance_Status: v }))}
                  toneMap={{
                    'حضور كامل': 'bg-emerald-700 text-white border-emerald-700',
                    'حضور جزئي': 'bg-amber-600 text-white border-amber-600',
                    غياب: 'bg-red-700 text-white border-red-700',
                  }}
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F8FA] px-3.5 py-1">
                <ScoreRow
                  label="رؤية العمل المسجدي وأهدافها"
                  value={courseForm.Score_Vision}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Score_Vision: v }))}
                />
                <ScoreRow
                  label="مهارات تعليم تلاوة القرآن"
                  value={courseForm.Score_Quran_Teaching}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Score_Quran_Teaching: v }))}
                />
                <ScoreRow
                  label="تحضير الدروس"
                  value={courseForm.Score_Lesson_Prep}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Score_Lesson_Prep: v }))}
                />
                <ScoreRow
                  label="مهارة الإلقاء"
                  value={courseForm.Score_Delivery}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Score_Delivery: v }))}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  القرار النهائي بعد الدورة
                </label>
                <Segmented
                  options={FINAL_DECISIONS}
                  value={courseForm.Final_Decision}
                  onChange={(v) => setCourseForm((f) => ({ ...f, Final_Decision: v }))}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  ملاحظات المشرفين على الدورة
                </label>
                <textarea
                  rows={2}
                  value={courseForm.Notes}
                  onChange={(e) => setCourseForm((f) => ({ ...f, Notes: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
                />
              </div>
            </>
          )}

          <div className="pt-2 sticky bottom-0 bg-white">
            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-xl bg-[#0052A5] hover:bg-[#003B7A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {existingEval || (phase === 6 && course) ? 'تحديث التقييم' : 'حفظ التقييم'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}