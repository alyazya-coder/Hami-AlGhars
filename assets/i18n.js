// Hami Al-Ghars — interface text (Arabic / English)
window.HG_T = {
ar:{
skip:"انتقل إلى المحتوى",name:"حامي الغرس",tag:"اسمع الخطر.. احمِ النخلة ومياهنا وهواءنا",themeDark:"داكن",themeLight:"فاتح",
nHome:"لوحة المزرعة",nScan:"فحص النخلة",nFarm:"المزرعة",nRegion:"إنذار الظفرة",nRing:"الحلقة الذكية",nImpact:"الأثر البيئي",nHist:"سجل الفحوصات",
foot:"حامي الغرس · نموذج أولي تجريبي — هاكاثون تطوير 2026، مسار البيئة · جامعة الإمارات العربية المتحدة. النتائج ليست تشخيصاً ولم تُتحقق ميدانياً.",

homeT:"لوحة المزرعة",homeL:"نظرة عامة على نشاط الفحص في المزرعة. كل الأرقام تُحسب مباشرة من بيانات التطبيق المحفوظة في هذا المتصفح.",
startScan:"ابدأ فحص نخلة",demoFarm:"هذه مزرعة افتراضية للعرض (48 نخلة)، وليست مزرعة حقيقية مرسومة. البيانات محفوظة في هذا المتصفح فقط.",
kTotal:"إجمالي النخيل",kScanned:"نخيل مفحوص",kU:"لم تُفحص بعد",kSus:"بمؤشرات اشتباه",kNone:"دون مؤشرات مرصودة",
progT:"تقدّم فحص المزرعة",recentT:"آخر الفحوصات",seeAll:"عرض السجل كاملاً ←",modeT:"طريقة التحليل الحالية",alertsT:"تنبيهات المنطقة",simB:"محاكاة",seeRegion:"صفحة إنذار الظفرة ←",
impSumT:"ملخص الأثر البيئي (سيناريو افتراضي)",seeCalc:"طريقة الحساب ←",
pNote:"فُحص {p}% من نخيل المزرعة. النخيل التي آخر نتيجة لها «غير حاسمة»: {n}. الحالة تعتمد على آخر فحص لكل نخلة.",
modeMethod:"طريقة التحليل",modeSig:"تحليل إشارة تجريبي (قواعد ثابتة، دون تعلّم آلي)",modeTm:"نموذج Teachable Machine محمّل من رابط أدخله المستخدم (غير مُتحقق منه)",
modeModel:"نموذج مدرّب",modeNoModel:"لم يُحمّل أي نموذج مدرّب",modeModelOn:"محمّل: {l}",modeValid:"التحقق العلمي",modeValidV:"لم يُتحقق منه على نخيل حقيقي",
impNoVals:"أدخل قيم الرش في صفحة الأثر البيئي لعرض المقارنة.",impNoScans:"لا توجد نخيل مفحوصة بعد.",
impSum:"في السيناريو الافتراضي: الرش الشامل لـ {s} نخلة مفحوصة = {b} لتر محلول/سنة، مقابل {g} لتر عند الاقتصار على النخيل التي ظهرت فيها مؤشرات. الفرق المحتمل: {d} لتر.",

scanT:"فحص النخلة",scanL:"فحص صوتي تجريبي يبحث عن نبضات صوتية قد تشير إلى نشاط يرقات داخل الجذع. النتيجة مؤشر أولي فقط، وليست تشخيصاً.",
st1:"اختر النخلة",which:"النخلة",palmInfoU:"لم تُفحص هذه النخلة بعد.",palmInfo:"آخر فحص: {d} — {r}",
st2:"سجّل الصوت أو ارفع ملفاً أو اختر عيّنة عرض",howT:"تعليمات التسجيل قرب الجذع",
how:["التسجيل مدته 10 ثوانٍ بالضبط، ويتوقف تلقائياً.","ضع ميكروفون الجوال ملاصقاً لجذع النخلة على ارتفاع يسهل الوصول إليه، وثبّت الجوال دون حركة.","سجّل في وقت هادئ قدر الإمكان: الرياح والأصوات القريبة تؤثر على النتيجة.","الملف المرفوع يُحلَّل كاملاً؛ يُفضّل 5 ثوانٍ على الأقل. الصيغ المدعومة: WAV وMP3 وM4A وOGG حسب المتصفح.","لا يُرفع الصوت إلى أي خادم؛ التحليل يتم داخل المتصفح."],
rec:"تسجيل (10 ثوانٍ)",stopRec:"إيقاف وتحليل",up:"رفع ملف صوتي",sec:"ث",waveEmpty:"لا يوجد صوت بعد. سجّل من الميكروفون أو ارفع ملفاً صوتياً أو اختر عيّنة عرض.",
samples:"عيّنات عرض",synB:"أصوات مولّدة اصطناعياً",samplesL:"ثلاث عيّنات صوتية مولّدة برمجياً لشرح طريقة العمل فقط، وليست تسجيلات حقيقية لنخيل أو يرقات.",
sInf:"نقرات تشبه نشاط يرقات + رياح",sWind:"رياح قوية فقط",sBird:"طيور + رياح",
st3:"صورة النخلة (اختياري)",photoEmpty:"لم تُرفق صورة. يمكنك التقاط صورة للجذع لتوثيق حالته.",photoPick:"التقاط / اختيار صورة",photoReplace:"استبدال الصورة",photoRemove:"إزالة الصورة",
photoNote:"الصورة دليل داعم للتوثيق فقط، ولا يحللها أي نموذج للتعرّف على الصور. تُحفظ نسخة مصغّرة منها مع سجل الفحص داخل هذا المتصفح فقط (IndexedDB)، ولا تُرفع إلى أي خادم.",
photoBad:"الملف المختار ليس صورة. اختر ملف صورة.",photoAttached:"الصورة سترفق بالفحص التالي لهذه النخلة.",
advT:"إعدادات متقدمة: نموذج مدرّب (Teachable Machine)",advL:"اختياري. لا يوجد حالياً نموذج مدرّب ومتحقق منه لهذا المشروع. إذا درّب الفريق نموذجاً صوتياً على Teachable Machine يمكن تحميله هنا؛ يجب أن يحتوي اسم فئة الإصابة على Infested. لا يُحمَّل أي نموذج تلقائياً.",
mUrlL:"رابط النموذج (Audio)",mLoad:"تحميل",mUnload:"إلغاء النموذج والعودة لتحليل الإشارة",mNone:"لا يوجد نموذج محمّل. الفحص يستخدم تحليل الإشارة التجريبي.",mLoading:"جاري تحميل النموذج…",mOk:"تم تحميل النموذج. الفئات: {l}",mNoInf:"تحذير: لا توجد فئة اسمها يحتوي Infested، لذلك لن تُعرض مؤشرات اشتباه من النموذج.",mErr:"تعذّر تحميل النموذج. تأكد من الرابط ومن فتح التطبيق عبر https.",mSaved:"رابط محفوظ سابقاً (لم يُحمّل): اضغط «تحميل» لاستخدامه.",
st4:"النتيجة التجريبية",resEmpty:"ستظهر النتيجة هنا بعد التسجيل أو رفع ملف أو اختيار عيّنة.",
methodT:"كيف يعمل التحليل الحالي؟",methodL:"تحليل الإشارة التجريبي يطبّق مرشحاً للترددات العالية، ويقسم الصوت إلى إطارات مدتها 2 ملّي ثانية، ويعدّ النبضات القصيرة التي تتجاوز طاقتها 25 ضعف الوسيط، ويستبعد الأصوات الطويلة المستمرة مثل تغريد الطيور. الناتج «معدل النبضات في الثانية». العتبات (أقل من 1 = لا مؤشرات، 2.5 فأكثر = مؤشرات، وما بينهما = غير حاسمة) اختيرت يدوياً على عيّنات مولّدة، ولم تُعايَر على تسجيلات نخيل حقيقية.",
recording:"جاري التسجيل… أبقِ الجوال ملاصقاً للجذع",analyzing:"جاري التحليل…",playing:"تشغيل العيّنة المولّدة وتحليلها…",
errPerm:"تم رفض إذن الميكروفون. اسمح بالوصول للميكروفون من إعدادات المتصفح، أو ارفع ملفاً صوتياً.",errNoMic:"لم يُعثر على ميكروفون في هذا الجهاز. ارفع ملفاً صوتياً بدلاً من ذلك.",errInsecure:"التسجيل يتطلب فتح التطبيق عبر رابط https.",errMic:"تعذّر استخدام الميكروفون: {m}",errFile:"تعذّرت قراءة الملف كصوت. جرّب ملف WAV أو MP3.",errNotAudio:"الملف المختار ليس ملفاً صوتياً.",errShort:"الملف قصير جداً للتحليل (أقل من ثانية).",busy:"يوجد فحص قيد التنفيذ، انتظر حتى ينتهي.",
rSus:"مؤشرات صوتية تستدعي التحقق الميداني",rNone:"لم تُرصد مؤشرات اشتباه في هذا الفحص التجريبي",rInc:"نتيجة غير حاسمة",
rSusL:"رُصدت نبضات صوتية متكررة قد تشبه نشاط يرقات. هذا ليس تأكيداً لوجود إصابة.",rNoneL:"لا يعني ذلك أن النخلة سليمة؛ الفحص تجريبي وقد لا يلتقط إصابة موجودة.",rIncL:"البيانات غير كافية لترجيح أي نتيجة.",
incWhy:{short:"مدة الصوت أقل من 3 ثوانٍ.",quiet:"مستوى الصوت منخفض جداً.",clip:"الصوت مُشبَّع (تشويه بسبب ارتفاع المستوى).",mid:"معدل النبضات في المنطقة الوسطى بين العتبتين.",tmLow:"أعلى درجة من النموذج أقل من 0.6.",tmNoInf:"النموذج لا يحتوي فئة إصابة."},
kPalm:"النخلة",kSrc:"مصدر الصوت",kWhen:"التاريخ والوقت",kMethod:"طريقة التحليل",kFeat:"الخصائص المقاسة",kDur:"المدة",kPulses:"عدد النبضات المحتسبة",kRate:"معدل النبضات",kLong:"أصوات طويلة مستبعدة",kRms:"مستوى الصوت (RMS)",kPeak:"القمة",kWhy:"سبب عدم الحسم",kTm:"مخرجات النموذج الخام (ليست احتمالاً متحققاً منه)",kPhoto:"صورة",kLegacy:"درجة قديمة (حسابات الإصدار السابق، ليست احتمالاً)",
srcMic:"تسجيل ميكروفون",srcFile:"ملف مرفوع",srcDemo:"عيّنة عرض مولّدة اصطناعياً",notRec:"غير مسجّل",
mSig:"تحليل إشارة تجريبي",mTm:"نموذج Teachable Machine (غير متحقق منه)",
pps:"نبضة/ث",secU:"ث",
limT:"حدود هذه النتيجة",lim:["طريقة التحليل لم تُتحقق منها على نخيل حقيقية مصابة أو سليمة.","الرياح والحشرات الأخرى والأصوات القريبة قد تسبب نتائج خاطئة.","ميكروفون الجوال أقل حساسية من حساسات التلامس المتخصصة."],
nextT:"الخطوات التالية المقترحة",next:["أعد الفحص في وقت أهدأ أو من جهة أخرى من الجذع.","افحص جذع النخلة بصرياً بحثاً عن علامات الإصابة.","وثّق حالة النخلة بالصور.","استشر مختصاً زراعياً مؤهلاً قبل اتخاذ أي قرار علاجي."],
noAlertAuto:"لا تُنشأ أي تنبيهات إقليمية تلقائياً من هذا الفحص. شبكة التنبيهات محاكاة فقط ولا تُرسل إلى مزارع حقيقية.",
scanAgain:"فحص هذه النخلة مرة أخرى",saved:"تم حفظ الفحص في السجل.",

farmT:"المزرعة",virtB:"مزرعة افتراضية للعرض",farmL:"48 نخلة افتراضية للعرض بترتيب ثابت. لون كل نخلة يعكس نتيجة آخر فحص تجريبي لها. اختر نخلة لعرض تفاصيلها.",
fAll:"الكل",fSus:"مؤشرات اشتباه",fNone:"دون مؤشرات",fInc:"غير حاسمة",fU:"لم تُفحص",
sSus:"مؤشرات اشتباه",sNone:"دون مؤشرات مرصودة",sInc:"غير حاسمة",sU:"لم تُفحص",
palm:"نخلة",selPalm:"اختر نخلة من الخريطة.",lastRes:"آخر نتيجة",lastScan:"آخر فحص",nScans:"عدد الفحوصات",prevT:"الفحوصات السابقة",noScansPalm:"لا توجد فحوصات لهذه النخلة بعد.",scanThis:"فحص هذه النخلة",rescanThis:"إعادة فحص هذه النخلة",photosT:"الصور المرفقة",histNote:"السجل يحتفظ بالفحوصات المحفوظة في هذا المتصفح؛ فحوصات الإصدار الأقدم قد لا تكون كلها محفوظة.",

regT:"شبكة إنذار الظفرة",regL:"محاكاة توضيحية لفكرة شبكة مستقبلية تنبّه المزارع المجاورة لإجراء فحص احترازي.",
regWarn:"الخريطة تخطيطية والمواقع توضيحية. كل الحالات والتنبيهات هنا مولّدة بالمحاكاة، ولا تُرسل أي إشعارات حقيقية إلى أي مزرعة.",
sim:"محاكاة حالة اشتباه جديدة",resetSim:"إعادة ضبط المحاكاة فقط",resetQ:"إعادة ضبط محاكاة المنطقة؟",resetL:"سيُحذف {n} من الحالات والتنبيهات المُحاكاة فقط. سجل الفحوصات وحالة النخيل لن يتأثرا.",confirm:"تأكيد",cancel:"إلغاء",close:"إغلاق",
radiusNote:"نصف القطر 2 كم افتراض للعرض فقط، وليس مسافة انتشار علمية متحقق منها.",
legFarm:"مزرعة (موقع توضيحي)",legMe:"مزرعة العرض",legCase:"حالة اشتباه مُحاكاة",legRad:"نطاق تنبيه افتراضي 2 كم",
noAlerts:"لا توجد تنبيهات مُحاكاة. اضغط «محاكاة حالة اشتباه جديدة».",alertTxt:"تنبيه احترازي مُحاكى: حالة اشتباه مُحاكاة في {f} على بعد {d} كم (حسب الخريطة التخطيطية).",alertCount:"{n} تنبيهات",km:"كم",
flowT:"سير العمل المستقبلي المقترح",flow:["الفحص الصوتي يرصد مؤشرات محتملة.","مختص زراعي يتحقق من حالة الاشتباه ميدانياً.","يتلقى المزارعون القريبون إشعاراً احترازياً لإجراء فحص عبر شبكة متصلة مستقبلية."],flowNote:"الخطوتان 2 و3 غير مطبقتين في هذا النموذج الأولي.",

ringT:"الحلقة الذكية",conceptB:"مفهوم مستقبلي — ليس جهازاً منفّذاً",ringL:"تصور لجهاز مستقبلي: حلقة قابلة للتعديل تُركّب حول السطح الخارجي لجذع النخلة دون أي حفر، وتحمل أربعة ميكروفونات. لم يُصنع أي نموذج مادي بعد.",
sideT:"منظر جانبي: الحلقة حول الجذع",sideL:"الحلقة تلتف حول الجذع من الخارج ويمكن ضبط قطرها. ارتفاع التركيب الأمثل لم يُحدد بعد.",
topT:"مقطع عرضي من الأعلى: أربعة ميكروفونات",topL:"الميكروفونات موزعة على الجهات الأربع: شمال، شرق، جنوب، غرب.",
micT:"مستويات الإشارة النسبية",micL:"القيم المعروضة (0–100) مستويات إشارة نسبية مُحاكاة بوحدات اعتباطية، وليست قراءات صوتية مقاسة. الرياح في المحاكاة ترفع الميكروفونات الأربعة معاً، والمصدر الاتجاهي يرفع ميكروفوناً واحداً أكثر.",
windOn:"محاكاة رياح قوية",larvae:"اتجاه مصدر صوت مُحاكى",none:"لا يوجد",N:"شمال",E:"شرق",S:"جنوب",W:"غرب",
locBtn:"محاكاة تحديد اتجاه مصدر الصوت المشتبه",locRes:"في المحاكاة: أعلى فرق نسبي عند ميكروفون جهة {s}. هذا توضيح للفكرة وليس تحديداً فعلياً لموقع يرقات.",locNone:"في المحاكاة: لا يوجد فرق واضح بين الميكروفونات، فلا يمكن تقدير اتجاه.",locWind:"في المحاكاة: الرياح رفعت الميكروفونات الأربعة بشكل متقارب، ولا يوجد فرق اتجاهي واضح.",
purposeT:"الهدف من المفهوم",purposeL:"استكشاف ما إذا كان استخدام عدة ميكروفونات حول الجذع يمكن أن يساعد على تمييز نشاط صوتي اتجاهي داخل الجذع عن الضوضاء البيئية مثل الرياح. لم يتحقق ذلك علمياً بعد، ولا تتضمن المحاكاة أي تعليمات لرش المبيدات.",
futureT:"يتطلب اختباراً مستقبلياً",future:["الارتفاع الأمثل لتركيب الحلقة.","مواصفات الميكروفونات.","الاقتران الصوتي بين الحساس والجذع.","مقاومة الطقس والحرارة والغبار.","تقليل ضوضاء الرياح.","أداء الكشف.","موثوقية تحديد الاتجاه."],

impT:"الأثر البيئي",hypoB:"سيناريو افتراضي",impL:"مقارنة افتراضية بين رش كل النخيل المفحوصة ورش النخيل التي ظهرت فيها مؤشرات فقط، بناءً على قيم يدخلها المستخدم وبيانات الفحص الفعلية في التطبيق.",
impDisc:"هذه تقديرات لسيناريو افتراضي، وليست وفراً مقاساً ولا توصيات لعلاج زراعي.",
assumT:"قيم الرش (يدخلها المستخدم)",aMix:"حجم محلول الرش الكامل لكل نخلة في الرشّة (لتر)",aWater:"حجم الماء ضمن هذا المحلول (لتر)",aRounds:"عدد جولات الرش في السنة",
mixVsPest:"محلول الرش = الماء + المبيد المخفف. هذا ليس حجم المبيد النقي أو المركّز. لا توجد قيم افتراضية؛ أدخل قيم مزرعتك أو قيماً من مختص.",
eNeg:"أدخل رقماً صفراً أو أكبر.",eNum:"أدخل رقماً صحيحاً.",eInt:"أدخل عدداً صحيحاً (بدون كسور).",eWater:"حجم الماء لا يمكن أن يتجاوز حجم المحلول الكامل.",
dataT:"بيانات الفحص المستخدمة",dScanned:"نخيل مفحوصة (فريدة)",dFlag:"بمؤشرات اشتباه",dNone:"دون مؤشرات",dInc:"غير حاسمة",dU:"لم تُفحص (مستبعدة)",dDemo:"منها آخر نتيجتها من عيّنة مولّدة",
incTarget:"إدراج النخيل «غير الحاسمة» ضمن الرش الموجّه (أكثر تحفظاً)",incNote:"النخيل غير المفحوصة لا تُحسب سليمة وتُستبعد من المقارنة. النتيجة التجريبية لا تثبت أن العلاج غير ضروري.",
resT:"نتائج المقارنة الافتراضية",kBase:"الرش الشامل للمفحوصة (محلول)",kTarget:"الرش الموجّه التوضيحي (محلول)",kDiff:"الفرق المحتمل (محلول)",
chartMix:"حجم محلول الرش السنوي (لتر)",chartWater:"حجم الماء ضمن المحلول سنوياً (لتر)",barBase:"الرش الشامل",barTarget:"الرش الموجّه",lyr:"لتر/سنة",
impNeed:"أدخل القيم الثلاث بشكل صحيح لعرض المقارنة.",impZero:"لا توجد نخيل مفحوصة بعد، لذلك خط الأساس صفر ولا تُعرض نسبة.",impPct:"الفرق يعادل {p}% من خط الأساس في هذا السيناريو.",
howCalcT:"طريقة الحساب",noAdd:"لا يُجمع فرق المحلول مع فرق الماء، لأن الماء جزء من المحلول.",
benT:"الفوائد البيئية المحتملة",ben:["تقليل التعرض غير الضروري للمواد الكيميائية.","ترشيد الماء المستخدم في الرش.","دعم فحوصات زراعية أكثر استهدافاً.","احتمال تقليل وصول المواد الكيميائية غير الضرورية إلى التربة والمياه الجوفية.","دعم زراعة النخيل المستدامة في الظفرة."],benNote:"هذه فوائد محتملة وليست تحسينات بيئية مقاسة أو متحققاً منها.",

histT:"سجل الفحوصات",histL:"كل الفحوصات المحفوظة في هذا المتصفح. النتائج تجريبية.",csv:"تصدير CSV",print:"طباعة التقرير",
hTotal:"إجمالي الفحوصات",hUnique:"نخيل فريدة مفحوصة",searchL:"بحث برقم النخلة",filterL:"تصفية حسب النتيجة",
hTime:"التاريخ والوقت",hPalm:"النخلة",hRes:"النتيجة التجريبية",hSrc:"المصدر",hMethod:"طريقة التحليل",details:"التفاصيل",
histNone:"لا توجد فحوصات بعد. ابدأ من صفحة «فحص النخلة».",histNoMatch:"لا توجد فحوصات تطابق البحث.",
scanDet:"تفاصيل الفحص",csvDone:"تم تجهيز ملف CSV.",csvErr:"تعذّر تنزيل الملف في هذا العرض. افتح التطبيق من رابط GitHub Pages."
},
en:{
skip:"Skip to content",name:"Hami Al-Ghars",tag:"Hear the threat. Save the palm. Protect our water and air.",themeDark:"Dark",themeLight:"Light",
nHome:"Dashboard",nScan:"Palm scan",nFarm:"Farm",nRegion:"Regional alerts",nRing:"Smart ring",nImpact:"Impact",nHist:"History",
foot:"Hami Al-Ghars · experimental prototype — TATWEER Hackathon 2026, Environment Track · United Arab Emirates University. Results are not a diagnosis and have not been field-validated.",

homeT:"Farm dashboard",homeL:"An overview of scanning activity. Every number is calculated live from the data saved in this browser.",
startScan:"Start palm scan",demoFarm:"This is a virtual demonstration farm (48 palms), not a real mapped farm. Data is stored in this browser only.",
kTotal:"Total palms",kScanned:"Palms scanned",kU:"Not yet scanned",kSus:"With suspected indicators",kNone:"No indicators detected",
progT:"Farm scanning progress",recentT:"Recent scans",seeAll:"View full history →",modeT:"Current analysis mode",alertsT:"Regional alerts",simB:"Simulation",seeRegion:"Regional alerts page →",
impSumT:"Environmental impact summary (hypothetical scenario)",seeCalc:"How it is calculated →",
pNote:"{p}% of the farm's palms have been scanned. Palms whose latest result is “inconclusive”: {n}. Status is based on each palm's latest scan.",
modeMethod:"Analysis method",modeSig:"Experimental signal analysis (fixed rules, no machine learning)",modeTm:"Teachable Machine model loaded from a user-provided URL (not validated)",
modeModel:"Trained model",modeNoModel:"No trained model loaded",modeModelOn:"Loaded: {l}",modeValid:"Scientific validation",modeValidV:"Not validated on real palms",
impNoVals:"Enter spray values on the Impact page to see the comparison.",impNoScans:"No palms scanned yet.",
impSum:"In the hypothetical scenario: blanket spraying of {s} scanned palms = {b} L of mixture/year, versus {g} L if only palms with indicators were sprayed. Potential difference: {d} L.",

scanT:"Palm scan",scanL:"An experimental acoustic scan that looks for short sound pulses that might indicate larval activity inside the trunk. The result is a preliminary indicator only, not a diagnosis.",
st1:"Select a palm",which:"Palm",palmInfoU:"This palm has not been scanned yet.",palmInfo:"Last scan: {d} — {r}",
st2:"Record audio, upload a file or choose a demo sample",howT:"How to record near the trunk",
how:["Recording lasts exactly 10 seconds and stops automatically.","Hold the phone microphone firmly against the palm trunk at a comfortable height, and keep the phone still.","Record when it is as quiet as possible: wind and nearby sounds affect the result.","Uploaded files are analysed in full; at least 5 seconds is recommended. Supported formats: WAV, MP3, M4A, OGG depending on the browser.","Audio is never uploaded to a server; analysis runs in your browser."],
rec:"Record (10 s)",stopRec:"Stop and analyse",up:"Upload audio file",sec:"s",waveEmpty:"No audio yet. Record with the microphone, upload an audio file or choose a demo sample.",
samples:"Demo samples",synB:"Synthetic generated sounds",samplesL:"Three computer-generated sounds that only illustrate how the tool works. They are not real recordings of palms or larvae.",
sInf:"Larva-like clicks + wind",sWind:"Strong wind only",sBird:"Birds + wind",
st3:"Palm photograph (optional)",photoEmpty:"No photo attached. You can photograph the trunk to document its condition.",photoPick:"Take / choose photo",photoReplace:"Replace photo",photoRemove:"Remove photo",
photoNote:"Photos are supporting evidence only and are not analysed by any image recognition model. A reduced copy is saved with the scan record in this browser only (IndexedDB); it is never uploaded.",
photoBad:"The selected file is not an image. Please choose an image file.",photoAttached:"The photo will be attached to the next scan of this palm.",
advT:"Advanced settings: trained model (Teachable Machine)",advL:"Optional. There is currently no trained, validated model for this project. If the team trains an audio model on Teachable Machine it can be loaded here; the infestation class name must contain “Infested”. No model is loaded automatically.",
mUrlL:"Model URL (Audio)",mLoad:"Load",mUnload:"Unload model and return to signal analysis",mNone:"No model loaded. Scans use the experimental signal analysis.",mLoading:"Loading model…",mOk:"Model loaded. Classes: {l}",mNoInf:"Warning: no class name contains “Infested”, so the model cannot flag suspected indicators.",mErr:"Could not load the model. Check the URL and open the app over https.",mSaved:"A previously saved URL was found (not loaded): press Load to use it.",
st4:"Experimental result",resEmpty:"The result will appear here after you record, upload a file or choose a sample.",
methodT:"How the current analysis works",methodL:"The experimental signal analysis applies a high-pass filter, splits the audio into 2 ms frames, counts short pulses whose energy exceeds 25× the median frame energy, and discounts long continuous sounds such as bird song. The output is a pulse rate (pulses per second). The thresholds (below 1 = no indicators, 2.5 or more = indicators, in between = inconclusive) were set by hand on synthetic samples and have not been calibrated on real palm recordings.",
recording:"Recording… keep the phone against the trunk",analyzing:"Analysing…",playing:"Playing the synthetic sample and analysing…",
errPerm:"Microphone permission was denied. Allow microphone access in your browser settings, or upload an audio file.",errNoMic:"No microphone was found on this device. Upload an audio file instead.",errInsecure:"Recording needs the app to be opened over https.",errMic:"The microphone could not be used: {m}",errFile:"The file could not be read as audio. Try a WAV or MP3 file.",errNotAudio:"The selected file is not an audio file.",errShort:"The file is too short to analyse (under 1 second).",busy:"A scan is already running. Please wait for it to finish.",
rSus:"Suspected acoustic indicators — field inspection recommended",rNone:"No suspected indicators detected in this experimental scan",rInc:"Inconclusive result",
rSusL:"Repeated short sound pulses were detected that might resemble larval activity. This does not confirm an infestation.",rNoneL:"This does not mean the palm is healthy; the scan is experimental and may miss an existing infestation.",rIncL:"There is not enough evidence to favour either result.",
incWhy:{short:"The audio is shorter than 3 seconds.",quiet:"The audio level is too low.",clip:"The audio is clipped (distorted by a high level).",mid:"The pulse rate falls between the two thresholds.",tmLow:"The model's highest output score is below 0.6.",tmNoInf:"The model has no infestation class."},
kPalm:"Palm",kSrc:"Audio source",kWhen:"Date and time",kMethod:"Analysis method",kFeat:"Measured features",kDur:"Duration",kPulses:"Pulses counted",kRate:"Pulse rate",kLong:"Long sounds discounted",kRms:"Audio level (RMS)",kPeak:"Peak",kWhy:"Why inconclusive",kTm:"Raw model outputs (not a validated probability)",kPhoto:"Photo",kLegacy:"Legacy score (earlier version's calculation, not a probability)",
srcMic:"Microphone recording",srcFile:"Uploaded file",srcDemo:"Synthetic demo sample",notRec:"Not recorded",
mSig:"Experimental signal analysis",mTm:"Teachable Machine model (not validated)",
pps:"pulses/s",secU:"s",
limT:"Limitations of this result",lim:["The analysis method has not been validated on real infested or non-infested palms.","Wind, other insects and nearby sounds can cause wrong results.","A phone microphone is less sensitive than specialised contact sensors."],
nextT:"Suggested next steps",next:["Repeat the scan at a quieter time or from another side of the trunk.","Inspect the palm trunk visually for signs of infestation.","Document the palm condition with photographs.","Consult a qualified agricultural specialist before making any treatment decision."],
noAlertAuto:"No regional alert is created automatically from this scan. The alert network is a simulation and nothing is sent to real farms.",
scanAgain:"Scan this palm again",saved:"Scan saved to history.",

farmT:"Farm",virtB:"Virtual demonstration farm",farmL:"48 virtual demonstration palms in a fixed layout. Each palm's colour reflects its latest experimental scan. Select a palm to see its details.",
fAll:"All",fSus:"Suspected indicators",fNone:"No indicators",fInc:"Inconclusive",fU:"Not scanned",
sSus:"Suspected indicators",sNone:"No indicators detected",sInc:"Inconclusive",sU:"Not scanned",
palm:"Palm",selPalm:"Select a palm on the map.",lastRes:"Latest result",lastScan:"Last scan",nScans:"Number of scans",prevT:"Previous scans",noScansPalm:"No scans for this palm yet.",scanThis:"Scan this palm",rescanThis:"Rescan this palm",photosT:"Attached photos",histNote:"History shows scans saved in this browser; scans from an older version may not all have been kept.",

regT:"Al Dhafra alert network",regL:"An illustrative simulation of a future network that would ask nearby farms to carry out precautionary inspections.",
regWarn:"The map is schematic and positions are illustrative. All cases and alerts here are generated by the simulation; no real notifications are sent to any farm.",
sim:"Simulate a new suspected case",resetSim:"Reset simulation only",resetQ:"Reset the regional simulation?",resetL:"This removes {n} simulated cases and alerts only. Scan history and palm statuses are not affected.",confirm:"Confirm",cancel:"Cancel",close:"Close",
radiusNote:"The 2 km radius is a demonstration assumption, not a scientifically validated pest-spread distance.",
legFarm:"Farm (illustrative position)",legMe:"Demonstration farm",legCase:"Simulated suspected case",legRad:"Assumed 2 km alert radius",
noAlerts:"No simulated alerts. Press “Simulate a new suspected case”.",alertTxt:"Simulated precautionary alert: simulated suspected case at {f}, {d} km away (on the schematic map).",alertCount:"{n} alerts",km:"km",
flowT:"Proposed future workflow",flow:["Acoustic screening identifies potential indicators.","An agricultural specialist verifies the suspected case in the field.","Nearby growers receive a precautionary inspection notification through a future connected network."],flowNote:"Steps 2 and 3 are not implemented in this prototype.",

ringT:"Smart ring",conceptB:"Future concept — not a built device",ringL:"A proposed future device: an adjustable ring fitted around the outside of the palm trunk, with no drilling, carrying four microphones. No physical prototype has been built.",
sideT:"Side view: ring around the trunk",sideL:"The ring wraps around the outside of the trunk and its diameter can be adjusted. The best mounting height has not been determined.",
topT:"Top-down cross-section: four microphones",topL:"The microphones sit at the four directions: North, East, South, West.",
micT:"Relative signal levels",micL:"The values shown (0–100) are simulated relative signal levels in arbitrary units, not measured acoustic readings. In the simulation, wind raises all four microphones together, while a directional source raises one microphone more.",
windOn:"Simulate strong wind",larvae:"Direction of a simulated sound source",none:"None",N:"North",E:"East",S:"South",W:"West",
locBtn:"Simulate suspected sound-source localisation",locRes:"In the simulation: the largest relative difference is at the {s} microphone. This illustrates the idea; it is not an actual localisation of larvae.",locNone:"In the simulation: no clear difference between microphones, so no direction can be estimated.",locWind:"In the simulation: wind raised all four microphones similarly, so there is no clear directional difference.",
purposeT:"Purpose of the concept",purposeL:"To explore whether several microphones around the trunk could help distinguish directional acoustic activity inside the trunk from environmental noise such as wind. This has not been achieved scientifically, and the simulation contains no pesticide application instructions.",
futureT:"Requires future testing",future:["Optimal ring placement height.","Microphone specifications.","Acoustic coupling between sensor and trunk.","Weather, heat and dust resistance.","Wind-noise reduction.","Detection performance.","Directional localisation reliability."],

impT:"Environmental impact",hypoB:"Hypothetical scenario",impL:"A hypothetical comparison between spraying all scanned palms and spraying only palms flagged by the experimental screening, using values you enter and the actual scan data in the app.",
impDisc:"These are hypothetical scenario estimates, not measured savings or agricultural treatment recommendations.",
assumT:"Spray values (entered by the user)",aMix:"Total spray mixture volume per palm per application (litres)",aWater:"Water volume within that mixture (litres)",aRounds:"Spray rounds per year",
mixVsPest:"Spray mixture = water + diluted pesticide. This is not the volume of pure or concentrated pesticide. There are no default values; enter your farm's values or values from a specialist.",
eNeg:"Enter zero or a positive number.",eNum:"Enter a valid number.",eInt:"Enter a whole number.",eWater:"Water volume cannot exceed the total mixture volume.",
dataT:"Scan data used",dScanned:"Unique palms scanned",dFlag:"With suspected indicators",dNone:"No indicators detected",dInc:"Inconclusive",dU:"Not scanned (excluded)",dDemo:"of which latest result came from a synthetic sample",
incTarget:"Include “inconclusive” palms in targeted spraying (more cautious)",incNote:"Unscanned palms are not counted as healthy and are excluded. An experimental result does not prove that treatment is unnecessary.",
resT:"Hypothetical comparison results",kBase:"Blanket spraying of scanned palms (mixture)",kTarget:"Illustrative targeted spraying (mixture)",kDiff:"Potential difference (mixture)",
chartMix:"Annual spray mixture volume (L)",chartWater:"Annual water volume within the mixture (L)",barBase:"Blanket",barTarget:"Targeted",lyr:"L/year",
impNeed:"Enter all three values correctly to see the comparison.",impZero:"No palms have been scanned yet, so the baseline is zero and no percentage is shown.",impPct:"The difference equals {p}% of the baseline in this scenario.",
howCalcT:"How it is calculated",noAdd:"The mixture difference and the water difference are not added together, because the water is part of the mixture.",
benT:"Potential environmental benefits",ben:["Reducing unnecessary chemical exposure.","Conserving water used in spraying.","Supporting more targeted agricultural inspections.","Potentially reducing unnecessary chemical exposure to soil and groundwater.","Supporting sustainable date palm cultivation in Al Dhafra."],benNote:"These are potential benefits, not measured or verified environmental improvements.",

histT:"Scan history",histL:"All scans saved in this browser. Results are experimental.",csv:"Export CSV",print:"Print report",
hTotal:"Total scans",hUnique:"Unique palms scanned",searchL:"Search by palm ID",filterL:"Filter by result",
hTime:"Date and time",hPalm:"Palm",hRes:"Experimental result",hSrc:"Source",hMethod:"Analysis method",details:"Details",
histNone:"No scans yet. Start from the Palm scan page.",histNoMatch:"No scans match your search.",
scanDet:"Scan details",csvDone:"CSV file prepared.",csvErr:"The file could not be downloaded in this view. Open the app from its GitHub Pages link."
}};

