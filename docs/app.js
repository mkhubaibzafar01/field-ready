"use strict";
/* Field-Ready Leaf Check: application code.
   Sections: 1 settings, 2 class names, 3 texts, 4 language, 5 model, 6 preprocessing,
             7 photo flow, 8 result, 9 chart, 10 class list, 11 status, 12 events, 13 start */

/* ============================== 1. SETTINGS ============================== */
const SIZE = 160;            // the model input is SIZE x SIZE pixels
const LOW_SCORE = 0.35;      // below this the app says "Not sure"
// Simple photo checks (rules of thumb, not part of the model). Brightness runs from 0 to 255.
const TOO_DARK = 55;
const TOO_BRIGHT = 230;

// Research results: macro-F1 against k = number of field images per class. null = no value.
const EXPERIMENT = {
  k:   ["0", "5", "10", "25", "all"],
  lab: [0.122, 0.208, 0.264, 0.344, 0.435],
  img: [null, 0.083, 0.151, 0.297, 0.414]
};

/* ============================== 2. CLASS NAMES ==============================
   The keys are the exact strings in classes.json, so a different class order cannot mix up names. */
const NAMES = {
  "Apple Scab Leaf": ["Apple", "Scab"],
  "Apple leaf": ["Apple", "Healthy"],
  "Apple rust leaf": ["Apple", "Rust"],
  "Bell_pepper leaf": ["Bell pepper", "Healthy"],
  "Bell_pepper leaf spot": ["Bell pepper", "Bacterial leaf spot"],
  "Blueberry leaf": ["Blueberry", "Healthy"],
  "Cherry leaf": ["Cherry", "Healthy"],
  "Corn Gray leaf spot": ["Corn", "Gray leaf spot"],
  "Corn leaf blight": ["Corn", "Northern leaf blight"],
  "Corn rust leaf": ["Corn", "Common rust"],
  "Peach leaf": ["Peach", "Healthy"],
  "Potato leaf early blight": ["Potato", "Early blight"],
  "Potato leaf late blight": ["Potato", "Late blight"],
  "Raspberry leaf": ["Raspberry", "Healthy"],
  "Soyabean leaf": ["Soybean", "Healthy"],
  "Squash Powdery mildew leaf": ["Squash", "Powdery mildew"],
  "Strawberry leaf": ["Strawberry", "Healthy"],
  "Tomato Early blight leaf": ["Tomato", "Early blight"],
  "Tomato Septoria leaf spot": ["Tomato", "Septoria leaf spot"],
  "Tomato leaf": ["Tomato", "Healthy"],
  "Tomato leaf bacterial spot": ["Tomato", "Bacterial spot"],
  "Tomato leaf late blight": ["Tomato", "Late blight"],
  "Tomato leaf mosaic virus": ["Tomato", "Mosaic virus"],
  "Tomato leaf yellow virus": ["Tomato", "Yellow leaf curl virus"],
  "Tomato mold leaf": ["Tomato", "Leaf mold"],
  "grape leaf": ["Grape", "Healthy"],
  "grape leaf black rot": ["Grape", "Black rot"]
};

const URDU_CROPS = {
  "Apple": "سیب", "Bell pepper": "شملہ مرچ", "Blueberry": "بلیو بیری", "Cherry": "چیری", "Corn": "مکئی",
  "Peach": "آڑو", "Potato": "آلو", "Raspberry": "رسبری", "Soybean": "سویابین", "Squash": "اسکواش",
  "Strawberry": "اسٹرابیری", "Tomato": "ٹماٹر", "Grape": "انگور"
};
const URDU_CONDITIONS = {
  "Healthy": "صحت مند", "Scab": "کھرنڈ", "Rust": "زنگ", "Bacterial leaf spot": "بیکٹیریا سے پتے کے دھبے",
  "Gray leaf spot": "سرمئی دھبے", "Northern leaf blight": "شمالی پتا جھلساؤ", "Common rust": "عام زنگ",
  "Early blight": "ابتدائی جھلساؤ", "Late blight": "آخری جھلساؤ", "Powdery mildew": "سفوفی پھپھوندی",
  "Septoria leaf spot": "سیپٹوریا پتے کا دھبہ", "Bacterial spot": "بیکٹیریائی دھبہ", "Mosaic virus": "موزیک وائرس",
  "Yellow leaf curl virus": "پیلے پتوں کا مڑنا", "Leaf mold": "پتوں کی پھپھوندی", "Black rot": "کالی سڑن"
};

