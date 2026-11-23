import fs from 'fs';

const content = fs.readFileSync('database/schema.sql', 'utf8');
const lines = content.split(/\r?\n/);
const part1 = lines.slice(0, 113).join('\n');
const idx = lines.findIndex(l => l.includes('-- 8. BẢNG BÌNH LUẬN & ĐÁNH GIÁ'));
const part2 = lines.slice(idx - 1).join('\n');

const middle = `-- DANH SÁCH YÊU THÍCH MẪU
INSERT OR REPLACE INTO watchlist (id, user_id, movie_id) VALUES
('wl_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh');

-- TIẾN TRÌNH XEM TIẾP MẪU
INSERT OR REPLACE INTO watch_progress (id, user_id, movie_id, season_number, episode_number, current_time, duration, progress_percent) VALUES
('prog_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh', 1, 1, 620, 2700, 23);

-- LỊCH SỬ XEM MẪU
INSERT OR REPLACE INTO watch_history (id, user_id, movie_id) VALUES
('his_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh');
`;

const newSchema = part1 + '\n' + middle + '\n' + part2;
fs.writeFileSync('database/schema.sql', newSchema, 'utf8');
console.log('✅ Updated schema.sql successfully!');