/* ---- v3: plain-language results, guided impact, assistant ---- */
Object.assign(window.HG_T.ar, {
scanL:"سجّل صوت الجذع لمدة 10 ثوانٍ. التحليل الحالي نموذج أولي يبحث عن أنماط صوتية، ولم تُتحقق دقته بعد.",
farmL:"48 نخلة افتراضية للعرض. اللون يعكس آخر فحص حقيقي (ميكروفون أو ملف). فحوصات العيّنات المولّدة لا تُحسب.",
rSus:"نمط صوتي مُلاحَظ — يلزم فحص إضافي",rNone:"لم يُرصد النمط المستهدف — هذا لا يؤكد سلامة النخلة",rInc:"التسجيل غير واضح — حاول مرة أخرى",
rSusL:"رُصدت نبضات صوتية متكررة. افحص الجذع أو استشر مختصاً؛ هذا ليس تأكيداً للإصابة.",rNoneL:"الفحص تجريبي وقد لا يلتقط إصابة موجودة.",rIncL:"سجّل مرة أخرى في مكان أهدأ ومع تثبيت الجوال على الجذع.",
sSus:"نمط مُلاحَظ",sNone:"لم يُرصد النمط",sInc:"غير واضح",sU:"لم تُفحص",fSus:"نمط مُلاحَظ",fNone:"لم يُرصد النمط",fInc:"غير واضح",
kSus:"نخيل بنمط مُلاحَظ",kNone:"لم يُرصد النمط",
protoT:"تحليل صوتي أولي",hReal:"فحوصات حقيقية فقط",hUnique:"نخيل فريدة (فحوصات حقيقية)",protoL:"يبحث عن أنماط صوتية. لم تُتحقق دقة الكشف بعد.",howAn:"كيف يعمل التحليل",
limShort:"نتيجة تجريبية: لا تُستخدم وحدها لقرارات العلاج. الرياح والأصوات القريبة قد تؤثر عليها.",
nextShort:"الخطوة التالية: كرّر الفحص إن لزم، افحص الجذع بصرياً، وثّق بالصور، واستشر مختصاً زراعياً قبل أي قرار علاجي.",
demoNotCounted:"هذه عيّنة مولّدة للعرض: لا تُحسب في إحصاءات المزرعة ولا في الأثر البيئي.",demoTag:"عرض",demoOnly:"فحوصات عرض فقط (غير محسوبة)",
legacyTag:"من إصدار سابق",
advL:"للفريق فقط. لا يوجد حالياً نموذج ذكاء اصطناعي مدرّب أو متحقق منه، ولا يحتاج المزارع لتحميل أي نموذج. يمكن للفريق تجربة نموذج Teachable Machine صوتي هنا (اسم فئة الإصابة يحتوي Infested). لا يُحمَّل أي نموذج تلقائياً.",
methodL:"يطبّق مرشحاً للترددات العالية، ويقسم الصوت إلى إطارات 2 ملّي ثانية، ويعدّ النبضات القصيرة التي تتجاوز 25 ضعف الوسيط، ويستبعد الأصوات الطويلة مثل تغريد الطيور. الناتج «معدل النبضات/ث»: 2.5 فأكثر = نمط مُلاحَظ، أقل من 1 = لم يُرصد، وما بينهما أو تسجيل قصير/خافت/مشوّه = غير واضح. هذه قواعد ثابتة وليست ذكاءً اصطناعياً مدرّباً، والعتبات اختيرت يدوياً على أصوات مولّدة. معدل النبضات ليس احتمال إصابة.",
kRate:"معدل النبضات (ليس احتمالاً)",
impT:"الأثر البيئي",impL:"نشاط الفحص في التطبيق، وسيناريوهات افتراضية لاستخدام محلول الرش والماء.",
actT:"نشاط مسجّل في التطبيق",actL:"من فحوصاتك الحقيقية فقط (ميكروفون أو ملف). فحوصات العرض مستبعدة.",aUnique:"نخيل فريدة مفحوصة",aFlag:"بحاجة لفحص إضافي",aU:"لم تُفحص بعد",aScans:"فحوصات حقيقية",aDemo:"فحوصات عرض مستبعدة",actChart:"الفحوصات الحقيقية آخر 14 يوماً",actNone:"لا توجد فحوصات حقيقية بعد.",
scT:"سيناريو استخدام الموارد",scSub:"افتراضي",scIntro:"لنقدّر الاستخدام المحتمل للموارد في مزرعتك.",scOwn:"استخدم أرقام مزرعتي",scHelp:"ساعدني في إدخال الأرقام",scEx:"استكشف مثالاً",
scSaved:"أرقام مزرعتك المحفوظة",scEdit:"تعديل الأرقام",scGuide:"إدخال موجّه",scClear:"مسح الأرقام",scClearQ:"مسح أرقام المزرعة المحفوظة؟",scClearL:"ستُحذف قيم السيناريو فقط. سجل الفحوصات لن يتأثر.",
exBanner:"مثال توضيحي: قيم افتراضية للشرح فقط، وليست قياسات مزرعة حقيقية ولا توصيات زراعية.",exLeave:"الخروج من المثال",
q_base:"كم نخلة تُرش عادةً في كل جولة رش؟",h_base:"عدد النخيل التي تُعالج حالياً في كل جولة (خط الأساس).",
q_mix:"كم لتراً من محلول الرش يُستخدم؟",h_mix:"المحلول = الماء + المبيد المخفف (وليس المبيد المركّز). أدخل الكمية لكل نخلة، أو الإجمالي لعدد معروف من النخيل وسنحسب نصيب النخلة.",
q_water:"كم لتراً من هذا المحلول ماء؟",h_water:"جزء الماء داخل المحلول. لا يمكن أن يتجاوز كمية المحلول.",
q_rounds:"كم جولة رش في السنة؟",h_rounds:"عدد صحيح، مثل 4.",
q_scen:"في سيناريو افتراضي: كم نخلة ستُعالج؟",h_scen:"اكتب رقماً افتراضياً أو من خطة أقرّها مختص. لا يحدد التطبيق قرارات العلاج من نتائج الفحص.",
perPalm:"لكل نخلة",totalFor:"إجمالي لعدد من النخيل",litres:"لتر",palmsU:"نخلة",roundsU:"جولة/سنة",forPalms:"لـ",palmsN:"عدد النخيل",
idk:"لا أعرف",next:"التالي",back:"السابق",done:"تم",save:"حفظ",unknown:"غير معروف",perPalmCalc:"= {v} لتر لكل نخلة",
missingT:"لا يمكن حساب السيناريو بعد. القيم الناقصة:",fill:"أكمل الأرقام",
res_base:"خط الأساس",res_scen:"السيناريو",res_diff:"الفرق",mixLbl:"محلول الرش",waterLbl:"الماء ضمن المحلول",perYear:"لتر/سنة",
resSum:"إذا عولجت {s} نخلة بدلاً من {b} في كل جولة، يقل محلول الرش من {bm} إلى {sm} لتر/سنة (فرق {dm} لتر). {wt}",wKnown:"فرق الماء ضمن المحلول: {dw} لتر/سنة.",wUnknown:"كمية الماء غير معروفة بعد.",
resZeroBase:"خط الأساس صفر، فلا توجد مقارنة مفيدة.",
calcT:"الافتراضات وطريقة الحساب",calcNote:"لا يُجمع فرق الماء مع فرق المحلول لأن الماء جزء منه. المحلول ليس حجم المبيد النقي، ولا يستنتج التطبيق التركيز أو الجرعة. نتيجة الفحص السلبية لا تُحسب رشّةً متجنَّبة.",
e_int:"أدخل عدداً صحيحاً.",e_neg:"أدخل صفراً أو أكبر.",e_num:"أدخل رقماً صحيحاً.",e_water:"الماء لا يمكن أن يتجاوز المحلول.",e_scen:"لا يمكن أن يتجاوز عدد نخيل خط الأساس.",e_n:"أدخل عدد النخيل (1 أو أكثر).",
recT:"الاستخدام الفعلي المسجّل",recL:"اختياري: سجّل كميات فعلية من سجلات مزرعتك. لا تُخلط مع السيناريو.",recDate:"التاريخ",recMix:"محلول مستخدم (لتر)",recWater:"منه ماء (لتر، اختياري)",recPalms:"نخيل عولجت (اختياري)",recAdd:"إضافة سجل",recNone:"لا توجد سجلات فعلية.",recTotal:"إجمالي المسجّل في {y}: محلول {m} لتر، ماء {w} لتر.",recDel:"حذف",recDelQ:"حذف هذا السجل؟",
// assistant
askBtn:"اسأل حامي",askT:"اسأل حامي",askClose:"إغلاق المساعد",askPh:"اكتب سؤالك…",askSend:"إرسال",
askLive:"مساعد ذكاء اصطناعي متصل. قد يخطئ؛ لا يحلل الصوت أو الصور.",askOff:"المساعد الذكي غير متصل حالياً. تظهر لك مساعدة جاهزة (إجابات محددة مسبقاً، وليست ذكاءً اصطناعياً).",
offTag:"مساعدة جاهزة",aiTag:"مساعد ذكي",
askShare:"مشاركة ملخص التطبيق مع المساعد (أعداد الفحوصات وحالات النخيل وأرقام السيناريو)",askShareQ:"مشاركة ملخص بياناتك؟",askShareL:"سيُرسل ملخص نصي (أعداد الفحوصات، أرقام النخيل وحالاتها، قيم السيناريو) إلى خدمة المساعد مع أسئلتك. لا تُرسل أي صور أو تسجيلات صوتية.",
askPriv:"ما تكتبه يُرسل إلى خدمة المساعد عند اتصالها. الصور والتسجيلات لا تُرسل أبداً.",
askThinking:"يكتب…",askErr:"تعذّر الوصول للمساعد. حاول لاحقاً.",askRate:"طلبات كثيرة. انتظر قليلاً ثم حاول.",askLong:"السؤال طويل جداً (الحد 500 حرف).",askWait:"انتظر ثوانٍ قبل السؤال التالي.",askLimit:"وصلت لحد الأسئلة في هذه الجلسة.",
starters:["كيف أفحص نخلة؟","ماذا تعني هذه النتيجة؟","ساعدني في إعداد تقدير الأثر.","لا أعرف كمية الماء في مزرعتي.","ما النخيل التي فحصتها؟"],
off_scan:"لفحص نخلة: افتح «فحص النخلة» ← اختر رقم النخلة ← اضغط «تسجيل (10 ثوانٍ)» مع تثبيت الجوال ملاصقاً للجذع، أو ارفع ملفاً صوتياً. يمكنك إرفاق صورة للتوثيق. النتيجة تظهر بجانب الخطوات.",
off_result:"النتائج الثلاث:\n• نمط صوتي مُلاحَظ — يلزم فحص إضافي: نبضات متكررة قد تستحق الفحص، وليست تأكيداً.\n• لم يُرصد النمط المستهدف: لا يؤكد سلامة النخلة.\n• التسجيل غير واضح: أعد المحاولة.\nالتحليل قواعد ثابتة لم تُتحقق دقتها، فاستشر مختصاً قبل أي قرار.",
off_last:"آخر فحص حقيقي: نخلة #{p} بتاريخ {d} — {r}.",
off_impact:"في «الأثر البيئي» اختر «ساعدني في إدخال الأرقام» وسنسألك 5 أسئلة: عدد النخيل التي تُرش، كمية المحلول، كمية الماء فيه، عدد الجولات، وعدد افتراضي للنخيل في السيناريو. يمكنك اختيار «لا أعرف» لأي سؤال.",
off_missing:"القيم الناقصة حالياً: {m}.",off_ready:"السيناريو مكتمل: {s}",
off_water:"لا مشكلة. اختر «لا أعرف» لسؤال الماء؛ سيعرض التطبيق حسابات المحلول فقط ويبيّن أن الماء ناقص. يمكنك أيضاً إدخال الإجمالي لعدد من النخيل (مثلاً كمية الخزان لـ20 نخلة) وسنحسب نصيب النخلة. أو اسأل مسؤول الرش عن سعة الخزان وعدد النخيل التي يغطيها.",
off_palms:"النخيل المفحوصة فعلياً ({n}): {l}.",off_palmsNone:"لم تفحص أي نخلة بتسجيل حقيقي بعد.",
off_default:"يمكنني المساعدة في: طريقة الفحص، معنى النتائج، إعداد تقدير الأثر، وعرض النخيل المفحوصة. اختر سؤالاً من الأسئلة المقترحة."
});
Object.assign(window.HG_T.en, {
scanL:"Record the trunk for 10 seconds. The current analysis is a prototype that looks for sound patterns; its accuracy has not been validated.",
farmL:"48 virtual demonstration palms. Colour shows each palm's latest real scan (microphone or file). Generated demo samples are not counted.",
rSus:"Sound pattern flagged — further inspection needed",rNone:"No target pattern detected — this does not confirm palm health",rInc:"Recording unclear — try again",
rSusL:"Repeated short sound pulses were detected. Inspect the trunk or consult a specialist; this is not a confirmed infestation.",rNoneL:"The scan is experimental and may miss an existing infestation.",rIncL:"Record again somewhere quieter, holding the phone firmly against the trunk.",
sSus:"Pattern flagged",sNone:"No pattern detected",sInc:"Unclear",sU:"Not scanned",fSus:"Pattern flagged",fNone:"No pattern",fInc:"Unclear",
kSus:"Palms flagged",kNone:"No pattern detected",
protoT:"Prototype sound analysis",hReal:"Real scans only",hUnique:"Unique palms (real scans)",protoL:"Looks for sound patterns. Detection accuracy has not yet been validated.",howAn:"How analysis works",
limShort:"Experimental result: do not use it alone for treatment decisions. Wind and nearby sounds can affect it.",
nextShort:"Next: repeat the scan if needed, inspect the trunk, document it with photos, and consult an agricultural specialist before any treatment decision.",
demoNotCounted:"This is a generated demo sample: it is not counted in farm statistics or impact.",demoTag:"Demo",demoOnly:"Demo scans only (not counted)",
legacyTag:"Earlier version",
advL:"For the team only. There is currently no trained or validated AI model, and farmers do not need to load one. The team can test a Teachable Machine audio model here (the infestation class name must contain “Infested”). No model is loaded automatically.",
methodL:"Applies a high-pass filter, splits the audio into 2 ms frames, counts short pulses louder than 25× the median frame, and discounts long sounds such as bird song. The output is a pulse rate (pulses per second): 2.5 or more = pattern flagged, under 1 = no pattern detected, in between or a short/quiet/distorted recording = unclear. These are fixed rules, not trained AI, and the thresholds were set by hand on generated sounds. The pulse rate is not an infestation probability.",
kRate:"Pulse rate (not a probability)",
impT:"Environmental impact",impL:"Scanning activity tracked by the app, and hypothetical spray-mixture and water scenarios.",
actT:"Activity tracked by the app",actL:"From your real scans only (microphone or file). Demo scans are excluded.",aUnique:"Unique palms scanned",aFlag:"Flagged for further inspection",aU:"Not yet scanned",aScans:"Real scans",aDemo:"Demo scans excluded",actChart:"Real scans in the last 14 days",actNone:"No real scans yet.",
scT:"Resource-use scenario",scSub:"Hypothetical",scIntro:"Let's estimate your farm's potential resource use.",scOwn:"Use my farm's figures",scHelp:"Help me enter the figures",scEx:"Explore an example",
scSaved:"Your saved farm figures",scEdit:"Edit figures",scGuide:"Guided entry",scClear:"Clear figures",scClearQ:"Clear saved farm figures?",scClearL:"Only the scenario values are removed. Scan history is not affected.",
exBanner:"Illustrative example: made-up values for explanation only — not real farm measurements or agricultural recommendations.",exLeave:"Leave example",
q_base:"How many palms are usually sprayed each round?",h_base:"The number of palms treated in each spray round today (the baseline).",
q_mix:"How many litres of spray mixture are used?",h_mix:"Mixture = water + diluted pesticide (not concentrated pesticide). Enter it per palm, or as a total for a known number of palms and we'll work out the amount per palm.",
q_water:"How many litres of that mixture are water?",h_water:"The water part of the mixture. It cannot be more than the mixture.",
q_rounds:"How many spray rounds per year?",h_rounds:"A whole number, for example 4.",
q_scen:"In a hypothetical scenario, how many palms would be treated?",h_scen:"Enter a hypothetical number, or one from a specialist-approved plan. The app does not make treatment decisions from scan results.",
perPalm:"Per palm",totalFor:"Total for a number of palms",litres:"L",palmsU:"palms",roundsU:"rounds/year",forPalms:"for",palmsN:"Number of palms",
idk:"I don't know",next:"Next",back:"Back",done:"Done",save:"Save",unknown:"Unknown",perPalmCalc:"= {v} L per palm",
missingT:"The scenario can't be calculated yet. Missing values:",fill:"Complete the figures",
res_base:"Baseline",res_scen:"Scenario",res_diff:"Difference",mixLbl:"Spray mixture",waterLbl:"Water within the mixture",perYear:"L/year",
resSum:"If {s} palms were treated instead of {b} each round, spray mixture would go from {bm} to {sm} L/year (difference {dm} L). {wt}",wKnown:"Water within the mixture: difference {dw} L/year.",wUnknown:"Water amount not known yet.",
resZeroBase:"The baseline is zero, so there is no useful comparison.",
calcT:"Assumptions and calculation",calcNote:"The water difference is not added to the mixture difference, because water is part of the mixture. Mixture is not pure pesticide volume, and the app does not infer concentration or dosage. A negative scan is never counted as a spray avoided.",
e_int:"Enter a whole number.",e_neg:"Enter zero or more.",e_num:"Enter a valid number.",e_water:"Water cannot be more than the mixture.",e_scen:"Cannot be more than the baseline palms.",e_n:"Enter the number of palms (1 or more).",
recT:"Actual recorded resource use",recL:"Optional: add real amounts from your farm records. Kept separate from the scenario.",recDate:"Date",recMix:"Mixture used (L)",recWater:"of which water (L, optional)",recPalms:"Palms treated (optional)",recAdd:"Add record",recNone:"No actual records.",recTotal:"Recorded in {y}: mixture {m} L, water {w} L.",recDel:"Delete",recDelQ:"Delete this record?",
askBtn:"Ask Hami",askT:"Ask Hami",askClose:"Close assistant",askPh:"Type your question…",askSend:"Send",
askLive:"Connected AI assistant. It can make mistakes; it does not analyse audio or images.",askOff:"The AI assistant is not connected right now. You are seeing offline help (predefined answers, not AI).",
offTag:"Offline help",aiTag:"AI assistant",
askShare:"Share an app summary with the assistant (scan counts, palm statuses, scenario figures)",askShareQ:"Share a summary of your data?",askShareL:"A text summary (scan counts, palm numbers and statuses, scenario values) will be sent to the assistant service with your questions. No photos or audio recordings are ever sent.",
askPriv:"What you type is sent to the assistant service when it is connected. Photos and recordings are never sent.",
askThinking:"Typing…",askErr:"The assistant could not be reached. Please try later.",askRate:"Too many requests. Please wait and try again.",askLong:"Question too long (limit 500 characters).",askWait:"Please wait a few seconds before the next question.",askLimit:"You have reached the question limit for this session.",
starters:["How do I scan a palm?","What does this result mean?","Help me set up my impact estimate.","I don't know my farm's water usage.","Which palms have I already scanned?"],
off_scan:"To scan a palm: open Palm scan → choose the palm number → press “Record (10 s)” while holding the phone firmly against the trunk, or upload an audio file. You can attach a photo for documentation. The result appears next to the steps.",
off_result:"The three results:\n• Sound pattern flagged — further inspection needed: repeated pulses that may be worth inspecting; not a confirmation.\n• No target pattern detected: this does not confirm palm health.\n• Recording unclear: try again.\nThe analysis uses fixed rules whose accuracy has not been validated, so consult a specialist before any decision.",
off_last:"Latest real scan: palm #{p} on {d} — {r}.",
off_impact:"On Impact, choose “Help me enter the figures” and you'll get 5 questions: palms sprayed each round, mixture amount, water within it, rounds per year, and a hypothetical number of palms for the scenario. You can choose “I don't know” for any question.",
off_missing:"Currently missing: {m}.",off_ready:"Your scenario is complete: {s}",
off_water:"No problem. Choose “I don't know” for the water question; the app will show the mixture figures only and mark water as missing. You can also enter a total for a number of palms (for example one tank for 20 palms) and we'll work out the amount per palm, or ask whoever sprays about the tank size and how many palms it covers.",
off_palms:"Palms scanned with real recordings ({n}): {l}.",off_palmsNone:"You have not scanned any palm with a real recording yet.",
off_default:"I can help with: how to scan, what results mean, setting up the impact estimate, and listing scanned palms. Pick one of the suggested questions."
});

