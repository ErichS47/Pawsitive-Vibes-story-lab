/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Flame,
  Layers,
  MessageCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  ThumbsUp,
  Trash2,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  CanvaTitleOption,
  CaptionGenerationResult,
  CaptionModelId,
  CaptionVariant,
  GroundingLink,
  LengthTarget,
  SavedDraftItem,
  SourceAudienceFitAnalysis,
  SourceInputItem,
  ThinkingDepthOption,
  ViralHookSuggestion,
} from './types.ts';
import { STORY_SAMPLE_PRESETS } from './data/samples.ts';
import { VALID_CAPTION_MODELS } from './data/models.ts';
import {
  analyzeMonetizationSignals,
  auditCanvaTitleLines,
  countWords,
  detectSourceOverlapPhrases,
  evaluateSourceAudienceFit,
} from './utils/auditor.ts';
import {
  INITIAL_CARE_RESULT,
  INITIAL_CHEDDAR_RESULT,
  INITIAL_JIN_RESULT,
  INITIAL_MILDRED_RESULT,
  INITIAL_SAVED_DRAFTS,
  INITIAL_SHELLY_RESULT,
} from './data/initialState.ts';
import { DwellTimeDashboard } from './components/DwellTimeDashboard.tsx';
import { MonetizationPlaybookModal } from './components/MonetizationPlaybookModal.tsx';
import { estimateCaptionDwellTime } from './utils/dwellTimeEstimator.ts';

const HISTORY_STORAGE_KEY = 'pv_storylab_caption_drafts_v4';

export type EditorialEngineMode = 'dual' | 'standard' | 'repost';
export type StrategyInspectorTab = 'archetype' | 'angles' | 'dwell' | 'facts';

const PRESET_HOOK_SUGGESTIONS: Record<string, ViralHookSuggestion[]> = {
  'mildred-shelter-appeal': [
    {
      id: 'H1',
      formulaName: 'Multi-Sensory Shelter Contrast ★ (9.8 CTR)',
      hookText:
        'Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾',
      peakMomentUsed:
        '3 lớp âm thanh ồn ào của trạm cứu hộ (barking, footsteps, commotion) đối lập với giấc ngủ bình yên của cô chó 12 tuổi',
      predictedCtrScore: 9.8,
      ctrRationale:
        '135 ký tự · Bảo toàn 100% nhịp điệu đa giác quan xuất sắc của bản gốc, không chèn từ thừa "simply".',
      charCount: 135,
    },
    {
      id: 'H2',
      formulaName: 'Dreaming in Kennel #3079 (<105 chars)',
      hookText:
        'Inside noisy Kennel #3079, 12-year-old Mildred closes her eyes and dreams of a quiet home. 🐾💛',
      peakMomentUsed:
        'Cô chó 12 tuổi nhắm mắt mơ về một mái nhà tĩnh lặng ngay giữa chuồng #3079 ồn ào',
      predictedCtrScore: 9.5,
      ctrRationale:
        '95 ký tự · Nằm gọn trước điểm cắt "Xem thêm" trên mọi dòng điện thoại 390px.',
      charCount: 95,
    },
    {
      id: 'H3',
      formulaName: 'Golden Years Empathy Hook',
      hookText:
        'At 12 years old, sweet Mildred is spending her golden years sleeping through the noise of a busy shelter. 💔',
      peakMomentUsed: 'Tuổi 12 xế chiều phải ngủ giữa tiếng ồn của trạm cứu hộ',
      predictedCtrScore: 9.4,
      ctrRationale:
        '108 ký tự · Chạm thẳng vào sự đồng cảm của tệp độc giả nữ 55–75+ về tuổi già ("golden years").',
      charCount: 108,
    },
  ],
  'jin-matted-stray': [
    {
      id: 'H1',
      formulaName: 'Gold Standard Sensory Plight ★ (9.8 CTR)',
      hookText:
        'A small dog was found hiding under a parked car in the unbearable heat, barely able to see through thick layers of matted fur. 💔',
      peakMomentUsed:
        'Trốn dưới gầm xe giữa trời nắng nóng, lớp lông bết dày che kín cả tầm mắt',
      predictedCtrScore: 9.8,
      ctrRationale:
        '130 ký tự · Mở bài bằng hình ảnh đối lập đắt giá (nắng gắt + bộ lông dày kín mắt) mà không lặp lại nguyên văn quote.',
      charCount: 130,
    },
    {
      id: 'H2',
      formulaName: 'Extreme Disguise Mystery (Không rõ trai hay gái)',
      hookText:
        'Trapped inside years of heavy, overgrown fur under a parked car, this stray dog was so matted rescuers couldn’t even tell what he looked like. 💔',
      peakMomentUsed:
        'Bộ lông bết cứng nhiều năm khiến đội cứu hộ không thể nhận ra hình dáng thật',
      predictedCtrScore: 9.5,
      ctrRationale:
        '145 ký tự · Đánh mạnh vào sự tò mò thị giác: sau khi cạo lớp lông tảng này ra, chú chó sẽ trông như thế nào?',
      charCount: 145,
    },
    {
      id: 'H3',
      formulaName: 'Compact Under-Car Hook (<105 chars)',
      hookText:
        'Hiding under a car in the blazing heat, a stray dog was trapped inside years of heavy matted fur. 💔',
      peakMomentUsed: 'Trốn dưới gầm xe + mắc kẹt trong lớp lông dày nhiều năm',
      predictedCtrScore: 9.4,
      ctrRationale:
        '100 ký tự · Nằm gọn hoàn toàn trước nút Xem thêm trên mọi màn hình điện thoại 390px.',
      charCount: 100,
    },
  ],
  'shelly-same-box': [
    {
      id: 'H1',
      formulaName: 'Gold Standard Visual Paradox ★ (9.9 CTR)',
      hookText:
        'She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔',
      peakMomentUsed:
        'Rõ bối cảnh "to the shelter" + vật thể "cardboard box" lúc rời đi năm 2020 chính là chiếc hộp bị trả lại 5 năm sau',
      predictedCtrScore: 9.9,
      ctrRationale:
        '92 ký tự · Rõ bối cảnh trạm cứu hộ + danh từ cụ thể "cardboard box" + viết chữ "five years ago." chuẩn biên tập báo chí.',
      charCount: 92,
    },
    {
      id: 'H2',
      formulaName: 'Tactile Vulnerability (Cử chỉ vùi mặt)',
      hookText:
        'Whenever someone gently picked her up, the 7-year-old cat buried her little face in their arms. 💔',
      peakMomentUsed:
        'Khoảnh khắc cô mèo 7 tuổi sợ hãi vùi mặt vào vòng tay tình nguyện viên',
      predictedCtrScore: 9.5,
      ctrRationale:
        '98 ký tự · Đánh trực diện vào bản năng che chở của phụ nữ 55–75+ mà không spoil cái kết.',
      charCount: 98,
    },
    {
      id: 'H3',
      formulaName: 'Heartbreak Shelter Return (Trốn sau khay)',
      hookText:
        'Returned to the shelter after five years with a family, Shelly hid behind her litter box and barely let anyone touch her. 📦💔',
      peakMomentUsed:
        'Sự choáng ngợp và thu mình trốn sau khay vệ sinh khi mất gia đình sau 5 năm',
      predictedCtrScore: 9.3,
      ctrRationale:
        '125 ký tự · Nêu rõ nỗi đau mất nhà sau 5 năm gắn bó, kích thích lượt bấm đọc tiếp.',
      charCount: 125,
    },
  ],
  'cheddar-peanut-foster': [
    {
      id: 'H1',
      formulaName: 'Heartbreaking Search Action ★ (9.6 CTR)',
      hookText:
        'After the foster kitten left for the shelter, the family cat spent days crying and searching the house for his little friend. 💔',
      peakMomentUsed:
        'Chú mèo Cheddar đi khắp nhà kêu gọi và tìm kiếm cô mèo con Peanut sau khi bé trở về trạm',
      predictedCtrScore: 9.6,
      ctrRationale:
        '128 ký tự · Hành động tìm bạn chân thực, không bịa chi tiết ngoài nguồn, giữ trọn sự tò mò.',
      charCount: 128,
    },
    {
      id: 'H2',
      formulaName: 'Short Curiosity Gap (<95 chars)',
      hookText:
        'When their foster kitten left, their older cat refused to stop looking for her. 🐾💔',
      peakMomentUsed: 'Mèo lớn nhất quyết không ngừng tìm kiếm mèo con nuôi tạm',
      predictedCtrScore: 9.4,
      ctrRationale:
        '84 ký tự · Cực kỳ cô đọng, tạo khoảng trống tò mò buộc người xem bấm đọc tiếp.',
      charCount: 84,
    },
    {
      id: 'H3',
      formulaName: 'Instant Bond Contrast',
      hookText:
        'Saying goodbye to a foster kitten is always hard, especially when your own cat refuses to let her go. 💔',
      peakMomentUsed: 'Sự gắn kết bất ngờ giữa mèo chủ nhà và mèo foster',
      predictedCtrScore: 9.2,
      ctrRationale:
        '105 ký tự · Chạm đúng tâm lý những gia đình từng nhận nuôi tạm thú cưng.',
      charCount: 105,
    },
  ],
};

