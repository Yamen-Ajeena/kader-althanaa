import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import {
  ACADEMIC_LEVELS,
  QURAN_EXAMS,
  VOCAB_STATUSES,
  AWQAF_STATUSES,
  RECOMMENDATIONS,
  STUDENT_STATUSES,
} from '../constants';

export default function StudentFormModal({ student, user, teachers, onClose, onSave }) {
  const isEdit = Boolean(student);
  const isAdmin = user.Role === 'Admin';
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    Student_ID: student?.Student_ID || '',
    Full_Name: student?.Full_Name || '',
    Teacher_ID: student?.Teacher_ID || (isAdmin ? teachers.find((t) => t.Role === 'Teacher')?.Teacher_ID || user.Teacher_ID : user.Teacher_ID),
    Academic_Level: student?.Academic_Level || 'ثانوي',
    Initial_Juz_Count: student?.Initial_Juz_Count ?? 5,
    Quran_Committee_Exam: student?.Quran_Committee_Exam || 'لم يُختبر',
    Vocab_Amma_Tabarak: student?.Vocab_Amma_Tabarak || 'لم يبدأ',
    Awqaf_Fiqh: student?.Awqaf_Fiqh || 'مؤجل',
    Awqaf_Seerah: student?.Awqaf_Seerah || 'مؤجل',
    Teacher_Recommendation: student?.Teacher_Recommendation || 'مزكّى',
    Status: student?.Status || 'نشط',
  });

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.Full_Name.trim()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-lg max-h-[92dvh] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {isEdit ? 'تحديث البطاقة التأسيسية' : 'ترشيح طالب جديد للتأهيل'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">الاسم الثلاثي</label>
            <input
              required
              type="text"
              value={form.Full_Name}
              onChange={(e) => setField('Full_Name', e.target.value)}
              placeholder="اسم الطالب الكامل"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0052A5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">المرحلة الدراسية</label>
              <select
                value={form.Academic_Level}
                onChange={(e) => setField('Academic_Level', e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {ACADEMIC_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">الأجزاء المحفوظة</label>
              <input
                type="number"
                min={0}
                max={30}
                step="0.5"
                value={form.Initial_Juz_Count}
                onChange={(e) => setField('Initial_Juz_Count', e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
              />
              {Number(form.Initial_Juz_Count) < 5 && (
                <p className="text-[11px] text-amber-700 mt-1">الحد الموصى به في الخطة 5 أجزاء فأكثر</p>
              )}
            </div>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">أستاذ الحلقة المسؤول</label>
              <select
                value={form.Teacher_ID}
                onChange={(e) => setField('Teacher_ID', e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {teachers.map((t) => (
                  <option key={t.Teacher_ID} value={t.Teacher_ID}>{t.Teacher_Name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-[#0052A5] mb-3">عتبات المحور القرآني والعلمي والتربوي</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">اختبار لجنة القرآن</label>
                <select
                  value={form.Quran_Committee_Exam}
                  onChange={(e) => setField('Quran_Committee_Exam', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {QURAN_EXAMS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">مفردات عمّ وتبارك</label>
                <select
                  value={form.Vocab_Amma_Tabarak}
                  onChange={(e) => setField('Vocab_Amma_Tabarak', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {VOCAB_STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">الأوقاف — الفقه</label>
                <select
                  value={form.Awqaf_Fiqh}
                  onChange={(e) => setField('Awqaf_Fiqh', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {AWQAF_STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">الأوقاف — السيرة</label>
                <select
                  value={form.Awqaf_Seerah}
                  onChange={(e) => setField('Awqaf_Seerah', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {AWQAF_STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">شهادة أستاذ الحلقة</label>
                <select
                  value={form.Teacher_Recommendation}
                  onChange={(e) => setField('Teacher_Recommendation', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {RECOMMENDATIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">حالة الطالب</label>
                <select
                  value={form.Status}
                  onChange={(e) => setField('Status', e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {STUDENT_STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-xl bg-[#0052A5] hover:bg-[#003B7A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isEdit ? 'حفظ التعديلات' : 'إضافة الطالب للقائمة'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}