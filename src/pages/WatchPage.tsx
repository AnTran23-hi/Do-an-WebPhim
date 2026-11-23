import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { VideoPlayer } from '../components/VideoPlayer';
import { getMovieById } from '../services/storage';
import { Movie } from '../types';
import { Film, ArrowLeft } from 'lucide-react';

export const WatchPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState<Movie | null>(null);

  const seasonNum = parseInt(searchParams.get('season') || '1', 10);
  const episodeNum = parseInt(searchParams.get('episode') || '1', 10);

  useEffect(() => {
    if (id) {
      const found = getMovieById(id);
      if (found) {
        setMovie(found);
      } else {
        setMovie(null);
      }
    }
  }, [id]);

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <Film className="w-12 h-12 text-red-500" />
          <h2 className="text-xl font-bold text-white">Không Tìm Thấy Phim</h2>
          <p className="text-xs text-neutral-400">
            Bộ phim bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống.
          </p>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all mt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Trang Chủ</span>
          </button>
        </div>
      </div>
    );
  }

  const handleNextEpisode = () => {
    if (movie.type === 'series') {
      const nextEp = episodeNum + 1;
      setSearchParams({ season: seasonNum.toString(), episode: nextEp.toString() });
    }
  };

  const handleSelectEpisode = (sNum: number, epNum: number) => {
    setSearchParams({ season: sNum.toString(), episode: epNum.toString() });
  };

  return (
    <div className="w-full h-screen bg-black">
      <VideoPlayer
        movie={movie}
        seasonNumber={seasonNum}
        episodeNumber={episodeNum}
        onNextEpisode={handleNextEpisode}
        onSelectEpisode={handleSelectEpisode}
      />
    </div>
  );
};
