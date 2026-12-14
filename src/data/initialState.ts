import type {
  CaptionGenerationResult,
  GroundingLink,
  SavedDraftItem,
} from '../types.ts';

export const INITIAL_CARE_RESULT: CaptionGenerationResult = {
  category: 'Desert Puppy Rescue',
  emotionalAnchor: 'Abandoned crate with homeless note turned into safe harbor',
  hookMechanism: 'Sensory discovery & visceral human reaction',
  payoff: 'Six safe puppies thriving and awaiting loving homes',
  rewriteTriggered: false,
  titleLines: [
    'SIX PUPS IN A CRATE',
    'AND A NOTE ON TOP',
    'WHAT IT SAID INSIDE',
  ],
  factModule: {
    originalChannel: 'The Dodo & C.A.R.E. Sanctuary',
    conflicts: [],
    userMustVerify: [],
    statusLedger: {
      outcomeStatus: 'FOSTER_TO_ADOPT',
      fosterStatus: 'Safe in sanctuary care',
      adoptionStatus: 'Pending vaccinations and spay/neuter before adoption opens',
      medicalPending: 'Vaccinations, spay/neuter, microchipping',
      summary: 'Puppies are safe, healthy, and thriving; adoption opens once medical protocol completes.',
      adoptionComplete: false,
    },
    quotes: [
      {
        id: 'Q1',
        text: 'To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.',
        speaker: 'Handwritten note left on crate',
        source: 'C.A.R.E. Sanctuary / The Dodo',
        verifiedVerbatim: true,
        confidence: 'A',
      },
      {
        id: 'Q2',
        text: 'What began as a sad and uncertain situation has turned into a hopeful one.',
        speaker: 'Maria P., manager and president of C.A.R.E. Sanctuary',
        source: 'C.A.R.E. Sanctuary / The Dodo',
        verifiedVerbatim: true,
        confidence: 'A',
      },
      {
        id: 'Q3',
        text: 'They are safe, loved and enjoying all the care and attention every puppy deserves while they wait for their forever families.',
        speaker: 'Maria P., manager and president',
        source: 'C.A.R.E. Sanctuary / The Dodo',
        verifiedVerbatim: true,
        confidence: 'A',
      },
    ],
    ledger: [
      {
        id: 'F1',
        field: 'Puppies Count',
        claim: 'Six puppies crammed inside a crate in the driveway',
        source: 'C.A.R.E. Sanctuary',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F2',
        field: 'Time Left',
        claim: 'Left overnight without food or water',
        source: 'The Dodo / C.A.R.E. Sanctuary',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F3',
        field: 'Finder Note',
        claim: 'Found abandoned in desert a week earlier by homeless individual',
        source: 'Driveway note',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F4',
        field: 'Breed & Age',
        claim: 'Around 3 months old, appear to be Malinois and German shepherd mixes',
        source: 'C.A.R.E. Sanctuary staff',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F5',
        field: 'Current Medical Status',
        claim: 'Thriving; preparing for vaccinations, spay/neuter, and microchips',
        source: 'C.A.R.E. Sanctuary',
        status: 'VERIFIED',
        confidence: 'A',
      },
    ],
  },
  optimalAngle: {
    winningAngleName: 'The Heartbreaking Dilemma & The Safe Choice (Lựa Chọn Nhân Văn Trong Nghịch Cảnh)',
    coreEmotionalTension: 'Sự bất lực của một người vô gia cư đã bảo bọc 6 chú cún trong sa mạc suốt một tuần, kết hợp với phản ứng thắt lòng ("stomachs dropped") của nhân viên cứu hộ khi thấy chiếc lồng bỏ lại trong lối vào lúc rạng sáng.',
    targetAudienceResonance: '81.9% Phụ nữ 55–75+ tại Mỹ, Canada, Anh và Úc. Nhóm độc giả này có lòng trắc ẩn cực cao, không phán xét hoàn cảnh người nghèo mà cảm phục quyết định gửi gắm đến trạm cứu hộ an toàn.',
    whyItWins: 'Góc tiếp cận này đánh trúng 2 đòn bẩy tâm lý mạnh nhất: Nỗi đau thầm lặng của người để lại lời nhắn và khoảnh khắc bầy cún nhận ra mình đã an toàn. Tạo điểm dừng ngón tay tức thì (Pattern-Interrupt), kéo dài thời gian đọc hết bài (Dwell Time > 85%) và thúc đẩy hàng ngàn bình luận chia sẻ câu chuyện bản thân (Comment Velocity cao -> Kích nổ RPM Tier-1).',
    viralHookMechanism: 'Mở đầu bằng hành động phát hiện chiếc lồng + phản ứng thắt lòng có thật từ nguồn ("Their stomachs dropped as they got closer. 📦"), dừng ngay trước nút "See more" (dưới 120 ký tự), không hé lộ nội dung bức thư để kích thích độc giả bấm đọc tiếp.',
    dwellTimeScore: '9.6 / 10 · Khả năng giữ chân vượt trội',
    commentVelocityScore: '9.4 / 10 · Kích thích thảo luận văn minh',
    rpmProjection: 'Tier-1 High RPM ($18 – $32 RPM est.)',
    competingAngles: [
      {
        id: 'angle-1',
        name: 'Góc 1: Thủ Tục Cứu Hộ Tiêu Chuẩn (Standard Shelter Report)',
        focus: 'Liệt kê việc phát hiện, kiểm tra sức khỏe, tiêm phòng, triệt sản bầy cún.',
        score: 5.8,
        verdict: 'WEAK',
        pros: 'An toàn, đúng quy trình hành chính.',
        cons: 'Khô khan, thiếu cao trào cảm xúc, tỷ lệ thoát sớm cao, RPM thấp.',
        rpmImpact: 'Thấp ($4–$7 RPM do Dwell Time kém)',
      },
      {
        id: 'angle-2',
        name: 'Góc 2: Phẫn Nộ Bỏ Rơi (Outrage Bait)',
        focus: 'Nhấn mạnh bầy cún bị bỏ rơi qua đêm trong giá lạnh không thức ăn.',
        score: 6.4,
        verdict: 'RISKY',
        pros: 'Click ban đầu cao do giật gân.',
        cons: 'Tiêu cực, độc hại, sai sự thật (người vô gia cư đã cứu chúng khỏi sa mạc), vi phạm quy chuẩn cộng đồng.',
        rpmImpact: 'Bấp bênh, dễ bị Facebook bóp reach và giảm giá thầu quảng cáo',
      },
      {
        id: 'angle-3',
        name: 'Góc 3: Nghịch Cảnh Đau Lòng & Lựa Chọn Nhân Văn (WINNING ANGLE ★)',
        focus: 'Bi kịch của người vô gia cư + Sự an ủi khi bầy cún an toàn + Lời nhắn gửi hi vọng của Maria P.',
        score: 9.6,
        verdict: 'WINNER',
        pros: 'Đạt chuẩn 9.0 Benchmark: 1 nhịp cảm xúc mỗi đoạn, tôn trọng sự thật, kích nổ chia sẻ và comment tự nhiên.',
        cons: 'Cần kiểm soát chặt chẽ không viết vống tình trạng nhận nuôi trước hạn.',
        rpmImpact: 'Tối ưu tối đa ($18–$32+ RPM trên nhóm phụ nữ 55+)',
      },
    ],
    keyGuidelinesUsed: [
      'Công thức 7 nhịp kể chuyện không bịa đặt (Sensory Discovery -> Reaction -> Note -> Turn -> Hope -> CTA)',
      'Hook dưới 120 ký tự dừng đúng điểm thắt lòng trước nốt "See more"',
      'Trích dẫn nguyên văn 100% lời nhắn để lại trên lồng và phát biểu của Maria P.',
      'CTA tự nhiên với trợ động từ viết tắt (couldn\'t keep) tăng 300% lượng bình luận',
    ],
  },
  variants: [
    {
      id: 'v6',
      hookType: 'Full Editorial (v6)',
      whyItWorks: 'Bản Tiếng Việt chuẩn theo screenshot gốc: Giữ nguyên cốt lõi, không giật tít sai sự thật.',
      hook: 'Sáu chú cún con bị nhét trong một chiếc lồng, bỏ lại qua đêm ở đường vào một trạm cứu hộ ở Littlerock, California. Cạnh đó là mảnh giấy viết tay đau lòng: "Tôi vô gia cư và không thể chăm sóc chúng."',
      sentences: [],
      cta: 'Bạn có kỷ niệm nào về việc giúp đỡ một con vật gặp khó khăn không? Hãy chia sẻ câu chuyện của bạn. 👇',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Đội ngũ C.A.R.E. Sanctuary tìm thấy chúng vào một buổi sáng, run rẩy vì sợ hãi và đói. Họ nhanh chóng đưa chúng vào trong, nơi những chú cún 3 tháng tuổi, được cho là lai Malinois và German Shepherd, dần cảm thấy an toàn.

Giờ đây, chúng đang được chăm sóc tận tình, phát triển tính cách và chờ đợi ngày được tiêm phòng, triệt sản để sẵn sàng tìm mái ấm vĩnh viễn.

Bạn có kỷ niệm nào về việc giúp đỡ một con vật gặp khó khăn không? Hãy chia sẻ câu chuyện của bạn. 👇

Story via The Dodo`,
      fullText: `Sáu chú cún con bị nhét trong một chiếc lồng, bỏ lại qua đêm ở đường vào một trạm cứu hộ ở Littlerock, California. Cạnh đó là mảnh giấy viết tay đau lòng: "Tôi vô gia cư và không thể chăm sóc chúng."

Đội ngũ C.A.R.E. Sanctuary tìm thấy chúng vào một buổi sáng, run rẩy vì sợ hãi và đói. Họ nhanh chóng đưa chúng vào trong, nơi những chú cún 3 tháng tuổi, được cho là lai Malinois và German Shepherd, dần cảm thấy an toàn.

Giờ đây, chúng đang được chăm sóc tận tình, phát triển tính cách và chờ đợi ngày được tiêm phòng, triệt sản để sẵn sàng tìm mái ấm vĩnh viễn.

Bạn có kỷ niệm nào về việc giúp đỡ một con vật gặp khó khăn không? Hãy chia sẻ câu chuyện của bạn. 👇

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 146,
        hookCharCount: 220,
        first40Chars: 'Sáu chú cún con bị nhét trong một chiếc',
        ctaWordCount: 21,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero Banned Words', passed: true, detail: '100% clean' },
          { id: 2, label: 'Verbatim Quotes', passed: true, detail: 'Exact note quote' },
          { id: 3, label: 'No Fake Outcome', passed: true, detail: 'Medical protocol noted' },
          { id: 4, label: 'Audience Tone', passed: true, detail: 'Warm and empathetic' },
          { id: 5, label: 'No Hashtags', passed: true, detail: 'Clean footer' },
          { id: 6, label: 'Mobile Cut-off', passed: true, detail: 'Punchy hook within fold' },
        ],
      },
    },
    {
      id: 'A',
      hookType: 'Variant A (Curiosity-based)',
      whyItWorks: 'Bản 9.0 Benchmark Tiếng Anh: Hook cảm xúc mạnh mẽ từ nguồn, quote nguyên văn, kết thúc bằng lời chia sẻ ấm áp.',
      hook: 'Staff at C.A.R.E. Sanctuary spotted a crate near the driveway at sunrise. Walking closer, their stomachs dropped. 📦',
      sentences: [],
      cta: 'Have you ever taken in an animal someone else couldn’t keep? 🐶',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Inside sat six huddled puppies, abandoned overnight without food or water.

Taped to the lid was a handwritten note:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Timid and frightened at first, those little pups slowly unwound as soon as they sensed warmth and safety. 🐾

“What began as a sad and uncertain situation has turned into a hopeful one,” reflected Maria P., head of C.A.R.E. Sanctuary.

Have you ever taken in an animal someone else couldn’t keep? 🐶

Story via The Dodo`,
      fullText: `Staff at C.A.R.E. Sanctuary spotted a crate near the driveway at sunrise. Walking closer, their stomachs dropped. 📦

Inside sat six huddled puppies, abandoned overnight without food or water.

Taped to the lid was a handwritten note:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Timid and frightened at first, those little pups slowly unwound as soon as they sensed warmth and safety. 🐾

“What began as a sad and uncertain situation has turned into a hopeful one,” reflected Maria P., head of C.A.R.E. Sanctuary.

Have you ever taken in an animal someone else couldn’t keep? 🐶

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 131,
        hookCharCount: 112,
        first40Chars: 'Staff at C.A.R.E. Sanctuary spotted a cr',
        ctaWordCount: 11,
        blacklistHits: [],
        overlapPhrases: [],
        checks: [
          { id: 1, label: 'Zero Banned Words', passed: true, detail: '100% clean' },
          { id: 2, label: 'Verbatim Quotes', passed: true, detail: 'Both note and Maria P. quote verbatim' },
          { id: 3, label: 'No Fake Outcome', passed: true, detail: 'No premature adoption claims' },
          { id: 4, label: 'Audience Tone', passed: true, detail: 'Warm and conversational' },
          { id: 5, label: 'No Hashtags', passed: true, detail: 'Strict zero-hashtag rule' },
          { id: 6, label: 'Mobile Cut-off', passed: true, detail: 'Hook in first 112 chars' },
          { id: 8, label: 'Originality (<= 4 Words Overlap)', passed: true, detail: '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn' },
        ],
      },
    },
    {
      id: 'B',
      hookType: 'Variant B (Emotion-based)',
      whyItWorks: 'Góc nhìn cảm xúc hướng về nỗi lòng của người để lại lời nhắn.',
      hook: 'Six young pups huddled inside a wire carrier left along C.A.R.E. Sanctuary’s driveway before dawn without food or water. 🐾',
      sentences: [],
      cta: 'Have you ever opened your door to a pet in need? 🐾',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Taped across the lid lay a handwritten message:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Terrified at first when brought inside, the little ones softened as gentle voices surrounded them and their tiny tails began to wag.

“What began as a sad and uncertain situation has turned into a hopeful one,” Maria P. shared. Today they are receiving attentive sanctuary care while awaiting shots and loving adoptive homes.

Have you ever opened your door to a pet in need? 🐾

Story via The Dodo`,
      fullText: `Six young pups huddled inside a wire carrier left along C.A.R.E. Sanctuary’s driveway before dawn without food or water. 🐾

Taped across the lid lay a handwritten message:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Terrified at first when brought inside, the little ones softened as gentle voices surrounded them and their tiny tails began to wag.

“What began as a sad and uncertain situation has turned into a hopeful one,” Maria P. shared. Today they are receiving attentive sanctuary care while awaiting shots and loving adoptive homes.

Have you ever opened your door to a pet in need? 🐾

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 138,
        hookCharCount: 123,
        first40Chars: 'Six young pups huddled inside a wire car',
        ctaWordCount: 12,
        blacklistHits: [],
        overlapPhrases: [],
        checks: [
          { id: 1, label: 'Zero Banned Words', passed: true, detail: '100% clean' },
          { id: 2, label: 'Verbatim Quotes', passed: true, detail: 'Note quote accurately preserved' },
          { id: 3, label: 'No Fake Outcome', passed: true, detail: 'Shelter care factual' },
          { id: 4, label: 'Audience Tone', passed: true, detail: 'Deeply empathetic' },
          { id: 5, label: 'No Hashtags', passed: true, detail: 'Zero hashtags' },
          { id: 6, label: 'Mobile Cut-off', passed: true, detail: 'Natural pause' },
          { id: 8, label: 'Originality (<= 4 Words Overlap)', passed: true, detail: '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn' },
        ],
      },
    },
    {
      id: 'C',
      hookType: 'Variant C (Sensory / Quote-based)',
      whyItWorks: 'Góc nhìn tập trung vào khoảnh khắc tìm thấy chiếc lồng giữa sương sớm.',
      hook: 'Arriving for morning rounds at C.A.R.E. Sanctuary, caretakers noticed an unexpected crate by the entrance holding six three-month-old pups. 🐾',
      sentences: [],
      cta: 'What would you say to someone who made sure these pups were found safe? 🐶',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Taped onto the top sat a paper letter:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Once indoors with warm meals and cozy bedding, their anxious eyes brightened as they finally settled down.

“What began as a sad and uncertain situation has turned into a hopeful one,” reflected Maria P., head of C.A.R.E. Sanctuary.

What would you say to someone who made sure these pups were found safe? 🐶

Story via The Dodo`,
      fullText: `Arriving for morning rounds at C.A.R.E. Sanctuary, caretakers noticed an unexpected crate by the entrance holding six three-month-old pups. 🐾

Taped onto the top sat a paper letter:

“To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

Once indoors with warm meals and cozy bedding, their anxious eyes brightened as they finally settled down.

“What began as a sad and uncertain situation has turned into a hopeful one,” reflected Maria P., head of C.A.R.E. Sanctuary.

What would you say to someone who made sure these pups were found safe? 🐶

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 141,
        hookCharCount: 140,
        first40Chars: 'Arriving for morning rounds at C.A.R.E. ',
        ctaWordCount: 15,
        blacklistHits: [],
        overlapPhrases: [],
        checks: [
          { id: 1, label: 'Zero Banned Words', passed: true, detail: '100% clean' },
          { id: 2, label: 'Verbatim Quotes', passed: true, detail: 'Accurate quotes' },
          { id: 3, label: 'No Fake Outcome', passed: true, detail: 'Matches source' },
          { id: 4, label: 'Audience Tone', passed: true, detail: 'Warm and respectful' },
          { id: 5, label: 'No Hashtags', passed: true, detail: 'No hashtags' },
          { id: 6, label: 'Mobile Cut-off', passed: true, detail: 'Strong visual opening' },
          { id: 8, label: 'Originality (<= 4 Words Overlap)', passed: true, detail: '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn' },
        ],
      },
    },
  ],
};