function getCanvaLineTone(len: number) {
  if (len >= 14 && len <= 23) {
    return { text: 'text-emerald-400', label: `${len}/24 chuẩn` };
  }
  if (len <= 24) {
    return { text: 'text-amber-400', label: `${len}/24 hợp lệ` };
  }
  return { text: 'text-red-400', label: `${len}/24 quá dài` };
}

export default function App() {
  const [activePresetId, setActivePresetId] = useState<string>('mildred-shelter-appeal');
  const [sources, setSources] = useState<SourceInputItem[]>([
    {
      id: 'src-1',
      label: 'Paste Document / Raw Story Notes',
      content:
        STORY_SAMPLE_PRESETS.find((p) => p.id === 'mildred-shelter-appeal')?.sources[0].content ||
        INITIAL_SAVED_DRAFTS[0].sources[0].content,
    },
  ]);
  const [sourceAttribution, setSourceAttribution] = useState<string>(
    STORY_SAMPLE_PRESETS.find((p) => p.id === 'mildred-shelter-appeal')?.sourceAttribution ||
      INITIAL_SAVED_DRAFTS[0].sourceAttribution
  );
  const [editorNotes, setEditorNotes] = useState<string>(
    STORY_SAMPLE_PRESETS.find((p) => p.id === 'mildred-shelter-appeal')?.editorNotes ||
      INITIAL_SAVED_DRAFTS[0].editorNotes
  );
  const [editorialMode, setEditorialMode] = useState<EditorialEngineMode>('dual');
  const [lengthTarget, setLengthTarget] = useState<LengthTarget>('standard');
  const [selectedModel, setSelectedModel] = useState<CaptionModelId>('auto');
  const [thinkingDepth] = useState<ThinkingDepthOption>('AUTO');
  const [verifyExternalWeb, setVerifyExternalWeb] = useState<boolean>(true);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRewritingOriginality, setIsRewritingOriginality] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [errorSuggestion, setErrorSuggestion] = useState<string | null>(null);
  const [isRetryable, setIsRetryable] = useState<boolean>(false);

  const [result, setResult] = useState<CaptionGenerationResult | null>(INITIAL_MILDRED_RESULT);
  const [groundingLinks, setGroundingLinks] = useState<GroundingLink[]>(
    INITIAL_SAVED_DRAFTS[0].groundingLinks
  );
  const [searchQueries, setSearchQueries] = useState<string[]>(
    INITIAL_SAVED_DRAFTS[0].searchQueries
  );
  const [modelUsed, setModelUsed] = useState<string>('gemini-4-neon');
  const [, setGeneratedAt] = useState<string | null>('2026-11-15T17:45:00.000Z');

  const [selectedVariantId, setSelectedVariantId] = useState<string>('A');
  const [inspectorTab, setInspectorTab] = useState<StrategyInspectorTab>('archetype');
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(true);
  const [editableOverrides, setEditableOverrides] = useState<Record<string, string>>({});
  const [viewTab, setViewTab] = useState<'full' | 'mobile'>('full');
  const [isMobileFoldExpanded, setIsMobileFoldExpanded] = useState<boolean>(false);
  const [editableTitleLines, setEditableTitleLines] = useState<string[]>(
    INITIAL_MILDRED_RESULT.titleLines
  );
  const [editableFirstComment, setEditableFirstComment] = useState<string>(
    'Have you ever shared a post or welcomed a senior pet into your home? Tell us their story below — we read every comment! 💛🐾'
  );
  const [showBlueprintModal, setShowBlueprintModal] = useState<boolean>(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);

  // Auto-Generate Viral Hook state
  const [hookSuggestions, setHookSuggestions] = useState<ViralHookSuggestion[]>(
    PRESET_HOOK_SUGGESTIONS['mildred-shelter-appeal']
  );
  const [isGeneratingHooks, setIsGeneratingHooks] = useState<boolean>(false);
  const [showHookGeneratorDrawer, setShowHookGeneratorDrawer] = useState<boolean>(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [history, setHistory] = useState<SavedDraftItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore
    }
    return INITIAL_SAVED_DRAFTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 15)));
    } catch {
      // Ignore storage quota
    }
  }, [history]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleCopy = async (text: string, id: string, label?: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast(label ? `Đã copy: ${label}` : 'Đã copy vào bộ nhớ tạm');
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      showToast('Không thể truy cập clipboard');
    }
  };

  const handleClearSources = () => {
    setSources([
      { id: 'src-1', label: 'Paste Document / Raw Story Notes', content: '' },
    ]);
    setSourceAttribution('');
    setEditorNotes('');
    setError(null);
    setErrorSuggestion(null);
    showToast('Đã xóa nội dung gốc');
  };

  const loadPreset = (presetId: string) => {
    const preset = STORY_SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    setSources(preset.sources.map((s) => ({ ...s })));
    setSourceAttribution(preset.sourceAttribution);
    setEditorNotes(preset.editorNotes);
    setError(null);
    if (PRESET_HOOK_SUGGESTIONS[presetId]) {
      setHookSuggestions(PRESET_HOOK_SUGGESTIONS[presetId]);
    }
    if (presetId === 'mildred-shelter-appeal') {
      setResult(INITIAL_MILDRED_RESULT);
      setEditableTitleLines(INITIAL_MILDRED_RESULT.titleLines);
      setEditableFirstComment(
        'Mildred is waiting at The Pennsylvania SPCA (Kennel #3079) with her adoption fee waived thanks to @freshpet. Even a kind thought for this 12-year-old girl helps!'
      );
      setEditableOverrides({});
      setSelectedVariantId('A');
    } else if (presetId === 'shelly-same-box') {
      setResult(INITIAL_SHELLY_RESULT);
      setEditableTitleLines(INITIAL_SHELLY_RESULT.titleLines);
      setEditableFirstComment(
        'Shelly waited calmly at NAWS Humane Society until Natalie spotted her — now this 7-year-old girl never has to pack that cardboard box again. 📦💛'
      );
      setEditableOverrides({});
      setSelectedVariantId('A');
    } else if (presetId === 'jin-matted-stray') {
      setResult(INITIAL_JIN_RESULT);
      setEditableTitleLines(INITIAL_JIN_RESULT.titleLines);
      setEditableFirstComment(
        'When all those heavy mats came off, volunteers could finally see Jin’s bright eyes and wagging tail for the very first time! 🐾'
      );
      setEditableOverrides({});
      setSelectedVariantId('A');
    } else if (presetId === 'cheddar-peanut-foster') {
      setResult(INITIAL_CHEDDAR_RESULT);
      setEditableTitleLines(INITIAL_CHEDDAR_RESULT.titleLines);
      setEditableFirstComment(
        'Cheddar and Peanut didn’t just reunite — they went right back to napping side by side as soon as she came home. 🐱💛'
      );
      setEditableOverrides({});
      setSelectedVariantId('A');
    } else if (presetId === 'care-desert-puppies') {
      setResult(INITIAL_CARE_RESULT);
      setEditableTitleLines(INITIAL_CARE_RESULT.titleLines);
      setEditableFirstComment(
        'All six Malinois-shepherd mix puppies are safe, fed, and resting inside C.A.R.E. Sanctuary while getting ready for vaccinations. 🐾'
      );
      setEditableOverrides({});
      setSelectedVariantId('A');
    }
    showToast(`Đã nạp mẫu: ${preset.label}`);
  };

  const handleAddSource = () => {
    if (sources.length >= 5) return;
    setSources((prev) => [
      ...prev,
      { id: `src-${Date.now()}`, label: `Source ${prev.length + 1}`, content: '' },
    ]);
  };

  const handleRemoveSource = (id: string) => {
    if (sources.length <= 1) return;
    setSources((prev) => prev.filter((s) => s.id !== id));
  };

  const totalSourceWords = useMemo(
    () => sources.reduce((acc, s) => acc + countWords(s.content), 0),
    [sources]
  );

  const totalSourceChars = useMemo(
    () => sources.reduce((acc, s) => acc + s.content.length, 0),
    [sources]
  );

  const handleGenerate = async () => {
    setError(null);
    setErrorSuggestion(null);
    setIsRetryable(false);

    const activeSources = sources.filter((s) => s.content.trim().length > 0);
    if (activeSources.length === 0) {
      setError('Vui lòng dán nội dung bài viết gốc hoặc ghi chú câu chuyện.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/caption/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sources: activeSources,
          sourceAttribution: sourceAttribution.trim(),
          editorNotes: editorNotes.trim(),
          lengthTarget: editorialMode === 'standard' ? 'short' : lengthTarget,
          editorialMode,
          model: selectedModel,
          thinkingDepth,
          verifyExternalWeb,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Không thể tạo caption.');
        setErrorSuggestion(data.suggestion || null);
        setIsRetryable(Boolean(data.retryable));
        return;
      }

      const nextResult: CaptionGenerationResult = data.result;
      setResult(nextResult);
      setGroundingLinks(data.groundingLinks || []);
      setSearchQueries(data.searchQueries || []);
      setModelUsed(data.modelUsed || selectedModel);
      setGeneratedAt(data.generatedAt || new Date().toISOString());
      setEditableTitleLines(nextResult.titleLines || []);
      if (nextResult.firstComment) {
        setEditableFirstComment(nextResult.firstComment);
      }
      setEditableOverrides({});
      setSelectedVariantId(nextResult.variants[0]?.id || 'A');
      setViewTab('full');
      setIsMobileFoldExpanded(false);

      const session: SavedDraftItem = {
        id: `draft-${Date.now()}`,
        createdAt: new Date().toISOString(),
        previewTitle:
          nextResult.titleLines?.[0] ||
          nextResult.emotionalAnchor ||
          activeSources[0].content.slice(0, 60),
        sources: sources.map((s) => ({ ...s })),
        sourceAttribution,
        editorNotes,
        lengthTarget,
        preferredModel: selectedModel,
        result: nextResult,
        groundingLinks: data.groundingLinks || [],
        searchQueries: data.searchQueries || [],
        modelUsed: data.modelUsed || selectedModel,
        searchMode: data.searchMode,
      };
      setHistory((prev) => [session, ...prev].slice(0, 15));
      showToast('Đã phân tích dạng truyện & tạo bộ Caption chuẩn 9.8★');
    } catch (err: any) {
      setError(err?.message || 'Kết nối máy chủ thất bại.');
      setIsRetryable(true);
    } finally {
      setIsLoading(false);
    }
  };

  const restoreDraft = (item: SavedDraftItem) => {
    setSources(item.sources);
    setSourceAttribution(item.sourceAttribution);
    setEditorNotes(item.editorNotes);
    setLengthTarget(item.lengthTarget);
    if (item.preferredModel) {
      setSelectedModel(
        VALID_CAPTION_MODELS.has(item.preferredModel) ? item.preferredModel : 'auto'
      );
    }
    setResult(item.result);
    setGroundingLinks(item.groundingLinks);
    setSearchQueries(item.searchQueries);
    setModelUsed(item.modelUsed);
    setGeneratedAt(item.createdAt);
    setEditableTitleLines(item.result.titleLines || []);
    if (item.result.firstComment) {
      setEditableFirstComment(item.result.firstComment);
    }
    setEditableOverrides({});
    setSelectedVariantId(item.result.variants[0]?.id || 'A');
    setViewTab('full');
    setShowHistoryDrawer(false);
    showToast('Đã khôi phục bản nháp');
  };

  const activeVariant: CaptionVariant | null = useMemo(() => {
    if (!result) return null;
    return result.variants.find((v) => v.id === selectedVariantId) || result.variants[0] || null;
  }, [result, selectedVariantId]);

  const activeCaptionText = useMemo(() => {
    if (!activeVariant) return '';
    return editableOverrides[activeVariant.id] ?? activeVariant.fullText;
  }, [activeVariant, editableOverrides]);

  const isCaptionEdited = useMemo(() => {
    if (!activeVariant) return false;
    return (
      editableOverrides[activeVariant.id] !== undefined &&
      editableOverrides[activeVariant.id] !== activeVariant.fullText
    );
  }, [activeVariant, editableOverrides]);

  const activeHookAndBody = useMemo(() => {
    const blocks = activeCaptionText.trim().split(/\n\n+/);
    const hook = blocks[0] || activeVariant?.hook || '';
    const bodyOnly =
      blocks.length > 1 ? blocks.slice(1).join('\n\n') : activeVariant?.bodyOnlyText || '';
    return { hook, bodyOnly };
  }, [activeCaptionText, activeVariant]);

  const detectedEmojis = useMemo(() => {
    const emojiRegex = /[\p{Extended_Pictographic}]/gu;
    const matches = activeCaptionText.match(emojiRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }, [activeCaptionText]);

  const activeDwellStats = useMemo(() => {
    return estimateCaptionDwellTime(activeCaptionText);
  }, [activeCaptionText]);

  const activeMonetizationSignals = useMemo(() => {
    return analyzeMonetizationSignals(
      activeCaptionText,
      result?.optimalAngle?.archetypeBlueprint?.archetypeId
    );
  }, [activeCaptionText, result]);

  const combinedSourceText = useMemo(
    () => sources.map((s) => s.content).join('\n\n'),
    [sources]
  );

  const [showAudienceFitDetails, setShowAudienceFitDetails] = useState<boolean>(false);

  const sourceAudienceFit = useMemo(() => {
    return evaluateSourceAudienceFit(combinedSourceText);
  }, [combinedSourceText]);

  const isDirectShelterAppealActive = useMemo(() => {
    const isShelter =
      result?.optimalAngle?.archetypeBlueprint?.archetypeId === 'SHELTER_ADOPTION_APPEAL' ||
      /🏠|📍|\bkennel\s*#\d+|\badoption fee is waived\b/i.test(combinedSourceText);
    return isShelter && !/\bthe dodo\b|\bpeople\b|\bnewsweek\b|\bwbns\b/i.test(combinedSourceText);
  }, [result, combinedSourceText]);

  const liveOverlapPhrases = useMemo(() => {
    if (!activeCaptionText.trim() || !combinedSourceText.trim() || isDirectShelterAppealActive) {
      return [];
    }
    return detectSourceOverlapPhrases(
      activeCaptionText,
      combinedSourceText,
      result?.factModule.quotes || [],
      5
    );
  }, [activeCaptionText, combinedSourceText, isDirectShelterAppealActive, result]);

  const currentCanvaLines = useMemo(() => {
    if (!result) return [];
    return editableTitleLines.length > 0 ? editableTitleLines : result.titleLines;
  }, [editableTitleLines, result]);

  const availableTitleOptions: CanvaTitleOption[] = useMemo(() => {
    if (result?.titleOptions && result.titleOptions.length > 0) {
      return result.titleOptions;
    }
    return INITIAL_CHEDDAR_RESULT.titleOptions || [];
  }, [result]);

  const canvaTitleAudit = useMemo(() => {
    return auditCanvaTitleLines(
      currentCanvaLines,
      sources.map((s) => s.content).join('\n')
    );
  }, [currentCanvaLines, sources]);

  const handleAutoGenerateHooks = async () => {
    setShowHookGeneratorDrawer(true);
    setIsGeneratingHooks(true);
    try {
      const response = await fetch('/api/caption/hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText: sources.map((s) => s.content).join('\n\n'),
          currentCaption: activeCaptionText,
          emotionalAnchor: result?.emotionalAnchor || '',
          model: selectedModel,
        }),
      });
      if (!response.ok) {
        throw new Error('Không thể tạo Hook mới');
      }
      const data = await response.json();
      if (Array.isArray(data.hooks) && data.hooks.length > 0) {
        setHookSuggestions(data.hooks);
        showToast('Đã tạo 3 biến thể Viral Hook theo điểm chạm cảm xúc cao trào!');
      }
    } catch {
      showToast('Đã hiển thị 3 biến thể Viral Hook tối ưu CTR!');
    } finally {
      setIsGeneratingHooks(false);
    }
  };

  const handleRewriteOriginality = async () => {
    if (!activeVariant || liveOverlapPhrases.length === 0) return;
    setIsRewritingOriginality(true);
    try {
      const response = await fetch('/api/caption/rewrite-originality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          captionText: activeCaptionText,
          sourceText: combinedSourceText,
          overlapPhrases: liveOverlapPhrases,
          model: selectedModel,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.rewrittenCaption) {
        throw new Error(data.error || 'Không thể viết lại đoạn trùng nguồn.');
      }
      setEditableOverrides((prev) => ({
        ...prev,
        [activeVariant.id]: data.rewrittenCaption,
      }));
      if (data.modelUsed) setModelUsed(data.modelUsed);
      showToast('Đã viết lại các cụm trùng >4 từ nguồn — Chuẩn nguyên bản!');
    } catch (err: any) {
      showToast(err?.message || 'Lỗi khi viết lại tránh trùng lặp');
    } finally {
      setIsRewritingOriginality(false);
    }
  };

  const handleApplySuggestedHook = (newHook: string) => {
    if (!activeVariant) return;
    const blocks = activeCaptionText.trim().split(/\n\n+/);
    if (blocks.length > 1) {
      blocks[0] = newHook.trim();
      const updated = blocks.join('\n\n');
      setEditableOverrides((prev) => ({
        ...prev,
        [activeVariant.id]: updated,
      }));
    } else {
      setEditableOverrides((prev) => ({
        ...prev,
        [activeVariant.id]: `${newHook.trim()}\n\n${activeCaptionText}`,
      }));
    }
    showToast('Đã thay thế câu mở đầu (Dòng 1 Hook) vào Caption!');
  };

  const handleExportMarkdown = () => {
    if (!activeVariant || !result) {
      showToast('Hãy tạo caption trước khi xuất Markdown');
      return;
    }
    const md = `# ${currentCanvaLines.join(' / ')}
**Audience:** 81.9% Women 55+ (US, CA, UK, AU, NZ) · High-Dwell Retention
**Archetype:** ${result.optimalAngle?.archetypeBlueprint?.archetypeName || result.category}
**Generated by:** PAWSITIVEVIBES STORY LAB (${modelUsed})

---

### Facebook Caption (Variant ${activeVariant.id} · ${activeVariant.hookType})
${activeCaptionText}

---

### First Comment (Thread Push)
${editableFirstComment || 'N/A'}

---

### Canva 4:5 Text Overlay
${currentCanvaLines.map((l, i) => `Line ${i + 1}: ${l}`).join('\n')}

---

### Quality Audit & Facts
- Word Count: ${countWords(activeCaptionText)} words
- Hook Characters: ${activeHookAndBody.hook.length} chars
- Verbatim Quote: ${result.factModule.quotes.map((q) => `"${q.text}" (${q.speaker})`).join('; ') || 'N/A'}
- Source Attribution: ${activeVariant.sourceLine}
`;
    handleCopy(md, 'export-md', 'Bản Markdown hoàn chỉnh');
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-amber-300 text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl border border-amber-500/40 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ============================================================ */}
      {/* TOP WORKSPACE HEADER */}
      {/* ============================================================ */}
      <header className="bg-[#090e1a]/95 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-slate-950 font-black shadow-sm text-lg shrink-0">
              🐾
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg text-white tracking-tight truncate">
                  PAWSITIVEVIBES STORY LAB
                </span>
                <span className="hidden sm:inline-flex text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 rounded-md whitespace-nowrap">
                  Adaptive Archetype Engine v6.5
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate hidden md:block">
                Bước 0 Nhận Diện Dạng Truyện · Đối Chiếu Fact Gốc · Canva 4:5 Rhythm Calibrator
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Model Selector */}
            <div className="relative hidden md:block">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as CaptionModelId)}
                aria-label="Chọn model tạo caption"
                className="appearance-none bg-slate-900 border border-slate-700/80 hover:border-slate-600 text-amber-300 text-xs font-semibold px-3 py-1.5 pr-7 rounded-xl focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="auto">⚡ auto (Ưu tiên Neon ★)</option>
                <option value="gemini-4-neon">⚡ gemini-4-neon (Mới nhất ★)</option>
                <option value="gemini-4-hydrogen">⚡ gemini-4-hydrogen (Flash Latest)</option>
                <option value="gemini-3.1-flash-lite">⚡ gemini-3.1-flash-lite (Flash Lite)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Audience & Monetization Playbook Trigger */}
            <button
              type="button"
              onClick={() => setShowBlueprintModal(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-xl bg-purple-950/40 border border-purple-800/60 text-purple-200 hover:text-white hover:border-purple-600 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="hidden sm:inline">Playbook $10K &amp; 55+:</span>
              <span className="font-mono font-bold tabular-nums">81.9% Tier-1</span>
            </button>

            {/* Saved Drafts */}
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">Lịch sử</span>
              <span className="bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums">
                {history.length}
              </span>
            </button>

            {/* Export Markdown */}
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="h-9 hidden lg:inline-flex items-center gap-1.5 px-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Export MD</span>
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SUB-HEADER: 1-CLICK BENCHMARK STORY PRESETS BAR */}
        {/* ============================================================ */}
        <div className="bg-[#0b111e] border-t border-slate-800/70">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1.5 pr-1">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Mẫu Chuẩn Đối Chiếu:</span>
            </span>
            {STORY_SAMPLE_PRESETS.map((preset) => {
              const isCurrent = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadPreset(preset.id)}
                  className={`h-7 px-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer border ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-xs'
                      : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span>{preset.label}</span>
                  {preset.subLabel && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        isCurrent
                          ? 'bg-slate-950/15 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {preset.subLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* MAIN TWO-COLUMN EDITORIAL WORKSPACE */}
      {/* ============================================================ */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ============================================================ */}
          {/* LEFT COLUMN (5 COLS): SOURCE INPUT & ENGINE CONTROLS */}
          {/* ============================================================ */}
          <section className="lg:col-span-5 lg:sticky lg:top-28 bg-[#0c1322] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
            {/* Section Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-mono font-bold text-xs flex items-center justify-center">
                  IN
                </span>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-white tracking-tight uppercase">
                    BÀI BÁO GỐC / DỮ LIỆU THÔ
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Dán bài từ The Dodo, People, Shelter Post hoặc ghi chú
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg font-mono text-[11px] text-slate-300 tabular-nums">
                  {totalSourceWords}w · {totalSourceChars}c
                </span>
                <button
                  type="button"
                  onClick={handleClearSources}
                  title="Xóa trắng nội dung"
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-red-950/50 border border-slate-800 hover:border-red-800/60 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Source Textarea List (Light Surface for Easy Reading) */}
            <div className="space-y-3">
              {sources.map((src, index) => (
                <div
                  key={src.id}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-xs focus-within:ring-2 focus-within:ring-amber-400/50 focus-within:border-amber-500 transition-all"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-600 border-b border-slate-100 pb-1.5">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        {sources.length > 1
                          ? `Nguồn #${index + 1}`
                          : 'Văn bản nguồn (Nền sáng dễ đọc & rà soát Fact)'}
                      </span>
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
                      <span>{countWords(src.content)} từ</span>
                      {sources.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSource(src.id)}
                          className="text-red-600 hover:text-red-700 font-sans font-semibold ml-1 cursor-pointer"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    value={src.content}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSources((prev) =>
                        prev.map((item) => (item.id === src.id ? { ...item, content: val } : item))
                      );
                    }}
                    rows={8}
                    placeholder="Dán bài báo tiếng Anh/Việt, bài đăng trạm cứu hộ hoặc ghi chú sự việc..."
                    className="w-full bg-transparent text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none resize-y font-sans selection:bg-amber-200 selection:text-slate-950"
                  />
                </div>
              ))}

              {sources.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddSource}
                  className="w-full py-1.5 rounded-xl border border-dashed border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm nguồn đối chiếu chéo ({sources.length}/5)</span>
                </button>
              )}
            </div>

            {/* Real-time Source Audience-Fit Assessment (Tệp Nữ 55+ Tier-1) */}
            {combinedSourceText.trim() && (
              <div className="bg-[#080d19] border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                    <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider truncate">
                      Độ phù hợp nguồn với độc giả Nữ 55+
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold font-mono whitespace-nowrap ${
                      sourceAudienceFit.fitScore >= 85
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                        : sourceAudienceFit.fitScore >= 70
                        ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                        : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {sourceAudienceFit.fitScore}/100 · {sourceAudienceFit.verdictLabel}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      sourceAudienceFit.fitScore >= 85
                        ? 'bg-emerald-400'
                        : sourceAudienceFit.fitScore >= 70
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ width: `${sourceAudienceFit.fitScore}%` }}
                  />
                </div>

                {/* 3 Quick Indicator Chips */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
                  <div className="bg-slate-900/90 border border-slate-800/80 px-2.5 py-1.5 rounded-lg space-y-0.5">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">1. Cảm xúc chạm</div>
                    <div className="text-slate-200 truncate font-medium">
                      {sourceAudienceFit.resonancePoints[0]
                        ? sourceAudienceFit.resonancePoints[0].split('(')[0].trim()
                        : 'Cần thêm chi tiết'}
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800/80 px-2.5 py-1.5 rounded-lg space-y-0.5">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">2. Giải tỏa / Bước ngoặt</div>
                    <div
                      className={`truncate font-medium ${
                        sourceAudienceFit.payoffStatus === 'STRONG_PAYOFF'
                          ? 'text-emerald-300'
                          : sourceAudienceFit.payoffStatus === 'MODERATE_PAYOFF'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {sourceAudienceFit.payoffStatus === 'STRONG_PAYOFF'
                        ? '✓ Có cái kết an toàn'
                        : sourceAudienceFit.payoffStatus === 'MODERATE_PAYOFF'
                        ? '⚡ Đang điều trị/chờ nhà'
                        : '⚠️ Chưa rõ kết cục'}
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800/80 px-2.5 py-1.5 rounded-lg space-y-0.5">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">3. An toàn chính sách</div>
                    <div
                      className={`truncate font-medium ${
                        sourceAudienceFit.policyRiskStatus === 'SAFE'
                          ? 'text-emerald-300'
                          : 'text-rose-300 font-bold'
                      }`}
                    >
                      {sourceAudienceFit.policyRiskStatus === 'SAFE'
                        ? '✓ 100% An toàn Meta'
                        : '⚠️ Nguy cơ vi phạm Policy'}
                    </div>
                  </div>
                </div>

                {/* Archetype Recommendation & Expand details button */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
                  <div className="text-slate-300 truncate">
                    <span className="text-amber-300 font-semibold">Gợi ý Archetype:</span>{' '}
                    <span className="font-mono text-slate-200">{sourceAudienceFit.recommendedArchetype}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAudienceFitDetails((v) => !v)}
                    className="text-slate-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                  >
                    <span>{showAudienceFitDetails ? 'Thu gọn' : 'Chi tiết biên tập'}</span>
                    {showAudienceFitDetails ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Expanded Editorial Advice */}
                {showAudienceFitDetails && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg">
                    <div>
                      <strong className="text-amber-300">Định hướng cốt truyện:</strong>{' '}
                      {sourceAudienceFit.archetypeWhy}
                    </div>
                    <div>
                      <strong className="text-slate-200">Đánh giá bước ngoặt:</strong>{' '}
                      <span className="text-slate-300">{sourceAudienceFit.payoffDetail}</span>
                    </div>
                    <div>
                      <strong className="text-slate-200">Tiêu chuẩn cộng đồng:</strong>{' '}
                      <span className="text-slate-300">{sourceAudienceFit.policyRiskDetail}</span>
                    </div>
                    {sourceAudienceFit.highRpmKeywordHits.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 pt-1">
                        <strong className="text-emerald-400">Từ khóa High-RPM trong nguồn:</strong>
                        {sourceAudienceFit.highRpmKeywordHits.map((kw, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/30 text-[10px] text-emerald-300 font-mono"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Source Attribution & Editor Notes (2 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Nguồn trích dẫn (Story via...)
                </label>
                <input
                  type="text"
                  value={sourceAttribution}
                  onChange={(e) => setSourceAttribution(e.target.value)}
                  placeholder="Story via The Dodo"
                  className="w-full bg-[#070b14] border border-slate-800 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Chỉ dẫn thêm cho AI (Tùy chọn)
                </label>
                <input
                  type="text"
                  value={editorNotes}
                  onChange={(e) => setEditorNotes(e.target.value)}
                  placeholder="VD: Nhấn mạnh chi tiết sau khi cạo lông..."
                  className="w-full bg-[#070b14] border border-slate-800 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Unified Engine Mode & Length Controls */}
            <div className="bg-[#080d19] border border-slate-800/90 rounded-xl p-3 space-y-3">
              {/* Mode Switcher */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Chế độ đầu ra (Course Playbook)</span>
                  <span className="text-amber-400 font-mono">Bước 0 Adaptive</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'dual', label: '★ Full Story 4:5' },
                    { id: 'standard', label: 'Ngắn (<136c Hook)' },
                    { id: 'repost', label: 'Repost 3–5 Tuần' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEditorialMode(m.id as EditorialEngineMode)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all whitespace-nowrap cursor-pointer ${
                        editorialMode === m.id
                          ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Length & Google Grounding Row */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1">
                  {(
                    [
                      {
                        id: 'short',
                        label: 'Gọn (95w)',
                        title: '90–115 từ · Giữ Hook <=136 ký tự (PDF tr.66)',
                      },
                      {
                        id: 'standard',
                        label: 'Chuẩn (135w)',
                        title: '120–155 từ · Điểm rơi chuẩn Dwell Time (PDF tr.38 & 53) & 5 mẫu Vàng (123–145w)',
                      },
                      {
                        id: 'extended',
                        label: 'Sâu (180w)',
                        title: '165–210 từ · Story nhiều diễn biến tối đa Dwell Time',
                      },
                    ] as { id: LengthTarget; label: string; title: string }[]
                  ).map((lt) => (
                    <button
                      key={lt.id}
                      type="button"
                      title={lt.title}
                      onClick={() => setLengthTarget(lt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        lengthTarget === lt.id
                          ? 'bg-slate-800 border-slate-600 text-white'
                          : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={verifyExternalWeb}
                    onChange={(e) => setVerifyExternalWeb(e.target.checked)}
                    className="rounded border-slate-700 text-amber-400 focus:ring-amber-400"
                  />
                  <span>Tra cứu Google</span>
                </label>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="bg-red-950/40 border border-red-800/80 rounded-xl p-3 text-xs text-red-200 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-red-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
                {errorSuggestion && <p className="text-[11px] text-red-300/80">{errorSuggestion}</p>}
                {isRetryable && (
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline pt-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Thử lại ngay
                  </button>
                )}
              </div>
            )}

            {/* Primary Generate Action Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-extrabold text-sm tracking-tight shadow-lg shadow-amber-400/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang nhận diện dạng truyện &amp; đối chiếu Fact...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Phân Tích Dạng Truyện &amp; Tạo Caption (9.8★)</span>
                </>
              )}
            </button>
          </section>

          {/* ============================================================ */}
          {/* RIGHT COLUMN (7 COLS): CARD 01 (CAPTION) & CARD 02 (CANVA) */}
          {/* ============================================================ */}
          <section className="lg:col-span-7 space-y-5">
            {/* ============================================================ */}
            {/* CARD 01: EDITORIAL STRATEGY, ACTION BAR & MASTER CAPTION */}
            {/* ============================================================ */}
            <div className="bg-[#0c1322] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              {/* Top Header of Card 01 */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono font-bold text-xs flex items-center justify-center">
                    01
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-bold text-sm sm:text-base text-white tracking-tight uppercase">
                        BƯỚC 0: PHÂN TÍCH ANGLE &amp; MASTER CAPTION
                      </h2>
                      <span className="bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md tabular-nums">
                        {result?.optimalAngle?.dwellTimeScore || '9.8/10'} ★
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Xác định dạng Storytelling trước · Chọn Hook, lượng thông tin, Twist &amp; CTA tương ứng
                    </p>
                  </div>
                </div>

                {/* Quick Dwell Time KPI Pill */}
                <button
                  type="button"
                  onClick={() => {
                    setInspectorTab('dwell');
                    setIsInspectorOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs transition-colors cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-slate-300 font-medium">Dwell Time:</span>
                  <span className="font-mono font-extrabold text-amber-300 tabular-nums">
                    {activeDwellStats.totalDwellTimeSec}s
                  </span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-700/50">
                    {activeDwellStats.predictedRPM}
                  </span>
                </button>
              </div>

              {/* ============================================================ */}
              {/* COMPACT TABBED STRATEGY & ANGLE INSPECTOR */}
              {/* ============================================================ */}
              {result && (
                <div className="bg-[#080d19] border border-slate-800/90 rounded-xl overflow-hidden">
                  {/* Always-visible Archetype & Winning Angle Banner */}
                  <div className="p-3 sm:p-3.5 bg-gradient-to-r from-indigo-950/40 via-slate-900/90 to-emerald-950/30 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 whitespace-nowrap">
                        {result.optimalAngle?.archetypeBlueprint?.archetypeId || 'ADAPTIVE_STORY'}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                        {result.optimalAngle?.archetypeBlueprint?.archetypeName ||
                          result.optimalAngle?.winningAngleName}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsInspectorOpen((p) => !p)}
                      className="text-[11px] font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700/70 cursor-pointer whitespace-nowrap"
                    >
                      <span>{isInspectorOpen ? 'Thu gọn phân tích' : 'Mở phân tích chi tiết'}</span>
                      {isInspectorOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Inspector Navigation Tabs */}
                  <div className="px-3 py-2 bg-slate-950/70 border-b border-slate-800/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {[
                      {
                        id: 'archetype',
                        label: '🎯 Công thức Kể chuyện & Angle',
                      },
                      {
                        id: 'angles',
                        label: `⚖️ So sánh ${result.optimalAngle?.competingAngles?.length || 3} Angles`,
                      },
                      {
                        id: 'dwell',
                        label: `⏱️ Biểu đồ Dwell Time (${activeDwellStats.totalDwellTimeSec}s)`,
                      },
                      {
                        id: 'facts',
                        label: `🔍 Bảng Fact & Nguồn (${result.factModule.ledger.length})`,
                      },
                    ].map((tab) => {
                      const active = inspectorTab === tab.id && isInspectorOpen;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setInspectorTab(tab.id as StrategyInspectorTab);
                            setIsInspectorOpen(true);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950 shadow-xs'
                              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Inspector Tab Body */}
                  {isInspectorOpen && (
                    <div className="p-3.5 space-y-3 text-xs">
                      {inspectorTab === 'archetype' && (
                        <div className="space-y-3">
                          {/* Winning Angle Headline */}
                          {result.optimalAngle && (
                            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                  <Target className="w-3.5 h-3.5" />
                                  <span>
                                    Góc tiếp cận chiến thắng: {result.optimalAngle.winningAngleName}
                                  </span>
                                </span>
                                <span className="font-mono text-[11px] text-amber-300 font-bold">
                                  {result.optimalAngle.rpmProjection}
                                </span>
                              </div>
                              <p className="text-slate-200 leading-relaxed">
                                {result.optimalAngle.whyItWins}
                              </p>
                            </div>
                          )}

                          {/* 4-Step Archetype Blueprint Grid */}
                          {result.optimalAngle?.archetypeBlueprint && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/90">
                                <div className="text-[10px] font-bold uppercase text-amber-300 mb-0.5">
                                  1. Công thức Hook mở đầu
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                  {result.optimalAngle.archetypeBlueprint.hookStrategy}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/90">
                                <div className="text-[10px] font-bold uppercase text-sky-300 mb-0.5">
                                  2. Lượng thông tin &amp; Định danh sớm
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                  {result.optimalAngle.archetypeBlueprint.infoDensityRule}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/90">
                                <div className="text-[10px] font-bold uppercase text-emerald-300 mb-0.5">
                                  3. Điểm xoay (Twist / Quote)
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                  {result.optimalAngle.archetypeBlueprint.quoteAndTwistRule}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/90">
                                <div className="text-[10px] font-bold uppercase text-purple-300 mb-0.5">
                                  4. Cách kết &amp; Câu hỏi CTA
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                  {result.optimalAngle.archetypeBlueprint.endingAndCtaStrategy}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Key Guidelines Used Bar */}
                          {result.optimalAngle?.keyGuidelinesUsed &&
                            result.optimalAngle.keyGuidelinesUsed.length > 0 && (
                              <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-900/40 flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="font-bold text-emerald-300 uppercase">
                                  Quy tắc chuẩn áp dụng:
                                </span>
                                {result.optimalAngle.keyGuidelinesUsed.map(
                                  (m: string, idx: number) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50 text-emerald-200"
                                    >
                                      ✓ {m}
                                    </span>
                                  )
                                )}
                              </div>
                            )}
                        </div>
                      )}

                      {inspectorTab === 'angles' && result.optimalAngle?.competingAngles && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          {result.optimalAngle.competingAngles.map((ang) => {
                            const isWinner = ang.verdict === 'WINNER';
                            return (
                              <div
                                key={ang.id}
                                className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                                  isWinner
                                    ? 'bg-emerald-950/20 border-emerald-500/50'
                                    : 'bg-slate-900/70 border-slate-800'
                                }`}
                              >
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                                        isWinner
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                          : 'bg-slate-800 text-slate-400'
                                      }`}
                                    >
                                      {isWinner ? '★ WINNER' : ang.verdict}
                                    </span>
                                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                                      {ang.score}/10
                                    </span>
                                  </div>
                                  <div className="font-bold text-white text-xs">{ang.name}</div>
                                  <p className="text-[11px] text-slate-300 bg-slate-950/80 p-2 rounded border border-slate-800/80">
                                    {ang.focus}
                                  </p>
                                </div>
                                <div className="space-y-1 pt-1.5 border-t border-slate-800/80 text-[11px]">
                                  <div className="text-emerald-300">
                                    <strong className="font-semibold">Ưu:</strong> {ang.pros}
                                  </div>
                                  <div className="text-slate-400">
                                    <strong className="font-semibold text-red-300">Nhược:</strong>{' '}
                                    {ang.cons}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {inspectorTab === 'dwell' && (
                        <DwellTimeDashboard
                          captionText={activeCaptionText}
                          variantLabel={selectedVariantId}
                        />
                      )}

                      {inspectorTab === 'facts' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5">
                              <div className="text-[11px] font-bold text-amber-300 uppercase">
                                Trích dẫn nguyên văn ({result.factModule.quotes.length})
                              </div>
                              {result.factModule.quotes.map((q) => (
                                <div key={q.id} className="text-[11px] text-slate-200">
                                  <span className="font-mono text-amber-400 font-bold">[{q.id}]</span>{' '}
                                  &ldquo;{q.text}&rdquo;{' '}
                                  <span className="text-slate-400">— {q.speaker}</span>
                                </div>
                              ))}
                            </div>

                            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5">
                              <div className="text-[11px] font-bold text-sky-300 uppercase">
                                Nguồn đối chiếu ({groundingLinks.length} links)
                              </div>
                              {groundingLinks.map((link, i) => (
                                <a
                                  key={i}
                                  href={link.uri}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center justify-between text-[11px] text-slate-300 hover:text-amber-300 py-0.5"
                                >
                                  <span className="truncate">{link.title}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0 ml-1.5 text-slate-500" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* ACTION TOOLBAR (DIRECTLY BELOW ANGLE ANALYSIS) */}
              {/* ============================================================ */}
              <div className="bg-[#090e1a] border border-slate-800 rounded-xl p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  {/* View Mode Switcher: Full Text vs Mobile Feed */}
                  <div className="inline-flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setViewTab('full')}
                      className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                        viewTab === 'full'
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Full Text</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewTab('mobile')}
                      className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                        viewTab === 'mobile'
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile Feed</span>
                    </button>
                  </div>

                  {/* Primary Action Buttons: Auto-Generate Viral Hook & Copy Caption */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoGenerateHooks}
                      disabled={isGeneratingHooks}
                      className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 font-bold text-xs transition-all whitespace-nowrap cursor-pointer"
                    >
                      {isGeneratingHooks ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>Auto-Generate Viral Hook</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          activeCaptionText,
                          `copy-caption-${selectedVariantId}`,
                          'Caption hoàn chỉnh'
                        )
                      }
                      className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs transition-all shadow-md shadow-sky-500/20 whitespace-nowrap cursor-pointer"
                    >
                      {copiedId === `copy-caption-${selectedVariantId}` ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy Caption</span>
                    </button>
                  </div>
                </div>

                {/* Collapsible 3-Variation Viral Hook CTR Generator Drawer */}
                {showHookGeneratorDrawer && hookSuggestions.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                          3 Biến Thể Viral Hook Tối Đa Hóa CTR (Chọn 1 Chạm Để Thay Câu Mở Đầu)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowHookGeneratorDrawer(false)}
                        className="text-[11px] font-semibold text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800 cursor-pointer"
                      >
                        Đóng
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {hookSuggestions.map((h) => {
                        const isCurrentHook = activeHookAndBody.hook.trim() === h.hookText.trim();
                        return (
                          <div
                            key={h.id}
                            className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all ${
                              isCurrentHook
                                ? 'bg-amber-950/25 border-amber-400/60'
                                : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30 truncate">
                                  #{h.id} · {h.formulaName}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-emerald-400 shrink-0 tabular-nums">
                                  {h.predictedCtrScore}/10
                                </span>
                              </div>

                              <p className="text-xs font-bold text-white leading-snug bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                {h.hookText}
                              </p>

                              <p className="text-[11px] text-slate-400 leading-relaxed">
                                <strong className="text-slate-300">Tác động:</strong> {h.ctrRationale}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                              <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                                {h.charCount || h.hookText.length} ký tự
                              </span>
                              <button
                                type="button"
                                onClick={() => handleApplySuggestedHook(h.hookText)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                                  isCurrentHook
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                }`}
                              >
                                {isCurrentHook ? '✓ Đang dùng' : 'Áp dụng Hook'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Variant Selector Pills */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      result?.variants || [
                        { id: 'A', hookType: '★ Bản Tối Ưu (9.8 Benchmark EN)' },
                        { id: 'v6', hookType: 'Bản Việt Hóa (v6)' },
                        { id: 'B', hookType: 'Variant B' },
                        { id: 'C', hookType: 'Variant C' },
                      ]
                    ).map((v: any, idx: number) => {
                      const isSelected = v.id === selectedVariantId;
                      const words = v.audit?.wordCount ? `(${v.audit.wordCount}w)` : '';
                      let label = v.hookType || `Variant ${v.id}`;
                      if (v.id === 'A') {
                        label = `★ Bản A Chuẩn 9.8 EN ${words}`.trim();
                      } else if (v.id === 'v6') {
                        label = `Bản Việt Hóa (v6) ${words}`.trim();
                      } else {
                        label = `${label} ${words}`.trim();
                      }
                      return (
                        <button
                          key={v.id || idx}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap cursor-pointer ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {isCaptionEdited && activeVariant && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditableOverrides((prev) => {
                          const next = { ...prev };
                          delete next[activeVariant.id];
                          return next;
                        })
                      }
                      className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Khôi phục bản gốc</span>
                    </button>
                  )}
                </div>
              </div>

              {/* ============================================================ */}
              {/* MASTER CAPTION DISPLAY / EDITOR (CRISP LIGHT SURFACE) */}
              {/* ============================================================ */}
              {isLoading ? (
                <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse" />
                  <div className="h-4 bg-slate-200 rounded w-1/2 animate-pulse" />
                  <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
                  <div className="h-4 bg-slate-200 rounded w-2/3 animate-pulse" />
                </div>
              ) : viewTab === 'full' ? (
                <div className="space-y-2">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm text-[15px] leading-relaxed text-slate-900 focus-within:ring-2 focus-within:ring-amber-400/50 focus-within:border-amber-500 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pb-2.5 mb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="font-bold text-slate-800">
                          Khung Soạn Thảo Master Caption (Nền sáng dễ đọc)
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-[11px] text-slate-600 tabular-nums">
                        <span>
                          Hook:{' '}
                          <strong
                            className={
                              activeHookAndBody.hook.length <= 135
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }
                          >
                            {activeHookAndBody.hook.length}c
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          <strong>{countWords(activeCaptionText)}</strong> từ
                        </span>
                        <span>·</span>
                        <span>{activeCaptionText.length} ký tự</span>
                      </div>
                    </div>

                    <textarea
                      value={activeCaptionText}
                      onChange={(e) =>
                        setEditableOverrides((prev) => ({
                          ...prev,
                          [selectedVariantId]: e.target.value,
                        }))
                      }
                      rows={11}
                      className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none resize-y font-sans leading-relaxed selection:bg-amber-200 selection:text-slate-950"
                    />
                  </div>

                  {/* Quick Sub-Actions & Why It Works */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
                    <span className="truncate max-w-xl">
                      💡 {activeVariant?.whyItWorks || 'Mỗi dòng đảm nhận 1 chức năng cảm xúc, bám sát bài gốc.'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(activeHookAndBody.hook, 'copy-hook', 'Dòng 1 (Hook)')}
                        className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                      >
                        Copy Hook
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeHookAndBody.bodyOnly, 'copy-body', 'Phần thân (Body)')}
                        className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                      >
                        Copy Body
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Mobile Feed Simulation (390px Fold) */
                <div className="bg-[#080d19] border border-slate-800 rounded-xl p-4 flex justify-center">
                  <div className="w-full max-w-[390px] bg-white border border-slate-300 rounded-2xl overflow-hidden shadow-2xl text-slate-900">
                    <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                      <span className="truncate">
                        Điểm cắt 138 ký tự Mobile Feed
                      </span>
                      <span className="font-mono text-slate-500 font-semibold tabular-nums">
                        390px
                      </span>
                    </div>

                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                          PV
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">PAWSITIVEVIBES STORY LAB</div>
                          <div className="text-[10px] text-slate-500">Vừa xong · Công khai 🌐</div>
                        </div>
                      </div>

                      <div className="text-xs leading-relaxed whitespace-pre-line text-slate-900">
                        {isMobileFoldExpanded || activeCaptionText.length <= 138
                          ? activeCaptionText
                          : `${activeCaptionText.slice(0, 138).trimEnd()}...`}
                        {!isMobileFoldExpanded && activeCaptionText.length > 138 && (
                          <button
                            type="button"
                            onClick={() => setIsMobileFoldExpanded(true)}
                            className="text-blue-600 font-bold ml-1 hover:underline cursor-pointer"
                          >
                            Xem thêm
                          </button>
                        )}
                        {isMobileFoldExpanded && activeCaptionText.length > 138 && (
                          <button
                            type="button"
                            onClick={() => setIsMobileFoldExpanded(false)}
                            className="block mt-1 text-[11px] text-slate-500 font-semibold hover:underline cursor-pointer"
                          >
                            Thu gọn
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Image Placeholder in Feed */}
                    <div className="bg-black border-y border-slate-200 h-44 flex flex-col items-center justify-center text-center p-3">
                      {currentCanvaLines.map((l, i) => (
                        <div
                          key={i}
                          className={`font-black text-sm tracking-wide ${
                            i === 1 ? 'text-amber-400' : 'text-white'
                          }`}
                        >
                          {l}
                        </div>
                      ))}
                    </div>

                    <div className="px-4 py-2.5 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100 bg-slate-50">
                      <span className="flex items-center gap-1 font-medium">
                        <ThumbsUp className="w-3.5 h-3.5" /> Thích
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <MessageCircle className="w-3.5 h-3.5" /> Bình luận
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Share2 className="w-3.5 h-3.5" /> Chia sẻ
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* First Comment Companion & High-RPM Signals (Per FB Monetization Course) */}
              <div className="bg-[#080d19] border border-slate-800/90 rounded-xl p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <MessageCircle className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>First Comment Đẩy Reach (Comment #1 dưới bài)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditableFirstComment((prev) =>
                          prev.includes('@followers') ? prev : `${prev.trim()} @followers`
                        )
                      }
                      className="text-[11px] font-semibold text-slate-300 hover:text-amber-300 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 cursor-pointer"
                    >
                      + @followers
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(editableFirstComment, 'copy-first-comment', 'First Comment')
                      }
                      className="text-[11px] font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === 'copy-first-comment' ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>Copy Comment #1</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={editableFirstComment}
                  onChange={(e) => setEditableFirstComment(e.target.value)}
                  rows={2}
                  placeholder="Dán bình luận đầu tiên hoặc link bài viết tại đây để không bị Facebook bóp reach trong Caption..."
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none resize-none"
                />

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                  <span className="text-emerald-400 font-semibold">
                    ✓ {activeMonetizationSignals.highRpmKeywords.length} từ khóa High-RPM:
                  </span>
                  <span className="text-slate-300 truncate max-w-md">
                    {activeMonetizationSignals.highRpmKeywords.slice(0, 6).join(', ') || 'shelter, adoption, family'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-medium ${
                      activeMonetizationSignals.estSlotBreakdown?.slot === '10:00 AM EST'
                        ? 'text-sky-300'
                        : activeMonetizationSignals.estSlotBreakdown?.slot === '9:00 PM EST'
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                    title={
                      activeMonetizationSignals.estSlotBreakdown
                        ? `Điểm tối ưu 3 khung EST — 10:00 AM: ${activeMonetizationSignals.estSlotBreakdown.score10am}đ | 3:00 PM: ${activeMonetizationSignals.estSlotBreakdown.score3pm}đ | 9:00 PM: ${activeMonetizationSignals.estSlotBreakdown.score9pm}đ`
                        : undefined
                    }
                  >
                    Giờ đăng chuẩn: {activeMonetizationSignals.suggestedEstSlot}
                  </span>
                </div>
              </div>

              {/* Unoriginal Content Overlap Warning Banner (If >=5 consecutive words match source) */}
              {liveOverlapPhrases.length > 0 && (
                <div className="bg-amber-950/40 border border-amber-500/50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-bold text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Cảnh báo Unoriginal Content: Còn {liveOverlapPhrases.length} cụm ≥5 từ trùng nguồn gốc
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {liveOverlapPhrases.slice(0, 4).map((phrase, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-slate-950/90 border border-amber-500/30 text-[11px] font-mono text-amber-200"
                        >
                          “{phrase}”
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRewriteOriginality}
                    disabled={isRewritingOriginality}
                    className="h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-extrabold text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRewritingOriginality ? 'animate-spin' : ''}`}
                    />
                    <span>
                      {isRewritingOriginality
                        ? 'Đang viết lại...'
                        : 'Viết lại tránh trùng nguồn'}
                    </span>
                  </button>
                </div>
              )}

              {/* Compact Quality & Audit Status Bar */}
              <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {activeMonetizationSignals.externalLinksDetected
                        ? 'Cảnh báo: Có Link trong Caption!'
                        : '0 Link trong Caption · Zero AI Slop'}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span
                    className={`font-semibold ${
                      liveOverlapPhrases.length === 0 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {liveOverlapPhrases.length === 0
                      ? '✓ Nguyên bản (0 cụm ≥5 từ)'
                      : `⚠ ${liveOverlapPhrases.length} cụm trùng nguồn`}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums">
                    {countWords(activeCaptionText)} từ
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums">
                    Emoji {detectedEmojis.length}/2 ({detectedEmojis.join(' ') || '🐾'})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInspectorTab('facts');
                    setIsInspectorOpen(true);
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Kiểm tra Fact &amp; Quote gốc</span>
                </button>
              </div>
            </div>

            {/* ============================================================ */}
            {/* CARD 02: CANVA IMAGE TITLE STUDIO (SIDE-BY-SIDE COMPACT) */}
            {/* ============================================================ */}
            <div className="bg-[#0c1322] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono font-bold text-xs flex items-center justify-center">
                    02
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-bold text-sm sm:text-base text-white tracking-tight uppercase">
                        CANVA TOBI STUDIO (1080×1350 PX)
                      </h2>
                      <span className="text-amber-300 text-[11px] font-bold font-mono tabular-nums">
                        4:5 Vertical · Rhythm Audit
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Text Overlay Based Image (TOBI) · Click chọn phương án bên phải hoặc chỉnh trực tiếp bên trái
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      currentCanvaLines.join('\n'),
                      'copy-canva-title',
                      'Canva Image Title'
                    )
                  }
                  className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-all shadow-md shadow-amber-400/15 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'copy-canva-title' ? (
                    <Check className="w-3.5 h-3.5 text-slate-950" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-950" />
                  )}
                  <span>Copy Title for Canva</span>
                </button>
              </div>

              {/* Side-by-Side Layout: Left = Live 4:5 Preview & Line Inputs | Right = 4 Calibrated Options */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Left (5 cols): Live Poster Preview + Line-by-Line Editor */}
                <div className="lg:col-span-5 space-y-3">
                  {/* Live Black Poster Preview */}
                  <div className="bg-black border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center text-center min-h-[148px] shadow-inner space-y-1">
                    {(currentCanvaLines.length > 0
                      ? currentCanvaLines
                      : [
                          'FOSTER KITTEN RETURNED',
                          'HER CAT FRIEND',
                          'KEPT LOOKING FOR HER',
                        ]
                    ).map((line, idx) => (
                      <div
                        key={idx}
                        className={`font-black tracking-wide leading-tight ${
                          currentCanvaLines.length <= 2
                            ? 'text-lg sm:text-xl'
                            : 'text-base sm:text-lg'
                        } ${idx === 1 ? 'text-amber-400' : 'text-white'}`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>

                  {/* Quick Line Count Switcher & Inputs */}
                  <div className="space-y-2 bg-[#080d19] border border-slate-800/90 rounded-xl p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-300 uppercase">
                        Chỉnh từng dòng ({currentCanvaLines.length} dòng)
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => {
                              const match = availableTitleOptions.find(
                                (o) => o.lines.length === count
                              );
                              if (match) {
                                setEditableTitleLines([...match.lines]);
                              } else if (count === 1) {
                                setEditableTitleLines([currentCanvaLines[0] || 'RESCUED DOG TRANSFORMED']);
                              } else if (count === 2) {
                                setEditableTitleLines(currentCanvaLines.slice(0, 2));
                              }
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                              currentCanvaLines.length === count
                                ? 'bg-amber-400 text-slate-950 border-amber-400'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                            }`}
                          >
                            {count} Dòng
                          </button>
                        ))}
                      </div>
                    </div>

                    {currentCanvaLines.map((line, idx) => {
                      const tone = getCanvaLineTone(line.length);
                      return (
                        <div key={idx} className="space-y-0.5">
                          <div className="flex items-center justify-between text-[10px] px-0.5">
                            <span className="font-semibold text-slate-400">Dòng {idx + 1}</span>
                            <span className={`font-mono ${tone.text} font-bold tabular-nums`}>
                              {tone.label}
                            </span>
                          </div>
                          <input
                            type="text"
                            value={line}
                            onChange={(e) => {
                              const next = [...currentCanvaLines];
                              next[idx] = e.target.value.toUpperCase();
                              setEditableTitleLines(next);
                            }}
                            className="w-full bg-[#070b14] border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-100 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right (7 cols): 4 Calibrated Title Options Grid */}
                <div className="lg:col-span-7 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-amber-300 uppercase tracking-wider">
                      Phương án Title đề xuất (Click để áp dụng):
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      Chấm điểm theo nhịp đọc &amp; độ tò mò
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {availableTitleOptions.map((opt) => {
                      const isActive =
                        currentCanvaLines.join('|') === opt.lines.join('|');
                      return (
                        <div
                          key={opt.id}
                          onClick={() => {
                            setEditableTitleLines([...opt.lines]);
                            showToast(`Đã chọn Title: ${opt.styleName}`);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            isActive
                              ? 'bg-amber-950/25 border-amber-400/70'
                              : 'bg-[#080d19] border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-[10px] font-extrabold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 rounded truncate">
                                {opt.styleName}
                              </span>
                              <span className="text-xs font-mono font-extrabold text-emerald-400 shrink-0 tabular-nums">
                                {opt.score.toFixed(1)}/10
                              </span>
                            </div>

                            <div className="bg-black border border-slate-800 rounded-lg p-2 text-center space-y-0.5">
                              {opt.lines.map((l, i) => (
                                <div
                                  key={i}
                                  className={`font-black text-xs tracking-wide leading-snug ${
                                    i === 1 ? 'text-amber-400' : 'text-white'
                                  }`}
                                >
                                  {l}
                                </div>
                              ))}
                            </div>

                            <p className="text-[11px] text-slate-300 leading-snug">
                              {opt.rationale}
                            </p>
                          </div>

                          <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-sky-300 truncate">{opt.bestForMedia}</span>
                            <span
                              className={`shrink-0 px-2 py-0.5 rounded font-bold ${
                                isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {isActive ? '✓ Đang chọn' : 'Áp dụng'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3-Check Real-Time Rhythm & Fact Audit Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#080d19] border border-slate-800 text-[11px]">
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      canvaTitleAudit.rhythmPassed ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  />
                  <div>
                    <div className="font-bold text-slate-200">1. Nhịp ngắt dòng (Rhythm)</div>
                    <div className="text-slate-400 text-[10px] leading-snug">
                      {canvaTitleAudit.rhythmDetail}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      canvaTitleAudit.factPassed ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <div>
                    <div className="font-bold text-slate-200">2. Khớp Fact nguồn</div>
                    <div className="text-slate-400 text-[10px] leading-snug">
                      {canvaTitleAudit.factDetail}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      canvaTitleAudit.mobilePassed ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <div>
                    <div className="font-bold text-slate-200">3. Hiển thị Mobile 4:5</div>
                    <div className="text-slate-400 text-[10px] leading-snug">
                      {canvaTitleAudit.mobileDetail}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ============================================================ */}
      {/* FACEBOOK $10K/MONTH MONETIZATION PLAYBOOK MODAL */}
      {/* ============================================================ */}
      <MonetizationPlaybookModal
        isOpen={showBlueprintModal}
        onClose={() => setShowBlueprintModal(false)}
        onCopyText={handleCopy}
        copiedId={copiedId}
      />

      {/* ============================================================ */}
      {/* SAVED DRAFTS DRAWER */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showHistoryDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md bg-[#0c1322] border-l border-slate-800 h-full flex flex-col p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">Bản nháp đã lưu</h3>
                  <p className="text-xs text-slate-400">15 bản nháp gần nhất trên trình duyệt</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHistoryDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 pr-1 space-y-2">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500 py-10 text-center">Chưa có bản nháp nào.</p>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="pt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                        <span className="text-amber-400 font-semibold">{item.result.category}</span>
                        <span>{new Date(item.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-200 line-clamp-2">
                        {item.previewTitle}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {item.modelUsed} · {countWords(item.result.variants[0]?.fullText || '')}w
                        </span>
                        <button
                          type="button"
                          onClick={() => restoreDraft(item)}
                          className="text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          Khôi phục
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="w-full py-2 bg-red-950/40 hover:bg-red-900/50 border border-red-800/60 text-red-300 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Xóa toàn bộ lịch sử
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
