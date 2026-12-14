import type {
  CaptionAuditSummary,
  CaptionSentence,
  FactVerificationModule,
  LengthTarget,
  MonetizationSignalSummary,
  QualityCheckItem,
  SourceAudienceFitAnalysis,
  StoryArchetypeId,
  VerifiedQuoteEntry,
} from '../types.ts';

export const BANNED_PHRASES: string[] = [
  'remarkable',
  'remarkably',
  'carefully',
  'inseparable',
  'forever home',
  'kind adopter',
  'wonderful',
  'meant everything',
  'painful past',
  'uncertain future',
  'quiet presence',
  'resilient',
  'warmly',
  'rallied',
  'journey',
  'heartwarming',
  'unbroken',
  'devotion',
  'animal lovers',
  'across the country',
  'never expected',
  'of course',
  'tugged at heartstrings',
  'little did he know',
  'changed everything',
  'stopped them in their tracks',
  'stopped in their tracks',
  'left them speechless',
  'modifying',
  'modifies',
  'fashioned',
  'rescued from neglect',
  'touched thousands',
  'touched readers online',
  'caring new dad',
  'lifelong devotion',
  'a life filled with love',
  'patiently waiting',
  'their heart sank',
  'their hearts sank',
  'heart sank',
  'hearts sank',
  'tears in their eyes',
  'tears welled up',
  'recognized her',
  'soft blankets',
  'relief washed over',
  'sick to their stomach',
  'sick to her stomach',
  'razor hair removal',
  'razor removal',
  'hair removal procedure',
  'completely waived',
];

