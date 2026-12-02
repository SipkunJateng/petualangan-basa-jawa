export interface JavaneseQuizOption {
  textJawa: string;
  textIndo?: string;
  isCorrect: boolean;
}

export interface JavaneseQuizQuestion {
  id: string;
  category: 'aksara' | 'unggah_ungguh' | 'pasar_hitung';
  speaker: string;
  speakerRole: string;
  title: string;
  levelBadge?: string;
  promptJawa: string;
  promptIndo: string;
  aksaraDisplay?: string; // Unicode Aksara Jawa
  aksaraLatin?: string;   // Latin transliteration with blank or hint
  options: JavaneseQuizOption[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
  points: number;
}

export interface ShoppingItem {
  id: 'gula' | 'endhog' | 'lenga';
  nameJawa: string;
  nameIndo: string;
  pricePerUnit: number;
  quantityStr: string;
  totalPrice: number;
  merchantName: string;
  collected: boolean;
  paid: boolean;
}

// =========================================================================
// SHUFFLE & RANDOMIZATION UTILITIES (ACAK SOAL & PILIHAN JAWABAN)
// =========================================================================

/**
 * Standard Fisher-Yates array shuffler
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deep-clones a question and shuffles its answer options while preserving correctness.
 * If targetCorrectIndex is specified, places the correct answer at that slot and shuffles
 * all distractors around it so correct letters (A/B/C/D) never cluster or repeat predictably.
 */
export function prepareShuffledQuestion<T extends JavaneseQuizQuestion>(
  q: T,
  targetCorrectIndex?: number
): T {
  const clonedOptions = q.options.map(opt => ({ ...opt }));
  if (
    typeof targetCorrectIndex === 'number' &&
    targetCorrectIndex >= 0 &&
    targetCorrectIndex < clonedOptions.length
  ) {
    const correctIdx = clonedOptions.findIndex(opt => opt.isCorrect);
    if (correctIdx !== -1) {
      const [correctOpt] = clonedOptions.splice(correctIdx, 1);
      const shuffledDistractors = shuffleArray(clonedOptions);
      shuffledDistractors.splice(targetCorrectIndex, 0, correctOpt);
      return {
        ...q,
        options: shuffledDistractors
      };
    }
  }
  return {
    ...q,
    options: shuffleArray(clonedOptions)
  };
}

// =========================================================================
// 1. QUESTION POOL: AREA SEKOLAH (TINGKAT SMA / SMK)
// Materi: Aksara Murda, Aksara Swara, Aksara Rekan, Sandhangan Mandaswara,
// Paugeran Macapat (Pocung & Pangkur), Pasangan Kompleks, Paribasan Filosofis.
// =========================================================================

export const SEKOLAH_QUESTION_POOL: JavaneseQuizQuestion[] = [
  {
    id: 'sma_aksara_murda',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Aksara Murda (Pakurmatan)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Aksara Murda dipungunakake kagem pakurmatan kayata nyerat asma tokoh, gelar, lan papan panggonan. Cacahipun aksara Murda wonten pira lan punapa kemawon wujudipun?',
    promptIndo: 'Aksara Murda digunakan untuk kehormatan seperti menulis nama tokoh, gelar, dan nama tempat. Berapa jumlah aksara Murda dan apa saja aksaranya?',
    aksaraDisplay: 'ꦟ  ꦑ  ꦡ  ꦯ  ꦦ  ꦚ  ꦓ  ꦨ',
    aksaraLatin: 'Na, Ka, Ta, Sa, Pa, Nya, Ga, Ba (Aksara Murda)',
    options: [
      {
        textJawa: 'Wonten 8 aksara: Na (ꦟ), Ka (ꦑ), Ta (ꦡ), Sa (ꦯ), Pa (ꦦ), Nya (ꦚ), Ga (ꦓ), Ba (ꦨ)',
        textIndo: 'Ada 8 aksara: Na, Ka, Ta, Sa, Pa, Nya, Ga, Ba (Kaidah baku aksara Murda)',
        isCorrect: true
      },
      {
        textJawa: 'Wonten 5 aksara: A (ꦄ), I (ꦆ), U (ꦈ), E (ꦌ), O (ꦎ)',
        textIndo: 'Ada 5 aksara: A, I, U, E, O (Salah, itu adalah Aksara Swara)',
        isCorrect: false
      },
      {
        textJawa: 'Wonten 20 aksara carakan nglegena sedaya saged dados aksara Murda',
        textIndo: 'Ada 20 aksara, semua carakan nglegena bisa jadi aksara murda (Salah)',
        isCorrect: false
      },
      {
        textJawa: 'Wonten 10 aksara: Ka, Ta, Sa, Pa, Ba, Ga, Nya, Na, Ma, lan Dha',
        textIndo: 'Ada 10 aksara termasuk Ma dan Dha (Salah, Ma dan Dha tidak memiliki aksara Murda)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Leres sanget! Aksara Murda wonten 8 (Na, Ka, Ta, Sa, Pa, Nya, Ga, Ba) dipungunakake kagem asma tokoh pakurmatan, gelar, lan papan panggonan.',
    feedbackIncorrect: 'Dereng leres. Aksara Murda menika namung wonten 8 (Na, Ka, Ta, Sa, Pa, Nya, Ga, Ba). Dene aksara A, I, U, E, O menika aksara Swara.',
    points: 10
  },
  {
    id: 'sma_aksara_swara',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Aksara Swara (Vokal Mardika)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Aksara Swara (ꦄ ꦆ ꦈ ꦌ ꦎ) dipungunakake kagem nyerat tembung serapan basa manca ingkang diwiwiti vokal swara mardika. Pundi paugeran Aksara Swara ingkang leres miturut paramasastra?',
    promptIndo: 'Aksara Swara digunakan untuk menulis kata serapan bahasa asing yang diawali huruf vokal mandiri. Manakah kaidah Aksara Swara yang benar menurut tata bahasa?',
    aksaraDisplay: 'ꦄ  ꦆ  ꦈ  ꦌ  ꦎ',
    aksaraLatin: 'A - I - U - E - O (Aksara Swara)',
    options: [
      {
        textJawa: 'Aksara Swara ora kena dadi pasangan lan ora kena diwenehi sandhangan swara',
        textIndo: 'Aksara Swara tidak dapat dijadikan pasangan dan tidak dapat diberi sandhangan swara',
        isCorrect: true
      },
      {
        textJawa: 'Aksara Swara kudu tansah diparingi pangkon ( ꧀ ) ing pungkasan ukara',
        textIndo: 'Aksara Swara harus selalu diberi tanda pangkon di akhir kalimat',
        isCorrect: false
      },
      {
        textJawa: 'Aksara Swara saged dados pasangan kagem mateni aksara ing sangajengipun',
        textIndo: 'Aksara Swara dapat menjadi pasangan untuk mematikan aksara di depannya',
        isCorrect: false
      },
      {
        textJawa: 'Aksara Swara namung kenging dipunginaaken ing tengahing tembung kanthi sandhangan wulu lan suku',
        textIndo: 'Aksara Swara hanya boleh dipakai di tengah kata dengan sandhangan wulu dan suku',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Pinter sanget! Paugeran baku paramasastra SMA/SMK nyatakake aksara Swara ora kena dadi pasangan lan ora kena diparingi sandhangan swara.',
    feedbackIncorrect: 'Dereng trep. Aksara Swara menika wujud swara mardika, dados mboten saged dipundadosaken pasangan lan mboten saged diparingi sandhangan swara.',
    points: 10
  },
  {
    id: 'sma_aksara_rekan',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Aksara Rekan (Serapan Basa Arab)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Ing pasinaon basa Jawa SMA/SMK, aksara Rekan dipungunakake kagem nyerat tembung serapan basa manca/Arab. Tembung "Zakat" (ꦗ꦳ꦏꦠ꧀) migunakake aksara rekan apa?',
    promptIndo: 'Dalam materi SMA/SMK, aksara Rekan digunakan untuk menulis kata serapan bahasa Arab. Kata "Zakat" menggunakan aksara rekan apa?',
    aksaraDisplay: 'ꦗ꦳ꦏꦠ꧀',
    aksaraLatin: 'Za - ka - t -> "Zakat"',
    options: [
      {
        textJawa: 'Aksara Ja kanthi cecak telu ing dhuwure ( ꦗ꦳ ) minangka konsonan /Za/',
        textIndo: 'Aksara Ja dengan tanda cecak telu di atasnya ( ꦗ꦳ ) untuk bunyi konsonan /Za/',
        isCorrect: true
      },
      {
        textJawa: 'Aksara Ka kanthi cecak telu ing dhuwure ( ꦏ꦳ ) minangka konsonan /Kha/',
        textIndo: 'Aksara Ka dengan tanda cecak telu di atasnya ( ꦏ꦳ ) untuk konsonan /Kha/',
        isCorrect: false
      },
      {
        textJawa: 'Aksara Pa kanthi cecak telu ing dhuwure ( ꦥ꦳ ) minangka konsonan /Fa/Va/',
        textIndo: 'Aksara Pa dengan tanda cecak telu di atasnya ( ꦥ꦳ ) untuk konsonan /Fa/Va/',
        isCorrect: false
      },
      {
        textJawa: 'Aksara Da kanthi cecak telu ing dhuwure ( ꦢ꦳ ) minangka konsonan /Dza/',
        textIndo: 'Aksara Da dengan tanda cecak telu di atasnya ( ꦢ꦳ ) untuk konsonan /Dza/',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Bener lan trep! Aksara Ja diparingi cecak telu ing dhuwure ( ꦗ꦳ ) ngasilake swara /Za/, kayata ing tembung zakat, zaman, lan ziarah.',
    feedbackIncorrect: 'Dereng leres. Kanggo ngasilake swara /Za/, aksara nglegena Ja diparingi cecak telu ing dhuwure ( ꦗ꦳ ).',
    points: 10
  },
  {
    id: 'sma_sandhangan_mandaswara',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Sandhangan Mandaswara / Wyanjana',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Gatekna tembung "Kridha" (ꦏꦿꦶꦝ) lan "Kreteg" (ꦏꦽꦠꦼꦒ꧀). Apa bedane panganggoning sandhangan Cakra ( ꦿ ) lan Keret ( ꦽ )?',
    promptIndo: 'Perhatikan kata "Kridha" dan "Kreteg". Apa perbedaan fungsi sandhangan Cakra dan Keret?',
    aksaraDisplay: 'ꦏꦿꦶꦝ  —  ꦏꦽꦠꦼꦒ꧀',
    aksaraLatin: 'Kri-dha (Cakra + Wulu) vs Kre-teg (Keret)',
    options: [
      {
        textJawa: 'Cakra ( ꦿ ) kanggo seselan /ra/, dene Keret ( ꦽ ) kanggo seselan /re/ minangka gantine cakra kasandhang pepet',
        textIndo: 'Cakra untuk sisipan konsonan /ra/, sedangkan Keret untuk /re/ sebagai pengganti cakra yang diberi pepet',
        isCorrect: true
      },
      {
        textJawa: 'Cakra kanggo seselan /ya/, dene Keret kanggo seselan /la/',
        textIndo: 'Cakra untuk sisipan /ya/, sedangkan Keret untuk sisipan /la/',
        isCorrect: false
      },
      {
        textJawa: 'Kalorone padha wae lan mung beda carane nulis ing wiwitan utawa pungkasan tembung',
        textIndo: 'Keduanya sama saja dan hanya berbeda letak di awal atau akhir kata',
        isCorrect: false
      },
      {
        textJawa: 'Cakra ( ꦿ ) kanggo seselan /re/ kanthi swara pepet, dene Keret ( ꦽ ) kanggo seselan /ra/ ing wanda pungkasan',
        textIndo: 'Cakra untuk sisipan /re/ dengan pepet, sedangkan Keret untuk sisipan /ra/ di suku kata akhir',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Saestu pinter! Keret ( ꦽ ) menika sandhangan mligi minangka gantine cakra kasandhang pepet kagem ngasilake swara /re/.',
    feedbackIncorrect: 'Dereng trep. Cakra menika seselan /ra/, dene keret menika gantine cakra kasandhang pepet kagem swara /re/.',
    points: 10
  },
  {
    id: 'sma_macapat_pocung',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Tembang Macapat Pocung',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Tembang Pocung minangka salah siji tembang macapat ing kurikulum Basa Jawa SMA/SMK. Kepriye paugeran guru gatra, guru wilangan, lan guru lagune?',
    promptIndo: 'Tembang Pocung merupakan salah satu tembang macapat pada kurikulum SMA/SMK. Bagaimana aturan guru gatra, guru wilangan, dan guru lagunya?',
    aksaraDisplay: 'ꦥꦺꦴꦕꦸꦁ',
    aksaraLatin: 'Guru gatra 4: 12u, 6a, 8i, 12a',
    options: [
      {
        textJawa: '4 gatra kanthi paugeran: 12u, 6a, 8i, 12a',
        textIndo: '4 baris dengan ketentuan guru wilangan & lagu: 12u, 6a, 8i, 12a',
        isCorrect: true
      },
      {
        textJawa: '7 gatra kanthi paugeran: 8a, 11i, 8u, 7a, 12u, 8a, 8i',
        textIndo: '7 baris dengan ketentuan: 8a, 11i, 8u, 7a, 12u, 8a, 8i (Paugeran Pangkur)',
        isCorrect: false
      },
      {
        textJawa: '9 gatra kanthi paugeran: 8a, 8i, 8a, 8i, 7i, 8u, 7a, 8i, 12a',
        textIndo: '9 baris dengan ketentuan: 8a, 8i, 8a, 8i, 7i, 8u, 7a, 8i, 12a (Paugeran Sinom)',
        isCorrect: false
      },
      {
        textJawa: '4 gatra kanthi paugeran: 12u, 8a, 6i, 12a',
        textIndo: '4 baris dengan ketentuan guru wilangan & lagu: 12u, 8a, 6i, 12a (Urutan wilangan tertukar)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Leres sanget! Paugeran tembang Pocung yaiku 4 gatra (12u, 6a, 8i, 12a), nduweni watak greget, guyon, cangkriman, sarta pitedah.',
    feedbackIncorrect: 'Kurang trep. Tembang Pocung menika cacahe wonten 4 gatra kanthi paugeran 12u, 6a, 8i, 12a.',
    points: 10
  },
  {
    id: 'sma_macapat_pangkur',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Tembang Macapat Pangkur',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Tembang Pangkur ing serat Wedhatama ngemot pitutur luhur tumrap para mudha. Pira cacahe guru gatra ing tembang Pangkur, lan kepriye watake?',
    promptIndo: 'Tembang Pangkur dalam serat Wedhatama memuat nasihat luhur bagi generasi muda. Berapa jumlah guru gatra pada tembang Pangkur, dan bagaimana wataknya?',
    aksaraDisplay: 'ꦥꦁꦏꦸꦂ',
    aksaraLatin: 'Pangkur: 7 gatra (8a, 11i, 8u, 7a, 12u, 8a, 8i)',
    options: [
      {
        textJawa: '7 gatra (8a, 11i, 8u, 7a, 12u, 8a, 8i), watake gagah, kuwat, lan aweh pitutur luhur',
        textIndo: '7 baris (8a, 11i, 8u, 7a, 12u, 8a, 8i), berwatak gagah, tegas, dan memberi nasihat luhur',
        isCorrect: true
      },
      {
        textJawa: '4 gatra (12u, 6a, 8i, 12a), watake mung kagem gegojegan lan guyonan santai',
        textIndo: '4 baris (12u, 6a, 8i, 12a), berwatak guyonan santai semata',
        isCorrect: false
      },
      {
        textJawa: '10 gatra (10i, 10a, 8e, 7u, 9i, 7a, 6u, 8a, 12i, 7a), watake luwes lan manis',
        textIndo: '10 baris (Dhandhanggula), berwatak luwes dan manis',
        isCorrect: false
      },
      {
        textJawa: '6 gatra (8u, 8i, 8a, 8i, 8a, 8i), watake seneng asih lan tresna asih',
        textIndo: '6 baris (Kinanthi), berwatak penuh kasih dan nasihat lembut',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Jos gandhos! Tembang Pangkur wonten 7 gatra kanthi watak gagah, tegas, sarta ngemot pitutur luhur babagan budi pekerti ing Serat Wedhatama.',
    feedbackIncorrect: 'Dereng leres. Tembang Pangkur menika wonten 7 gatra kanthi paugeran 8a, 11i, 8u, 7a, 12u, 8a, 8i.',
    points: 10
  },
  {
    id: 'sma_pasangan_kompleks',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Pasangan Aksara Jawa Kompleks',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Gatekna ukara "mangan sate" (ꦩꦔꦤ꧀ꦱꦠꦺ). Kena apa aksara "Na" (ꦤ) ing tengah ukara ora dipangkon ( ꧀ ) kanthi langsung?',
    promptIndo: 'Perhatikan kalimat "mangan sate". Mengapa aksara "Na" di tengah kalimat tidak diberi tanda pangkon secara langsung?',
    aksaraDisplay: 'ꦩꦔꦤ꧀ꦱꦠꦺ',
    aksaraLatin: 'Ma - ngan - sa - te -> "mangan sate"',
    options: [
      {
        textJawa: 'Pangkon mung dipungunakake ing pungkasan ukara; ing tengah ukara sigeg kasambung pasangan ( ꧀ꦱ )',
        textIndo: 'Pangkon hanya digunakan di akhir kalimat; di tengah kalimat konsonan mati disambung oleh pasangan',
        isCorrect: true
      },
      {
        textJawa: 'Aksara Na kasebut pancen luput panulise lan kudu diwenehi sandhangan cecak',
        textIndo: 'Aksara Na tersebut salah penulisan dan seharusnya menggunakan sandhangan cecak',
        isCorrect: false
      },
      {
        textJawa: 'Pangkon babar blas ora kena digunakake ing kabeh panulisan aksara Jawa',
        textIndo: 'Pangkon sama sekali tidak boleh digunakan dalam penulisan aksara Jawa mana pun',
        isCorrect: false
      },
      {
        textJawa: 'Aksara Na ing tengah ukara kudu diparingi sandhangan layar ( ꦂ ) supaya ora mateni aksara Sa',
        textIndo: 'Aksara Na di tengah kalimat harus diberi sandhangan layar agar tidak mematikan aksara Sa',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Pinter sanget! Paugeran baku aksara Jawa, tandha pangkon namung wonten pungkasan ukara/pada, dene ing tengah ukara migunakake pasangan aksara sabanjure.',
    feedbackIncorrect: 'Dereng trep. Ing tengah ukara, aksara mati (sigeg) dipunpateni kanthi masang pasangan aksara candhake, mboten ngangge pangkon.',
    points: 10
  },
  {
    id: 'sma_paribasan_filosofi',
    category: 'aksara',
    speaker: 'Pak Guru Budi',
    speakerRole: 'Guru Basa Jawa SMA/SMK',
    title: 'Materi SMA/SMK: Filosofi Paribasan Jawa',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Paribasan Jawa "Jer basuki mawa beya" (ꦗꦼꦂꦧꦱꦸꦏꦶꦩꦮꦧꦺꦪ) ngemu piwulang luhur apa tumrap para siswa SMK/SMA?',
    promptIndo: 'Peribahasa Jawa "Jer basuki mawa beya" mengandung ajaran luhur apa bagi para siswa SMK/SMA?',
    aksaraDisplay: 'ꦗꦼꦂꦧꦱꦸꦏꦶꦩꦮꦧꦺꦪ',
    aksaraLatin: 'Jer ba - su - ki ma - wa be - ya',
    options: [
      {
        textJawa: 'Saben gegayuhan, kasuksesan, lan kamulyan urip iku mbutuhake pangorbanan, ragad, lan ikhtiar nyambut gawe',
        textIndo: 'Setiap cita-cita, kesuksesan, dan kemuliaan hidup membutuhkan pengorbanan, biaya, dan kerja keras',
        isCorrect: true
      },
      {
        textJawa: 'Wong sing seneng tumindak goroh lan culika mesthi bakal nemu cilaka ing tembe',
        textIndo: 'Orang yang suka berbuat bohong dan curang pasti akan celaka di kemudian hari',
        isCorrect: false
      },
      {
        textJawa: 'Wong tuwa sing njaluk piwulang lan pitutur marang wong sing luwih enom',
        textIndo: 'Orang tua yang meminta petuah atau nasihat kepada orang yang lebih muda',
        isCorrect: false
      },
      {
        textJawa: 'Wong sing ngandelake kakuwatan, kaluhuran, lan kapinterane dhewe tanpa gelem ngrungokake wong liya',
        textIndo: 'Orang yang menyombongkan kekuatan, derajat, dan kepandaiannya sendiri (Adigang adigung adiguna)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Luhur sanget maknane! "Jer basuki mawa beya" tegese kabeh cita-cita lan kasuksesan kudu direngkuh kanthi pangorbanan sarta ikhtiar sing tumemen.',
    feedbackIncorrect: 'Kurang trep. "Jer basuki mawa beya" ngemu teges samubarang gegayuhan mbutuhake pambudidaya, pangorbanan, lan ragad.',
    points: 10
  }
];

// =========================================================================
// 2. QUESTION POOL: AREA RUMAH (UNGGAH-UNGGUH BASA JAWA SMA / SMK)
// Materi: Krama Alus Pamit PKL/Sekolah, Tataran Tembung 'Dhahar' vs 'Nedha',
// Laporan Tugas Proyek, Nyuwun Pangapunten, Ngaturake Unjukan kagem Ibu.
// =========================================================================

export const RUMAH_QUESTION_POOL: JavaneseQuizQuestion[] = [
  {
    id: 'sma_rumah_pamit_pkl',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 1: Pamit Bidhal Sekolah / PKL',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Nalika badhe bidhal sekolah utawi magang industri (PKL), kepriye atur pamitanmu marang Ibu nggunakake Basa Krama Alus ingkang leres?',
    promptIndo: 'Ketika hendak berangkat sekolah atau PKL industri, bagaimana tuturan pamit kepada Ibu menggunakan Bahasa Krama Alus yang benar?',
    options: [
      {
        textJawa: 'Ibu, kula nyuwun pamit saha nyuwun donga pangestu badhe bidhal sekolah / magang PKL.',
        textIndo: 'Ibu, saya minta pamit serta memohon doa restu hendak berangkat sekolah / magang PKL. (Krama Alus trep)',
        isCorrect: true
      },
      {
        textJawa: 'Kula tindak sekolah rumiyin nggih Bu, panjenengan mang mangsak wonten pawon kemawon.',
        textIndo: 'Saya berangkat sekolah dulu ya Bu... (Salah kaprah: kata "tindak" tidak boleh untuk diri sendiri)',
        isCorrect: false
      },
      {
        textJawa: 'Aku mangkat dhisik ya Bu menyang sekolah, aja lali dhuwit sanguku tambahana.',
        textIndo: 'Aku berangkat dulu ya Bu ke sekolah, jangan lupa uang sakuku ditambahi. (Ngoko lugu kurang sopan)',
        isCorrect: false
      },
      {
        textJawa: 'Ibu, kula badhe kesah dhateng sekolah rumiyin, mangke siyang kula kondur jam kalih.',
        textIndo: 'Ibu, saya hendak pergi ke sekolah dulu, nanti siang saya pulang jam dua. (Salah kaprah: "kondur" bukan untuk diri sendiri)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Matur nuwun Le, pinter banget unggah-ungguh basamu. Ibu tansah paring donga pangestu kagem kasuksesan pasinaon lan praktikmu.',
    feedbackIncorrect: 'Kurang trep. Menawa matur pamit marang Ibu nggunakake tembung "bidhal" kagem awake dhewe lan "nyuwun donga pangestu" kanthi krama alus.',
    points: 10
  },
  {
    id: 'sma_rumah_dhahar_nedha',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 2: Tataran Tembung "Dhahar" vs "Nedha"',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Ibu nawani dhahar: "Le, kowe wis mangan awan durung?" Kanggo mangsuli awake dhewe, tembung apa sing bener miturut paramasastra Jawa SMA/SMK?',
    promptIndo: 'Ibu menawarkan makan: "Nak, kamu sudah makan siang belum?" Untuk diri sendiri, kata apa yang benar sesuai aturan tata krama Jawa SMA/SMK?',
    options: [
      {
        textJawa: 'Dereng Bu, menawi makaten kula badhe wisuh rumiyin lajeng nedha.',
        textIndo: 'Belum Bu, kalau begitu saya mau cuci tangan dulu lalu makan. (Tembung "nedha" trep kagem awak dhewe)',
        isCorrect: true
      },
      {
        textJawa: 'Kula sampun dhahar wau Bu ing kantin sekolah sesarengan rencang-rencang.',
        textIndo: 'Saya sudah makan tadi Bu... (Salah kaprah: kata "dhahar" hanya untuk orang yang dihormati/ibu/guru)',
        isCorrect: false
      },
      {
        textJawa: 'Aku wis mangan mau Bu, wareg banget mangan ing warung kancaku.',
        textIndo: 'Aku sudah makan tadi Bu, kenyang sekali di warung temanku. (Ngoko lugu kurang prayoga kagem ibu)',
        isCorrect: false
      },
      {
        textJawa: 'Sampun Bu, wau kula sampun mangan sekul goreng wonten kantin sekolah.',
        textIndo: 'Sudah Bu, tadi saya sudah makan nasi goreng di kantin sekolah. (Campur krama dengan ngoko "mangan")',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Bagus banget! Siswa SMA/SMK pancen kudu mangerteni bedane "nedha" (kagem awake dhewe) lan "dhahar" (kagem wong tuwa utawa guru).',
    feedbackIncorrect: 'Durung trep. Tembung "dhahar" iku krama inggil mligi kagem wong sing diajeni (ibu/guru), dene awake dhewe nggunakake "nedha".',
    points: 10
  },
  {
    id: 'sma_rumah_laporan_tugas',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 3: Laporan Pasinaon & Tugas Praktik',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Ibu mundhut pirsa: "Le, kepriye pasinaonmu ing sekolah lan ana tugas proyek utawa PR sing kudu digarap ora?" Kepriye aturmu marang Ibu?',
    promptIndo: 'Ibu bertanya: "Nak, bagaimana pembelajaranmu di sekolah dan adakah tugas proyek yang harus dikerjakan?" Bagaimana tutur katamu kepada Ibu?',
    options: [
      {
        textJawa: 'Wonten Bu, kula dipunparingi tugas proyek nyerat aksara Jawa lan laporan praktik badhe kula rampungaken kanthi sae.',
        textIndo: 'Ada Bu, saya diberi tugas proyek menulis aksara Jawa dan laporan praktik akan saya selesaikan dengan baik.',
        isCorrect: true
      },
      {
        textJawa: 'Ana Bu nanging tugase angel banget gawe mumet, wegah aku nggarap tugas saka gurune.',
        textIndo: 'Ada Bu tapi tugasnya susah sekali bikin pusing, malas saya mengerjakan tugas dari gurunya.',
        isCorrect: false
      },
      {
        textJawa: 'Tugase wis tak pasrahne kancaku wae Bu, kareben beres tanpa kudu sinau.',
        textIndo: 'Tugasnya sudah kupasrahkan temanku saja Bu, biar beres tanpa harus belajar.',
        isCorrect: false
      },
      {
        textJawa: 'Wonten Bu, kula sampun ngasta tugas aksara Jawa nanging dereng kula garap amargi kesupen.',
        textIndo: 'Ada Bu, saya membawa tugas namun belum dikerjakan karena lupa (Salah kaprah "ngasta" untuk diri sendiri & kurang tanggung jawab)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Pinter temen Le. Tetep sregep lan nduweni rasa tanggung jawab luhur marang tugas pasinaonmu ya.',
    feedbackIncorrect: 'Kurang becik. Siswa SMA/SMK kudu nduweni rasa tanggung jawab lan matur marang wong tuwa kanthi basa krama ingkang prayoga.',
    points: 10
  },
  {
    id: 'sma_rumah_nyuwun_pangapunten',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 4: Nyuwun Pangapunten Telat Kondur',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Nalika telat bali menyang omah amarga ana rapat musyawarah OSIS utawa ekstrakurikuler, kepriye anggonmu nyuwun pangapunten marang Ibu?',
    promptIndo: 'Ketika terlambat pulang ke rumah karena musyawarah OSIS atau ekstrakurikuler, bagaimana caramu memohon maaf kepada Ibu?',
    options: [
      {
        textJawa: 'Nyuwun pangapunten ingkang kathah Bu, wau kula wangsul radi telat amargi wonten musyawarah kagiyatan OSIS ing sekolahan.',
        textIndo: 'Mohon maaf sebesar-besarnya Bu, tadi saya pulang agak terlambat karena ada musyawarah kegiatan OSIS di sekolah.',
        isCorrect: true
      },
      {
        textJawa: 'Kula ngapunten panjenengan Bu awit kula kondur telat.',
        textIndo: 'Saya memaafkan Ibu... (Salah kaprah: kata "ngapunten" artinya memaafkan orang lain)',
        isCorrect: false
      },
      {
        textJawa: 'Halah Bu, telat sedhela wae kok dadi rame, mau rak wis ngerti aku ana rapat.',
        textIndo: 'Halah Bu, telat sebentar saja dipermasalahkan, tadi kan sudah tahu ada rapat. (Kurang ajar)',
        isCorrect: false
      },
      {
        textJawa: 'Nyuwun pangapunten Bu, wau kula kondur telat amargi tasih ngentosi kanca ing sekolahan.',
        textIndo: 'Mohon maaf Bu, tadi saya pulang telat... (Salah kaprah: "kondur" adalah krama inggil untuk orang tua/guru, bukan diri sendiri)',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Ya Le, Ibu wis ngapura. Sing penting kowe tansah menehi kabar lan njaga kaslametan ana ing dalan.',
    feedbackIncorrect: 'Kurang trep. Atur nyuwun pangapunten marang wong tuwa kudu kanthi andhap asor lan tembung "nyuwun pangapunten", dudu "ngapunten panjenengan".',
    points: 10
  },
  {
    id: 'sma_rumah_atur_unjukan',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 5: Ngaturake Unjukan kagem Ibu',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Nalika mirsani Ibu katon sayah sawise makarya, kepriye anggonmu ngaturake unjukan wedang kanthi tatakrama ingkang sae?',
    promptIndo: 'Ketika melihat Ibu tampak lelah setelah beraktivitas, bagaimana caramu menyajikan minuman hangat dengan sopan santun?',
    options: [
      {
        textJawa: 'Mangga Ibu dipun unjuk rumiyin wedang jahe anget menika supados sariranipun kraos seger malih.',
        textIndo: 'Silakan Ibu diminum dulu minuman jahe hangat ini agar badannya terasa segar kembali. (Krama Alus)',
        isCorrect: true
      },
      {
        textJawa: 'Iki Bu ombenen wedangmu ben kowe ora ngeluh sayah wae.',
        textIndo: 'Ini Bu minum wedangmu biar tidak mengeluh capek terus. (Kasar)',
        isCorrect: false
      },
      {
        textJawa: 'Kula dhaharaken wedang niki kagem panjenengan Bu supados cepet mari.',
        textIndo: 'Saya makankan minuman ini... (Salah kaprah penggunaan tembung dhahar)',
        isCorrect: false
      },
      {
        textJawa: 'Mangga Ibu dipun ombe rumiyin wedang jahe menika supados mboten sayah.',
        textIndo: 'Silakan Ibu diminum dulu wedang jahe ini... (Kurang tepat: "ombe" bukan krama inggil untuk ibu, seharusnya "dipun unjuk")',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Matur nuwun sanget Le, bocah bekti marang wong tuwa mesthi bakal nemu katentreman lan kamulyan urip.',
    feedbackIncorrect: 'Kurang trep. Ngaturake unjukan marang wong tuwa nggunakake tembung "dipun unjuk" kanthi solah bawa ingkang santun.',
    points: 10
  },
  {
    id: 'sma_rumah_titipan_blanja',
    category: 'unggah_ungguh',
    speaker: 'Ibu',
    speakerRole: 'Ibu ing Dalem',
    title: 'Percakapan 6: Nyuwun Pirsa Titipan Belanja',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Sadurunge bidhal menyang pasar tradisional, kepriye anggonmu nyuwun pirsa babagan blanja titipane Ibu kanthi basa krama alus?',
    promptIndo: 'Sebelum berangkat ke pasar tradisional, bagaimana tutur katamu menanyakan titipan belanja Ibu dengan bahasa krama alus?',
    options: [
      {
        textJawa: 'Nyuwun sewu Ibu, punapa wonten titipan sembako sanesipun ingkang kedah kula pundhutaken wonten peken?',
        textIndo: 'Permisi Ibu, apakah ada titipan sembako lainnya yang harus saya belikan di pasar? (Krama Alus)',
        isCorrect: true
      },
      {
        textJawa: 'Bu, kowe arep nitip apa neng pasar, ndang omonga saiki mumpung aku durung mangkat.',
        textIndo: 'Bu, kamu mau titip apa di pasar, cepat katakan sekarang mumpung belum berangkat. (Kurang sopan)',
        isCorrect: false
      },
      {
        textJawa: 'Aku arep menyang pasar Bu, dhuwit blanjane endi tulung gek ndang wenehna.',
        textIndo: 'Aku mau ke pasar Bu, uang belanjanya mana tolong cepat berikan. (Kurang tatakrama)',
        isCorrect: false
      },
      {
        textJawa: 'Ibu, menapa panjenengan badhe tumbas punapa kemawon wonten peken supados kula aturi?',
        textIndo: 'Ibu, apakah ibu mau beli apa saja di pasar... (Kurang tepat memakai "tumbas" untuk ibu, seharusnya "mundhut")',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Pinter temen Le, aturmu alus lan ngerti tatakrama. Iki cathetan blanja lan dhuwit kagem tumbas sembako ing pasar ya.',
    feedbackIncorrect: 'Kurang prayoga. Matur marang Ibu kudu nggunakake Basa Krama Alus minangka wujud pakurmatan putra marang tiyang sepuh.',
    points: 10
  }
];

// =========================================================================
// 3. QUESTION POOL: AREA PASAR (TRANSAKSI & PITUNGAN BELANJA SMA / SMK)
// Materi: Pitungan Matematika Belanja Sembako, Kembalian Dhuwit (Susuk),
// Wilangan Basa Jawa Tradisional (Selawe, Seket, Satus Ewu, lsp).
// =========================================================================

export const PASAR_GULA_POOL: (JavaneseQuizQuestion & { itemKey: 'gula' })[] = [
  {
    id: 'sma_pasar_gula_1',
    itemKey: 'gula',
    category: 'pasar_hitung',
    speaker: 'Pak Slamet',
    speakerRole: 'Bakul Gula & Kelontong',
    title: 'Kios 1: Tumbas Gula & Sembako (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Pak Slamet: "Sugeng enjang Mas Siswa. Gula pasir super sak kilo regane patbelas ewu rupiah, sampeyan mundhut rong kilo. Sampeyan ugi nambah teh wangi sak bungkus regane pitung ewu rupiah. Sampeyan maringi dhuwit seket ewu rupiah. Pira dhuwit susuk wangsulane sing kudu dakaturake?"',
    promptIndo: 'Pak Slamet: "Selamat pagi Mas Siswa. Gula pasir super sekilo harganya empat belas ribu rupiah, kamu membeli dua kilo. Kamu juga menambah satu bungkus teh wangi seharga tujuh ribu rupiah. Kamu membayar dengan uang lima puluh ribu rupiah. Berapa uang kembalian yang harus kuberikan?"',
    options: [
      {
        textJawa: 'Limalas ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Rolikur ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Telung puluh lima ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Telulas ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Bener lan cermat sanget! Gula 2 kg (wolulikur ewu) ditambah teh (pitung ewu) totale telung puluh lima ewu rupiah. Dhuwit seket ewu dipunkirangi telung puluh lima ewu susuke limalas ewu rupiah.',
    feedbackIncorrect: 'Kurang trep Mas. Petungane: Gula 2 kg (wolulikur ewu) ditambah teh (pitung ewu) = telung puluh lima ewu. Seket ewu dipunkirangi telung puluh lima ewu susuke yaiku limalas ewu rupiah.',
    points: 10
  },
  {
    id: 'sma_pasar_gula_2',
    itemKey: 'gula',
    category: 'pasar_hitung',
    speaker: 'Pak Slamet',
    speakerRole: 'Bakul Gula & Kelontong',
    title: 'Kios 1: Tumbas Gula Pasir & Gula Jawa (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Pak Slamet: "Mas Siswa, gula pasir super sekilo regane pitulas ewu rupiah, sampeyan mundhut sekilo. Banjur sampeyan ugi mundhut gula jawa rong tangkep, regane saben tangkep wolung ewu rupiah. Sampeyan mbayar nganggo dhuwit seket ewu rupiah. Pira dhuwit susuk sing kudu dakbalekake?"',
    promptIndo: 'Pak Slamet: "Mas Siswa, gula pasir super sekilo harganya tujuh belas ribu rupiah, kamu beli satu kilo. Lalu kamu juga membeli dua gandeng gula jawa seharga delapan ribu rupiah per gandeng. Kamu membayar dengan uang lima puluh ribu rupiah. Berapa uang kembalian yang harus kukembalikan?"',
    options: [
      {
        textJawa: 'Pitulas ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Nemlas ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Telung puluh telu ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Limalas ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Pinter sanget! Gula pasir (pitulas ewu) ditambah rong tangkep gula jawa (nembelas ewu) totale telung puluh telu ewu rupiah. Seket ewu suda telung puluh telu ewu susuke pitulas ewu rupiah.',
    feedbackIncorrect: 'Dereng trep Mas. Total blanja yaiku telung puluh telu ewu rupiah (pitulas ewu + nembelas ewu). Seket ewu dipunkirangi telung puluh telu ewu susuke yaiku pitulas ewu rupiah.',
    points: 10
  }
];

export const PASAR_ENDHOG_POOL: (JavaneseQuizQuestion & { itemKey: 'endhog' })[] = [
  {
    id: 'sma_pasar_endhog_1',
    itemKey: 'endhog',
    category: 'pasar_hitung',
    speaker: 'Bu Darmi',
    speakerRole: 'Bakul Endhog Seger',
    title: 'Kios 2: Petungan Endhog & Gula (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Bu Darmi: "Mas, gula pasir sekilo regane patbelas ewu rupiah lan sampeyan tumbas rong kilo. Endhog pitik seger regane pitlikur ewu rupiah sak kilo lan sampeyan tumbas sak kilo. Sampeyan mbayar kabeh nganggo dhuwit satus ewu rupiah. Pira dhuwit susuk sing kudu dakbalekake marang sampeyan?"',
    promptIndo: 'Bu Darmi: "Mas, gula pasir sekilo harganya empat belas ribu rupiah dan kamu membeli dua kilo. Telur ayam segar harganya dua puluh tujuh ribu rupiah sekilo dan kamu membeli sekilo. Kamu membayar semuanya dengan uang seratus ribu rupiah. Berapa uang kembalian yang harus kukembalikan kepadamu?"',
    options: [
      {
        textJawa: 'Patang puluh lima ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Patang puluh ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Patang puluh telu ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Seket lima ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Leres lan cermat sanget! Total blanja seket lima ewu rupiah (wolulikur ewu + pitlikur ewu). Dhuwit satus ewu dipunkirangi seket lima ewu asil susuke patang puluh lima ewu rupiah.',
    feedbackIncorrect: 'Kurang teliti Mas. Total blanja yaiku seket lima ewu rupiah (gula wolulikur ewu + endhog pitlikur ewu). Satus ewu dipunkirangi seket lima ewu susuke yaiku patang puluh lima ewu rupiah.',
    points: 10
  },
  {
    id: 'sma_pasar_endhog_2',
    itemKey: 'endhog',
    category: 'pasar_hitung',
    speaker: 'Bu Darmi',
    speakerRole: 'Bakul Endhog Seger',
    title: 'Kios 2: Endhog Pitik & Endhog Asin (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Bu Darmi: "Mangga Mas Siswa, endhog pitik regane patlikur ewu rupiah sak kilo, sampeyan mundhut rong kilo. Ditambah endhog asin bebek telung iji, saben siji regane patang ewu rupiah. Sampeyan maringi dhuwit satus ewu rupiah. Pira gunggunge dhuwit susuk sing daktampakake?"',
    promptIndo: 'Bu Darmi: "Silakan Mas Siswa, telur ayam harganya dua puluh empat ribu rupiah sekilo, kamu membeli dua kilo. Ditambah telur asin bebek tiga butir, masing-masing empat ribu rupiah. Kamu memberikan uang seratus ribu rupiah. Berapa jumlah uang kembalian yang kuserahkan?"',
    options: [
      {
        textJawa: 'Patang puluh ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Telung puluh wolu ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Seket loro ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Patang puluh papat ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Leres sanget! Endhog 2 kg (patang puluh wolu ewu) ditambah telung endhog asin (rolas ewu) totale sewidak ewu rupiah. Dhuwit satus ewu suda sewidak ewu susuke patang puluh ewu rupiah.',
    feedbackIncorrect: 'Dereng leres. Total blanja sewidak ewu rupiah (patang puluh wolu ewu + rolas ewu). Dhuwit satus ewu dipunkirangi sewidak ewu asil susuke yaiku patang puluh ewu rupiah.',
    points: 10
  }
];

export const PASAR_LENGA_POOL: (JavaneseQuizQuestion & { itemKey: 'lenga' })[] = [
  {
    id: 'sma_pasar_lenga_1',
    itemKey: 'lenga',
    category: 'pasar_hitung',
    speaker: 'Pak Tejo',
    speakerRole: 'Bakul Lenga & Sembako',
    title: 'Kios 3: Rembugan Lenga & Glepung (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Pak Tejo: "Sugeng rawuh Mas Siswa. Rungokna kanthi permati ya: Lenga goreng sawotol regane wolulas ewu rupiah, sampeyan mundhut rong botol. Sampeyan ugi mundhut glepung terigu sak kilo regane sewelas ewu rupiah. Sampeyan mbayar nganggo dhuwit satus ewu rupiah. Pak Tejo ngendika: \'Iki Mas susukmu seket telu ewu rupiah\'. Miturut petunganmu, apa ngendikane Pak Tejo bener, utawa pira susuk sing saknyatane?"',
    promptIndo: 'Pak Tejo: "Selamat datang Mas Siswa. Dengarkan dengan saksama: Minyak goreng sebotol harganya delapan belas ribu rupiah, kamu beli dua botol. Kamu juga beli satu kilo tepung terigu seharga sebelas ribu rupiah. Kamu membayar dengan uang seratus ribu rupiah. Pak Tejo berkata: \'Ini Mas kembalianmu lima puluh tiga ribu rupiah\'. Menurut hitunganmu, apakah perkataan Pak Tejo benar, atau berapa kembalian yang sebenarnya?"',
    options: [
      {
        textJawa: 'Bener, susuk sing sakmesthine yaiku seket telu ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Kleru, susuk sing sakmesthine yaiku seket pitu ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Kleru, susuk sing sakmesthine yaiku patang puluh telu ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Kleru, susuk sing sakmesthine yaiku seket lima ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Lantip lan cermat sanget! Lenga 2 botol (telung puluh enem ewu) + glepung (sewelas ewu) = patang puluh pitu ewu rupiah. Satus ewu dipunkirangi patang puluh pitu ewu susuke trep seket telu ewu rupiah, mula ngendikane Pak Tejo bener.',
    feedbackIncorrect: 'Dereng leres. Total blanja patang puluh pitu ewu rupiah (telung puluh enem ewu + sewelas ewu). Satus ewu suda patang puluh pitu ewu susuke seket telu ewu rupiah, dados petungane Pak Tejo wis bener.',
    points: 10
  },
  {
    id: 'sma_pasar_lenga_2',
    itemKey: 'lenga',
    category: 'pasar_hitung',
    speaker: 'Pak Tejo',
    speakerRole: 'Bakul Lenga & Sembako',
    title: 'Kios 3: Pitungan Lenga & Kecap (Level SMA/SMK)',
    levelBadge: 'SMA/SMK',
    promptJawa: 'Pak Tejo: "Mas Siswa, lenga goreng sawotol regane patlikur ewu rupiah, sampeyan mundhut rong botol. Sampeyan ugi mundhut kecap manis sak botol regane patbelas ewu rupiah. Sampeyan maringi dhuwit rong lembar seket ewuan. Pira dhuwit susuk sing kudu daktampakake marang sampeyan?"',
    promptIndo: 'Pak Tejo: "Mas Siswa, minyak goreng sebotol harganya dua puluh empat ribu rupiah, kamu membeli dua botol. Kamu juga membeli satu botol kecap manis seharga empat belas ribu rupiah. Kamu memberikan dua lembar uang lima puluh ribuan. Berapa uang kembalian yang harus kuserahkan kepadamu?"',
    options: [
      {
        textJawa: 'Telung puluh wolu ewu rupiah',
        isCorrect: true
      },
      {
        textJawa: 'Patang puluh loro ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Telung puluh loro ewu rupiah',
        isCorrect: false
      },
      {
        textJawa: 'Telung puluh enem ewu rupiah',
        isCorrect: false
      }
    ],
    feedbackCorrect: 'Bener lan titis sanget! Lenga (patang puluh wolu ewu) ditambah kecap (patbelas ewu) gunggunge sewidak loro ewu rupiah. Rong lembar seket ewu (satus ewu) kalong sewidak loro ewu susuke telung puluh wolu ewu rupiah.',
    feedbackIncorrect: 'Kurang cermat Mas. Total blanja sewidak loro ewu rupiah (patang puluh wolu ewu + patbelas ewu). Satus ewu dipunkirangi sewidak loro ewu susuke yaiku telung puluh wolu ewu rupiah.',
    points: 10
  }
];

export const PASAR_TRANSACTION_POOL: (JavaneseQuizQuestion & { itemKey: 'gula' | 'endhog' | 'lenga' })[] = [
  ...PASAR_GULA_POOL,
  ...PASAR_ENDHOG_POOL,
  ...PASAR_LENGA_POOL
];

// Shopping List representation for Market Quest
export const INITIAL_SHOPPING_LIST: ShoppingItem[] = [
  {
    id: 'gula',
    nameJawa: 'Gula Pasir Super',
    nameIndo: 'Gula Pasir Super',
    pricePerUnit: 14000,
    quantityStr: '2 Kilogram',
    totalPrice: 28000,
    merchantName: 'Pak Slamet (Kios Gula)',
    collected: false,
    paid: false
  },
  {
    id: 'endhog',
    nameJawa: 'Endhog Pitik Seger',
    nameIndo: 'Telur Ayam Segar',
    pricePerUnit: 27000,
    quantityStr: '1 Kilogram',
    totalPrice: 27000,
    merchantName: 'Bu Darmi (Kios Endhog)',
    collected: false,
    paid: false
  },
  {
    id: 'lenga',
    nameJawa: 'Lenga Goreng Sawotol',
    nameIndo: 'Minyak Goreng Botol',
    pricePerUnit: 18000,
    quantityStr: '2 Botol',
    totalPrice: 36000,
    merchantName: 'Pak Tejo (Kios Lenga)',
    collected: false,
    paid: false
  }
];

// =========================================================================
// FACTORY FUNCTIONS FOR RANDOMIZED SESSIONS (ACAK SOAL & JAWABAN)
// =========================================================================

/**
 * Returns a randomized set of SMA/SMK questions for Sekolah area with shuffled options
 * distributed evenly across A, B, C, and D so answers never repeat predictably.
 */
export function getRandomizedSekolahQuestions(count: number = 4): JavaneseQuizQuestion[] {
  const shuffledPool = shuffleArray(SEKOLAH_QUESTION_POOL);
  const selected = shuffledPool.slice(0, Math.min(count, shuffledPool.length));
  const slotCycle = shuffleArray([0, 1, 2, 3]);
  return selected.map((q, idx) => {
    const targetSlot = slotCycle[idx % slotCycle.length];
    const prepared = prepareShuffledQuestion(q, targetSlot);
    return {
      ...prepared,
      title: `Soal ${idx + 1}: ${prepared.title.replace(/^Materi SMA\/SMK:\s*/, '')}`
    };
  });
}

/**
 * Returns a randomized set of SMA/SMK questions for Rumah area with shuffled options
 * distributed across distinct A, B, C, D positions.
 */
export function getRandomizedRumahQuestions(count: number = 3): JavaneseQuizQuestion[] {
  const shuffledPool = shuffleArray(RUMAH_QUESTION_POOL);
  const selected = shuffledPool.slice(0, Math.min(count, shuffledPool.length));
  const slotCycle = shuffleArray([0, 1, 2, 3]);
  return selected.map((q, idx) => {
    const targetSlot = slotCycle[idx % slotCycle.length];
    const prepared = prepareShuffledQuestion(q, targetSlot);
    return {
      ...prepared,
      title: `Percakapan ${idx + 1}: ${prepared.title.replace(/^Percakapan \d+:\s*/, '')}`
    };
  });
}

/**
 * Returns market transactions with randomized questions per merchant and shuffled answer choices
 * placed in distinct random A/B/C/D positions.
 */
export function getRandomizedPasarTransactions(): (JavaneseQuizQuestion & { itemKey: 'gula' | 'endhog' | 'lenga' })[] {
  const chosenGula = shuffleArray(PASAR_GULA_POOL)[0];
  const chosenEndhog = shuffleArray(PASAR_ENDHOG_POOL)[0];
  const chosenLenga = shuffleArray(PASAR_LENGA_POOL)[0];
  const slotCycle = shuffleArray([0, 1, 2, 3]);

  return [
    { ...prepareShuffledQuestion(chosenGula, slotCycle[0]), itemKey: 'gula' },
    { ...prepareShuffledQuestion(chosenEndhog, slotCycle[1]), itemKey: 'endhog' },
    { ...prepareShuffledQuestion(chosenLenga, slotCycle[2]), itemKey: 'lenga' }
  ];
}

// Backwards-compatible exported arrays (dynamically initialized with randomized order & options)
export const SEKOLAH_QUESTIONS: JavaneseQuizQuestion[] = getRandomizedSekolahQuestions(4);
export const RUMAH_QUESTIONS: JavaneseQuizQuestion[] = getRandomizedRumahQuestions(3);
export const PASAR_TRANSACTIONS = getRandomizedPasarTransactions();
