// al-nawras-german | Phase 2
// Drop-in helpers for the service request form. No imports, no dependencies,
// so this file can be added to the existing src/lib/ without touching anything.

export const EGYPT_GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية',
  'البحيرة', 'المنوفية', 'الغربية', 'كفر الشيخ', 'دمياط', 'بورسعيد',
  'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'بني سويف', 'الفيوم',
  'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
  'الوادي الجديد', 'مطروح',
];

export const CONTACT_METHODS = [
  { value: 'phone', label: 'اتصال هاتفي' },
  { value: 'whatsapp', label: 'واتساب' },
];

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EASTERN_ARABIC_INDIC = '۰۱۲۳۴۵۶۷۸۹';

export function normalizeDigits(value) {
  return String(value ?? '').replace(/[٠-٩۰-۹]/g, (d) => {
    const i = ARABIC_INDIC.indexOf(d);
    return String(i >= 0 ? i : EASTERN_ARABIC_INDIC.indexOf(d));
  });
}

// Returns the local Egyptian form (0XXXXXXXXXX) or the digits as typed when
// they do not look Egyptian. The database stores what this returns.
export function normalizePhone(raw) {
  let v = normalizeDigits(raw).trim().replace(/[\s\-().]/g, '');
  if (v.startsWith('00')) v = `+${v.slice(2)}`;
  if (v.startsWith('+20')) return `0${v.slice(3)}`;
  if (v.startsWith('20') && v.length === 12) return `0${v.slice(2)}`;
  return v;
}

export function isValidEgyptianPhone(raw) {
  const v = normalizePhone(raw);
  // mobile 010/011/012/015 + 8 digits, or a landline starting 0 with 8-9 digits
  return /^0(1[0125]\d{8}|[2-9]\d{7,8})$/.test(v);
}

const trim = (v) => String(v ?? '').trim();

export function validateServiceRequest(values = {}) {
  const errors = {};

  const customer_name = trim(values.customer_name);
  if (customer_name.length < 2) {
    errors.customer_name = 'اكتب الاسم بالكامل.';
  } else if (customer_name.length > 120) {
    errors.customer_name = 'الاسم طويل جدًا.';
  }

  const phone = normalizePhone(values.phone);
  if (!phone) {
    errors.phone = 'رقم الهاتف مطلوب.';
  } else if (!isValidEgyptianPhone(phone)) {
    errors.phone = 'اكتب رقم هاتف صحيح، مثال 01012345678.';
  }

  const governorate = trim(values.governorate);
  if (!EGYPT_GOVERNORATES.includes(governorate)) {
    errors.governorate = 'اختر المحافظة.';
  }

  const city = trim(values.city);
  if (city.length < 2) {
    errors.city = 'اكتب المدينة أو المنطقة.';
  } else if (city.length > 80) {
    errors.city = 'اسم المدينة طويل جدًا.';
  }

  const service_id = trim(values.service_id);
  if (!service_id) errors.service_id = 'اختر الخدمة المطلوبة.';

  const problem_description = trim(values.problem_description);
  if (problem_description.length < 10) {
    errors.problem_description = 'اكتب وصفًا للمشكلة (10 أحرف على الأقل).';
  } else if (problem_description.length > 2000) {
    errors.problem_description = 'الوصف طويل جدًا (2000 حرف كحد أقصى).';
  }

  const preferred_contact_method = trim(values.preferred_contact_method);
  if (!CONTACT_METHODS.some((m) => m.value === preferred_contact_method)) {
    errors.preferred_contact_method = 'اختر وسيلة التواصل المفضلة.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: {
      customer_name,
      phone,
      governorate,
      city,
      service_id: service_id || null,
      problem_description,
      preferred_contact_method,
    },
  };
}

/** تحقق نموذج التواصل مع الشركة. */
export function validateContactMessage(values = {}) {
  const errors = {}

  const name = trim(values.name)
  if (name.length < 2) errors.name = 'اكتب اسمك.'
  else if (name.length > 120) errors.name = 'الاسم طويل جدًا.'

  const phone = normalizePhone(values.phone)
  if (!phone) errors.phone = 'رقم الهاتف مطلوب.'
  else if (!isValidEgyptianPhone(phone)) errors.phone = 'اكتب رقم هاتف صحيح، مثال 01012345678.'

  const email = trim(values.email)
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.email = 'اكتب بريدًا إلكترونيًا صحيحًا.'
  }

  const subject = trim(values.subject)
  if (subject.length > 160) errors.subject = 'الموضوع طويل جدًا.'

  const message = trim(values.message)
  if (message.length < 5) errors.message = 'اكتب رسالتك (٥ أحرف على الأقل).'
  else if (message.length > 4000) errors.message = 'الرسالة طويلة جدًا (٤٠٠٠ حرف كحد أقصى).'

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { name, phone, email, subject, message },
  }
}