const UNVERIFIED_MOTIVE_WORDS: string[] = [
  'wanted',
  'determined',
  'promised',
  'promising',
  'believed',
  'insisted',
  'knew',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function getLengthRangeBounds(target: LengthTarget): {
  min: number;
  max: number;
  label: string;
} {
  switch (target) {
    case 'short':
      return { min: 90, max: 115, label: 'Gọn (90–115w · Hook <136c)' };
    case 'standard':
      return { min: 120, max: 155, label: 'Chuẩn Dwell (120–155w)' };
    case 'extended':
      return { min: 165, max: 210, label: 'Sâu (165–210w)' };
  }
}

export function normalizeQuoteTypography(text: string): string {
  if (!text) return '';
  let out = text
    .replace(/(^|[\s(\[])"(?=\S)/gm, '$1“')
    .replace(/"(?=[\s.,!?;:)\]]|$)/gm, '”');
  out = out.replace(/^"([^“”"]+)[”"]/gm, '“$1”');
  out = out.replace(/^“([^“”"]+)"/gm, '“$1”');
  return out;
}

export function scanBlacklistAndMotives(
  text: string,
  verifiedQuotes: VerifiedQuoteEntry[] = []
): string[] {
  const hits: string[] = [];

  let outsideQuotes = text;
  for (const q of verifiedQuotes) {
    if (q.text) {
      outsideQuotes = outsideQuotes.replace(q.text, ' ');
    }
  }
  outsideQuotes = outsideQuotes
    .replace(/“[^”]+”/g, ' ')
    .replace(/"[^"]+"/g, ' ')
    .replace(/[“"][^”"\n]+[”"]/g, ' ');

  const lowerOutside = outsideQuotes.toLowerCase();

  for (const phrase of BANNED_PHRASES) {
    const regex = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'i');
    if (regex.test(lowerOutside)) {
      hits.push(phrase);
    }
  }

  for (const word of UNVERIFIED_MOTIVE_WORDS) {
    const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'i');
    if (regex.test(outsideQuotes)) {
      hits.push(`${word} (unverified motive)`);
    }
  }

  // Detect cold "it" pronoun used to refer to the animal
  if (
    /\b(brought it back|adopted it|picked it up|touch it|took it in|put it in|pet it|held it|rescued it|abandoned it)\b/i.test(
      outsideQuotes
    )
  ) {
    hits.push('cold pronoun "it" for pet (use she/her or he/him)');
  }

  const steppedCount = (lowerOutside.match(/\bstepped forward\b/g) || []).length;
  if (steppedCount > 1) {
    hits.push(`stepped forward (${steppedCount}x)`);
  }

  return [...new Set(hits)];
}

const KNOWN_MULTIWORD_ENTITIES: string[] = [
  'humane society of tampa bay',
  'the pennsylvania spca',
  'naws humane society',
  'spca of wake county',
  'muttville senior dog rescue',
  'kates furreka rescue',
  'eleventh hour rescue',
  'care sanctuary',
];

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\bc\.a\.r\.e\.\b/g, 'care')
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

/**
 * Detects contiguous non-quote prose phrases of >= minWords (default 5) words
 * copied verbatim from sourceText, helping avoid Facebook Unoriginal Content penalties.
 */
export function detectSourceOverlapPhrases(
  captionText: string,
  sourceText: string,
  verifiedQuotes: VerifiedQuoteEntry[] = [],
  minWords = 5
): string[] {
  if (!captionText.trim() || !sourceText.trim()) return [];

  let cleanCaption = captionText
    .replace(/^Story via\b[^\n]*$/gim, ' ')
    .replace(/^[🏠📍⭐️⭐].*$/gm, ' ')
    .replace(/“[^”\n]+”/g, ' | ')
    .replace(/"[^"\n]+"/g, ' | ')
    .replace(/\bC\.A\.R\.E\.\b/gi, 'CARE');

  for (const q of verifiedQuotes) {
    if (q.text) {
      cleanCaption = cleanCaption.replace(q.text, ' | ');
    }
  }

  for (const org of KNOWN_MULTIWORD_ENTITIES) {
    cleanCaption = cleanCaption.replace(new RegExp(escapeRegex(org), 'gi'), ' | ');
  }

  const sourceTokens = tokenizeWords(sourceText.replace(/\bC\.A\.R\.E\.\b/gi, 'CARE'));
  if (sourceTokens.length < minWords) return [];

  const sourceNgramPositions = new Map<string, number[]>();
  for (let i = 0; i <= sourceTokens.length - minWords; i++) {
    const key = sourceTokens.slice(i, i + minWords).join(' ');
    const list = sourceNgramPositions.get(key);
    if (list) list.push(i);
    else sourceNgramPositions.set(key, [i]);
  }

  const clauses = cleanCaption
    .split(/[\n.!?;:—|]+/)
    .map((c) => tokenizeWords(c))
    .filter((toks) => toks.length >= minWords);

  const matches: string[] = [];

  for (const clauseTokens of clauses) {
    let i = 0;
    while (i <= clauseTokens.length - minWords) {
      const key = clauseTokens.slice(i, i + minWords).join(' ');
      const positions = sourceNgramPositions.get(key);
      if (positions && positions.length > 0) {
        let bestLen = minWords;
        for (const startPos of positions) {
          let k = minWords;
          while (
            i + k < clauseTokens.length &&
            startPos + k < sourceTokens.length &&
            clauseTokens[i + k] === sourceTokens[startPos + k]
          ) {
            k++;
          }
          if (k > bestLen) bestLen = k;
        }
        const phrase = clauseTokens.slice(i, i + bestLen).join(' ');
        if (!KNOWN_MULTIWORD_ENTITIES.includes(phrase)) {
          matches.push(phrase);
        }
        i += bestLen;
      } else {
        i += 1;
      }
    }
  }

  return [...new Set(matches)];
}

export function assembleCaptionText(input: {
  hook: string;
  sentences: CaptionSentence[];
  cta: string;
  sourceLine: string;
}): {
  fullText: string;
  bodyOnlyText: string;
  wordCount: number;
  hookCharCount: number;
  first40Chars: string;
} {
  const paragraphs: string[] = [];
  let currentPara: string[] = [];

  const isStandaloneQuote = (line: string) =>
    /^["“].{6,}(?:["”]|["”],?\s+[a-zA-Z].*)$/.test(line.trim());

  const cleanSentences = input.sentences
    .map((s) => ({ ...s, clean: normalizeQuoteTypography(s.text.trim()) }))
    .filter((s) => Boolean(s.clean) && !/^story via\b/i.test(s.clean));

  for (let i = 0; i < cleanSentences.length; i++) {
    const s = cleanSentences[i];
    const next = cleanSentences[i + 1];

    if (isStandaloneQuote(s.clean) && currentPara.length > 0) {
      paragraphs.push(currentPara.join(' '));
      currentPara = [];
    }

    currentPara.push(s.clean);

    const nextIsQuote = next ? isStandaloneQuote(next.clean) : false;
    // Max 2 sentences per paragraph, and always isolate standalone verbatim quotes
    if (
      s.paragraphBreakAfter ||
      isStandaloneQuote(s.clean) ||
      nextIsQuote ||
      currentPara.length >= 2 ||
      i === cleanSentences.length - 1
    ) {
      paragraphs.push(currentPara.join(' '));
      currentPara = [];
    }
  }
  if (currentPara.length > 0) {
    paragraphs.push(currentPara.join(' '));
  }

  const isStructuredShelterFooter = (p: string) =>
    /(?:🏠|📍|⭐️|⭐)/.test(p.trim()) || /\bKennel\s*#\d+/i.test(p.trim());

  const formatShelterFooter = (p: string) =>
    p
      .replace(/\\n/g, '\n')
      .replace(/\s+(?=📍)/g, '\n')
      .replace(/\s+(?=⭐️|⭐)/g, '\n')
      .trim();

  const narrativeParagraphs = paragraphs.filter((p) => !isStructuredShelterFooter(p));
  const shelterFooterParagraphs = paragraphs
    .filter((p) => isStructuredShelterFooter(p))
    .map(formatShelterFooter);

  const bodyParts = [
    ...narrativeParagraphs,
    normalizeQuoteTypography(input.cta.trim()),
    ...shelterFooterParagraphs,
    input.sourceLine.trim(),
  ].filter(Boolean);

  const hook = normalizeQuoteTypography(input.hook.trim());
  const bodyOnlyText = bodyParts.join('\n\n');
  const fullText = [hook, bodyOnlyText].filter(Boolean).join('\n\n');

  return {
    fullText,
    bodyOnlyText,
    wordCount: countWords(fullText),
    hookCharCount: hook.length,
    first40Chars: hook.slice(0, 40),
  };
}

export function runCaptionQualityAudit(params: {
  hook: string;
  cta: string;
  fullText: string;
  factModule: FactVerificationModule;
  primarySourceText?: string;
}): CaptionAuditSummary {
  const { hook, cta, fullText, factModule, primarySourceText = '' } = params;
  const lower = fullText.toLowerCase();
  const blacklistHits = scanBlacklistAndMotives(fullText, factModule.quotes);

  // 1. Zero AI slop / blacklist / No cold "it" pronoun / No "razor hair removal" / No "completely waived"
  const check1: QualityCheckItem = {
    id: 1,
    label: 'Zero AI Cliché & Exact Terms',
    passed: blacklistHits.length === 0,
    detail:
      blacklistHits.length === 0
        ? 'Clean human tone · Exact vocabulary ("waived" not "completely waived")'
        : `Hits: ${blacklistHits.join(', ')}`,
  };

  // 2. Foster / Adoption / Persuasive Reassurance & Structured Address Accuracy
  const outcome = factModule.statusLedger.outcomeStatus;
  let statusPass = true;
  let statusDetail = 'Outcome & Adoption Appeal accurately framed';
  if (!factModule.statusLedger.adoptionComplete || outcome !== 'ADOPTION_COMPLETED') {
    const falselyAdopted =
      /\bforever home\b/i.test(lower) ||
      /\bofficially adopted\b/i.test(lower) ||
      /\badoption is complete\b/i.test(lower) ||
      (/\badopted\b/i.test(lower) &&
        !/\bfoster(?:ing|ed)?\b|\buntil\b|\bafter\b|\bpending\b|\bofficial after\b|\bonce\b/i.test(
          lower
        ));
    const hasRealFoster =
      outcome === 'FOSTER_PLACEMENT' ||
      outcome === 'FOSTER_TO_ADOPT' ||
      /\bfoster\b/i.test(factModule.statusLedger.fosterStatus || '');
    const missingFoster = hasRealFoster && !/\bfoster(?:ing|ed)?\b/i.test(lower);

    if (falselyAdopted) {
      statusPass = false;
      statusDetail = 'Implies completed adoption when source is foster/pending';
    } else if (missingFoster) {
      statusPass = false;
      statusDetail = 'Missing explicit foster / pending treatment status';
    }
  }

  // Check for truncated shelter personality ("reserved at first" without "settle in" / "love")
  const hasTruncatedReserved =
    /\breserved at first\b/i.test(lower) && !/\b(settle in|so much love|right family)\b/i.test(lower);
  const hasAwkwardInlineAddress = /\bwaiting at \d+\s+[a-z]/i.test(lower);
  if (hasTruncatedReserved) {
    statusPass = false;
    statusDetail =
      'Truncated personality ("reserved at first") without adoption reassurance ("with the right family, she will settle in and thank them with so much love")';
  } else if (hasAwkwardInlineAddress) {
    statusPass = false;
    statusDetail =
      'Awkward inline street address ("waiting at 350 E Erie Ave.") — move address & Kennel # to structured 🏠/📍/⭐️ footer block';
  }

  const check2: QualityCheckItem = {
    id: 2,
    label: 'Adoption Persuasion & Status',
    passed: statusPass,
    detail: statusDetail,
  };

  // 3. Key named person / Pet Name Early Introduction & Single Speaker Name
  const needsLevi = factModule.ledger.some((f) => /\blevi\b/i.test(f.claim));
  const hasLevi =
    !needsLevi ||
    (/\blevi\b/i.test(lower) && /\barmy specialist\b/i.test(lower) && /\bfort bragg\b/i.test(lower));

  // Check if any two-word spokesperson name is repeated more than once
  let repeatedSpeaker = '';
  for (const q of factModule.quotes) {
    const nameMatch = (q.speaker || '').match(/\b([A-Z][a-z]+\s+[A-Z][a-z]+)\b/);
    if (nameMatch) {
      const fullName = nameMatch[1];
      const occurrences = fullText.split(new RegExp(escapeRegex(fullName), 'i')).length - 1;
      if (occurrences > 1) {
        repeatedSpeaker = fullName;
        break;
      }
    }
  }

  // Check if a pet name (e.g., "Jin" / "JIN") appears abruptly in paragraph 4+ without being introduced earlier or via "named him/her [Name]"
  const paras = fullText.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  let unintroducedName = '';
  const nameFacts = factModule.ledger.filter((f) => /name/i.test(f.field));
  for (const nf of nameFacts) {
    const m = nf.claim.match(/\bnamed\s+([A-Z][a-zA-Z]+)\b/i) || nf.claim.match(/^([A-Z][a-zA-Z]+)\b/);
    if (m && m[1] && m[1].length >= 3 && !/^(The|One|Six|When|She|His|Her)$/i.test(m[1])) {
      const petName = m[1];
      const nameRegex = new RegExp(`\\b${escapeRegex(petName)}\\b`, 'i');
      const earlyMention = paras.slice(0, 2).some((p) => nameRegex.test(p));
      const lateMention = paras.slice(2).some((p) => nameRegex.test(p));
      const explicitlyNamed = new RegExp(`\\b(named\\s+(?:him|her|the\\s+\\w+)\\s+${escapeRegex(petName)})\\b`, 'i').test(fullText);
      if (lateMention && !earlyMention && !explicitlyNamed) {
        unintroducedName = petName;
        break;
      }
    }
  }

  const check3: QualityCheckItem = {
    id: 3,
    label: 'Name Intro & Single Speaker',
    passed: hasLevi && !repeatedSpeaker && !unintroducedName,
    detail: unintroducedName
      ? `Pet name "${unintroducedName}" appears abruptly late without introduction — introduce early or write "named him/her ${unintroducedName}"`
      : repeatedSpeaker
      ? `Spokesperson "${repeatedSpeaker}" repeated >1x (mention full name once)`
      : hasLevi
      ? 'Names introduced naturally · Speaker cited once'
      : 'Missing named person or role detail',
  };

  // 4. Verbatim quote integrity, Balanced Quotes, Zero Hook/Prose Echo & Bracket Discipline
  const hasMismatchedQuotes =
    /(?:^|[\s(\[])"[^"\n]+”/m.test(fullText) || /(?:^|[\s(\[])“[^”\n]+"/m.test(fullText);
  let quotePass = !hasMismatchedQuotes;
  let quoteDetail = hasMismatchedQuotes ? 'Mismatched straight/curly quotes' : 'No quote required';

  // Extract quoted blocks in caption to check for echo/duplication & excessive brackets
  const quotedBlocks = (fullText.match(/“[^”]+”|"[^"]+"/g) || []).map((q) =>
    q.replace(/[“”"]/g, '').trim()
  );
  const proseOnly = fullText
    .replace(/“[^”]+”/g, ' ')
    .replace(/"[^"]+"/g, ' ')
    .toLowerCase();

  let echoedPhrase = '';
  let excessiveBrackets = false;
  for (const qb of quotedBlocks) {
    const bracketCount = (qb.match(/\[/g) || []).length;
    if (bracketCount >= 2) {
      excessiveBrackets = true;
    }
    const echoCandidates = [
      'hiding under a car',
      'unbearable heat',
      'suffering in silence',
      'years of severe matting',
      'severe matting',
    ];
    for (const cand of echoCandidates) {
      if (qb.toLowerCase().includes(cand) && proseOnly.includes(cand)) {
        echoedPhrase = cand;
        break;
      }
    }
  }

  const isShelterAppeal =
    /🏠|📍|\bkennel\s*#\d+|\badoption fee is waived\b/i.test(fullText);

  if (echoedPhrase) {
    quotePass = false;
    quoteDetail = `Quote repeats phrase "${echoedPhrase}" already in Hook/Prose — remove duplication`;
  } else if (excessiveBrackets) {
    quotePass = false;
    quoteDetail = 'Quote uses >=2 square brackets [...] making it clunky — trim to the single sharpest clause';
  } else if (isShelterAppeal && !hasMismatchedQuotes) {
    quotePass = true;
    quoteDetail = 'Direct Shelter Appeal · Persuasive reassurance intact';
  } else if (factModule.quotes.length > 0 && !hasMismatchedQuotes) {
    const normFull = fullText.replace(/[“”]/g, '"');
    const matchedQuote = factModule.quotes.find((q) => {
      const nq = q.text.replace(/[“”"]/g, '').trim();
      const corePrefix = nq.slice(0, Math.min(20, nq.length));
      const hasCore = normFull.toLowerCase().includes(corePrefix.toLowerCase());
      const onOwnLine = normFull
        .split('\n')
        .some((l) => l.trim().startsWith('"') && l.toLowerCase().includes(corePrefix.toLowerCase()));
      return hasCore && onOwnLine;
    });
    quotePass = Boolean(matchedQuote);
    quoteDetail = quotePass
      ? 'Balanced curly quotes “...” · Zero echo · Punchy quote'
      : 'Quote altered or missing standalone line';
  }
  const check4: QualityCheckItem = {
    id: 4,
    label: 'Quote Punchiness & Zero Echo',
    passed: quotePass,
    detail: quoteDetail,
  };

  // 5. Curiosity-gap hook, Staccato Dream Pacing & Emotional Bridge ("deserves that")
  const hookLower = hook.toLowerCase();
  const hookSpoils =
    /\bchewed off\b|\btore off\b|\bsame ear\b|\bsame side\b|\bmatching ear\b|\bheartworm\b|\btreatment\b/i.test(
      hookLower
    );
  const isGroomingStory = /\b(matted|matting|shave|shaved|fur)\b/i.test(lower) && /\b(under a car|stray|street)\b/i.test(lower);
  const hasTransformationTwist =
    !isGroomingStory ||
    /\b(emerged|underneath|unrecognizable|whole new dog|bright eyes|tiny|tail|finally move|brand-new|looked like)\b/i.test(
      lower
    );

  // Detect flattened dream sequence ("quiet home, a soft bed, a slow walk")
  const flattenedDreamSequence = /\bquiet home,\s+a soft bed,\s+a slow walk\b/i.test(lower);
  const isDreamShelterAppeal = /\bdreaming about\b/i.test(lower) && /\bsoft bed\b/i.test(lower);
  const missingDeservesBridge = isDreamShelterAppeal && !/\bdeserves\b/i.test(lower);

  const revealMatches = lower.match(/\b(chewed off|tore off|chewed an ear|missing ear on his)\b/g) || [];
  const check5: QualityCheckItem = {
    id: 5,
    label: 'Pacing, Emotional Bridge & Twist',
    passed:
      !hookSpoils &&
      revealMatches.length <= 1 &&
      hasTransformationTwist &&
      !flattenedDreamSequence &&
      !missingDeservesBridge,
    detail: hookSpoils
      ? 'Hook spoils golden moment or medical detail'
      : flattenedDreamSequence
      ? 'Flattened dream sequence into comma list — preserve short staccato sentences ("Perhaps a quiet home. A soft bed. A slow walk.")'
      : missingDeservesBridge
      ? 'Missing emotional bridge ("At this stage in her life, Mildred deserves that.")'
      : !hasTransformationTwist
      ? 'Missing visual transformation twist ("how he looked after being shaved") — do not just write "now thriving"'
      : revealMatches.length > 1
      ? `Golden moment repeated ${revealMatches.length}x`
      : `Staccato Pacing & Emotional Bridge intact (${hook.trim().length} chars)`,
  };

  // 6. Natural short on-topic CTA <= 20 words, matched to Story Archetype, ZERO engagement bait & ZERO external links
  const ctaWords = countWords(cta);
  const bait = /\b(share this|please share|tag someone|tag a friend|comment below|hit like|click like|share if|like if|comment yes|drop a|tag)\b/i.test(cta.toLowerCase());
  const hasExternalLinkInCaption = /https?:\/\/|www\.|[a-z0-9-]+\.(?:com|org|net|io)\//i.test(fullText);
  const isStrayNeglectStory =
    /\b(under a car|stray|matted|street)\b/i.test(lower) &&
    !/\b(returned|surrendered|homeless|driveway|couldn't keep)\b/i.test(
      fullText.replace(cta, '').toLowerCase()
    );
  const wrongCtaForStray =
    isStrayNeglectStory && /\bsomeone else couldn[’']t keep\b/i.test(cta);

  const isActiveShelterAppeal =
    /\b(adoption fee is waived|kennel #)\b/i.test(lower) &&
    factModule.statusLedger.outcomeStatus === 'OUTCOME_NOT_CONFIRMED';
  const genericCtaForShelterAppeal =
    isActiveShelterAppeal && /\bhave you ever welcomed\b/i.test(cta);

  const check6: QualityCheckItem = {
    id: 6,
    label: 'Archetype CTA & Zero Link',
    passed:
      Boolean(cta.trim()) &&
      ctaWords <= 20 &&
      !bait &&
      !hasExternalLinkInCaption &&
      !wrongCtaForStray &&
      !genericCtaForShelterAppeal,
    detail: !cta.trim()
      ? 'Missing CTA'
      : hasExternalLinkInCaption
      ? 'Contains external URL inside caption — Facebook throttles reach (move URL to First Comment)'
      : bait
      ? 'Contains engagement bait ("share this" / "tag someone") — will be penalized by Facebook'
      : wrongCtaForStray
      ? 'CTA mismatch: "someone else couldn’t keep" is for surrendered pets; ask about rescuing/transforming a neglected stray instead!'
      : genericCtaForShelterAppeal
      ? 'CTA mismatch for active adoption appeal: connect directly to the pet ("Could you give Mildred the golden years she deserves?") instead of asking a generic past question'
      : ctaWords > 20
      ? `${ctaWords}w (over 20w limit)`
      : `${ctaWords}w · Archetype CTA · 0 links/bait`,
  };

  // 7. Verified Real Source Line (Strictly forbid placeholders or "None specified")
  const sourceLineMatch = fullText.match(/Story via\s+([^\n]+)/i);
  const sourceVal = sourceLineMatch ? sourceLineMatch[1].trim() : '';
  const isInvalidSource =
    !sourceVal ||
    /\b(none specified|unknown|điền tên|placeholder|unverified|none)\b/i.test(sourceVal) ||
    sourceVal.startsWith('[') ||
    sourceVal.length < 3;

  const check7: QualityCheckItem = {
    id: 7,
    label: 'Verified Real Source Line',
    passed: !isInvalidSource,
    detail: isInvalidSource
      ? 'Source line is missing or contains placeholder / "None specified". Must name the real publisher/shelter.'
      : `Verified source: "${sourceVal}"`,
  };

  // 8. Anti-Unoriginal Content: Avoid copying >= 5 consecutive non-quote prose words from source articles
  const isDirectShelterAdoption =
    isShelterAppeal &&
    factModule.statusLedger.outcomeStatus === 'OUTCOME_NOT_CONFIRMED' &&
    !/\bthe dodo\b|\bpeople\b|\bnewsweek\b|\bwbns\b/i.test(primarySourceText);

  const overlapPhrases =
    primarySourceText.trim() && !isDirectShelterAdoption
      ? detectSourceOverlapPhrases(fullText, primarySourceText, factModule.quotes, 5)
      : [];

  const check8: QualityCheckItem = {
    id: 8,
    label: 'Originality (<= 4 Words Overlap)',
    passed: overlapPhrases.length === 0,
    detail: isDirectShelterAdoption
      ? 'Direct Shelter Appeal — lyrical lines preserved'
      : overlapPhrases.length === 0
      ? '100% Tell-a-Friend · 0 cụm >=5 từ trùng nguồn'
      : `Phát hiện ${overlapPhrases.length} cụm >=5 từ bê nguyên nguồn: "${overlapPhrases.slice(0, 3).join('", "')}"`,
  };

  const checks = [check1, check2, check3, check4, check5, check6, check7, check8];

  return {
    passedAll: checks.every((c) => c.passed),
    wordCount: countWords(fullText),
    hookCharCount: hook.trim().length,
    first40Chars: hook.trim().slice(0, 40),
    ctaWordCount: ctaWords,
    blacklistHits,
    overlapPhrases,
    checks,
  };
}

const HIGH_RPM_US_KEYWORDS = [
  'veterinary',
  'specialist',
  'medication',
  'adoption',
  'adopt',
  'foster',
  'shelter',
  'sanctuary',
  'rescue',
  'family',
  'senior',
  'golden years',
  'vaccinated',
  'microchipped',
  'spayed',
  'neutered',
  'medical care',
  'humane society',
  'community',
  'home',
];

export function analyzeMonetizationSignals(
  text: string,
  archetypeId?: StoryArchetypeId | string
): MonetizationSignalSummary {
  const lower = text.toLowerCase();
  const matched = HIGH_RPM_US_KEYWORDS.filter((kw) =>
    new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(lower)
  );
  const externalLinksDetected = /https?:\/\/|www\.|[a-z0-9-]+\.(?:com|org|net|io)\//i.test(text);

  const arch = String(archetypeId || '').toUpperCase().trim();
  const words = countWords(text);
  const firstLine = (text.trim().split(/\n+/)[0] || '').trim();

  // Weighted scoring strictly across the 3 core EST slots (PDF p. 21):
  // - 10:00 AM EST: Morning Spike (Nhẹ nhàng, hoài niệm, thú cưng lớn tuổi, đọc nhanh buổi sáng)
  // - 3:00 PM EST: Algorithm Push (Tin nóng, kịch tính cao, lột xác trước-sau, nghịch lý kéo Share)
  // - 9:00 PM EST: Highest Replies (Bình chọn tên, câu hỏi mở, tình huống foster/đa thú cưng kéo Comment)
  let score10am = 1; // baseline gentle story affinity
  let score3pm = 0;
  let score9pm = 0;

  // 1. Signals favoring 3:00 PM EST (Algorithm Push — Drama, Breaking Crisis, Visual Transformation, Paradox Twist)
  if (arch === 'STOLEN_LOST_REUNION' || arch === 'GROOMING_TRANSFORMATION') {
    score3pm += 5;
  }
  const hasCrisisOrStolen = /\b(stolen|smashed|marketplace|begged|missing pet|abandoned|dumped|canal)\b/i.test(lower);
  if (hasCrisisOrStolen) score3pm += 4;

  const hasVisualTransformation =
    /\b(matted|matting|shave|shaved|emerged|unrecognizable|under a car|blistering|unbearable heat)\b/i.test(lower);
  if (hasVisualTransformation) score3pm += 3;

  const hasParadoxOrNoteTwist =
    /\b(handwritten note|driveway|same cardboard box|exact same|chewed off|missing ear|five years later|returned)\b/i.test(lower);
  if (hasParadoxOrNoteTwist) score3pm += 3;

  const hasUrgentAdoption = /\b(kennel #|adoption fee is waived)\b/i.test(lower);
  if (hasUrgentAdoption) score3pm += 2;

  // 2. Signals favoring 9:00 PM EST (Highest Replies — Polls, Name Voting, Foster Bond, Evening Conversation)
  if (arch === 'MASS_LITTER_DISCOVERY' || arch === 'FOSTER_BOND_FAIL') {
    score9pm += 5;
  }
  const hasNamePoll = /\b(which name|favorite|pick one|choose|what would you name|agree or disagree)\b/i.test(lower);
  if (hasNamePoll) score9pm += 6;

  const hasFosterOrBondDilemma =
    /\b(foster|bonded|kept looking|wouldn[’']t stop looking|fell in love with|left behind)\b/i.test(lower);
  if (hasFosterOrBondDilemma) score9pm += 3;

  const hasOpenQuestionCta =
    /\?/.test(text) && /\b(have you ever|would you|what[’']s|who else|ever |which one|could you)\b/i.test(lower);
  if (hasOpenQuestionCta) score9pm += 3;

  // 3. Signals favoring 10:00 AM EST (Morning Spike — Gentle Senior Portraits, Quiet Reflection, Nostalgia, Crisp Read)
  const hasQuietDreamReflection =
    /\b(dreaming about|soft bed|slow walk|quiet home|peaceful|golden years|wakes up)\b/i.test(lower);
  if (hasQuietDreamReflection) score10am += 5;

  const hasGentleSeniorOrNostalgia =
    /\b(senior|older cat|older dog|12-year-old|14-year-old|gentle patience|out of her shell|cuddles|nostalgia|reminds you|years ago)\b/i.test(lower);
  if (hasGentleSeniorOrNostalgia) score10am += 3;

  if (words > 0 && words <= 115) score10am += 2;
  if (firstLine.length > 0 && firstLine.length <= 105 && !hasCrisisOrStolen) score10am += 1;

  // Pick optimal slot among the 3 EST frames
  let bestSlot: '10:00 AM EST' | '3:00 PM EST' | '9:00 PM EST' = '3:00 PM EST';
  let suggestedEstSlot = '';
  let reason = '';

  if (score9pm >= score3pm && score9pm >= score10am) {
    bestSlot = '9:00 PM EST';
    if (hasNamePoll) {
      reason = 'Lý tưởng cho bài bình chọn tên & kéo phản hồi nhanh trước giờ ngủ';
      suggestedEstSlot = `9:00 PM EST · Highest Replies (${reason})`;
    } else if (hasFosterOrBondDilemma) {
      reason = 'Tình huống foster/gắn kết dễ khơi gợi bình luận & kể chuyện cá nhân buổi tối';
      suggestedEstSlot = `9:00 PM EST · Highest Replies (${reason})`;
    } else {
      reason = 'CTA câu hỏi mở tự nhiên — tối ưu tốc độ bình luận tệp Nữ 55+';
      suggestedEstSlot = `9:00 PM EST · Highest Replies (${reason})`;
    }
  } else if (score10am >= score3pm && score10am > score9pm) {
    bestSlot = '10:00 AM EST';
    if (hasQuietDreamReflection) {
      reason = 'Nhịp đọc sáng nhẹ nhàng — hợp chuyện thú cưng lớn tuổi & đồng cảm sâu';
      suggestedEstSlot = `10:00 AM EST · Morning Spike (${reason})`;
    } else {
      reason = 'Đón sóng lướt Feed buổi sáng — chuyện ấm áp, hoài niệm, dễ đọc trọn';
      suggestedEstSlot = `10:00 AM EST · Morning Spike (${reason})`;
    }
  } else {
    bestSlot = '3:00 PM EST';
    if (hasCrisisOrStolen) {
      reason = 'Tin nóng & kịch tính cao — tối ưu thuật toán đẩy Reach và kéo Share';
      suggestedEstSlot = `3:00 PM EST · Algorithm Push (${reason})`;
    } else if (hasVisualTransformation) {
      reason = 'Lột xác thị giác trước–sau mạnh — kích thích thuật toán đẩy Feed chiều';
      suggestedEstSlot = `3:00 PM EST · Algorithm Push (${reason})`;
    } else {
      reason = 'Nghịch lý/nút thắt cảm xúc rõ — tối ưu phân phối Feed chiều & lượt Chia sẻ';
      suggestedEstSlot = `3:00 PM EST · Algorithm Push (${reason})`;
    }
  }

  return {
    highRpmKeywords: [...new Set(matched)],
    externalLinksDetected,
    suggestedEstSlot,
    estSlotBreakdown: {
      slot: bestSlot,
      score10am,
      score3pm,
      score9pm,
      reason,
    },
    tobiFormatNote: '1080 × 1350 px (4:5 Vertical TOBI) · Tối đa diện tích Feed trên Mobile',
    repostTwistTip:
      'Nếu bài lọt Top 10% Reach, đăng lại sau 3–5 tuần đúng khung giờ cũ: đổi nhẹ Hook dòng 1 + thay ảnh TOBI mới (tránh lặp trong < 7 ngày).',
  };
}

export interface CanvaTitleAuditResult {
  passedAll: boolean;
  rhythmPassed: boolean;
  rhythmDetail: string;
  factPassed: boolean;
  factDetail: string;
  mobilePassed: boolean;
  mobileDetail: string;
  maxLineChars: number;
}

export function auditCanvaTitleLines(
  lines: string[],
  sourceText = ''
): CanvaTitleAuditResult {
  const cleanLines = lines.map((l) => l.trim().toUpperCase()).filter(Boolean);
  let rhythmPassed = true;
  let rhythmDetail = 'Ngắt nhịp chuẩn: Mỗi dòng là 1 cụm ngữ nghĩa trọn vẹn';

  // Detect split verb phrases across consecutive lines (e.g., "... KEPT" -> "SEARCHING...")
  const hangingEndPattern =
    /\b(KEPT|WOULDN'T|WOULDN’T|COULDN'T|COULDN’T|DIDN'T|DIDN’T|STARTED|TRIED|STOP|NEVER|STILL|WAS|WERE)\s*$/i;
  const continuationStartPattern =
    /^(SEARCHING|LOOKING|WAITING|CRYING|HIDING|STOP|STOPPED|FINDING|COMING|GOING|SLEEPING|EATING)\b/i;

  for (let i = 0; i < cleanLines.length - 1; i++) {
    const curr = cleanLines[i];
    const next = cleanLines[i + 1];
    if (hangingEndPattern.test(curr) && continuationStartPattern.test(next)) {
      rhythmPassed = false;
      rhythmDetail = `Ngắt sai nhịp giữa dòng ${i + 1} & ${i + 2} ("${curr.split(/\s+/).pop()} / ${next.split(/\s+/)[0]}") — nên gộp cụm động từ vào cùng 1 dòng`;
      break;
    }
  }

  // Detect unverified hyper-specific location embellishments (e.g. "EVERY ROOM")
  const combinedTitle = cleanLines.join(' ');
  const srcLower = sourceText.toLowerCase();
  let factPassed = true;
  let factDetail = '100% bám sát hành vi có trong bài gốc, không tự suy diễn';

  const unverifiedSpecifics = [
    { phrase: 'EVERY ROOM', token: 'every room' },
    { phrase: 'ALL NIGHT LONG', token: 'all night' },
    { phrase: 'EVERY CORNER', token: 'every corner' },
    { phrase: 'FOR DAYS ON END', token: 'for days' },
  ];

  for (const item of unverifiedSpecifics) {
    if (combinedTitle.includes(item.phrase) && srcLower && !srcLower.includes(item.token)) {
      factPassed = false;
      factDetail = `Cụm "${item.phrase}" cụ thể hóa quá mức so với nguồn — nên đổi thành "KEPT LOOKING FOR HER" hoặc "WOULDN'T STOP SEARCHING"`;
      break;
    }
  }

  const maxLineChars = cleanLines.reduce((max, l) => Math.max(max, l.length), 0);
  const maxAllowed = cleanLines.length <= 2 ? 32 : 24;
  const mobilePassed = maxLineChars > 0 && maxLineChars <= maxAllowed;
  const mobileDetail = mobilePassed
    ? `Chữ to rõ trên Mobile (dài nhất ${maxLineChars}/${maxAllowed} ký tự)`
    : `Dòng dài ${maxLineChars}/${maxAllowed} ký tự — chữ sẽ bị nhỏ trên ảnh Mobile, nên rút gọn`;

  return {
    passedAll: rhythmPassed && factPassed && mobilePassed,
    rhythmPassed,
    rhythmDetail,
    factPassed,
    factDetail,
    mobilePassed,
    mobileDetail,
    maxLineChars,
  };
}

export function evaluateSourceAudienceFit(sourceText: string): SourceAudienceFitAnalysis {
  if (!sourceText.trim()) {
    return {
      fitScore: 0,
      verdictLabel: 'Chưa có nội dung nguồn',
      resonancePoints: [],
      payoffStatus: 'LACKS_PAYOFF',
      payoffDetail: 'Vui lòng dán nội dung văn bản nguồn để phân tích độ phù hợp.',
      policyRiskStatus: 'SAFE',
      policyRiskDetail: 'Chưa phát hiện rủi ro',
      recommendedArchetype: 'Chưa xác định',
      archetypeWhy: 'Dán bài báo hoặc nguồn để nhận diện dạng cốt truyện tối ưu.',
      highRpmKeywordHits: [],
    };
  }

  const lower = sourceText.toLowerCase();
  const words = countWords(sourceText);
  let score = 52; // base score for pet & animal rescue content
  const resonancePoints: string[] = [];
  const highRpmHits = HIGH_RPM_US_KEYWORDS.filter((kw) =>
    new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(lower)
  );

  // 1. Emotional resonance triggers for Women 55+ Tier-1
  const hasSeniorPet =
    /\b(senior|older cat|older dog|10-year-old|12-year-old|14-year-old|golden years|old cat|old dog)\b/i.test(
      lower
    );
  if (hasSeniorPet) {
    score += 15;
    resonancePoints.push('Thú cưng lớn tuổi (Kích hoạt mạnh mẽ tình mẫu tử & sự đồng cảm tuổi già của tệp 55+)');
  }

  const hasLitterOrBaby =
    /\b(litter|puppies|puppy|kitten|kittens|canal|abandoned crate|box of puppies|tiny kitten)\b/i.test(
      lower
    );
  if (hasLitterOrBaby) {
    score += 12;
    resonancePoints.push('Bầy cún/mèo con cần che chở (Kích nổ cảm xúc xót xa & bản năng bảo bọc)');
  }

  const hasBondFriendship =
    /\b(foster|bonded|cat friend|orange cat|pair|best friends|wouldn[’']t stop looking|inseparable|missed his|friend)\b/i.test(
      lower
    );
  if (hasBondFriendship) {
    score += 12;
    resonancePoints.push('Tình bạn gắn kết giữa các con vật (Khơi gợi khoe thú cưng trong nhà & bình luận kỷ niệm)');
  }

  const hasGroomingTransformation =
    /\b(matted|matting|shave|shaved|heavy fur|under a car|unrecognizable|haircut|transformation)\b/i.test(
      lower
    );
  if (hasGroomingTransformation) {
    score += 14;
    resonancePoints.push('Lột xác thị giác trước–sau (Thỏa mãn cảm xúc nhẹ nhõm & tạo Dwell Time cực cao trên ảnh 4:5)');
  }

  const hasStolenMarketplace =
    /\b(stolen|smashed|marketplace|kidnapped|vanished|taken from)\b/i.test(lower);
  if (hasStolenMarketplace) {
    score += 12;
    resonancePoints.push('Kịch tính mất thú cưng & thủ đoạn Marketplace (Kéo lượng Share cộng đồng bùng nổ)');
  }

  const hasHumaneDilemma =
    /\b(homeless|handwritten note|desert|couldn[’']t keep|surrendered|same cardboard box|five years later)\b/i.test(
      lower
    );
  if (hasHumaneDilemma) {
    score += 14;
    resonancePoints.push('Nghịch cảnh đau lòng & sự tử tế (Chạm lòng trắc ẩn, không phán xét, kích nổ chia sẻ)');
  }

  const hasShelterAppeal =
    /\b(kennel #|adoption fee is waived|shelter life|pennsylvania spca|humane society)\b/i.test(
      lower
    );
  if (hasShelterAppeal) {
    score += 10;
    resonancePoints.push('Kêu gọi nhận nuôi chính quy (Hỗ trợ lan tỏa cộng đồng, điểm số uy tín cao)');
  }

  // 2. Payoff / Relief check
  const hasStrongPayoff =
    /\b(adopted|official(?:ly)? adopted|safe and sound|thriving|forever safe|cuddles|foster-to-adopt|reunited|back together|grateful|warmth and safety)\b/i.test(
      lower
    );
  const hasPendingMedical =
    /\b(treating|recovering|medication|vaccination|spay|neuter|improving|in foster)\b/i.test(
      lower
    );
  const hasSadEnding =
    /\b(passed away|euthanized|put to sleep|did not survive|died)\b/i.test(lower);

  let payoffStatus: 'STRONG_PAYOFF' | 'MODERATE_PAYOFF' | 'LACKS_PAYOFF' = 'MODERATE_PAYOFF';
  let payoffDetail = '';

  if (hasStrongPayoff) {
    score += 15;
    payoffStatus = 'STRONG_PAYOFF';
    payoffDetail = 'Có cái kết có hậu / giải tỏa cảm xúc trọn vẹn (Được nhận nuôi, đoàn tụ hoặc an toàn tại trạm).';
  } else if (hasPendingMedical || hasShelterAppeal) {
    score += 5;
    payoffStatus = 'MODERATE_PAYOFF';
    payoffDetail = 'Đang trong quá trình điều trị / tìm nhà mới (Cần nhấn mạnh sự tiến triển ấm áp và lời kêu gọi nhận nuôi).';
  } else if (hasSadEnding) {
    score -= 30;
    payoffStatus = 'LACKS_PAYOFF';
    payoffDetail = 'Cảnh báo: Câu chuyện có kết cục tử vong / bi kịch. Tệp Nữ 55+ thường né tránh nội dung này, dễ giảm Dwell Time.';
  } else {
    score -= 10;
    payoffStatus = 'LACKS_PAYOFF';
    payoffDetail = 'Chưa thấy rõ bước ngoặt cứu rỗi hoặc kết cục an toàn. Nên bổ sung tình trạng hiện tại của thú cưng.';
  }

  // 3. Meta Policy & Community Standards Safety Check
  const hasGraphicGore =
    /\b(tortured|beaten to death|slaughtered|blood everywhere|graphic violence|mutilated|poisoned to death|dog fight ring)\b/i.test(
      lower
    );
  const hasControversialConflict =
    /\b(arrested for animal cruelty|court battle|lawsuit|protest|scam)\b/i.test(lower);

  let policyRiskStatus: 'SAFE' | 'WARNING_GRAPHIC_CRUELTY' | 'WARNING_TRAGIC_UNRESOLVED' = 'SAFE';
  let policyRiskDetail = 'Nội dung lành mạnh, an toàn 100% với tiêu chuẩn cộng đồng Meta & nhà quảng cáo.';

  if (hasGraphicGore) {
    score -= 35;
    policyRiskStatus = 'WARNING_GRAPHIC_CRUELTY';
    policyRiskDetail = 'Cảnh báo vi phạm Policy Meta (Gore/Violence): Nguồn có chi tiết bạo lực ghê rợn. Phải làm dịu câu từ, tập trung vào khoảnh khắc cứu nạn & phục hồi.';
  } else if (hasControversialConflict) {
    score -= 12;
    policyRiskStatus = 'WARNING_TRAGIC_UNRESOLVED';
    policyRiskDetail = 'Nguồn chứa tranh chấp pháp lý/tố tụng: Tránh đưa tranh cãi tiêu cực vào caption, chỉ tập trung vào sự che chở cho thú cưng.';
  }

  // 4. Word length sanity check
  if (words < 40) {
    score -= 15;
    resonancePoints.push('Nguồn quá ngắn (<40 từ) — có thể thiếu bối cảnh và chi tiết để tạo Dwell Time');
  }

  // RPM bonus
  if (highRpmHits.length >= 3) {
    score += 8;
  }

  const finalScore = Math.max(10, Math.min(99, score));

  // Determine Verdict
  let verdictLabel = '';
  if (finalScore >= 88) {
    verdictLabel = 'Cực kỳ phù hợp (Viral Goldmine ★)';
  } else if (finalScore >= 74) {
    verdictLabel = 'Phù hợp cao (High Resonance)';
  } else if (finalScore >= 60) {
    verdictLabel = 'Phù hợp vừa (Cần lựa chọn góc cảm xúc khéo)';
  } else {
    verdictLabel = 'Rủi ro / Kém hiệu quả (Cần cân nhắc kỹ)';
  }

  // Archetype Recommendation
  let recommendedArchetype = 'GROOMING_TRANSFORMATION';
  let archetypeWhy = '';
  if (hasGroomingTransformation) {
    recommendedArchetype = 'GROOMING_TRANSFORMATION';
    archetypeWhy = 'Nguồn có chi tiết cạo lông / lột xác sau thời gian lang thang; nhấn mạnh khoảnh khắc chú cún lộ diện sau khi cạo lông.';
  } else if (hasHumaneDilemma || (hasSeniorPet && /returned|same box|surrender/i.test(lower))) {
    recommendedArchetype = 'RETURNED_SURRENDERED_PET';
    archetypeWhy = 'Nguồn là ca thú cưng bị trả lại hoặc hoàn cảnh éo le; tập trung vào sự kiên nhẫn để con vật mở lòng trở lại.';
  } else if (hasStolenMarketplace) {
    recommendedArchetype = 'STOLEN_LOST_REUNION';
    archetypeWhy = 'Nguồn có yếu tố mất cắp/tìm kiếm/Marketplace; áp dụng công thức 9 dòng giấu cái kết đến cao trào.';
  } else if (hasBondFriendship) {
    recommendedArchetype = 'FOSTER_BOND_FAIL';
    archetypeWhy = 'Nguồn xoay quanh tình bạn giữa 2 con vật; tập trung vào sự tìm kiếm không ngừng nghỉ và quyết định nhận nuôi đôi.';
  } else if (hasLitterOrBaby) {
    recommendedArchetype = 'MASS_LITTER_DISCOVERY';
    archetypeWhy = 'Nguồn là phát hiện bầy cún/mèo con; áp dụng Hook 2 giai đoạn và CTA bình chọn tên kéo bão comment.';
  } else if (hasShelterAppeal) {
    recommendedArchetype = 'SHELTER_ADOPTION_APPEAL';
    archetypeWhy = 'Nguồn là bài viết trạm cứu hộ; bắt buộc bảo tồn các câu thơ mộng, nhịp staccato và địa chỉ chuẩn ở footer.';
  } else {
    recommendedArchetype = 'RETURNED_SURRENDERED_PET';
    archetypeWhy = 'Kể chuyện tập trung vào tâm lý dễ tổn thương của con vật và sự che chở của gia đình mới.';
  }

  return {
    fitScore: finalScore,
    verdictLabel,
    resonancePoints: [...new Set(resonancePoints)],
    payoffStatus,
    payoffDetail,
    policyRiskStatus,
    policyRiskDetail,
    recommendedArchetype,
    archetypeWhy,
    highRpmKeywordHits: [...new Set(highRpmHits)],
  };
}


