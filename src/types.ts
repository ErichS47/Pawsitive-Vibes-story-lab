export type LengthTarget = 'short' | 'standard' | 'extended';

export type ThinkingDepthOption = 'AUTO' | 'LOW' | 'HIGH' | 'XHIGH';

export type CaptionModelId =
  | 'auto'
  | 'gemini-4-neon'
  | 'gemini-4-hydrogen'
  | 'gemini-3.1-flash-lite';

export interface GroundingLink {
  uri: string;
  title: string;
}

export interface SourceInputItem {
  id: string;
  label: string;
  content: string;
}

export type ClaimStatus = 'VERIFIED' | 'UNVERIFIED' | 'CONTRADICTED' | 'INFERENCE';

export interface FactLedgerEntry {
  id: string;
  field: string;
  claim: string;
  source: string;
  status: ClaimStatus;
  confidence: 'A' | 'B' | 'C';
}

export interface VerifiedQuoteEntry {
  id: string;
  text: string;
  speaker: string;
  source: string;
  verifiedVerbatim: boolean;
  confidence: 'A' | 'B';
}

export type AdoptionOutcomeStatus =
  | 'ADOPTION_COMPLETED'
  | 'FOSTER_PLACEMENT'
  | 'FOSTER_TO_ADOPT'
  | 'ADOPTION_PENDING_TREATMENT'
  | 'OUTCOME_NOT_CONFIRMED';

export interface StatusLedger {
  outcomeStatus: AdoptionOutcomeStatus;
  fosterStatus: string;
  adoptionStatus: string;
  medicalPending: string;
  summary: string;
  adoptionComplete: boolean;
}

export interface FactConflict {
  detail: string;
  sources: string;
}

export interface FactVerificationModule {
  originalChannel: string;
  ledger: FactLedgerEntry[];
  quotes: VerifiedQuoteEntry[];
  statusLedger: StatusLedger;
  conflicts: FactConflict[];
  userMustVerify: string[];
}

export interface CaptionSentence {
  text: string;
  factIds: string[];
  paragraphBreakAfter?: boolean;
}

export interface QualityCheckItem {
  id: number;
  label: string;
  passed: boolean;
  detail: string;
}

export interface CaptionAuditSummary {
  passedAll: boolean;
  wordCount: number;
  hookCharCount: number;
  first40Chars: string;
  ctaWordCount: number;
  blacklistHits: string[];
  overlapPhrases?: string[];
  checks: QualityCheckItem[];
}

export interface CaptionVariant {
  id: string;
  hookType: string;
  whyItWorks: string;
  hook: string;
  sentences: CaptionSentence[];
  cta: string;
  sourceLine: string;
  fullText: string;
  bodyOnlyText: string;
  audit: CaptionAuditSummary;
}

export interface CompetingAngleItem {
  id: string;
  name: string;
  focus: string;
  score: number;
  verdict: 'WINNER' | 'WEAK' | 'RISKY';
  pros: string;
  cons: string;
  rpmImpact: string;
}

export type StoryArchetypeId =
  | 'GROOMING_TRANSFORMATION'
  | 'RETURNED_SURRENDERED_PET'
  | 'STOLEN_LOST_REUNION'
  | 'FOSTER_BOND_FAIL'
  | 'MASS_LITTER_DISCOVERY'
  | 'SHELTER_ADOPTION_APPEAL';

export interface StoryArchetypeBlueprint {
  archetypeId: StoryArchetypeId | string;
  archetypeName: string;
  hookStrategy: string;
  infoDensityRule: string;
  quoteAndTwistRule: string;
  endingAndCtaStrategy: string;
}

export interface OptimalAngleAnalysis {
  archetypeBlueprint?: StoryArchetypeBlueprint;
  winningAngleName: string;
  coreEmotionalTension: string;
  targetAudienceResonance: string;
  whyItWins: string;
  viralHookMechanism: string;
  dwellTimeScore: string;
  commentVelocityScore: string;
  rpmProjection: string;
  competingAngles: CompetingAngleItem[];
  keyGuidelinesUsed: string[];
}

export interface CanvaTitleOption {
  id: string;
  styleName: string;
  score: number;
  lines: string[];
  rationale: string;
  bestForMedia: string;
}

export interface MonetizationSignalSummary {
  highRpmKeywords: string[];
  externalLinksDetected: boolean;
  suggestedEstSlot: string;
  estSlotBreakdown?: {
    slot: '10:00 AM EST' | '3:00 PM EST' | '9:00 PM EST';
    score10am: number;
    score3pm: number;
    score9pm: number;
    reason: string;
  };
  tobiFormatNote: string;
  repostTwistTip: string;
}

export interface CaptionGenerationResult {
  factModule: FactVerificationModule;
  category: string;
  emotionalAnchor: string;
  hookMechanism: string;
  payoff: string;
  optimalAngle?: OptimalAngleAnalysis;
  masterCaption?: CaptionVariant;
  variants: CaptionVariant[];
  titleLines: string[];
  titleOptions?: CanvaTitleOption[];
  firstComment?: string;
  monetizationSignals?: MonetizationSignalSummary;
  rewriteTriggered: boolean;
}

export interface ViralHookSuggestion {
  id: string;
  formulaName: string;
  hookText: string;
  peakMomentUsed: string;
  predictedCtrScore: number;
  ctrRationale: string;
  charCount: number;
}

export interface SourceAudienceFitAnalysis {
  fitScore: number;
  verdictLabel: string;
  resonancePoints: string[];
  payoffStatus: 'STRONG_PAYOFF' | 'MODERATE_PAYOFF' | 'LACKS_PAYOFF';
  payoffDetail: string;
  policyRiskStatus: 'SAFE' | 'WARNING_GRAPHIC_CRUELTY' | 'WARNING_TRAGIC_UNRESOLVED';
  policyRiskDetail: string;
  recommendedArchetype: string;
  archetypeWhy: string;
  highRpmKeywordHits: string[];
}

export interface SavedDraftItem {
  id: string;
  createdAt: string;
  previewTitle: string;
  sources: SourceInputItem[];
  sourceAttribution: string;
  editorNotes: string;
  lengthTarget: LengthTarget;
  preferredModel?: CaptionModelId;
  result: CaptionGenerationResult;
  groundingLinks: GroundingLink[];
  searchQueries: string[];
  modelUsed: string;
  searchMode?: string;
}

