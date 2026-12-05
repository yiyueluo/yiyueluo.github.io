const guideButtons = [...document.querySelectorAll('.project-guide-toggle')];
function setGuide(button, expanded) {
 const panel = document.getElementById(button.getAttribute('aria-controls'));
 if (!panel) return;
 button.setAttribute('aria-expanded', String(expanded));
 panel.hidden = !expanded;
}
guideButtons.forEach(button => button.addEventListener('click', () => {
 setGuide(button, button.getAttribute('aria-expanded') !== 'true');
}));
// Existing guide bookmarks still open the corresponding guide.
function openBookmarkedGuide() {
 const button = guideButtons.find(button => '#' + button.getAttribute('aria-controls') === location.hash);
 if (button) setGuide(button, true);
}
window.addEventListener('hashchange', openBookmarkedGuide);
openBookmarkedGuide();
