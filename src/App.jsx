import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Trophy,
  Users,
  Play,
  QrCode,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Image as ImageIcon,
  Settings,
  UserPlus,
  Flame,
  Crown,
  Copy,
  Check,
  Smartphone,
  Monitor,
  Upload,
  Shuffle,
  ListOrdered,
  Volume2,
  VolumeX,
  Wand2,
  Music,
  Loader2,
  Server,
  Download,
  Camera,
  RefreshCw
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION (USED IN CANVAS; RAILWAY USES BUILT-IN SERVER API)
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'family-traditions-quiz';

// ============================================================================
// COMPLETE 71 QUESTIONS DATASET
// ============================================================================
const ALL_QUESTIONS = [
  {
    id: 1,
    question: "איך מברכים את הילדים בערב יום כיפור?",
    options: [
      "עם יד על הראש ולחישת ברכה באוזן",
      "עם טפיחה על השכם ואיחול גמר חתימה טובה",
      "עם חיבוק בשער בית הכנסת",
      "עם נשיקה על האף"
    ],
    correctIndex: 3,
    explanation: "ברכת הילדים המסורתית של ערב יום כיפור (לפני היציאה לתפילת כל נדרי) מקבלת במשפחה טאץ' אישי, חם ומשעשע: במקום להסתפק בהנחת הידיים על הראש ובברכה הרשמית, חותמים את הברכה בנשיקה קטנה על האף."
  },
  {
    id: 2,
    question: "מה מיוחד בהדלקת נרות חנוכה בשבת חנוכה?",
    options: [
      "מדליקים נרות שעווה גדולים ומטפטפים",
      "מדליקים שמן זית בגביעי כסף עתיקים כדי לחבר את קדושת החנוכה עם קדושת השבת",
      "מדליקים שתי חנוכיות בו-זמנית בסלון - אחד כנגד שמור, ואחד כנגד זכור",
      "מדליקים נרות צבעוניים במיוחד, לכבוד חנוכה"
    ],
    correctIndex: 0,
    explanation: "בשבת חנוכה מקפידים להדליק נרות שעווה גדולים ומטפטפים במיוחד, כדי שיישארו דולקים עד חצי שעה אחרי צאת הכוכבים."
  },
  {
    id: 3,
    question: "מה נוהגים לעשות כשמבקרים בבתי ספר בחו\"ל?",
    options: [
      "בוחנים את הילדים במתמטיקה",
      "מחלקים לילדים סופגניות וממתקים",
      "מלמדים את התלמידים שירים בעברית",
      "מצטלמים עם המנהל בכניסה לבית הספר"
    ],
    correctIndex: 0,
    explanation: "במקום להסתפק בסיור נימוסים בכיתות או בשיחת היכרות כללית בזמן ביקור בבתי ספר בחו\"ל, נכנסים ישר לעניינים ועורכים לתלמידים מבחן פתע במתמטיקה כדי לבדוק את הרמה האמיתית בשטח."
  },
  {
    id: 4,
    question: "מאיזה גיל מתעטפים בטלית במשפחה?",
    options: [
      "רק מהחתונה",
      "מהגיוס (18)",
      "מגיל 0",
      "מגיל בר מצווה (13)"
    ],
    correctIndex: 2,
    explanation: "בעוד שברוב הקהילות מתחילים להתעטף בטלית רק בבר המצווה או בחתונה, אצלנו לא מחכים אפילו רגע: לכל אחד דואגים לטלית כבר מרגע הלידה, מגיל 0."
  },
  {
    id: 5,
    question: "למי חוגגים יום הולדת בחג השבועות, ומה שרים לה?",
    options: [
      "לאמא – היום יום הולדת במנגינת ההלל",
      "לסבא גדי – מי האיש החפץ חיים",
      "לדודה נאווי – סלנו על כתפינו",
      "לסבתי – בחג השבועות קיבלנו מתנה, ה' נתן לנו את סבתי היקרה..."
    ],
    correctIndex: 3,
    explanation: "בחג השבועות חוגגים יום הולדת לסבתי ושרים לה את השיר המיוחד: 'בחג השבועות קיבלנו מתנה, ה' נתן לנו את סבתי היקרה, לכן אנחנו שמחים, לירושלים אנחנו עולים, בחג השבועות, בחג הביכורים'."
  },
  {
    id: 6,
    question: "איזה מאכל מסורתי מקפידים לאכול במשפחה בשבתות מיוחדות?",
    options: [
      "קוגל ירושלמי מתוק",
      "קרפלך ממולאים",
      "קניידלך",
      "גפילטע פיש עם חזרת"
    ],
    correctIndex: 2,
    explanation: "אמנם ברוב הבתים הקניידלך שמורים בלעדית לשולחן ליל הסדר, אבל אצלנו הם זוכים למעמד של כבוד ומוגשים במרק גם בשבתות מיוחדות לאורך השנה (ובתנאי שיהיו רכים ולא כמו שתי אבנים)."
  },
  {
    id: 7,
    question: "מה נהגה המשפחה לעשות ביום העצמאות?",
    options: [
      "טיול למעיינות באזור בית שמש ולטרון",
      "פיקניק ביער בן שמן עם מנגל",
      "הליכה למגנדה",
      "צפייה במטס חיל האוויר מחוף הים בתל אביב"
    ],
    correctIndex: 2,
    explanation: "ביום העצמאות נהוג ללכת ל'מגנדה' – המסעדה עם התמונה של המכשפה"
  },
  {
    id: 8,
    question: "במה צופים ביום העצמאות?",
    options: [
      "במערכונים של הגשש החיוור",
      "בטקס הדלקת המשואות בהר הרצל",
      "בחידון התנ\"ך העולמי",
      "בסרטי בורקס ישראליים"
    ],
    correctIndex: 0,
    explanation: "המסורת המשפחתית בליל יום העצמאות היא לצפות במערכונים של הגשש החיוור, כי זה יום שמח"
  },
  {
    id: 9,
    question: "כיצד נהגה המשפחה לחגוג את פורים?",
    options: [
      "עורכים סעודת פורים חלבית",
      "הולכים לבית אבות ומביאים משלוח מנות לקשישים",
      "מתחפשים לדמויות מהגשש החיוור",
      "מתחפשים תחפושת משפחתית"
    ],
    correctIndex: 1,
    explanation: "חלק בלתי נפרד מחגיגות הפורים המשפחתיות מוקדש לשמח את מי שזקוק לכך: יוצאים יחד לביקור בבית אבות, מביאים משלוחי מנות ומכניסים את אווירת החג והשמחה לדיירים הקשישים."
  },
  {
    id: 10,
    question: "לאן נוהגים לנסוע בפסח?",
    options: [
      "לכפר המכביה או לירושלים",
      "לים המלח או ללביא",
      "לכפר המכביה או ללביא",
      "ללביא או לצפת"
    ],
    correctIndex: 2,
    explanation: "במקום להישאר בבית בחג, מסורת הנופש המשפחתית בפסח נעה בין שני יעדים קבועים: מלון כפר המכביה ברמת גן או מלון לביא שבגליל התחתון (למרות הביקורת הקבועה על הקניידלך בלביא)."
  },
  {
    id: 11,
    question: "על מה מתלוננים כשמתארחים במלון לביא בפסח?",
    options: [
      "שהלשון קרה מדי",
      "על הקניידלך שמרגישים כמו שתי אבנים",
      "שהמצה בריי יבשה מדי",
      "שאין קומפוט פירות מבושלים"
    ],
    correctIndex: 1,
    explanation: "החופשה במלון לביא בפסח כוללת מסורת קולינרית קבועה: קיטורים משפחתיים מסורתיים על הקניידלך של המלון, שלטענת כולם כבדים ודחוסים עד כדי כך שהם מרגישים בבטן כמו שתי אבנים."
  },
  {
    id: 12,
    question: "מה עושים בערב פסח בבית?",
    options: [
      "מחפשים חמץ בכל פינה",
      "מבריקים את הבלטות",
      "עולים לבוידאם",
      "מסיידים את הסלון מחדש"
    ],
    correctIndex: 2,
    explanation: "ההכנות לפסח בבית לא באמת שלמות בלי המשימה המסורתית של הטיפוס לבוידאם – כדי להוריד משם את כלי הפסח, לאחסן חמץ או פשוט לבדוק מה מסתתר למעלה."
  },
  {
    id: 13,
    question: "איפה בונים את הסוכה?",
    options: [
      "על הגג",
      "בחניה המקורה",
      "בחצר המשותפת למטה",
      "במרפסת של הסלון"
    ],
    correctIndex: 0,
    explanation: "את הסוכה המשפחתית מקימים מדי שנה על גג הבית תחת כיפת השמיים – מיקום שמבטיח אוויר פתוח לנוי הסוכה, וגם מביא איתו כללי ניקיון מחמירים בירידה חזרה הביתה."
  },
  {
    id: 14,
    question: "איזה כלל חל לאחר ביקור בסוכה שבגג?",
    options: [
      "מקשטים אותה בניירות צבעוניים מסבי",
      "אוכלים בה רק מאכלים חלביים",
      "ישנים בה רק בלילה הראשון",
      "לא נכנסים עם נעליים לבית לאחר ביקור בסוכה שבגג"
    ],
    correctIndex: 3,
    explanation: "מקפידים שלא להיכנס עם נעליים חזרה לתוך הבית אחרי ביקור בסוכה שבגג, כי הגג מלכלך."
  },
  {
    id: 15,
    question: "מה מנקים בערב סוכות?",
    options: [
      "את החלונות הפונים לרחוב",
      "את הגג שעליו בונים את הסוכה",
      "את הבוידאם",
      "את הכיסאות"
    ],
    correctIndex: 3,
    explanation: "בערב סוכות מקפידים לנקות את הכיסאות לקראת החג, ובגלל שנכנסו מהגג בלי להוריד נעליים."
  },
  {
    id: 16,
    question: "איזה שיר שרים במוצאי יום טוב, ובאיזו מנגינה?",
    options: [
      "\"אַז די יום־טובֿדיקע טעג\" במנגינה נוגה",
      "אלוהי אבי לי יביא",
      "\"שלום עליכם\" במנגינת מארש מהירה",
      "\"אליהו הנביא\" במנגינה שמחה"
    ],
    correctIndex: 0,
    explanation: "במוצאי יום טוב נפרדים מאווירת החג בשירה ביידיש של \"אַז די יום־טובֿדיקע טעג\" ('כאשר ימי החג עוברים') במנגינה נוגה ומיוחדת שמבטאת את הצער המתוק על סיום החג והחזרה לשגרה."
  },
  {
    id: 17,
    question: "באיזה נוסח מתפללים בבית הכנסת, ומה הייחוד בכך?",
    options: [
      "מתפללים בנוסח ספרד למרות שאנחנו ייקים",
      "מתפללים בנוסח תימני רק בימים נוראים",
      "מתפללים בנוסח ירושלים למרות שגרים בתל אביב",
      "מתפללים בנוסח עדות המזרח בשבתות וחגים"
    ],
    correctIndex: 0,
    explanation: "על אף המוצא והשורשים הייקיים המובהקים של המשפחה (שמזוהים בדרך כלל עם נוסח אשכנז המוקפד), בתפילה בבית הכנסת המשפחה מתפללת דווקא בנוסח ספרד – שילוב מפתיע בין מסורת ייקית לנוסח חסידי-ספרדי."
  },
  {
    id: 18,
    question: "מה מיוחד באופן קריאת התורה במשפחה?",
    options: [
      "קוראים בתורה וטועים בכוונה, כדי לראות אם הציבור עוקב",
      "קוראים את כל הפרשה במנגינת איכה",
      "שרים את ההפטרה במנגינה נוגה ביידיש",
      "מנגנים מנגינות מיוחדות בקריאת התורה"
    ],
    correctIndex: 3,
    explanation: "קריאת התורה במשפחה אינה מתנהלת רק בטעמי המקרא השגרתיים של כל שבת, אלא משלבת מנגינות מיוחדות ומסורתיות שמדגישות פסוקים וקטעים נבחרים בפרשה."
  },
  {
    id: 19,
    question: "באיזו עלייה מיוחדת נוהגים לעלות לתורה?",
    options: [
      "בעשרת הדיברות",
      "בשירת הים",
      "בקללות",
      "עולים לתורה תמיד רק בעליית מפטיר"
    ],
    correctIndex: 2,
    explanation: "בעוד שבבתי כנסת רבים מתלבטים מי יעלה לתורה בקריאת פרשות התוכחה (בפרשות בחוקותי וכי תבוא) בגלל הקללות הקשות, במשפחה דווקא נוהגים לעלות לתורה בשמחה ובגאווה בעליית הקללות."
  },
  {
    id: 20,
    question: "איך מלמדים טעמי מקרא במשפחה?",
    options: [
      "בעזרת הקלטות של חזנים מפורסמים",
      "עם חיצים צבעוניים במקום עם הטעמים הרגילים",
      "כמו בתימן",
      "בעל פה ללא סימנים כלל"
    ],
    correctIndex: 1,
    explanation: "במקום להשתמש בסימני טעמי המקרא המסורתיים, מלמדים את הטעמים בעזרת חיצים. ולא צריך לדעת את השמות של הטעמים, כי זה מיותר"
  },
  {
    id: 21,
    question: "מה עושים בין מנחה לערבית בשבת?",
    options: [
      "מטיילים בשכונה",
      "אוכלים סעודה שלישית מפוארת",
      "לומדים גמרא, ומתחילים בכל שבוע מסכת אחרת",
      "ישנים שנת צהריים ארוכה"
    ],
    correctIndex: 2,
    explanation: "בשבת בין מנחה לערבית לומדים גמרא, וכיוון שלא זוכרים איפה היינו - מתחילים בכל פעם מחדש"
  },
  {
    id: 22,
    question: "מה אוכלים לסעודה שלישית?",
    options: [
      "כלום",
      "דגים מלוחים וחלה",
      "עושים סעודה שלישית עם שירים",
      "שאריות מהבוקר"
    ],
    correctIndex: 0,
    explanation: "בניגוד להלכה ולמקובל ברוב הבתים להקפיד על שלוש סעודות בשבת, אצלנו מדלגים באלגנטיות על סעודה שלישית ולא אוכלים בה כלום – כנראה אחרי שכבר שבעים לגמרי מארוחת הבוקר החלבית."
  },
  {
    id: 23,
    question: "מה קורה רגע לפני ששרים \"שלום עליכם\" בליל שבת?",
    options: [
      "צועקים מהחלון לתמרי שתעלה",
      "אומרים פיוט של האר\"י הקדוש",
      "מחלקים לכל ילד כיפת קטיפה עם פנינים",
      "מברכים את הילדים"
    ],
    correctIndex: 0,
    explanation: "הטקס של קבלת השבת בבית לא מתחיל בפיוט עצמו, אלא בקריאה קולנית מהחלון למטה לכיוון תמרי שתזדרז לעלות הביתה כדי להספיק להצטרף לשירת 'שלום עליכם'."
  },
  {
    id: 24,
    question: "האם מחכים לתמרי ב\"שלום עליכם\"?",
    options: [
      "לפעמים מחכים ולפעמים לא.",
      "בטח. תמיד.",
      "רק אם יעלי נמצאת",
      "לא. אף פעם לא."
    ],
    correctIndex: 0,
    explanation: "אחרי שצועקים לתמרי מהחלון שתעלה, מתקיים בכל שבוע מתח דרמטי סביב השאלה האם באמת מחכים לה שתגיע: לפעמים עוצרים וממתינים בסבלנות, ולפעמים פשוט מתחילים לשיר בלעדיה – כך ששתי האפשרויות נחשבות למנהג רשמי."
  },
  {
    id: 25,
    question: "איך מברכים את ברכת המזון?",
    options: [
      "רק אבא מברך בקול וכולם עונים אמן",
      "מחלקים לפי הילדים, ושרים את כל השירים",
      "קוראים אותה בלחש ומהר",
      "מברכים רק מתוך ברכונים מוזהבים"
    ],
    correctIndex: 1,
    explanation: "בברכת המזון נוהגים לחלק כל קטע לילד אחר, ולשיר ביחד את כל השירים"
  },
  {
    id: 26,
    question: "מה עושים עם ספרי התורה בבית הכנסת?",
    options: [
      "מגביהים את הספר פעמיים בכל קריאה",
      "שומרים ספר תורה קטן בבוידאם",
      "תורמים פרוכת חדשה בכל בר מצווה",
      "מורידים ומעלים את ספרי התורה מבית הכנסת לכספת למטה"
    ],
    correctIndex: 3,
    explanation: "מעבר לתפילה ולקריאה בתורה עצמה, למשפחה יש תפקיד לוגיסטי קבוע ואחראי בבית הכנסת: לשנע את ספרי התורה הכבדים במעלה ובמורד המדרגות – מהיכל בית הכנסת אל הכספת המאובטחת שלמטה ובחזרה."
  },
  {
    id: 27,
    question: "מה משחקים בצהרי שבת?",
    options: [
      "מונופול",
      "ריסק",
      "טאבו",
      "רמיקוב"
    ],
    correctIndex: 1,
    explanation: "את שעות אחר הצהריים הארוכות של שבת מנצלים לקרבות כיבוש עולמיים סביב לוח משחק האסטרטגיה 'ריסק' – משחק שיכול להימשך שעות ולבחון בריתות משפחתיות."
  },
  {
    id: 28,
    question: "איזו כיפה מיוחדת שמים לילדים?",
    options: [
      "כיפת קטיפה עם פנינים",
      "כיפה סרוגה לבנה גדולה",
      "כיפת עור שחורה",
      "כיפת בוכרית צבעונית"
    ],
    correctIndex: 0,
    explanation: "במקום כיפה סרוגה או פשוטה, לילדים במשפחה שמורה כיפה חגיגית ובלתי נשכחת במיוחד: כיפת קטיפה מעוטרת בפנינים, שמושכת את כל תשומת הלב."
  },
  {
    id: 29,
    question: "מה אוכלים ביום שישי בצהריים, בערב שבת ובשבת בבוקר?",
    options: [
      "חומוס אחלה עם סלטים ביום שישי, בשרי בערב שבת וחלבי בשבת בבוקר",
      "פיצה ביום שישי, בשרי בערב שבת, וצ'ולנט בשבת בבוקר",
      "ביום שישי אוכלים שניצלים, בערב שבת אוכלים בשרי, ובשבת בבוקר - חלבי",
      "פיצה ביום שישי בצהריים, בשרי בערב שבת וקניידלך בשבת בבוקר"
    ],
    correctIndex: 0,
    explanation: "התפריט השבועי של שבת בנוי לפי סדר קבוע ומדויק: פותחים את שישי בצהריים בארוחה קלילה של חומוס 'אחלה' וסלטים, ממשיכים לסעודת ליל שבת בשרית כהלכתה, ומקנחים בשבת בבוקר בארוחה חלבית (בניגוד לנהוג בהרבה בתים שאוכלים חמין בשרי בבוקר)."
  },
  {
    id: 30,
    question: "איזה מאכל מיוחד אוכלים בכל חג?",
    options: [
      "שניצל דק",
      "לשון",
      "חלה עם רוטב פטריות",
      "כבד"
    ],
    correctIndex: 1,
    explanation: "לכל חג יש אמנם את המאכלים המסורתיים שלו, אבל על שולחן החג המשפחתי יש מנת דגל אחת קבועה שמככבת בכל ליל חג בלי יוצא מן הכלל: לשון בקר."
  },
  {
    id: 31,
    question: "איך מחממים את הכבד אחרי שהוא כבר מוכן?",
    options: [
      "במיקרוגל",
      "אוכלים את הכבד קר",
      "על הפלטה",
      "בתנור"
    ],
    correctIndex: 0,
    explanation: "במקום לחשוש מייבוש הכבד או לחמם אותו בדרכים מסורתיות על הכיריים או על הפלטה, הפתרון המהיר והקבוע לחימום הכבד המוכן הוא פשוט להכניס אותו למיקרוגל."
  },
  {
    id: 32,
    question: "מה שמים בשבת על פרוסת חלה?",
    options: [
      "ריבה",
      "חומוס אחלה",
      "טחינה",
      "רוטב פטריות"
    ],
    correctIndex: 3,
    explanation: "במקום להסתפק בטבילה במלח או בממרחים שגרתיים כמו חומוס וטחינה, השדרוג הקבוע לפרוסת החלה של סעודת שבת הוא למזוג עליה רוטב פטריות חם ועשיר."
  },
  {
    id: 33,
    question: "איך אוכלים את השניצל?",
    options: [
      "שניצל קר מהמקרר",
      "שניצל עבה מהתנור",
      "שניצל דק מהמחבת",
      "שניצל עם לימון"
    ],
    correctIndex: 2,
    explanation: "הסוד לשניצל המושלם במשפחה טמון בשני כללים: לדפוק אותו שיהיה דק-דק ופריך, ולאכול אותו מיד כשהוא יוצא רותח ישר מהמחבת – עוד לפני שהוא מספיק להגיע לצלחת ההגשה."
  },
  {
    id: 34,
    question: "איזו עוגה מכינים?",
    options: [
      "עוגת גבינה אפויה",
      "עוגת תפוזים של סבתי הגדולה",
      "עוגת תפוזים גבוהה",
      "עוגת קצפת חלבית"
    ],
    correctIndex: 2,
    explanation: "גאוות האפייה הביתית היא עוגת התפוזים האוורירית, שנאפית בתבנית גבוהה במיוחד ושואפת לשבור שיאי גובה בכל פעם מחדש."
  },
  {
    id: 35,
    question: "איזו עוגת שמרים מכינים בבית?",
    options: [
      "עוגת שוקולד צ'יפס",
      "עוגת שמרים שוקולד כמו בבני ברק",
      "עוגת ביסקוויטים",
      "עוגת גזר"
    ],
    correctIndex: 1,
    explanation: "כשמכינים בבית עוגת שמרים שוקולד, הסטנדרט הוא הקונדיטוריות המפורסמות של בני ברק – עוגה עשירה, עסיסית ומלאה בשוקולד בלי להתקמצן."
  },
  {
    id: 36,
    question: "מאיפה מזמינים עוגות?",
    options: [
      "מרולדין",
      "מביסקוטי",
      "מקונדיטוריית שמו",
      "מלחמים"
    ],
    correctIndex: 0,
    explanation: "כשלא אופים בבית ורוצים להזמין עוגה חגיגית לאירוח או לשבת, הכתובת הקבועה והמועדפת היא רשת הקונדיטוריות 'רולדין'."
  },
  {
    id: 37,
    question: "איפה קונים סופגניות?",
    options: [
      "רמי לוי",
      "בסופר שברחוב אורי",
      "בבני ברק",
      "ברולדין"
    ],
    correctIndex: 3,
    explanation: "סופגניות קונים רק ברולדין. לא כי הן כל כך טעימות, אלא כדי להתלונן על המחיר"
  },
  {
    id: 38,
    question: "מה מזמינים במוצאי שבת?",
    options: [
      "לחם מיוחד",
      "פלאפל",
      "סושי",
      "פיצה"
    ],
    correctIndex: 3,
    explanation: "במוצאי שבת נוהגים להזמין פיצה (לא לתת טיפ!!)"
  },
  {
    id: 39,
    question: "מתי ואיך חוגגים ימי הולדת במשפחה?",
    options: [
      "עם עוגת תפוזים בשבת בבוקר",
      "אחרי הבדלה עם קומפוט",
      "מוצאי שבת עם סופגניות",
      "בערב שבת, רגע לפני הדלקת נרות, עם עוגת קצפת בסלון"
    ],
    correctIndex: 3,
    explanation: "כדי שכל המשפחה תהיה נוכחת יחד ברגע חגיגי ומרוכז, חגיגת יום ההולדת מתקיימת דווקא בלחץ הזמנים של ערב שבת – מתכנסים בסלון ממש בדקות שלפני הדלקת נרות ופורסים עוגת קצפת."
  },
  {
    id: 40,
    question: "איך מתלבשים לבר מצווה של אחים?",
    options: [
      "חליפה כחולה",
      "עניבה בורדו",
      "חגורה סגולה",
      "נעליים חומות"
    ],
    correctIndex: 2,
    explanation: "לבר מצוות של אחים מגיעים עם חגורת נייר אלגנטית סגולה"
  },
  {
    id: 41,
    question: "איזה שי מיוחד מחלקים לבר מצווה?",
    options: [
      "כיסוי לחלה, שכתובה עליו ברכה עם טוש ג'ל",
      "ברכת המזון עם שירים מיוחדים",
      "מפיות בד עם סמל המשפחה",
      "כיפות קטיפה חגיגיות"
    ],
    correctIndex: 0,
    explanation: "במקום להסתפק בברכון מודפס או במזכרת קנויה סטנדרטית, המזכרת האישית באירועי בר המצווה היא כיסוי לחלה שעליו כותבים בכתב יד ברכה אישית באמצעות טוש ג'ל."
  },
  {
    id: 42,
    question: "אילו שני עיתונים יש בבית?",
    options: [
      "מעריב והארץ",
      "ידיעות אחרונות ויתד נאמן",
      "ידיעות אחרונות והארץ",
      "גלובס ומקור ראשון"
    ],
    correctIndex: 2,
    explanation: "שני עיתונים: 'ידיעות אחרונות' בשביל לקרוא בפועל, ו'הארץ' כדי שידעו שאנחנו מהסוג שקורא הארץ."
  },
  {
    id: 43,
    question: "ליד אילו מאפיות נוהגים לחנות ולקבל קנס?",
    options: [
      "ליד אבולעפיה או מאפיית אנג'ל",
      "ליד לחמים או רולדין",
      "ליד ארטיזן או טאטי",
      "ליד קפה נאמן או ברמן"
    ],
    correctIndex: 1,
    explanation: "השילוב המסוכן בין החשק למאפה טרי לבין מצוקת החניה מוביל לתופעה קבועה: עוצרים לרגע ליד מאפיית 'לחמים' או 'רולדין' – ויוצאים עם דוח חניה (או בשמו המשפחתי: 'רפורט')."
  },
  {
    id: 44,
    question: "איך מתמודדים עם קנס חניה ליד \"לחמים\" או \"רולדין\"?",
    options: [
      "מחביאים את הדוח בבוידאם",
      "מבקשים לבטל את ה\"רפורט\", ומתכתבים עם המשטרה עד שהיא נכנעת",
      "לא משלמים",
      "מנסים לשחד את השוטר עם הכסף הקטן שתמיד יש ברכב"
    ],
    correctIndex: 1,
    explanation: "כשחונים ליד 'לחמים' או 'רולדין' ומקבלים קנס, קוראים לו 'רפורט' ומרגישים כאילו קיבלנו דוח חניה ליד הביג בן בלונדון. אחר כך מנסים לבטל אותו"
  },
  {
    id: 45,
    question: "איך יודעים איפה חונה הרכב?",
    options: [
      "כותבים בווטסאפ",
      "הרכב תמיד מתחת לבית",
      "מסמנים על הלוח בכניסה לבית איפה חונה הרכב",
      "זוכרים"
    ],
    correctIndex: 2,
    explanation: "כדי שאף אחד מבני הבית לא יבזבז זמן בחיפושים ברחובות הסמוכים כשהוא יוצא לנסיעה, יש נוהל דיווח מסודר: מיד כשחוזרים הביתה מסמנים על הלוח שבכניסה בדיוק היכן הוחנה הרכב."
  },
  {
    id: 46,
    question: "איך לוקחים את שקית הזבל מהבית לצפרדע?",
    options: [
      "ביד",
      "עם מריצה",
      "על הגג של הרכב",
      "עם עגלת סופר"
    ],
    correctIndex: 2,
    explanation: "נוהגים לשים שקית זבל על הגג של הרכב, נגד עין הרע."
  },
  {
    id: 47,
    question: "איך מחזיקים רכב במשפחה?",
    options: [
      "נוסעים רק בתחבורה ציבורית",
      "עושים ליסינג למרות שזה יקר",
      "קונים רכב יד שנייה בזול",
      "מחליפים רכב פרטי כל חצי שנה"
    ],
    correctIndex: 1,
    explanation: "למרות המודעות המלאה לכך שמדובר באופציה יקרה יותר מבחינה כלכלית, במשפחה בוחרים בעקביות בעסקת ליסינג כדי ליהנות מראש שקט, רכב חדש ובלי התעסקות במוסכים."
  },
  {
    id: 48,
    question: "איזה זמר שמים באוטו ואיזו תחושה זה נותן?",
    options: [
      "שומעים חדשות ברדיו כל הנסיעה",
      "שמים אברהם פריד באוטו ומרגישים שיא הנדיבות",
      "שמים שלמה ארצי באוטו ומרגישים בדרך לקיסריה",
      "שמים פלייליסט של הגשש החיוור"
    ],
    correctIndex: 1,
    explanation: "להפעיל שירים של אברהם פריד ברמקולים של הרכב בזמן הנסיעה מרגיש במשפחה כמו מחווה גדולה של פתיחת הלב, חגיגיות ושיא הנדיבות כלפי כל הנוסעים."
  },
  {
    id: 49,
    question: "מתי מסירים את הכיסויים מהספות בסלון?",
    options: [
      "אף פעם",
      "בשבתות וחגים",
      "כשהנכדים באים",
      "כשיש אורחים"
    ],
    correctIndex: 3,
    explanation: "ביומיום הספות בסלון מוגנות היטב בכיסויים כדי לשמור עליהן מפני בלאי ולכלוך, ורק כשמגיעים אורחים מסירים את הכיסויים כדי לחשוף את הסלון במלוא הדרו."
  },
  {
    id: 50,
    question: "איך מעבירים חוטי חשמל בבית?",
    options: [
      "בבוידעם",
      "בתוך תעלות סמויות מתחת לריצוף",
      "מסתירים חוטי חשמל מתחת לשטיח",
      "לאורך הקירות בבית"
    ],
    correctIndex: 3,
    explanation: "במקום לחצוב בקירות או להסתיר כבלים מאחורי רהיטים ושטיחים, הפתרון הפרקטי והגלוי לעין בבית הוא להעביר את חוטי החשמל והכבלים ישר לאורך הקירות."
  },
  {
    id: 51,
    question: "באיזה חומר משתמשים כדי לתקן ולחבר דברים בבית?",
    options: [
      "קודחים דיבלים בכל פינה",
      "משתמשים רק בברגים",
      "מדביקים הכול עם סלוטייפ שקוף",
      "מדביקים הכול עם דבק מגע"
    ],
    correctIndex: 3,
    explanation: "למה לקדוח, להבריג או להזמין בעל מקצוע כשאפשר לפתור כל תקלה בבית בשפופרת אחת? דבק מגע הוא כלי העבודה האולטימטיבי שבאמצעותו מדביקים ומחברים כמעט כל דבר."
  },
  {
    id: 52,
    question: "איך נועלים את דלת הבית?",
    options: [
      "נועלים את הדלת למעלה ולמטה",
      "נועלים רק את המנעול העליון",
      "נועלים רק כשיוצאים לחופשה",
      "משאירים דלת פתוחה"
    ],
    correctIndex: 0,
    explanation: "נעילה רגילה של המנעול המרכזי ממש לא מספיקה: כדי להרגיש בטוחים באמת, מקפידים לנעול את דלת הכניסה נעילה כפולה ומלאה – גם למעלה וגם למטה."
  },
  {
    id: 53,
    question: "איפה מחביאים מפתח רזרבי לבית?",
    options: [
      "מתחת לשטיח הכניסה",
      "איפשהו בגג",
      "מתחת לעציץ",
      "בארון החשמל בחדר המדרגות"
    ],
    correctIndex: 1,
    explanation: "במקום מקומות המחבוא הקלאסיים והצפויים מתחת לשטיח או לעציץ ליד הדלת, המפתח הרזרבי מוסתר במיקום אסטרטגי ומסתורי איפשהו על הגג – בתקווה שמי שנתקע בחוץ גם יזכור איפה בדיוק."
  },
  {
    id: 54,
    question: "מה הילדים עושים כשיש בבית אירועים של מבוגרים (למשל בוקלאב)?",
    options: [
      "שרים \"לילה טוב\" כמו בצלילי המוסיקה",
      "מתחבאים בחדר מאחורי הפגודה",
      "מגישים לאורחים כיבוד",
      "משתתפים בבוקלאב"
    ],
    correctIndex: 1,
    explanation: "כשהסלון מתמלא במבוגרים שמארחים מפגש בוקלאב או ערב חברתי, הילדים מפנים את הבמה ומוצאים לעצמם מחבוא סודי בחדר מאחורי הפגודה, משם אפשר להשקיף בשקט על המתרחש."
  },
  {
    id: 55,
    question: "מה היה המנהג של סבא יצחק (סבא של סבא גדי) בזמן שירת \"שלום עליכם\"?",
    options: [
      "לקרוא עיתון",
      "לשיר שלום עליכם תוך כדי הליכה מהירה במעגלים בסלון",
      "לתופף על השולחן",
      "לערוך את השולחן"
    ],
    correctIndex: 1,
    explanation: "אצל סבא יצחק (סבו של סבא גדי), קבלת פני מלאכי השרת בליל שבת לא הייתה עמידה סטטית ליד השולחן: הוא נהג לשיר 'שלום עליכם' במרץ ובקצב תוך כדי צעידה מהירה במעגלים ברחבי הסלון."
  },
  {
    id: 56,
    question: "מה קיבלנו לאפיקומן מסבא יעקב?",
    options: [
      "טיול משפחתי",
      "ניירות צבעוניים",
      "כסף",
      "משחק קופסה"
    ],
    correctIndex: 0,
    explanation: "נהגנו להתלבט על האפיקומן שנבקש מסבא יעקב, ותמיד בסוף סגרו על טיול משפחתי."
  },
  {
    id: 57,
    question: "מה קיבלנו לאפיקומן מסבי?",
    options: [
      "טיול משפחתי",
      "ניירות צבעוניים",
      "כסף",
      "משחק קופסה"
    ],
    correctIndex: 1,
    explanation: "בעוד שילדים אחרים חולמים על צעצועים גדולים או מתנות יקרות תמורת מציאת האפיקומן, אצל סבי הפרס הנחשק והקבוע היה חבילה של ניירות צבעוניים ליצירה."
  },
  {
    id: 58,
    question: "לאן הלכו בשבתות בצהריים?",
    options: [
      "לגן העצמאות",
      "לכיכר רבין",
      "לבית הכנסת הגדול",
      "לסבתי הגדולה"
    ],
    correctIndex: 3,
    explanation: "ביקור אצל סבתי הגדולה היה חלק בלתי נפרד משגרת השבת המשפחתית: בכל שבת בצהריים היו צועדים לבקר אותה – וכמובן נהנים מהקומפוט המסורתי שהכינה."
  },
  {
    id: 59,
    question: "מה אכלו למנה אחרונה אצל סבתי הגדולה?",
    options: [
      "עוגת תפוזים גבוהה",
      "מוס שוקולד",
      "עוגיות",
      "קומפוט פירות מבושלים"
    ],
    correctIndex: 3,
    explanation: "הקינוח הקלאסי שחיכה תמיד אצל סבתי הגדולה בביקורי השבת היה קומפוט פירות מבושלים – קינוח ביתי ונוסטלגי של פעם שאי אפשר היה לוותר עליו."
  },
  {
    id: 60,
    question: "איפה מבלים בכל החופש הגדול?",
    options: [
      "בחוף הים בתל אביב",
      "במעיינות באזור הרי ירושלים",
      "במועדון גולף",
      "בבריכה של קאונטרי דקל"
    ],
    correctIndex: 3,
    explanation: "במקום לחפש אטרקציות חדשות בכל יום של יולי-אוגוסט, הבית השני של המשפחה לאורך כל החופש הגדול הוא הבריכה של קאונטרי דקל."
  },
  {
    id: 61,
    question: "כמה דמי כיס בשבוע נותנים לילדים?",
    options: [
      "10 ₪",
      "2 ₪",
      "5 ₪",
      "20 ₪"
    ],
    correctIndex: 1,
    explanation: "במסגרת החינוך הפיננסי הצנוע והמחושב של המשפחה, תקציב דמי הכיס השבועי של הילדים עומד על סכום סמלי וקבוע של שני שקלים בלבד בשבוע."
  },
  {
    id: 62,
    question: "מה נוהגים להשאיר בתוך הרכב?",
    options: [
      "מטרייה מתקפלת",
      "כסף קטן",
      "בקבוק מים קפוא",
      "שמיכת פליז"
    ],
    correctIndex: 1,
    explanation: "תמיד טוב שנהיה מוכנים לכל תרחיש בדרך – מעגלת קניות בסופר ועד מדחן או צדקה – ולכן מקפידים להחזיק דרך קבע מלאי של כסף קטן ומטבעות בתוך הרכב."
  },
  {
    id: 63,
    question: "מה עושים ממש לפני שיוצאים מהבית?",
    options: [
      "מכבים את האורות",
      "מדליקים את הרדיו",
      "בודקים שהחלונות נעולים",
      "מכבים את המחשב"
    ],
    correctIndex: 1,
    explanation: "בניגוד לרוב האנשים שמכבים את כל מכשירי החשמל לפני שהם נועלים את הדלת, אצלנו דווקא מדליקים את הרדיו רגע לפני שיוצאים – כדי שהבית לא יישאר דומם וירגיש חי."
  },
  {
    id: 64,
    question: "על מה מדברים בשולחן שבת?",
    options: [
      "על מה היה בבית הכנסת",
      "על פרשת השבוע",
      "על פוליטיקה",
      "כל התשובות נכונות"
    ],
    correctIndex: 3,
    explanation: "השיחה סביב שולחן השבת המשפחתי לא מוגבלת לנושא אחד: עוברים בחופשיות מחוויות ורכילויות מבית הכנסת, דרך דברי תורה על פרשת השבוע ועד לדיונים סוערים על פוליטיקה ואקטואליה."
  },
  {
    id: 65,
    question: "איזה סלון יש לנו?",
    options: [
      "הסלון הכי גדול",
      "הסלון הכי מסודר",
      "הסלון הכי גבוה",
      "כל התשובות נכונות"
    ],
    correctIndex: 3,
    explanation: "הסלון שלנו הכי גבוה, הכי יפה והכי גדול בכל הארץ"
  },
  {
    id: 66,
    question: "הגיע אינסטלטור. מה עושים?",
    options: [
      "משאירים לו טיפ כפול כשהוא מסיים",
      "מזמינים אותו לקפה ועוגה לפני שהוא מתחיל לעבוד",
      "סומכים עליו בעיניים עצומות",
      "חושדים בו שהוא מרמה אותנו"
    ],
    correctIndex: 3,
    explanation: "הרגל משפחתי ידוע הוא לגשת בחשדנות בריאה לכל אינסטלטור או בעל מקצוע שנכנס הביתה – מתוך הנחת מוצא שהוא כנראה מנסה לנפח את המחיר או לרמות אותנו."
  },
  {
    id: 67,
    question: "איזו מחשבה עולה אחרי שרוכשים מוצר?",
    options: [
      "שהמחיר בארץ דווקא הוגן מאוד",
      "שעשיתי את עסקת חיי",
      "שתמיד יכולתי לקנות ביותר זול",
      "שכדאי לקנות עוד אחד"
    ],
    correctIndex: 2,
    explanation: "גם אם מצאנו מבצע מעולה, רגע אחרי התשלום תמיד מתגנבת התחושה המשפחתית המוכרת שבמקום אחר – או עם עוד קצת חיפוש – בוודאי היה אפשר להשיג את אותו מוצר במחיר זול יותר."
  },
  {
    id: 68,
    question: "על מי נוהגים לספר סיפורים?",
    options: [
      "על אורי",
      "על מורה למתמטיקה",
      "על הרב",
      "על השכנים מלמטה"
    ],
    correctIndex: 0,
    explanation: "אורי הוא דמות מיתולוגית במורשת הסיפורים המשפחתית, ותמיד מוצאים הזדמנות להעלות זיכרונות ולספר עליו סיפורים מצחיקים ובלתי נשכחים."
  },
  {
    id: 69,
    question: "מה מיוחד בטיולים של סבא גדי עם הנכדים?",
    options: [
      "שלא יודעים מתי חוזרים",
      "שישנים באוהלים",
      "שאוכלים רק במסעדות שוות",
      "שמצלמים הרבה"
    ],
    correctIndex: 0,
    explanation: "כשסבא גדי יוצא לטיול עם הנכדים, לוח הזמנים הוא בגדר המלצה בלבד: יוצאים לדרך בהתלהבות ובסקרנות, ואף אחד בבית לא באמת יודע מתי הטיול יסתיים ומתי כולם יחזרו."
  },
  {
    id: 70,
    question: "איפה מחביאים כסף בבית?",
    options: [
      "באגרטל",
      "בתוך ספרי קודש",
      "בקופת חיסכון",
      "אף אחד לא יודע. הוא הלך לאיבוד"
    ],
    correctIndex: 3,
    explanation: "נוהגים להחביא כסף במחבואים ממש טובים – ולשכוח איפה הם."
  },
  {
    id: 71,
    question: "בעד מי אנחנו?",
    options: [
      "בעד הטובים",
      "בעד הרעים",
      "בעד היהודים",
      "בעד הצדיקים"
    ],
    correctIndex: 1,
    explanation: "אנחנו תמיד בעד הרעים. כי אם לא נהיה בעדם, מי יעזור להם?"
  }
];