Object.assign(window.HG_T.ar, {
mMl:"نموذج مدرّب (انحدار لوجستي)",mlT:"نموذج صوتي مدرّب",mlBadge:"نموذج مدرّب",simAI:"لا يوجد نموذج AI — وضع المحاكاة",
mlAbsent:"غير متوفر: لم يُدرَّب أي نموذج على بيانات حقيقية بعد",mlLoaded:"محمّل من model/hami_model.json",
mlEval:"قُيّم على {g} نخلة/مجموعة لم يتدرب عليها ({d}): الدقة المتوازنة {ba}، AUC {auc}، {n} تسجيلاً. ليس تشخيصاً.",
kProb:"احتمال النموذج",kProbW:"(متوسط {n} نافذة مدتها ثانية)",kModelEval:"تقييم النموذج",
incWhy:Object.assign({},window.HG_T.ar.incWhy,{mlMid:"احتمال النموذج بين 30% و70%."})
});
Object.assign(window.HG_T.en, {
mMl:"Trained model (logistic regression)",mlT:"Trained acoustic model",mlBadge:"Trained model",simAI:"No AI model — simulation mode",
mlAbsent:"Not available: no model has been trained on real data yet",mlLoaded:"Loaded from model/hami_model.json",
mlEval:"Evaluated on {g} held-out palms/groups ({d}): balanced accuracy {ba}, AUC {auc}, {n} recordings. Not a diagnosis.",
kProb:"Model probability",kProbW:"(mean of {n} one-second windows)",kModelEval:"Model evaluation",
incWhy:Object.assign({},window.HG_T.en.incWhy,{mlMid:"The model probability is between 30% and 70%."})
});