/* ============================== 3. TEXTS ============================== */
const TEXT = {
  en: {
    title: "Field-Ready Leaf Check",
    tagline: "Research prototype. Suggests a crop and condition from one leaf photo.",
    loading: "Loading model…", ready: "Model ready", readySaved: "Model ready, works offline", failed: "Model not loaded",
    online: "Online", offline: "Offline", retry: "Try again",
    errModel: "Model file not found: put model.onnx next to index.html",
    errClasses: "Class list not found: put classes.json next to index.html",
    errOrt: "ONNX Runtime files not found: put the three runtime files in the ort/ folder",
    errStart: "The model file was found but could not start. Check that model.onnx is complete, that all ort/ files are from the same version, and that this browser is up to date.",
    errFile: "Open this app through a web server, not by double-clicking the file. See README.md.",
    checkTitle: "Check a leaf", guide: "One leaf, filling the frame", camera: "Take photo", pick: "Choose image",
    dropHint: "You can also drop an image on this page or paste one.",
    tipsTitle: "What makes a good photo", tipGood: "One leaf, close up, in good light", tipFar: "Not from far away",
    tipMany: "Not many leaves at once", tipText: "No text or watermarks",
    previewAlt: "Your leaf photo", opening: "Opening photo…", waiting: "The photo is ready. Waiting for the model to load…", checking: "Checking the leaf…",
    errImage: "This image could not be opened. Try a JPG or PNG photo.",
    errRun: "The model could not check this photo, so there is no result. Try another photo.",
    errNoModel: "No result: the model is not loaded, so this photo was not checked.",
    errOutput: "No result: this model does not match classes.json. It must give one score for each class.",
    score: "Score {s}", topScore: "Highest score {s}", top3: "Top 3 matches", possible: "Possible matches, none of them clear",
    unsure: "Not sure",
    unsureText: "No class scored high enough to give an answer. Take a closer photo of a single leaf in good light. Let the leaf fill the frame, without text or other leaves.",
    healthyText: "The model thinks this looks healthy.",
    suggestText: "This is the closest match, not a diagnosis. Check it with an agronomist before you treat the plant.",
    onlyHealthy: "For {crop}, the model only knows healthy leaves. It cannot recognise a disease on this crop.",
    onlyDisease: "For {crop}, the model has no healthy class. A healthy leaf can still be matched to a disease.",
    noteDark: "This photo looks dark. More light may help.",
    noteBright: "This photo looks very bright. Softer light may help.",
    noteSmall: "This photo is very small. A larger or closer photo may help.",
    scoreNote: "Scores run from 0 to 1. They are raw model scores, not calibrated probabilities, so 0.80 does not mean “80% certain”.",
    seenTitle: "What the model sees", seenText: "The whole photo is squeezed to 160×160 pixels, as in training. If the damage is hard to see here, it is hard for the model too.",
    limitsTitle: "Not a diagnosis",
    limits: "This is a research prototype. It knows only 27 classes, and it still gives scores for any other plant, disease or object. In our experiments, models like this reach only about 0.4 macro-F1 on field photos they have not seen. Use the result as a hint and consult an agronomist.",
    resTitle: "Research results",
    resIntro: "Can a model trained on clean lab photos recognise leaves in a real field? Mostly not. Adding field photos to the training helps, but only partly.",
    f1Help: "Macro-F1 is a mark from 0 to 1 that counts all 27 classes equally. 1 is perfect. The values are means of 3 runs. Lab photos: PlantVillage. Field photos: PlantDoc.",
    lgLab: "Lab-pretrained + k field images per class", lgImg: "ImageNet-only + k field images per class",
    axisY: "Macro-F1 on field photos", axisX: "Field images per class used in training (k)", all: "all",
    chartAlt: "Line chart of macro-F1 on field photos. {lab}: {labValues}. {img}: {imgValues}.",
    fact1: "Trained on lab photos and tested on lab photos, the model does very well (F1 = 0.961).",
    fact2: "The same kind of model, tested on field photos, drops to F1 = 0.122. Strong augmentation (random changes to the training photos) raises it only to 0.161.",
    fact3: "Even with all field training images, about 65 per class, F1 only reaches 0.435.",
    classesTitle: "Supported plants and conditions (27)",
    classesNote: "The model can only choose from this list. Some crops have only a healthy class and some have only disease classes.",
    aboutTitle: "About, privacy and credits",
    privacyTitle: "Privacy", privacy: "Your photo never leaves your device. The model runs inside your browser. There is no upload, account or tracking. The app saves only its own files and your language choice.",
    creditsTitle: "Credits",
    creditPV: "Lab photos: PlantVillage (Hughes and Salathé, 2015)", creditPD: "Field photos: PlantDoc (Singh et al., 2020, CC BY 4.0)",
    creditMN: "Model design: MobileNetV3 (Howard et al., 2019)", creditORT: "Runs with: ONNX Runtime Web",
    aiTitle: "Use of AI", ai: "Built with AI assistance (Claude by Anthropic) for code; experiments, data and conclusions are reviewed by the student author."
  },
  ur: {
    title: "فیلڈ ریڈی لیف چیک",
    tagline: "تحقیقی نمونہ۔ پتے کی ایک تصویر سے فصل اور اس کی حالت کا اندازہ بتاتا ہے۔",
    loading: "ماڈل لوڈ ہو رہا ہے…", ready: "ماڈل تیار ہے", readySaved: "ماڈل تیار ہے، آف لائن بھی چلتا ہے", failed: "ماڈل لوڈ نہیں ہوا",
    online: "آن لائن", offline: "آف لائن", retry: "دوبارہ کوشش کریں",
    errModel: "ماڈل کی فائل نہیں ملی: model.onnx کو index.html کے ساتھ رکھیں",
    errClasses: "اقسام کی فہرست نہیں ملی: classes.json کو index.html کے ساتھ رکھیں",
    errOrt: "ONNX Runtime کی فائلیں نہیں ملیں: تینوں فائلیں ort/ فولڈر میں رکھیں",
    errStart: "ماڈل کی فائل مل گئی مگر چل نہیں سکی۔ دیکھیں کہ model.onnx مکمل ہے، ort/ کی تمام فائلیں ایک ہی ورژن کی ہیں، اور براؤزر اپ ڈیٹ ہے۔",
    errFile: "اس ایپ کو فائل پر ڈبل کلک کر کے نہیں بلکہ ویب سرور کے ذریعے کھولیں۔ README.md دیکھیں۔",
    checkTitle: "پتا جانچیں", guide: "ایک پتا، جو پورا فریم بھرے", camera: "تصویر کھینچیں", pick: "تصویر چنیں",
    dropHint: "آپ تصویر کو اس صفحے پر کھینچ کر چھوڑ بھی سکتے ہیں یا پیسٹ کر سکتے ہیں۔",
    tipsTitle: "اچھی تصویر کیسی ہو", tipGood: "ایک پتا، قریب سے، اچھی روشنی میں", tipFar: "دور سے نہیں",
    tipMany: "ایک ساتھ بہت سے پتے نہیں", tipText: "تحریر یا واٹر مارک نہیں",
    previewAlt: "آپ کے پتے کی تصویر", opening: "تصویر کھل رہی ہے…", waiting: "تصویر تیار ہے۔ ماڈل کے لوڈ ہونے کا انتظار ہے…", checking: "پتا جانچا جا رہا ہے…",
    errImage: "یہ تصویر نہیں کھل سکی۔ JPG یا PNG تصویر آزمائیں۔",
    errRun: "ماڈل اس تصویر کو جانچ نہیں سکا، اس لیے کوئی نتیجہ نہیں۔ دوسری تصویر آزمائیں۔",
    errNoModel: "کوئی نتیجہ نہیں: ماڈل لوڈ نہیں ہوا، اس لیے یہ تصویر جانچی نہیں گئی۔",
    errOutput: "کوئی نتیجہ نہیں: یہ ماڈل classes.json سے میل نہیں کھاتا۔ اسے ہر قسم کے لیے ایک اسکور دینا چاہیے۔",
    score: "اسکور {s}", topScore: "سب سے زیادہ اسکور {s}", top3: "تین قریب ترین نتائج", possible: "ممکنہ اندازے، کوئی بھی واضح نہیں",
    unsure: "یقین نہیں",
    unsureText: "کسی قسم کا اسکور اتنا زیادہ نہیں کہ جواب دیا جا سکے۔ اچھی روشنی میں ایک ہی پتے کی قریب سے تصویر لیں۔ پتا پورا فریم بھرے، اور تصویر میں تحریر یا دوسرے پتے نہ ہوں۔",
    healthyText: "ماڈل کے خیال میں یہ صحت مند لگتا ہے۔",
    suggestText: "یہ قریب ترین اندازہ ہے، تشخیص نہیں۔ پودے کا علاج کرنے سے پہلے ماہرِ زراعت سے تصدیق کریں۔",
    onlyHealthy: "{crop} کے لیے ماڈل صرف صحت مند پتے جانتا ہے۔ وہ اس فصل کی کوئی بیماری نہیں پہچان سکتا۔",
    onlyDisease: "{crop} کے لیے ماڈل میں صحت مند پتے کی قسم نہیں ہے۔ صحت مند پتا بھی کسی بیماری سے ملایا جا سکتا ہے۔",
    noteDark: "تصویر میں اندھیرا لگتا ہے۔ زیادہ روشنی سے مدد مل سکتی ہے۔",
    noteBright: "تصویر بہت زیادہ روشن لگتی ہے۔ ہلکی روشنی سے مدد مل سکتی ہے۔",
    noteSmall: "تصویر بہت چھوٹی ہے۔ بڑی یا قریب کی تصویر سے مدد مل سکتی ہے۔",
    scoreNote: "اسکور 0 سے 1 تک ہوتا ہے۔ یہ ماڈل کا خام اسکور ہے، درست ہونے کا ناپا ہوا امکان نہیں۔ اس لیے 0.80 کا مطلب ”80 فیصد یقین“ نہیں۔",
    seenTitle: "ماڈل کیا دیکھتا ہے", seenText: "پوری تصویر کو ٹریننگ کی طرح 160×160 پکسل میں سکیڑا جاتا ہے۔ اگر یہاں نقصان صاف نظر نہیں آتا تو ماڈل کے لیے بھی مشکل ہے۔",
    limitsTitle: "یہ تشخیص نہیں",
    limits: "یہ ایک تحقیقی نمونہ ہے۔ یہ صرف 27 اقسام جانتا ہے، اور کسی دوسرے پودے، بیماری یا چیز کو بھی اسکور دے دیتا ہے۔ ہمارے تجربات میں ایسے ماڈل کھیت کی نئی تصویروں پر صرف 0.4 کے قریب macro-F1 تک پہنچتے ہیں۔ نتیجے کو اشارہ سمجھیں اور ماہرِ زراعت سے مشورہ کریں۔",
    resTitle: "تحقیق کے نتائج",
    resIntro: "کیا لیب کی صاف تصویروں پر ٹرین کیا گیا ماڈل اصل کھیت کے پتے پہچان سکتا ہے؟ زیادہ تر نہیں۔ ٹریننگ میں کھیت کی تصویریں شامل کرنے سے فائدہ ہوتا ہے، مگر صرف کسی حد تک۔",
    f1Help: "macro-F1 صفر سے ایک تک کا پیمانہ ہے جو تمام 27 اقسام کو برابر اہمیت دیتا ہے۔ 1 کا مطلب بالکل درست ہے۔ یہ 3 بار کے تجربات کا اوسط ہے۔ لیب کی تصویریں: PlantVillage۔ کھیت کی تصویریں: PlantDoc۔",
    lgLab: "لیب پر پہلے سے ٹرین + فی قسم k کھیت کی تصویریں", lgImg: "صرف ImageNet سے آغاز + فی قسم k کھیت کی تصویریں",
    axisY: "کھیت کی تصویروں پر macro-F1", axisX: "ٹریننگ میں فی قسم کھیت کی تصویریں (k)", all: "تمام",
    chartAlt: "کھیت کی تصویروں پر macro-F1 کا لائن چارٹ۔ {lab}: {labValues}۔ {img}: {imgValues}۔",
    fact1: "لیب کی تصویروں پر ٹرین اور لیب ہی کی تصویروں پر ٹیسٹ ہو تو ماڈل بہت اچھا کام کرتا ہے (F1 = 0.961)۔",
    fact2: "اسی طرح کا ماڈل کھیت کی تصویروں پر ٹیسٹ ہو تو F1 = 0.122 تک گر جاتا ہے۔ مضبوط augmentation (ٹریننگ کی تصویروں میں بے ترتیب تبدیلیاں) اسے صرف 0.161 تک لاتی ہے۔",
    fact3: "کھیت کی تمام ٹریننگ تصویروں کے ساتھ بھی، یعنی تقریباً 65 فی قسم، F1 صرف 0.435 تک پہنچتا ہے۔",
    classesTitle: "معاون پودے اور حالتیں (27)",
    classesNote: "ماڈل صرف اسی فہرست میں سے چن سکتا ہے۔ کچھ فصلوں کی صرف صحت مند قسم ہے اور کچھ کی صرف بیماری والی اقسام۔",
    aboutTitle: "تعارف، پرائیویسی اور حوالے",
    privacyTitle: "پرائیویسی", privacy: "آپ کی تصویر آپ کے آلے سے باہر نہیں جاتی۔ ماڈل آپ کے براؤزر کے اندر چلتا ہے۔ نہ کوئی اپ لوڈ ہے، نہ اکاؤنٹ، نہ ٹریکنگ۔ ایپ صرف اپنی فائلیں اور آپ کی منتخب زبان محفوظ کرتی ہے۔",
    creditsTitle: "حوالے",
    creditPV: "لیب کی تصویریں: PlantVillage (Hughes اور Salathé، 2015)", creditPD: "کھیت کی تصویریں: PlantDoc (Singh وغیرہ، 2020، CC BY 4.0)",
    creditMN: "ماڈل کا ڈیزائن: MobileNetV3 (Howard وغیرہ، 2019)", creditORT: "چلانے والا سافٹ ویئر: ONNX Runtime Web",
    aiTitle: "AI کا استعمال", ai: "کوڈ کے لیے AI (Anthropic کے Claude) کی مدد لی گئی؛ تجربات، ڈیٹا اور نتائج کا جائزہ طالب علم مصنف نے لیا ہے۔"
  }
};

