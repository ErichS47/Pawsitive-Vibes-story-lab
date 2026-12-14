import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Clock,
  Copy,
  Globe,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

interface MonetizationPlaybookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopyText: (text: string, id: string, label?: string) => void;
  copiedId: string | null;
}

type PlaybookTab = 'rpm' | 'schedule' | 'safety' | 'hooks';

const COMMENT_BLOCKLIST =
  'click here, DM me, inbox me, WhatsApp me, follow me, check my page, visit my profile, free, giveaway, prize, winner, spam, Ai';

const TIER1_COUNTRIES = [
  'United States (58.1% PV)',
  'Canada (18.2% PV)',
  'United Kingdom (11.5% PV)',
  'Australia & New Zealand (8.7% PV)',
  'Germany',
  'Sweden',
  'Finland',
  'Norway',
];

const EST_GOLDEN_SLOTS = [
  { time: '8:00 AM EST', role: 'Early Morning Shot', note: 'Khung phụ đón tệp người lớn tuổi đọc tin sáng sớm', tone: 'text-slate-400' },
  { time: '10:00 AM EST', role: 'Morning Spike ★ (1/3)', roleBadge: 'CHỦ LỰC', note: 'Nhịp đọc sáng nhẹ nhàng — hợp chuyện thú cưng lớn tuổi, hoài niệm, ấm áp', tone: 'text-sky-300 font-bold' },
  { time: '12:00 PM EST', role: 'Moderate Reach', note: 'Khung phụ giờ nghỉ trưa — phù hợp bài Shelter Appeal bổ sung', tone: 'text-slate-400' },
  { time: '3:00 PM EST', role: 'Algorithm Push ★ (2/3)', roleBadge: 'CHỦ LỰC', note: 'Đẩy bài kịch tính, tin nóng, Stolen/Marketplace, lột xác trước–sau kéo Share', tone: 'text-amber-300 font-bold' },
  { time: '6:00 PM EST', role: 'Peak Engagement', note: 'Khung phụ giờ cao điểm chiều tối của tệp Nữ 55+', tone: 'text-amber-200/80' },
  { time: '9:00 PM EST', role: 'Highest Replies ★ (3/3)', roleBadge: 'CHỦ LỰC', note: 'Bài bình chọn tên, tình huống foster/gắn kết & câu hỏi mở kéo bình luận trước ngủ', tone: 'text-emerald-400 font-bold' },
  { time: '10:00 PM EST', role: 'Global Reach', note: 'Đón sóng sáng sớm tại Anh (UK), Úc & New Zealand', tone: 'text-indigo-300' },
  { time: '11:00 PM EST', role: 'Optional Evening', note: 'Slot phụ giữ nhịp hoạt động page (cách bài trước ít nhất 60 phút)', tone: 'text-slate-400' },
];

const COURSE_VIRAL_HOOKS = [
  {
    category: 'Storytelling & Tuổi Tác (55+)',
    items: [
      'The older I get, the more I realize:',
      'If you’ve ever [relatable scenario]—this is for you:',
      '[Number] [timeframe] ago: [bad]. Today: [good].',
      'We’ve normalized…',
      'Nobody talks about…',
    ],
  },
  {
    category: 'Lật Ngược & Gây Tò Mò (CTR)',
    items: [
      'Plot twist:',
      'What No One Tells You:',
      'I don’t know who needs to hear this, but…',
      'You’re not [negative label]. You’re just…',
      'It’s not a secret anymore:',
    ],
  },
  {
    category: 'TOBI Image + Text 1080×1350 Formulas',
    items: [
      'Line 1 (4 từ trên ảnh) + Chủ thể giữa + Line 2 (3 từ chốt tò mò)',
      'Breaking / Just In: [Sự kiện có thật] (chưa spoil cái kết)',
      'Nostalgia Question: DOES THIS [OBJECT/MOMENT] REMIND YOU OF ANYONE?',
      'Close-up of [subject], realistic, soft lighting, sharp focus --ar 4:5',
    ],
  },
];

