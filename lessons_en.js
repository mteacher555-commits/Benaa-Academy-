(() => {
  "use strict";

  window.BENAA_EN_DATA = {
    levels: ["A1", "A2", "B1", "B2"],
    questions: [
      { q: "I ___ a student.", opts: ["am", "is", "are"], ans: 0, lvl: "A1" },
      { q: "This is ___ apple.", opts: ["a", "an", "the"], ans: 1, lvl: "A1" },
      { q: "She ___ coffee every morning.", opts: ["drink", "drinks", "drinking"], ans: 1, lvl: "A1" },
      { q: "We went to Cairo ___ Friday.", opts: ["in", "on", "at"], ans: 1, lvl: "A2" },
      { q: "There aren't ___ apples left.", opts: ["some", "any", "much"], ans: 1, lvl: "A2" },
      { q: "If it rains, we ___ at home.", opts: ["stay", "will stay", "stayed"], ans: 1, lvl: "A2" },
      { q: "I have lived here ___ 2022.", opts: ["for", "since", "ago"], ans: 1, lvl: "B1" },
      { q: "The book ___ by many students.", opts: ["reads", "is read", "reading"], ans: 1, lvl: "B1" },
      { q: "You ___ submit the form before Friday.", opts: ["must", "might", "could to"], ans: 0, lvl: "B1" },
      { q: "Had I known, I ___ earlier.", opts: ["came", "would come", "would have come"], ans: 2, lvl: "B2" },
      { q: "She speaks so ___ that everyone listens.", opts: ["clear", "clearly", "clarity"], ans: 1, lvl: "B2" },
      { q: "Not only ___ the exam, she topped it.", opts: ["she passed", "did she pass", "passed she"], ans: 1, lvl: "B2" }
    ],
    lessons: [
      {
        id: "a1-be", level: "A1", audio: "",
        titleAr: "التعارف والفعل To Be", titleEn: "Introductions & To Be",
        explainAr: "نستخدم am مع I، وis مع المفرد (he/she/it)، وare مع الجمع وyou للتعريف بالنفس والحالة.",
        explainEn: "Use am with I, is with singular (he/she/it), and are with plural/you.",
        vocab: [
          { en: "student", ar: "طالب" }, { en: "teacher", ar: "معلم" }, { en: "neighbor", ar: "جار" }
        ],
        examples: [
          { en: "I am Sara from Egypt.", ar: "أنا سارة من مصر." },
          { en: "He is a new teacher.", ar: "هو معلم جديد." }
        ],
        quiz: { q: "They ___ ready for class.", opts: ["am", "is", "are"], ans: 2 }
      },
      {
        id: "a1-articles", level: "A1", audio: "",
        titleAr: "أدوات التنكير والإشارة", titleEn: "Articles & Demonstratives",
        explainAr: "نستخدم a قبل الصوت الساكن وan قبل الصوت المتحرك، وthis/that للمفرد وthese/those للجمع.",
        explainEn: "Use a before consonant sounds, an before vowel sounds, and this/that vs these/those.",
        vocab: [
          { en: "book", ar: "كتاب" }, { en: "umbrella", ar: "مظلة" }, { en: "desk", ar: "مكتب" }
        ],
        examples: [
          { en: "This is an interesting book.", ar: "هذا كتاب ممتع." },
          { en: "Those bags are heavy.", ar: "تلك الحقائب ثقيلة." }
        ],
        quiz: { q: "She has ___ umbrella.", opts: ["a", "an", "some"], ans: 1 }
      },
      {
        id: "a1-present-simple", level: "A1", audio: "",
        titleAr: "المضارع البسيط والعادات اليومية", titleEn: "Present Simple & Routines",
        explainAr: "نستخدم المضارع البسيط للحقائق والروتين، ونضيف s/es للفعل مع he/she/it.",
        explainEn: "Use present simple for habits and facts; add s/es with he, she, or it.",
        vocab: [
          { en: "wake up", ar: "يستيقظ" }, { en: "study", ar: "يذاكر" }, { en: "sleep", ar: "ينام" }
        ],
        examples: [
          { en: "I study English every evening.", ar: "أذاكر الإنجليزية كل مساء." },
          { en: "Omar wakes up at six.", ar: "عمر يستيقظ في السادسة." }
        ],
        quiz: { q: "He ___ to work by bus.", opts: ["go", "goes", "going"], ans: 1 }
      },
      {
        id: "a2-time", level: "A2", audio: "",
        titleAr: "حروف الجر الزمنية والمستقبل", titleEn: "Time Prepositions & Will",
        explainAr: "نستخدم on مع الأيام، in مع الشهور والسنوات، at مع الساعات، وwill للقرارات السريعة.",
        explainEn: "Use on for days, in for months/years, at for clock times, and will for future.",
        vocab: [
          { en: "schedule", ar: "جدول" }, { en: "meeting", ar: "اجتماع" }, { en: "tomorrow", ar: "غدًا" }
        ],
        examples: [
          { en: "Our lesson starts on Sunday.", ar: "درسنا يبدأ يوم الأحد." },
          { en: "I will review the notes tonight.", ar: "سأراجع الملاحظات الليلة." }
        ],
        quiz: { q: "We meet ___ Monday morning.", opts: ["in", "on", "at"], ans: 1 }
      },
      {
        id: "a2-quantifiers", level: "A2", audio: "",
        titleAr: "الكميات والمعدود وغير المعدود", titleEn: "Countables & Quantifiers",
        explainAr: "نستخدم some في الجمل المثبتة، وany في النفي والسؤال، وmuch مع غير المعدود وmany مع المعدود.",
        explainEn: "Use some in positives, any in negatives/questions, much for uncountable, many for countable.",
        vocab: [
          { en: "water", ar: "ماء" }, { en: "minutes", ar: "دقائق" }, { en: "advice", ar: "نصيحة" }
        ],
        examples: [
          { en: "Do you have any questions?", ar: "هل لديك أي أسئلة؟" },
          { en: "There are many exercises here.", ar: "يوجد هنا تمارين كثيرة." }
        ],
        quiz: { q: "We don't have ___ time left.", opts: ["some", "any", "many"], ans: 1 }
      },
      {
        id: "a2-past-simple", level: "A2", audio: "",
        titleAr: "الماضي البسيط وسرد الأحداث", titleEn: "Past Simple & Storytelling",
        explainAr: "نستخدم الماضي البسيط لأحداث انتهت في وقت محدد، وفي النفي نستخدم didn't + الفعل الأساسي.",
        explainEn: "Use past simple for finished actions; use didn't + base verb in negatives.",
        vocab: [
          { en: "visit", ar: "يزور" }, { en: "decide", ar: "يقرر" }, { en: "travel", ar: "يسافر" }
        ],
        examples: [
          { en: "They visited Alexandria last summer.", ar: "زاروا الإسكندرية الصيف الماضي." },
          { en: "I didn't miss the train.", ar: "لم أُفوّت القطار." }
        ],
        quiz: { q: "Did she ___ the email?", opts: ["send", "sent", "sending"], ans: 0 }
      },
      {
        id: "b1-perfect", level: "B1", audio: "",
        titleAr: "المضارع التام والمبني للمجهول", titleEn: "Present Perfect & Passive",
        explainAr: "نستخدم since لنقطة البداية وfor للمدة، والمبني للمجهول يركّز على الحدث لا الفاعل.",
        explainEn: "Use since for a starting point, for for duration, and passive to focus on the action.",
        vocab: [
          { en: "experience", ar: "خبرة" }, { en: "publish", ar: "ينشر" }, { en: "improve", ar: "يحسّن" }
        ],
        examples: [
          { en: "I have studied here since 2024.", ar: "أدرس هنا منذ 2024." },
          { en: "Lessons are updated weekly.", ar: "يتم تحديث الدروس أسبوعيًا." }
        ],
        quiz: { q: "She has worked here ___ three years.", opts: ["since", "for", "ago"], ans: 1 }
      },
      {
        id: "b1-modals", level: "B1", audio: "",
        titleAr: "الأفعال الناقصة والنصيحة والإلزام", titleEn: "Modals: Advice & Obligation",
        explainAr: "نستخدم should للنصيحة، must للإلزام القوي، وmight للاحتمال غير المؤكد.",
        explainEn: "Use should for advice, must for strong obligation, and might for possibility.",
        vocab: [
          { en: "deadline", ar: "موعد نهائي" }, { en: "policy", ar: "سياسة" }, { en: "attend", ar: "يحضر" }
        ],
        examples: [
          { en: "You should revise before the quiz.", ar: "يجب أن تراجع قبل الاختبار." },
          { en: "It might rain later today.", ar: "قد تمطر في وقت لاحق اليوم." }
        ],
        quiz: { q: "Students ___ bring their IDs.", opts: ["must", "might", "could to"], ans: 0 }
      },
      {
        id: "b1-connectors", level: "B1", audio: "",
        titleAr: "أدوات الربط والتباين والسبب", titleEn: "Linking Words & Contrast",
        explainAr: "نستخدم although/however للتناقض، وbecause/therefore للسبب والنتيجة لربط الأفكار بسلاسة.",
        explainEn: "Use although/however for contrast and because/therefore for cause and effect.",
        vocab: [
          { en: "although", ar: "رغم أن" }, { en: "therefore", ar: "لذلك" }, { en: "result", ar: "نتيجة" }
        ],
        examples: [
          { en: "Although it was hard, he finished.", ar: "رغم أنه كان صعبًا، أنهى المهمة." },
          { en: "She practiced daily; therefore, she improved.", ar: "تدربت يوميًا؛ لذلك تحسنت." }
        ],
        quiz: { q: "___ it was late, we kept reading.", opts: ["Although", "Because", "So"], ans: 0 }
      },
      {
        id: "b2-conditionals", level: "B2", audio: "",
        titleAr: "الحالات الشرطية والظروف", titleEn: "Conditionals & Adverbs",
        explainAr: "الظرف يصف الفعل غالبًا، والحالة الشرطية الثالثة تعبّر عن افتراض أو ندم في الماضي.",
        explainEn: "Adverbs modify verbs/clauses; third conditionals express past hypotheticals.",
        vocab: [
          { en: "accurately", ar: "بدقة" }, { en: "consequence", ar: "عاقبة" }, { en: "regret", ar: "ندم" }
        ],
        examples: [
          { en: "Please explain this clearly.", ar: "من فضلك اشرح هذا بوضوح." },
          { en: "If I had practiced more, I would have passed.", ar: "لو تدربت أكثر لكنت نجحت." }
        ],
        quiz: { q: "He answered the question ___.", opts: ["correct", "correctly", "correction"], ans: 1 }
      },
      {
        id: "b2-reported", level: "B2", audio: "",
        titleAr: "الكلام المنقول وتغير الأزمنة", titleEn: "Reported Speech & Tense Shift",
        explainAr: "عند نقل كلام في الماضي نرجع الزمن خطوة للخلف غالبًا ونعدّل الضمائر وظروف الزمان.",
        explainEn: "Backshift verb tenses in reported speech and adjust pronouns and time markers.",
        vocab: [
          { en: "mention", ar: "يذكر" }, { en: "confirm", ar: "يؤكد" }, { en: "claim", ar: "يفيد / يدّعي" }
        ],
        examples: [
          { en: "He said that he was ready.", ar: "قال إنه كان مستعدًا." },
          { en: "She asked if I had finished.", ar: "سألت إن كنت قد أنهيت." }
        ],
        quiz: { q: "Ali said he ___ busy then.", opts: ["is", "was", "will be"], ans: 1 }
      },
      {
        id: "b2-inversion", level: "B2", audio: "",
        titleAr: "القلب النحوي والتأكيد البلاغي", titleEn: "Inversion for Emphasis",
        explainAr: "عند البدء بعبارات مثل Not only أو Seldom نعكس ترتيب الفعل المساعد والفاعل للتأكيد.",
        explainEn: "Fronting negative adverbs like Not only or Seldom triggers auxiliary-subject inversion.",
        vocab: [
          { en: "seldom", ar: "نادرًا" }, { en: "emphasis", ar: "تأكيد" }, { en: "achievement", ar: "إنجاز" }
        ],
        examples: [
          { en: "Not only did she pass, she led the class.", ar: "لم تنجح فحسب، بل تصدرت الصف." },
          { en: "Seldom have I seen such effort.", ar: "نادرًا ما رأيت مثل هذا الجهد." }
        ],
        quiz: { q: "Not only ___ the task, he improved it.", opts: ["he finished", "did he finish", "finished he"], ans: 1 }
      }
    ]
  };
})();
