import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Movie, WatchProgress } from '../types';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  title: string;
  movies: Movie[];
  onOpenDetail: (movie: Movie) => void;
  progressMap?: Record<string, WatchProgress>;
  viewAllLink?: string;
  aspectRatio?: 'portrait' | 'landscape';
}

export const MovieRow: React.FC<MovieRowProps> = ({
  title,
  movies,
  onOpenDetail,
  progressMap,
  viewAllLink,
  aspectRatio = 'portrait',
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  if (!movies || movies.length === 0) return null;

  const checkScroll = () => {
    if (rowRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 20);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 20);
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 350);
    }
  };

  return (
    <div className="relative group/row my-6 sm:my-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Row Header */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white font-['Outfit'] tracking-tight flex items-center gap-2">
          <span>{title}</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
            {movies.length}
          </span>
        </h2>

        {viewAllLink && (
          <Link
            to={viewAllLink}
            className="text-xs sm:text-sm font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Horizontal Carousel Container */}
      <div className="relative">
        {/* Left Scroll Chevron Button */}
        {canScrollLeft && (
          <button
            onClick={() => handleScroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/80 hover:bg-red-600 text-white flex items-center justify-center border border-neutral-700 hover:border-red-500 shadow-2xl backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-200"
            aria-label="Cuộn sang trái"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Scrollable Track */}
        <div
          ref={rowRef}
          onScroll={checkScroll}
          className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth py-2"
        >
          {movies.map(movie => (
            <div
              key={movie.id}
              className={`shrink-0 ${
                aspectRatio === 'portrait'
                  ? 'w-[140px] sm:w-[170px] md:w-[200px] lg:w-[220px]'
                  : 'w-[220px] sm:w-[260px] md:w-[300px]'
              }`}
            >
              <MovieCard
                movie={movie}
                aspectRatio={aspectRatio}
                progress={progressMap ? progressMap[movie.id] : undefined}
                onOpenDetail={onOpenDetail}
              />
            </div>
          ))}
        </div>

        {/* Right Scroll Chevron Button */}
        {canScrollRight && (
          <button
            onClick={() => handleScroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/80 hover:bg-red-600 text-white flex items-center justify-center border border-neutral-700 hover:border-red-500 shadow-2xl backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-200"
            aria-label="Cuộn sang phải"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
};