Object.assign(window.HG_T.ar, {"askBtn": "عَوْن", "askT": "عَوْن — مساعدك الزراعي", "askOff": "مساعد زراعي محلي: إرشادات وملخصات من بيانات التطبيق، دون اتصال بالذكاء الاصطناعي.", "offTag": "عَوْن • مساعدة محلية", "awnFarm": "ملخص المزرعة الافتراضية: {n} نخلة مفحوصة، {s} تحتاج متابعة، {o} لم يُرصد فيها النمط المستهدف، {i} غير واضحة، {u} لم تُفحص. عينات المحاكاة مستبعدة.", "awnRing": "الحلقة الذكية تصور مستقبلي لأربع وحدات استشعار حول الجذع. المحاكاة توضح مقارنة الإشارات من الاتجاهات الأربعة، ولا تتصل بجهاز فعلي.", "awnPest": "قد تشمل علامات الإصابة ثقوباً وإفرازات وأليافاً ممضوغة وضعف التاج. وثّق الملاحظات واستعن بمختص للتأكد قبل أي علاج.", "off_default": "أستطيع مساعدتك في الفحص، النتائج، الأثر البيئي، ملخص المزرعة، علامات الإصابة والحلقة الذكية."});

Object.assign(window.HG_T.en, {"askBtn": "AWN", "askT": "AWN — Your Agricultural Assistant", "askOff": "Local agricultural assistant: guided answers and app-data summaries, without a connected AI service.", "offTag": "AWN • Local help", "awnFarm": "Virtual farm summary: {n} palms scanned, {s} flagged for follow-up, {o} with no target pattern detected, {i} unclear, {u} not scanned. Demo samples excluded.", "awnRing": "The smart ring is a future concept with four sensing units around the trunk. The simulation compares signals from four directions and is not connected to hardware.", "awnPest": "Possible signs include holes, oozing, chewed fibres and crown decline. Document observations and consult a specialist for confirmation before treatment.", "off_default": "I can help with scanning, results, environmental impact, farm summaries, infestation signs and the smart ring."});

