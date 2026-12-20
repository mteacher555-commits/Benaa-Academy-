window.BENAA_QURAN = [
  {
    id: 'fatiha',
    number: 1,
    nameAr: 'الفاتحة',
    nameEn: 'Al-Fatihah',
    versesCount: 7,
    audioUrl: 'https://server8.mp3quran.net/afs/001.mp3',
    summaryAr: 'أم الكتاب، وتُقرأ في كل ركعة، وتجمع الثناء على الله وطلب الهداية.',
    summaryEn: 'The Opening chapter recited in every prayer unit.',
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      'الرَّحْمَٰنِ الرَّحِيمِ',
      'مَالِكِ يَوْمِ الدِّينِ',
      'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
      'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
      'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ'
    ]
  },
  {
    id: 'ikhlas',
    number: 112,
    nameAr: 'الإخلاص',
    nameEn: 'Al-Ikhlas',
    versesCount: 4,
    audioUrl: 'https://server8.mp3quran.net/afs/112.mp3',
    summaryAr: 'تعدل ثلث القرآن في المعنى، وتقرر توحيد الله وصفاته.',
    summaryEn: 'Affirms the absolute oneness of Allah.',
    verses: [
      'قُلْ هُوَ اللَّهُ أَحَدٌ',
      'اللَّهُ الصَّمَدُ',
      'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ'
    ]
  },
  {
    id: 'falaq',
    number: 113,
    nameAr: 'الفلق',
    nameEn: 'Al-Falaq',
    versesCount: 5,
    audioUrl: 'https://server8.mp3quran.net/afs/113.mp3',
    summaryAr: 'استعاذة برب الفلق من شر المخلوقات وما يطرأ في الليل والغاسق.',
    summaryEn: 'Seeking refuge in the Lord of daybreak.',
    verses: [
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
      'مِنْ شَرِّ مَا خَلَقَ',
      'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ',
      'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ'
    ]
  }
];

window.BENAA_QUIZZES = [
  {
    id: 'q1',
    section: 'quran',
    questionAr: 'كم عدد آيات سورة الفاتحة؟',
    questionEn: 'How many verses are in Surah Al-Fatihah?',
    options: ['5 آيات', '7 آيات', '9 آيات'],
    correctIndex: 1,
    points: 15
  },
  {
    id: 'q2',
    section: 'quran',
    questionAr: 'ما السورة التي تبدأ بـ «قُلْ هُوَ اللَّهُ أَحَدٌ»؟',
    questionEn: 'Which surah begins with "Qul huwa Allahu ahad"?',
    options: ['الفلق', 'الناس', 'الإخلاص'],
    correctIndex: 2,
    points: 15
  },
  {
    id: 'q3',
    section: 'general',
    questionAr: 'ما فائدة حفظ التقدّم محليًا في المتصفح (PWA)؟',
    questionEn: 'Why is local progress storage useful in a PWA?',
    options: [
      'متابعة الدروس والنقاط حتى عند ضعف الاتصال',
      'حذف الملفات تلقائيًا',
      'تعطيل اللغة العربية'
    ],
    correctIndex: 0,
    points: 10
  }
];