// ============================================================================
// PHOTOREALISTIC HUMOROUS PHOTOGRAPHY PROMPTS FOR ALL 71 QUESTIONS
// ============================================================================
const REALISTIC_PHOTO_SCENES = {
  1: "Candid warm humorous realistic photograph of a loving Jewish grandfather wearing a white kippah and festive Yom Kippur clothes leaning down to give a playful gentle kiss right on the tip of his smiling grandchild's nose in a sunlit living room, cinematic 35mm DSLR photography, shallow depth of field, natural expressions, no text",
  2: "Realistic humorous close-up photograph of an ornate silver menorah on Shabbat evening holding unusually giant thick colorful wax candles dripping dramatic waterfalls of melted wax onto a festive white tablecloth, warm golden candlelight glow, cozy Israeli living room background, 35mm DSLR photo, no text",
  3: "Humorous realistic photograph of an energetic elderly Israeli visitor standing in front of a classroom chalkboard abroad full of complex calculus and algebra equations while bewildered elementary school students stare in shock with wide eyes, warm natural classroom lighting, candid comedy photography, no text",
  4: "Heartwarming humorous realistic photograph of an adorable newborn baby boy wrapped in a traditional white wool Jewish tallit prayer shawl with blue stripes, looking cute and slightly bewildered in a cozy family living room, soft natural window light, 50mm portrait lens, no text",
  5: "Joyful realistic photograph of an Israeli family gathered around a beloved grandmother on Shavuot holiday, holding wheat stalks and a festive cheesecake with sparklers, everyone singing enthusiastically with big comedic smiles, warm sunlit dining room, candid DSLR photography, no text",
  6: "Appetizing humorous realistic close-up photograph of a traditional golden chicken soup bowl with two fluffy cloud-like matzah balls (kneidlach) and a silver spoon on a festive Shabbat table, warm steam rising, golden restaurant-style lighting, 35mm food photography, no text",
  7: "Humorous realistic photograph of a lively Israeli family arriving happily at a classic Tel Aviv Middle Eastern restaurant decorated with a whimsical framed painting of a friendly witch on the wall, Independence Day festive mood, warm candid photography, no text",
  8: "Nostalgic humorous realistic photograph of three generations of an Israeli family sitting on a cozy living room sofa laughing uncontrollably while watching a classic vintage Israeli comedy trio on TV on Independence Day night, warm lamp lighting, candid family photography, no text",
  9: "Heartwarming realistic photograph of a joyful family dressed in colorful Purim costumes handing ornate baskets of hamantaschen and treats to smiling elderly residents in a bright community lounge, warm natural lighting, candid documentary photography, no text",
  10: "Humorous realistic photograph of an Israeli family standing by a car trunk overflowing with suitcases at a scenic crossroads pointing in two directions toward a Galilee resort hotel and a Ramat Gan hotel, bright sunny spring day, comedy travel photography, no text",
  11: "Comedic realistic close-up photograph of a hotel dining room soup bowl containing two hilariously dense, heavy, rock-solid gray-brown matzah balls resembling actual smooth river stones while a diner holds a bent spoon in disbelief, warm dining hall lighting, 35mm DSLR photo, no text",
  12: "Humorous realistic photograph of a father climbing a wooden stepladder up into an open ceiling attic crawlspace (boidem) with a flashlight, handing down dusty boxes of Passover dishes to family members below, candid home comedy photography, no text",
  13: "Realistic photograph of a festive decorated Sukkah built right on the open rooftop of an Israeli apartment building overlooking city rooftops at sunset, palm fronds roof, colorful hanging decorations, warm golden hour photography, no text",
  14: "Humorous realistic photograph at the doorway from a rooftop terrace into a clean apartment living room, showing a row of dusty shoes neatly lined up outside while a family member points strictly at the shoes with a comedic serious expression, natural daylight, no text",
  15: "Candid humorous realistic photograph of family members scrubbing and polishing dining chairs with sponges and soap bubbles on a sunny balcony before Sukkot holiday, playful determined expressions, bright natural daylight, 35mm photography, no text",
  16: "Atmospheric realistic photograph of a Jewish family gathered around a dining table at twilight at the end of a holiday, singing a bittersweet traditional Yiddish melody by the warm glow of a braided havdalah candle, emotional cinematic lighting, no text",
  17: "Humorous realistic photograph of a punctual, neatly dressed German-Jewish (Yekke) gentleman checking his classic wristwatch while holding a Sephardic prayer book inside a traditional synagogue, playful cultural contrast, warm architectural photography, no text",
  18: "Realistic warm photograph inside a synagogue showing a Torah reader smiling happily while singing dramatic musical flourishes from an open Torah scroll, congregants listening with delighted expressions, warm wooden interior, 35mm photography, no text",
  19: "Humorous realistic photograph of a confident family member grinning proudly at the synagogue bimah during the Torah reading of the admonition verses while other congregants look amazed at his bravery, warm sunlit synagogue, candid photography, no text",
  20: "Comedic realistic close-up photograph of a study sheet with Hebrew biblical verses annotated with bright colorful hand-drawn arrows pointing up, down, and sideways instead of traditional cantillation marks, warm desk lamp lighting, 35mm macro photography, no text",
  21: "Humorous realistic photograph of two family members sitting at a table on Shabbat afternoon surrounded by five different open Talmud volumes stacked around them, scratching their heads with amused smiles as they start a brand new tractate from page 2 again, warm afternoon sunlight, no text",
  22: "Comedic realistic photograph of a family sitting around a completely empty dining table on late Shabbat afternoon, patting their full stomachs with satisfied smiles in front of spotless empty plates, warm golden sunset light through the window, no text",
  23: "Humorous realistic photograph of a family standing by an open apartment window on Friday evening, cupping their hands around their mouths and calling down dramatically to the street below before Shabbat dinner, warm evening street lighting, candid comedy photo, no text",
  24: "Comedic realistic photograph of a family standing around a set Shabbat table singing 'Shalom Aleichem' while one person anxiously checks the front door and a wall clock, playful suspenseful expressions, warm candlelit dining room, no text",
  25: "Joyful realistic photograph of kids and parents around a Shabbat dinner table holding small grace-after-meals booklets, taking turns leading verses and singing together with big enthusiastic smiles, warm festive lighting, 35mm photography, no text",
  26: "Humorous realistic photograph of two strong family members carefully carrying heavy ornate silver-crowned Torah scrolls down a synagogue staircase toward a heavy steel vault door below, heroic determined expressions, warm interior lighting, no text",
  27: "Intense comedic realistic photograph of a family leaning dramatically over a colorful world-conquest board game (Risk) spread across a living room table on Shabbat afternoon, rolling red dice with exaggerated strategic expressions, warm afternoon light, no text",
  28: "Realistic close-up portrait photograph of a cute smiling young boy wearing an ornate dark purple velvet kippah elaborately decorated with white pearls, festive Shabbat outfit, soft studio-quality natural light, 50mm lens, no text",
  29: "Appetizing humorous realistic three-part flat-lay photograph of a classic Israeli Shabbat food progression: creamy hummus bowl with pita and salads, roast chicken dinner, and a sunny morning spread of cheeses and burekas, bright natural food photography, no text",
  30: "Realistic gourmet food photograph of thinly sliced braised beef tongue plated elegantly with rich sauce and herbs on a festive holiday porcelain platter, warm celebratory dining table background, 35mm food photography, no text",
  31: "Humorous realistic photograph of a person casually placing a plate of chopped liver into a modern kitchen microwave and pressing the start button with a triumphant grin, bright home kitchen lighting, candid comedy photography, no text",
  32: "Appetizing realistic close-up photograph of a thick slice of braided challah bread generously ladled with rich, glossy hot mushroom sauce on a Shabbat dinner plate, warm golden lighting, shallow depth of field, no text",
  33: "Humorous realistic photograph of family members standing right next to a sizzling stovetop frying pan, sneaking piping-hot thin crispy golden schnitzels directly from the pan with forks before they ever reach a serving plate, warm kitchen lighting, no text",
  34: "Realistic photograph of an impressively tall, golden, fluffy orange chiffon cake rising high above its baking pan on a kitchen counter next to fresh oranges, proud home baker smiling in the background, warm sunlit kitchen, no text",
  35: "Appetizing realistic close-up photograph of a rich, glossy braided chocolate yeast babka cake sliced open to reveal thick decadent layers of melted dark chocolate, warm bakery lighting, 35mm food photography, no text",
  36: "Realistic photograph of an elegant luxury patisserie display window filled with elaborate cakes and pastries while a happy customer walks out carrying a sleek gold-ribboned bakery box, warm city street lighting, no text",
  37: "Humorous realistic photograph of a shocked customer holding a tiny gourmet jelly doughnut (sufganiyah) in one hand and staring in wide-eyed comedic disbelief at a long paper receipt in the other hand outside a boutique bakery, candid photography, no text",
  38: "Comedic realistic photograph of a hot cheesy pepperoni-free Israeli pizza box being handed at the front door on Saturday night while the buyer dramatically keeps their wallet firmly closed in their pocket, warm doorway lighting, no text",
  39: "Humorous realistic photograph of a family hastily singing Happy Birthday around a whipped-cream cake with lit sparklers in the living room while someone points urgently at a clock minutes before Shabbat candle lighting, candid comedy photo, no text",
  40: "Humorous realistic photograph of stylish brothers dressed in sharp suits for a Bar Mitzvah proudly showing off bright purple paper belts around their waists with big comedic grins, festive event hall lighting, 35mm photography, no text",
  41: "Warm realistic close-up photograph of a white satin challah cover featuring a heartfelt handwritten Bar Mitzvah blessing written in sparkling colorful gel pens, placed next to colorful gel pens on a wooden table, soft natural lighting, no text",
  42: "Comedic realistic photograph of a person sitting at a morning coffee table actually reading a popular tabloid newspaper while prominently displaying a prestigious broadsheet newspaper neatly folded on top for guests to see, morning sunlight, no text",
  43: "Humorous realistic photograph of a car parked briefly outside a bustling artisan bakery while a traffic warden places a yellow parking ticket under the windshield wiper and the driver runs out holding a bag of fresh pastries in dismay, daylight street photo, no text",
  44: "Comedic realistic photograph of a determined person sitting at a home desk surrounded by tall stacks of formal appeal letters and folders, typing an intense letter to contest a single parking ticket with a triumphant smirk, warm desk lamp lighting, no text",
  45: "Humorous realistic photograph of an entryway whiteboard inside a home hallway featuring a hand-drawn neighborhood street map with a toy car magnet marking exactly where the family car is parked tonight, bright hallway lighting, no text",
  46: "Hilarious realistic photograph of a family sedan driving down a sunny residential street with a tied black plastic garbage bag perched carefully on top of the car roof like a lucky charm, candid comedy street photography, no text",
  47: "Humorous realistic photograph of a happy driver standing next to a shiny brand-new leased car signing a thick stack of expensive-looking paperwork with a carefree smile, bright dealership sunlight, 35mm photography, no text",
  48: "Joyful realistic photograph inside a family car on a road trip where the driver turns up the car stereo volume knob with an expression of pure royal generosity and joy as passengers cheer, warm golden sunset through car windows, no text",
  49: "Comedic realistic photograph of family members dramatically pulling protective fabric slipcovers off plush living room sofas like magicians unveiling a masterpiece right as guests ring the doorbell, bright living room photography, no text",
  50: "Humorous realistic photograph of a tidy home hallway wall where neat bundles of black and white electrical cables run openly and proudly in straight geometric lines right across the painted plaster wall, clean interior photography, no text",
  51: "Comedic realistic photograph of a home handyman holding a yellow tube of contact cement glue as the universal solution to fix everything from a wooden chair leg to a picture frame, playful confident grin, warm home lighting, no text",
  52: "Humorous realistic photograph of a heavy front apartment door being locked with both a high top deadbolt and a low bottom floor bolt simultaneously, dramatic security-minded hand turning the keys, warm hallway lighting, no text",
  53: "Comedic realistic photograph of a shiny brass house key cleverly hidden behind a terracotta planter on a sunlit residential rooftop among vents and tiles, shallow depth of field, daylight architectural photography, no text",
  54: "Humorous realistic photograph of two curious kids peeking out playfully from behind an ornate decorative wooden pagoda screen while adults have a lively book club discussion in the background living room, warm evening lighting, no text",
  55: "Joyful realistic photograph of an energetic elderly grandfather walking briskly in circles around a candlelit Shabbat dining room table while singing 'Shalom Aleichem' with arms raised happily, warm nostalgic family photography, no text",
  56: "Heartwarming realistic photograph of a smiling grandfather holding a folded map and backpack surrounded by excited grandchildren ready for a surprise family road trip, bright sunny outdoor morning light, 35mm photography, no text",
  57: "Joyful realistic close-up photograph of an older gentleman presenting a crisp fan of vibrant multicolored construction papers as an Afikoman prize to delighted children at a Passover table, warm festive lighting, no text",
  58: "Heartwarming realistic photograph of a multi-generational family strolling together along a tree-lined Israeli neighborhood sidewalk on a sunny Shabbat afternoon on their way to visit great-grandmother, warm golden sunlight, no text",
  59: "Nostalgic realistic close-up photograph of a vintage glass dessert bowl filled with homemade simmered fruit compote (apples, plums, and apricots in ruby syrup) on a lace tablecloth at grandmother's house, soft warm lighting, no text",
  60: "Bright sunny realistic summer photograph of happy family members lounging and splashing at a classic Israeli neighborhood country club swimming pool surrounded by palm trees and blue deck chairs, vibrant summer daylight, no text",
  61: "Humorous realistic macro photograph of two shiny Israeli 1-Shekel coins sitting neatly in a child's open palm as the official weekly allowance, warm natural lighting, shallow depth of field, no text",
  62: "Realistic close-up photograph of a car center console cupholder overflowing with jingling Israeli coins and small change ready for shopping carts and parking meters, bright daylight through car window, no text",
  63: "Humorous realistic photograph of a person at the front door about to leave the house, reaching back to turn on a classic retro tabletop radio so the empty apartment stays lively, warm hallway lighting, no text",
  64: "Lively realistic photograph of an animated Israeli family Shabbat dinner table where everyone is gesturing passionately in a spirited debate mixing Torah commentary, synagogue news, and politics, warm candlelit dining room, no text",
  65: "Impressive realistic wide-angle architectural photograph of an extraordinarily spacious, sunlit living room with soaring high ceilings, tall windows, and grand comfortable seating, magazine-worthy interior photography, no text",
  66: "Comedic realistic photograph of a plumber kneeling under a kitchen sink with a wrench while the homeowner stands right behind him squinting suspiciously with arms crossed like a detective, bright kitchen lighting, no text",
  67: "Humorous realistic photograph of a shopper holding a newly purchased shopping bag and staring thoughtfully at a store receipt with a classic expression of 'I definitely could have found this cheaper somewhere else', daylight street photo, no text",
  68: "Warm humorous realistic photograph of a family gathered in a cozy living room leaning in eagerly while someone tells an animated, hilarious story about legendary family member Uri, warm evening lighting, candid photography, no text",
  69: "Comedic realistic photograph of a cheerful grandfather leading grandchildren on a scenic nature trail hike at sunset, pointing enthusiastically toward the horizon with no watch in sight, warm golden hour photography, no text",
  70: "Humorous realistic photograph of a person looking puzzled while searching inside random books, vases, and drawers around a living room trying to remember their own brilliant secret hiding spot for cash, warm home lighting, no text",
  71: "Hilarious dramatic realistic photograph of a family cheering enthusiastically from a living room couch while watching a classic movie villain on screen, holding popcorn with playful mischievous grins, cinematic TV glow lighting, no text"
};