/* ============================== 4. LANGUAGE ============================== */
const $ = id => document.getElementById(id);

let lang = "en";
try { if (localStorage.getItem("lang") === "ur") lang = "ur"; } catch (e) { /* storage may be blocked */ }

/* Put invisible "isolate" marks (U+2068 ... U+2069) around each Latin or number run,
   so brackets and full stops next to it stay in place inside right-to-left text. */
const LATIN_RUN = /[\p{Script=Latin}0-9][\p{Script=Latin}0-9._\-\/=×]*(?: [\p{Script=Latin}0-9=][\p{Script=Latin}0-9._\-\/=×]*)*/gu;
const isolate = text => text.replace(LATIN_RUN, run => "\u2068" + run + "\u2069");

/* t("score", { s: "0.62" }) returns the text in the current language with {s} filled in. */
function t(key, values = {}) {
  let text = TEXT[lang][key] ?? TEXT.en[key];
  for (const name in values) text = text.replace("{" + name + "}", () => values[name]);
  // Remove marks that a filled-in value already had, then add them once.
  return lang === "ur" ? isolate(text.replace(/[\u2068\u2069]/g, "")) : text;
}

function cropName(crop) { return lang === "ur" ? URDU_CROPS[crop] || crop : crop; }
function conditionName(condition) {
  if (lang === "en") return condition;
  const urdu = URDU_CONDITIONS[condition];
  if (!urdu) return isolate(condition);
  return condition === "Healthy" ? urdu : urdu + " (" + isolate(condition) + ")";
}
/* A class that is missing from NAMES is shown under its raw name instead of a guess. */
const namesOf = className => NAMES[className] || [className, ""];
function fullName(className) {
  const [crop, condition] = namesOf(className);
  return condition ? cropName(crop) + " – " + conditionName(condition) : crop;
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  document.title = t("title");
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  $("langBtn").textContent = lang === "ur" ? "English" : "اردو";   // the language you can switch TO
  $("langBtn").lang = lang === "ur" ? "en" : "ur";
  $("preview").alt = t("previewAlt");
  showStatus();
  showPhotoMessage(photoMessage.key, photoMessage.isError);
  drawClassList();
  drawChart();
  if (lastResult) showResult(lastResult, false);
}

