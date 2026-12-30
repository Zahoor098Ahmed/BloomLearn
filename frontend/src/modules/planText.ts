import type { LanguageCode } from "../types";

/**
 * The doctor plan's author and notes as the parent should read them. When the
 * parent left them blank the app filled in English defaults; those (and the
 * demo children's notes) are shown in Arabic when the app is in Arabic. Text a
 * parent typed themselves is shown as written.
 */

const SUBJECT_AR: Record<string, string> = { english: "الإنجليزية", math: "الرياضيات", science: "العلوم" };
const SUBJECT_EN: Record<string, string> = { english: "English", math: "Math", science: "Science" };

const KNOWN_EN: Record<string, string> = {
  "Parent / Doctor Plan": "Parent / Teacher Plan",
  "Doctor's plan": "Teacher's plan",
  "Dr. Fatima (Speech & Math Clinic)": "Ms. Fatima (Math Teacher)",
  "Dr. Bilal (Language Therapy)": "Mr. Bilal (English & Science Teacher)",
  "Doctor prescribed focus on Grade 1 Math & visual counting. Do daily counting sums.":
    "Teacher recommended focus on Grade 1 Math & visual counting. Do daily counting sums.",
  "Doctor prescribed English prepositions, sentence formation, and Science exploration.":
    "Teacher recommended English prepositions, sentence formation, and Science exploration.",
};

const KNOWN_AR: Record<string, string> = {
  "Parent / Teacher Plan": "خطة الوالدين / المعلم",
  "Parent / Doctor Plan": "خطة الوالدين / المعلم",
  "Teacher's plan": "خطة المعلم",
  "Doctor's plan": "خطة المعلم",
  "Ms. Fatima (Math Teacher)": "أ. فاطمة (معلمة الرياضيات)",
  "Ms. Fatima (Grade 3 Science Teacher)": "أ. فاطمة (معلمة العلوم للصف الثالث)",
  "Explore Grade 3 Science video lessons, English and Math.": "استكشف دروس العلوم بالفيديو للصف الثالث، والإنجليزية والرياضيات.",
  "Dr. Fatima (Speech & Math Clinic)": "أ. فاطمة (معلمة الرياضيات)",
  "Mr. Bilal (English & Science Teacher)": "أ. بلال (معلم الإنجليزية والعلوم)",
  "Dr. Bilal (Language Therapy)": "أ. بلال (معلم الإنجليزية والعلوم)",
  "Teacher recommended focus on Grade 1 Math & visual counting. Do daily counting sums.":
    "توصية المعلم: التركيز على رياضيات الصف الأول والعد بالصور. حلّ مسائل عدّ يوميًا.",
  "Doctor prescribed focus on Grade 1 Math & visual counting. Do daily counting sums.":
    "توصية المعلم: التركيز على رياضيات الصف الأول والعد بالصور. حلّ مسائل عدّ يوميًا.",
  "Teacher recommended English prepositions, sentence formation, and Science exploration.":
    "توصية المعلم: حروف الجر الإنجليزية وتكوين الجمل واستكشاف العلوم.",
  "Doctor prescribed English prepositions, sentence formation, and Science exploration.":
    "توصية المعلم: حروف الجر الإنجليزية وتكوين الجمل واستكشاف العلوم.",
};

export function planAuthor(prescribedBy: string | undefined, lang: LanguageCode): string {
  const by = (prescribedBy || "").trim();
  if (lang !== "ar-SA") return (by && KNOWN_EN[by]) || by || "Teacher's plan";
  if (!by) return KNOWN_AR["Teacher's plan"];
  return KNOWN_AR[by] ?? by;
}

const AUTO_NOTE = /^(?:Doctor prescribed|Teacher recommended) personalized (.+) content for Grade (\d+)\.$/;

export function planNotes(notes: string | undefined, lang: LanguageCode): string {
  const text = (notes || "").trim();
  const auto = AUTO_NOTE.exec(text);
  if (auto) {
    const ids = auto[1].split(/\s*,\s*/);
    if (lang === "ar-SA") return `خطة مخصّصة من المعلم: ${ids.map((s) => SUBJECT_AR[s] ?? s).join("، ")} — الصف ${auto[2]}.`;
    return `Teacher recommended personalized ${ids.map((s) => SUBJECT_EN[s] ?? s).join(", ")} content for Grade ${auto[2]}.`;
  }
  if (lang === "ar-SA") return KNOWN_AR[text] ?? text;
  return KNOWN_EN[text] ?? text;
}

