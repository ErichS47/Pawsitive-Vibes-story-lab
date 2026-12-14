import type { CaptionModelId } from '../types.ts';

export interface CaptionModelOption {
  id: CaptionModelId;
  name: string;
  badgeText: string;
  description: string;
  supportsThinkingDepth: boolean;
}

export const CAPTION_MODEL_OPTIONS: CaptionModelOption[] = [
  {
    id: 'auto',
    name: 'Auto (Ưu tiên Neon ★)',
    badgeText: 'Khuyên dùng',
    description:
      'Tự chọn bản chuẩn mới nhất (Gemini 4 Neon), dự phòng sang Flash Latest (Hydrogen) hoặc Flash Lite nếu quá tải.',
    supportsThinkingDepth: true,
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    badgeText: 'Mới nhất ★',
    description:
      'Bản tiêu chuẩn mới nhất: phân tích tâm lý & viết lại Tell-a-Friend chống trùng lặp nguồn sắc bén nhất.',
    supportsThinkingDepth: true,
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    badgeText: 'Flash Latest',
    description:
      'Phiên bản Flash mới nhất: cân bằng tốc độ nhanh và chiều sâu cảm xúc.',
    supportsThinkingDepth: true,
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    badgeText: 'Flash Lite · Nhanh',
    description:
      'Phiên bản nhẹ nhất: tốc độ phản hồi tối đa, hạn mức rộng.',
    supportsThinkingDepth: false,
  },
];

export const VALID_CAPTION_MODELS = new Set<CaptionModelId>(
  CAPTION_MODEL_OPTIONS.map((m) => m.id)
);
