'use strict';

const hairSources={
 aad:['https://www.aad.org/public/diseases/hair-loss/types/female-pattern','AAD · Female pattern hair loss'],
 diagnosis:['https://www.aad.org/public/diseases/hair-loss/treatment/diagnosis-treat','AAD · Diagnosis and treatment'],
 shed:['https://www.skinhealthinfo.org.uk/wp-content/uploads/2018/11/Telogen-effluvium-Update-May-2020-lay-reviewed-March-2020.pdf','British Association of Dermatologists · Telogen effluvium'],
 cycle:['https://dermnetnz.org/topics/female-pattern-hair-loss','DermNet · Hair growth cycle'],
 clinical:['https://pubmed.ncbi.nlm.nih.gov/27225981/','Cochrane · 47 trials'],
 consensus:['https://journals.sagepub.com/doi/full/10.1177/12034754251368849','Canadian consensus · Androgenetic alopecia'],
 oral:['https://pubmed.ncbi.nlm.nih.gov/39565602/','JAMA Dermatology · Oral minoxidil consensus'],
 prp:['https://pubmed.ncbi.nlm.nih.gov/39177365/','PRP · Meta-analysis of randomized trials'],
 laser:['https://doi.org/10.1111/jdv.14624','European S3 guideline'],
 care:['https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips','AAD · Healthy hair'],
 damage:['https://www.aad.org/public/diseases/hair-loss/treatment/tips','AAD · Managing hair loss'],
 traction:['https://www.aad.org/public/diseases/hair-loss/causes/hairstyles','AAD · Traction alopecia'],
 cosmetics:['https://pmc.ncbi.nlm.nih.gov/articles/PMC4387693/','Hair Cosmetics · Review'],
 vitamin:['https://link.springer.com/article/10.1007/s13555-018-0278-6','Vitamins and hair loss · Review'],
 iron:['https://ods.od.nih.gov/factsheets/Iron-Consumer/','NIH · Iron'],
 b12:['https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/','NIH · Vitamin B12'],
 protein:['https://www.harvardhealth.org/skin-and-hair-health/can-insufficient-protein-intake-cause-hair-loss','Harvard Health · Protein'],
 supplements:['https://pubmed.ncbi.nlm.nih.gov/36449274/','JAMA Dermatology · Supplement review'],
 biotin:['https://www.fda.gov/medical-devices/in-vitro-diagnostics/biotin-interference-troponin-lab-tests-assays-subject-biotin-interference','FDA · Biotin and blood tests'],
 rosemary:['https://pubmed.ncbi.nlm.nih.gov/25842469/','Rosemary · Small comparative trial'],
 coconut:['https://pubmed.ncbi.nlm.nih.gov/12715094/','Coconut oil · Hair fiber study'],
 massage:['https://pubmed.ncbi.nlm.nih.gov/26904154/','Scalp massage · Exploratory study'],
 dandruff:['https://www.aad.org/public/everyday-care/hair-scalp-care/scalp/treat-dandruff','AAD · Dandruff']
};