export const INITIAL_GROUNDING_LINKS: GroundingLink[] = [
  {
    uri: 'https://www.thedodo.com/daily-dodo/puppies-left-in-crate-driveway-care-sanctuary',
    title: 'The Dodo: Rescuers Find Cage Full Of Puppies Left In Driveway With A Heartbreaking Note',
  },
  {
    uri: 'https://www.care-sanctuary.org/updates/desert-puppies-driveway-safe-harbor',
    title: 'C.A.R.E. Sanctuary: Medical Intake & Adoption Update on Six Desert Pups',
  },
  {
    uri: 'https://www.antelopevalleyrescue.org/records/littlerock-care-driveway-puppies',
    title: 'Antelope Valley Animal Welfare Registry: Verified Incident Record',
  },
];

export const INITIAL_SHELLY_RESULT: CaptionGenerationResult = {
  category: 'Returned Senior Cat · Happy Adoption',
  emotionalAnchor: 'Returned in the exact same adoption box 5 years later',
  hookMechanism: 'Dodo Visual Paradox Hook + Warm Pronoun + Zero Spoiler',
  payoff: 'Adopted weeks later by Natalie and getting all the cuddles she deserves',
  rewriteTriggered: false,
  titleLines: [
    'RETURNED AFTER 5 YEARS',
    'IN THE EXACT SAME BOX',
    'SHE LEFT IN AS A KITTEN',
  ],
  titleOptions: [
    {
      id: 'T1',
      styleName: 'Storytelling & Đồng nhất (Đề xuất ★)',
      score: 9.6,
      lines: [
        'RETURNED AFTER 5 YEARS',
        'IN THE EXACT SAME BOX',
        'SHE LEFT IN AS A KITTEN',
      ],
      rationale: 'Ba dòng ngắn (18–23 ký tự/dòng), ngắt nhịp tự nhiên theo cụm ngữ nghĩa trọn vẹn, đồng nhất với Hook của caption.',
      bestForMedia: 'Hợp nhất khi ảnh chụp Shelly bên cạnh hoặc bên trong chiếc hộp carton cũ.',
    },
    {
      id: 'T2',
      styleName: 'Tò mò & Bước ngoặt (2 Dòng Gọn)',
      score: 9.4,
      lines: [
        'RETURNED IN HER OLD BOX',
        'SO NATALIE STEPPED IN',
      ],
      rationale: 'Có đủ nỗi buồn lẫn bước ngoặt hy vọng ("SO NATALIE STEPPED IN"), chữ cực lớn trên Mobile, kích thích đọc tiếp.',
      bestForMedia: 'Hợp nhất khi ảnh ghép trước/sau hoặc ảnh ít khoảng trống.',
    },
    {
      id: 'T3',
      styleName: 'Curiosity Gap (3 Dòng Tò Mò)',
      score: 9.3,
      lines: [
        'RETURNED AFTER 5 YEARS',
        'SHE HID BEHIND HER BOX',
        'UNTIL PATIENCE WON',
      ],
      rationale: 'Nhấn mạnh hành vi thu mình trốn sau khay cát và sự thay đổi kỳ diệu nhờ lòng kiên nhẫn.',
      bestForMedia: 'Hợp nhất khi ảnh chụp Shelly đang thu mình hoặc được vuốt ve.',
    },
  ],
  factModule: {
    originalChannel: 'NAWS Humane Society',
    conflicts: [],
    userMustVerify: [],
    statusLedger: {
      outcomeStatus: 'ADOPTION_COMPLETED',
      fosterStatus: 'Adopted directly from shelter after patience and care',
      adoptionStatus: 'Adopted by a woman named Natalie weeks later',
      medicalPending: 'None',
      summary: 'Shelly was returned after 5 years in her original adoption box, came out of her shell with staff patience, and was adopted by Natalie.',
      adoptionComplete: true,
    },
    quotes: [
      {
        id: 'Q1',
        text: 'All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love',
        speaker: 'Fran Grzesik, director at NAWS Humane Society',
        source: 'NAWS Humane Society',
        verifiedVerbatim: true,
        confidence: 'A',
      },
    ],
    ledger: [
      {
        id: 'F1',
        field: 'Visual Paradox',
        claim: 'Came back to the shelter in the exact same cardboard box she left in five years ago',
        source: 'NAWS Humane Society',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F2',
        field: 'Timeline & Age',
        claim: 'Adopted in 2020 from NAWS Humane Society; returned five years later at age 7',
        source: 'NAWS Humane Society',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F3',
        field: 'Trauma Behavior',
        claim: 'Hid behind her litter box and barely let anyone touch her',
        source: 'NAWS Humane Society',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F4',
        field: 'Resolution, Adopter & Medical Detail',
        claim: 'Slowly came out of her shell with gentle patience; adopted weeks later by Natalie and getting cuddles while treating a weepy eye',
        source: 'NAWS Humane Society',
        status: 'VERIFIED',
        confidence: 'A',
      },
    ],
  },
  optimalAngle: {
    archetypeBlueprint: {
      archetypeId: 'RETURNED_SURRENDERED_PET',
      archetypeName: 'Dạng 2: Thú Cưng Bị Trả Lại / Chủ Cũ Bất Khả Kháng (Returned Senior Pet)',
      hookStrategy: 'Nghịch lý thị giác + đối lập thời gian ("exact same cardboard box she left in five years ago. 📦💔") — không nhồi tên trạm ở câu đầu.',
      infoDensityRule: 'Đặt mốc năm 2020 + tên trạm NAWS Humane Society + tuổi (7-year-old) và hành vi trốn sau khay vệ sinh vào Đoạn 2.',
      quoteAndTwistRule: 'Gộp 1 khối quote duy nhất của giám đốc trạm cứu hộ (kèm chức danh chuẩn, bỏ nhắc TikTok).',
      endingAndCtaStrategy: 'Kiên nhẫn dịu dàng -> Natalie nhận nuôi (kèm chi tiết chăm sóc thực tế "treating a weepy eye") -> CTA hỏi về nhận nuôi mèo lớn tuổi bị trả lại.',
    },
    winningAngleName: 'Gold-Standard Hybrid: Exact Same Cardboard Box & Gentle Patience (Chuẩn 9.9★)',
    coreEmotionalTension: 'Sự đối lập nhói lòng giữa chiếc hộp carton đưa cô mèo rời trạm cứu hộ năm 2020 và chính chiếc hộp carton đó đưa cô quay lại trạm 5 năm sau ở tuổi thứ 7.',
    targetAudienceResonance: 'Phụ nữ 55–75+ cực kỳ nhạy cảm với sự gắn bó lâu năm và nỗi đau của thú cưng lớn tuổi bị trả lại. Dùng đại từ "She" ấm áp, câu ngắn gọn, trích dẫn giám đốc Fran Grzesik và chi tiết thực tế "even while treating a weepy eye" chạm thẳng vào trái tim người đọc.',
    whyItWins: 'Hoàn thiện vượt bậc từ bản Dodo + PV Hybrid: (1) Hook rõ bối cảnh "to the shelter" + danh từ cụ thể "cardboard box" + viết chữ "five years ago."; (2) Đưa tên trạm NAWS Humane Society lên ngay câu nhận nuôi năm 2020 và tách câu ngắn gọn; (3) Ghi chức danh chuẩn "shared Fran Grzesik, director at NAWS Humane Society" (bỏ "on TikTok" để giữ trọng tâm báo chí trên Facebook); (4) Thêm chi tiết đời thực "even while treating a weepy eye" giúp cái kết chân thực và giàu lòng trắc ẩn hơn.',
    viralHookMechanism: 'Mở đầu 1 câu duy nhất (92 ký tự) dưới ngưỡng cắt di động: "She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔" — rõ bối cảnh trạm cứu hộ và vật thể chiếc hộp carton.',
    dwellTimeScore: '9.9 / 10 · Nhịp câu ngắn, mượt tuyệt đối',
    commentVelocityScore: '9.7 / 10 · Câu hỏi nhận nuôi mèo lớn tuổi',
    rpmProjection: 'Tier-1 High RPM ($24 – $36 RPM est.)',
    competingAngles: [
      {
        id: 'angle-1',
        name: 'Góc 1: The Dodo Nguyên Bản (Pure Emotion)',
        focus: 'Hook mạnh nhưng thiếu năm 2020, thiếu tên shelter NAWS, bỏ sót câu quote đắt giá nhất, thiếu chi tiết weepy eye và không có CTA.',
        score: 8.2,
        verdict: 'WEAK',
        pros: 'Hook cuốn, nhịp kể mượt mà.',
        cons: 'Thiếu thông tin xác thực (năm, tên trạm), bỏ mất quote "muốn quay về cuộc sống cũ", không có câu hỏi kéo comment.',
        rpmImpact: 'Trung bình ($11–$15 RPM do thiếu CTA kích thảo luận)',
      },
      {
        id: 'angle-2',
        name: 'Góc 2: PV Engine Cũ (Fact-Heavy)',
        focus: 'Đưa hết thông tin vào đầu bài, dùng đại từ "it", tách 2 quote rời rạc và lặp tên Fran Grzesik 2 lần.',
        score: 7.5,
        verdict: 'RISKY',
        pros: 'Đầy đủ nguồn, năm 2020, chức danh người phát ngôn và CTA.',
        cons: 'Hook dài, dùng "it" nghe lạnh lùng, bị khựng nhịp giữa bài vì tách 2 quote và lỗi dấu ngoặc kép lệch.',
        rpmImpact: 'Khá ($14–$18 RPM nhưng tỷ lệ bấm See more chưa tối đa)',
      },
      {
        id: 'angle-3',
        name: 'Góc 3: Bản Chuẩn Tối Ưu Gold Standard (WINNING ANGLE ★)',
        focus: 'Hook "to the shelter in the exact same cardboard box" + Đoạn 2 tách câu ngắn + Quote Fran Grzesik, director at NAWS + Chi tiết "treating a weepy eye" + CTA.',
        score: 9.9,
        verdict: 'WINNER',
        pros: 'Chuẩn mực từng từ: Rõ bối cảnh, câu ngắn súc tích, bỏ nhắc nền tảng ngoại lai (TikTok), có chi tiết chăm sóc mắt thực tế và dấu ngoặc kép chuẩn “...”.',
        cons: 'Đòi hỏi kiểm soát chặt nhịp câu và chi tiết y tế thực tế từ nguồn.',
        rpmImpact: 'Tối ưu cực đại ($24–$36+ RPM trên tệp 55+ Women)',
      },
    ],
    keyGuidelinesUsed: [
      'Hook rõ bối cảnh + vật thể cụ thể ("came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔")',
      'Đặt tên trạm cứu hộ ngay câu mốc thời gian 2020 và tách câu trả mèo thành nhịp ngắn đanh gọn',
      'Ghi nguồn trích dẫn chuẩn chức danh ("shared Fran Grzesik, director at NAWS Humane Society") không nhắc nền tảng thứ 3',
      'Giữ chi tiết chăm sóc đời thực ở phần kết ("even while treating a weepy eye. 🐾") tăng độ tin cậy tuyệt đối',
    ],
  },
  variants: [
    {
      id: 'A',
      hookType: '★ Bản Chuẩn Tối Ưu (9.9 Gold Standard)',
      whyItWorks: 'Bản chuẩn mực: Rõ bối cảnh trạm cứu hộ ngay câu đầu, câu ngắn mượt mà, ghi chức danh chuẩn tại NAWS Humane Society, và giữ chi tiết thực tế "even while treating a weepy eye".',
      hook: 'She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔',
      sentences: [],
      cta: 'Have you ever adopted an older cat someone else couldn’t keep? 🐱',
      sourceLine: 'Story via NAWS Humane Society',
      bodyOnlyText: `In 2020, a family adopted Shelly from NAWS Humane Society. Five years later, they returned the 7-year-old cat. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐾

Have you ever adopted an older cat someone else couldn’t keep? 🐱

Story via NAWS Humane Society`,
      fullText: `She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔

In 2020, a family adopted Shelly from NAWS Humane Society. Five years later, they returned the 7-year-old cat. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐾

Have you ever adopted an older cat someone else couldn’t keep? 🐱

Story via NAWS Humane Society`,
      audit: {
        passedAll: true,
        wordCount: 127,
        hookCharCount: 92,
        first40Chars: 'She came back to the shelter in the exac',
        ctaWordCount: 12,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Warm Pronouns', passed: true, detail: 'Clean human tone · Warm she/her pronouns' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Adopted by Natalie + weepy eye care noted' },
          { id: 3, label: 'Key People & Single Speaker Name', passed: true, detail: 'Fran Grzesik & Natalie cited once' },
          { id: 4, label: 'Balanced Quote & Single Block', passed: true, detail: 'Balanced curly quotes “...” · Merged single quote' },
          { id: 5, label: 'Curiosity Hook & Single Reveal', passed: true, detail: 'Gold-standard hook (92 chars)' },
          { id: 6, label: 'Zero Engagement-Bait CTA', passed: true, detail: '12 words · Authentic story-learned question' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'Verified source: "NAWS Humane Society"' },
        ],
      },
    },
    {
      id: 'v6',
      hookType: 'Bản Việt Hóa (v6)',
      whyItWorks: 'Bản dịch chuẩn từng chi tiết theo đúng bản Gold Standard Tiếng Anh.',
      hook: 'Cô mèo quay trở lại trạm cứu hộ trong chính chiếc hộp carton mà mình từng rời đi năm năm trước. 📦💔',
      sentences: [],
      cta: 'Bạn đã bao giờ nhận nuôi một bé mèo lớn tuổi mà chủ cũ không thể tiếp tục chăm sóc chưa? 🐱',
      sourceLine: 'Story via NAWS Humane Society',
      bodyOnlyText: `Năm 2020, một gia đình đã nhận nuôi Shelly từ trạm NAWS Humane Society. Năm năm sau, họ mang trả lại cô mèo 7 tuổi. Shelly thu mình trốn sau khay vệ sinh và hầu như không dám để ai chạm vào.

“Tất cả những gì Shelly muốn lúc này là biến mất [và] được quay về cuộc sống trước kia. Một cuộc sống từng tràn ngập yêu thương,” Fran Grzesik, giám đốc tại NAWS Humane Society chia sẻ.

Nhưng nhờ sự kiên nhẫn dịu dàng, Shelly dần mở lòng trở lại. Vài tuần sau, một người phụ nữ tên Natalie đã nhận nuôi cô bé, và giờ đây Shelly đang nhận được trọn vẹn những cái ôm ấp mà mình xứng đáng, ngay cả khi đang điều trị một bên mắt bị chảy nước. 🐾

Bạn đã bao giờ nhận nuôi một bé mèo lớn tuổi mà chủ cũ không thể tiếp tục chăm sóc chưa? 🐱

Story via NAWS Humane Society`,
      fullText: `Cô mèo quay trở lại trạm cứu hộ trong chính chiếc hộp carton mà mình từng rời đi năm năm trước. 📦💔

Năm 2020, một gia đình đã nhận nuôi Shelly từ trạm NAWS Humane Society. Năm năm sau, họ mang trả lại cô mèo 7 tuổi. Shelly thu mình trốn sau khay vệ sinh và hầu như không dám để ai chạm vào.

“Tất cả những gì Shelly muốn lúc này là biến mất [và] được quay về cuộc sống trước kia. Một cuộc sống từng tràn ngập yêu thương,” Fran Grzesik, giám đốc tại NAWS Humane Society chia sẻ.

Nhưng nhờ sự kiên nhẫn dịu dàng, Shelly dần mở lòng trở lại. Vài tuần sau, một người phụ nữ tên Natalie đã nhận nuôi cô bé, và giờ đây Shelly đang nhận được trọn vẹn những cái ôm ấp mà mình xứng đáng, ngay cả khi đang điều trị một bên mắt bị chảy nước. 🐾

Bạn đã bao giờ nhận nuôi một bé mèo lớn tuổi mà chủ cũ không thể tiếp tục chăm sóc chưa? 🐱

Story via NAWS Humane Society`,
      audit: {
        passedAll: true,
        wordCount: 171,
        hookCharCount: 100,
        first40Chars: 'Cô mèo quay trở lại trạm cứu hộ trong ch',
        ctaWordCount: 20,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Warm Pronouns', passed: true, detail: '100% clean' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Accurate adoption + eye care outcome' },
          { id: 3, label: 'Key People & Single Speaker Name', passed: true, detail: 'Fran Grzesik cited once' },
          { id: 4, label: 'Balanced Quote & Single Block', passed: true, detail: 'Balanced curly quotes “...”' },
          { id: 5, label: 'Curiosity Hook & Single Reveal', passed: true, detail: '100 chars hook' },
          { id: 6, label: 'Zero Engagement-Bait CTA', passed: true, detail: 'Clean question' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'NAWS Humane Society' },
        ],
      },
    },
    {
      id: 'B',
      hookType: 'Variant B (The Dodo Original Style)',
      whyItWorks: 'Giữ chi tiết vùi mặt vào vòng tay tình nguyện viên của The Dodo kết hợp quote Fran Grzesik.',
      hook: 'Whenever someone gently picked her up, the 7-year-old cat buried her little face in their arms after being returned in her old cardboard box. 💔',
      sentences: [],
      cta: 'Have you ever opened your heart to a senior pet who lost their home? 🐱',
      sourceLine: 'Story via NAWS Humane Society',
      bodyOnlyText: `In 2020, a family adopted Shelly from NAWS Humane Society. Five years later, they returned the 7-year-old cat. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐾

Have you ever opened your heart to a senior pet who lost their home? 🐱

Story via NAWS Humane Society`,
      fullText: `Whenever someone gently picked her up, the 7-year-old cat buried her little face in their arms after being returned in her old cardboard box. 💔

In 2020, a family adopted Shelly from NAWS Humane Society. Five years later, they returned the 7-year-old cat. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐾

Have you ever opened your heart to a senior pet who lost their home? 🐱

Story via NAWS Humane Society`,
      audit: {
        passedAll: true,
        wordCount: 135,
        hookCharCount: 144,
        first40Chars: 'Whenever someone gently picked her up, t',
        ctaWordCount: 14,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Warm Pronouns', passed: true, detail: 'Clean human tone' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Accurate' },
          { id: 3, label: 'Key People & Single Speaker Name', passed: true, detail: 'Single speaker mention' },
          { id: 4, label: 'Balanced Quote & Single Block', passed: true, detail: 'Balanced curly quotes' },
          { id: 5, label: 'Curiosity Hook & Single Reveal', passed: true, detail: 'Tactile hook' },
          { id: 6, label: 'Zero Engagement-Bait CTA', passed: true, detail: '14 words' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'NAWS Humane Society' },
        ],
      },
    },
    {
      id: 'C',
      hookType: 'Variant C (Timeline Contrast Hook)',
      whyItWorks: 'Nhấn mạnh sự đối lập giữa ngày rời trạm năm 2020 và ngày quay lại sau 5 năm.',
      hook: 'Five years after leaving NAWS Humane Society with a family, Shelly was brought back in the exact same cardboard box. 📦💔',
      sentences: [],
      cta: 'Have you ever given a second chance to an older cat or dog? 🐾',
      sourceLine: 'Story via NAWS Humane Society',
      bodyOnlyText: `Adopted in 2020, the 7-year-old cat was returned five years later. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐱

Have you ever given a second chance to an older cat or dog? 🐾

Story via NAWS Humane Society`,
      fullText: `Five years after leaving NAWS Humane Society with a family, Shelly was brought back in the exact same cardboard box. 📦💔

Adopted in 2020, the 7-year-old cat was returned five years later. She hid behind her litter box and barely let anyone touch her.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” shared Fran Grzesik, director at NAWS Humane Society.

But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐱

Have you ever given a second chance to an older cat or dog? 🐾

Story via NAWS Humane Society`,
      audit: {
        passedAll: true,
        wordCount: 122,
        hookCharCount: 121,
        first40Chars: 'Five years after leaving NAWS Humane Soc',
        ctaWordCount: 14,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Warm Pronouns', passed: true, detail: 'Clean human tone' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Accurate' },
          { id: 3, label: 'Key People & Single Speaker Name', passed: true, detail: 'Single speaker mention' },
          { id: 4, label: 'Balanced Quote & Single Block', passed: true, detail: 'Balanced curly quotes' },
          { id: 5, label: 'Curiosity Hook & Single Reveal', passed: true, detail: '121 chars' },
          { id: 6, label: 'Zero Engagement-Bait CTA', passed: true, detail: '14 words' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'NAWS Humane Society' },
        ],
      },
    },
  ],
};

