"use client";

import React, { useState } from 'react';
import { Star, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { saveRecommendation } from '@/lib/api';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: number;
    productName: string;
  };
  userId: number;
  onSuccess?: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, product, userId, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsSubmitting(true);
    try {
      await saveRecommendation(userId, product.id, rating);
      setSubmitted(true);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setRating(0);
      }, 2000);
    } catch (error) {
      console.error("Failed to submit review", error);
      alert("Failed to submit review. Your session might have expired.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md overflow-hidden rounded-[12px] bg-background border border-border p-8 shadow-2xl"
          >
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#548cfc]/20 text-[#548cfc]">
                  <CheckCircle2 size={40} />
                </div>
                <h2 className="mb-2 text-2xl font-bold text-foreground">Cám ơn bạn!</h2>
                <p className="text-foreground/50">Đánh giá của bạn đã được gửi thành công.</p>
              </div>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="absolute right-4 top-4 text-foreground/50 hover:text-foreground transition-colors"
                >
                  <X size={20} />
                </button>

                <h2 className="mb-2 text-2xl font-bold text-foreground">Đánh giá sản phẩm</h2>
                <p className="mb-8 text-sm text-foreground/50">
                  Trải nghiệm của bạn với <span className="text-[#548cfc] font-medium">{product.productName}</span> như thế nào?
                </p>

                <div className="mb-10 flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onClick={() => setRating(star)}
                      className="transition-all duration-200 hover:scale-110"
                    >
                      <Star
                        size={40}
                        className={`transition-all duration-300 ${
                          star <= (hoveredRating || rating)
                            ? "fill-[#548cfc] text-[#548cfc] drop-shadow-[0_0_8px_rgba(84,140,252,0.3)]"
                            : "text-border"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={onClose}
                    className="flex-1 rounded-[12px] bg-secondary py-3 font-medium text-foreground border border-border hover:border-foreground/50 transition-all"
                  >
                    Hủy
                  </button>
                  <button
                    disabled={rating === 0 || isSubmitting}
                    onClick={handleSubmit}
                    className={`flex-1 rounded-[12px] py-3 font-black uppercase tracking-widest text-xs transition-all shadow-lg ${
                      rating === 0 || isSubmitting
                        ? "bg-secondary text-foreground/20 cursor-not-allowed"
                        : "bg-[#548cfc] text-white hover:bg-black shadow-[#548cfc]/20"
                    }`}
                  >
                    {isSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ReviewModal;
