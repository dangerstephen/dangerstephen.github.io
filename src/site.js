// Where the site lives. Works at a domain root or in a subfolder.
export const BASE = new URL('..', document.currentScript.src).href;
export const URLS = { me: BASE, os: BASE + 'dangeros/' };
export const PHOTO = BASE + 'assets/stephen.jpg';

// 'me' is Stephen, 'os' is dangerOS Studios.
export const whoFromUrl = () => (window.location.pathname.includes('/dangeros') ? 'os' : 'me');

export const slug = (text) => text.toLowerCase().replace(/ /g, '-');

// Tab title, icon and browser color follow whichever site is showing.
export function dress(who) {
  document.title = who === 'os' ? 'dangerOS Studios' : 'Stephen Dangerfield';
  document.documentElement.className = who === 'os' ? 'os' : '';
  document.querySelector('meta[name="theme-color"]').content = who === 'os' ? '#2f2146' : '#dcebff';
  document.querySelector('link[rel="icon"]').href = BASE + 'assets/icon-' + (who === 'os' ? 'dangeros' : 'stephen') + '.svg';
}