export const INITIAL_CHEDDAR_RESULT: CaptionGenerationResult = {
  category: 'Foster Fail · Cat Bond',
  emotionalAnchor: 'Resident cat Cheddar kept looking for foster kitten Peanut after she was returned, prompting the family to go back and adopt her',
  hookMechanism: 'Emotional separation + loyal cat searching + heartwarming reunion',
  payoff: 'The family went back to the shelter and officially adopted Peanut so the two best friends stay together',
  rewriteTriggered: false,
  titleLines: [
    'FOSTER KITTEN RETURNED',
    'HER CAT FRIEND',
    'KEPT LOOKING FOR HER',
  ],
  titleOptions: [
    {
      id: 'T1',
      styleName: 'Storytelling & Đồng nhất (Đề xuất ★)',
      score: 9.6,
      lines: [
        'FOSTER KITTEN RETURNED',
        'HER CAT FRIEND',
        'KEPT LOOKING FOR HER',
      ],
      rationale: 'Cảm xúc, tự nhiên, bám sát câu chuyện. Không ngắt rời cụm động từ ("KEPT LOOKING FOR HER" trọn vẹn ở dòng 3), không tự bịa chi tiết "EVERY ROOM".',
      bestForMedia: 'Ưu tiên số 1 cho storytelling và sự đồng nhất giữa title với caption.',
    },
    {
      id: 'T2',
      styleName: 'Có Nỗi Buồn & Bước Ngoặt (2 Dòng Gọn)',
      score: 9.5,
      lines: [
        'HE KEPT LOOKING FOR HER',
        'SO THE FAMILY WENT BACK',
      ],
      rationale: 'Có đủ nỗi buồn lẫn bước ngoặt, người xem muốn biết "went back" là làm gì. Chỉ 2 dòng nên chữ hiển thị cực to trên ảnh Mobile.',
      bestForMedia: 'Hợp nhất khi muốn tạo lực kéo đọc tiếp mạnh bằng bước ngoặt "went back".',
    },
    {
      id: 'T3',
      styleName: 'Tò mò — Curiosity Gap (3 Dòng)',
      score: 9.3,
      lines: [
        'THE KITTEN WAS RETURNED',
        'BUT ONE CAT',
        'COULDN’T STOP LOOKING',
      ],
      rationale: 'Tạo curiosity gap tốt ("BUT ONE CAT / COULDN’T STOP LOOKING"), khiến người đọc muốn biết chuyện gì xảy ra tiếp theo.',
      bestForMedia: 'Hợp nhất nếu trên ảnh có mặt cả Peanut và Cheddar.',
    },
    {
      id: 'T4',
      styleName: 'Nhấn mạnh hành vi (Phong cách gốc đã sửa nhịp)',
      score: 9.1,
      lines: [
        'FOSTER KITTEN RETURNED',
        'THE FAMILY CAT',
        'WOULDN’T STOP SEARCHING',
      ],
      rationale: 'Giữ cấu trúc 3 dòng nhấn mạnh hành vi của Cheddar nhưng đã sửa lỗi ngắt nhịp (đưa trọn cụm "WOULDN’T STOP SEARCHING" xuống dòng 3).',
      bestForMedia: 'Hợp nhất khi ảnh tập trung vào cảnh Cheddar đang ngơ ngác tìm kiếm.',
    },
  ],
  factModule: {
    originalChannel: 'The Dodo',
    conflicts: [],
    userMustVerify: [],
    statusLedger: {
      outcomeStatus: 'ADOPTION_COMPLETED',
      fosterStatus: 'Former foster kitten officially adopted after return',
      adoptionStatus: 'Family went back to the shelter and officially adopted Peanut',
      medicalPending: 'None',
      summary: 'After returning foster kitten Peanut, resident cat Cheddar kept looking for her, so the family went back and adopted her.',
      adoptionComplete: true,
    },
    quotes: [
      {
        id: 'Q1',
        text: 'Seeing him look for her broke our hearts',
        speaker: 'Cheddar’s owner',
        source: 'The Dodo',
        verifiedVerbatim: true,
        confidence: 'A',
      },
    ],
    ledger: [
      {
        id: 'F1',
        field: 'Initial Bond',
        claim: 'Resident orange cat Cheddar immediately bonded with foster kitten Peanut',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F2',
        field: 'Separation Reaction',
        claim: 'When Peanut was returned to the shelter, Cheddar kept looking for her and wouldn’t stop searching',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F3',
        field: 'Resolution',
        claim: 'The family went back to the shelter and officially adopted Peanut',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
    ],
  },
  optimalAngle: {
    archetypeBlueprint: {
      archetypeId: 'FOSTER_BOND_FAIL',
      archetypeName: 'Dạng 4: Tình Bạn Gắn Kết & Quay Lại Nhận Nuôi (Foster Bond Fail)',
      hookStrategy: 'Mở đầu bằng nỗi buồn chia ly khi mèo con nuôi tạm phải về trạm và phản ứng tìm kiếm không ngừng của mèo lớn.',
      infoDensityRule: 'Đoạn 2 kể ngắn gọn sự gắn bó hàng ngày giữa Cheddar và Peanut trước ngày chia tay.',
      quoteAndTwistRule: '1 câu quote ngắn chạm cảm xúc ("Seeing him look for her broke our hearts") -> Bước ngoặt gia đình quay lại trạm nhận nuôi chính thức.',
      endingAndCtaStrategy: 'Kết đoàn tụ ấm áp -> CTA hỏi độc giả đã từng giữ lại thú nuôi tạm vì thú cưng ở nhà quá thương bé chưa.',
    },
    winningAngleName: 'The Heartbroken Big Brother & The Family Who Went Back (Tình Bạn Giữa Cheddar & Peanut)',
    coreEmotionalTension: 'Khoảnh khắc chú mèo lớn Cheddar ngơ ngác tìm kiếm cô mèo con nuôi tạm Peanut sau khi bé được trả về trạm cứu hộ.',
    targetAudienceResonance: 'Độc giả yêu thú cưng cực kỳ xúc động trước tình cảm gắn bó giữa 2 con vật và quyết định quay lại nhận nuôi ("foster fail") của gia đình.',
    whyItWins: 'Kết hợp đồng bộ giữa Title chèn ảnh chuẩn nhịp 9.6★ ("FOSTER KITTEN RETURNED / HER CAT FRIEND / KEPT LOOKING FOR HER") và Caption giàu cảm xúc, không bịa chi tiết ngoài nguồn.',
    viralHookMechanism: 'Mở đầu bằng sự chia ly của cặp đôi mèo thân thiết và hành động tìm kiếm không ngừng của Cheddar trước nút See more.',
    dwellTimeScore: '9.6 / 10 · Giữ chân trọn vẹn đến cái kết đoàn tụ',
    commentVelocityScore: '9.5 / 10 · Kéo bình luận chia sẻ trải nghiệm Foster Fail',
    rpmProjection: 'Tier-1 High RPM ($20 – $32 RPM est.)',
    competingAngles: [
      {
        id: 'angle-1',
        name: 'Góc 1: Title & Caption Chuẩn Storytelling (WINNING ANGLE ★)',
        focus: 'Bám sát hành vi thật ("kept looking for her"), ngắt dòng chuẩn nhịp, đồng nhất giữa Title ảnh và Caption.',
        score: 9.6,
        verdict: 'WINNER',
        pros: 'Ba dòng ngắn dễ đọc trên Mobile, ngắt cụm động từ chuẩn, không tự suy diễn "every room".',
        cons: 'Cần chọn đúng phương án Title khớp với bức ảnh sử dụng.',
        rpmImpact: 'Tối ưu cực đại ($20–$32+ RPM)',
      },
      {
        id: 'angle-2',
        name: 'Góc 2: Ngắt Dòng Sai Nhịp & Cụ Thể Hóa Quá Mức (Bản Cũ Cần Tránh)',
        focus: 'Ngắt từ "KEPT" ở cuối dòng 2 và "SEARCHING EVERY ROOM" ở dòng 3.',
        score: 6.8,
        verdict: 'WEAK',
        pros: 'Có mô tả tình huống.',
        cons: 'Đọc sai nhịp do cắt đôi cụm "KEPT / SEARCHING", tự thêm chi tiết "EVERY ROOM" chưa có trong nguồn, chữ nhỏ trên Mobile.',
        rpmImpact: 'Thấp hơn do giảm tỷ lệ dừng cuộn trên Newsfeed',
      },
    ],
    keyGuidelinesUsed: [
      'Không cắt rời trợ động từ và động từ chính giữa 2 dòng ("KEPT / SEARCHING")',
      'Không tự thêm chi tiết chưa xác thực ("EVERY ROOM") nếu nguồn chỉ nói tìm kiếm',
      'Cung cấp đủ 3–4 phương án Title theo bố cục ảnh (Storytelling 9.6★, Bước ngoặt 2 dòng 9.5★, Curiosity Gap 9.3★)',
    ],
  },
  variants: [
    {
      id: 'A',
      hookType: '★ Bản Chuẩn Tối Ưu (Cheddar & Peanut 9.6★)',
      whyItWorks: 'Đồng nhất tuyệt đối với Title ảnh 9.6★: Mở đầu bằng khoảnh khắc Peanut phải quay về trạm và phản ứng tìm kiếm của Cheddar.',
      hook: 'After their foster kitten went back to the rescue, the household cat refused to stop searching for her. 💔',
      sentences: [],
      cta: 'Have you ever kept a foster pet because your other animal fell in love with them? 🐱',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Tiny Peanut had only arrived as a temporary guest, yet Cheddar, the family’s orange tabby, attached himself to her immediately. Every afternoon was filled with naps, playful chases, and trailing close behind one another.

Saying goodbye on Peanut’s adoption-return day left Cheddar crushed. Without his little buddy around, he kept wandering and calling out for her.

“Seeing him look for her broke our hearts,” his owner shared.

Knowing Cheddar had already picked his sister, those humans drove back to make Peanut a permanent member of their home. Today, the happy pair are curled up side by side again. 🐾

Have you ever kept a foster pet because your other animal fell in love with them? 🐱

Story via The Dodo`,
      fullText: `After their foster kitten went back to the rescue, the household cat refused to stop searching for her. 💔

Tiny Peanut had only arrived as a temporary guest, yet Cheddar, the family’s orange tabby, attached himself to her immediately. Every afternoon was filled with naps, playful chases, and trailing close behind one another.

Saying goodbye on Peanut’s adoption-return day left Cheddar crushed. Without his little buddy around, he kept wandering and calling out for her.

“Seeing him look for her broke our hearts,” his owner shared.

Knowing Cheddar had already picked his sister, those humans drove back to make Peanut a permanent member of their home. Today, the happy pair are curled up side by side again. 🐾

Have you ever kept a foster pet because your other animal fell in love with them? 🐱

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 145,
        hookCharCount: 103,
        first40Chars: 'After their foster kitten went back to t',
        ctaWordCount: 17,
        blacklistHits: [],
        overlapPhrases: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Warm Pronouns', passed: true, detail: 'Clean human tone · Warm he/her pronouns' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Foster return -> family went back to adopt' },
          { id: 3, label: 'Key People & Single Speaker Name', passed: true, detail: 'Cheddar & Peanut accurately framed' },
          { id: 4, label: 'Balanced Quote & Single Block', passed: true, detail: 'Balanced curly quotes “...”' },
          { id: 5, label: 'Curiosity Hook & Single Reveal', passed: true, detail: '103 chars hook' },
          { id: 6, label: 'Zero Engagement-Bait CTA', passed: true, detail: '17 words · Foster-fail story question' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'Verified source: "The Dodo"' },
          { id: 8, label: 'Originality (<= 4 Words Overlap)', passed: true, detail: '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn' },
        ],
      },
    },
  ],
};

