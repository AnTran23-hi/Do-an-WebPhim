import { db } from '../database/db.js';

console.log('Purging mock and Blender movies...');
db.exec('PRAGMA foreign_keys = OFF;');

const deleteResult = db.prepare(`
  DELETE FROM movies 
  WHERE poster LIKE '%unsplash%' 
     OR backdrop LIKE '%unsplash%' 
     OR id LIKE '%short%' 
     OR id LIKE '%blender%'
     OR id IN ('cyber-reckoning', 'chronicles-of-the-abyss', 'shadow-syndicate-series', 'hao-khi-thang-long', 'sai-gon-dem-khong-ngu', 'whispers-in-the-dark', 'astral-blade-chronicles', 'forest-guardian-spirit', 'celestial-destiny-sword', 'sunset-in-florence', 'big-buck-bunny-short', 'sintel-short', 'tears-of-steel-short')
`).run();

console.log(`Deleted ${deleteResult.changes} mock movies.`);

// Also clean up orphan video_sources, episodes, watchlist
db.exec(`
  DELETE FROM video_sources WHERE movie_id NOT IN (SELECT id FROM movies);
  DELETE FROM episodes WHERE movie_id NOT IN (SELECT id FROM movies);
  DELETE FROM watchlist WHERE movie_id NOT IN (SELECT id FROM movies);
  DELETE FROM watch_history WHERE movie_id NOT IN (SELECT id FROM movies);
  DELETE FROM watch_progress WHERE movie_id NOT IN (SELECT id FROM movies);
`);

db.exec('PRAGMA foreign_keys = ON;');

const total = db.prepare('SELECT count(*) as c FROM movies').get().c;
console.log('Total remaining REAL movies in SQLite:', total);

const anyUnsplash = db.prepare("SELECT count(*) as c FROM movies WHERE poster LIKE '%unsplash%' OR backdrop LIKE '%unsplash%'").get().c;
console.log('Remaining Unsplash movies:', anyUnsplash);

const anyBlender = db.prepare("SELECT count(*) as c FROM movies WHERE title LIKE '%Blender%' OR id LIKE '%short%'").get().c;
console.log('Remaining Blender movies:', anyBlender);