// Common names the way they are written in Arabic.
const NAME_AR: Record<string, string> = {
  zahoor: "ظهور", zahur: "ظهور", ahmed: "أحمد", ahmad: "أحمد", sara: "سارة", sarah: "سارة", fatima: "فاطمة", fatimah: "فاطمة",
  ali: "علي", muhammad: "محمد", mohammad: "محمد", mohammed: "محمد", muhammed: "محمد", omar: "عمر", umar: "عمر", bilal: "بلال",
  aisha: "عائشة", ayesha: "عائشة", maryam: "مريم", mariam: "مريم", yusuf: "يوسف", yousuf: "يوسف", yousef: "يوسف",
  ibrahim: "إبراهيم", hassan: "حسن", hasan: "حسن", hussain: "حسين", husain: "حسين", hussein: "حسين", khalid: "خالد",
  abdullah: "عبدالله", abdulla: "عبدالله", noor: "نور", nur: "نور", zainab: "زينب", zaynab: "زينب", hamza: "حمزة", hamzah: "حمزة",
  usman: "عثمان", uthman: "عثمان", othman: "عثمان", layla: "ليلى", laila: "ليلى", leila: "ليلى", huda: "هدى", hoda: "هدى",
  salma: "سلمى", amina: "أمينة", aminah: "أمينة", khadija: "خديجة", khadijah: "خديجة", yasmin: "ياسمين", yasmeen: "ياسمين",
  zahra: "زهراء", hiba: "هبة", rania: "رانيا", reem: "ريم", lina: "لينا", dana: "دانة", nora: "نورة", noura: "نورة",
  faisal: "فيصل", fahad: "فهد", fahd: "فهد", saud: "سعود", sultan: "سلطان", turki: "تركي", nasser: "ناصر", nasir: "ناصر",
  abdulrahman: "عبدالرحمن", abdulaziz: "عبدالعزيز", saad: "سعد", saeed: "سعيد", majid: "ماجد", tariq: "طارق", tarik: "طارق",
  zaid: "زيد", zayd: "زيد", zayed: "زايد", adam: "آدم", adnan: "عدنان", imran: "عمران", ismail: "إسماعيل",
  mustafa: "مصطفى", mostafa: "مصطفى", mahmoud: "محمود", mahmood: "محمود", hamid: "حامد", hamed: "حامد", rashid: "راشد", rashed: "راشد",
  waleed: "وليد", walid: "وليد", yasir: "ياسر", yasser: "ياسر", zakaria: "زكريا", idris: "إدريس", ilyas: "إلياس",
  hadi: "هادي", karim: "كريم", kareem: "كريم", salman: "سلمان", sami: "سامي", samir: "سمير", anas: "أنس", ammar: "عمار", amir: "أمير", ameer: "أمير",
  hafsa: "حفصة", sumaya: "سمية", sumayya: "سمية", ruqayya: "رقية", asma: "أسماء", khan: "خان", rayan: "ريان", ryan: "ريان",
};

const DIGRAPH: [string, string][] = [["sh", "ش"], ["kh", "خ"], ["gh", "غ"], ["th", "ث"], ["dh", "ذ"], ["ch", "تش"], ["ph", "ف"], ["aa", "ا"], ["ee", "ي"], ["ii", "ي"], ["oo", "و"], ["ou", "و"]];
const LETTER: Record<string, string> = { b: "ب", c: "ك", d: "د", f: "ف", g: "ج", h: "ه", j: "ج", k: "ك", l: "ل", m: "م", n: "ن", p: "ب", q: "ق", r: "ر", s: "س", t: "ت", v: "ف", w: "و", x: "كس", y: "ي", z: "ز" };

/** Sound out one Latin word in Arabic letters (a best guess for names not in the list). */
function soundOut(word: string): string {
  const w = word.toLowerCase();
  let out = "";
  for (let i = 0; i < w.length; ) {
    const two = w.slice(i, i + 2);
    const d = DIGRAPH.find(([k]) => k === two);
    if (d) {
      out += i === 0 && "aeiou".includes(two[0]) ? (two[0] === "a" ? "آ" : "إي") : d[1];
      i += 2;
      continue;
    }
    const ch = w[i];
    const first = i === 0;
    const last = i === w.length - 1;
    if ("aeiou".includes(ch)) {
      if (first) out += ch === "i" || ch === "e" ? "إ" : "أ";
      else if (last) out += ch === "a" ? "ة" : ch === "i" || ch === "e" ? "ي" : "و";
      else if (ch === "o" || ch === "u") out += "و";
      // a short a / e / i inside a word is not written in Arabic
    } else out += LETTER[ch] ?? ch;
    i += 1;
  }
  return out;
}

/** A Latin name in Arabic letters: known names from the list, others sounded out ("Zahoor" → "ظهور"). */
export function arabicName(name: string): string {
  if (/[؀-ۿ]/.test(name)) return name;
  return name
    .replace(/\(Child ([AB])\)/, (_m, c: string) => `(الطفل ${c === "A" ? "أ" : "ب"})`)
    .replace(/[A-Za-z]+/g, (w) => NAME_AR[w.toLowerCase()] ?? soundOut(w));
}

/**
 * The child's name in the app's language. In Arabic: the Arabic name the
 * parent typed, else the name written in Arabic letters.
 */
export function childName(name: string, lang: LanguageCode, nameAr?: string): string {
  if (lang !== "ar-SA") return name;
  if (nameAr && nameAr.trim()) return nameAr.trim();
  return arabicName(name);
}

export function subjectNames(ids: string[], lang: LanguageCode): string {
  return lang === "ar-SA" ? ids.map((s) => SUBJECT_AR[s] ?? s).join("، ") : ids.map((s) => SUBJECT_EN[s] ?? s).join(", ");
}
