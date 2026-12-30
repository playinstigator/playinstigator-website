// The game's name, in one place: change it here and every page that shows it follows (the home page, both forms, the page about data).
const GAME='Mecha Technica';
document.querySelectorAll('[data-game]').forEach(e=>e.textContent=GAME);