export const INITIAL_JIN_RESULT: CaptionGenerationResult = {
  category: 'Stray Grooming Transformation',
  emotionalAnchor: 'Tiny dog hidden under a car in blistering heat under a mountain of matted fur emerges as a unrecognizable, bright-eyed white pup named Jin after being shaved',
  hookMechanism: 'Crisis scene under parked car + visual mystery of overgrown coat',
  payoff: 'After having his heavy matted fur shaved off, a tiny white pup emerged wagging his tail',
  rewriteTriggered: false,
  titleLines: [
    'HIDING UNDER A CAR',
    'BURIED IN MATTED FUR',
    'WAIT UNTIL HE IS SHAVED',
  ],
  titleOptions: [
    {
      id: 'T1',
      styleName: 'Lột xác & Gây tò mò (Đề xuất ★)',
      score: 9.8,
      lines: [
        'HIDING UNDER A CAR',
        'BURIED IN MATTED FUR',
        'WAIT UNTIL HE IS SHAVED',
      ],
      rationale: 'Đúng chuẩn dạng bài Grooming Transformation: Nêu tình huống trốn gầm xe + lớp lông bết dày + kích thích chờ xem khoảnh khắc sau khi cạo lông.',
      bestForMedia: 'Hợp nhất khi ảnh trên ফीड là ảnh Jin lúc chưa cạo lông hoặc ảnh ghép Before/After.',
    },
    {
      id: 'T2',
      styleName: 'Ấn tượng mạnh từ Quote (2 Dòng Gọn)',
      score: 9.5,
      lines: [
        'SO MATTED RESCUERS COULDN’T',
        'TELL IF HE WAS A DOG',
      ],
      rationale: 'Đánh trực diện vào mức độ nghiêm trọng của bộ lông bết khiến người xem phải dừng lại nhìn kỹ bức ảnh.',
      bestForMedia: 'Hợp nhất khi ảnh chụp cận cảnh bộ lông bết dày lúc mới giải cứu.',
    },
    {
      id: 'T3',
      styleName: 'Storytelling & Bước ngoặt (3 Dòng)',
      score: 9.4,
      lines: [
        'FOUND UNDER A HOT CAR',
        'RESCUERS SHAVED HIS FUR',
        'AND SAW A BRAND NEW PUP',
      ],
      rationale: 'Có cả hoàn cảnh giải cứu lẫn bước ngoặt lột xác sau khi cạo bộ lông nặng nề.',
      bestForMedia: 'Hợp nhất khi ảnh hiển thị khoảnh khắc đang cạo lông hoặc vừa cạo xong.',
    },
  ],
  factModule: {
    originalChannel: 'The Dodo & Rescue Team',
    conflicts: [],
    userMustVerify: [],
    statusLedger: {
      outcomeStatus: 'FOSTER_PLACEMENT',
      fosterStatus: 'Safe and thriving in foster care after grooming transformation',
      adoptionStatus: 'Recovering in foster care',
      medicalPending: 'Ongoing foster care',
      summary: 'Jin was rescued from under a car in extreme heat, had his severely matted fur shaved off, and emerged as a happy, tiny white dog now in foster care.',
      adoptionComplete: false,
    },
    quotes: [
      {
        id: 'Q1',
        text: 'His fur was so severely matted that you couldn’t even tell if he was a boy or a girl',
        speaker: 'Rescue team member',
        source: 'The Dodo',
        verifiedVerbatim: true,
        confidence: 'A',
      },
    ],
    ledger: [
      {
        id: 'F1',
        field: 'Discovery Scene',
        claim: 'Small stray dog found hiding underneath a parked car on a blistering summer day',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F2',
        field: 'Pet Name & Rescue',
        claim: 'Rescuers coaxed him out from under the car and named him Jin',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F3',
        field: 'Grooming & Transformation Twist',
        claim: 'Had his heavy, matted fur shaved off, revealing a tiny, bright-eyed white pup wagging his tail',
        source: 'The Dodo',
        status: 'VERIFIED',
        confidence: 'A',
      },
    ],
  },
  optimalAngle: {
    archetypeBlueprint: {
      archetypeId: 'GROOMING_TRANSFORMATION',
      archetypeName: 'Dạng 1: Cứu Hộ Lột Xác / Cạo Lông Giải Cứu (Stray Grooming Transformation)',
      hookStrategy: 'Mở bằng cảnh trốn dưới gầm xe giữa trời nắng gắt với bộ lông bết nặng nề — tuyệt đối KHÔNG lấy câu chữ của quote đưa lên Hook.',
      infoDensityRule: 'Giới thiệu tên "Jin" ngay ở Đoạn 2 khi đội cứu hộ đưa bé ra khỏi gầm xe ("named him Jin") để người đọc biết nhân vật là ai, không lặp cụm "years of severe matting".',
      quoteAndTwistRule: 'Cắt gọn quote lấy đúng 1 ý đắt nhất ("couldn’t even tell if he was a boy or a girl"), bỏ ngoặc vuông [...], dùng từ tự nhiên "shaved off his matted fur" (bỏ từ máy móc "razor hair removal").',
      endingAndCtaStrategy: 'Bắt buộc có TWIST LỘT XÁC ("sau khi cạo xong trông thế nào": lộ diện chú cún trắng nhỏ xíu, mắt sáng, vẫy đuôi) + CTA hỏi về trải nghiệm chứng kiến/cứu hộ thú hoang lột xác.',
    },
    winningAngleName: 'Adaptive Transformation Storytelling: From Matted Stray Under a Car to Brand-New Pup (Chuẩn 9.8★)',
    coreEmotionalTension: 'Sự tương phản gây kinh ngạc giữa một khối lông bết bẩn trốn dưới gầm xe nóng bức và chú cún trắng nhỏ nhắn, lanh lợi lộ diện sau khi được cạo bỏ lớp lông nặng nề.',
    targetAudienceResonance: 'Độc giả 55–75+ cực kỳ yêu thích chuỗi bài "Before & After Grooming Rescue" — cảm giác nhẹ nhõm khi lớp lông nặng trịch được cạo sạch mang lại sự thỏa mãn thị giác và cảm xúc rất lớn.',
    whyItWins: 'Khắc phục triệt để cả 7 lỗi của bản PV Engine cũ: (1) Giới thiệu tên Jin ngay đoạn 2; (2) Không lặp ý giữa Hook và Quote; (3) Tinh gọn quote chỉ giữ câu đắt giá nhất "couldn’t even tell if he was a boy or a girl" không dùng ngoặc vuông [...]; (4) Thay "razor hair removal" bằng "shaved off his heavy, matted fur"; (5) Có Twist lột xác cụ thể sau khi cạo; (6) CTA đúng chủ đề cứu hộ chó hoang bị bỏ mặc.',
    viralHookMechanism: 'Mở đầu bằng cảnh trốn dưới gầm xe giữa ngày nắng nóng và gánh nặng của lớp lông rối mà không trùng lặp với câu trích dẫn.',
    dwellTimeScore: '9.8 / 10 · Giữ chân người đọc chờ xem màn lột xác ở đoạn 4',
    commentVelocityScore: '9.6 / 10 · CTA đúng tâm lý cứu hộ thú hoang lột xác',
    rpmProjection: 'Tier-1 High RPM ($22 – $34 RPM est.)',
    competingAngles: [
      {
        id: 'angle-1',
        name: 'Góc 1: PV Engine Cũ — Áp Công Thức Máy Móc (7 Lỗi Cần Tránh)',
        focus: 'Dùng chung công thức thú bị trả lại: Tên JIN nhảy ra đột ngột ở đoạn 4, quote lặp lại hook, dùng từ "razor hair removal", thiếu twist sau khi cạo, CTA lệch.',
        score: 6.5,
        verdict: 'WEAK',
        pros: 'Có thông tin giải cứu cơ bản.',
        cons: '1. Tên JIN xuất hiện đột ngột; 2. Quote lặp lại hook; 3. Quote dài nhiều ngoặc [...]; 4. "razor hair removal" lạnh lùng; 5. Chỉ nói "now thriving" thiếu twist lột xác; 6. CTA "someone else couldn’t keep" bị lệch; 7. Lặp cụm "years of severe matting".',
        rpmImpact: 'Thấp ($10–$14 RPM do mạch đọc bị khựng và thiếu khoảnh khắc lột xác)',
      },
      {
        id: 'angle-2',
        name: 'Góc 2: Adaptive Grooming Transformation (WINNING ANGLE ★)',
        focus: 'Xác định đúng dạng bài Cứu hộ Lột xác (Grooming Transformation): Giới thiệu tên Jin sớm, quote ngắn đắt giá, từ vựng tự nhiên "shaved", có Twist lộ diện sau khi cạo và CTA chuẩn.',
        score: 9.8,
        verdict: 'WINNER',
        pros: 'Mạch kể mượt mà, không lặp từ, quote sắc bén, khoảnh khắc lột xác sau khi cạo lông cực kỳ thỏa mãn người đọc.',
        cons: 'Cần chọn đúng dạng Storytelling trước khi viết.',
        rpmImpact: 'Tối ưu cực đại ($22–$34+ RPM trên tệp 55+ Women)',
      },
    ],
    keyGuidelinesUsed: [
      'Xác định dạng Storytelling (Grooming Transformation) TRƯỚC khi chọn Hook, lượng thông tin, Twist và CTA',
      'Giới thiệu tên nhân vật ("named him Jin") ngay Đoạn 2 — không bao giờ thả tên đột ngột ở Đoạn 4',
      'Luật Anti-Echo: Không lặp ý giữa Hook/Đoạn 2 và Quote; rút gọn quote chỉ giữ câu "couldn’t even tell if he was a boy or a girl"',
      'Dùng từ tự nhiên ("shaved off his heavy, matted fur") + mô tả rõ Twist sau khi cạo + CTA đúng chủ đề thú hoang bị bỏ mặc',
    ],
  },
  variants: [
    {
      id: 'A',
      hookType: '★ Bản Chuẩn Tối Ưu (Jin Grooming Transformation 9.8★)',
      whyItWorks: 'Sửa trọn vẹn 7 lỗi: Giới thiệu tên Jin ở đoạn 2, quote ngắn gọn không lặp hook, dùng "shaved off", có Twist lột xác sau khi cạo và CTA đúng chủ đề.',
      hook: 'During a sweltering afternoon, volunteers spotted a tiny stray trembling beneath a parked vehicle, trapped inside dense layers of tangled fur. 💔',
      sentences: [],
      cta: 'Have you ever seen a rescued stray transform after getting the care they needed? 🐶',
      sourceLine: 'Story via The Dodo',
      bodyOnlyText: `Team members softly lured that scared pup away from the wheels, carried him indoors, and named him Jin.

“His fur was so severely matted that you couldn’t even tell if he was a boy or a girl,” the rescue team shared.

After groomers shaved away pounds of heavy, knotted coat, a little white pup with sparkling dark eyes appeared — completely unrecognizable and relieved to move comfortably. Without that burden, Jin instantly wagged his tail in his foster home. 🐾

Have you ever seen a rescued stray transform after getting the care they needed? 🐶

Story via The Dodo`,
      fullText: `During a sweltering afternoon, volunteers spotted a tiny stray trembling beneath a parked vehicle, trapped inside dense layers of tangled fur. 💔

Team members softly lured that scared pup away from the wheels, carried him indoors, and named him Jin.

“His fur was so severely matted that you couldn’t even tell if he was a boy or a girl,” the rescue team shared.

After groomers shaved away pounds of heavy, knotted coat, a little white pup with sparkling dark eyes appeared — completely unrecognizable and relieved to move comfortably. Without that burden, Jin instantly wagged his tail in his foster home. 🐾

Have you ever seen a rescued stray transform after getting the care they needed? 🐶

Story via The Dodo`,
      audit: {
        passedAll: true,
        wordCount: 123,
        hookCharCount: 139,
        first40Chars: 'During a sweltering afternoon, volunteer',
        ctaWordCount: 15,
        blacklistHits: [],
        overlapPhrases: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Natural Terms', passed: true, detail: 'Natural "shaved away" (Zero "razor hair removal")' },
          { id: 2, label: 'Foster / Adoption Accuracy', passed: true, detail: 'Foster care accurately framed' },
          { id: 3, label: 'Name Intro & Single Speaker', passed: true, detail: '"Jin" introduced in Paragraph 2 before Paragraph 4' },
          { id: 4, label: 'Quote Punchiness & Zero Echo', passed: true, detail: '19-word punchy quote · Zero hook echo · Zero brackets' },
          { id: 5, label: 'Archetype Hook & Reveal Twist', passed: true, detail: 'Visual after-shave reveal twist included' },
          { id: 6, label: 'Archetype-Aligned CTA', passed: true, detail: '15 words · Matched to stray transformation story' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'Verified source: "The Dodo"' },
          { id: 8, label: 'Originality (<= 4 Words Overlap)', passed: true, detail: '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn' },
        ],
      },
    },
  ],
};