/* ============================== 5. MODEL ============================== */
let session = null;          // the loaded ONNX model
let classes = [];            // class names in model output order, from classes.json
let modelState = "loading";  // "loading", "ready" or "error"
let modelErrorKey = "";      // which text to show when modelState is "error"

/* An error that knows which translated message to show. */
class AppError extends Error {
  constructor(key, cause) { super(key, { cause }); this.key = key; }
}

/* Fetch one of the app's own files. Any failure becomes a clear message. */
async function getFile(path, errorKey) {
  let response;
  // "no-cache" asks the server whether the file changed, so a replaced model is noticed.
  try { response = await fetch(path, { cache: "no-cache" }); } catch (e) { throw new AppError(errorKey, e); }
  // Some hosts answer a missing file with an HTML page and "200 OK".
  const isWebPage = (response.headers.get("content-type") || "").includes("text/html");
  if (!response.ok || isWebPage) throw new AppError(errorKey);
  return response;
}

function loadRuntime() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "ort/ort.wasm.min.js";
    script.onload = () => (window.ort ? resolve() : reject(new AppError("errOrt")));
    script.onerror = () => reject(new AppError("errOrt"));
    document.head.append(script);
  });
}

/* Returns true when the model is ready and false when it could not be loaded. */
async function loadModel() {
  try {
    if (location.protocol === "file:") throw new AppError("errFile");
    const [modelBytes, classList] = await Promise.all([
      getFile("model.onnx", "errModel").then(r => r.arrayBuffer()),
      getFile("classes.json", "errClasses").then(r => r.json()).catch(e => { throw new AppError("errClasses", e); }),
    ]);
    await loadRuntime();
    // The path must be absolute: a relative one fails with "Failed to resolve module specifier".
    ort.env.wasm.wasmPaths = new URL("ort/", location.href).href;
    ort.env.wasm.numThreads = 1;
    try {
      session = await ort.InferenceSession.create(modelBytes, { executionProviders: ["wasm"] });
    } catch (error) {
      // Find out why: is one of the two other runtime files missing?
      await getFile("ort/ort-wasm-simd-threaded.mjs", "errOrt");
      await getFile("ort/ort-wasm-simd-threaded.wasm", "errOrt");
      throw error;   // the files are there, so the model itself is the problem
    }
    classes = classList;
    modelState = "ready";
  } catch (error) {
    console.warn("Model not loaded:", error);
    modelState = "error";
    modelErrorKey = error instanceof AppError ? error.key : "errStart";
  }
  showStatus();
  return modelState === "ready";
}

