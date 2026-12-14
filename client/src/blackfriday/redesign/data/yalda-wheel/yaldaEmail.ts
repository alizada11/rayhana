import type { Language } from "./catalog";

export type YaldaEmailPreference =
  | { mode: "screen" }
  | {
      mode: "email";
      email: string;
      marketingConsent: boolean;
      requestId: string;
    };

export function isValidYaldaEmail(value: string): boolean {
  const email = value.trim();
  if (email.length > 254) return false;
  const [local] = email.split("@");
  if (local.length > 64 || local.startsWith(".") || local.endsWith("."))
    return false;
  if (local.includes("..")) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    email
  );
}

export const yaldaEmailCopy = {
  fa: {
    dialogTitle: "پیش از چرخ چانس",
    dialogDescription: "پیش از رفتن به چرخ، روش دریافت نتیجه را انتخاب کنید.",
    title: "نتیجه‌تان را چگونه می‌بینید؟",
    intro: "این انتخاب چرخ را نمی‌چرخاند و چانس شما را تغییر نمی‌دهد.",
    chooseEmail: "نتیجه‌ام را با ایمیل بگیرم",
    skip: "ادامه بدون ایمیل",
    label: "ایمیل شما",
    placeholder: "name@example.com",
    optional: "دادن ایمیل اختیاری است؛ می‌توانید بدون ایمیل ادامه دهید.",
    marketing: "می‌خواهم خبرها و پیشنهادهای ریحانه را با ایمیل دریافت کنم.",
    separate: "این گزینه از ارسال نتیجه جدا و اختیاری است؛ با انتخاب آن در خبرنامهٔ ریحانه عضو می‌شوید.",
    submit: "ادامه با ایمیل",
    back: "برگشت به انتخاب روش",
    unavailable: "پس از نمایش نتیجه، آن را به این نشانی می‌فرستیم.",
    deliveryPending: "در حال فرستادن نتیجه به ایمیل شما…",
    deliverySent: "کُد تخفیف به ایمیل شما فرستاده شد.",
    deliveryFailed: "ایمیل فرستاده نشد؛ کُد تخفیف را همین‌جا می‌بینید.",
    retry: "تلاش دوباره برای فرستادن",
    invalidEmail: "لطفاً یک نشانی ایمیل معتبر، حداکثر ۲۵۴ نویسه، وارد کنید.",
    privacyTitle: "ایمیل و انتخاب من کجا می‌مانند؟",
    privacy: "ایمیل شما همراه نتیجه و وضعیت ارسال در پایگاه ریحانه ذخیره می‌شود تا نتیجه برسد و برای مدیریت این کمپاین در دسترس مدیران باشد. گزینهٔ خبرنامه اختیاری و جداست. نتیجه و کُد چرخ فقط نمونه‌اند و قابل استفاده نیستند.",
    resultTitle: "وضعیت ارسال ایمیل",
    resultUnavailable: "این کُد فقط در بازار آمازونی که روی کارت آمده قابل استفاده است.",
    showCode: "همین کد را این‌جا ببینم",
  },
  en: {
    dialogTitle: "Before the wheel",
    dialogDescription: "Choose a delivery option before opening the wheel.",
    title: "How would you like to see your result?",
    intro: "This choice does not spin the wheel or change your chance.",
    chooseEmail: "Email my result",
    skip: "Continue without email",
    label: "Your email",
    placeholder: "name@example.com",
    optional: "Email is optional. You can continue without it.",
    marketing: "I would like to receive Rayhana news and offers by email.",
    separate: "This is separate from result delivery. Checking this box subscribes you to Rayhana’s newsletter.",
    submit: "Continue with email",
    back: "Back to delivery choices",
    unavailable: "We’ll email your result after the wheel reveals it.",
    deliveryPending: "Sending your result…",
    deliverySent: "Your coupon code was sent to your email.",
    deliveryFailed: "The email could not be sent. Your coupon code is still shown here.",
    retry: "Try sending again",
    invalidEmail: "Enter a valid email address of no more than 254 characters.",
    privacyTitle: "Where do my email and choices stay?",
    privacy: "Your email, result, and delivery status are stored in Rayhana’s database so we can deliver the result and manage this campaign. The optional newsletter choice is separate. Wheel results and codes are demonstrations only and cannot be redeemed.",
    resultTitle: "Email delivery status",
    resultUnavailable: "Use this code only on the Amazon marketplace shown on the card.",
    showCode: "View the same code here",
  },
  ps: {
    dialogTitle: "څرخ ته تر تلو مخکې",
    dialogDescription: "څرخ ته تر تلو مخکې د پایلې د ترلاسه کولو لاره غوره کړه.",
    title: "خپله پایله څنګه لیدل غواړې؟",
    intro: "دا انتخاب څرخ نه تاووي او ستا چانس نه بدلوي.",
    chooseEmail: "پایله مې په برېښنالیک ترلاسه کړم",
    skip: "له برېښنالیک پرته دوام",
    label: "ستا برېښنالیک",
    placeholder: "name@example.com",
    optional: "برېښنالیک اختیاري دی؛ له هغه پرته هم دوام ورکولای شې.",
    marketing: "غواړم د ریحانې خبرونه او وړاندیزونه په برېښنالیک ترلاسه کړم.",
    separate: "دا له پایلې جلا او اختیاري ده؛ په ټاکلو سره د ریحانې خبرپاڼې ته ګډون کوې.",
    submit: "له برېښنالیک سره دوام",
    back: "د لارې ټاکلو ته بېرته تګ",
    unavailable: "د څرخ له پایلې وروسته به یې دې برېښنالیک ته ولېږو.",
    deliveryPending: "ستا پایله لېږل کېږي…",
    deliverySent: "ستا د تخفیف کوډ برېښنالیک ته ولېږل شو.",
    deliveryFailed: "برېښنالیک ونه لېږل شو؛ د تخفیف کوډ دلته ښکاري.",
    retry: "بیا یې ولېږه",
    invalidEmail: "مهرباني وکړه سم برېښنالیک ولیکه چې له ۲۵۴ تورو اوږد نه وي.",
    privacyTitle: "زما برېښنالیک او انتخاب چېرته پاتې کېږي؟",
    privacy: "ستا برېښنالیک، پایله او د لېږلو حالت د پایلې د لېږلو او د کمپاین د مدیریت لپاره د ریحانې په ډیټابېس کې ساتل کېږي. د خبرپاڼې اختیاري ټاکنه جلا ده. د څرخ پایله او کوډ یوازې بېلګه ده او د کارولو وړ نه ده.",
    resultTitle: "د برېښنالیک د لېږلو حالت",
    resultUnavailable: "دا کوډ یوازې په هغه امازون بازار کې وکاروه چې پر کارت ښودل شوی.",
    showCode: "هماغه کوډ دلته وګورم",
  },
} satisfies Record<Language, Record<string, string>>;