// ============================================================================
// KAHOOT ANSWER STYLES & AVATARS
// ============================================================================
const ANSWER_THEMES = [
  {
    bg: 'bg-[#E21B3C]',
    hover: 'hover:bg-[#c81634]',
    border: 'border-[#a61029]',
    label: 'א',
    shape: 'triangle'
  },
  {
    bg: 'bg-[#1368CE]',
    hover: 'hover:bg-[#1057ad]',
    border: 'border-[#0c4387]',
    label: 'ב',
    shape: 'diamond'
  },
  {
    bg: 'bg-[#D89E00]',
    hover: 'hover:bg-[#b88600]',
    border: 'border-[#8f6800]',
    label: 'ג',
    shape: 'circle'
  },
  {
    bg: 'bg-[#26890C]',
    hover: 'hover:bg-[#1f710a]',
    border: 'border-[#165206]',
    label: 'ד',
    shape: 'square'
  }
];

const AVATARS = [
  '👑', '🦁', '🦉', '🦊', '🐻', '🐼', '🐨', '🐯',
  '🐸', '🐙', '🦄', '🐝', '🐢', '🐬', '🦩', '🦚',
  '🍕', '🍩', '🍊', '🕯️', '📜', '🚗', '🎩', '🎈'
];

const MOCK_NAMES = [
  { name: 'סבא גדי', avatar: '👑' },
  { name: 'סבתא', avatar: '🦉' },
  { name: 'תמרי', avatar: '🦄' },
  { name: 'אורי', avatar: '🦁' },
  { name: 'יעלי', avatar: '🦩' }
];