const hairGuide=[
 {
  title:['צמיחה ומלאות','Growth and density'],
  topics:[
   {
    title:['מה באמת אפשר לשנות?','What can change?'],
    paragraphs:[
     ['שיער הקרקפת צומח בממוצע בערך סנטימטר בחודש, בקצב שמשתנה מאדם לאדם. כשיש נשירה או הידלדלות, איתור הגורם וטיפול מתאים יכולים לעזור לשמור על שיער ולשפר צפיפות לאורך חודשים. הפחתת שבירה מאפשרת לאורך שכבר צמח להישאר. אין טיפול מבוסס שמבטיח האצה דרמטית של צמיחת שיער בריא.','Scalp hair grows about one centimeter per month on average, with individual variation. Finding and treating the cause of shedding or thinning may preserve hair and improve density over months. Reducing breakage helps retain the length you grow. No established treatment guarantees a dramatic speed-up for healthy hair.'],
     ['שביל שמתרחב, יותר שיער שלם שנושר וקצוות קצרים באורכים שונים הם רמזים שונים. אפשר לחוות נשירה ושבירה במקביל. תמונות עקביות של השביל עוזרות לעקוב, ובדיקת קרקפת עוזרת לברר את הסיבה.','A widening part, more full-length hairs shedding, and short pieces of different lengths are different clues. Shedding and breakage can occur together. Consistent photos help track the part, and a scalp exam helps identify the cause.']
    ],
    sources:['cycle','diagnosis','cosmetics']
   },
   {
    title:['נשירה מפושטת או דילול ממושך','Diffuse shedding or persistent thinning'],
    paragraphs:[
     ['אם הנשירה נמשכת יותר מחצי שנה, קבעי תור לרופאת עור. כדאי להביא תמונות של השביל ולציין מתי התחיל השינוי, טיפולי צבע והחלקה, מחלות, שינויי תרופות, ירידה במשקל או וסת כבדה. לפי הסיפור והבדיקה, הרופאה עשויה לשקול ספירת דם, פריטין לבדיקת מאגרי ברזל ו־TSH לבלוטת התריס, ובדיקות נוספות לפי הצורך.','If shedding has lasted more than six months, book a dermatology appointment. Bring photos of your part and note when it began, coloring and straightening, illness, medication changes, weight loss or heavy periods. Depending on the history and exam, the clinician may consider a blood count, ferritin, TSH and other tests as indicated.'],
     ['נשירה זמנית יכולה להתחיל כמה חודשים אחרי טריגר כמו מחלה או ירידה חדה במשקל. בדפוס נשי תורשתי השביל עשוי להתרחב בהדרגה. קרחות פתאומיות או אזורים עם כאב, צריבה, אדמומיות או קשקשת משמעותית הם סיבה להקדים את בדיקת הקרקפת.','Temporary shedding can start months after a trigger such as illness or rapid weight loss. Female pattern hair loss can gradually widen the part. Sudden bald patches, pain, burning, redness, or prominent scaling warrant a sooner scalp assessment.']
    ],
    sources:['shed','diagnosis','consensus']
   },
   {
    title:['מינוקסידיל לקרקפת','Topical minoxidil'],
    paragraphs:[
     ['מינוקסידיל מקומי הוא טיפול עם ראיות טובות יחסית לדילול בדפוס נשי. אם האבחנה מתאימה, תכשירים נפוצים כוללים קצף 5% פעם ביום או תמיסה 2% פעמיים ביום, לפי העלון. מורחים על הקרקפת. לרוב נותנים לטיפול כ־6–12 חודשים כדי לשפוט תוצאה, וממשיכים כדי לשמור על התועלת.','Topical minoxidil has comparatively strong evidence for female pattern hair loss. If the diagnosis fits, common products include 5% foam once daily or 2% solution twice daily, according to the label. Apply to the scalp. Allow about 6–12 months to judge the response, and continue to maintain any benefit.'],
     ['בתחילת השימוש תיתכן נשירה זמנית. ייתכנו גם גירוי בקרקפת או שיער לא רצוי בפנים. הימנעי ממינוקסידיל בהריון, בתכנון הריון ובהנקה. אם הסיבה לנשירה לא ברורה, התחילי מבדיקת קרקפת לפני בחירת טיפול.','Temporary initial shedding, scalp irritation and unwanted facial hair can occur. Avoid minoxidil in pregnancy, when planning pregnancy and while breastfeeding. If the cause of shedding is unclear, start with a scalp exam before choosing treatment.']
    ],
    sources:['aad','clinical']
   },
   {
    title:['כדורים וטיפולים במרפאה','Prescription and clinic treatments'],
    paragraphs:[
     ['מינוקסידיל בכדור במינון נמוך משמש לעיתים מחוץ להתוויה הרשומה לנשירת שיער. הוא דורש הערכה רפואית, בין השאר בגלל תופעות כמו שיעור יתר, סחרחורת, דפיקות לב או בצקות. ספירונולקטון הוא אפשרות לנשים מסוימות עם דילול בדפוס נשי. בחירת התרופה והמעקב תלויים בהריון אפשרי, בתרופות אחרות, בלחץ דם ובתפקוד כליות.','Low-dose oral minoxidil is sometimes used off-label for hair loss. It requires medical assessment because of effects such as excess body hair, dizziness, palpitations or swelling. Spironolactone is an option for some women with female pattern hair loss. Choice and monitoring depend on pregnancy potential, other medications, blood pressure and kidney function.'],
     ['ב־PRP, הזרקת פלזמה עשירה בטסיות, ובמכשירי אור בעוצמה נמוכה נמצאו תוצאות חיוביות בחלק מהמחקרים. השיטות והתוצאות משתנות, ולכן כדאי לברר עם רופאת עור אם ההשקעה מתאימה לאבחנה. גם השתלת שיער מתאימה רק למועמדות מסוימות.','Some studies report benefits from platelet-rich plasma injections and low-level light devices. Protocols and outcomes vary, so ask a dermatologist whether the investment makes sense for your diagnosis. Hair transplantation also suits only selected candidates.']
    ],
    sources:['oral','aad','prp','laser']
   }
  ]
 },
 {
  title:['אורך, עובי במראה וברק','Length, fuller appearance and shine'],
  topics:[
   {
    title:['צריך לגזור סנטימטר כל שבועיים?','Should I trim every two weeks?'],
    paragraphs:[
     ['אין צורך. קיצור בקצוות לא מאיץ צמיחה מהשורש. אם המטרה היא אורך, גזרי מעט כשיש קצוות מפוצלים, שבורים או כאלה שנתפסים בקלות. קצה ישר יכול לתת מראה מלא יותר גם כשהצפיפות בקרקפת נשארת זהה.','There is no need. Trimming the ends does not speed growth from the root. To retain length, trim a little when ends split, break or snag easily. A blunt edge can look fuller while scalp density stays the same.']
    ],
    sources:['cycle','cosmetics','damage']
   },
   {
    title:['מה לעשות בשיער דק עם שורשים שומניים','Fine hair with oily roots'],
    paragraphs:[
     ['חפפי כשהקרקפת שומנית, גם מדי יום אם זה מתאים לך. עסי בעדינות את השמפו בקרקפת. אחרי החפיפה שימי מרכך קל באורכים ובקצוות. התירי קשרים בעדינות במסרק רחב, מהקצוות כלפי מעלה, וספגי מים במגבת בלי לשפשף.','Wash when the scalp gets oily, even daily if that suits you. Gently shampoo the scalp. Follow with a light conditioner on the lengths and ends. Detangle gently with a wide-tooth comb from the ends upward, and blot dry without rubbing.'],
     ['אם יש קשקשת או גרד מתמשך, שמפו טיפולי לפי ההוראות יכול לעזור לקשקשת. אם יש גם דילול, כדאי שרופאת עור תבדוק את הקרקפת.','A dandruff shampoo used as directed can help if flaking or itch persists. If thinning is also present, have a dermatologist examine the scalp.']
    ],
    sources:['care','damage','dandruff']
   },
   {
    title:['שיער צבוע או מוחלק: איך להגן על האורך','Protecting colored or straightened hair'],
    paragraphs:[
     ['הפחתת הבהרות, החלקות כימיות ומחליק בחום גבוה היא צעד מעשי כשיש שבירה. אם מייבשים בחום, העדיפי חום נמוך והשתמשי במגן חום. בחרי תסרוקות רפויות והימנעי מאיסוף שמושך את קו השיער.','When hair is breaking, reducing bleach, chemical straightening and high-heat irons is a practical step. If you heat-style, use a lower setting and heat protectant. Choose loose styles and avoid tension at the hairline.'],
     ['כדי להוסיף ברק, אפשר לנסות מסכת לחות או סרום קל בכמות קטנה על האורכים. מרככים, כולל מוצרים עם סיליקונים כמו דימתיקון, מחליקים זמנית את פני השערה ועוזרים להפחית חיכוך. בשיער דק עדיף להתחיל בכמות קטנה ולהתאים לפי הכובד והברק שאת רואה.','For shine, try a little conditioning mask or a light serum on the lengths. Conditioners, including products with silicones such as dimethicone, temporarily smooth the hair surface and reduce friction. Start with a small amount on fine hair and adjust for weight and shine.']
    ],
    sources:['care','damage','traction','cosmetics']
   }
  ]
 },
 {
  title:['תזונה, ויטמינים ושמנים','Nutrition, supplements and oils'],
  topics:[
   {
    title:['מה לאכול כדי לתמוך בשיער','Food to support healthy hair'],
    paragraphs:[
     ['אכלי מספיק באופן עקבי והימנעי מדיאטות קיצוניות. בתפריט בלי בשר, דגים, ביצים, יוגורט, גבינה, טופו וקטניות יכולים לספק חלבון. לעדשים, חומוס, שעועית או טופו אפשר לצרף פלפל, עגבנייה או לימון: ויטמין C מסייע בספיגת ברזל ממקור צמחי. דגים, ביצים ומוצרי חלב הם גם מקורות ל־B12.','Eat enough consistently and avoid crash diets. In a meat-free diet, fish, eggs, yogurt, cheese, tofu and legumes can provide protein. Pair lentils, chickpeas, beans or tofu with peppers, tomato or lemon: vitamin C helps absorb plant iron. Fish, eggs and dairy also provide B12.'],
     ['דוגמאות פשוטות מתוך האפליקציה: סלט עדשים עם פלפל ולימון, סלמון וקינואה, טוסט אבוקדו וביצה או קערת טופו ואורז. כשיש חוסר תזונתי, הטיפול תלוי בחוסר שנמצא.','Simple examples from the app: lentil salad with pepper and lemon, salmon and quinoa, avocado egg toast, or a tofu rice bowl. When a deficiency is present, treatment depends on which one is found.']
    ],
    sources:['iron','b12','protein','vitamin']
   },
   {
    title:['ברזל, ביוטין, ויטמין D ותוספי שיער','Iron, biotin, vitamin D and hair supplements'],
    paragraphs:[
     ['התחילי מתזונה מספקת ובירור לפי הצורך. קחי ברזל, אבץ או ויטמין D לטיפול בחוסר לפי ההנחיה שקיבלת. עודף ויטמין A או סלניום עלול דווקא לגרום לנשירה. אין ביסוס טוב לביוטין לצמיחת שיער כשאין חסר, ומינונים גבוהים יכולים לשבש בדיקות דם. אם את נוטלת ביוטין, אמרי זאת לצוות לפני בדיקה.','Start with adequate nutrition and targeted assessment. Take iron, zinc or vitamin D to treat a deficiency as advised. Excess vitamin A or selenium can contribute to hair loss. Biotin has little support for hair growth without deficiency, and high doses can interfere with blood tests. Tell your healthcare team if you take it.'],
     ['לחלק מתוספי השיער יש מחקרים חיוביים קטנים, אבל הפורמולות, המשתתפות ואיכות הראיות שונים. אין הוכחה שתוסף כללי או קולגן הם דרך אמינה להאיץ צמיחה אצל מי שניזונה היטב.','Some hair supplements have small positive studies, but formulations, participants and evidence quality vary. A general supplement or collagen is not an established way to accelerate growth in a well-nourished person.']
    ],
    sources:['vitamin','supplements','biotin']
   },
   {
    title:['רוזמרין, קיק, קוקוס ועיסוי קרקפת','Rosemary, castor oil, coconut oil and massage'],
    paragraphs:[
     ['רוזמרין: יש מחקר השוואתי קטן מול מינוקסידיל 2%, עם מעט ראיות נוספות. מהמחקר הזה אי אפשר להסיק ששמן רוזמרין שקול לטיפול המקובל בנשים. שמן אתרי עלול לגרות את העור. שמן קיק או ארגן יכולים לשמש לטיפוח האורכים, והראיות כאן אינן מבססות צמיחה מהשורש.','Rosemary: there is a small comparison against 2% minoxidil, with limited additional evidence. This does not establish equivalence to standard treatment in women. Essential oils can irritate skin. Castor or argan oil may be used for cosmetic conditioning, but the evidence does not establish regrowth.'],
     ['קוקוס: במחקר על סיבי שיער הוא הפחית אובדן חלבון מהשערה. אם תרצי לנסות, שימי מעט על הקצוות לפני חפיפה, במיוחד אם השורשים שומניים. עיסוי קרקפת עדין יכול להרגיש נעים. מחקר קטן בעיסוי מצא שינוי בעובי השערה, בלי הוכחה להאצת הקצב או להגדלת הצפיפות.','Coconut oil reduced protein loss in a hair-fiber study. If you try it, use a little on the ends before shampooing, especially if your roots are oily. Gentle scalp massage may feel pleasant. A small massage study found a change in strand thickness, without establishing faster growth or higher density.']
    ],
    sources:['rosemary','coconut','massage','cosmetics']
   }
  ]
 }
];

