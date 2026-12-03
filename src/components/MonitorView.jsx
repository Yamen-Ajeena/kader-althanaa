import { useState } from 'react';
import { CheckCircle2, Clock, Users, Layers, ChevronDown } from 'lucide-react';
import { PHASES, getPhaseMeta } from '../constants';

export default function MonitorView({ settings, monitorStats = [] }) {
  const activePhase = Number(settings?.Active_Phase) || 1;
  const [selectedPhase, setSelectedPhase] = useState(activePhase);
  const [expandedTeachers, setExpandedTeachers] = useState({});

  const toggleTeacher = (teacherId) => {
    setExpandedTeachers((prev) => ({
      ...prev,
      [teacherId]: !prev[teacherId],
    }));
  };

  const totalTeachers = monitorStats.length;
  const teachersWithStudents = monitorStats.filter((t) => t.hasStudents).length;
  const totalStudents = monitorStats.reduce((sum, t) => sum + t.totalStudents, 0);
  const evaluatedInSelected = monitorStats.reduce(
    (sum, t) => sum + (Number(t.phases?.[selectedPhase]) || 0),
    0
  );
  const overallPct = totalStudents ? Math.round((evaluatedInSelected / totalStudents) * 100) : 0;
  const phaseMeta = getPhaseMeta(selectedPhase);

  return (
    <div className="space-y-4 pb-10">
      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="w-4 h-4 text-[#004691]" />
            <span>تنزيل أسماء الطلاب</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-2xl font-bold text-slate-900">{teachersWithStudents}</span>
            <span className="text-xs font-medium text-slate-400">من {totalTeachers} أستاذ</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            إجمالي الطلاب المسجّلين: <strong className="text-slate-700">{totalStudents}</strong>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Layers className="w-4 h-4 text-[#F5A623]" />
            <span>إنجاز {phaseMeta.short}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1 tabular-nums">
            <span className="text-2xl font-bold text-[#004691]">{overallPct}%</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {evaluatedInSelected} من {totalStudents} تقييم
          </p>
        </div>
      </div>

      {/* Phase Selector */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">استعراض تقييمات المراحل</span>
          <span className="text-[11px] text-[#004691] font-semibold">
            النشطة حالياً: م{activePhase}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {PHASES.map((p) => {
            const active = selectedPhase === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPhase(p.id)}
                className={`h-9 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-[#004691] text-white border-[#004691]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                م{p.id}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500">{phaseMeta.title}</p>
      </div>

      {/* Teachers Monitoring Accordion List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {monitorStats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            لا يوجد أساتذة مسجّلون بعد.
          </div>
        ) : (
          monitorStats.map((t) => {
            const doneSelected = Number(t.phases?.[selectedPhase]) || 0;
            const pct = t.totalStudents ? Math.round((doneSelected / t.totalStudents) * 100) : 0;
            const isExpanded = Boolean(expandedTeachers[t.Teacher_ID]);
            const teacherStudents = t.students || [];

            return (
              <div key={t.Teacher_ID} className="transition">
                {/* Teacher Header (Clickable to expand/collapse) */}
                <div
                  onClick={() => t.hasStudents && toggleTeacher(t.Teacher_ID)}
                  className={`p-4 space-y-3 ${
                    t.hasStudents ? 'cursor-pointer hover:bg-slate-50/70 active:bg-slate-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {t.Teacher_Name}
                        </h3>
                        {t.hasStudents && (
                          <span className="text-[11px] text-[#004691] font-medium">
                            {isExpanded ? '(إخفاء الطلاب)' : '(عرض الطلاب)'}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-xs">
                        {t.hasStudents ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>تم تنزيل الأسماء ({t.totalStudents} طلاب)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>لم ينزّل أسماء طلاب بعد</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {t.hasStudents && (
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-left tabular-nums">
                          <span className="text-sm font-bold text-[#004691]">{pct}%</span>
                          <p className="text-[11px] text-slate-400">
                            {doneSelected} / {t.totalStudents}
                          </p>
                        </div>
                        <div
                          className={`w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 bg-[#004691]/10 text-[#004691]' : ''
                          }`}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress Bar + 6-Phase Overview */}
                  {t.hasStudents && (
                    <>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#004691] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-6 gap-1.5 pt-0.5">
                        {[1, 2, 3, 4, 5, 6].map((p) => {
                          const count = Number(t.phases?.[p]) || 0;
                          const complete = count >= t.totalStudents && t.totalStudents > 0;
                          const partial = count > 0 && count < t.totalStudents;
                          const isSelected = p === selectedPhase;

                          return (
                            <div
                              key={p}
                              className={`rounded-lg py-1.5 px-1 text-center border tabular-nums ${
                                isSelected ? 'ring-1 ring-[#004691]' : ''
                              } ${
                                complete
                                  ? 'bg-[#004691] text-white border-[#004691]'
                                  : partial
                                  ? 'bg-[#FFF8E7] text-[#9A6300] border-[#F5A623]/40'
                                  : 'bg-slate-50 text-slate-400 border-slate-200/70'
                              }`}
                            >
                              <div className="text-[10px] font-medium opacity-80">م{p}</div>
                              <div className="text-[11px] font-bold">
                                {count}/{t.totalStudents}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* Expanded Students List (Name + Phase Completion Badges Only) */}
                {t.hasStudents && isExpanded && (
                  <div className="bg-slate-50/90 border-t border-slate-100 px-4 py-3 space-y-2">
                    <p className="text-[11px] font-semibold text-slate-500">
                      قائمة طلاب الحلقة وإنجاز المراحل:
                    </p>

                    <div className="divide-y divide-slate-200/70 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                      {teacherStudents.map((st, idx) => {
                        const completedSet = new Set((st.completedPhases || []).map(Number));
                        return (
                          <div
                            key={st.Student_ID || idx}
                            className="px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {st.Full_Name}
                            </span>

                            <div className="flex items-center gap-1 shrink-0 tabular-nums">
                              {[1, 2, 3, 4, 5, 6].map((p) => {
                                const done = completedSet.has(p);
                                const isCurrent = p === selectedPhase;
                                return (
                                  <span
                                    key={p}
                                    title={done ? `أتمّ المرحلة ${p}` : `لم يُقيَّم في المرحلة ${p}`}
                                    className={`w-6 h-6 rounded-md text-[10px] font-bold flex items-center justify-center border ${
                                      isCurrent ? 'ring-1 ring-[#004691]' : ''
                                    } ${
                                      done
                                        ? p === 6
                                          ? 'bg-[#F5A623] text-slate-950 border-[#F5A623]'
                                          : 'bg-[#004691] text-white border-[#004691]'
                                        : 'bg-slate-50 text-slate-400 border-slate-200'
                                    }`}
                                  >
                                    م{p}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}