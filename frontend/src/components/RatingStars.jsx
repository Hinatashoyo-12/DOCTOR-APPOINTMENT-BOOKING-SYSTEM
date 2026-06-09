import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, onRatingChange = null, size = 18 }) => {
  const stars = [1, 2, 3, 4, 5];

  const handleClick = (value) => {
    if (onRatingChange) {
      onRatingChange(value);
    }
  };

  return (
    <div className="flex items-center space-x-1">
      {stars.map((star) => {
        // Handle fractional stars for display mode
        const isFilled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            disabled={!onRatingChange}
            className={`${onRatingChange ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} outline-none`}
          >
            <Star
              size={size}
              className={`${
                isFilled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          </button>
        );
      })}
      {rating > 0 && !onRatingChange && (
        <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