function hairSourceLinks(keys){
 return '<p class="muted hair-sources">'+keys.map(key=>link(...hairSources[key])).join(' · ')+'</p>';
}

function hairGuidePanel(){
 const groups=hairGuide.map(group=>'<section class="nw-feature hair-guide"><h3>'+esc(T(...group.title))+'</h3>'+group.topics.map(topic=>'<details><summary>'+esc(T(...topic.title))+'</summary>'+topic.paragraphs.map(p=>'<p>'+esc(T(...p))+'</p>').join('')+hairSourceLinks(topic.sources)+'</details>').join('')+'</section>').join('');
 return '<section class="hero"><h2>'+T('שיער','Hair')+'</h2><p>'+T('צמיחה מהשורש, שיער מלא יותר ושמירה על האורך שכבר צמח.','Scalp growth, fuller hair and retaining the length you grow.')+'</p></section>'
  +'<section class="nw-feature"><h3>'+T('מה כדאי לעשות קודם','Where to start')+'</h3><ol><li>'+T('אם הדילול או הנשירה נמשכים מעל חצי שנה, התחילי מבדיקת רופאת עור.','If thinning or shedding has persisted for over six months, start with a dermatology assessment.')+'</li><li>'+T('בחפיפות הקרובות נסי שמפו בקרקפת ומרכך קל בקצוות, והפחיתי חום והחלקות.','For your next washes, use shampoo on the scalp and light conditioner on the ends, and reduce heat and straightening.')+'</li><li>'+T('צלמי היום את השביל והקודקוד באותו אור. חזרי על תמונה דומה פעם בחודש כדי להשוות לאורך זמן.','Take baseline photos of the part and crown in consistent light. Repeat about monthly to compare over time.')+'</li></ol>'+hairSourceLinks(['shed','care','aad'])+'</section>'
  +groups
  +'<section class="nw-feature"><h3>'+T('מעקב אישי','Personal tracking')+'</h3>'+wellnessDate()+'</section>'+hairPanel()+hairComparison();
}