window.HG_T.ar.starters.push("ملخص المزرعة","علامات الإصابة","الحلقة الذكية");
window.HG_T.en.starters.push("Farm summary","Signs of infestation","Smart ring");
/* ---- v5: experimental TreeVibes model ---- */
Object.assign(window.HG_T.ar, {
mlLoadedT:"تم تحميل النموذج المدرّب · تجريبي",mlLoading:"جاري تحميل النموذج المدرّب…",
mlFailed:"تعذّر تحميل النموذج المدرّب. يستخدم الفحص التحليل الصوتي الأولي بدلاً منه.",
mlEvalShort:"الدقة المتوازنة {ba} على {n} تسجيلاً للتقييم التطويري (عتبة 0.5). مقياس تقييم وليس ثقة في نتيجة شجرة بعينها.",
mMl:"نموذج مدرّب (انحدار لوجستي) · تجريبي",expB:"تجريبي",
mlHow:"النموذج يقسم التسجيل إلى نوافذ مدتها ثانية، ويحوّل الصوت إلى 16 كيلوهرتز، ويستخرج 15 خاصية صوتية لكل نافذة، ثم يحسب درجة بالانحدار اللوجستي، والنتيجة متوسط درجات النوافذ. ملفات WAV غير المضغوطة تُقرأ بمُفكك أصلي بنفس معدل العيّنة الأصلي. الدرجة غير معايرة وليست احتمال إصابة.",
kProb:"درجة النموذج (0–1)",kProbW:"(متوسط {n} نافذة مدتها ثانية)",kScoreNote:"ملاحظة",scoreNote:"درجة غير معايرة، وليست احتمال أن النخلة مصابة.",
trT:"تدريب النموذج",trDone:"اكتمل التدريب باستخدام تسجيلات صوتية حقيقية ومصنّفة من TreeVibes.",
trRec:"تسجيل تدريب",trWin:"نافذة تدريب مدتها ثانية",trDev:"تسجيل منفصل للتقييم التطويري",trBA:"الدقة المتوازنة على بيانات التقييم التطويري (عتبة 0.5)",
trBANote:"الدقة المتوازنة مقياس لتقييم أداء النموذج على مجموعة تسجيلات (متوسط الدقة في الفئتين)، وليست ثقة بأن شجرة معيّنة مصابة.",
trThT:"عتبات نتائج الموقع",trTh1:"الدرجة ≥ {v}: مؤشرات اشتباه",trTh2:"الدرجة ≤ {v}: لا توجد مؤشرات",trTh3:"غير ذلك: غير حاسمة",
trExtT:"اختبار منفصل بتسجيلات إيجابية فقط",trExtN:"تسجيل",trExtF:"مؤشرات اشتباه",trExtI:"غير حاسمة",trExtNo:"لا مؤشرات",
trExtNote:"هذه المجموعة لا تحتوي أي تسجيلات سلبية، لذلك لا يمكنها قياس الإنذارات الكاذبة.",
trLimT:"حدود النموذج",
trLim:["النموذج تجريبي وغير متحقق منه للاستخدام الميداني.","تصنيفات الصوت في البيانات لا تثبت سلامة الشجرة، ولا تحدد سوسة النخيل الحمراء تحديداً؛ بيانات TreeVibes تشمل أشجاراً غير النخيل.","كل التسجيلات الأصلية بتردد 8 كيلوهرتز؛ أداء ميكروفون الجوال وأجهزة الاستشعار الأخرى لم يُختبر.","بيانات التقييم التطويري سبق فحصها في نموذج أساس سابق، فهي مقياس تطويري وليست اختباراً نهائياً غير مستخدم."]
});
Object.assign(window.HG_T.en, {
mlLoadedT:"Trained model loaded · experimental",mlLoading:"Loading the trained model…",
mlFailed:"The trained model could not be loaded. Scans use the prototype sound analysis instead.",
mlEvalShort:"{ba} balanced accuracy on {n} development evaluation recordings (0.5 cutoff). An evaluation metric, not confidence about a particular tree.",
mMl:"Trained model (logistic regression) · experimental",expB:"Experimental",
mlHow:"The model splits a recording into one-second windows, converts the audio to 16 kHz, extracts 15 acoustic features per window, scores each window with logistic regression, and averages the window scores. Uncompressed WAV files are read by a native decoder at their original sample rate. The score is uncalibrated and is not a probability of infestation.",
kProb:"Model score (0–1)",kProbW:"(mean of {n} one-second windows)",kScoreNote:"Note",scoreNote:"Uncalibrated score; not the probability that the palm is infested.",
trT:"Model training",trDone:"Training completed using real labeled TreeVibes audio.",
trRec:"training recordings",trWin:"one-second training windows",trDev:"separate development evaluation recordings",trBA:"balanced accuracy on the development holdout (0.5 cutoff)",
trBANote:"Balanced accuracy is an evaluation metric for the model over a set of recordings (the average of the accuracy on each class). It is not confidence that a particular tree is infested.",
trThT:"Website result thresholds",trTh1:"Score ≥ {v}: suspected indicators",trTh2:"Score ≤ {v}: no indicators",trTh3:"Otherwise: inconclusive",
trExtT:"Separate positive-only test",trExtN:"recordings",trExtF:"flagged",trExtI:"inconclusive",trExtNo:"no indicators",
trExtNote:"This set contains no negative recordings, so it cannot measure false alarms.",
trLimT:"Model limitations",
trLim:["The model is experimental and not validated for field use.","The audio labels do not establish tree health or identify Red Palm Weevil specifically; TreeVibes includes trees other than palms.","All source recordings are 8 kHz; performance on phone microphones and other sensors is untested.","The development holdout was examined for an earlier baseline, so it is a development benchmark, not an untouched final test."]
});