/* Run the model on one prepared image and return its scores as a plain array. */
async function predict(pixels) {
  const input = new ort.Tensor("float32", pixels, [1, SIZE, SIZE, 3]);
  const output = await session.run({ [session.inputNames[0]]: input });
  const scores = Array.from(output[session.outputNames[0]].data);
  if (scores.length !== classes.length) throw new AppError("errOutput");
  return scores;
}

/* ============================== 6. PREPROCESSING ==============================
   MUST match training and the reference implementation. If you change anything here,
   the predictions become wrong without any error message.

   In:  an image (ImageBitmap or <img>) and its width and height
   Out: Float32Array with 160*160*3 values, row by row, R G B for each pixel,
        from 0 to 255 (NOT normalised: the model does that itself)                    */
function imageToPixels(image, width, height) {
  // Step 1: halve a large photo until it is at most twice the target size.
  // One big jump would skip pixels and create false patterns.
  let current = image, w = width, h = height;
  while (w > SIZE * 2 || h > SIZE * 2) {
    const nextW = Math.max(SIZE, Math.floor(w / 2));
    const nextH = Math.max(SIZE, Math.floor(h / 2));
    current = drawOnWhite(current, nextW, nextH).canvas;
    w = nextW; h = nextH;
  }

  // Step 2: squash the WHOLE image to 160x160. No cropping and no borders.
  const ctx = drawOnWhite(current, SIZE, SIZE, { willReadFrequently: true });

  // Step 3: copy R, G, B and leave out A (transparency).
  const rgba = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const pixels = new Float32Array(SIZE * SIZE * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4) {
    pixels[j++] = rgba[i];
    pixels[j++] = rgba[i + 1];
    pixels[j++] = rgba[i + 2];
  }
  return pixels;
}

