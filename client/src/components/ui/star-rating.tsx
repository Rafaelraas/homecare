import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export default function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  readonly = false,
  onRatingChange,
  className
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const handleClick = (newRating: number) => {
    if (!readonly && onRatingChange) {
      onRatingChange(newRating);
    }
  };

  const handleMouseEnter = (starIndex: number) => {
    if (!readonly) {
      setHoverRating(starIndex);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(null);
    }
  };

  const getStarState = (index: number) => {
    const currentRating = hoverRating !== null ? hoverRating : rating;
    
    if (currentRating >= index) {
      return 'filled';
    } else if (currentRating > index - 1) {
      return 'partial';
    }
    return 'empty';
  };

  return (
    <div 
      className={cn(
        "flex items-center space-x-1",
        !readonly && "cursor-pointer",
        className
      )}
      data-testid="star-rating"
    >
      {Array.from({ length: maxRating }, (_, i) => {
        const starIndex = i + 1;
        const state = getStarState(starIndex);
        
        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              "transition-colors",
              state === 'filled' && "text-accent fill-accent",
              state === 'partial' && "text-accent fill-accent/50",
              state === 'empty' && "text-muted-foreground",
              !readonly && "hover:text-accent hover:fill-accent/70"
            )}
            onClick={() => handleClick(starIndex)}
            onMouseEnter={() => handleMouseEnter(starIndex)}
            onMouseLeave={handleMouseLeave}
            data-testid={`star-${i}`}
          />
        );
      })}
      {readonly && (
        <span className="ml-2 text-sm font-medium" data-testid="rating-value">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