Object.assign(window.HG_T.ar,{mlAbsent:"غير محمّل",advL:"للفريق فقط. يُحمَّل تلقائياً نموذج تجريبي مدرّب على بيانات TreeVibes وهو غير متحقق منه للاستخدام الميداني. يمكن للفريق أيضاً تجربة نموذج Teachable Machine صوتي هنا (اسم فئة الإصابة يحتوي Infested)؛ لا يُحمَّل تلقائياً.",off_result:"النتائج الثلاث:\n• مؤشرات اشتباه — يلزم فحص إضافي، وليست تأكيداً.\n• لا توجد مؤشرات: لا يؤكد سلامة النخلة.\n• غير حاسمة: أعد المحاولة.\nالنموذج تجريبي وغير متحقق منه ميدانياً، فاستشر مختصاً قبل أي قرار."});
Object.assign(window.HG_T.en,{mlAbsent:"Not loaded",advL:"For the team only. An experimental model trained on TreeVibes data loads automatically; it is not validated for field use. The team can also test a Teachable Machine audio model here (the infestation class name must contain “Infested”); it is never loaded automatically.",off_result:"The three results:\n• Suspected indicators — further inspection needed; not a confirmation.\n• No indicators: this does not confirm palm health.\n• Inconclusive: try again.\nThe model is experimental and not field-validated, so consult a specialist before any decision."});

