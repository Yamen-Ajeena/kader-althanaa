const API_URL = import.meta.env.VITE_API_URL;

async function postAction(action, auth = {}, payload = {}) {
  if (!API_URL) {
    throw new Error('لم يتم ضبط رابط الخادم VITE_API_URL في ملف .env');
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, auth, payload }),
  });

  if (!response.ok) {
    throw new Error('تعذّر الاتصال بالخادم، يرجى المحاولة مجدداً');
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.error || 'حدث خطأ غير متوقع');
  }
  return data;
}

export const api = {
  getPublicInit: () => postAction('getPublicInit'),
  login: (teacherId, pin) => postAction('login', { teacherId, pin }),
  getDashboardData: (auth) => postAction('getDashboardData', auth),
  upsertStudent: (auth, payload) => postAction('upsertStudent', auth, payload),
  upsertEvaluation: (auth, payload) => postAction('upsertEvaluation', auth, payload),
  upsertCourse: (auth, payload) => postAction('upsertCourse', auth, payload),
  updateSettings: (auth, payload) => postAction('updateSettings', auth, payload),
};