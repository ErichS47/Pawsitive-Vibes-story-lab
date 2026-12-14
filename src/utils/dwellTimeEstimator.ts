import { countWords } from './auditor.ts';

export interface NarrativeStageEstimate {
  stageNumber: number;
  name: string;
  vietnameseName: string;
  targetPacingSec: number;
  estimatedSec: number;
  retentionPct: number;
  flowPattern: string;
  status: 'optimal' | 'good' | 'warning';
  diagnostic: string;
}

export interface DwellTimeFlowDiagnostic {
  id: string;
  label: string;
  passed: boolean;
  scoreBonus: string;
  detail: string;
}

export interface DwellTimeAnalysis {
  totalDwellTimeSec: number;
  grade: 'ELITE' | 'STRONG' | 'MODERATE' | 'LOW';
  gradeLabel: string;
  predictedRPM: string;
  rpmTier: 'tier-1-high' | 'tier-1-med' | 'standard';
  vsMedianFacebook: string;
  readingSpeedWpm: number;
  wordCount: number;
  paragraphCount: number;
  avgWordsPerParagraph: number;
  breakdown: {
    baseReadingSec: number;
    breathingPacingBonusSec: number;
    seeMoreExpansionBonusSec: number;
    quoteImmersionBonusSec: number;
    nameListScanningBonusSec: number;
    tactileSensoryBonusSec: number;
  };
  stages: NarrativeStageEstimate[];
  flowDiagnostics: DwellTimeFlowDiagnostic[];
}

/**
 * Estimates and visualizes the predicted 'Dwell Time' for high-RPM pet/human-interest posts,
 * specifically calibrated for 55–75+ female audience behavior on Facebook.
 */
