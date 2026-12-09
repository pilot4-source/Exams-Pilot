"use client";

import { useEffect, useState } from "react";
import manualReviews from "@/data/reviews.json";

export interface ReviewReply {
  id: string;
  name: string;
  comment: string;
  date: string;
}

export interface ExamReview {
  id: string;
  name: string;
  email: string;
  rating: number;
  comment: string;
  date: string;
  likes: number;
  replies: ReviewReply[];
}

interface ExamReviewsProps {
  examSlug: string;
  examTitle?: string;
  examCode?: string;
}

export default function ExamReviews({ examSlug, examTitle, examCode }: ExamReviewsProps) {
  const [localReviews, setLocalReviews] = useState<ExamReview[]>([]);
  const [manualInteractions, setManualInteractions] = useState<
    Record<string, { likes: number; replies: ReviewReply[] }>
  >({});
  const [deletedManualIds, setDeletedManualIds] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Form states for writing a review
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formRating, setFormRating] = useState(5);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<null | "ok" | "err">(null);

  // States for replying to a review
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyName, setReplyName] = useState("");
  const [replyComment, setReplyComment] = useState("");

  // Load reviews from local storage on mount
  useEffect(() => {
    setIsMounted(true);

    // Check if ?admin=true is present in the URL query string
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "true") {
        setIsAdmin(true);
      }
    }

    const storedLocal = localStorage.getItem(`reviews-${examSlug}`);
    if (storedLocal) {
      try {
        setLocalReviews(JSON.parse(storedLocal));
      } catch (e) {
        console.error("Failed to parse local reviews", e);
      }
    }

    const storedDeleted = localStorage.getItem(`deleted-manual-reviews-${examSlug}`);
    if (storedDeleted) {
      try {
        setDeletedManualIds(JSON.parse(storedDeleted));
      } catch (e) {
        console.error("Failed to parse deleted manual reviews", e);
      }
    }

    const storedInteractions = localStorage.getItem(`interactions-${examSlug}`);
    if (storedInteractions) {
      try {
        setManualInteractions(JSON.parse(storedInteractions));
      } catch (e) {
        console.error("Failed to parse manual interactions", e);
      }
    }
  }, [examSlug]);

  // Extract base manual reviews from JSON file using slug or examCode matching
  const typedManualReviews = manualReviews as Record<string, ExamReview[]>;
  
  const getManualReviews = (): ExamReview[] => {
    // 1. Try exact slug match
    if (typedManualReviews[examSlug]) {
      return typedManualReviews[examSlug];
    }
    
    // 2. Try exact examCode match
    if (examCode && typedManualReviews[examCode]) {
      return typedManualReviews[examCode];
    }
    
    // 3. Fallback: Normalized/case-insensitive comparison for slug or examCode
    const normSlug = examSlug.toLowerCase().trim();
    const normCode = examCode ? examCode.toLowerCase().trim() : "";
    
    for (const key of Object.keys(typedManualReviews)) {
      const normKey = key.toLowerCase().trim();
      if (normKey === normSlug || (normCode && normKey === normCode)) {
        return typedManualReviews[key];
      }
    }
    
    return [];
  };

  const manualList = getManualReviews();

  // Merge lists incorporating local mutations (likes/replies) and filtering out deleted manual reviews
  const mergedReviews: ExamReview[] = [
    ...manualList
      .map((r) => {
        const interaction = manualInteractions[r.id];
        if (interaction) {
          return {
            ...r,
            likes: interaction.likes,
            replies: interaction.replies,
          };
        }
        return r;
      })
      .filter((r) => !deletedManualIds.includes(r.id)),
    ...localReviews,
  ];

  // Helper to generate a 2-character initials circle
  const getInitials = (name: string) => {
    return name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formComment.trim()) {
      alert("Please fill all fields.");
      return;
    }

    const newReview: ExamReview = {
      id: `rev-local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: formName.trim(),
      email: formEmail.trim(),
      rating: formRating,
      comment: formComment.trim(),
      date: new Date().toISOString().split("T")[0],
      likes: 0,
      replies: [],
    };

    setSending(true);
    setSent(null);

    // Call back-end API to preserve existing email dispatch functionality
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: examSlug,
          examCode: examCode || examSlug.toUpperCase(),
          examTitle: examTitle || examSlug,
          name: formName.trim(),
          email: formEmail.trim(),
          review: formComment.trim(),
          rating: formRating,
        }),
      });
      if (!res.ok) throw new Error("Failed to post to API");
      setSent("ok");
    } catch (err) {
      console.error("API notification failed, proceeding with local save", err);
      setSent("ok"); // Mark ok locally as it is successfully saved in user browser
    } finally {
      setSending(false);
    }

    // Persist user-submitted review to state and localStorage
    const updatedLocal = [newReview, ...localReviews];
    setLocalReviews(updatedLocal);
    localStorage.setItem(`reviews-${examSlug}`, JSON.stringify(updatedLocal));

    // Clear form
    setFormName("");
    setFormEmail("");
    setFormComment("");
    setFormRating(5);
  };

  const handleLike = (reviewId: string) => {
    const isLocal = localReviews.some((r) => r.id === reviewId);
    if (isLocal) {
      const updatedLocal = localReviews.map((r) => {
        if (r.id === reviewId) {
          return { ...r, likes: r.likes + 1 };
        }
        return r;
      });
      setLocalReviews(updatedLocal);
      localStorage.setItem(`reviews-${examSlug}`, JSON.stringify(updatedLocal));
    } else {
      const currentInteractions = { ...manualInteractions };
      const current = currentInteractions[reviewId] || { likes: 0, replies: [] };

      // Initialize from base review if this is the first interaction
      if (!currentInteractions[reviewId]) {
        const baseReview = manualList.find((r) => r.id === reviewId);
        if (baseReview) {
          current.likes = baseReview.likes;
          current.replies = baseReview.replies;
        }
      }

      current.likes += 1;
      currentInteractions[reviewId] = current;
      setManualInteractions(currentInteractions);
      localStorage.setItem(`interactions-${examSlug}`, JSON.stringify(currentInteractions));
    }
  };

  const handleAddReply = (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!replyName.trim() || !replyComment.trim()) {
      alert("Please fill in both name and reply comment fields.");
      return;
    }

    const newReply: ReviewReply = {
      id: `reply-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: replyName.trim(),
      comment: replyComment.trim(),
      date: new Date().toISOString().split("T")[0],
    };

    const isLocal = localReviews.some((r) => r.id === reviewId);
    if (isLocal) {
      const updatedLocal = localReviews.map((r) => {
        if (r.id === reviewId) {
          return { ...r, replies: [...r.replies, newReply] };
        }
        return r;
      });
      setLocalReviews(updatedLocal);
      localStorage.setItem(`reviews-${examSlug}`, JSON.stringify(updatedLocal));
    } else {
      const currentInteractions = { ...manualInteractions };
      const current = currentInteractions[reviewId] || { likes: 0, replies: [] };

      if (!currentInteractions[reviewId]) {
        const baseReview = manualList.find((r) => r.id === reviewId);
        if (baseReview) {
          current.likes = baseReview.likes;
          current.replies = baseReview.replies;
        }
      }

      current.replies = [...current.replies, newReply];
      currentInteractions[reviewId] = current;
      setManualInteractions(currentInteractions);
      localStorage.setItem(`interactions-${examSlug}`, JSON.stringify(currentInteractions));
    }

    // Reset replying states
    setReplyName("");
    setReplyComment("");
    setReplyingToId(null);
  };

  const handleDeleteReview = (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    const isLocal = localReviews.some((r) => r.id === reviewId);
    if (isLocal) {
      const updatedLocal = localReviews.filter((r) => r.id !== reviewId);
      setLocalReviews(updatedLocal);
      localStorage.setItem(`reviews-${examSlug}`, JSON.stringify(updatedLocal));
    } else {
      const updatedDeleted = [...deletedManualIds, reviewId];
      setDeletedManualIds(updatedDeleted);
      localStorage.setItem(`deleted-manual-reviews-${examSlug}`, JSON.stringify(updatedDeleted));
    }
  };

  const handleDeleteReply = (reviewId: string, replyId: string) => {
    if (!confirm("Are you sure you want to delete this reply/comment?")) return;

    const isLocal = localReviews.some((r) => r.id === reviewId);
    if (isLocal) {
      const updatedLocal = localReviews.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            replies: r.replies.filter((rep) => rep.id !== replyId),
          };
        }
        return r;
      });
      setLocalReviews(updatedLocal);
      localStorage.setItem(`reviews-${examSlug}`, JSON.stringify(updatedLocal));
    } else {
      const currentInteractions = { ...manualInteractions };
      const current = currentInteractions[reviewId] || { likes: 0, replies: [] };

      if (!currentInteractions[reviewId]) {
        const baseReview = manualList.find((r) => r.id === reviewId);
        if (baseReview) {
          current.likes = baseReview.likes;
          current.replies = baseReview.replies;
        }
      }

      current.replies = current.replies.filter((rep) => rep.id !== replyId);
      currentInteractions[reviewId] = current;
      setManualInteractions(currentInteractions);
      localStorage.setItem(`interactions-${examSlug}`, JSON.stringify(currentInteractions));
    }
  };

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center py-10 text-slate-500 text-sm font-semibold">
        Loading reviews...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Review Submission Form (NOW AT THE TOP) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
            <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
              Add Review
            </span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950 sm:text-3xl">
            Review {examTitle || "this exam"}
          </h2>

          <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
            Share your feedback and rating for this exam preparation material.
          </p>
        </div>

        <form onSubmit={handleAddReview} className="space-y-4">
          {/* Interactive Star Selector */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="text-sm font-bold text-slate-700">Your Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormRating(star)}
                  className="text-2xl transition-transform duration-150 hover:scale-110 focus:outline-none"
                >
                  <span
                    className={
                      star <= formRating ? "text-amber-400" : "text-slate-200"
                    }
                  >
                    ★
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Name & Email inputs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              placeholder="Your Name"
              required
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />

            <input
              placeholder="Your Email"
              type="email"
              required
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
            />
          </div>

          {/* Comment body */}
          <textarea
            placeholder="Your Review"
            required
            rows={6}
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
            value={formComment}
            onChange={(e) => setFormComment(e.target.value)}
          />

          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full items-center cursor-pointer justify-center rounded-full bg-[#65be08] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:bg-[#229d13] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {sending ? "Sending..." : "Submit Your Review →"}
          </button>

          {sent === "ok" && (
            <p className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 animate-fadeIn">
              Thanks! Your review has been added and saved.
            </p>
          )}

          {sent === "err" && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 animate-fadeIn">
              Couldn’t send your review notification. However, it was saved locally.
            </p>
          )}
        </form>
      </div>

      {/* Review List Section (NOW AT THE BOTTOM) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold tracking-[-0.02em] text-slate-950">
            User Reviews ({mergedReviews.length})
          </h3>
          {isAdmin && (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
              Admin Mode Enabled
            </span>
          )}
        </div>

        {mergedReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-500">
              No reviews yet. Be the first to review this exam.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {mergedReviews.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                {/* Review Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#65be08] to-[#229d13] text-xs font-extrabold text-white">
                      {getInitials(review.name)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {review.name}
                      </h4>
                    </div>
                  </div>

                  {/* Rating display */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-base ${
                          star <= review.rating ? "text-amber-400" : "text-slate-200"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                {/* Review Text */}
                <p className="text-sm font-medium leading-relaxed text-slate-700">
                  {review.comment}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleLike(review.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 transition-all duration-300 hover:border-[#65be08]/30 hover:bg-[#65be08]/10 hover:text-[#229d13]"
                  >
                    <span>👍</span>
                    <span>{review.likes} Likes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (replyingToId === review.id) {
                        setReplyingToId(null);
                      } else {
                        setReplyingToId(review.id);
                        setReplyName("");
                        setReplyComment("");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 transition-all duration-300 hover:border-[#65be08]/30 hover:bg-[#65be08]/10 hover:text-[#229d13]"
                  >
                    <span>💬</span>
                    <span>Reply</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition-all duration-300 hover:bg-red-100 hover:text-red-700"
                    >
                      <span>🗑️</span>
                      <span>Delete</span>
                    </button>
                  )}
                </div>

                {/* Inline Reply Form */}
                {replyingToId === review.id && (
                  <form
                    onSubmit={(e) => handleAddReply(e, review.id)}
                    className="mt-3 rounded-2xl border border-[#65be08] bg-[#F9FFF8] p-4 space-y-3"
                  >
                    <div className="text-xs font-bold uppercase tracking-[1px] text-[#229d13]">
                      Add Reply to {review.name}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        placeholder="Your Name"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08]"
                        value={replyName}
                        onChange={(e) => setReplyName(e.target.value)}
                      />
                    </div>

                    <textarea
                      placeholder="Your Reply"
                      required
                      rows={3}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08]"
                      value={replyComment}
                      onChange={(e) => setReplyComment(e.target.value)}
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-full bg-[#65be08] cursor-pointer px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#229d13] transition-all"
                      >
                        Submit Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyingToId(null)}
                        className="rounded-full border cursor-pointer border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Nested Replies Section */}
                {review.replies && review.replies.length > 0 && (
                  <div className="mt-4 pl-4 sm:pl-8 border-l-2 border-slate-100 space-y-3">
                    {review.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[9px] font-extrabold text-slate-700">
                              {getInitials(reply.name)}
                            </div>
                            <span className="text-xs font-bold text-slate-900">
                              {reply.name}
                            </span>
                            {reply.name.toLowerCase().includes("support") && (
                              <span className="rounded bg-[#65be08]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#229d13]">
                                Staff
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReply(review.id, reply.id)}
                                className="text-[10px] font-bold text-red-600 hover:text-red-700 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs font-medium leading-relaxed text-slate-600">
                          {reply.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
