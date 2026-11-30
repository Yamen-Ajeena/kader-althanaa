export const PHASES = [
  { id: 1, short: 'المرحلة 1', title: 'بداية الفصل الأول حتى نهاية المذاكرات' },
  { id: 2, short: 'المرحلة 2', title: 'نهاية المذاكرات حتى امتحانات الفصل الأول' },
  { id: 3, short: 'المرحلة 3', title: 'تقييم أداء العطلة الانتصافية' },
  { id: 4, short: 'المرحلة 4', title: 'بداية الفصل الثاني حتى نهاية المذاكرات' },
  { id: 5, short: 'المرحلة 5', title: 'نهاية المذاكرات حتى نهاية السنة الدراسية' },
  { id: 6, short: 'المرحلة 6', title: 'دورة إعداد المشرفين' },
];

export const ACADEMIC_LEVELS = ['ثانوي', 'سنة 1 جامعة', 'سنة 2 جامعة', 'غير ذلك'];
export const QURAN_EXAMS = ['مجتاز', 'يحتاج ضبط', 'لم يُختبر'];
export const VOCAB_STATUSES = ['منجز', 'قيد الإنجاز', 'لم يبدأ'];
export const AWQAF_STATUSES = ['ناجح', 'راسب', 'مؤجل'];
export const RECOMMENDATIONS = ['مزكّى', 'مزكّى بتحفظ', 'يحتاج مراجعة'];
export const STUDENT_STATUSES = ['نشط', 'مؤهل', 'منسحب'];

export const COMMITMENT_OPTIONS = ['ملتزم', 'متذبذب', 'منقطع'];
export const CONTINUITY_OPTIONS = ['مستمر', 'منقطع'];
export const ATTENDANCE_OPTIONS = ['حضور كامل', 'حضور جزئي', 'غياب'];
export const FINAL_DECISIONS = ['مؤهل للتدريس', 'مشرف مساعد', 'يُمدّد تأهيله'];

export const isCourseMandatory = (academicLevel) =>
  ['ثانوي', 'سنة 1 جامعة', 'سنة 2 جامعة'].includes(academicLevel);

export const getPhaseMeta = (phaseId) =>
  PHASES.find((p) => p.id === Number(phaseId)) || PHASES[0];