/* v5.1: model scan restrictions */
Object.assign(window.HG_T.ar,{
mlFailT:"تعذّر تحميل النموذج المدرّب",
mlFailed:"تعذّر تحميل النموذج المدرّب، لذلك تم إيقاف الفحص. لا يُستخدم التحليل الأولي القديم بديلاً عنه.",
gLoading:"جاري تحميل النموذج المدرّب… الفحص غير متاح حتى يكتمل التحميل.",
gFailed:"الفحص متوقف: تعذّر تحميل النموذج المدرّب. أعد تحميل الصفحة أو تواصل مع الفريق.",
gMic:"الفحص بالميكروفون معطّل للنموذج المدرّب: دُرّب فقط على تسجيلات بتردد 8,000 هرتز، ولم يُختبر مع ميكروفونات الجوال. ارفع ملف WAV بتردد 8,000 هرتز.",
errWavOnly:"النموذج المدرّب يقبل فقط ملفات WAV غير مضغوطة مسجّلة بتردد 8,000 هرتز.",
errRate:"تردد عيّنة هذا الملف {r} هرتز. النموذج المدرّب يقبل فقط تسجيلات WAV أصلية بتردد 8,000 هرتز، ولا يُحوَّل الملف تلقائياً.",
up:"رفع ملف WAV (8,000 هرتز)"
});
Object.assign(window.HG_T.en,{
mlFailT:"Trained model could not be loaded",
mlFailed:"The trained model could not be loaded, so scanning is blocked. The old prototype analysis is not used as a fallback.",
gLoading:"Loading the trained model… scanning is unavailable until it has loaded.",
gFailed:"Scanning is blocked: the trained model could not be loaded. Reload the page or contact the team.",
gMic:"Microphone scanning is disabled for the trained model: it was trained only on 8,000 Hz recordings and has not been tested with phone microphones. Upload an 8,000 Hz WAV file instead.",
errWavOnly:"The trained model accepts only uncompressed WAV files recorded at 8,000 Hz.",
errRate:"This file's sample rate is {r} Hz. The trained model accepts only WAV recordings originally made at 8,000 Hz; files are not converted automatically.",
up:"Upload WAV file (8,000 Hz)"
});

/* v5.2: dataset-demonstration version — original 8 kHz WAV uploads only */
Object.assign(window.HG_T.ar,{
scanL:"هذا الإصدار التجريبي يقبل فقط رفع ملفات WAV أصلية مسجّلة بتردد 8,000 هرتز (مثل تسجيلات مجموعة بيانات TreeVibes). التسجيل بالميكروفون غير متاح. النتيجة تجريبية وليست تشخيصاً.",
st2:"ارفع ملف WAV أصلي بتردد 8,000 هرتز أو اختر عيّنة عرض",
howT:"الملفات المقبولة في هذا الإصدار",
how:["يقبل هذا الإصدار ملفات WAV غير مضغوطة فقط، سُجّلت أصلاً بتردد 8,000 هرتز.","تُرفض الملفات بترددات أخرى (مثل 16,000 أو 44,100 أو 48,000 هرتز)، ولا يُحوَّل أي ملف تلقائياً.","تُرفض الصيغ المضغوطة مثل MP3 وM4A وOGG.","التسجيل بالميكروفون غير متاح: النموذج دُرّب فقط على تسجيلات 8,000 هرتز ولم يُختبر مع ميكروفونات الجوال.","يُحلَّل الملف كاملاً على نوافذ مدتها ثانية؛ يلزم ثانية واحدة على الأقل.","لا يُرفع الصوت إلى أي خادم؛ التحليل يتم داخل المتصفح."],
gWav:"هذا الإصدار يقبل فقط ملفات WAV أصلية بتردد 8,000 هرتز. التسجيل بالميكروفون غير متاح.",
gMic:"التسجيل بالميكروفون غير متاح في هذا الإصدار. ارفع ملف WAV أصلي بتردد 8,000 هرتز.",
waveEmpty:"لا يوجد صوت بعد. ارفع ملف WAV أصلي بتردد 8,000 هرتز أو اختر عيّنة عرض.",
resEmpty:"ستظهر النتيجة هنا بعد رفع ملف WAV بتردد 8,000 هرتز أو اختيار عيّنة عرض.",
rIncL:"النتيجة غير حاسمة. جرّب تسجيل WAV أصلياً آخر بتردد 8,000 هرتز، واستشر مختصاً قبل أي قرار.",
off_scan:"لفحص نخلة: افتح «فحص النخلة» ← اختر رقم النخلة ← ارفع ملف WAV أصلياً مسجّلاً بتردد 8,000 هرتز. التسجيل بالميكروفون غير متاح في هذا الإصدار، والملفات بترددات أخرى تُرفض. يمكنك إرفاق صورة للتوثيق. النتيجة تجريبية وليست تشخيصاً."
});
Object.assign(window.HG_T.en,{
scanL:"This experimental version accepts only uploads of original WAV recordings made at 8,000 Hz (such as TreeVibes dataset recordings). Microphone recording is not available. Results are experimental, not a diagnosis.",
st2:"Upload an original 8,000 Hz WAV file or choose a demo sample",
howT:"Files accepted in this version",
how:["This version accepts only uncompressed WAV files originally recorded at 8,000 Hz.","Files at other sample rates (e.g. 16,000, 44,100 or 48,000 Hz) are rejected; no file is converted automatically.","Compressed formats such as MP3, M4A and OGG are rejected.","Microphone recording is not available: the model was trained only on 8,000 Hz recordings and has not been tested with phone microphones.","The whole file is analysed in one-second windows; at least one second is needed.","Audio is never uploaded to a server; analysis runs in your browser."],
gWav:"This version accepts only original 8,000 Hz WAV uploads. Microphone recording is not available.",
gMic:"Microphone recording is not available in this version. Upload an original 8,000 Hz WAV file.",
waveEmpty:"No audio yet. Upload an original 8,000 Hz WAV file or choose a demo sample.",
resEmpty:"The result will appear here after you upload an 8,000 Hz WAV file or choose a demo sample.",
rIncL:"The result is inconclusive. Try another original 8,000 Hz WAV recording, and consult a specialist before any decision.",
off_scan:"To scan a palm: open Palm scan → choose the palm number → upload an original WAV file recorded at 8,000 Hz. Microphone recording is not available in this version, and files at other sample rates are rejected. You can attach a photo for documentation. The result is experimental, not a diagnosis."
});
Object.assign(window.HG_T.ar,{mlFileProto:"يبدو أن الصفحة فُتحت مباشرة من ملف على الجهاز (file://)، والمتصفح يمنع تحميل النموذج بهذه الطريقة. افتحها عبر خادم محلي (python3 -m http.server) أو عبر GitHub Pages."});
Object.assign(window.HG_T.en,{mlFileProto:"The page seems to have been opened directly from a file on this device (file://), and the browser blocks loading the model that way. Open it through a local server (python3 -m http.server) or GitHub Pages."});

