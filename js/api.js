/**
 * CINESTREAM - TẦNG GIAO TIẾP DỮ LIỆU SQL & LOCAL FALLBACK
 */

// Sample fallback movies in case running static without Node server
const FALLBACK_MOVIES = [
  {
    id: 'cyber-reckoning',
    title: 'Kỷ Nguyên Đột Phá: Lằn Ranh Sinh Tử',
    originalTitle: 'Cyber Reckoning: Beyond Limits',
    overview: 'Vào năm 2088, tại siêu đô thị Tân Á Đông bị kiểm soát bởi tập đoàn công nghệ thần kinh tối mật, một cựu đặc nhiệm mạng và nữ lập trình viên thiên tài phải hợp tác để phá hủy một AI tự nhận thức đe dọa biến đổi toàn bộ ý thức nhân loại.',
    poster: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    trailerUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    type: 'movie',
    country: 'Âu Mỹ',
    releaseYear: 2026,
    duration: '2 giờ 18 phút',
    rating: 9.3,
    ageRating: '16+',
    quality: '4K Ultra HD',
    director: 'Marcus Vance',
    cast: ['Alexander Vance', 'Elena Rostova', 'Kenji Sato', 'Mia Davenport'],
    genres: ['Hành Động', 'Viễn Tưởng', 'Gay Cấn'],
    views: 1854200,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Top 1 Xu Hướng Tuần Này',
  },
  {
    id: 'trai-tim-cua-ke-ky-sinh',
    title: 'Trái Tim Của Kẻ Ký Sinh',
    originalTitle: "A Parasite's Heart",
    overview: 'Một bộ phim tâm lý kinh dị giật gân đầy kịch tính về sự xâm lấn và đấu tranh sinh tồn giữa lòng đô thị, nơi ranh giới giữa con người và ký sinh trùng dần bị xóa nhòa.',
    poster: 'https://phimimg.com/uploads/movies/20260914/trai-tim-cua-ke-ky-sinh-poster.webp',
    backdrop: 'https://phimimg.com/uploads/movies/20260914/trai-tim-cua-ke-ky-sinh-thumb.webp',
    videoUrl: 'https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
    trailerUrl: 'https://player.phimapi.com/player/?url=https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
    type: 'series',
    country: 'Hàn Quốc',
    releaseYear: 2026,
    duration: '12 tập',
    rating: 9.4,
    ageRating: '18+',
    quality: 'Full HD 1080p HLS',
    director: 'Bong Joon-ho',
    cast: ['Song Kang-ho', 'Choi Woo-shik', 'Park So-dam'],
    genres: ['Kinh Dị', 'Gay Cấn', 'Tâm Lý', 'Phim Bộ'],
    views: 3540000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Bom Tấn HLS Stream Thực Tế',
    sources: [
      {
        id: 'vs_para_1_hls',
        movieId: 'trai-tim-cua-ke-ky-sinh',
        episodeNumber: 1,
        serverName: 'Server VIP #1 (HLS Tốc Độ Cao)',
        sourceType: 'hls',
        sourceUrl: 'https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
        quality: '1080p Full HD',
        language: 'Vietsub',
        status: 'active',
        priority: 1
      },
      {
        id: 'vs_para_1_emb',
        movieId: 'trai-tim-cua-ke-ky-sinh',
        episodeNumber: 1,
        serverName: 'Server Dự Phòng #2 (Trình Phát Nhúng)',
        sourceType: 'embed',
        sourceUrl: 'https://player.phimapi.com/player/?url=https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
        quality: '1080p Full HD',
        language: 'Vietsub',
        status: 'active',
        priority: 2
      }
    ],
    seasons: [
      {
        seasonNumber: 1,
        title: 'Mùa 1',
        episodes: [
          {
            episodeNumber: 1,
            title: 'Tập 1: Dấu Vết Ký Sinh',
            overview: 'Những biểu hiện kỳ lạ đầu tiên xuất hiện khi các nạn nhân bắt đầu mất kiểm soát ý thức.',
            thumbnail: 'https://phimimg.com/uploads/movies/20260914/trai-tim-cua-ke-ky-sinh-thumb.webp',
            duration: '45 phút',
            videoUrl: 'https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
            sources: [
              {
                id: 'vs_para_1_hls',
                serverName: 'Server VIP #1 (HLS Tốc Độ Cao)',
                sourceType: 'hls',
                sourceUrl: 'https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
                quality: '1080p Full HD',
                language: 'Vietsub'
              },
              {
                id: 'vs_para_1_emb',
                serverName: 'Server Dự Phòng #2 (Trình Phát Nhúng)',
                sourceType: 'embed',
                sourceUrl: 'https://player.phimapi.com/player/?url=https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8',
                quality: '1080p Full HD',
                language: 'Vietsub'
              }
            ]
          },
          {
            episodeNumber: 2,
            title: 'Tập 2: Sự Lây Nhiễm Trong Đêm',
            overview: 'Cuộc truy lùng gắt gao trong khu phố cổ khi ổ dịch mới bùng phát.',
            thumbnail: 'https://phimimg.com/uploads/movies/20260914/trai-tim-cua-ke-ky-sinh-thumb.webp',
            duration: '48 phút',
            videoUrl: 'https://v7.kkphimplayer7.com/20260914/g3d09Jj6/index.m3u8',
            sources: [
              {
                id: 'vs_para_2_hls',
                serverName: 'Server VIP #1 (HLS Tốc Độ Cao)',
                sourceType: 'hls',
                sourceUrl: 'https://v7.kkphimplayer7.com/20260914/g3d09Jj6/index.m3u8',
                quality: '1080p Full HD',
                language: 'Vietsub'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'chronicles-of-the-abyss',
    title: 'Hồ Sơ Hư Vô: Vũ Trụ Bí Ẩn',
    originalTitle: 'Chronicles of the Abyss',
    overview: 'Sau khi một trạm không gian viễn thám ngoài quỹ đạo sao Mộc phát hiện tín hiệu cổ đại xuyên qua hố đen lượng tử, một phi hành đoàn đa quốc gia lên đường điều tra nguồn gốc của nền văn minh đầu tiên trong dải Ngân Hà.',
    poster: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    trailerUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    type: 'movie',
    country: 'Âu Mỹ',
    releaseYear: 2025,
    duration: '2 giờ 34 phút',
    rating: 9.0,
    ageRating: '13+',
    quality: '4K Ultra HD',
    director: 'Claire Henderson',
    cast: ['Julian Mercer', 'Sofia Chen', 'David Holloway'],
    genres: ['Viễn Tưởng', 'Phiêu Lưu', 'Bí Ẩn'],
    views: 1245000,
    isTrending: true,
    isPopular: true,
    featuredTag: 'Phim Đề Cử Oscar',
  },
  {
    id: 'shadow-syndicate-series',
    title: 'Đế Chế Ngầm: Trật Tự Mới',
    originalTitle: 'Shadow Syndicate: Blood & Gold',
    overview: 'Cuộc chiến quyền lực đẫm máu giữa các gia tộc tài phiệt và giới thế giới ngầm tại Seoul và Hong Kong. Khi người thừa kế duy nhất của tập đoàn Hansung trở về sau 10 năm lưu vong, một bàn cờ sinh tử bắt đầu.',
    poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    type: 'series',
    country: 'Hàn Quốc',
    releaseYear: 2025,
    duration: '16 tập',
    rating: 9.1,
    ageRating: '18+',
    quality: '4K Ultra HD',
    director: 'Park Chan-wook',
    cast: ['Lee Min-ho', 'Kim Da-mi', 'Song Joong-ki', 'Bae Doona'],
    genres: ['Tâm Lý', 'Hành Động', 'Hình Sự'],
    views: 2450000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Phim Bộ Ăn Khách Nhất',
    seasons: [
      {
        seasonNumber: 1,
        title: 'Mùa 1: Lời Thề Báo Thù',
        episodes: [
          {
            episodeNumber: 1,
            title: 'Tập 1: Kẻ Trở Về Từ Cõi Chết',
            overview: 'Kang Hyun-woo xuất hiện tại buổi đại tiệc của tập đoàn Hansung, khơi mào cho chuỗi biến cố đe dọa liên minh ngầm Seoul.',
            thumbnail: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&auto=format&fit=crop&q=80',
            duration: '58 phút',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          },
          {
            episodeNumber: 2,
            title: 'Tập 2: Nước Cờ Đầu Tiên',
            overview: 'Một vụ ám sát hụt tại cảng Busan phơi bày chân tướng của kẻ phản bội thân tín.',
            thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&auto=format&fit=crop&q=80',
            duration: '62 phút',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          },
        ],
      },
    ],
  },
  {
    id: 'hao-khi-thang-long',
    title: 'Hào Khí Thăng Long: Khúc Tráng Ca Rồng',
    originalTitle: 'The Pride of Thang Long',
    overview: 'Bộ phim dã sử hoành tráng tái hiện trận đánh lịch sử bảo vệ bờ cõi đại việt, với những pha phục kích thủy chiến rực lửa trên sông Bạch Đằng và hào khí Đông A bất diệt.',
    poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    type: 'movie',
    country: 'Việt Nam',
    releaseYear: 2026,
    duration: '2 giờ 25 phút',
    rating: 9.2,
    ageRating: '16+',
    quality: '4K Ultra HD',
    director: 'Ngô Thanh Vân',
    cast: ['Johnny Trí Nguyễn', 'Ngô Kiến Huy', 'Hứa Vĩ Văn', 'Hoàng Thùy Linh'],
    genres: ['Lịch Sử', 'Hành Động', 'Chiến Tranh'],
    views: 1980000,
    isTrending: true,
    isPopular: true,
    featuredTag: 'Siêu Phẩm Điện Ảnh Việt',
  },
  {
    id: 'astral-blade-chronicles',
    title: 'Tinh Thần Kiếm Giới: Khúc Ca Tận Diệt',
    originalTitle: 'Astral Blade: Genesis Awakening',
    overview: 'Trong thế giới ma thuật công nghệ, thiếu niên nắm giữ thanh kiếm cổ đại chứa linh hồn của Nữ Hoàng Sao Băng phải chống lại binh đoàn thần hủy diệt để bảo vệ lục địa Eden.',
    poster: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    type: 'series',
    country: 'Nhật Bản',
    releaseYear: 2026,
    duration: '24 tập',
    rating: 9.4,
    ageRating: '16+',
    quality: '4K Ultra HD',
    director: 'Makoto Shinkai & Ufotable',
    cast: ['Natsuki Hanae', 'Akari Kito', 'Hiroshi Kamiya'],
    genres: ['Anime', 'Hành Động', 'Kỳ Ảo', 'Phiêu Lưu'],
    views: 3100000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Top 1 Anime Thịnh Hành',
    seasons: [
      {
        seasonNumber: 1,
        title: 'Mùa 1',
        episodes: [
          {
            episodeNumber: 1,
            title: 'Tập 1: Sao Băng Rơi Tại Thung Lũng Tro',
            overview: 'Ren tìm thấy thanh kiếm phong ấn cổ xưa và giải thoát nàng tinh linh ngàn năm.',
            thumbnail: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=400&auto=format&fit=crop&q=80',
            duration: '24 phút',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
          },
        ],
      },
    ],
  },
  {
    id: 'whispers-in-the-dark',
    title: 'Tiếng Gọi Nửa Đêm: Ác Mộng Cổ Trấn',
    originalTitle: 'Whispers in the Dark: Forbidden Village',
    overview: 'Một nhóm sinh viên nghiên cứu văn hóa dân gian vô tình ghé qua ngôi làng cổ nằm sâu trong thung lũng sương mù, nơi người dân tuyệt đối không bao giờ thắp đèn sau 12 giờ đêm.',
    poster: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    type: 'movie',
    country: 'Việt Nam',
    releaseYear: 2025,
    duration: '1 giờ 48 phút',
    rating: 8.5,
    ageRating: '18+',
    quality: '4K Ultra HD',
    director: 'Victor Vũ',
    cast: ['Hoàng Dũng', 'Phương Anh Đào', 'Quang Tuấn'],
    genres: ['Kinh Dị', 'Bí Ẩn', 'Tâm Lý'],
    views: 740000,
    isTrending: true,
  },
  {
    id: 'forest-guardian-spirit',
    title: 'Hộ Vệ Rừng Thiêng',
    originalTitle: 'The Spirit of the Sacred Forest',
    overview: 'Một tác phẩm hoạt hình cảm động về cô bé mồ côi kết bạn với chú thỏ khổng lồ mang phép màu, cùng nhau bảo vệ khu rừng nguyên sinh khỏi sự tàn phá của loài người.',
    poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    type: 'movie',
    country: 'Nhật Bản',
    releaseYear: 2025,
    duration: '1 giờ 45 phút',
    rating: 9.1,
    ageRating: 'P',
    quality: '4K Ultra HD',
    director: 'Hayao Miyazaki',
    cast: ['Yuki Kaji', 'Aoi Yuki'],
    genres: ['Anime', 'Hoạt Hình', 'Gia Đình', 'Phiêu Lưu'],
    views: 1420000,
    isPopular: true,
  },
  {
    id: 'celestial-destiny-sword',
    title: 'Cửu Châu Tiên Mộng: Mối Duyên Ngàn Năm',
    originalTitle: 'Legend of the Celestial Realm',
    overview: 'Đại chiến tiên ma bùng nổ, Chiến Thần cửu trùng thiên vì bảo vệ thánh nữ mà chấp nhận lịch kiếp 3 đời 3 kiếp chịu đựng nỗi đau trần thế.',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    type: 'series',
    country: 'Trung Quốc',
    releaseYear: 2025,
    duration: '40 tập',
    rating: 8.9,
    ageRating: '13+',
    quality: '4K Ultra HD',
    director: 'Chân Tử Đan',
    cast: ['Tiêu Chiến', 'Dương Tử', 'Vương Hạc Đệ'],
    genres: ['Cổ Trang', 'Tiên Hiệp', 'Tình Cảm', 'Võ Thuật'],
    views: 2890000,
    isTrending: true,
  },
  {
    id: 'sunset-in-florence',
    title: 'Hoàng Hôn Nước Ý: Bản Tình Ca Cuối',
    originalTitle: 'Sunset in Florence',
    overview: 'Một nữ họa sĩ phục chế tranh người Việt gặp gỡ chàng nghệ sĩ dương cầm khiếm thị giữa thành phố Florence cổ kính. Tình yêu nảy nở như một phép màu nhưng bí mật quá khứ dần hé lộ.',
    poster: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackSeeTheWorld.mp4',
    type: 'movie',
    country: 'Việt Nam',
    releaseYear: 2025,
    duration: '1 giờ 58 phút',
    rating: 8.8,
    ageRating: '13+',
    quality: '4K Ultra HD',
    director: 'Trần Anh Hùng',
    cast: ['Ninh Dương Lan Ngọc', 'Matteo Rossi', 'Kaity Nguyễn'],
    genres: ['Tình Cảm', 'Lãng Mạn', 'Tâm Lý'],
    views: 950000,
    isPopular: true,
  },
  {
    id: 'sai-gon-dem-khong-ngu',
    title: 'Sài Gòn Đêm Không Ngủ: Lạc Lối',
    originalTitle: 'Saigon Sleepless Nights',
    overview: 'Một tài xế công nghệ vô tình chở phải hành khách mang theo vali kim cương của giới buôn lậu. Cả hai bị cuốn vào cuộc truy sát điên cuồng khắp các con hẻm Sài Gòn xuyên đêm.',
    poster: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&auto=format&fit=crop&q=85',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    type: 'movie',
    country: 'Việt Nam',
    releaseYear: 2025,
    duration: '1 giờ 52 phút',
    rating: 8.6,
    ageRating: '16+',
    quality: '1080p Full HD',
    director: 'Lê Thanh Sơn',
    cast: ['Kiều Minh Tuấn', 'Thu Trang', 'Tiến Luật'],
    genres: ['Hành Động', 'Hài Hước', 'Tâm Lý'],
    views: 1350000,
    isPopular: true,
  },
  {
    id: 'big-buck-bunny-short',
    title: 'Chú Thỏ Khổng Lồ: Ngày Nắng Vui',
    originalTitle: 'Big Buck Bunny',
    overview: 'Chú thỏ hiền lành Big Buck Bunny đang tận hưởng một ngày yên bình thì bị ba loài gặm nhấm tinh nghịch quấy phá. Phim ngắn hoạt hình hài hước của Blender Open Movie.',
    poster: 'https://i.ytimg.com/vi/YE7VzlLtp-4/hqdefault.jpg',
    backdrop: 'https://i.ytimg.com/vi/YE7VzlLtp-4/maxresdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=YE7VzlLtp-4',
    trailerUrl: 'https://www.youtube.com/watch?v=YE7VzlLtp-4',
    type: 'movie',
    country: 'Âu Mỹ',
    releaseYear: 2008,
    duration: '10 phút',
    rating: 8.6,
    ageRating: 'P',
    quality: 'HD',
    director: 'Blender Foundation',
    cast: ['Big Buck Bunny', 'Frank', 'Rinky', 'Gamera'],
    genres: ['Hoạt Hình', 'Hài Hước', 'Gia Đình', 'Phim Ngắn'],
    views: 420000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Phim ngắn YouTube • Blender Open Movie',
  },
  {
    id: 'sintel-short',
    title: 'Sintel: Hành Trình Tìm Rồng',
    originalTitle: 'Sintel',
    overview: 'Cô gái trẻ Sintel lên đường tìm lại chú rồng nhỏ Scales. Chuyến đi đưa cô qua những vùng đất nguy hiểm và buộc cô đối mặt với quá khứ.',
    poster: 'https://i.ytimg.com/vi/eRsGyueVLvQ/hqdefault.jpg',
    backdrop: 'https://i.ytimg.com/vi/eRsGyueVLvQ/maxresdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
    trailerUrl: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
    type: 'movie',
    country: 'Âu Mỹ',
    releaseYear: 2010,
    duration: '15 phút',
    rating: 8.5,
    ageRating: '13+',
    quality: 'HD',
    director: 'Blender Foundation',
    cast: ['Sintel', 'Scales'],
    genres: ['Hoạt Hình', 'Phiêu Lưu', 'Kỳ Ảo', 'Phim Ngắn'],
    views: 380000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Phim ngắn YouTube • Blender Open Movie',
  },
  {
    id: 'tears-of-steel-short',
    title: 'Nước Mắt Thép',
    originalTitle: 'Tears of Steel',
    overview: 'Tại Amsterdam trong tương lai, một nhóm chiến binh phải đối mặt với những cỗ máy khổng lồ và tìm cách ngăn thảm họa đang đe dọa nhân loại.',
    poster: 'https://i.ytimg.com/vi/R6MlUcmOul8/hqdefault.jpg',
    backdrop: 'https://i.ytimg.com/vi/R6MlUcmOul8/maxresdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=R6MlUcmOul8',
    trailerUrl: 'https://www.youtube.com/watch?v=R6MlUcmOul8',
    type: 'movie',
    country: 'Âu Mỹ',
    releaseYear: 2012,
    duration: '12 phút',
    rating: 8.2,
    ageRating: '13+',
    quality: 'HD',
    director: 'Blender Foundation',
    cast: ['Derek de Lint', 'Sergio Hasselbaink', 'Rogier Schippers'],
    genres: ['Viễn Tưởng', 'Hành Động', 'Phim Ngắn'],
    views: 310000,
    isTrending: true,
    isFeatured: true,
    isPopular: true,
    featuredTag: 'Phim ngắn YouTube • Blender Open Movie',
  }
];

// Seamless redirect to http://localhost:3000 when opened directly via file:// while server is running,
// or friendly offline notice when server is not yet started.
if (window.location.protocol === 'file:') {
  (async () => {
    try {
      const probe = await fetch('http://localhost:3000/api/movies', { signal: AbortSignal.timeout(1200) });
      if (probe.ok) {
        const page = window.location.pathname.split(/[/\\]/).pop() || 'index.html';
        const target = new URL(`http://localhost:3000/${page}`);
        target.search = window.location.search;
        target.hash = window.location.hash;
        window.location.replace(target.href);
        return;
      }
    } catch {}

    const showOfflineBanner = () => {
      if (document.getElementById('cinestreamOfflineNotice')) return;
      const banner = document.createElement('div');
      banner.id = 'cinestreamOfflineNotice';
      banner.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:9999;max-width:420px;background:rgba(20,21,27,0.96);border:1px solid rgba(255,23,56,0.5);color:#f5f5f7;padding:12px 16px;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,0.8);font-size:13px;line-height:1.5;backdrop-filter:blur(12px);';
      banner.innerHTML = '<div style="display:flex;align-items:flex-start;gap:10px;"><span style="font-size:18px;">⚠️</span><div style="flex:1;"><strong style="color:#ff304f;">Đang mở file trực tiếp (Chế độ Offline)</strong><br>Để xem đầy đủ 211 phim SQLite, đăng nhập và bình luận, hãy chạy file <b>Chay-WebPhim.bat</b> trong thư mục dự án.</div><button type="button" onclick="this.closest(\'#cinestreamOfflineNotice\').remove()" style="background:transparent;color:#a5a7b0;cursor:pointer;font-size:16px;padding:0 4px;">✕</button></div>';
      document.body.appendChild(banner);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showOfflineBanner);
    } else {
      showOfflineBanner();
    }
  })();
}

window.CineAPI = {
  // Fetch all movies from SQL API or fallback
  async getMovies() {
    try {
      const res = await fetch('/api/movies');
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('SQL API offline, fallback to local data');
    }
    const local = localStorage.getItem('cinestream_movies');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return FALLBACK_MOVIES;
  },

  // Fetch movie by ID
  async getMovieById(id) {
    try {
      const res = await fetch(`/api/movies/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    const movies = await this.getMovies();
    return movies.find(m => m.id === id) || null;
  },

  // Save movie (Admin)
  async saveMovie(movieData) {
    try {
      const res = await fetch('/api/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movieData),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    const movies = await this.getMovies();
    const idx = movies.findIndex(m => m.id === movieData.id);
    let updated;
    if (idx >= 0) {
      movies[idx] = movieData;
      updated = movies;
    } else {
      updated = [movieData, ...movies];
    }
    localStorage.setItem('cinestream_movies', JSON.stringify(updated));
    return movieData;
  },

  // Delete movie (Admin)
  async deleteMovie(id) {
    try {
      const res = await fetch(`/api/movies/${id}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch (e) {}
    const movies = await this.getMovies();
    const updated = movies.filter(m => m.id !== id);
    localStorage.setItem('cinestream_movies', JSON.stringify(updated));
    return true;
  },

  // Reset database to initial seed
  async resetDatabase() {
    try {
      const res = await fetch('/api/movies/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        return data.movies;
      }
    } catch (e) {}
    localStorage.setItem('cinestream_movies', JSON.stringify(FALLBACK_MOVIES));
    return FALLBACK_MOVIES;
  },

  // Watchlist methods
  async getWatchlist() {
    try {
      const res = await fetch('/api/watchlist');
      if (res.ok) return await res.json();
    } catch (e) {}
    const local = localStorage.getItem('cinestream_watchlist');
    return local ? JSON.parse(local) : ['cyber-reckoning', 'hao-khi-thang-long'];
  },

  async toggleWatchlist(movieId) {
    try {
      const res = await fetch('/api/watchlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.isAdded;
      }
    } catch (e) {}
    const list = await this.getWatchlist();
    const idx = list.indexOf(movieId);
    let isAdded = false;
    let updated;
    if (idx >= 0) {
      updated = list.filter(id => id !== movieId);
      isAdded = false;
    } else {
      updated = [movieId, ...list];
      isAdded = true;
    }
    localStorage.setItem('cinestream_watchlist', JSON.stringify(updated));
    return isAdded;
  },

  // Continue Watching Progress
  async getProgressMap() {
    try {
      const res = await fetch('/api/progress');
      if (res.ok) return await res.json();
    } catch (e) {}
    const local = localStorage.getItem('cinestream_progress');
    return local ? JSON.parse(local) : {
      'cyber-reckoning': {
        movieId: 'cyber-reckoning',
        currentTime: 3120,
        duration: 8280,
        progressPercent: 38,
      },
      'shadow-syndicate-series': {
        movieId: 'shadow-syndicate-series',
        currentTime: 1450,
        duration: 3480,
        progressPercent: 42,
      }
    };
  },

  async saveProgress(progressData) {
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progressData),
      });
    } catch (e) {}
    const map = await this.getProgressMap();
    map[progressData.movieId] = progressData;
    localStorage.setItem('cinestream_progress', JSON.stringify(map));
  },

  // Watch History
  async getHistory() {
    try {
      const res = await fetch('/api/history');
      if (res.ok) return await res.json();
    } catch (e) {}
    const local = localStorage.getItem('cinestream_history');
    return local ? JSON.parse(local) : [
      { movie_id: 'cyber-reckoning', watched_at: new Date().toISOString() },
      { movie_id: 'shadow-syndicate-series', watched_at: new Date().toISOString() }
    ];
  },

  async clearHistory() {
    try {
      await fetch('/api/history/clear', { method: 'POST' });
    } catch (e) {}
    localStorage.setItem('cinestream_history', JSON.stringify([]));
  },

  // Video Sources
  async getVideoSources(movieId, episodeNumber = 1) {
    try {
      const res = await fetch(`/api/movies/${movieId}/sources?ep=${episodeNumber}`);
      if (res.ok) return await res.json();
    } catch (e) {}
    const movie = await this.getMovieById(movieId);
    return movie?.sources || [];
  },

  async saveVideoSource(movieId, sourceData) {
    try {
      const res = await fetch(`/api/movies/${movieId}/sources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sourceData),
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: false };
  },

  async deleteVideoSource(sourceId) {
    try {
      const res = await fetch(`/api/sources/${sourceId}`, { method: 'DELETE' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: false };
  },

  // Stream Health Check
  async testStream(sourceUrl) {
    try {
      const res = await fetch('/api/sources/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceUrl }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      return { valid: false, error: e.message };
    }
    return { valid: false, error: 'Không thể kết nối máy chủ kiểm tra' };
  },

  // Movie Importer
  async previewImport({ url, slug }) {
    const res = await fetch('/api/import/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, slug }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Lỗi nạp dữ liệu phim từ nguồn');
    }
    return data;
  },

  async saveImportedMovie({ movie, episodes, sources }) {
    const res = await fetch('/api/import/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movie, episodes, sources }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Lỗi lưu phim vào cơ sở dữ liệu');
    }
    return data;
  }
};