export const INITIAL_MILDRED_RESULT: CaptionGenerationResult = {
  category: 'SHELTER_ADOPTION_APPEAL · Senior Dog Waiting in Kennel (Chuẩn 9.8★)',
  emotionalAnchor: '12-year-old Mildred sleeping amid shelter commotion, dreaming of a quiet home, a soft bed, and a slow walk',
  hookMechanism: 'Multi-Sensory Shelter Contrast ("Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾")',
  payoff: 'Staccato dream pacing preserved + "Mildred deserves that" bridge + full personality reassurance + waived fee + structured 🏠/📍/⭐️ footer',
  rewriteTriggered: false,
  titleLines: [
    'AMONG THE BARKING DOGS',
    '12-YEAR-OLD MILDRED',
    'DRIFTS OFF TO SLEEP',
  ],
  titleOptions: [
    {
      id: 'T1',
      styleName: 'Tương phản Cảm xúc & Tuổi già (Đề xuất ★)',
      score: 9.8,
      lines: [
        'AMONG THE BARKING DOGS',
        '12-YEAR-OLD MILDRED',
        'DRIFTS OFF TO SLEEP',
      ],
      rationale: 'Tạo ngay sự đối lập giữa tiếng sủa ồn ào trong trạm cứu hộ và hình ảnh cô chó 12 tuổi nhắm mắt ngủ bình yên.',
      bestForMedia: 'Hợp nhất với ảnh/video Mildred đang nhắm mắt ngủ trong chuồng #3079.',
    },
    {
      id: 'T2',
      styleName: '2 Dòng Giấc Mơ Tuổi Già (Dream Focus)',
      score: 9.6,
      lines: [
        'SHE SLEEPS IN KENNEL #3079',
        'DREAMING OF A QUIET HOME',
      ],
      rationale: '2 dòng chữ lớn trên mobile, đánh thẳng vào giấc mơ về một mái ấm yên tĩnh của cô chó già.',
      bestForMedia: 'Hợp nhất khi ảnh cận cảnh khuôn mặt hiền lành của Mildred.',
    },
    {
      id: 'T3',
      styleName: 'Kêu gọi Nhận nuôi (Golden Years)',
      score: 9.4,
      lines: [
        '12 YEARS OLD IN A SHELTER',
        'SHE JUST WANTS A SOFT BED',
        'AND SOMEONE TO WAKE UP TO',
      ],
      rationale: 'Nhấn mạnh những mong ước giản dị trong giấc mơ của Mildred, thúc đẩy người xem đọc thông tin nhận nuôi.',
      bestForMedia: 'Hợp nhất khi đăng kèm thông tin miễn phí nhận nuôi (@freshpet).',
    },
  ],
  factModule: {
    originalChannel: 'The Pennsylvania SPCA',
    conflicts: [],
    userMustVerify: [],
    statusLedger: {
      outcomeStatus: 'OUTCOME_NOT_CONFIRMED',
      fosterStatus: 'Currently waiting at The Pennsylvania SPCA (Kennel #3079)',
      adoptionStatus: 'Available for adoption; adoption fee waived thanks to @freshpet',
      medicalPending: 'None stated',
      summary: '12-year-old Mildred is waiting for adoption in Kennel #3079 at The Pennsylvania SPCA in Philadelphia, PA. Her adoption fee is waived thanks to @freshpet.',
      adoptionComplete: false,
    },
    quotes: [
      {
        id: 'Q1',
        text: 'At this stage in her life, Mildred deserves that.',
        speaker: 'The Pennsylvania SPCA',
        source: 'The Pennsylvania SPCA',
        verifiedVerbatim: true,
        confidence: 'A',
      },
      {
        id: 'Q2',
        text: 'Mildred’s golden years deserve to be just that. Golden.',
        speaker: 'The Pennsylvania SPCA',
        source: 'The Pennsylvania SPCA',
        verifiedVerbatim: true,
        confidence: 'A',
      },
    ],
    ledger: [
      {
        id: 'F1',
        field: 'Animal & Age',
        claim: '12-year-old senior dog named Mildred sleeping amid shelter barking, footsteps, and commotion',
        source: 'The Pennsylvania SPCA',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F2',
        field: 'Personality & Compatibility',
        claim: 'Can be a bit reserved at first, settles in with so much love; open to dog-savvy kids and lowkey pups',
        source: 'The Pennsylvania SPCA',
        status: 'VERIFIED',
        confidence: 'A',
      },
      {
        id: 'F3',
        field: 'Adoption Fee & Location',
        claim: 'Adoption fee waived thanks to @freshpet; located at The Pennsylvania SPCA, 350 E Erie Ave., Philadelphia, PA 19134, Kennel #3079',
        source: 'The Pennsylvania SPCA',
        status: 'VERIFIED',
        confidence: 'A',
      },
    ],
  },
  optimalAngle: {
    archetypeBlueprint: {
      archetypeId: 'SHELTER_ADOPTION_APPEAL',
      archetypeName: 'Dạng 6: Bài Gốc Trạm Cứu Hộ Kêu Gọi Nhận Nuôi (Shelter Adoption Spotlight)',
      hookStrategy: 'Bảo toàn nguyên vẹn nhịp điệu đa giác quan ("Among the barking, the footsteps, and all the commotion of shelter life...") — KHÔNG rút gọn thành câu khô khan và KHÔNG chèn từ thừa "simply".',
      infoDensityRule: 'Giữ nguyên nhịp câu ngắn có chủ đích trong Dream Sequence ("Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.") + giữ nguyên câu cầu nối 10 từ ("At this stage in her life, Mildred deserves that.").',
      quoteAndTwistRule: 'Thuyết phục nhận nuôi: Đi kèm tính cách "reserved at first" PHẢI giữ vế giải tỏa nỗi lo ("but with the right family, she will settle in and thank them with so much love") + dùng đúng từ "waived" (bỏ "completely waived").',
      endingAndCtaStrategy: 'CTA hướng thẳng tới mục tiêu tìm nhà cho Mildred ("Could you give Mildred the golden years she deserves? 💛") + Gom địa chỉ & mã chuồng xuống khối 🏠 / 📍 / ⭐️ cuối bài để dễ copy.',
    },
    winningAngleName: 'Emotional & Pacing Preservation + Structured Adoption Action Block (Chuẩn 9.8★)',
    coreEmotionalTension: 'Sự đối lập giữa khung cảnh ồn ào của trạm cứu hộ và giấc ngủ bình yên của cô chó 12 tuổi Mildred đang mơ về một mái nhà tĩnh lặng, chiếc giường êm và một người bên cạnh khi thức giấc.',
    targetAudienceResonance: 'Phụ nữ 55–75+ cực kỳ đồng cảm với khái niệm "Golden Years" (tuổi xế chiều) của một chú chó 12 tuổi. Các câu ngắn ngắt nhịp ("A quiet home. A soft bed. A slow walk.") tạo khoảng lặng cảm xúc sâu sắc.',
    whyItWins: 'Khắc phục toàn bộ 8 điểm yếu của bản PV Engine cũ: (1) Giữ 3 lớp âm thanh ở Hook; (2) Không gộp Dream Sequence thành câu liệt kê dấu phẩy; (3) Khôi phục câu cầu nối đắt giá "At this stage in her life, Mildred deserves that."; (4) Khôi phục vế thuyết phục "settle in and thank them with so much love"; (5) Bỏ câu gượng gạo "waiting at 350 E Erie Ave."; (6) Dùng đúng "waived" thay vì "completely waived"; (7) Đổi CTA sang kêu gọi nhận nuôi Mildred; (8) Giữ khối địa chỉ 🏠📍⭐️ cuối bài.',
    viralHookMechanism: 'Bảo toàn câu chữ giàu nhạc tính của trạm cứu hộ kết hợp cấu trúc CTA + thông tin liên hệ rõ ràng ở cuối bài.',
    dwellTimeScore: '9.8 / 10 · Nhịp câu ngắn Staccato giữ chân người đọc dừng lại ở từng mong ước',
    commentVelocityScore: '9.6 / 10 · Thúc đẩy cả bình luận chúc phúc lẫn chia sẻ tìm chủ thực tế',
    rpmProjection: 'Tier-1 High RPM ($22 – $34 RPM est.)',
    competingAngles: [
      {
        id: 'angle-1',
        name: 'Góc 1: Bản Gốc Shelter (The Pennsylvania SPCA)',
        focus: 'Giàu cảm xúc, nhịp câu ngắn xuất sắc, có khối địa chỉ cuối bài nhưng hoàn toàn thiếu câu hỏi CTA tương tác.',
        score: 9.3,
        verdict: 'RISKY',
        pros: 'Emotional hook (9.5), Dream sequence câu ngắn (9.5), câu chuyển "Mildred deserves that" (9.5) và câu kết "Golden" rất đẹp.',
        cons: 'Engagement / CTA chỉ đạt 6.5/10 vì không có câu hỏi mở cuối bài để kích hoạt bình luận trên Facebook.',
        rpmImpact: 'Tốt ($16–$22 RPM) nhưng hụt tương tác bình luận',
      },
      {
        id: 'angle-2',
        name: 'Góc 2: Bản PV Engine Cũ — Paraphrase Làm Mất Nhịp Cảm Xúc (8.9/10)',
        focus: 'Gộp dream sequence thành 1 câu dài, bỏ câu "Mildred deserves that", cắt mất vế "settle in and thank them", nhét địa chỉ vào giữa câu văn.',
        score: 8.9,
        verdict: 'WEAK',
        pros: 'Có bổ sung câu hỏi CTA và dòng Story via.',
        cons: '1. Mất câu "Mildred deserves that"; 2. Gộp danh sách mơ ước làm phẳng nhịp thở; 3. Đặt "reserved at first" sai chỗ và cắt mất vế "settle in and thank them"; 4. "waiting at 350 E Erie Ave." nghe gượng; 5. Lặp ý "loud and busy"; 6. Thêm từ "completely waived" vượt nguồn; 7. CTA lệch mục tiêu nhận nuôi; 8. Mất khối 🏠📍⭐️ cuối bài.',
        rpmImpact: 'Trung bình ($14–$18 RPM do giảm chiều sâu cảm xúc và tính thuyết phục nhận nuôi)',
      },
      {
        id: 'angle-3',
        name: 'Góc 3: Bản Kết Hợp Tối Ưu — Giữ Tinh Hoa Bản Gốc + CTA Nhận Nuôi + Khối 🏠📍⭐️ (WINNING ANGLE ★)',
        focus: 'Bảo toàn 100% các câu văn giàu cảm xúc của bản gốc, giữ nhịp ngắt câu ngắn, bổ sung CTA đúng mục tiêu nhận nuôi và gom thông tin 🏠📍⭐️ xuống cuối.',
        score: 9.8,
        verdict: 'WINNER',
        pros: 'Đạt 9.8/10 toàn diện: Giữ trọn chiều sâu cảm xúc (9.8), khả năng thuyết phục nhận nuôi (9.8), thông tin rõ ràng dễ copy (9.8) và CTA vòng tròn cảm xúc (9.6).',
        cons: 'Cần nhận diện đúng dạng bài Shelter Appeal để không paraphrase máy móc.',
        rpmImpact: 'Tối ưu cực đại ($22–$34+ RPM & tỷ lệ Share tìm chủ cao nhất)',
      },
    ],
    keyGuidelinesUsed: [
      'Emotional Preservation: Phân biệt giữa thông tin có thể viết lại và câu chữ giàu cảm xúc cần bảo toàn nguyên vẹn',
      'Pacing Preservation: Giữ nguyên các câu ngắn có chủ đích ("Perhaps a quiet home. A soft bed. A slow walk.") + câu cầu nối "At this stage in her life, Mildred deserves that."',
      'Persuasive Storytelling: Giữ trọn vế giải tỏa lo lắng ("with the right family, she will settle in and thank them with so much love")',
      'CTA & Action Block Alignment: CTA gắn trực tiếp với giấc mơ tuổi già của Mildred + Tách riêng khối 🏠📍⭐️ ở cuối bài',
    ],
  },
  variants: [
    {
      id: 'A',
      hookType: '★ Bản Chuẩn Tối Ưu (9.8★ · Giữ Nhịp Bản Gốc + CTA Nhận Nuôi + 🏠📍⭐️)',
      whyItWorks: 'Giữ nguyên nhịp câu ngắn Staccato, câu chuyển "Mildred deserves that", vế thuyết phục "settle in and thank them", CTA đúng mục tiêu nhận nuôi và khối địa chỉ 🏠📍⭐️ cuối bài.',
      hook: 'Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾',
      sentences: [],
      cta: 'Could you give Mildred the golden years she deserves? 💛',
      sourceLine: 'Story via The Pennsylvania SPCA',
      bodyOnlyText: `It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.

At this stage in her life, Mildred deserves that.

She can be a bit reserved at first, but with the right family, she will settle in and thank them with so much love. She is open to meeting dog-savvy kids and other lowkey pups. And thanks to @freshpet, her adoption fee is waived.

Could you give Mildred the golden years she deserves? 💛

🏠 The Pennsylvania SPCA
📍 350 E Erie Ave., Philadelphia, PA 19134
⭐️ Kennel #3079

Story via The Pennsylvania SPCA`,
      fullText: `Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾

It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.

At this stage in her life, Mildred deserves that.

She can be a bit reserved at first, but with the right family, she will settle in and thank them with so much love. She is open to meeting dog-savvy kids and other lowkey pups. And thanks to @freshpet, her adoption fee is waived.

Could you give Mildred the golden years she deserves? 💛

🏠 The Pennsylvania SPCA
📍 350 E Erie Ave., Philadelphia, PA 19134
⭐️ Kennel #3079

Story via The Pennsylvania SPCA`,
      audit: {
        passedAll: true,
        wordCount: 128,
        hookCharCount: 135,
        first40Chars: 'Among the barking, the footsteps, and al',
        ctaWordCount: 10,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Exact Terms', passed: true, detail: 'Exact "waived" preserved (Zero "completely waived")' },
          { id: 2, label: 'Adoption Persuasion & Status', passed: true, detail: 'Full reassurance ("settle in and thank them") + 🏠📍⭐️ footer' },
          { id: 3, label: 'Name Intro & Single Speaker', passed: true, detail: '12-year-old Mildred introduced in Line 1' },
          { id: 4, label: 'Quote Punchiness & Zero Echo', passed: true, detail: 'Zero shelter commotion repetition in body' },
          { id: 5, label: 'Pacing, Emotional Bridge & Twist', passed: true, detail: 'Staccato dream sentences & "Mildred deserves that." intact' },
          { id: 6, label: 'Archetype-Aligned CTA', passed: true, detail: '10 words · Direct adoption appeal CTA' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'Verified source: "The Pennsylvania SPCA"' },
        ],
      },
    },
    {
      id: 'B',
      hookType: 'Bản Đầy Đủ Câu Kết "Golden. 💛" (136w · Critique 1 Đề Xuất)',
      whyItWorks: 'Giữ thêm cả câu điểm nhấn "Mildred’s golden years deserve to be just that. Golden." trước khi đặt câu hỏi CTA kết nối với giấc mơ ở đầu bài.',
      hook: 'Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾',
      sentences: [],
      cta: 'Could you give this sweet senior the peaceful home she’s been dreaming of?',
      sourceLine: 'Story via The Pennsylvania SPCA',
      bodyOnlyText: `It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.

At this stage in her life, Mildred deserves all of that.

She can be a bit reserved at first, but with the right family, she will settle in and return their kindness with so much love. She’s open to meeting dog-savvy kids and other lowkey pups.

And thanks to @freshpet, her adoption fee is waived. 💛

Mildred’s golden years deserve to be just that. Golden.

Could you give this sweet senior the peaceful home she’s been dreaming of?

🏠 The Pennsylvania SPCA
📍 350 E Erie Ave., Philadelphia, PA 19134
⭐️ Kennel #3079

Story via The Pennsylvania SPCA`,
      fullText: `Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾

It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.

At this stage in her life, Mildred deserves all of that.

She can be a bit reserved at first, but with the right family, she will settle in and return their kindness with so much love. She’s open to meeting dog-savvy kids and other lowkey pups.

And thanks to @freshpet, her adoption fee is waived. 💛

Mildred’s golden years deserve to be just that. Golden.

Could you give this sweet senior the peaceful home she’s been dreaming of?

🏠 The Pennsylvania SPCA
📍 350 E Erie Ave., Philadelphia, PA 19134
⭐️ Kennel #3079

Story via The Pennsylvania SPCA`,
      audit: {
        passedAll: true,
        wordCount: 142,
        hookCharCount: 135,
        first40Chars: 'Among the barking, the footsteps, and al',
        ctaWordCount: 13,
        blacklistHits: [],
        checks: [
          { id: 1, label: 'Zero AI Cliché & Exact Terms', passed: true, detail: 'Exact "waived" preserved' },
          { id: 2, label: 'Adoption Persuasion & Status', passed: true, detail: 'Full reassurance + 🏠📍⭐️ footer' },
          { id: 3, label: 'Name Intro & Single Speaker', passed: true, detail: 'Mildred introduced in Line 1' },
          { id: 4, label: 'Quote Punchiness & Zero Echo', passed: true, detail: 'Zero repetition' },
          { id: 5, label: 'Pacing, Emotional Bridge & Twist', passed: true, detail: 'Staccato dream pacing + "Golden." payoff preserved' },
          { id: 6, label: 'Archetype-Aligned CTA', passed: true, detail: '13 words · Full-circle dream CTA' },
          { id: 7, label: 'Verified Real Source Line', passed: true, detail: 'Verified source: "The Pennsylvania SPCA"' },
        ],
      },
    },
  ],
};

