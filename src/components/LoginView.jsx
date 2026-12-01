import { useEffect, useState } from 'react';
import { Lock, User, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function LoginView({ onLoginSuccess }) {
  const [teachers, setTeachers] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [teacherId, setTeacherId] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getPublicInit()
      .then((res) => {
        setTeachers(res.teachers || []);
        if (res.teachers?.length) setTeacherId(res.teachers[0].Teacher_ID);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingInit(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teacherId || !pin.trim()) {
      setError('يرجى اختيار الاسم وإدخال الرمز السري');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login(teacherId, pin.trim());
      onLoginSuccess({ teacherId, pin: pin.trim(), user: res.user });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col justify-center px-5 py-10 bg-[#F7F8FA]">
      <div className="w-full max-w-sm mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="h-1.5 w-full bg-[#0052A5] flex">
            <div className="w-1/4 bg-[#F5A623]" />
          </div>

          <div className="p-6 sm:p-7">
            <div className="flex flex-col items-center text-center mb-7">
              <img
                src="/logo.png"
                alt="جامع الثناء"
                className="h-24 w-auto object-contain mb-3"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                منصة تأهيل الكادر
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                نظام المتابعة الدورية للطلاب المرشحين
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-3.5 py-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {loadingInit ? (
              <div className="py-10 flex flex-col items-center gap-2 text-slate-500 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-[#0052A5]" />
                <span>جارٍ تحميل قائمة الأساتذة...</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    الأستاذ / المشرف
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={teacherId}
                      onChange={(e) => setTeacherId(e.target.value)}
                      className="w-full h-12 pr-10 pl-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:border-[#0052A5] focus:ring-2 focus:ring-[#0052A5]/15"
                    >
                      {teachers.map((t) => (
                        <option key={t.Teacher_ID} value={t.Teacher_ID}>
                          {t.Teacher_Name} {t.Role === 'Admin' ? '(إدارة)' : t.Role === 'Monitor' ? '(مراقب)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    الرمز السري (PIN)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="current-password"
                      placeholder="أدخل الرمز السري"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="w-full h-12 pr-10 pl-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm tracking-widest focus:outline-none focus:border-[#0052A5] focus:ring-2 focus:ring-[#0052A5]/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 mt-2 rounded-xl bg-[#0052A5] hover:bg-[#003B7A] active:scale-[0.99] text-white font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>دخول إلى المنصة</span>
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          جامع الثناء — إدارة الحلقات والكادر
        </p>
      </div>
    </div>
  );
}