/* v5.3: trained-model flagged explanation; pulse measurements are descriptive only */
Object.assign(window.HG_T.ar,{
rSusML:"صنّف النموذج التجريبي هذا التسجيل على أنه يحتوي أنماطاً مرتبطة بأصوات ذات صلة بالإصابة. هذا لا يؤكد الإصابة.",
measT:"قياسات وصفية",
measNote:"للمعلومية فقط: هذه القياسات (النبضات ومستوى الصوت) يحسبها التحليل الأولي المنفصل. ليست مُدخلات النموذج المدرّب ولا سبب قراره؛ النموذج يحسب خصائصه الخاصة لكل نافذة مدتها ثانية."
});
Object.assign(window.HG_T.en,{
rSusML:"The experimental model flagged this recording as having patterns associated with infestation-related audio. This does not confirm infestation.",
measT:"Descriptive measurements",
measNote:"For information only: these measurements (pulses and sound level) come from the separate prototype analysis. They are not the trained model's inputs and not the reason for its decision; the model computes its own features for each one-second window."
});

/* v5.4: Teachable Machine option removed from this dataset-demonstration version */
Object.assign(window.HG_T.ar,{modeBlocked:"لا يوجد — الفحص متوقف حتى يُحمَّل النموذج المدرّب",mTm:"نموذج Teachable Machine (سجل قديم؛ الخيار أُزيل)"});
Object.assign(window.HG_T.en,{modeBlocked:"None — scanning is blocked until the trained model loads",mTm:"Teachable Machine model (older record; option removed)"});

/* v6.1: microphone restored — analysed by the PROTOTYPE sound analysis only, not the trained model */
Object.assign(window.HG_T.ar,{
rec:"تسجيل بالميكروفون (10 ثوانٍ) · تحليل أولي",up:"رفع ملف WAV (8,000 هرتز) · النموذج المدرّب",
recording:"جاري التسجيل… أبقِ الجوال ملاصقاً للجذع في مكان هادئ",
gMicNote:"الميكروفون: يُحلَّل التسجيل بالتحليل الصوتي الأولي (عدّ النبضات بقواعد ثابتة) — تجريبي، وليس نموذج الذكاء الاصطناعي المدرّب.",
gWav:"رفع الملفات: تُقبل فقط ملفات WAV أصلية بتردد 8,000 هرتز، ويقيّمها نموذج TreeVibes المدرّب.",
kMicNote:"طريقة التحليل",micProtoV:"تحليل صوتي أولي (قواعد ثابتة) — تجريبي وغير متحقق منه، وليس نموذج الذكاء الاصطناعي المدرّب.",
scanL:"سجّل بالميكروفون (تحليل أولي تجريبي، ليس النموذج المدرّب) أو ارفع ملف WAV أصلياً بتردد 8,000 هرتز ليقيّمه نموذج TreeVibes المدرّب. النتائج تجريبية وليست تشخيصاً.",
st2:"سجّل بالميكروفون، أو ارفع ملف WAV أصلياً بتردد 8,000 هرتز، أو اختر عيّنة عرض",
howT:"طرق الفحص في هذا الإصدار",
how:["الميكروفون: سجّل حتى 10 ثوانٍ والجوال ملاصق للجذع في مكان هادئ. يُحلَّل التسجيل بالتحليل الصوتي الأولي (قواعد ثابتة) — تجريبي وليس نموذج الذكاء الاصطناعي المدرّب.","رفع ملف WAV: تُقبل فقط ملفات WAV غير مضغوطة مسجّلة أصلاً بتردد 8,000 هرتز، ويقيّمها نموذج TreeVibes المدرّب (تجريبي). الترددات والصيغ الأخرى تُرفض.","لا يُطبَّق النموذج المدرّب على تسجيلات الميكروفون لأنه غير موثوق مع صوت الجوال.","يلزم ثانية واحدة على الأقل من الصوت.","لا يُرسل الصوت إلى أي خادم؛ التحليل يتم داخل المتصفح."],
waveEmpty:"لا يوجد صوت بعد. سجّل بالميكروفون، أو ارفع ملف WAV بتردد 8,000 هرتز، أو اختر عيّنة عرض.",
resEmpty:"ستظهر النتيجة هنا بعد التسجيل أو رفع ملف WAV بتردد 8,000 هرتز أو اختيار عيّنة عرض.",
rIncL:"النتيجة غير حاسمة. أعد المحاولة في مكان أهدأ، واستشر مختصاً قبل أي قرار.",
off_scan:"لفحص نخلة: افتح «فحص النخلة» ← اختر رقم النخلة ← سجّل بالميكروفون (تحليل أولي تجريبي، ليس النموذج المدرّب) أو ارفع ملف WAV أصلياً بتردد 8,000 هرتز ليقيّمه نموذج TreeVibes المدرّب. النتيجة تجريبية وليست تشخيصاً."
});
Object.assign(window.HG_T.en,{
rec:"Record with microphone (10 s) · prototype analysis",up:"Upload WAV file (8,000 Hz) · trained model",
recording:"Recording… keep the phone against the trunk, somewhere quiet",
gMicNote:"Microphone: recordings are analysed by the prototype sound analysis (fixed-rule pulse counting) — experimental, not the trained AI model.",
gWav:"File upload: only original 8,000 Hz WAV files are accepted, and they are scored by the trained TreeVibes model.",
kMicNote:"Analysis used",micProtoV:"Prototype sound analysis (fixed rules) — experimental, not validated, and not the trained AI model.",
scanL:"Record with the microphone (experimental prototype analysis, not the trained model) or upload an original WAV recorded at 8,000 Hz to be scored by the trained TreeVibes model. Results are experimental, not a diagnosis.",
st2:"Record with the microphone, upload an original 8,000 Hz WAV file, or choose a demo sample",
howT:"How to scan in this version",
how:["Microphone: record up to 10 s with the phone against the trunk, somewhere quiet. The recording is analysed by the prototype sound analysis (fixed rules) — experimental, not the trained AI model.","WAV upload: only uncompressed WAV files originally recorded at 8,000 Hz are accepted; they are scored by the trained TreeVibes model (experimental). Other rates and formats are rejected.","The trained model is not applied to microphone recordings because it is unreliable on phone audio.","At least one second of audio is needed.","Audio is never sent to a server; analysis runs in your browser."],
waveEmpty:"No audio yet. Record with the microphone, upload an 8,000 Hz WAV file, or choose a demo sample.",
resEmpty:"The result will appear here after you record, upload an 8,000 Hz WAV file, or choose a demo sample.",
rIncL:"The result is inconclusive. Try again somewhere quieter, and consult a specialist before any decision.",
off_scan:"To scan a palm: open Palm scan → choose the palm number → record with the microphone (experimental prototype analysis, not the trained model) or upload an original WAV recorded at 8,000 Hz to be scored by the trained TreeVibes model. The result is experimental, not a diagnosis."
});

/* v6.2: model-load failure blocks WAV analysis only; prototype microphone analysis stays available */
Object.assign(window.HG_T.ar,{
mlFailed:"تعذّر تحميل النموذج المدرّب، لذلك تم إيقاف تحليل ملفات WAV. لا يُستخدم التحليل الأولي بديلاً لملفات WAV. التسجيل بالميكروفون (تحليل أولي تجريبي) ما زال متاحاً.",
gLoading:"جاري تحميل النموذج المدرّب… تحليل ملفات WAV غير متاح حتى يكتمل التحميل. التسجيل بالميكروفون (تحليل أولي) متاح.",
gFailed:"تحليل ملفات WAV متوقف: تعذّر تحميل النموذج المدرّب. أعد تحميل الصفحة أو تواصل مع الفريق. التسجيل بالميكروفون (تحليل أولي) ما زال متاحاً.",
modeBlocked:"التحليل الأولي فقط للميكروفون — تحليل ملفات WAV متوقف حتى يُحمَّل النموذج المدرّب"
});
Object.assign(window.HG_T.en,{
mlFailed:"The trained model could not be loaded, so WAV analysis is blocked. The prototype analysis is not used as a fallback for WAV files. Microphone recording (experimental prototype analysis) is still available.",
gLoading:"Loading the trained model… WAV analysis is unavailable until it has loaded. Microphone recording (prototype analysis) is available.",
gFailed:"WAV analysis is blocked: the trained model could not be loaded. Reload the page or contact the team. Microphone recording (prototype analysis) is still available.",
modeBlocked:"Prototype analysis only (microphone) — WAV analysis is blocked until the trained model loads"
});
Object.assign(window.HG_T.ar,{errPerm:"تم رفض إذن الميكروفون. اسمح بالوصول للميكروفون من إعدادات المتصفح، أو ارفع ملف WAV أصلياً بتردد 8,000 هرتز."});
Object.assign(window.HG_T.en,{errPerm:"Microphone permission was denied. Allow microphone access in your browser settings, or upload an original 8,000 Hz WAV file."});
Object.assign(window.HG_T.ar,{errNoMic:"لم يُعثر على ميكروفون في هذا الجهاز. ارفع ملف WAV أصلياً بتردد 8,000 هرتز بدلاً من ذلك."});
Object.assign(window.HG_T.en,{errNoMic:"No microphone was found on this device. Upload an original 8,000 Hz WAV file instead."});