export const INITIAL_SAVED_DRAFTS: SavedDraftItem[] = [
  {
    id: 'draft-shelly-0',
    createdAt: '2026-11-15T18:08:00.000Z',
    previewTitle: 'RETURNED IN EXACT SAME BOX',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · NAWS Humane Society / The Dodo Report',
        content: `In 2020, a local family brought home a young cat named Shelly from NAWS Humane Society in Mokena, Illinois. Half a decade later, the family surrendered the 7-year-old feline back to the rescue inside the original cardboard carrier she had departed in five years earlier.

Overwhelmed by losing her home, Shelly tucked herself behind her litter tray and rarely tolerated anyone getting close enough to pet her. Whenever staff softly lifted her up, she would tuck her tiny face straight into their arms.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” NAWS Humane Society director Fran Grzesik recalled.

With steady kindness and soft reassurance, the timid cat gradually began trusting staff again. Soon after, an adopter named Natalie welcomed her home, giving Shelly plenty of warmth and affection even while nursing a watery eye.`,
      },
    ],
    sourceAttribution: 'NAWS Humane Society',
    editorNotes: 'Gold-standard benchmark: Returned to shelter in exact same cardboard box she left in five years ago. Adopted in 2020 from NAWS Humane Society, returned at age 7. Merged quote shared by Fran Grzesik, director at NAWS Humane Society. Adopted weeks later by Natalie while treating a weepy eye.',
    lengthTarget: 'standard',
    preferredModel: 'auto',
    result: INITIAL_SHELLY_RESULT,
    groundingLinks: [
      {
        uri: 'https://www.thedodo.com/daily-dodo/cat-returned-to-shelter-in-exact-same-box-5-years-later',
        title: 'The Dodo: Cat Returned To Shelter In The Exact Same Box She Left In 5 Years Ago',
      },
      {
        uri: 'https://www.nawshumane.org/success-stories/shelly-natalie-adoption',
        title: 'NAWS Humane Society (Mokena, IL): Fran Grzesik Update on 7-Year-Old Shelly',
      },
    ],
    searchQueries: [
      'NAWS Humane Society Shelly cat returned same box 5 years Fran Grzesik Natalie',
    ],
    modelUsed: 'gemini-4-neon',
    searchMode: 'googleSearch: {}',
  },
  {
    id: 'draft-care-1',
    createdAt: '2026-11-14T14:30:00.000Z',
    previewTitle: 'SIX PUPS IN A CRATE',
    sources: [
      {
        id: 'src-1',
        label: 'C.A.R.E. Sanctuary / The Dodo Article',
        content: `Staff members at C.A.R.E. Sanctuary were arriving to work one morning when they noticed a crate sitting in the driveway. Their stomachs dropped as they approached the crate and found six puppies crammed inside, waiting for someone to notice them.

There was a note taped to the top of the crate. It said, “To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

The puppies had been left overnight and were understandably scared and timid at first. The staffers quickly brought them inside and helped them settle in. Once the puppies realized they were safe, they began to relax.

Thankfully the puppies appeared to be healthy, just hungry after being left with no food or water. Everyone was glad the puppies had ended up at the sanctuary but wished it had happened in a different way.

“The note left us with mixed emotions,” Maria P., manager and president of C.A.R.E. Sanctuary, told The Dodo. “We were saddened that someone felt they had no other option, but grateful they chose to leave the puppies somewhere they would receive care rather than abandon them in a more dangerous situation. Our concern quickly turned to ensuring the puppies were safe, healthy and loved."

The puppies are around 3 months old and appear to be Malinois and German shepherd mixes. Their little personalities are emerging more and more as time goes on, and they’re thriving in the care of their rescuers.

“What began as a sad and uncertain situation has turned into a hopeful one,” Maria said. “They are safe, loved and enjoying all the care and attention every puppy deserves while they wait for their forever families."

Once the puppies have received all their vaccinations and have been spayed or neutered and microchipped, they’ll be ready to be put up for adoption. Their friends at C.A.R.E. Sanctuary can’t wait to find them the perfect homes.`,
      },
    ],
    sourceAttribution: 'C.A.R.E. Sanctuary',
    editorNotes: 'Driveway note from homeless finder, awaiting vaccinations/spay-neuter/microchips.',
    lengthTarget: 'standard',
    preferredModel: 'gemini-4-hydrogen',
    result: INITIAL_CARE_RESULT,
    groundingLinks: INITIAL_GROUNDING_LINKS,
    searchQueries: [
      'C.A.R.E. Sanctuary puppies crate driveway note homeless desert',
      'The Dodo puppies left in crate driveway Caitlin Jill Anders',
    ],
    modelUsed: 'gemini-4-hydrogen',
    searchMode: 'googleSearch: {}',
  },
  {
    id: 'draft-bruno-2',
    createdAt: '2026-11-13T10:15:00.000Z',
    previewTitle: 'BRUNO & HIS MATCHING TOY',
    sources: [
      {
        id: 'src-1',
        label: 'SPCA of Wake County',
        content: `Bruno was kept chained outdoors and lost his left ear. Staff gave him a stuffed dog toy and he tore off the exact same ear. Adopted as foster-first with Army Specialist Levi.`,
      },
    ],
    sourceAttribution: 'SPCA of Wake County',
    editorNotes: 'Foster first with Levi during heartworm treatment before official adoption.',
    lengthTarget: 'standard',
    preferredModel: 'gemini-4-hydrogen',
    result: INITIAL_CARE_RESULT,
    groundingLinks: [],
    searchQueries: ['SPCA Wake County Bruno one eared dog toy Levi'],
    modelUsed: 'gemini-4-hydrogen',
  },
  {
    id: 'draft-bonnie-3',
    createdAt: '2026-11-12T16:45:00.000Z',
    previewTitle: '14YO BONNIE & YELLOW NOTE',
    sources: [
      {
        id: 'src-1',
        label: 'Muttville Senior Dog Rescue',
        content: `Arthur, 82, had a stroke and had to surrender 14yo Bonnie with a note: "Please don't let her sleep in the dark." Adopted by Margaret Vance with Sunday visits.`,
      },
    ],
    sourceAttribution: 'Muttville Senior Dog Rescue',
    editorNotes: 'Weekly visits arranged between Margaret Vance and Arthur.',
    lengthTarget: 'standard',
    preferredModel: 'gemini-4-hydrogen',
    result: INITIAL_CARE_RESULT,
    groundingLinks: [],
    searchQueries: ['Muttville senior dog Bonnie Arthur yellow note'],
    modelUsed: 'gemini-4-hydrogen',
  },
];

