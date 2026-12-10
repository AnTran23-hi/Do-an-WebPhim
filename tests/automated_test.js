/**
 * BỘ KIỂM THỬ TỰ ĐỘNG CINESTREAM 3D CINEMA PLATFORM (AUTOMATED TEST SUITE)
 * Kiểm thử toàn diện API, Database SQLite, Nguồn Video HLS/MP4/Embed, Importer, Edge Cases
 */

import http from 'node:http';

const BASE_URL = process.env.CINESTREAM_TEST_URL || 'http://localhost:3000';
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName} - ${details}`);
    failedTests++;
  }
}

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  return { status: response.status, data, headers: response.headers };
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 BẮT ĐẦU CHẠY KIỂM THỬ TỰ ĐỘNG CINESTREAM (TÁC TỬ 4)');
  console.log('====================================================\n');

  // TEST 1: Danh sách phim
  console.log('▶ [TEST GROUP 1] Kiểm tra API Danh sách phim (/api/movies)');
  const resMovies = await request('/api/movies');
  assert(resMovies.status === 200, 'Mã trạng thái HTTP 200', `Status: ${resMovies.status}`);
  assert(Array.isArray(resMovies.data), 'Dữ liệu trả về là mảng danh sách phim');
  assert(resMovies.data.length >= 150, `Số lượng phim đạt chuẩn trên 150 bộ (hiện có: ${resMovies.data.length} bộ phim)`);
  
  const hlsMovie = resMovies.data.find(m => m.id === 'trai-tim-cua-ke-ky-sinh');
  assert(Boolean(hlsMovie), 'Tìm thấy phim luồng thực tế "trai-tim-cua-ke-ky-sinh"');
  assert(hlsMovie?.type === 'series', 'Phim thực tế là phim bộ có tập');
  assert(hlsMovie?.seasons?.length > 0, 'Phim có mùa và danh sách tập phim');

  // TEST 2: Chi tiết phim & Tập phim
  console.log('\n▶ [TEST GROUP 2] Kiểm tra API Chi tiết phim (/api/movies/:id)');
  const resDetail = await request('/api/movies/trai-tim-cua-ke-ky-sinh');
  assert(resDetail.status === 200, 'Truy vấn chi tiết phim thành công');
  assert(resDetail.data.title === 'Trái Tim Của Kẻ Ký Sinh', 'Tên phim tiếng Việt chính xác');
  assert(Boolean(resDetail.data.originalTitle), 'Có tên gốc tiếng Anh');
  assert(resDetail.data.seasons[0]?.episodes?.length >= 2, 'Có ít nhất 2 tập phim được cấu hình');
  assert(Boolean(resDetail.data.seasons[0]?.episodes[0]?.videoUrl), 'Tập 1 có videoUrl hợp lệ');

  // TEST 3: Nguồn phát Video Đa Server
  console.log('\n▶ [TEST GROUP 3] Kiểm tra Nguồn phát Video (/api/movies/:id/sources)');
  const resSources = await request('/api/movies/trai-tim-cua-ke-ky-sinh/sources?ep=1');
  assert(resSources.status === 200, 'Lấy danh sách nguồn phát tập 1 thành công');
  assert(Array.isArray(resSources.data), 'Nguồn phát trả về dạng mảng');
  assert(resSources.data.length >= 2, `Có đa nguồn phát cho tập 1 (hiện có ${resSources.data.length} servers)`);
  
  const hasHls = resSources.data.some(s => s.sourceType === 'hls' && s.sourceUrl.includes('.m3u8'));
  const hasEmbed = resSources.data.some(s => s.sourceType === 'embed');
  assert(hasHls, 'Có nguồn HLS Stream (.m3u8) tốc độ cao');
  assert(hasEmbed, 'Có nguồn Embed Player dự phòng');

  // TEST 4: Kiểm tra sức khỏe nguồn phát (Stream Health Check)
  console.log('\n▶ [TEST GROUP 4] Kiểm tra Stream Health Check (/api/sources/test)');
  const validHlsUrl = 'https://v7.kkphimplayer7.com/20260914/zUi7U0r7/index.m3u8';
  const resHealth = await request('/api/sources/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceUrl: validHlsUrl }),
  });
  assert(resHealth.status === 200, 'API health check phản hồi HTTP 200');
  assert(resHealth.data.valid === true, 'Xác nhận luồng video HLS hoạt động thực tế');
  assert(resHealth.data.detectedType === 'hls', 'Hệ thống tự động phát hiện đúng chuẩn HLS');

  // TEST 5: Edge cases - Nguồn lỗi & URL chết
  console.log('\n▶ [TEST GROUP 5] Kiểm tra Edge Cases: Nguồn lỗi & URL không hợp lệ');
  const resDead = await request('/api/sources/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceUrl: 'https://invalid-non-existent-domain-12345.xyz/stream.m3u8' }),
  });
  assert(resDead.data.valid === false, 'Phát hiện chính xác URL chết/không tồn tại');
  assert(Boolean(resDead.data.error), 'Trả về thông điệp lỗi rõ ràng, không giả mạo thành công');

  const resMissing = await request('/api/sources/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert(resMissing.status === 400, 'Từ chối payload rỗng với mã 400');

  // TEST 6: Movie Importer Preview & Chuẩn hóa dữ liệu
  console.log('\n▶ [TEST GROUP 6] Kiểm tra Movie Importer Preview (/api/import/preview)');
  const resImport = await request('/api/import/preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: 'trai-tim-cua-ke-ky-sinh' }),
  });
  assert(resImport.status === 200, 'Nạp bản xem trước Importer thành công');
  assert(Boolean(resImport.data.movie?.title), 'Trích xuất tên phim đầy đủ');
  assert(Boolean(resImport.data.movie?.poster), 'Trích xuất ảnh poster');
  assert(resImport.data.episodes?.length > 0, `Trích xuất ${resImport.data.episodes?.length} tập phim tự động`);
  assert(resImport.data.sources?.length > 0, `Trích xuất ${resImport.data.sources?.length} nguồn stream tự động`);
  assert(resImport.data.isExisting === true, 'Phát hiện chính xác phim đã tồn tại trong SQL để cảnh báo trùng');

  // TEST 7: Watch Progress (Tiếp tục xem)
  console.log('\n▶ [TEST GROUP 7] Kiểm tra Tiến trình xem (/api/progress)');
  const testProgress = {
    movieId: 'trai-tim-cua-ke-ky-sinh',
    seasonNumber: 1,
    episodeNumber: 1,
    currentTime: 450,
    duration: 2700,
    progressPercent: 17,
  };
  const resSaveProg = await request('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testProgress),
  });
  assert(resSaveProg.data?.success === true, 'Lưu tiến trình xem vào SQL thành công');

  const resGetProg = await request('/api/progress');
  assert(resGetProg.data['trai-tim-cua-ke-ky-sinh']?.currentTime === 450, 'Đọc lại đúng vị trí xem đã lưu');

  // TEST 8: Watchlist Toggle
  console.log('\n▶ [TEST GROUP 8] Kiểm tra Danh sách yêu thích (/api/watchlist)');
  const resToggle = await request('/api/watchlist/toggle', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ movieId: 'sat-thu-ve-vuon-2026' }),
  });
  assert(typeof resToggle.data?.isAdded === 'boolean', 'Cập nhật trạng thái yêu thích thành công');

  // TEST 9: Kiểm tra quy mô Series lớn (Tiên Nghịch - 163 tập)
  console.log('\n▶ [TEST GROUP 9] Kiểm tra Series đồ sộ & Đa nguồn stream (Tiên Nghịch)');
  const resTienNghich = await request('/api/movies/tien-nghich');
  assert(resTienNghich.status === 200, 'Truy vấn phim Tiên Nghịch thành công');
  assert(resTienNghich.data.seasons[0]?.episodes?.length >= 100, `Tiên Nghịch có hơn 100 tập (hiện có: ${resTienNghich.data.seasons[0]?.episodes?.length} tập)`);
  
  const resTNSources = await request('/api/movies/tien-nghich/sources?ep=1');
  assert(resTNSources.data.length >= 2, `Tập 1 có đa máy chủ stream (${resTNSources.data.length} sources)`);
  assert(resTNSources.data.some(s => s.sourceType === 'hls'), 'Tập 1 có luồng phát HLS 1080p');

  // TEST 10: Kiểm tra Giao diện 3D Cinema & DOM Structure
  console.log('\n▶ [TEST GROUP 10] Kiểm tra Giao diện 3D Cinema & HTML Structure');
  const resHomeHtml = await (await fetch(`${BASE_URL}/`)).text();
  assert(resHomeHtml.includes('cinemaEmbersCanvas'), 'Trang chủ có Canvas hạt bụi rạp chiếu 3D (cinemaEmbersCanvas)');
  assert(resHomeHtml.includes('categoryFilterBar'), 'Trang chủ có Thanh lọc thể loại chuẩn phimmotchill (categoryFilterBar)');
  assert(resHomeHtml.includes('rowTop10'), 'Trang chủ có Bảng xếp hạng Top 10 số 3D (rowTop10)');
  assert(resHomeHtml.includes('navSearchDropdown'), 'Trang chủ có Dropdown tìm kiếm nhanh Autocomplete');

  const resWatchHtml = await (await fetch(`${BASE_URL}/watch.html?id=tien-nghich&ep=1`)).text();
  assert(resWatchHtml.includes('cinemaTheaterStage'), 'Trang xem phim có Sân khấu rạp chiếu Cinema 3D (cinemaTheaterStage)');
  assert(resWatchHtml.includes('theaterDimmerOverlay'), 'Trang xem phim có Lớp phủ tắt đèn rạp chiếu (theaterDimmerOverlay)');
  assert(resWatchHtml.includes('pageEpisodesSection'), 'Trang xem phim có Lưới tập phim đầy đủ phân đoạn (pageEpisodesSection)');
  assert(resWatchHtml.includes('shortcutsModal'), 'Trang xem phim có Hộp thoại phím tắt tiện ích (shortcutsModal)');

  // TEST 11: Kiểm tra Trang Chi Tiết Phim Chuẩn MotChill (movie.html) & Luồng Trải Nghiệm
  console.log('\n▶ [TEST GROUP 11] Kiểm tra Trang Chi Tiết Phim Độc Lập (movie.html) & Luồng MotChill');
  const resMovieDetail = await (await fetch(`${BASE_URL}/movie.html?id=tien-nghich`)).text();
  assert(resMovieDetail.includes('detailPosterImg'), 'Trang chi tiết phim có Poster nổi bật 3D');
  assert(resMovieDetail.includes('btnWatchNow'), 'Trang chi tiết có Nút "Xem Phim Ngay" / "Tiếp tục xem"');
  assert(resMovieDetail.includes('detailEpisodesSection'), 'Trang chi tiết có Khối chọn danh sách tập phim');
  assert(resMovieDetail.includes('detailEpGrid'), 'Trang chi tiết có Lưới chọn từng tập phim');
  assert(resMovieDetail.includes('detailServersList'), 'Trang chi tiết hiển thị Danh sách máy chủ khả dụng');
  assert(resMovieDetail.includes('detailRelatedSection'), 'Trang chi tiết có Khối phim cùng thể loại & đề cử');

  // TEST 12: Bảng Xếp Hạng MotChill Leaderboard API
  console.log('\n▶ [TEST GROUP 12] Kiểm tra API Bảng Xếp Hạng (/api/leaderboard)');
  const resLeaderboardDay = await request('/api/leaderboard?period=day');
  assert(resLeaderboardDay.status === 200, 'Lấy BXH ngày thành công (HTTP 200)');
  assert(Array.isArray(resLeaderboardDay.data), 'Dữ liệu BXH trả về dạng mảng');
  assert(resLeaderboardDay.data.length === 10, `Đủ top 10 phim trong BXH ngày (hiện có: ${resLeaderboardDay.data.length})`);
  assert(resLeaderboardDay.data[0].rank === 1, 'Phim top 1 có rank = 1');
  assert(Boolean(resLeaderboardDay.data[0].title), 'Phim BXH có tiêu đề');

  const resLeaderboardMonth = await request('/api/leaderboard?period=month');
  assert(resLeaderboardMonth.status === 200, 'Lấy BXH tháng thành công');
  assert(resLeaderboardMonth.data.length === 10, 'Đủ top 10 phim trong BXH tháng');

  // TEST 13: Hệ Thống Bình Luận Thực Tế (Comments & Reviews)
  console.log('\n▶ [TEST GROUP 13] Kiểm tra API Bình Luận SQLite (/api/movies/:id/comments)');
  const resGetComments = await request('/api/movies/tien-nghich/comments');
  assert(resGetComments.status === 200, 'Truy vấn bình luận phim Tiên Nghịch thành công');
  assert(Array.isArray(resGetComments.data), 'Danh sách bình luận là một mảng');
  assert(resGetComments.data.length >= 1, `Có sẵn bình luận mẫu cho phim Tiên Nghịch (${resGetComments.data.length} bình luận)`);

  // Thêm bình luận mới vào SQLite
  const newCommentPayload = {
    userName: 'Tester Tác Tử 4',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    rating: 10,
    content: 'Kiểm thử tự động bình luận thực tế không dùng mock state!',
    episodeNumber: 1
  };
  const resPostComment = await request('/api/movies/tien-nghich/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newCommentPayload)
  });
  assert(resPostComment.status === 201, 'Đăng bình luận mới thành công (HTTP 201)');
  assert(Boolean(resPostComment.data.comment?.id), 'Bình luận mới có ID SQLite');
  assert(resPostComment.data.comment?.content === newCommentPayload.content, 'Nội dung bình luận lưu trữ chính xác');

  // Thích bình luận
  if (resPostComment.data.comment?.id) {
    const resLike = await request(`/api/comments/${resPostComment.data.comment.id}/like`, { method: 'POST' });
    assert(resLike.status === 200, 'Thích bình luận thành công');
    assert(resLike.data.likes >= 1, `Lượt thích tăng lên (${resLike.data.likes} likes)`);
  }

  // TEST 14: Đánh Giá Sao Thực Tế (Star Ratings)
  console.log('\n▶ [TEST GROUP 14] Kiểm tra API Đánh Giá Sao (/api/movies/:id/rate)');
  const resRate = await request('/api/movies/tien-nghich/rate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ score: 10, userId: 'test_user_qa' })
  });
  assert(resRate.status === 200, 'Lưu đánh giá sao thành công');
  assert(typeof resRate.data.result?.rating === 'number', `Điểm đánh giá trung bình được tính lại: ${resRate.data.result?.rating}`);

  // TEST 15: Kiểm tra Bố Cục 2 Cột & Mega Dropdown MotChill
  console.log('\n▶ [TEST GROUP 15] Kiểm tra Bố Cục 2 Cột & Mega Dropdowns MotChill');
  assert(resHomeHtml.includes('motchill-home-layout'), 'Trang chủ có Lưới 2 cột MotChill (motchill-home-layout)');
  assert(resHomeHtml.includes('motchill-sidebar-col'), 'Trang chủ có Cột phải Sidebar (motchill-sidebar-col)');
  assert(resHomeHtml.includes('bxhWidget'), 'Trang chủ có Widget Bảng Xếp Hạng MotChill');
  assert(resHomeHtml.includes('bxhTabsBar'), 'Trang chủ có Thanh tabs Ngày/Tuần/Tháng');
  assert(resHomeHtml.includes('mega-dropdown-menu'), 'Header có Mega Dropdowns Thể loại & Quốc gia');

  assert(resMovieDetail.includes('interactiveStarPicker'), 'Trang chi tiết có Widget vote sao tương tác (interactiveStarPicker)');
  assert(resMovieDetail.includes('movieCommentsSection'), 'Trang chi tiết có Khu vực bình luận SQLite (movieCommentsSection)');

  assert(resWatchHtml.includes('watchCommentsSection'), 'Trang xem phim có Khu vực bình luận trong khi xem (watchCommentsSection)');

  // SUMMARY
  console.log('\n====================================================');
  console.log(`📊 KẾT QUẢ KIỂM THỬ: ${passedTests} PASS | ${failedTests} FAIL`);
  console.log('====================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
