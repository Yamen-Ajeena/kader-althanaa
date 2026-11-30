import { ArrowRight, Printer, Edit3, ClipboardCheck } from 'lucide-react';
import { getPhaseMeta, isCourseMandatory } from '../constants';

export default function StudentProfileView({
  student,
  teacherName,
  evaluations,
  course,
  activePhase,
  onBack,
  onEditStudent,
  onEvaluate,
}) {
  const studentEvals = evaluations
    .filter((e) => e.Student_ID === student.Student_ID)
    .sort((a, b) => Number(a.Phase) - Number(b.Phase));

  const criteria = [
    ['عدد الأجزاء (الأساس)', `${student.Initial_Juz_Count} أجزاء`],
    ['اختبار لجنة القرآن', student.Quran_Committee_Exam],
    ['مفردات عمّ وتبارك', student.Vocab_Amma_Tabarak],
    ['الأوقاف — الفقه', student.Awqaf_Fiqh],
    ['الأوقاف — السيرة', student.Awqaf_Seerah],
    ['شهادة أستاذ الحلقة', student.Teacher_Recommendation],
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* Action Bar */}
      <div className="no-print flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#0052A5] py-1.5"
        >
          <ArrowRight className="w-4 h-4" />
          <span>عودة للقائمة</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onEditStudent(student)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>تعديل البطاقة</span>
          </button>
          <button
            onClick={() => window.print()}
            className="h-9 px-3 rounded-xl bg-[#0052A5] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#003B7A]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>كشف PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Official Card */}
      <div className="print-container bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {/* Official Report Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-4 bg-[#F7F8FA]/70">
          <div>
            <p className="text-xs font-bold text-[#0052A5]">جامع الثناء • خطة تأهيل الكادر</p>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{student.Full_Name}</h2>
            <p className="text-xs text-slate-600 mt-1">
              {student.Academic_Level} • أستاذ الحلقة: {teacherName} • الرقم: {student.Student_ID}
            </p>
          </div>
          <img
            src="/logo.png"
            alt="جامع الثناء"
            className="h-14 w-auto object-contain shrink-0"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>

        {/* Foundational Thresholds */}
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">
            البطاقة التأسيسية والعتبات
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {criteria.map(([label, val]) => (
              <div key={label} className="rounded-xl border border-slate-200/80 bg-[#F7F8FA] p-3">
                <p className="text-[11px] text-slate-500">{label}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{val || '—'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Periodic Timeline */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-500">التقييمات الدورية (المراحل 1–5)</h3>
            <button
              onClick={() => onEvaluate(student, activePhase)}
              className="no-print text-xs font-semibold text-[#0052A5] inline-flex items-center gap-1 hover:underline"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>تقييم المرحلة الحالية</span>
            </button>
          </div>

          {studentEvals.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">لا توجد تقييمات مسجلة بعد.</p>
          ) : (
            <div className="space-y-3">
              {studentEvals.map((ev) => {
                const meta = getPhaseMeta(ev.Phase);
                return (
                  <div
                    key={ev.Eval_Key}
                    className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0052A5]">
                        {meta.short}: {meta.title}
                      </span>
                      <span className="text-slate-400">{ev.Updated_At}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                        الدرس: {ev.Lesson_Commitment}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                        القرآن: {ev.Quran_Continuity}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#FFF8E7] text-[#9A6300] font-semibold">
                        القيم والسلوك: {ev.Behavior_Values_Score}/5
                      </span>
                      {ev.Needs_Admin_Action === 'نعم' && (
                        <span className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 font-semibold">
                          يحتاج تنسيق الإدارة
                        </span>
                      )}
                    </div>
                    {ev.Quran_Progress && (
                      <p className="text-slate-700"><strong>التقدم القرآني:</strong> {ev.Quran_Progress}</p>
                    )}
                    {ev.Academic_Or_Break_Perf && (
                      <p className="text-slate-700">
                        <strong>{Number(ev.Phase) === 3 ? 'أداء العطلة:' : 'الأداء الدراسي:'}</strong>{' '}
                        {ev.Academic_Or_Break_Perf}
                      </p>
                    )}
                    {ev.Strengths_Notes && (
                      <p className="text-emerald-800"><strong>نقاط القوة:</strong> {ev.Strengths_Notes}</p>
                    )}
                    {ev.Obstacles_Notes && ev.Obstacles_Notes !== 'لا يوجد' && (
                      <p className="text-red-700"><strong>المعوقات:</strong> {ev.Obstacles_Notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Phase 6: Supervisors Course */}
        <div className="p-5">
          <h3 className="text-xs font-bold text-slate-500 mb-3">
            المرحلة السادسة: دورة إعداد المشرفين ({isCourseMandatory(student.Academic_Level) ? 'إلزامي' : 'مندوب'})
          </h3>
          {!course ? (
            <p className="text-sm text-slate-400">لم تُسجّل بيانات الدورة بعد.</p>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-[#F7F8FA] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">الحضور: {course.Attendance_Status}</span>
                <span className="px-2.5 py-1 rounded-full bg-[#0052A5] text-white font-bold">
                  {course.Final_Decision}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <div>الرؤية: <strong>{course.Score_Vision}/5</strong></div>
                <div>تعليم التلاوة: <strong>{course.Score_Quran_Teaching}/5</strong></div>
                <div>التحضير: <strong>{course.Score_Lesson_Prep}/5</strong></div>
                <div>الإلقاء: <strong>{course.Score_Delivery}/5</strong></div>
              </div>
              {course.Notes && <p className="text-slate-700 pt-1"><strong>ملاحظات:</strong> {course.Notes}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}