// ============================================================================
// WARM, PLEASANT RHYTHMIC GROOVE MUSIC & SOUND EFFECTS ENGINE (WEB AUDIO API)
// ============================================================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.volume = 0.55;
    this.bgmTimer = null;
    this.bgmMode = 'NONE'; // 'NONE' | 'LOBBY' | 'QUESTION' | 'PODIUM'
    this.step = 0;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(isMuted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
    if (isMuted) {
      this.stopMusic();
    } else if (this.bgmMode !== 'NONE') {
      const currentMode = this.bgmMode;
      this.bgmMode = 'NONE';
      this.startMusic(currentMode);
    }
  }

  // Warm filtered electric-piano / Rhodes tone
  playWarmNote(freq, duration = 0.4, delay = 0, vol = 0.14, cutoff = 1100) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.masterGain) return;

      const now = this.ctx.currentTime + delay;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now); // gentle bell overtone

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.18, duration));

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.03);
      osc2.stop(now + duration + 0.03);
    } catch (e) {}
  }

  // Deep warm rounded bass note
  playWarmBass(freq, duration = 0.35, vol = 0.22) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.masterGain) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (e) {}
  }

  // Soft brushed acoustic kick
  playSoftKick(vol = 0.22) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(105, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) {}
  }

  // Subtle soft shaker brush
  playSoftShaker(accent = false) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const dur = 0.045;
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(5200, now);
      filter.Q.setValueAtTime(1.8, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(accent ? 0.045 : 0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    } catch (e) {}
  }

  startMusic(mode = 'LOBBY') {
    if (this.bgmMode === mode && this.bgmTimer) return;
    this.stopMusic();
    this.bgmMode = mode;
    if (this.muted || mode === 'NONE') return;

    this.step = 0;
    // Smooth rhythmic groove (~112 BPM in Lobby, ~122 BPM during Questions)
    const stepMs = mode === 'QUESTION' ? 245 : 268;

    // Warm jazzy/funky chord progression: Cmaj9 -> Am9 -> Fmaj9 -> G13
    const chords = {
      0: [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
      8: [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
      16: [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
      24: [196.0, 246.94, 329.63, 349.23, 440.0]  // G13
    };

    // Syncopated groovy bassline across 32 sixteenth steps
    const bassPattern = [
      130.81, 0, 0, 130.81, 0, 164.81, 196.0, 0,
      110.0, 0, 0, 110.0, 0, 130.81, 164.81, 0,
      87.31, 0, 0, 87.31, 0, 110.0, 130.81, 0,
      98.0, 0, 123.47, 0, 146.83, 0, 110.0, 123.47
    ];

    // Gentle melodic Rhodes motif
    const melodyPattern = [
      659.25, 0, 0, 587.33, 0, 523.25, 0, 392.0,
      493.88, 0, 0, 523.25, 0, 587.33, 0, 0,
      523.25, 0, 0, 493.88, 0, 440.0, 0, 392.0,
      440.0, 0, 493.88, 0, 587.33, 0, 659.25, 0
    ];

    const tick = () => {
      if (this.muted || this.bgmMode === 'NONE') return;
      const s = this.step % 32;

      // Soft warm kick on beats 1 & 3 (plus gentle syncopation)
      if (s % 8 === 0 || s % 8 === 3 || (mode === 'QUESTION' && s % 8 === 6)) {
        this.playSoftKick(mode === 'QUESTION' ? 0.24 : 0.19);
      }

      // Soft shaker groove on off-beats
      if (s % 2 === 1) {
        this.playSoftShaker(s % 4 === 3);
      }

      // Warm Rhodes chord pads on bar changes & syncopated pushes
      if (chords[s]) {
        chords[s].forEach((freq, idx) => {
          this.playWarmNote(freq, 1.45, idx * 0.015, 0.055, 980);
        });
      } else if (s % 8 === 5) {
        const activeBar = Math.floor(s / 8) * 8;
        const chord = chords[activeBar];
        if (chord) {
          chord.slice(1, 4).forEach((freq) => {
            this.playWarmNote(freq, 0.45, 0, 0.045, 920);
          });
        }
      }

      // Smooth warm bassline
      const bassFreq = bassPattern[s];
      if (bassFreq > 0) {
        this.playWarmBass(bassFreq, 0.36, 0.2);
      }

      // Gentle melodic pluck
      const melFreq = melodyPattern[s];
      if (melFreq > 0) {
        this.playWarmNote(melFreq, 0.38, 0, mode === 'QUESTION' ? 0.085 : 0.07, 1300);
      }

      this.step += 1;
    };

    tick();
    this.bgmTimer = setInterval(tick, stepMs);
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playJoin() {
    this.playWarmNote(523.25, 0.22, 0, 0.16, 1600);
    this.playWarmNote(659.25, 0.3, 0.09, 0.18, 1800);
  }

  playTick(urgent = false) {
    this.playWarmNote(urgent ? 784 : 440, 0.09, 0, urgent ? 0.14 : 0.07, 1400);
  }

  playAnswerLock() {
    this.playWarmNote(587.33, 0.18, 0, 0.15, 1600);
    this.playWarmNote(880, 0.25, 0.08, 0.16, 1800);
  }

  playCorrect() {
    this.playWarmNote(523.25, 0.22, 0, 0.18, 1800);
    this.playWarmNote(659.25, 0.22, 0.1, 0.18, 1900);
    this.playWarmNote(783.99, 0.24, 0.2, 0.2, 2000);
    this.playWarmNote(1046.5, 0.45, 0.3, 0.22, 2200);
  }

  playWrong() {
    this.playWarmNote(311.13, 0.28, 0, 0.14, 900);
    this.playWarmNote(261.63, 0.42, 0.18, 0.14, 800);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.52, 0.66];
    notes.forEach((n, i) => this.playWarmNote(n, 0.32, times[i], 0.2, 2000));
  }
}

const sfx = new SoundFX();

// ============================================================================
// AI REALISTIC HUMOROUS PHOTO GENERATOR & CACHE
// ============================================================================
const AI_PHOTO_CACHE_KEY = 'family_quiz_realistic_photos_v1';
const memoryPhotoCache = {};
const inFlightRequests = {};

function loadSavedPhotosFromStorage() {
  try {
    const raw = localStorage.getItem(AI_PHOTO_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      Object.assign(memoryPhotoCache, parsed);
    }
  } catch (e) {}
}

function savePhotoToStorage(questionId, dataUrl) {
  memoryPhotoCache[questionId] = dataUrl;
  try {
    const keys = Object.keys(memoryPhotoCache);
    // Keep up to 25 photos in localStorage to stay safely under storage quota
    if (keys.length > 25) {
      delete memoryPhotoCache[keys[0]];
    }
    localStorage.setItem(AI_PHOTO_CACHE_KEY, JSON.stringify(memoryPhotoCache));
  } catch (e) {
    // If localStorage is full, keep in memory cache
  }
}

async function generateRealisticHumorousPhoto(questionId, forceRegenerate = false) {
  if (!forceRegenerate && memoryPhotoCache[questionId]) {
    return memoryPhotoCache[questionId];
  }
  if (!forceRegenerate && inFlightRequests[questionId]) {
    return inFlightRequests[questionId];
  }

  const qObj = ALL_QUESTIONS.find((q) => q.id === questionId) || ALL_QUESTIONS[0];
  const scenePrompt =
    REALISTIC_PHOTO_SCENES[questionId] ||
    `Candid humorous realistic 35mm DSLR photograph of an Israeli family enjoying a funny moment related to: ${qObj.question} - ${qObj.options[qObj.correctIndex]}. Warm natural lighting, expressive comedy faces, photorealistic, no text inside image.`;

  const loadImageFromUrl = (url, timeoutMs = 9000) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => {
        img.src = '';
        resolve(null);
      }, timeoutMs);

      img.onload = () => {
        clearTimeout(timer);
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 800;
          canvas.height = img.naturalHeight || 500;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch (e) {
          // Fallback to direct URL if canvas is tainted
          resolve(url);
        }
      };

      img.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };

      img.src = url;
    });

  const promise = (async () => {
    try {
      // 1. Try self-hosted Railway backend proxy first when deployed externally (when GEMINI_API_KEY is set)
      if (!firebaseConfig) {
        const serverRes = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId, prompt: scenePrompt })
        });
        if (serverRes.ok) {
          const serverData = await serverRes.json();
          if (serverData?.imageUrl) {
            savePhotoToStorage(questionId, serverData.imageUrl);
            return serverData.imageUrl;
          }
        }
      }

      // 2. Try Gemini Image Generation API directly (works inside Canvas environment)
      if (firebaseConfig) {
        const apiKey = '';
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent?key=${apiKey}`;
        const payload = {
          contents: [{ parts: [{ text: scenePrompt }] }],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE']
          }
        };

        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          const base64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
          if (base64) {
            const dataUrl = `data:image/png;base64,${base64}`;
            savePhotoToStorage(questionId, dataUrl);
            return dataUrl;
          }
        }
      }

      // 3. Free realistic AI image endpoint fallback for Railway without needing an API key
      const seed = forceRegenerate ? `${questionId}_${Date.now()}` : `family_quiz_${questionId}`;
      const freeAiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        scenePrompt
      )}?width=800&height=500&nologo=true&seed=${encodeURIComponent(seed)}`;
      const loadedUrl = await loadImageFromUrl(freeAiUrl, 12000);
      if (loadedUrl) {
        savePhotoToStorage(questionId, loadedUrl);
        return loadedUrl;
      }

      return null;
    } catch (err) {
      return null;
    } finally {
      delete inFlightRequests[questionId];
    }
  })();

  inFlightRequests[questionId] = promise;
  return promise;
}

// ============================================================================
// SHAPE ICON COMPONENT
// ============================================================================
function ShapeIcon({ shape, className = 'w-6 h-6' }) {
  switch (shape) {
    case 'triangle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <polygon points="12,3 22,20 2,20" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <polygon points="12,2 22,12 12,22 2,12" />
        </svg>
      );
    case 'circle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <circle cx="12" cy="12" r="9.5" />
        </svg>
      );
    case 'square':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
        </svg>
      );
  }
}

// ============================================================================
// QR CODE GENERATOR COMPONENT
// ============================================================================
function QRCodeDisplay({ value, size = 200 }) {
  const [imgError, setImgError] = useState(false);

  const matrix = useMemo(() => {
    const cells = [];
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    const grid = 21;
    for (let r = 0; r < grid; r++) {
      const row = [];
      for (let c = 0; c < grid; c++) {
        const isTopLeft = r < 7 && c < 7;
        const isTopRight = r < 7 && c >= grid - 7;
        const isBottomLeft = r >= grid - 7 && c < 7;
        if (isTopLeft || isTopRight || isBottomLeft) {
          const lr = isBottomLeft ? r - (grid - 7) : r;
          const lc = isTopRight ? c - (grid - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          row.push(border || center);
        } else {
          const bit = Math.abs(Math.sin(hash + r * 31 + c * 17)) > 0.48;
          row.push(bit);
        }
      }
      cells.push(row);
    }
    return cells;
  }, [value]);

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size * 2}x${size * 2}&margin=8&data=${encodeURIComponent(value)}`;

  return (
    <div
      className="bg-white p-3 rounded-2xl shadow-xl border-4 border-amber-300 inline-flex items-center justify-center"
      style={{ width: size + 24, height: size + 24 }}
    >
      {!imgError ? (
        <img
          src={qrUrl}
          alt="סרקו קוד QR להצטרפות"
          width={size}
          height={size}
          className="rounded-lg object-contain"
          onError={() => setImgError(true)}
        />
      ) : (
        <svg viewBox="0 0 21 21" width={size} height={size} className="rounded-lg">
          <rect width="21" height="21" fill="#ffffff" />
          {matrix.map((row, r) =>
            row.map((filled, c) =>
              filled ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#1e1b4b" /> : null
            )
          )}
        </svg>
      )}
    </div>
  );
}

// ============================================================================
// PHOTOREALISTIC HUMOROUS PHOTO DISPLAY COMPONENT (NO CARTOON DRAWINGS)
// ============================================================================
function QuestionPhotoCard({ questionId, customImage, onPhotoGenerated }) {
  const [aiPhoto, setAiPhoto] = useState(() => memoryPhotoCache[questionId] || null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const activeImage = customImage || aiPhoto;

  useEffect(() => {
    let mounted = true;
    if (customImage) return;

    if (memoryPhotoCache[questionId]) {
      setAiPhoto(memoryPhotoCache[questionId]);
      setLoading(false);
      setFailed(false);
      return;
    }

    setAiPhoto(null);
    setLoading(true);
    setFailed(false);

    generateRealisticHumorousPhoto(questionId, false).then((url) => {
      if (!mounted) return;
      setLoading(false);
      if (url) {
        setAiPhoto(url);
        if (onPhotoGenerated) onPhotoGenerated(questionId, url);
      } else {
        setFailed(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, [questionId, customImage]);

  const handleRegenerate = async () => {
    setLoading(true);
    setFailed(false);
    const url = await generateRealisticHumorousPhoto(questionId, true);
    setLoading(false);
    if (url) {
      setAiPhoto(url);
      if (onPhotoGenerated) onPhotoGenerated(questionId, url);
    } else {
      setFailed(true);
    }
  };

  if (activeImage) {
    return (
      <div className="group relative w-full h-52 sm:h-64 md:h-72 rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200 bg-slate-950 flex items-center justify-center">
        <img
          src={activeImage}
          alt={`תמונה לשאלה ${questionId}`}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md text-white/90 text-xs font-bold px-3 py-1.5 rounded-full border border-white/15">
          <Camera className="w-3.5 h-3.5 text-amber-300" />
          <span>שאלה #{questionId}</span>
        </div>
        {!customImage && (
          <button
            type="button"
            onClick={handleRegenerate}
            title="צור תמונה ריאליסטית חדשה"
            className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-black/70 hover:bg-black/90 text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/20"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
            <span>צלם מחדש</span>
          </button>
        )}
      </div>
    );
  }

  // Sleek Cinema Studio Frame while generating or if API key isn't configured on external host
  return (
    <div className="relative w-full h-52 sm:h-64 md:h-72 rounded-3xl overflow-hidden shadow-xl border border-indigo-400/30 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 flex flex-col items-center justify-center text-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.16),transparent_60%)] pointer-events-none" />
      {loading ? (
        <>
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center mb-3">
            <Loader2 className="w-7 h-7 text-amber-300 animate-spin" />
          </div>
          <p className="text-base sm:text-lg font-bold text-amber-200">מייצר תמונה ריאליסטית משעשעת...</p>
          <p className="text-xs text-indigo-200/80 mt-1">שאלה #{questionId} • צילום AI מותאם אישית</p>
        </>
      ) : (
        <>
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-3">
            <Camera className="w-6 h-6 text-amber-300" />
          </div>
          <p className="text-sm sm:text-base font-bold text-indigo-100 max-w-md">
            {failed
              ? 'ניתן להעלות תמונה אמיתית מהמשפחה בעריכת השאלות, או להגדיר GEMINI_API_KEY ב-Railway ליצירה אוטומטית.'
              : `סצנה משפחתית #${questionId}`}
          </p>
          <button
            type="button"
            onClick={handleRegenerate}
            className="mt-3 inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-indigo-950 font-bold text-xs px-4 py-2 rounded-xl transition"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>נסה ליצור תמונה שוב</span>
          </button>
        </>
      )}
    </div>
  );
}

