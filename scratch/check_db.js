import { db } from '../database/db.js';

const total = db.prepare('SELECT count(*) as c FROM movies').get().c;
console.log('Total movies in DB:', total);

const unsplashMovies = db.prepare("SELECT id, title, poster FROM movies WHERE poster LIKE '%unsplash%' OR backdrop LIKE '%unsplash%'").all();
console.log('Unsplash movies count:', unsplashMovies.length);
unsplashMovies.forEach(m => console.log(` - [${m.id}] ${m.title}`));

const blenderMovies = db.prepare("SELECT id, title FROM movies WHERE id LIKE '%short%' OR id LIKE '%blender%' OR title LIKE '%Blender%' OR title LIKE '%Sintel%' OR title LIKE '%Tears of Steel%' OR title LIKE '%Big Buck Bunny%'").all();
console.log('Blender movies count:', blenderMovies.length);
blenderMovies.forEach(m => console.log(` - [${m.id}] ${m.title}`));
