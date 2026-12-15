import React, { useState } from 'react';
import { 
  Star, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  MessageSquare, 
  Edit3, 
  ThumbsUp, 
  HeartHandshake, 
  Leaf, 
  Clock, 
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Order, OrderFeedback } from '../types';

interface OrderFeedbackCardProps {
  order: Order;
  onSubmitFeedback: (orderId: string, feedback: OrderFeedback) => Promise<void> | void;
  compact?: boolean;
}

const RATING_LABELS: Record<number, { text: string; color: string; emoji: string }> = {
  1: { text: 'Needs Improvement', color: 'text-amber-700 bg-amber-50 border-amber-200', emoji: '😕' },
  2: { text: 'Fair Quality', color: 'text-amber-700 bg-amber-50 border-amber-200', emoji: '🙂' },
  3: { text: 'Good & Fresh', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', emoji: '🥦' },
  4: { text: 'Very Fresh & Crisp', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', emoji: '✨' },
  5: { text: 'Outstanding Farm Quality!', color: 'text-emerald-800 bg-emerald-100 border-emerald-300', emoji: '🌟' }
};

const QUICK_TAGS = [
  '🥬 Super Crisp Greens',
  '⚡ 90-Min On-Time',
  '🌱 100% Eco Packaging',
  '🚴 Courteous EV Rider',
  '⚖️ Accurate Harvest Weight',
  '🍅 Juicy & Pesticide-Free'
];

const PRESET_COMMENTS: Record<number, string[]> = {
  5: [
    'Produce was incredibly crisp and fresh from the farm! Delivery was super quick.',
    'Best tomatoes and spinach we have ordered this month. Great eco-friendly packing!',
    'Arrived crisp and cool right on time. Very impressed with the quality.'
  ],
  4: [
    'Really good quality produce and fast delivery. Very satisfied.',
    'Fresh veggies delivered promptly. Will order again this week.'
  ],
  3: [
    'Good delivery and decent produce quality. Packed well.',
    'Order arrived on schedule as promised.'
  ],
  2: [
    'Some vegetables could have been slightly fresher.',
    'Delivery took longer than expected.'
  ],
  1: [
    'Produce did not meet freshness expectations.',
    'Had issues with delivery timing.'
  ]
};

export const OrderFeedbackCard: React.FC<OrderFeedbackCardProps> = ({
  order,
  onSubmitFeedback,
  compact = false
}) => {
  const existingFeedback = order.feedback;
  const [isEditing, setIsEditing] = useState(!existingFeedback);
  const [rating, setRating] = useState<number>(existingFeedback?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>(existingFeedback?.comment || '');
  const [selectedTags, setSelectedTags] = useState<string[]>(existingFeedback?.tags || ['🥬 Super Crisp Greens']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [showTagSelector, setShowTagSelector] = useState(true);

  const activeRating = hoverRating || rating;
  const ratingInfo = RATING_LABELS[activeRating] || RATING_LABELS[5];

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) => 
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSelectPresetComment = (preset: string) => {
    setComment(preset);
  };

  const handleAIAssistComment = async () => {
    try {
      setIsAiGenerating(true);
      const itemsList = order.items.map((it) => it.productName).slice(0, 3).join(', ');
      
      // Try to call backend Gemini API if available, else generate context-aware summary
      const res = await fetch('/api/gemini/ask-chef', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuestion: `Generate a short 1-sentence customer review for farm fresh produce delivery (${itemsList}) with a ${rating}-star rating. Keep it natural, authentic and concise under 18 words.`,
          locationName: order.deliveryAddress.city
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.answer) {
          // Clean quotes if returned
          const cleaned = data.answer.replace(/^["']|["']$/g, '').trim();
          setComment(cleaned);
          setIsAiGenerating(false);
          return;
        }
      }
    } catch {
      // Fallback local preset
    }

    const presets = PRESET_COMMENTS[rating] || PRESET_COMMENTS[5];
    const picked = presets[Math.floor(Math.random() * presets.length)];
    setComment(picked);
    setIsAiGenerating(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) return;

    try {
      setIsSubmitting(true);
      const feedbackPayload: OrderFeedback = {
        rating,
        comment: comment.trim() || `Rated ${rating} out of 5 stars for harvest order.`,
        tags: selectedTags,
        submittedAt: new Date().toISOString()
      };

      await onSubmitFeedback(order.id, feedbackPayload);
      setIsSubmitting(false);
      setIsEditing(false);
      setJustSubmitted(true);
      setTimeout(() => setJustSubmitted(false), 3500);
    } catch (err) {
      console.error('Feedback submit error:', err);
      setIsSubmitting(false);
    }
  };

  // 1. VIEW MODE (Feedback already exists and not currently editing)
  if (existingFeedback && !isEditing) {
    const info = RATING_LABELS[existingFeedback.rating] || RATING_LABELS[5];
    return (
      <div className="mt-3 p-3.5 bg-gradient-to-r from-emerald-50/80 to-teal-50/60 rounded-2xl border border-emerald-200/90 shadow-2xs">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= existingFeedback.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>

              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${info.color}`}>
                {info.emoji} {existingFeedback.rating}.0 • {info.text}
              </span>

              <span className="text-[10px] text-slate-400">
                Verified Review • {new Date(existingFeedback.submittedAt).toLocaleDateString()}
              </span>
            </div>

            {/* Comment */}
            {existingFeedback.comment && (
              <p className="text-xs text-slate-700 italic font-medium bg-white/70 p-2 rounded-xl border border-emerald-100">
                "{existingFeedback.comment}"
              </p>
            )}

            {/* Tags */}
            {existingFeedback.tags && existingFeedback.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {existingFeedback.tags.map((tg, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-semibold bg-white text-emerald-800 px-2 py-0.5 rounded-lg border border-emerald-200 shadow-2xs"
                  >
                    {tg}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-white rounded-xl transition cursor-pointer flex items-center gap-1 text-[11px] font-bold border border-transparent hover:border-slate-200 flex-shrink-0"
            title="Edit your review"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. INPUT / EDIT MODE
  return (
    <div className="mt-3 p-4 bg-gradient-to-br from-emerald-50/60 via-slate-50 to-teal-50/50 rounded-2xl border border-emerald-200 shadow-xs">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-emerald-100/80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900 tracking-tight">
              {existingFeedback ? 'Edit Order Review' : 'Rate Your Delivered Order'}
            </h4>
            <p className="text-[10px] text-slate-500">
              Help us maintain peak farm freshness & rider punctuality
            </p>
          </div>
        </div>

        {existingFeedback && (
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="text-[11px] text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Star Rating Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] font-bold text-slate-600 block mb-1">
              Produce Freshness & Delivery Experience:
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const isLit = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 -m-1 focus:outline-none transition-transform hover:scale-120 cursor-pointer"
                    title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        isLit
                          ? 'fill-amber-400 text-amber-400 filter drop-shadow-[0_1px_2px_rgba(251,191,36,0.4)]'
                          : 'text-slate-300 hover:text-amber-200'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:text-right">
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${ratingInfo.color}`}>
              <span>{ratingInfo.emoji}</span>
              <span>{ratingInfo.text}</span>
            </span>
          </div>
        </div>

        {/* Quick Tag Pills */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-700 flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5 text-emerald-600" />
              What went great? (Select highlights)
            </span>
            <button
              type="button"
              onClick={() => setShowTagSelector(!showTagSelector)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showTagSelector ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {showTagSelector && (
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Comment Textarea & AI Assist */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor={`comment-${order.id}`} className="font-bold text-slate-700 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              Review / Feedback Comments
            </label>

            <button
              type="button"
              onClick={handleAIAssistComment}
              disabled={isAiGenerating}
              className="text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              title="Use Gemini AI to polish review comments"
            >
              <Sparkles className={`w-3 h-3 text-amber-500 ${isAiGenerating ? 'animate-spin' : ''}`} />
              <span>{isAiGenerating ? 'AI Generating...' : '✨ Gemini Suggestion'}</span>
            </button>
          </div>

          <div className="relative">
            <textarea
              id={`comment-${order.id}`}
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, 300))}
              placeholder="e.g. The spinach was tender and leafy green, tomatoes were ripe and juicy. Delivery partner was very polite."
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition shadow-inner placeholder:text-slate-400 resize-none"
            />
            <div className="absolute right-2.5 bottom-2 text-[10px] text-slate-400 font-medium">
              {comment.length}/300
            </div>
          </div>

          {/* Preset quick suggestions */}
          {!comment && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {(PRESET_COMMENTS[rating] || PRESET_COMMENTS[5]).slice(0, 2).map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelectPresetComment(preset)}
                  className="text-[10px] text-slate-500 hover:text-emerald-700 bg-white/80 hover:bg-emerald-50 px-2 py-0.5 rounded-md border border-slate-200 transition text-left truncate max-w-full cursor-pointer"
                >
                  💡 "{preset.slice(0, 48)}..."
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-1">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Nitin Fresh 100% Quality Assurance</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || rating < 1}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs shadow-emerald-700/20 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Saving Review...</span>
            ) : justSubmitted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                <span>Saved! Thank you</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Submit Feedback</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