// ============================================================================
// CONFETTI OVERLAY FOR PODIUM
// ============================================================================
function ConfettiOverlay() {
  const pieces = useMemo(() => {
    const colors = ['#FACC15', '#F43F5E', '#3B82F6', '#10B981', '#A855F7', '#FB923C'];
    return Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      left: `${(i * 23) % 100}%`,
      delay: `${(i % 10) * 0.25}s`,
      duration: `${2.5 + (i % 5) * 0.4}s`,
      color: colors[i % colors.length],
      size: 8 + (i % 8)
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0.7; }
        }
      `}</style>
      {pieces.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: -20,
            left: p.left,
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: '2px',
            animation: `confettiFall ${p.duration} linear ${p.delay} infinite`
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// RAILWAY DEPLOYMENT KIT GENERATOR (1-CLICK DOWNLOADABLE FILES)
// ============================================================================
function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const RAILWAY_PACKAGE_JSON = `{
  "name": "family-traditions-quiz",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.19.2",
    "firebase": "^10.12.2",
    "lucide-react": "^0.395.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4",
    "vite": "^5.3.1"
  }
}`;

const RAILWAY_SERVER_JS = `const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));

// In-memory rooms & players store for real-time multiplayer on Railway
const rooms = new Map();

// Create a new room
app.post('/api/rooms', (req, res) => {
  const { pin, hostId, questionIds, timePerQuestion, customImages } = req.body;
  const room = {
    pin,
    hostId,
    status: 'LOBBY',
    currentQuestionIndex: 0,
    questionIds: questionIds || [],
    timePerQuestion: timePerQuestion ?? 20,
    customImages: customImages || {},
    questionStartedAt: Date.now(),
    players: {}
  };
  rooms.set(pin, room);
  res.json(room);
});

// Get room state + sorted players
app.get('/api/rooms/:pin', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const playersList = Object.values(room.players).sort((a, b) => (b.score || 0) - (a.score || 0));
  res.json({ room, players: playersList });
});

// Update room state (start game, reveal, leaderboard, next question)
app.patch('/api/rooms/:pin', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  Object.assign(room, req.body);
  if (req.body.resetPlayers) {
    Object.values(room.players).forEach((p) => {
      p.score = 0;
      p.streak = 0;
      p.lastGain = 0;
      p.lastAnswerChoice = null;
      p.lastAnsweredIndex = -1;
    });
    delete room.resetPlayers;
  }
  res.json({ ok: true, room });
});

// Join room as player
app.post('/api/rooms/:pin/join', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const { playerId, name, avatar, isMock } = req.body;
  room.players[playerId] = {
    id: playerId,
    name,
    avatar: avatar || '🦁',
    score: 0,
    streak: 0,
    lastGain: 0,
    lastAnswerChoice: null,
    lastAnsweredIndex: -1,
    isMock: Boolean(isMock),
    joinedAt: Date.now()
  };
  res.json({ ok: true, player: room.players[playerId] });
});

// Submit player answer
app.post('/api/rooms/:pin/answer', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const { playerId, score, streak, lastGain, lastAnswerChoice, lastAnsweredIndex } = req.body;
  if (room.players[playerId]) {
    Object.assign(room.players[playerId], {
      score,
      streak,
      lastGain,
      lastAnswerChoice,
      lastAnsweredIndex
    });
  }
  res.json({ ok: true });
});

// Optional Gemini Realistic Image Generator Proxy (set GEMINI_API_KEY in Railway Variables)
app.post('/api/generate-image', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(400).json({ error: 'No GEMINI_API_KEY configured' });
  try {
    const { prompt } = req.body;
    const apiUrl = \`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent?key=\${apiKey}\`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
      })
    });
    const data = await response.json();
    const base64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (base64) {
      return res.json({ imageUrl: \`data:image/png;base64,\${base64}\` });
    }
    res.status(500).json({ error: 'No image generated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built Vite React frontend
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(\`Family Traditions Quiz running on port \${PORT}\`);
});
`;

const RAILWAY_INDEX_HTML = `<!DOCTYPE html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>חידון המסורות המשפחתיות</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`;

const RAILWAY_VITE_CONFIG = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()]
});
`;

const RAILWAY_TAILWIND_CONFIG = `export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: []
};
`;

const RAILWAY_POSTCSS_CONFIG = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
`;

const RAILWAY_MAIN_JSX = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