/* Draw an image at a new size on a white background (matters for transparent PNGs). */
function drawOnWhite(image, w, h, options) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", options);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, w, h);
  return ctx;
}

/* Open an image file. Both ways respect the EXIF rotation that phones store in photos. */
async function openImage(file) {
  if (window.createImageBitmap) {
    try {
      const bitmap = await createImageBitmap(file);
      return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch (e) { /* try the second way */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth) throw new Error("Image has no size");
    return { image: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

/* ============================== 7. PHOTO FLOW ============================== */
let modelReady = null;                 // promise from loadModel()
let latestJob = 0;                     // counts photos, so an older one cannot replace a newer one
let lastRun = Promise.resolve();       // the model checks one photo at a time
let lastResult = null;
let photoMessage = { key: "", isError: false };

function showPhotoMessage(key, isError = false) {
  photoMessage = { key, isError };
  $("photoMsg").hidden = !key;
  $("photoMsg").textContent = key ? t(key) : "";
  $("photoMsg").classList.toggle("error", isError);
}

function showPreview(photo) {
  const scale = photo ? Math.min(1, 900 / Math.max(photo.width, photo.height)) : 0;
  if (photo) {
    const w = Math.max(1, Math.round(photo.width * scale)), h = Math.max(1, Math.round(photo.height * scale));
    $("preview").src = drawOnWhite(photo.image, w, h).canvas.toDataURL("image/jpeg", 0.85);
  }
  $("preview").hidden = !photo;
  $("guide").hidden = !!photo;
  $("frame").classList.toggle("has-photo", !!photo);
}

async function checkPhoto(file) {
  const job = ++latestJob;
  const isOld = () => job !== latestJob;
  lastResult = null;
  $("result").hidden = true;
  showPhotoMessage("opening");

  // 1. Open the file, show it and prepare the pixels.
  let pixels, isSmall;
  try {
    const photo = await openImage(file);
    if (isOld()) { photo.close(); return; }
    showPreview(photo);
    pixels = imageToPixels(photo.image, photo.width, photo.height);
    isSmall = Math.min(photo.width, photo.height) < SIZE;
    photo.close();
  } catch (error) {
    console.warn("Image not opened:", error);
    if (!isOld()) { showPreview(null); showPhotoMessage("errImage", true); }
    return;
  }

  // 2. Wait for the model. Without a model there is never a result.
  showPhotoMessage(modelState === "loading" ? "waiting" : "checking");
  const ready = await modelReady;
  if (isOld()) return;
  if (!ready) { showPhotoMessage("errNoModel", true); return; }
  showPhotoMessage("checking");

  // 3. Run the model, after any earlier photo has finished.
  try {
    const run = lastRun.then(() => predict(pixels));
    lastRun = run.catch(() => {});
    const scores = await run;
    if (isOld()) return;
    showPhotoMessage("");
    lastResult = { scores, pixels, isSmall };
    showResult(lastResult, true);
  } catch (error) {
    console.warn("Model run failed:", error);
    if (!isOld()) showPhotoMessage(error instanceof AppError ? error.key : "errRun", true);
  }
}

/* ============================== 8. RESULT ============================== */
/* Notes about the photo and about what the model can know. They never change the scores. */
function photoNotes(pixels, isSmall) {
  let sum = 0;
  for (const value of pixels) sum += value;
  const brightness = sum / pixels.length;
  const notes = [];
  if (brightness < TOO_DARK) notes.push(t("noteDark"));
  if (brightness > TOO_BRIGHT) notes.push(t("noteBright"));
  if (isSmall) notes.push(t("noteSmall"));
  return notes;
}
function cropNotes(crop) {
  const conditions = Object.values(NAMES).filter(n => n[0] === crop).map(n => n[1]);
  if (!conditions.length) return [];
  if (conditions.every(c => c === "Healthy")) return [t("onlyHealthy", { crop: cropName(crop) })];
  if (!conditions.includes("Healthy")) return [t("onlyDisease", { crop: cropName(crop) })];
  return [];
}

function showResult({ scores, pixels, isSmall }, isNew) {
  const top3 = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]).slice(0, 3);
  const best = top3[0];
  const [crop, condition] = namesOf(classes[best]);
  const unsure = scores[best] < LOW_SCORE;
  const bestScore = scores[best].toFixed(2);

  // Headline: a class name only when the score is high enough.
  $("resCrop").hidden = unsure || !condition;
  $("resCrop").textContent = cropName(crop);
  $("resCond").textContent = unsure ? t("unsure") : condition ? conditionName(condition) : crop;
  $("resScore").textContent = t(unsure ? "topScore" : "score", { s: bestScore });
  $("resNote").textContent = t(unsure ? "unsureText" : condition === "Healthy" ? "healthyText" : "suggestText");
  $("resNote").classList.toggle("warn", unsure);

  const notes = [...photoNotes(pixels, isSmall), ...(unsure ? [] : cropNotes(crop))];
  $("resNotes").replaceChildren(...notes.map(note => make("li", "", note)));

  // Top-3 bars
  $("barsTitle").textContent = t(unsure ? "possible" : "top3");
  $("bars").replaceChildren(...top3.map(i => {
    const row = make("li");
    const label = make("div", "bar-label");
    label.append(make("span", "", fullName(classes[i])), make("b", "", scores[i].toFixed(2)));
    const track = make("div", "track");
    const fill = make("div", i === best && !unsure ? "fill best" : "fill");
    track.append(fill);
    row.append(label, track);
    const width = (scores[i] * 100).toFixed(1) + "%";
    // For a new result, start at 0 and set the width a moment later so the bar grows.
    if (isNew) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = width; }));
    else fill.style.width = width;
    return row;
  }));

  drawModelView(pixels);
  $("result").hidden = false;
  if (isNew) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("result").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  }
}