export function estimateCaptionDwellTime(captionText: string): DwellTimeAnalysis {
  const clean = captionText.trim();
  if (!clean) {
    return {
      totalDwellTimeSec: 0,
      grade: 'LOW',
      gradeLabel: 'Chưa có dữ liệu',
      predictedRPM: '$0.00',
      rpmTier: 'standard',
      vsMedianFacebook: '0s',
      readingSpeedWpm: 195,
      wordCount: 0,
      paragraphCount: 0,
      avgWordsPerParagraph: 0,
      breakdown: {
        baseReadingSec: 0,
        breathingPacingBonusSec: 0,
        seeMoreExpansionBonusSec: 0,
        quoteImmersionBonusSec: 0,
        nameListScanningBonusSec: 0,
        tactileSensoryBonusSec: 0,
      },
      stages: [],
      flowDiagnostics: [],
    };
  }

  // 1. Core word count and paragraph parsing
  const words = countWords(clean);
  const paragraphs = clean
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const paragraphCount = paragraphs.length;
  const avgWordsPerParagraph = paragraphCount > 0 ? Math.round(words / paragraphCount) : 0;

  // Reading speed calibrated for 55–75+ audience on mobile: ~190 WPM (3.17 words/sec)
  const readingSpeedWpm = 190;
  const baseReadingSec = Math.round((words / readingSpeedWpm) * 60 * 10) / 10;

  // 2. Narrative Flow & Eye-Pacing (Paragraph Breathing)
  // Optimal benchmark: 5–7 micro-paragraphs (1-2 sentences per paragraph)
  let breathingPacingBonusSec = 0;
  if (paragraphCount >= 5 && paragraphCount <= 8 && avgWordsPerParagraph <= 28) {
    breathingPacingBonusSec = 5.2; // Ideal eye-pacing micro-rests
  } else if (paragraphCount >= 3 && paragraphCount <= 9) {
    breathingPacingBonusSec = 2.8;
  } else {
    breathingPacingBonusSec = -4.5; // Dense block penalty: readers skim or abandon early
  }

  // 3. Sensory Hook & "See more" intent bonus
  const firstParagraph = paragraphs[0] || '';
  const firstParaCharCount = firstParagraph.length;
  let seeMoreExpansionBonusSec = 0;
  const hasSensoryHook =
    firstParaCharCount <= 145 &&
    /(noticed|spotted|driveway|crate|box|dirt|canal|bỏ lại|thùng|lồng|sa mạc|đường vào|hộp)/i.test(firstParagraph);

  if (hasSensoryHook) {
    seeMoreExpansionBonusSec = 6.8; // User consciously taps "See more", locking active focus
  } else if (firstParaCharCount <= 160) {
    seeMoreExpansionBonusSec = 3.5;
  } else {
    seeMoreExpansionBonusSec = 1.0;
  }

  // 4. Verbatim Quote Immersion
  // Quotes cause readers to slow reading speed by 35% and absorb verbatim dialogue
  const quotesFound = clean.match(/[“"'][^“”"']{10,}[“”"']/g) || [];
  const quoteCount = quotesFound.length;
  let quoteImmersionBonusSec = 0;
  if (quoteCount >= 2) {
    quoteImmersionBonusSec = 8.4; // Dual quote (Intake quote + tactile closing reflection)
  } else if (quoteCount === 1) {
    quoteImmersionBonusSec = 5.1;
  }

  // 5. Gold Dust Name List & Inspection Factor (The #1 Dwell Time & Comment Driver)
  // Examples: "River, Brooks, Dewdrop, Misty, Bay, Kai, Hudson, Wells, Banks, Nile and Hydro"
  const hasNameList =
    /([A-Z][a-z]+,\s+){3,}/.test(clean) ||
    /(River|Brooks|Dewdrop|Misty|Bay|Kai|Hudson|Wells|Banks|Nile|Hydro)/i.test(clean) ||
    /Which name is your favorite/i.test(clean) ||
    /tên nào|bạn thích nhất/i.test(clean);

  let nameListScanningBonusSec = 0;
  if (hasNameList) {
    // Readers pause to inspect each name to choose their favorite before commenting
    nameListScanningBonusSec = 13.5;
  }

  // 6. Tactile & Empathy Vocabulary (Stimulates maternal / protective instinct)
  const hasTactileWords =
    /(babies|baby|hold them|safe|thriving|relax|gentle|warm|hungry|thirsty|loves|bé con|ấm áp|an toàn|ôm|bế)/i.test(
      clean
    );
  const tactileSensoryBonusSec = hasTactileWords ? 4.2 : 1.0;

  // Calculate Total Predicted Dwell Time
  const rawDwellTime =
    baseReadingSec +
    breathingPacingBonusSec +
    seeMoreExpansionBonusSec +
    quoteImmersionBonusSec +
    nameListScanningBonusSec +
    tactileSensoryBonusSec;

  const totalDwellTimeSec = Math.max(12, Math.round(rawDwellTime * 10) / 10);

  // Grade & RPM Tier evaluation
  let grade: 'ELITE' | 'STRONG' | 'MODERATE' | 'LOW' = 'LOW';
  let gradeLabel = 'Sub-Optimal (< 30s)';
  let predictedRPM = '$5 – $9 RPM (Low Engagement)';
  let rpmTier: 'tier-1-high' | 'tier-1-med' | 'standard' = 'standard';

  if (totalDwellTimeSec >= 48) {
    grade = 'ELITE';
    gradeLabel = 'Elite Benchmark (9.5+ Điểm · Siêu Giữ Chân)';
    predictedRPM = '$22 – $36+ RPM (Tier-1 Viral Peak)';
    rpmTier = 'tier-1-high';
  } else if (totalDwellTimeSec >= 38) {
    grade = 'STRONG';
    gradeLabel = 'Strong Performer (8.5–9.4 Điểm)';
    predictedRPM = '$15 – $22 RPM (High Yield)';
    rpmTier = 'tier-1-med';
  } else if (totalDwellTimeSec >= 28) {
    grade = 'MODERATE';
    gradeLabel = 'Standard Average (7.0–8.4 Điểm)';
    predictedRPM = '$9 – $14 RPM (Median)';
    rpmTier = 'standard';
  }

  const fbMedianDwellSec = 22.0;
  const diffFromMedian = Math.round((totalDwellTimeSec - fbMedianDwellSec) * 10) / 10;
  const vsMedianFacebook =
    diffFromMedian >= 0 ? `+${diffFromMedian}s vs FB Median` : `${diffFromMedian}s vs FB Median`;

  // 7. Stage-by-Stage Narrative Retention Curve
  // Projections across the 5 canonical beats of high-RPM stories
  const stages: NarrativeStageEstimate[] = [
    {
      stageNumber: 1,
      name: 'Visual Hook & Fold Break',
      vietnameseName: 'Nhịp 1: Hook Thị Giác & Điểm Cắt "See more"',
      targetPacingSec: 6.0,
      estimatedSec: Math.round((seeMoreExpansionBonusSec + 4.0) * 10) / 10,
      retentionPct: 96,
      flowPattern: 'Sensory Observation without spoiler',
      status: hasSensoryHook ? 'optimal' : firstParaCharCount <= 160 ? 'good' : 'warning',
      diagnostic:
        firstParaCharCount <= 135
          ? `Tối ưu (${firstParaCharCount} ký tự): Không bị cắt cụt trước nút "See more".`
          : `Cảnh báo: Dài ${firstParaCharCount} ký tự, có thể bị đẩy xuống dưới nếp gấp.`,
    },
    {
      stageNumber: 2,
      name: 'Two-Phase Discovery & Assessment',
      vietnameseName: 'Nhịp 2: Phát Hiện 2 Thời Điểm & Trích Dẫn Ban Đầu',
      targetPacingSec: 10.5,
      estimatedSec: Math.round((baseReadingSec * 0.25 + (quoteCount > 0 ? 3.5 : 0)) * 10) / 10,
      retentionPct: 91,
      flowPattern: 'Distinct Finder vs Rescue Arrival',
      status: quoteCount > 0 ? 'optimal' : 'good',
      diagnostic:
        quoteCount > 0
          ? `Có trích dẫn nguồn chuẩn: Tạo độ tin cậy và khựng lại đọc kỹ.`
          : 'Chưa có trích dẫn hiện trường: Tốc độ lướt trôi nhanh.',
    },
    {
      stageNumber: 3,
      name: 'Intermediate Care Arc',
      vietnameseName: 'Nhịp 3: Cầu Nối Phục Hồi Y Tế & Chuyển Tiếp Foster',
      targetPacingSec: 9.0,
      estimatedSec: Math.round((baseReadingSec * 0.22 + 1.5) * 10) / 10,
      retentionPct: 86,
      flowPattern: 'Medical checkup + meals before foster',
      status: /(medical|meals|hydrat|tiêm|chăm sóc|phục hồi|y tế)/i.test(clean) ? 'optimal' : 'warning',
      diagnostic: /(medical|meals|hydrat|tiêm|chăm sóc|phục hồi|y tế)/i.test(clean)
        ? 'Chuẩn logic y tế: Độc giả 55+ tin tưởng vào quá trình cứu trợ.'
        : 'Thiếu bước y tế đệm: Có thể tạo cảm giác nhảy cóc cốt truyện.',
    },
    {
      stageNumber: 4,
      name: 'Tactile Emotional Climax',
      vietnameseName: 'Nhịp 4: Cao Trào Cảm Xúc Xúc Giác & An Lòng',
      targetPacingSec: 8.5,
      estimatedSec: Math.round((tactileSensoryBonusSec + (quoteCount >= 2 ? 4.5 : 2.0)) * 10) / 10,
      retentionPct: 82,
      flowPattern: '"Hold like babies" / "Hearts happy"',
      status: hasTactileWords ? 'optimal' : 'good',
      diagnostic: hasTactileWords
        ? 'Chạm đến bản năng người mẹ: Giữ chân độc giả đến những dòng cuối.'
        : 'Chưa khai thác trích dẫn xúc giác: Cảm xúc chưa đạt đỉnh.',
    },
    {
      stageNumber: 5,
      name: 'Gold Dust Participatory CTA',
      vietnameseName: 'Nhịp 5: CTA Danh Sách Tên Riêng (Comment Engine)',
      targetPacingSec: 16.0,
      estimatedSec: Math.round((nameListScanningBonusSec + 4.5) * 10) / 10,
      retentionPct: hasNameList ? 78 : 62,
      flowPattern: '11-Name list inspection + Low-friction question',
      status: hasNameList ? 'optimal' : 'warning',
      diagnostic: hasNameList
        ? 'Kích nổ Dwell Time (+13.5s): Độc giả dừng quét 11 cái tên để chọn và bình luận.'
        : 'CTA thông thường: Không tạo được độ trễ chọn lựa của độc giả.',
    },
  ];

  // 8. Flow Diagnostics List
  const flowDiagnostics: DwellTimeFlowDiagnostic[] = [
    {
      id: 'flow-length',
      label: 'Độ Dài Văn Bản Tối Ưu (110–155 Từ)',
      passed: words >= 105 && words <= 165,
      scoreBonus: `${baseReadingSec}s đọc cơ bản`,
      detail:
        words >= 105 && words <= 165
          ? `Hoàn hảo: ${words} từ tạo nhịp đọc 38–48s, vừa đủ kích hoạt quảng cáo In-Feed của Facebook.`
          : words < 105
          ? `Hơi ngắn (${words} từ): Dưới ngưỡng tối ưu cho hiển thị quảng cáo.`
          : `Hơi dài (${words} từ): Có thể bị rơi rớt người đọc trước khi tới CTA.`,
    },
    {
      id: 'flow-breathing',
      label: 'Nhịp Thở Đoạn Văn (5–8 Đoạn Ngắn)',
      passed: paragraphCount >= 5 && paragraphCount <= 8 && avgWordsPerParagraph <= 28,
      scoreBonus: breathingPacingBonusSec >= 0 ? `+${breathingPacingBonusSec}s nhịp thở` : `${breathingPacingBonusSec}s dồn chữ`,
      detail:
        paragraphCount >= 5 && paragraphCount <= 8
          ? `Chuẩn 7-Slot Flow: ${paragraphCount} đoạn (${avgWordsPerParagraph} từ/đoạn), mắt không bị mỏi trên di động.`
          : `Hiện có ${paragraphCount} đoạn (${avgWordsPerParagraph} từ/đoạn). Cần ngắt dòng thoáng hơn để tăng dwell time.`,
    },
    {
      id: 'flow-hook-fold',
      label: 'Hook Thị Giác Dưới Nếp Gấp (< 140 Ký Tự)',
      passed: firstParaCharCount <= 140,
      scoreBonus: `+${seeMoreExpansionBonusSec}s intent`,
      detail:
        firstParaCharCount <= 140
          ? `Điểm rơi hoàn hảo (${firstParaCharCount} ký tự): Kích thích độc giả bấm "See more" tăng tương tác.`
          : `Hook dài ${firstParaCharCount} ký tự: Vượt quá nếp gấp 3 dòng trên mobile (390px).`,
    },
    {
      id: 'flow-quotes',
      label: 'Trích Dẫn Nguyên Văn Đa Chiều (Dual Quotes)',
      passed: quoteCount >= 2,
      scoreBonus: `+${quoteImmersionBonusSec}s ngẫm nghĩ`,
      detail:
        quoteCount >= 2
          ? `Xuất sắc: ${quoteCount} trích dẫn tạo độ chậm đọc (Quote Immersion) và tính xác thực cao.`
          : quoteCount === 1
          ? `Có 1 trích dẫn (+5.1s). Nên thêm câu trích xúc giác ("hold them like babies") để tối đa hóa.`
          : 'Chưa có dấu trích dẫn nguyên văn nào.',
    },
    {
      id: 'flow-name-list',
      label: 'Đòn Bẩy Danh Sách Tên Riêng (Gold Dust CTA)',
      passed: hasNameList,
      scoreBonus: hasNameList ? `+${nameListScanningBonusSec}s quét tên` : '+0s',
      detail: hasNameList
        ? 'Siêu đòn bẩy (+13.5s): Độc giả dừng lại đọc từng cái tên để chọn và bình luận, tăng cả Dwell Time & RPM.'
        : 'Chưa dùng danh sách tên riêng: Khuyến nghị liệt kê tên các bé cún để kéo comment.',
    },
    {
      id: 'flow-tactile',
      label: 'Từ Vựng Xúc Giác & Trắc Ẩn 55+',
      passed: hasTactileWords,
      scoreBonus: `+${tactileSensoryBonusSec}s cảm xúc`,
      detail: hasTactileWords
        ? 'Kích hoạt vùng cảm xúc bảo bọc: Tạo sự ấm áp và an tâm khi đọc hết bài.'
        : 'Văn phong còn hơi trung tính, thiếu các chi tiết xúc giác gần gũi.',
    },
  ];

  return {
    totalDwellTimeSec,
    grade,
    gradeLabel,
    predictedRPM,
    rpmTier,
    vsMedianFacebook,
    readingSpeedWpm,
    wordCount: words,
    paragraphCount,
    avgWordsPerParagraph,
    breakdown: {
      baseReadingSec,
      breathingPacingBonusSec,
      seeMoreExpansionBonusSec,
      quoteImmersionBonusSec,
      nameListScanningBonusSec,
      tactileSensoryBonusSec,
    },
    stages,
    flowDiagnostics,
  };
}