const RAILWAY_INDEX_CSS = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth / Client ID state
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Navigation / Role state: 'LANDING' | 'HOST_LOBBY' | 'HOST_GAME' | 'PLAYER_JOIN' | 'PLAYER_GAME' | 'SOLO_DEMO'
  const [view, setView] = useState('LANDING');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);

  // Room & Multiplayer state
  const [roomPin, setRoomPin] = useState('');
  const [inputPin, setInputPin] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [players, setPlayers] = useState([]);
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Player identity
  const [playerName, setPlayerName] = useState('');
  const [playerAvatar, setPlayerAvatar] = useState('🦁');
  const [myPlayerId, setMyPlayerId] = useState('');

  // Host configuration
  const [questionCount, setQuestionCount] = useState(71);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [customImages, setCustomImages] = useState({});
  const [generatingAiId, setGeneratingAiId] = useState(null);
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [showRailwayModal, setShowRailwayModal] = useState(false);
  const [editorSearch, setEditorSearch] = useState('');

  // Timer state
  const [timeLeft, setTimeLeft] = useState(20);
  const timerRef = useRef(null);

  // Solo demo state
  const [soloIndex, setSoloIndex] = useState(0);
  const [soloPhase, setSoloPhase] = useState('QUESTION'); // 'QUESTION' | 'REVEAL' | 'PODIUM'
  const [soloSelected, setSoloSelected] = useState(null);
  const [soloScore, setSoloScore] = useState(0);
  const [soloStreak, setSoloStreak] = useState(0);
  const [soloCorrectCount, setSoloCorrectCount] = useState(0);
  const [soloTimeLeft, setSoloTimeLeft] = useState(20);
  const [soloQuestions, setSoloQuestions] = useState(ALL_QUESTIONS);

  // Load saved AI realistic photos on mount
  useEffect(() => {
    loadSavedPhotosFromStorage();
  }, []);

  // Toggle sound mute & volume
  const toggleMute = () => {
    const nextMuted = !muted;
    sfx.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    sfx.setVolume(nextVol);
    if (nextVol > 0 && muted) {
      sfx.setMuted(false);
      setMuted(false);
    }
  };

  // Start / switch pleasant rhythmic background music according to current game phase
  useEffect(() => {
    if (muted) {
      sfx.stopMusic();
      return;
    }
    if (view === 'HOST_LOBBY') {
      sfx.startMusic('LOBBY');
    } else if (view === 'HOST_GAME') {
      if (roomData?.status === 'QUESTION') {
        sfx.startMusic('QUESTION');
      } else if (roomData?.status === 'PODIUM') {
        sfx.startMusic('PODIUM');
      } else {
        sfx.startMusic('LOBBY');
      }
    } else if (view === 'SOLO_DEMO') {
      if (soloPhase === 'QUESTION') {
        sfx.startMusic('QUESTION');
      } else {
        sfx.startMusic('LOBBY');
      }
    } else {
      sfx.stopMusic();
    }
  }, [view, roomData?.status, soloPhase, muted]);

  // Preload upcoming realistic AI photos in the background
  useEffect(() => {
    if (view === 'SOLO_DEMO') {
      const next1 = soloQuestions[soloIndex + 1];
      const next2 = soloQuestions[soloIndex + 2];
      if (next1 && !customImages[next1.id]) generateRealisticHumorousPhoto(next1.id);
      if (next2 && !customImages[next2.id]) generateRealisticHumorousPhoto(next2.id);
    } else if (view === 'HOST_GAME' && roomData?.questionIds) {
      const idx = roomData.currentQuestionIndex || 0;
      const nextId1 = roomData.questionIds[idx + 1];
      const nextId2 = roomData.questionIds[idx + 2];
      if (nextId1 && !customImages[nextId1]) generateRealisticHumorousPhoto(nextId1);
      if (nextId2 && !customImages[nextId2]) generateRealisticHumorousPhoto(nextId2);
    } else if (view === 'HOST_LOBBY') {
      // Preload first 2 questions while waiting in lobby
      generateRealisticHumorousPhoto(ALL_QUESTIONS[0].id);
      generateRealisticHumorousPhoto(ALL_QUESTIONS[1].id);
    }
  }, [view, soloIndex, soloQuestions, roomData?.currentQuestionIndex, roomData?.questionIds, customImages]);

  // Inject Calibri-style Hebrew Typography (Assistant & Rubik)
  const FontStyleInjector = () => (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;500;600;700;800&family=Rubik:wght@400;500;600;700&display=swap');
      *, *::before, *::after, body, button, input, select, textarea, svg, text {
        font-family: 'Assistant', 'Calibri', 'Rubik', 'Segoe UI', sans-serif !important;
        letter-spacing: 0 !important;
      }
      .font-black {
        font-weight: 700 !important;
      }
      .tracking-tight {
        letter-spacing: 0 !important;
      }
    `}</style>
  );

  // 1. Initialize Auth (Firebase in Canvas, local browser UID on Railway)
  useEffect(() => {
    if (!auth) {
      let localId = sessionStorage.getItem('family_quiz_uid');
      if (!localId) {
        localId = 'user_' + Math.random().toString(36).slice(2, 11);
        sessionStorage.setItem('family_quiz_uid', localId);
      }
      setUser({ uid: localId });
      setAuthReady(true);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 2. Check URL ?pin=XXXXXX for direct QR code join
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const pinParam = params.get('pin');
      if (pinParam && /^\d{6}$/.test(pinParam)) {
        setInputPin(pinParam);
        setView('PLAYER_JOIN');
      }
    }
  }, []);

  // 3. Subscribe to Room & Players (Firestore in Canvas, REST polling on Railway)
  useEffect(() => {
    if (!user || !roomPin) return;

    if (db) {
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
      const unsubRoom = onSnapshot(
        roomDocRef,
        (snap) => {
          if (snap.exists()) {
            setRoomData(snap.data());
          }
        },
        (err) => console.error('Room snapshot error:', err)
      );

      const playersColRef = collection(db, 'artifacts', appId, 'public', 'data', `quiz_players_${roomPin}`);
      const unsubPlayers = onSnapshot(
        playersColRef,
        (snap) => {
          const list = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.score || 0) - (a.score || 0));
          setPlayers(list);
        },
        (err) => console.error('Players snapshot error:', err)
      );

      return () => {
        unsubRoom();
        unsubPlayers();
      };
    } else {
      // Railway self-hosted polling every 800ms
      let active = true;
      const poll = async () => {
        try {
          const res = await fetch(`/api/rooms/${roomPin}`);
          if (res.ok && active) {
            const data = await res.json();
            setRoomData(data.room);
            setPlayers(data.players || []);
          }
        } catch (e) {}
      };
      poll();
      const interval = setInterval(poll, 800);
      return () => {
        active = false;
        clearInterval(interval);
      };
    }
  }, [user, roomPin]);

  // 4. Question Countdown Timer (Multiplayer)
  useEffect(() => {
    if (!roomData || roomData.status !== 'QUESTION') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const total = roomData.timePerQuestion || 20;
    if (total === 0) {
      setTimeLeft(0);
      return;
    }

    const updateTimer = () => {
      const startMs = roomData.questionStartedAt || Date.now();
      const elapsedSec = (Date.now() - startMs) / 1000;
      const rem = Math.max(0, Math.ceil(total - elapsedSec));
      setTimeLeft(rem);

      if (view === 'HOST_GAME' && rem <= 5 && rem > 0) {
        sfx.playTick(true);
      }

      if (rem <= 0 && view === 'HOST_GAME') {
        clearInterval(timerRef.current);
        handleHostRevealAnswer();
      }
    };

    updateTimer();
    timerRef.current = setInterval(updateTimer, 300);
    return () => clearInterval(timerRef.current);
  }, [roomData?.status, roomData?.currentQuestionIndex, roomData?.questionStartedAt, view]);

  // 5. Auto-reveal on Host when all connected players have answered
  useEffect(() => {
    if (view !== 'HOST_GAME' || !roomData || roomData.status !== 'QUESTION') return;
    if (players.length === 0) return;
    const qIdx = roomData.currentQuestionIndex;
    const answeredCount = players.filter((p) => p.lastAnsweredIndex === qIdx).length;
    if (answeredCount >= players.length) {
      const timeout = setTimeout(() => {
        handleHostRevealAnswer();
      }, 600);
      return () => clearTimeout(timeout);
    }
  }, [players, roomData, view]);

  // 6. Solo Demo Timer
  useEffect(() => {
    if (view !== 'SOLO_DEMO' || soloPhase !== 'QUESTION') return;
    if (timePerQuestion === 0) return;

    const interval = setInterval(() => {
      setSoloTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSoloSelect(-1);
          return 0;
        }
        if (prev <= 6) sfx.playTick(true);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [view, soloPhase, soloIndex, timePerQuestion]);

  // ==========================================================================
  // HOST ACTIONS (WORKS ON BOTH CANVAS FIRESTORE AND RAILWAY EXPRESS API)
  // ==========================================================================
  const handleCreateRoom = async () => {
    sfx.init();
    sfx.startMusic('LOBBY');
    const generatedPin = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomPin(generatedPin);

    const initialPayload = {
      pin: generatedPin,
      hostId: user?.uid || 'host',
      status: 'LOBBY',
      currentQuestionIndex: 0,
      questionIds: ALL_QUESTIONS.map((q) => q.id),
      timePerQuestion: 20,
      customImages: {},
      createdAt: Date.now()
    };

    if (db && user) {
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', generatedPin);
      await setDoc(roomDocRef, initialPayload);
    } else {
      await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initialPayload)
      });
    }
    setView('HOST_LOBBY');
  };

  const handleAddMockPlayers = async () => {
    if (!user || !roomPin) return;
    sfx.playJoin();
    for (let i = 0; i < MOCK_NAMES.length; i++) {
      const mockId = `mock_${i}_${Date.now()}`;
      const pData = {
        name: MOCK_NAMES[i].name,
        avatar: MOCK_NAMES[i].avatar,
        score: 0,
        streak: 0,
        lastGain: 0,
        lastAnswerChoice: null,
        lastAnsweredIndex: -1,
        isMock: true,
        joinedAt: Date.now() + i
      };
      if (db) {
        const pRef = doc(db, 'artifacts', appId, 'public', 'data', `quiz_players_${roomPin}`, mockId);
        await setDoc(pRef, pData);
      } else {
        await fetch(`/api/rooms/${roomPin}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: mockId, ...pData })
        });
      }
    }
  };

  const handleStartMultiplayerGame = async () => {
    if (!user || !roomPin) return;
    sfx.playFanfare();

    let selected = [...ALL_QUESTIONS];
    if (shuffleQuestions) {
      for (let i = selected.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [selected[i], selected[j]] = [selected[j], selected[i]];
      }
    }
    selected = selected.slice(0, questionCount);

    if (db) {
      for (const p of players) {
        const pRef = doc(db, 'artifacts', appId, 'public', 'data', `quiz_players_${roomPin}`, p.id);
        await updateDoc(pRef, {
          score: 0,
          streak: 0,
          lastGain: 0,
          lastAnswerChoice: null,
          lastAnsweredIndex: -1
        });
      }
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
      await updateDoc(roomDocRef, {
        status: 'QUESTION',
        currentQuestionIndex: 0,
        questionIds: selected.map((q) => q.id),
        timePerQuestion,
        customImages,
        questionStartedAt: Date.now()
      });
    } else {
      await fetch(`/api/rooms/${roomPin}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'QUESTION',
          currentQuestionIndex: 0,
          questionIds: selected.map((q) => q.id),
          timePerQuestion,
          customImages,
          questionStartedAt: Date.now(),
          resetPlayers: true
        })
      });
    }

    simulateMockAnswers(0, selected[0], timePerQuestion);
    setView('HOST_GAME');
  };

  const simulateMockAnswers = (qIndex, questionObj, totalSec) => {
    const mocks = players.filter((p) => p.isMock);
    if (mocks.length === 0 || !roomPin) return;

    mocks.forEach((m) => {
      const delayMs = 1500 + Math.random() * 4500;
      setTimeout(async () => {
        try {
          const isCorrect = Math.random() < 0.65;
          const choice = isCorrect
            ? questionObj.correctIndex
            : (questionObj.correctIndex + 1 + Math.floor(Math.random() * 3)) % 4;
          const rem = Math.max(1, (totalSec || 20) - delayMs / 1000);
          const gain = isCorrect
            ? 500 + Math.round(500 * (rem / (totalSec || 20))) + (m.streak || 0) * 100
            : 0;
          const newStreak = isCorrect ? (m.streak || 0) + 1 : 0;

          const updatePayload = {
            score: (m.score || 0) + gain,
            streak: newStreak,
            lastGain: gain,
            lastAnswerChoice: choice,
            lastAnsweredIndex: qIndex
          };

          if (db) {
            const pRef = doc(db, 'artifacts', appId, 'public', 'data', `quiz_players_${roomPin}`, m.id);
            await updateDoc(pRef, updatePayload);
          } else {
            await fetch(`/api/rooms/${roomPin}/answer`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ playerId: m.id, ...updatePayload })
            });
          }
        } catch (e) {}
      }, delayMs);
    });
  };

  const handleHostRevealAnswer = async () => {
    if (!user || !roomPin || !roomData) return;
    if (roomData.status === 'REVEAL') return;
    sfx.playCorrect();
    if (db) {
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
      await updateDoc(roomDocRef, { status: 'REVEAL' });
    } else {
      await fetch(`/api/rooms/${roomPin}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REVEAL' })
      });
    }
  };

  const handleHostShowLeaderboard = async () => {
    if (!user || !roomPin || !roomData) return;
    const isLast = roomData.currentQuestionIndex + 1 >= (roomData.questionIds?.length || 1);
    const nextStatus = isLast ? 'PODIUM' : 'LEADERBOARD';
    if (isLast) sfx.playFanfare();

    if (db) {
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
      await updateDoc(roomDocRef, { status: nextStatus });
    } else {
      await fetch(`/api/rooms/${roomPin}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
    }
  };

  const handleHostNextQuestion = async () => {
    if (!user || !roomPin || !roomData) return;
    const nextIdx = roomData.currentQuestionIndex + 1;
    const qIds = roomData.questionIds || [];

    if (nextIdx >= qIds.length) {
      sfx.playFanfare();
      if (db) {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
        await updateDoc(roomDocRef, { status: 'PODIUM' });
      } else {
        await fetch(`/api/rooms/${roomPin}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'PODIUM' })
        });
      }
      return;
    }

    const nextQ = ALL_QUESTIONS.find((q) => q.id === qIds[nextIdx]) || ALL_QUESTIONS[0];
    const nextPayload = {
      status: 'QUESTION',
      currentQuestionIndex: nextIdx,
      questionStartedAt: Date.now()
    };

    if (db) {
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', roomPin);
      await updateDoc(roomDocRef, nextPayload);
    } else {
      await fetch(`/api/rooms/${roomPin}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextPayload)
      });
    }

    simulateMockAnswers(nextIdx, nextQ, roomData.timePerQuestion || 20);
  };

  const handleCustomImageUpload = (questionId, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setCustomImages((prev) => ({ ...prev, [questionId]: dataUrl }));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAiRealisticImage = async (questionObj) => {
    if (generatingAiId) return;
    setGeneratingAiId(questionObj.id);
    try {
      const url = await generateRealisticHumorousPhoto(questionObj.id, true);
      if (url) {
        setCustomImages((prev) => ({ ...prev, [questionObj.id]: url }));
        sfx.playCorrect();
      }
    } finally {
      setGeneratingAiId(null);
    }
  };

  // ==========================================================================
  // PLAYER ACTIONS
  // ==========================================================================
  const handlePlayerJoinRoom = async (e) => {
    e.preventDefault();
    sfx.init();
    setJoinError('');

    const cleanPin = inputPin.trim();
    const cleanName = playerName.trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      setJoinError('נא להזין קוד חדר בן 6 ספרות');
      return;
    }
    if (!cleanName) {
      setJoinError('נא להזין שם שחקן');
      return;
    }
    if (!user) {
      setJoinError('מתחבר לשרת, נסו שוב בעוד רגע...');
      return;
    }

    setJoining(true);
    try {
      const pid = user.uid;
      if (db) {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'quiz_rooms', cleanPin);
        const roomSnap = await getDoc(roomDocRef);
        if (!roomSnap.exists()) {
          setJoinError('לא נמצא חדר עם הקוד הזה. בדקו את המספר ונסו שוב!');
          setJoining(false);
          return;
        }

        const pRef = doc(db, 'artifacts', appId, 'public', 'data', `quiz_players_${cleanPin}`, pid);
        await setDoc(pRef, {
          name: cleanName,
          avatar: playerAvatar,
          score: 0,
          streak: 0,
          lastGain: 0,
          lastAnswerChoice: null,
          lastAnsweredIndex: -1,
          isMock: false,
          joinedAt: Date.now()
        });
      } else {
        const res = await fetch(`/api/rooms/${cleanPin}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: pid,
            name: cleanName,
            avatar: playerAvatar,
            isMock: false
          })
        });
        if (!res.ok) {
          setJoinError('לא נמצא חדר עם הקוד הזה. בדקו את המספר ונסו שוב!');
          setJoining(false);
          return;
        }
      }

      sfx.playJoin();
      setMyPlayerId(pid);
      setRoomPin(cleanPin);
      setView('PLAYER_GAME');
    } catch (err) {
      console.error(err);
      setJoinError('אירעה שגיאה בהצטרפות לחדר');
    } finally {
      setJoining(false);
    }
  };

  const handlePlayerSubmitAnswer = async (choiceIndex) => {
    if (!user || !roomPin || !roomData) return;
    const me = players.find((p) => p.id === myPlayerId);
    const qIdx = roomData.currentQuestionIndex;
    if (!me || me.lastAnsweredIndex === qIdx || roomData.status !== 'QUESTION') return;

    sfx.playAnswerLock();

    const qIds = roomData.questionIds || [];
    const currentQ = ALL_QUESTIONS.find((q) => q.id === qIds[qIdx]) || ALL_QUESTIONS[0];
    const isCorrect = choiceIndex === currentQ.correctIndex;

    const totalSec = roomData.timePerQuestion || 20;
    const elapsedSec = (Date.now() - (roomData.questionStartedAt || Date.now())) / 1000;
    const remSec = totalSec === 0 ? 20 : Math.max(0, totalSec - elapsedSec);
    const ratio = totalSec === 0 ? 1 : Math.min(1, remSec / totalSec);

    const currentStreak = me.streak || 0;
    const gain = isCorrect ? 500 + Math.round(500 * ratio) + currentStreak * 100 : 0;
    const newStreak = isCorrect ? currentStreak + 1 : 0;

    const answerPayload = {
      score: (me.score || 0) + gain,
      streak: newStreak,
      lastGain: gain,
      lastAnswerChoice: choiceIndex,
      lastAnsweredIndex: qIdx
    };

    if (db) {
      const pRef = doc(db, 'artifacts', appId, 'public', 'data', `quiz_players_${roomPin}`, myPlayerId);
      await updateDoc(pRef, answerPayload);
    } else {
      await fetch(`/api/rooms/${roomPin}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: myPlayerId, ...answerPayload })
      });
    }
  };

  // ==========================================================================
  // SOLO DEMO ACTIONS
  // ==========================================================================
  const startSoloDemo = (count = 71, shuffled = false) => {
    sfx.init();
    let list = [...ALL_QUESTIONS];
    if (shuffled) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    setSoloQuestions(list.slice(0, count));
    setSoloIndex(0);
    setSoloPhase('QUESTION');
    setSoloSelected(null);
    setSoloScore(0);
    setSoloStreak(0);
    setSoloCorrectCount(0);
    setSoloTimeLeft(timePerQuestion || 20);
    setView('SOLO_DEMO');
  };

  const handleSoloSelect = (choiceIdx) => {
    if (soloPhase !== 'QUESTION') return;
    setSoloSelected(choiceIdx);
    setSoloPhase('REVEAL');

    const currentQ = soloQuestions[soloIndex];
    const isCorrect = choiceIdx === currentQ.correctIndex;
    if (isCorrect) {
      sfx.playCorrect();
      const total = timePerQuestion || 20;
      const ratio = timePerQuestion === 0 ? 1 : Math.max(0, soloTimeLeft / total);
      const gain = 500 + Math.round(500 * ratio) + soloStreak * 100;
      setSoloScore((s) => s + gain);
      setSoloStreak((st) => st + 1);
      setSoloCorrectCount((c) => c + 1);
    } else {
      sfx.playWrong();
      setSoloStreak(0);
    }
  };

  const handleSoloNext = () => {
    if (soloIndex + 1 >= soloQuestions.length) {
      sfx.playFanfare();
      setSoloPhase('PODIUM');
    } else {
      setSoloIndex((i) => i + 1);
      setSoloSelected(null);
      setSoloTimeLeft(timePerQuestion || 20);
      setSoloPhase('QUESTION');
    }
  };

  // ==========================================================================
  // DERIVED CURRENT QUESTION & JOIN URL
  // ==========================================================================
  const currentMultiplayerQuestion = useMemo(() => {
    if (!roomData) return ALL_QUESTIONS[0];
    const qIds = roomData.questionIds || ALL_QUESTIONS.map((q) => q.id);
    const id = qIds[roomData.currentQuestionIndex] || 1;
    return ALL_QUESTIONS.find((q) => q.id === id) || ALL_QUESTIONS[0];
  }, [roomData]);

  const isSandboxedUrl = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const href = window.location.href || '';
    return href.startsWith('about:') || href.startsWith('blob:') || window.location.origin === 'null';
  }, []);

  const joinUrl = useMemo(() => {
    if (typeof window === 'undefined' || isSandboxedUrl) return '';
    return `${window.location.origin}${window.location.pathname}?pin=${roomPin}`;
  }, [roomPin, isSandboxedUrl]);

  const handleCopyJoinLink = () => {
    if (!joinUrl) return;
    navigator.clipboard?.writeText(joinUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePhotoGeneratedCallback = useCallback((qId, url) => {
    setCustomImages((prev) => (prev[qId] ? prev : { ...prev, [qId]: url }));
  }, []);

  // ==========================================================================
  // REUSABLE AUDIO CONTROL BAR
  // ==========================================================================
  const AudioControls = ({ dark = true }) => (
    <div
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-full border ${
        dark
          ? 'bg-white/10 border-white/20 text-white'
          : 'bg-slate-100 border-slate-200 text-indigo-950'
      }`}
    >
      <button
        onClick={toggleMute}
        className="hover:opacity-80 transition"
        title={muted ? 'הפעל מוזיקה' : 'השתק מוזיקה'}
      >
        {muted ? (
          <VolumeX className="w-5 h-5 text-rose-400" />
        ) : (
          <Volume2 className="w-5 h-5 text-amber-400" />
        )}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={muted ? 0 : volume}
        onChange={handleVolumeChange}
        aria-label="עוצמת מוזיקה"
        className="w-16 sm:w-20 accent-amber-400 cursor-pointer h-1.5 rounded-lg"
      />
    </div>
  );

  // ==========================================================================
  // RAILWAY DEPLOYMENT MODAL
  // ==========================================================================
  const RailwayModal = () =>
    showRailwayModal ? (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div
          dir="rtl"
          className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-indigo-950 text-amber-300 flex items-center justify-center">
                <Server className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-indigo-950">העלאה ל-Railway (קבלת לינק קבוע)</h3>
                <p className="text-xs text-slate-500">תוך 2 דקות יהיה לך לינק ציבורי שעובד מכל טלפון ו-QR!</p>
              </div>
            </div>
            <button
              onClick={() => setShowRailwayModal(false)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-sm"
            >
              סגור
            </button>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 mb-5 space-y-2 text-sm text-indigo-950">
            <p className="font-black text-base">למה עדיין אין לינק?</p>
            <p>
              האפליקציה רצה כרגע רק בתוך תצוגת העורך של Gemini. ברגע שתעלה אותה ל-<strong>Railway</strong> שלך,
              Railway ייצר עבורך לינק אמיתי (כמו <code dir="ltr" className="bg-white px-1.5 py-0.5 rounded font-bold">https://family-quiz.up.railway.app</code>)
              שבו קוד ה-QR פותח מיד את מסך ההצטרפות בכל טלפון!
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="border rounded-2xl p-4 bg-slate-50">
              <div className="font-black text-indigo-950 mb-2">שלב 1: הורד את קבצי הפרויקט המוכנים</div>
              <p className="text-xs text-slate-600 mb-3">
                לחץ על הכפתורים להורדת הקבצים, וסדר אותם בתיקייה אחת (קובצי <code dir="ltr">main.jsx</code>, <code dir="ltr">index.css</code> ו-<code dir="ltr">App.jsx</code> בתוך תיקיית <code dir="ltr">src</code>):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => downloadTextFile('package.json', RAILWAY_PACKAGE_JSON)}
                  className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>package.json</span>
                </button>
                <button
                  onClick={() => downloadTextFile('server.js', RAILWAY_SERVER_JS)}
                  className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>server.js</span>
                </button>
                <button
                  onClick={() => downloadTextFile('index.html', RAILWAY_INDEX_HTML)}
                  className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>index.html</span>
                </button>
                <button
                  onClick={() => downloadTextFile('vite.config.js', RAILWAY_VITE_CONFIG)}
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>vite.config.js</span>
                </button>
                <button
                  onClick={() => downloadTextFile('tailwind.config.js', RAILWAY_TAILWIND_CONFIG)}
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>tailwind.config.js</span>
                </button>
                <button
                  onClick={() => downloadTextFile('postcss.config.js', RAILWAY_POSTCSS_CONFIG)}
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>postcss.config.js</span>
                </button>
                <button
                  onClick={() => downloadTextFile('main.jsx', RAILWAY_MAIN_JSX)}
                  className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>src/main.jsx</span>
                </button>
                <button
                  onClick={() => downloadTextFile('index.css', RAILWAY_INDEX_CSS)}
                  className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>src/index.css</span>
                </button>
              </div>
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 mt-3 font-bold">
                חשוב: העתק גם את הקוד מהעורך שמימין ושמור אותו בתוך תיקיית <code dir="ltr">src</code> בשם <code dir="ltr">App.jsx</code>!
              </p>
            </div>

            <div className="border rounded-2xl p-4 bg-slate-50 space-y-2 text-sm">
              <div className="font-black text-indigo-950">שלב 2: העלה ל-GitHub ול-Railway</div>
              <ol className="list-decimal list-inside space-y-1 text-slate-700">
                <li>העלה את התיקייה ל-Repository חדש ב-<strong>GitHub</strong>.</li>
                <li>היכנס ל-<strong>Railway</strong> → לחץ <strong>New Project → Deploy from GitHub repo</strong>.</li>
                <li>(אופציונלי לתמונות AI אוטומטיות בשרת): בלשונית <strong>Variables</strong> הוסף <code dir="ltr" className="bg-white px-1 rounded border">GEMINI_API_KEY</code>.</li>
                <li>היכנס ל-<strong>Settings → Networking → Generate Domain</strong> — והנה הלינק שלך מוכן!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    ) : null;

  // ==========================================================================
  // RENDER: LANDING SCREEN
  // ==========================================================================
  if (view === 'LANDING') {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gradient-to-br from-[#25076B] via-[#3B1099] to-[#1E1B4B] text-white flex flex-col justify-between p-4 sm:p-8"
      >
        <FontStyleInjector />
        <RailwayModal />

        {/* Top Bar */}
        <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <span className="font-bold text-sm sm:text-base">מהדורת המשפחה המלאה • 71 שאלות</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowRailwayModal(true)}
              className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-indigo-950 font-black px-4 py-2 rounded-full text-xs sm:text-sm shadow-lg transition"
            >
              <Server className="w-4 h-4" />
              <span>העלאה ל-Railway (קבלת לינק)</span>
            </button>
            <AudioControls dark={true} />
          </div>
        </header>

        {/* Hero Center */}
        <main className="max-w-4xl w-full mx-auto my-auto py-8 text-center">
          <div className="inline-flex items-center gap-2 bg-amber-400 text-indigo-950 font-black px-5 py-1.5 rounded-full text-sm sm:text-base shadow-lg mb-5">
            <Crown className="w-5 h-5" />
            <span>החידון המשפחתי הגדול!</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-4 drop-shadow-lg leading-tight">
            חידון המסורות
            <span className="block text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-amber-400">
              המשפחתיות
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-indigo-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            מנשיקה על האף בערב יום כיפור, דרך הקניידלך של מלון לביא ועד החגורה הסגולה בבר מצווה —
            סורקים קוד QR מהטלפון ומתחרים מי מכיר הכי טוב את המשפחה!
          </p>

          {/* Primary Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-8">
            {/* Host Card */}
            <button
              onClick={handleCreateRoom}
              disabled={!authReady}
              className="group relative bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-indigo-950 rounded-3xl p-7 text-right shadow-2xl border-b-8 border-amber-700 transition-all transform hover:-translate-y-1 active:translate-y-0"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-950 text-amber-300 flex items-center justify-center shadow-md">
                  <Monitor className="w-8 h-8" />
                </div>
                <span className="bg-indigo-950/15 text-indigo-950 font-bold px-3 py-1 rounded-full text-xs">
                  להקרנה על המסך הגדול
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mb-2">פתח חדר כמנחה</h2>
              <p className="text-indigo-900 font-medium text-sm sm:text-base">
                מייצר קוד חדר וקוד QR לסריקה מהירה, מציג תמונות ריאליסטיות משעשעות לכל שאלה ומנהל את התחרות.
              </p>
            </button>

            {/* Player Join Card */}
            <button
              onClick={() => setView('PLAYER_JOIN')}
              className="group relative bg-white hover:bg-indigo-50 text-indigo-950 rounded-3xl p-7 text-right shadow-2xl border-b-8 border-indigo-300 transition-all transform hover:-translate-y-1 active:translate-y-0"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                  <Smartphone className="w-8 h-8" />
                </div>
                <span className="bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-xs">
                  למשתתפים מהטלפון
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mb-2">הצטרף למשחק</h2>
              <p className="text-slate-600 font-medium text-sm sm:text-base">
                הזינו קוד חדר בן 6 ספרות (או סרקו QR), בחרו שם ודמות והתחרו בזמן אמת!
              </p>
            </button>
          </div>

          {/* Solo Demo Button */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => startSoloDemo(71, false)}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-6 py-3.5 rounded-2xl border border-white/25 transition shadow-lg"
            >
              <Play className="w-5 h-5 text-amber-300 fill-amber-300" />
              <span>מצב הדגמה מהיר (שחקן יחיד • כל 71 השאלות)</span>
            </button>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center text-indigo-200/80 text-sm">
          כל 71 המסורות המשפחתיות • תמונות ריאליסטיות הומוריסטיות • ניקוד בזמן אמת
        </footer>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: HOST LOBBY
  // ==========================================================================
  if (view === 'HOST_LOBBY') {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gradient-to-br from-[#25076B] via-[#3B1099] to-[#1E1B4B] text-white p-4 sm:p-6 flex flex-col"
      >
        <FontStyleInjector />
        <RailwayModal />

        {/* Top Bar */}
        <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            onClick={() => setView('LANDING')}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-xl font-bold text-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה למסך הראשי</span>
          </button>

          <h1 className="text-2xl sm:text-3xl font-black text-amber-300">חדר המתנה למשתתפים</h1>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEditorModal(true)}
              className="inline-flex items-center gap-2 bg-indigo-500/40 hover:bg-indigo-500/60 border border-indigo-300/30 px-4 py-2.5 rounded-xl font-bold text-sm transition"
            >
              <ImageIcon className="w-4 h-4 text-amber-300" />
              <span>תמונות ושאלות (71)</span>
            </button>
            <AudioControls dark={true} />
          </div>
        </div>

        {/* Main Lobby Grid */}
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* Right Column: QR Code & PIN */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 flex flex-col items-center justify-between text-center shadow-2xl">
            <div className="w-full">
              <span className="inline-block bg-amber-400 text-indigo-950 font-black px-4 py-1 rounded-full text-sm mb-3">
                שלב 1: סורקים מהטלפון!
              </span>
              <h2 className="text-xl sm:text-2xl font-bold mb-3">סרקו את קוד ה-QR להצטרפות ישירה:</h2>

              {joinUrl ? (
                <div className="my-2 flex flex-col items-center">
                  <QRCodeDisplay value={joinUrl} size={195} />
                  <p dir="ltr" className="text-xs text-indigo-200 mt-2 truncate max-w-xs">
                    {joinUrl}
                  </p>
                </div>
              ) : (
                <div className="my-3 bg-indigo-950/75 border-2 border-dashed border-amber-300/50 rounded-2xl p-5 text-center">
                  <QrCode className="w-12 h-12 text-amber-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-amber-200">
                    כדי שקוד ה-QR ייפתח מכל טלפון — העלו את האתר ל-Railway!
                  </p>
                  <p className="text-xs text-indigo-200 mt-1 mb-3">
                    כרגע האתר רץ בתצוגה הפנימית של Gemini ולכן אין לו כתובת ציבורית.
                  </p>
                  <button
                    onClick={() => setShowRailwayModal(true)}
                    className="inline-flex items-center gap-1.5 bg-sky-400 hover:bg-sky-300 text-indigo-950 font-black text-xs px-4 py-2 rounded-xl shadow transition"
                  >
                    <Server className="w-4 h-4" />
                    <span>הורד קבצים והעלה ל-Railway (2 דקות)</span>
                  </button>
                </div>
              )}

              {/* Giant Room PIN */}
              <div className="mt-4 bg-indigo-950/80 border-2 border-amber-400/60 rounded-2xl p-4">
                <div className="text-xs sm:text-sm text-indigo-200 font-bold mb-1">קוד הצטרפות למשחק (PIN):</div>
                <div
                  dir="ltr"
                  className="text-4xl sm:text-5xl font-black tracking-[0.2em] text-amber-300 select-all"
                >
                  {roomPin}
                </div>
              </div>
            </div>

            {joinUrl && (
              <button
                onClick={handleCopyJoinLink}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold py-3 px-4 rounded-xl transition border border-white/20"
              >
                {copiedLink ? <Check className="w-5 h-5 text-emerald-300" /> : <Copy className="w-5 h-5" />}
                <span>{copiedLink ? 'הקישור הועתק! שלחו בוואטסאפ' : 'העתק קישור לשליחה בוואטסאפ'}</span>
              </button>
            )}
          </div>

          {/* Left Column: Game Settings & Joined Players */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Settings Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-amber-300" />
                <h3 className="text-lg sm:text-xl font-black">הגדרות החידון</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1.5">כמות שאלות במשחק</label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full bg-indigo-950 border border-indigo-400/40 rounded-xl px-3 py-2.5 font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value={71}>כל 71 השאלות (מלא)</option>
                    <option value={15}>15 שאלות (זריז)</option>
                    <option value={25}>25 שאלות (בינוני)</option>
                    <option value={40}>40 שאלות (ארוך)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1.5">זמן לכל שאלה</label>
                  <select
                    value={timePerQuestion}
                    onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                    className="w-full bg-indigo-950 border border-indigo-400/40 rounded-xl px-3 py-2.5 font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value={15}>15 שניות</option>
                    <option value={20}>20 שניות (מומלץ)</option>
                    <option value={30}>30 שניות</option>
                    <option value={0}>ללא הגבלת זמן</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1.5">סדר השאלות</label>
                  <button
                    type="button"
                    onClick={() => setShuffleQuestions(!shuffleQuestions)}
                    className="w-full bg-indigo-950 hover:bg-indigo-900 border border-indigo-400/40 rounded-xl px-3 py-2.5 font-bold text-white flex items-center justify-center gap-2 transition"
                  >
                    {shuffleQuestions ? (
                      <>
                        <Shuffle className="w-4 h-4 text-amber-300" />
                        <span>סדר אקראי</span>
                      </>
                    ) : (
                      <>
                        <ListOrdered className="w-4 h-4 text-emerald-300" />
                        <span>לפי סדר הקובץ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Players List Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 flex-1 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-6 h-6 text-amber-300" />
                    <h3 className="text-xl font-black">משתתפים מחוברים ({players.length})</h3>
                  </div>

                  <button
                    onClick={handleAddMockPlayers}
                    className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl border border-white/20 transition"
                  >
                    <UserPlus className="w-4 h-4 text-amber-300" />
                    <span>הוסף שחקני דמה לבדיקה</span>
                  </button>
                </div>

                {players.length === 0 ? (
                  <div className="py-12 text-center bg-indigo-950/40 rounded-2xl border border-dashed border-white/20">
                    <div className="text-4xl mb-2">📱✨</div>
                    <p className="text-lg font-bold text-indigo-100">ממתינים לבני המשפחה שיסרקו את קוד ה-QR...</p>
                    <p className="text-sm text-indigo-300 mt-1">
                      אפשר גם ללחוץ על &quot;הוסף שחקני דמה&quot; כדי להתנסות מיד!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1">
                    {players.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white text-indigo-950 rounded-2xl p-3 flex items-center gap-2.5 shadow-md"
                      >
                        <span className="text-2xl">{p.avatar || '🦁'}</span>
                        <span className="font-black truncate text-sm sm:text-base">{p.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Start Button */}
              <div className="mt-6 pt-4 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-indigo-200">
                  מוכנים? המשחק יכלול <strong>{questionCount}</strong> שאלות.
                </div>
                <button
                  onClick={handleStartMultiplayerGame}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-gradient-to-l from-emerald-400 to-green-500 hover:from-emerald-300 hover:to-green-400 text-indigo-950 font-black text-xl px-10 py-4 rounded-2xl shadow-xl border-b-4 border-green-700 transition transform hover:scale-105"
                >
                  <Play className="w-6 h-6 fill-indigo-950" />
                  <span>התחל את החידון!</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Realistic Photos & Questions Drawer Modal */}
        {showEditorModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white text-slate-900 rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="p-5 bg-indigo-950 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black">ניהול תמונות ריאליסטיות לכל 71 השאלות</h3>
                  <p className="text-xs text-indigo-200">
                    תמונות ריאליסטיות הומוריסטיות נוצרות אוטומטית לכל שאלה, וניתן גם להעלות תמונות אמיתיות של המשפחה!
                  </p>
                </div>
                <button
                  onClick={() => setShowEditorModal(false)}
                  className="bg-white/15 hover:bg-white/25 px-4 py-2 rounded-xl font-bold text-sm"
                >
                  סגור
                </button>
              </div>

              <div className="p-4 border-b bg-slate-50">
                <input
                  type="text"
                  value={editorSearch}
                  onChange={(e) => setEditorSearch(e.target.value)}
                  placeholder="חפשו שאלה לפי מילה (למשל: קניידלך, רולדין, תמרי, סוכה...)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ALL_QUESTIONS.filter(
                  (q) =>
                    q.question.includes(editorSearch) ||
                    q.explanation.includes(editorSearch) ||
                    String(q.id) === editorSearch.trim()
                ).map((q) => (
                  <div key={q.id} className="border rounded-2xl p-3 flex flex-col gap-2 bg-slate-50">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="bg-indigo-100 text-indigo-800 font-black text-xs px-2.5 py-1 rounded-full">
                        שאלה #{q.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={generatingAiId === q.id}
                          onClick={() => handleGenerateAiRealisticImage(q)}
                          className="inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-indigo-950 text-xs font-bold px-2.5 py-1.5 rounded-lg transition shadow-sm"
                        >
                          {generatingAiId === q.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>מצלם...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-3.5 h-3.5" />
                              <span>תמונת AI ריאליסטית</span>
                            </>
                          )}
                        </button>
                        <label className="cursor-pointer inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{customImages[q.id] ? 'החלף תמונה' : 'העלה תמונה'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleCustomImageUpload(q.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                    <p className="font-bold text-sm text-slate-900">{q.question}</p>
                    <QuestionPhotoCard
                      questionId={q.id}
                      customImage={customImages[q.id]}
                      onPhotoGenerated={handlePhotoGeneratedCallback}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // RENDER: HOST GAMEPLAY (QUESTION / REVEAL / LEADERBOARD / PODIUM)
  // ==========================================================================
  if (view === 'HOST_GAME' && roomData) {
    const qIds = roomData.questionIds || [];
    const totalQuestions = qIds.length;
    const currentNum = roomData.currentQuestionIndex + 1;
    const q = currentMultiplayerQuestion;
    const activeCustomImg = roomData.customImages?.[q.id] || customImages[q.id];

    const answeredPlayers = players.filter((p) => p.lastAnsweredIndex === roomData.currentQuestionIndex);
    const choiceCounts = [0, 1, 2, 3].map(
      (idx) => answeredPlayers.filter((p) => p.lastAnswerChoice === idx).length
    );

    if (roomData.status === 'PODIUM') {
      const top3 = players.slice(0, 3);
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-gradient-to-br from-[#1E1B4B] via-[#3B1099] to-[#25076B] text-white p-4 sm:p-8 flex flex-col items-center justify-between"
        >
          <FontStyleInjector />
          <ConfettiOverlay />
          <div className="text-center mt-2">
            <div className="inline-flex items-center gap-2 bg-amber-400 text-indigo-950 font-black px-5 py-1.5 rounded-full text-sm mb-3 shadow-lg">
              <Trophy className="w-5 h-5" />
              <span>תוצאות הסיום הרשמיות!</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-amber-300">פודיום אלופי המסורות 🏆</h1>
          </div>

          <div className="w-full max-w-4xl grid grid-cols-3 gap-3 sm:gap-6 items-end my-8 px-2">
            <div className="flex flex-col items-center">
              {top3[1] ? (
                <>
                  <div className="text-4xl sm:text-5xl mb-2">{top3[1].avatar}</div>
                  <div className="font-black text-base sm:text-xl text-center truncate max-w-full mb-1">
                    {top3[1].name}
                  </div>
                  <div className="text-amber-200 font-bold text-sm mb-2">{top3[1].score} נק׳</div>
                </>
              ) : (
                <div className="text-indigo-300 mb-2">-</div>
              )}
              <div className="w-full h-32 sm:h-40 bg-gradient-to-t from-slate-400 to-slate-200 text-slate-900 rounded-t-3xl flex flex-col items-center justify-center shadow-2xl border-t-4 border-white">
                <span className="text-4xl sm:text-5xl font-black">2</span>
                <span className="text-xs font-bold">מקום שני</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              {top3[0] ? (
                <>
                  <Crown className="w-10 h-10 text-amber-300 mb-1 animate-bounce" />
                  <div className="text-5xl sm:text-6xl mb-2">{top3[0].avatar}</div>
                  <div className="font-black text-lg sm:text-2xl text-amber-300 text-center truncate max-w-full mb-1">
                    {top3[0].name}
                  </div>
                  <div className="text-white font-black text-base sm:text-lg mb-2">{top3[0].score} נק׳</div>
                </>
              ) : (
                <div className="text-indigo-300 mb-2">-</div>
              )}
              <div className="w-full h-44 sm:h-56 bg-gradient-to-t from-amber-500 to-yellow-300 text-indigo-950 rounded-t-3xl flex flex-col items-center justify-center shadow-2xl border-t-4 border-white">
                <span className="text-5xl sm:text-6xl font-black">1</span>
                <span className="text-sm font-black">אלוף המשפחה!</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              {top3[2] ? (
                <>
                  <div className="text-4xl sm:text-5xl mb-2">{top3[2].avatar}</div>
                  <div className="font-black text-base sm:text-xl text-center truncate max-w-full mb-1">
                    {top3[2].name}
                  </div>
                  <div className="text-amber-200 font-bold text-sm mb-2">{top3[2].score} נק׳</div>
                </>
              ) : (
                <div className="text-indigo-300 mb-2">-</div>
              )}
              <div className="w-full h-24 sm:h-32 bg-gradient-to-t from-amber-800 to-amber-600 text-white rounded-t-3xl flex flex-col items-center justify-center shadow-2xl border-t-4 border-amber-400">
                <span className="text-3xl sm:text-4xl font-black">3</span>
                <span className="text-xs font-bold">מקום שלישי</span>
              </div>
            </div>
          </div>

          {players.length > 3 && (
            <div className="w-full max-w-2xl bg-white/10 backdrop-blur-md rounded-2xl p-4 mb-6 max-h-48 overflow-y-auto">
              <h4 className="font-bold text-sm text-indigo-200 mb-2">דירוג מלא:</h4>
              <div className="space-y-2">
                {players.slice(3).map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between bg-white/10 px-4 py-2 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-300">#{idx + 4}</span>
                      <span>{p.avatar}</span>
                      <span className="font-bold">{p.name}</span>
                    </div>
                    <span className="font-black">{p.score} נק׳</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => setView('LANDING')}
            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black text-lg px-8 py-4 rounded-2xl shadow-xl transition"
          >
            <RotateCcw className="w-5 h-5" />
            <span>משחק חדש</span>
          </button>
        </div>
      );
    }

    if (roomData.status === 'LEADERBOARD') {
      const top5 = players.slice(0, 5);
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-gradient-to-br from-[#25076B] via-[#3B1099] to-[#1E1B4B] text-white p-4 sm:p-8 flex flex-col justify-between"
        >
          <FontStyleInjector />
          <div className="max-w-4xl w-full mx-auto flex items-center justify-between">
            <span className="bg-white/15 px-4 py-1.5 rounded-full font-bold text-sm">
              אחרי שאלה {currentNum} מתוך {totalQuestions}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-amber-300">טבלת המובילים 🏆</h2>
            <div className="w-24" />
          </div>

          <div className="max-w-3xl w-full mx-auto my-6 space-y-3">
            {top5.map((p, index) => (
              <div
                key={p.id}
                className={`flex items-center justify-between p-4 sm:p-5 rounded-2xl shadow-xl transition-all ${
                  index === 0
                    ? 'bg-gradient-to-l from-amber-400 to-yellow-300 text-indigo-950 scale-[1.02]'
                    : 'bg-white text-indigo-950'
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${
                      index === 0 ? 'bg-indigo-950 text-amber-300' : 'bg-indigo-100 text-indigo-900'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span className="text-3xl">{p.avatar}</span>
                  <div>
                    <div className="font-black text-lg sm:text-xl flex items-center gap-2">
                      <span>{p.name}</span>
                      {(p.streak || 0) >= 2 && (
                        <span className="inline-flex items-center gap-0.5 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                          <Flame className="w-3.5 h-3.5 fill-white" /> {p.streak}
                        </span>
                      )}
                    </div>
                    {p.lastGain > 0 && (
                      <div className="text-xs font-bold text-emerald-700">+{p.lastGain} נקודות בסיבוב זה!</div>
                    )}
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black">{p.score || 0}</div>
              </div>
            ))}
          </div>

          <div className="max-w-3xl w-full mx-auto flex justify-center">
            <button
              onClick={handleHostNextQuestion}
              className="inline-flex items-center gap-3 bg-emerald-400 hover:bg-emerald-300 text-indigo-950 font-black text-xl px-10 py-4 rounded-2xl shadow-2xl border-b-4 border-emerald-700 transition transform hover:scale-105"
            >
              <span>{currentNum >= totalQuestions ? 'לפודיום הסיום! 🏆' : 'לשאלה הבאה'}</span>
              <ArrowLeft className="w-6 h-6" />
            </button>
          </div>
        </div>
      );
    }

    const isReveal = roomData.status === 'REVEAL';

    return (
      <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between p-3 sm:p-6">
        <FontStyleInjector />
        {/* Top Status Bar */}
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl shadow-md">
          <div className="flex items-center gap-3">
            <span className="bg-indigo-950 text-amber-300 font-black px-3.5 py-1.5 rounded-xl text-sm sm:text-base">
              שאלה {currentNum} / {totalQuestions}
            </span>
            <span className="hidden sm:inline-block text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
              PIN: {roomPin}
            </span>
          </div>

          {!isReveal && (roomData.timePerQuestion || 20) > 0 && (
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-2xl border-4 shadow-inner ${
                timeLeft <= 5
                  ? 'bg-rose-100 border-rose-500 text-rose-600 animate-pulse'
                  : 'bg-indigo-50 border-indigo-600 text-indigo-900'
              }`}
            >
              {timeLeft}
            </div>
          )}

          <div className="flex items-center gap-2 sm:gap-3">
            <AudioControls dark={false} />
            <div className="bg-indigo-50 text-indigo-900 px-3.5 py-1.5 rounded-xl font-bold text-sm">
              ענו: <span className="font-black text-indigo-600">{answeredPlayers.length}</span> / {players.length}
            </div>

            {!isReveal ? (
              <button
                onClick={handleHostRevealAnswer}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-sm transition shadow"
              >
                חשוף תשובה עכשיו
              </button>
            ) : (
              <button
                onClick={handleHostShowLeaderboard}
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black px-5 py-2.5 rounded-xl text-sm sm:text-base transition shadow-lg"
              >
                <span>{currentNum >= totalQuestions ? 'לפודיום הסיום' : 'לטבלת המובילים'}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Center Content: Question Title + Realistic Photo + Explanation (on Reveal) */}
        <div className="max-w-5xl w-full mx-auto my-3 flex flex-col items-center gap-4">
          <div className="w-full bg-white rounded-3xl p-4 sm:p-6 shadow-lg text-center border border-slate-200">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-indigo-950 leading-snug">
              {q.question}
            </h2>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className={isReveal ? 'md:col-span-6' : 'md:col-span-8 md:col-start-3'}>
              <QuestionPhotoCard
                questionId={q.id}
                customImage={activeCustomImg}
                onPhotoGenerated={handlePhotoGeneratedCallback}
              />
            </div>

            {isReveal && (
              <div className="md:col-span-6 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-3xl p-5 shadow-lg text-right">
                <div className="inline-flex items-center gap-1.5 bg-amber-400 text-indigo-950 font-black px-3 py-1 rounded-full text-xs mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>הסיפור שמאחורי המסורת</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-800 leading-relaxed">{q.explanation}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 4 Kahoot Answer Tiles */}
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {q.options.map((opt, idx) => {
            const theme = ANSWER_THEMES[idx];
            const isCorrect = idx === q.correctIndex;
            const dimmed = isReveal && !isCorrect;

            return (
              <div
                key={idx}
                className={`${theme.bg} ${
                  dimmed ? 'opacity-35 scale-[0.98]' : 'opacity-100'
                } ${
                  isReveal && isCorrect ? 'ring-4 ring-amber-300 scale-[1.01]' : ''
                } text-white rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 shadow-lg border-b-4 ${
                  theme.border
                } transition-all duration-300`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                    <ShapeIcon shape={theme.shape} className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  <span className="font-black text-base sm:text-xl leading-snug">{opt}</span>
                </div>

                {isReveal && (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="bg-black/25 px-3 py-1 rounded-full font-black text-sm">
                      {choiceCounts[idx]} בחרו
                    </span>
                    {isCorrect && <CheckCircle2 className="w-8 h-8 text-amber-300" />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: PLAYER JOIN SCREEN
  // ==========================================================================
  if (view === 'PLAYER_JOIN') {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gradient-to-br from-[#25076B] via-[#3B1099] to-[#1E1B4B] text-white flex flex-col items-center justify-center p-4"
      >
        <FontStyleInjector />
        <div className="max-w-md w-full bg-white text-indigo-950 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setView('LANDING')}
              className="text-slate-500 hover:text-indigo-700 font-bold text-sm inline-flex items-center gap-1"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה</span>
            </button>
            <span className="bg-indigo-100 text-indigo-800 font-black px-3 py-1 rounded-full text-xs">
              הצטרפות לחידון
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-center mb-2">חידון המסורות המשפחתיות</h1>
          <p className="text-center text-slate-500 text-sm mb-6">הזינו את קוד החדר ובחרו שם ודמות</p>

          <form onSubmit={handlePlayerJoinRoom} className="space-y-5">
            <div>
              <label className="block text-sm font-black text-slate-700 mb-1.5">קוד חדר (6 ספרות)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                dir="ltr"
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center text-3xl font-black tracking-[0.25em] py-3.5 rounded-2xl border-2 border-indigo-200 focus:border-indigo-600 focus:outline-none bg-indigo-50/50"
              />
            </div>

            <div>
              <label className="block text-sm font-black text-slate-700 mb-1.5">השם שלך (או כינוי משפחתי)</label>
              <input
                type="text"
                maxLength={18}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="למשל: דוד יוסי / תמרי / סבא"
                className="w-full text-lg font-bold px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">בחרו דמות למשחק:</label>
              <div className="grid grid-cols-6 gap-2 bg-slate-100 p-3 rounded-2xl max-h-40 overflow-y-auto">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setPlayerAvatar(av)}
                    className={`text-2xl p-2 rounded-xl transition transform ${
                      playerAvatar === av
                        ? 'bg-indigo-600 scale-110 shadow-md ring-2 ring-amber-400'
                        : 'hover:bg-white'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            {joinError && (
              <div className="bg-rose-100 border border-rose-300 text-rose-800 text-sm font-bold px-4 py-3 rounded-xl text-center">
                {joinError}
              </div>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full bg-gradient-to-l from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-xl py-4 rounded-2xl shadow-xl border-b-4 border-green-800 transition transform active:scale-95"
            >
              {joining ? 'מתחבר לחדר...' : 'יאללה, נכנסים! 🚀'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: PLAYER MOBILE GAMEPLAY
  // ==========================================================================
  if (view === 'PLAYER_GAME') {
    const me = players.find((p) => p.id === myPlayerId);
    const myRank = players.findIndex((p) => p.id === myPlayerId) + 1;
    const q = currentMultiplayerQuestion;
    const qIdx = roomData?.currentQuestionIndex ?? 0;
    const hasAnsweredCurrent = me?.lastAnsweredIndex === qIdx;

    return (
      <div dir="rtl" className="min-h-screen bg-indigo-950 text-white flex flex-col justify-between p-4">
        <FontStyleInjector />
        <div className="flex items-center justify-between bg-white/10 px-4 py-3 rounded-2xl">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{me?.avatar || playerAvatar}</span>
            <span className="font-black">{me?.name || playerName}</span>
          </div>
          <div className="bg-amber-400 text-indigo-950 font-black px-3.5 py-1 rounded-full text-sm">
            {me?.score || 0} נק׳
          </div>
        </div>

        {!roomData || roomData.status === 'LOBBY' ? (
          <div className="my-auto text-center py-12">
            <div className="text-6xl mb-4 animate-bounce">{me?.avatar || playerAvatar}</div>
            <h2 className="text-3xl font-black text-amber-300 mb-2">אתם בפנים!</h2>
            <p className="text-indigo-200 text-lg">רואים את השם שלכם על המסך הגדול?</p>
            <p className="text-sm text-indigo-300 mt-4">המשחק יתחיל ברגע שהמנחה ילחץ על &quot;התחל&quot;...</p>
          </div>
        ) : roomData.status === 'QUESTION' ? (
          hasAnsweredCurrent ? (
            <div className="my-auto text-center py-12 bg-white/10 rounded-3xl p-6">
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4 animate-pulse" />
              <h2 className="text-2xl font-black mb-2">התשובה נקלטה!</h2>
              <p className="text-indigo-200">ממתינים לשאר בני המשפחה...</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between my-3 gap-3">
              <div className="bg-white text-indigo-950 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-xs font-bold text-indigo-600 mb-1">
                  <span>
                    שאלה {qIdx + 1} מתוך {roomData.questionIds?.length || 71}
                  </span>
                  {(roomData.timePerQuestion || 20) > 0 && (
                    <span className="bg-indigo-100 px-2.5 py-0.5 rounded-full font-black">{timeLeft} שנ׳</span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-black leading-snug">{q.question}</h3>
              </div>

              <div className="grid grid-cols-1 gap-3 flex-1">
                {q.options.map((opt, idx) => {
                  const theme = ANSWER_THEMES[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => handlePlayerSubmitAnswer(idx)}
                      className={`${theme.bg} ${theme.hover} active:scale-95 text-white rounded-2xl p-4 flex items-center gap-3.5 text-right shadow-lg border-b-4 ${theme.border} transition`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                        <ShapeIcon shape={theme.shape} className="w-6 h-6 text-white" />
                      </div>
                      <span className="font-black text-base sm:text-lg leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )
        ) : roomData.status === 'REVEAL' ? (
          <div className="my-auto text-center space-y-4">
            {me?.lastAnsweredIndex === qIdx && me?.lastAnswerChoice === q.correctIndex ? (
              <div className="bg-emerald-500 text-white rounded-3xl p-6 shadow-xl">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-2" />
                <h2 className="text-3xl font-black">צדקת! 🎉</h2>
                <div className="text-xl font-bold mt-1">+{me?.lastGain || 0} נקודות</div>
                {(me?.streak || 0) >= 2 && (
                  <div className="inline-flex items-center gap-1 bg-black/25 px-3 py-1 rounded-full text-sm font-bold mt-2">
                    <Flame className="w-4 h-4 text-amber-300 fill-amber-300" /> רצף של {me.streak} תשובות!
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-rose-600 text-white rounded-3xl p-6 shadow-xl">
                <XCircle className="w-16 h-16 mx-auto mb-2" />
                <h2 className="text-2xl font-black">לא נורא!</h2>
                <p className="text-sm text-rose-100 mt-2">התשובה הנכונה היא:</p>
                <p className="font-black text-lg bg-black/20 rounded-xl p-2.5 mt-1">
                  {q.options[q.correctIndex]}
                </p>
              </div>
            )}

            <div className="bg-white text-indigo-950 rounded-2xl p-4 text-right shadow-lg">
              <div className="text-xs font-black text-amber-600 mb-1">הסבר המסורת:</div>
              <p className="text-sm font-bold text-slate-700 leading-relaxed">{q.explanation}</p>
            </div>

            {myRank > 0 && (
              <div className="text-indigo-200 font-bold text-sm">
                המיקום שלך כרגע: <span className="text-amber-300 font-black">מקום #{myRank}</span>
              </div>
            )}
          </div>
        ) : roomData.status === 'LEADERBOARD' ? (
          <div className="my-auto text-center bg-white/10 rounded-3xl p-8">
            <Trophy className="w-16 h-16 text-amber-300 mx-auto mb-3" />
            <h2 className="text-2xl font-black mb-1">הביטו במסך הגדול!</h2>
            <p className="text-indigo-200">
              אתם במקום <span className="text-amber-300 font-black">#{myRank}</span> עם {me?.score || 0} נקודות
            </p>
          </div>
        ) : (
          <div className="my-auto text-center bg-gradient-to-b from-amber-400 to-amber-500 text-indigo-950 rounded-3xl p-8 shadow-2xl">
            <Crown className="w-16 h-16 mx-auto mb-3" />
            <h2 className="text-3xl font-black mb-2">החידון הסתיים!</h2>
            <p className="text-xl font-black">
              סיימתם במקום #{myRank} עם {me?.score || 0} נקודות!
            </p>
            <button
              onClick={() => setView('LANDING')}
              className="mt-6 bg-indigo-950 text-white font-bold px-6 py-3 rounded-xl"
            >
              חזרה למסך הראשי
            </button>
          </div>
        )}

        <div className="text-center text-xs text-indigo-300/70">חדר #{roomPin}</div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: SOLO DEMO MODE
  // ==========================================================================
  if (view === 'SOLO_DEMO') {
    const q = soloQuestions[soloIndex] || ALL_QUESTIONS[0];

    if (soloPhase === 'PODIUM') {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-gradient-to-br from-[#25076B] via-[#3B1099] to-[#1E1B4B] text-white flex flex-col items-center justify-center p-6 text-center"
        >
          <FontStyleInjector />
          <ConfettiOverlay />
          <Crown className="w-20 h-20 text-amber-300 mb-4 animate-bounce" />
          <h1 className="text-4xl sm:text-5xl font-black text-amber-300 mb-3">כל הכבוד! סיימת את החידון!</h1>
          <p className="text-xl text-indigo-100 mb-6">
            ענית נכון על <strong>{soloCorrectCount}</strong> מתוך <strong>{soloQuestions.length}</strong> שאלות
          </p>
          <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-3xl px-10 py-6 mb-8">
            <div className="text-sm text-indigo-200 font-bold">ניקוד סופי</div>
            <div className="text-5xl font-black text-amber-300 mt-1">{soloScore}</div>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => startSoloDemo(soloQuestions.length, true)}
              className="bg-emerald-400 hover:bg-emerald-300 text-indigo-950 font-black px-8 py-4 rounded-2xl shadow-xl"
            >
              שחק שוב (בסדר אקראי)
            </button>
            <button
              onClick={() => setView('LANDING')}
              className="bg-white/15 hover:bg-white/25 text-white font-bold px-8 py-4 rounded-2xl"
            >
              חזרה למסך הראשי (למשחק רב-משתתפים)
            </button>
          </div>
        </div>
      );
    }

    const isReveal = soloPhase === 'REVEAL';

    return (
      <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between p-3 sm:p-6">
        <FontStyleInjector />
        {/* Top Bar */}
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow">
          <button
            onClick={() => setView('LANDING')}
            className="text-slate-500 hover:text-indigo-700 font-bold text-sm inline-flex items-center gap-1"
          >
            <ArrowRight className="w-4 h-4" />
            <span>יציאה</span>
          </button>
          <span className="font-black text-indigo-950 text-sm sm:text-base">
            שאלה {soloIndex + 1} / {soloQuestions.length}
          </span>
          <div className="flex items-center gap-2 sm:gap-3">
            <AudioControls dark={false} />
            {!isReveal && (
              <span className="bg-indigo-100 text-indigo-900 font-black px-3 py-1 rounded-xl text-sm">
                ⏱️ {soloTimeLeft}
              </span>
            )}
            <span className="bg-amber-400 text-indigo-950 font-black px-3.5 py-1 rounded-xl text-sm">
              {soloScore} נק׳
            </span>
          </div>
        </div>

        {/* Question & Realistic Photo */}
        <div className="max-w-5xl w-full mx-auto my-3 flex flex-col items-center gap-4">
          <div className="w-full bg-white rounded-3xl p-4 sm:p-6 shadow text-center">
            <h2 className="text-xl sm:text-3xl font-black text-indigo-950">{q.question}</h2>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className={isReveal ? 'md:col-span-6' : 'md:col-span-8 md:col-start-3'}>
              <QuestionPhotoCard
                questionId={q.id}
                customImage={customImages[q.id]}
                onPhotoGenerated={handlePhotoGeneratedCallback}
              />
            </div>

            {isReveal && (
              <div className="md:col-span-6 bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="bg-amber-400 text-indigo-950 font-black px-3 py-1 rounded-full text-xs">
                    הסיפור שמאחורי המסורת
                  </span>
                  {soloSelected === q.correctIndex ? (
                    <span className="text-emerald-700 font-black text-sm">צדקת! 🎉</span>
                  ) : (
                    <span className="text-rose-700 font-black text-sm">לא נורא!</span>
                  )}
                </div>
                <p className="text-base font-bold text-slate-800 leading-relaxed mb-4">{q.explanation}</p>
                <button
                  onClick={handleSoloNext}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl shadow transition flex items-center justify-center gap-2"
                >
                  <span>{soloIndex + 1 >= soloQuestions.length ? 'לסיום החידון 🏆' : 'לשאלה הבאה'}</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4 Answer Buttons */}
        <div className="max-w-5xl w-full mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((opt, idx) => {
            const theme = ANSWER_THEMES[idx];
            const isCorrect = idx === q.correctIndex;
            const isChosen = idx === soloSelected;
            const dimmed = isReveal && !isCorrect && !isChosen;

            return (
              <button
                key={idx}
                disabled={isReveal}
                onClick={() => handleSoloSelect(idx)}
                className={`${theme.bg} ${!isReveal ? theme.hover : ''} ${
                  dimmed ? 'opacity-35' : 'opacity-100'
                } ${
                  isReveal && isCorrect ? 'ring-4 ring-amber-300' : ''
                } text-white rounded-2xl p-4 flex items-center justify-between gap-3 text-right shadow-lg border-b-4 ${
                  theme.border
                } transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                    <ShapeIcon shape={theme.shape} className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-black text-base sm:text-lg">{opt}</span>
                </div>
                {isReveal && isCorrect && <CheckCircle2 className="w-7 h-7 text-amber-300 shrink-0" />}
                {isReveal && isChosen && !isCorrect && <XCircle className="w-7 h-7 text-white shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}