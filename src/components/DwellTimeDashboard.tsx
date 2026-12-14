import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  TrendingUp,
  Award,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Eye,
  BarChart3,
  Layers,
  Zap,
} from 'lucide-react';
import {
  estimateCaptionDwellTime,
  type DwellTimeAnalysis,
} from '../utils/dwellTimeEstimator.ts';

interface DwellTimeDashboardProps {
  captionText: string;
  variantLabel?: string;
}

export const DwellTimeDashboard: React.FC<DwellTimeDashboardProps> = ({
  captionText,
  variantLabel,
}) => {
  const [showDetailedFlow, setShowDetailedFlow] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);

  const data: DwellTimeAnalysis = estimateCaptionDwellTime(captionText);

  // If no caption content yet
  if (!captionText.trim() || data.wordCount === 0) {
    return null;
  }

  const isElite = data.grade === 'ELITE';
  const isStrong = data.grade === 'STRONG';

  return (
    <div className="bg-gradient-to-br from-[#0b1324] via-[#09101f] to-[#060a14] border border-blue-500/30 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/25">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-extrabold text-white tracking-wide uppercase">
                DỰ PHÓNG DWELL TIME &amp; NHỊP GIỮ CHÂN (HIGH-RPM)
              </h4>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                  isElite
                    ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                    : isStrong
                    ? 'bg-emerald-400/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {data.gradeLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Ước tính thời gian độc giả dừng trên bài viết dựa trên tâm lý học tệp phụ nữ 55–75+ và cấu trúc High-RPM.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDetailedFlow((prev) => !prev)}
          className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1.5 bg-sky-950/40 border border-sky-800/50 px-3 py-1.5 rounded-xl transition-all"
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>{showDetailedFlow ? 'Thu gọn phân tích' : 'Chi tiết 5 nhịp Flow & Đồ thị'}</span>
          {showDetailedFlow ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Main KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Metric 1: Total Dwell Time */}
        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Dwell Time Dự Phóng</span>
            <Clock className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight font-mono">
              {data.totalDwellTimeSec}
            </span>
            <span className="text-xs font-bold text-sky-400">giây</span>
          </div>
          <div className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{data.vsMedianFacebook}</span>
          </div>
          <div className="absolute -right-3 -bottom-3 w-12 h-12 bg-sky-500/5 rounded-full pointer-events-none" />
        </div>

        {/* Metric 2: Estimated RPM Tier */}
        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Dự Phóng RPM Tier-1</span>
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="my-1.5 flex items-baseline gap-1">
            <span className="text-lg sm:text-xl font-black text-amber-300 tracking-tight">
              {data.predictedRPM.split(' ')[0]}
            </span>
            <span className="text-xs font-bold text-amber-400/90">
              {data.predictedRPM.split(' ').slice(1, 3).join(' ')}
            </span>
          </div>
          <div className="text-[10px] font-medium text-amber-300/80 truncate">
            {data.predictedRPM.includes('Viral') ? '★ Đỉnh cao quảng cáo' : 'Khả năng sinh lời cao'}
          </div>
          <div className="absolute -right-3 -bottom-3 w-12 h-12 bg-amber-500/5 rounded-full pointer-events-none" />
        </div>

        {/* Metric 3: Pacing & Words */}
        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Nhịp Thở Đoạn Văn</span>
            <Layers className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight font-mono">
              {data.paragraphCount}
            </span>
            <span className="text-xs font-bold text-purple-300">đoạn ({data.wordCount} từ)</span>
          </div>
          <div className="text-[10px] text-slate-400">
            TB ~{data.avgWordsPerParagraph} từ / đoạn (Chuẩn 7-Slot)
          </div>
        </div>

        {/* Metric 4: Comment Velocity Factor */}
        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Đòn Bẩy Quét Tên CTA</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-300 tracking-tight font-mono">
              {data.breakdown.nameListScanningBonusSec > 0
                ? `+${data.breakdown.nameListScanningBonusSec}s`
                : '+0s'}
            </span>
          </div>
          <div className="text-[10px] text-emerald-400 font-semibold truncate">
            {data.breakdown.nameListScanningBonusSec > 0
              ? '★ Đang kích hoạt 11 Tên Riêng'
              : 'Nên dùng danh sách tên cún'}
          </div>
        </div>
      </div>

      {/* Visual Flow Progress Bars: Time Spent Per Narrative Beat */}
      <div className="space-y-2 bg-[#080d19] border border-slate-800/80 rounded-xl p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-bold flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            <span>Phân Bổ Thời Gian Qua 5 Nhịp Cốt Truyện:</span>
          </span>
          <span className="text-[11px] text-slate-400">
            Tổng cộng: <strong className="text-white font-mono">{data.totalDwellTimeSec}s</strong>
          </span>
        </div>

        {/* Multi-segment visual bar */}
        <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex border border-slate-800/80">
          {data.stages.map((stg, i) => {
            const pct = Math.max(8, (stg.estimatedSec / data.totalDwellTimeSec) * 100);
            const colors = [
              'bg-blue-500 hover:bg-blue-400',
              'bg-indigo-500 hover:bg-indigo-400',
              'bg-emerald-500 hover:bg-emerald-400',
              'bg-amber-500 hover:bg-amber-400',
              'bg-purple-500 hover:bg-purple-400',
            ];
            return (
              <div
                key={stg.stageNumber}
                style={{ width: `${pct}%` }}
                className={`${colors[i % colors.length]} transition-all cursor-pointer relative group`}
                title={`${stg.name}: ~${stg.estimatedSec}s`}
                onMouseEnter={() => setActiveStageIndex(i)}
                onMouseLeave={() => setActiveStageIndex(null)}
              />
            );
          })}
        </div>

        {/* Legend row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-[11px]">
          {data.stages.map((stg, i) => {
            const isHovered = activeStageIndex === i;
            const textColors = [
              'text-blue-300',
              'text-indigo-300',
              'text-emerald-300',
              'text-amber-300',
              'text-purple-300',
            ];
            return (
              <div
                key={stg.stageNumber}
                className={`p-1.5 rounded-lg border transition-all ${
                  isHovered
                    ? 'bg-slate-800 border-sky-400/80 shadow-md'
                    : 'bg-slate-900/60 border-slate-800/60 text-slate-400'
                }`}
                onMouseEnter={() => setActiveStageIndex(i)}
                onMouseLeave={() => setActiveStageIndex(null)}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className={`text-[10px] ${textColors[i]}`}>Nhịp {stg.stageNumber}</span>
                  <span className="font-mono text-white text-[10px]">{stg.estimatedSec}s</span>
                </div>
                <div className="text-[10px] text-slate-300 truncate font-medium mt-0.5">
                  {stg.name.split('&')[0]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Deep Breakdown & Retention Curve */}
      <AnimatePresence>
        {showDetailedFlow && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 pt-2 border-t border-slate-800/80 overflow-hidden"
          >
            {/* Visual Retention Curve Diagram */}
            <div className="bg-[#070b14] border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Đồ Thị Giữ Chân Người Đọc (Retention Curve) So Với Bài Thông Thường
                </span>
                <span className="text-[11px] text-emerald-400 font-bold">
                  Tỷ lệ hoàn thành: 78% (Benchmark 9.8)
                </span>
              </div>

              {/* Graphic Timeline Comparison */}
              <div className="space-y-2 pt-1">
                {data.stages.map((stg, i) => {
                  return (
                    <div key={stg.stageNumber} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-300">
                          {stg.vietnameseName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 text-[10px]">
                            Thời gian: <strong className="text-white font-mono">{stg.estimatedSec}s</strong>
                          </span>
                          <span className="text-emerald-400 font-mono font-bold">
                            {stg.retentionPct}% đọc tiếp
                          </span>
                        </div>
                      </div>

                      {/* Dual Progress Bars: High-RPM Blueprint vs Average Post */}
                      <div className="space-y-0.5">
                        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${stg.retentionPct}%` }}
                            className="bg-gradient-to-r from-emerald-500 to-sky-400 h-full rounded-full transition-all duration-500"
                          />
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono px-0.5">
                          <span>{stg.diagnostic}</span>
                          <span>So với mức TB: ~{Math.max(25, 100 - (i + 1) * 16)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dwell Time Drivers Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {data.flowDiagnostics.map((diag) => (
                <div
                  key={diag.id}
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    diag.passed
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {diag.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-white text-[11px]">{diag.label}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                          diag.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {diag.scoreBonus}
                      </span>
                    </div>
                    <p className="text-[11px] opacity-90 leading-relaxed">{diag.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Reading Pacing Formula Summary */}
            <div className="p-3 bg-[#0a1120] border border-blue-900/50 rounded-xl text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Công thức Dwell Time High-RPM:</strong> Tốc độ đọc 190 WPM ({data.breakdown.baseReadingSec}s) + Nhịp thở ({data.breakdown.breathingPacingBonusSec > 0 ? `+${data.breakdown.breathingPacingBonusSec}s` : `${data.breakdown.breathingPacingBonusSec}s`}) + Nút See more (+{data.breakdown.seeMoreExpansionBonusSec}s) + Quote ngẫm nghĩ (+{data.breakdown.quoteImmersionBonusSec}s) + Quét 11 tên (+{data.breakdown.nameListScanningBonusSec}s) = <strong className="text-amber-300 font-mono text-sm">{data.totalDwellTimeSec} giây</strong>.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