export const MonetizationPlaybookModal: React.FC<MonetizationPlaybookModalProps> = ({
  isOpen,
  onClose,
  onCopyText,
  copiedId,
}) => {
  const [activeTab, setActiveTab] = useState<PlaybookTab>('rpm');

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-3xl bg-[#0c1322] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-slate-200"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4 bg-[#090e1a]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm sm:text-base text-white truncate">
                    Facebook Content Monetization Playbook ($10K/Mo &amp; Insights 55+)
                  </h3>
                  <p className="text-xs text-slate-400 truncate">
                    Chuẩn hóa theo tài liệu Facebook Monetization Course + Insights thực tế PAWSITIVEVIBES STORY LAB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng hướng dẫn"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 py-2.5 bg-[#080d19] border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'rpm', label: '1. Audience 55+ & RPM Lock', icon: Globe },
                { id: 'schedule', label: '2. Khung Giờ Vàng (EST) & Repost', icon: Clock },
                { id: 'safety', label: '3. Chặn Spam & An Toàn Page', icon: ShieldAlert },
                { id: 'hooks', label: '4. Công Thức Hook & TOBI 4:5', icon: Sparkles },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as PlaybookTab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {activeTab === 'rpm' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-2.5">
                      <div className="text-amber-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Insights Tệp Độc Giả PV (Lifetime)</span>
                      </div>
                      <div className="space-y-1.5 tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-300 font-medium">65+ Tuổi:</span>
                          <span className="font-mono text-amber-300 font-bold">68.5% (Chủ lực)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300 font-medium">55–64 Tuổi:</span>
                          <span className="font-mono text-slate-300">13.4%</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-slate-800">
                          <span className="text-slate-200 font-bold">Tổng Nữ 55+:</span>
                          <span className="font-mono text-emerald-400 font-bold">81.9% Tier-1</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-2.5">
                      <div className="text-amber-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Country Restrictions (Tăng 10× RPM)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Chỉ bật hiển thị tại các quốc gia trả tiền quảng cáo cao hoặc chặn các nước chưa bật kiếm tiền:
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-200 font-mono">
                        {TIER1_COUNTRIES.map((c, i) => (
                          <span key={i}>• {c}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 4 RPM Pillars */}
                  <div className="bg-[#080d19] border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="font-bold text-white text-xs uppercase tracking-wider">
                      4 Đòn Bẩy Quyết Định RPM (Course Trang 24–25)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-300">
                      <div>
                        <strong className="text-amber-300">1. Audience Location:</strong> Giữ 96%+ traffic từ US, CA, UK, AU, NZ (hưởng $18–$36 RPM thay vì $0–$2).
                      </div>
                      <div>
                        <strong className="text-amber-300">2. Niche Strength:</strong> <em>Animals &amp; Pets</em> là "mỏ vàng viral" khi đi theo hướng Rescue Stories &amp; Shelters.
                      </div>
                      <div>
                        <strong className="text-amber-300">3. Caption + High-RPM Keywords:</strong> Facebook đọc caption để ghép nhà quảng cáo (chứa từ khóa: <em>veterinary, adoption, foster, shelter, senior, family</em>).
                      </div>
                      <div>
                        <strong className="text-amber-300">4. TOBI Clarity (1080×1350):</strong> Text Overlay trên ảnh 4:5 to rõ trên mobile, ngắt dòng trọn cụm từ, không spoil cái kết.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'schedule' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-950/20 border border-amber-500/30 rounded-xl p-3.5 text-[11px]">
                    <div className="text-slate-200">
                      <strong className="text-amber-300">Tần suất chuẩn:</strong> Giai đoạn đầu <strong>6–8 bài/ngày</strong> (cách nhau 2 tiếng). Khi Page lớn mạnh có thể lên tới <strong>13 bài/ngày</strong> (tối thiểu cách nhau 60 phút, chạy từ 8:30 AM – 11:30 PM EST).
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-[#080d19]">
                    {EST_GOLDEN_SLOTS.map((slot) => (
                      <div
                        key={slot.time}
                        className="px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs hover:bg-slate-900/50"
                      >
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <span className={`font-mono tabular-nums ${slot.tone}`}>
                            {slot.time}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="font-semibold text-white">{slot.role}</span>
                        </div>
                        <span className="text-[11px] text-slate-300">{slot.note}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="font-bold text-emerald-300 text-xs uppercase tracking-wider">
                      Chiến Thuật Repost Top 10% Winners (Sau 3–5 Tuần)
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc pl-4">
                      <li>
                        Chỉ lọc <strong>Top 10% bài có Reach, Comment và Share cao nhất</strong> trong Meta Business Suite Insights để đăng lại.
                      </li>
                      <li>
                        <strong>Tuyệt đối không đăng lại dưới 7 ngày</strong> (dễ bị bóp reach). Thời điểm lý tưởng là sau <strong>3–5 tuần</strong> đúng vào khung giờ vàng cũ.
                      </li>
                      <li>
                        Khi đăng lại, hãy bật chế độ <strong>"Repost Twist (3–5 Tuần)"</strong> ở cột trái để AI viết lại Hook dòng 1 theo góc mới + đổi câu Title ảnh TOBI mới.
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'safety' && (
                <div className="space-y-4">
                  {/* Comment Spam Blocklist */}
                  <div className="bg-[#080d19] border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-xs uppercase tracking-wider">
                          Bộ Lọc Từ Khóa Chặn Spam Bình Luận (Page Settings)
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Dán danh sách này vào phần Moderation Assist / Hide comments containing keywords + Bật chặn comment chứa link.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(COMMENT_BLOCKLIST, 'copy-blocklist', 'Danh sách chặn Spam Comment')
                        }
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {copiedId === 'copy-blocklist' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy Danh Sách Chặn</span>
                      </button>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-amber-300 leading-relaxed select-all">
                      {COMMENT_BLOCKLIST}
                    </div>
                  </div>

                  {/* Demonetization Risks & Scaling Formula */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-red-950/20 border border-red-900/40 rounded-xl p-4 space-y-2">
                      <div className="font-bold text-red-300 uppercase tracking-wider text-[11px]">
                        4 Lỗi Bị Tắt Kiếm Tiền / Bóp Reach Cần Tránh
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc pl-4">
                        <li>Gắn <strong>link ngoài trực tiếp trong caption</strong> (luôn chuyển sang First Comment).</li>
                        <li>Đăng <strong>Engagement Bait</strong> thô ("Like if you agree", "Tag 3 friends").</li>
                        <li>Copy nguyên văn bài của đối thủ không biến đổi (Unoriginal Content).</li>
                        <li>Lạm dụng nhiều emoji, từ khóa clickbait lừa đảo, hoặc bỏ trống Page quá lâu.</li>
                      </ul>
                    </div>

                    <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-xl p-4 space-y-2">
                      <div className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                        Công Thức Scale $10K/Tháng &amp; Bảo Mật Admin
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc pl-4">
                        <li>
                          <strong>Dual-Admin Security:</strong> Luôn có ít nhất 2 Nick Admin sạch (chưa từng vi phạm) trên mỗi Page; tối đa 3–5 Page kiếm tiền / cặp profile.
                        </li>
                        <li>
                          <strong>Tái đầu tư 20% doanh thu:</strong> 15% cho Page Like Ads Tier-1 ($5–$10/ngày, tăng ngân sách tối đa +20%/tuần) + 5% cho Post Engagement Ads ($3/24h đổi bài liên tục).
                        </li>
                        <li>
                          <strong>Public Group Bonus:</strong> Kéo thành viên vào Group công khai đính kèm Page để nhận thêm reach chéo và thưởng tương tác.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'hooks' && (
                <div className="space-y-4">
                  {COURSE_VIRAL_HOOKS.map((group) => (
                    <div
                      key={group.category}
                      className="bg-[#080d19] border border-slate-800 rounded-xl p-4 space-y-2.5"
                    >
                      <div className="font-bold text-amber-300 text-xs uppercase tracking-wider">
                        {group.category}
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {group.items.map((formula, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800/80 text-xs"
                          >
                            <span className="text-slate-200 font-medium">{formula}</span>
                            <button
                              type="button"
                              onClick={() =>
                                onCopyText(formula, `hook-tpl-${group.category}-${idx}`, 'Mẫu công thức Hook')
                              }
                              className="text-[11px] font-bold text-amber-400 hover:text-amber-300 shrink-0 cursor-pointer"
                            >
                              {copiedId === `hook-tpl-${group.category}-${idx}` ? 'Đã copy' : 'Copy'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-800 bg-[#090e1a] flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Mục tiêu Page Eligibility: 150,000+ unique views / 28 ngày · 5K–10K+ Tier-1 Followers
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl cursor-pointer"
              >
                Đóng Playbook
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