/* Draw the exact numbers that went into the model. */
function drawModelView(pixels) {
  const ctx = $("seen").getContext("2d");
  const view = ctx.createImageData(SIZE, SIZE);
  for (let i = 0, j = 0; i < view.data.length; i += 4) {
    view.data[i] = pixels[j++];
    view.data[i + 1] = pixels[j++];
    view.data[i + 2] = pixels[j++];
    view.data[i + 3] = 255;
  }
  ctx.putImageData(view, 0, 0);
}

/* Create an element. Text is always set as text, never as HTML. */
function make(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

/* ============================== 9. CHART ==============================
   Drawn at the real width in pixels, so the text stays readable on a phone. */
function drawChart() {
  const svg = $("chart");
  const W = Math.max(260, Math.round(svg.getBoundingClientRect().width)), H = 270;
  const left = 32, right = 4, top = 12, bottom = 26, inset = 28, maxY = 0.5;
  const x = i => left + inset + (W - left - right - 2 * inset) * i / (EXPERIMENT.k.length - 1);
  const y = value => top + (H - top - bottom) * (1 - value / maxY);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  let out = "";
  for (let n = 0; n <= 5; n++) {
    const value = n / 10;
    out += `<line class="grid" x1="${left}" x2="${W - right}" y1="${y(value)}" y2="${y(value)}"/>`;
    out += `<text x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${value.toFixed(1)}</text>`;
  }
  EXPERIMENT.k.forEach((k, i) => {
    out += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${k === "all" ? t("all") : k}</text>`;
  });

  const points = name => EXPERIMENT[name].map((value, i) => ({ value, i })).filter(p => p.value !== null);
  const line = name => `<polyline class="line ${name}" points="${points(name).map(p => x(p.i) + "," + y(p.value)).join(" ")}"/>`;
  // Both lines rise, so blue labels go above and a little left, orange labels below and a little right.
  const label = (name, dx, dy) => points(name).map(p =>
    `<text class="value ${name}" x="${x(p.i) + dx}" y="${y(p.value) + dy}" text-anchor="middle">${p.value.toFixed(3)}</text>`).join("");

  out += line("img") + line("lab");
  out += points("img").map(p => `<rect class="dot-img" x="${x(p.i) - 4}" y="${y(p.value) - 4}" width="8" height="8"/>`).join("");
  out += points("lab").map(p => `<circle class="dot-lab" cx="${x(p.i)}" cy="${y(p.value)}" r="4.5"/>`).join("");
  out += label("lab", -7, -11) + label("img", 8, 21);
  svg.innerHTML = out;   // safe: only our own fixed numbers and texts

  const values = name => points(name).map(p => `k=${EXPERIMENT.k[p.i]} ${p.value.toFixed(3)}`).join(", ");
  svg.setAttribute("aria-label", t("chartAlt", { lab: t("lgLab"), labValues: values("lab"), img: t("lgImg"), imgValues: values("img") }));
}

/* ============================== 10. CLASS LIST (grouped by crop) ============================== */
function drawClassList() {
  const groups = new Map();
  for (const [crop, condition] of Object.values(NAMES)) {
    if (!groups.has(crop)) groups.set(crop, []);
    groups.get(crop).push(conditionName(condition));
  }
  $("classList").replaceChildren(...[...groups].map(([crop, conditions]) => {
    const row = make("div");
    const list = make("dd");
    list.append(...conditions.map(c => make("div", "", c)));
    row.append(make("dt", "", cropName(crop)), list);
    return row;
  }));
}

/* ============================== 11. STATUS ============================== */
let savedOffline = false;    // true once the service worker has saved every file

function showStatus() {
  const key = modelState === "error" ? "failed" : modelState === "loading" ? "loading" : savedOffline ? "readySaved" : "ready";
  const style = { loading: "busy", ready: "ok", error: "err" }[modelState];
  // Change the text only when needed, so screen readers do not repeat it.
  if ($("modelTxt").textContent !== t(key)) $("modelTxt").textContent = t(key);
  $("modelChip").className = "chip " + style;
  $("modelError").hidden = modelState !== "error";
  $("modelErrorTxt").textContent = modelErrorKey ? t(modelErrorKey) : "";
  $("netTxt").textContent = t(navigator.onLine ? "online" : "offline");
  $("netChip").className = navigator.onLine ? "chip ok" : "chip";
}

/* ============================== 12. EVENTS ============================== */
for (const [button, input] of [["camBtn", "camInput"], ["pickBtn", "pickInput"]]) {
  $(button).addEventListener("click", () => $(input).click());
  $(input).addEventListener("change", event => {
    const file = event.target.files[0];
    if (file) checkPhoto(file);
    event.target.value = "";   // so the same photo can be chosen again
  });
}

// Drag and drop, anywhere on the page. Other dragged things (such as text) are ignored.
const hasFiles = event => event.dataTransfer && [...event.dataTransfer.types].includes("Files");
document.addEventListener("dragover", event => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  $("frame").classList.add("dragging");
});
document.addEventListener("dragleave", event => {
  if (!event.relatedTarget) $("frame").classList.remove("dragging");
});
document.addEventListener("drop", event => {
  $("frame").classList.remove("dragging");
  if (!hasFiles(event)) return;
  event.preventDefault();
  if (event.dataTransfer.files[0]) checkPhoto(event.dataTransfer.files[0]);
});

document.addEventListener("paste", event => {
  const file = [...(event.clipboardData?.files || [])].find(f => f.type.startsWith("image/"));
  if (file) checkPhoto(file);
});

$("langBtn").addEventListener("click", () => {
  lang = lang === "ur" ? "en" : "ur";
  try { localStorage.setItem("lang", lang); } catch (e) { /* the choice is just not remembered */ }
  applyLanguage();
});
$("retryBtn").addEventListener("click", () => location.reload());
window.addEventListener("online", showStatus);
window.addEventListener("offline", showStatus);
window.addEventListener("resize", drawChart);

/* ============================== 13. START ============================== */
applyLanguage();
modelReady = loadModel();

// Save the app for offline use, but only after the model has really started.
// Otherwise a broken model.onnx could be saved and would stay after it is replaced.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.ready.then(() => { savedOffline = true; showStatus(); }).catch(() => {});
  modelReady.then(ready => ready && navigator.serviceWorker.register("sw.js")).catch(() => {});
}
