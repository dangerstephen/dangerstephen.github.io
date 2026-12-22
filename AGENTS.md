# stephendangerfield.com

Stephen Dangerfield's personal site and the dangerOS Studios site. They are one page app that looks like a small computer with two accounts. A switch in the top bar flips between them with a blink.

**This repo is public, and every file in it is served on the web.** Never add prices under discussion, client names, legal or tax details, private plans, or keys. Those live in the private `studio-hq` folder.

## The idea

- Stephen is a friendly blue **robot**. dangerOS is a red **monster**. They share one body shape.
- "Danger" comes from his last name. "OS" is because the studio builds operating systems for work. The customer is the one who becomes dangerous.
- Cute and edgy, and still something an executive would hire. When those pull apart, choose clear.
- "Watching you" is a joke with a real point: good AI pays attention, shows what it knows, and forgets when asked.

## Where things are

| Path | What it is |
|---|---|
| `src/content/` | **All the words.** Start here for most changes. Has its own AGENTS.md |
| `src/windows/` | One file per window. `index.js` holds sizes, positions and web addresses |
| `src/characters/` | Robot, monster and the two small logos |
| `src/ui/` | Menu bar with the switch, dock, icons |
| `src/desk.jsx` | The computer itself: windows, chat, dragging, switching. Changes here affect everything |
| `src/site.js` | Web addresses, tab title and icon |
| `src/styles.css` | All styles |
| `assets/` | Built `app.js` and `styles.css`, plus fonts, photo, icons, share images |
| `resume/index.html` | The resume, as one self-contained page. The source for `resume.pdf`. Public, so never put a phone number in it |
| `resume.pdf` | Made from the page by `npm run resume`. `stephen_dangerfield_2021.pdf` is a copy, so old links still work |
| `index.html`, `dangeros/index.html` | Page titles, share cards, and plain text for search engines and visitors without JavaScript |

In code, `me` always means Stephen and `os` always means dangerOS.

## Working on it

1. Change files in `src/`. Never edit `assets/app.js` or `assets/styles.css` by hand.
2. `npm run build`, then `npm test`. Both must pass.
3. Look at it with `npm start`, on a wide window and a phone-sized one, on both sites.
4. Commit `src/` and `assets/` together.

Pushing to `master` changes the live site. Work on a branch and let Stephen look first.

Plain Preact with JSX, `h` imported by hand, and no other runtime library. Keep it that way unless there is a strong reason.

## Rules that must hold

- **No tracking, cookies, storage or outside requests.** Two exceptions. The "Do not open" folder looks up the visitor's IP and city at GeoJS, only after they press the button that says so. Never make it automatic. And the resume saves drafts in the browser, only in `#edit` mode, which visitors never open. The "what it knows" window promises this. `npm test` fails on any outside request. If this ever has to change, change the promise first.
- **The chat never pretends to be AI.** It is written answers that rotate. Asked directly, it says so. Keep that, even as it gets smarter.
- **Pretend work is labeled.** "Demo with sample data" stays until the demo is real.
- **Nothing pretends to be sent.** Messages open the visitor's email app. If a real form is added, say what happens to the message.
- **The switch is visible on every screen size**, including phones.
- **Motion respects** the reduced motion setting. Everything works by keyboard.
- **`CNAME` stays.** Without it the domain stops working.
- **The text in both `index.html` files matches the app.** Update them when the headline, services or bio change.

## Recipes

**Change words:** `src/content/`, then check the two `index.html` files.

**Add a service:** add an entry to `services` in `src/content/dangeros.js`. The list, the buttons and its web address appear by themselves. Then update the list in `dangeros/index.html`. On a 1440 by 900 screen, check that the start window still fits.

**Add a window:**
1. Create `src/windows/Name.jsx`. Copy `Secret.jsx`, the simplest one.
2. Add its key to `WIDTHS` and to `PLACES` for each site it belongs to, in `src/windows/index.js`.
3. Add it to `WINDOWS` in `src/desk.jsx`.
4. Add a way in: the dock (`src/ui/Dock.jsx`) or the menu (`src/ui/MenuBar.jsx`). The phone dock is full at six icons.

**Change the resume:** open `/resume/#edit`, click any words, then press Keep changes and put the downloaded file at `resume/index.html`. Or edit the text in `<main class="page">` by hand. Then run `npm run resume` and check that it is still one page. If the facts changed, update `src/content/stephen.js` too.

**Teach the chat something:** add a topic in `src/content/chat.js`, with two or three answers so it does not repeat itself. The topic with the most matching words wins. For a new kind of boring task, add it to `src/content/tasks.js`: the chat and the live demo both use it.

**Change the cartoon:** `assets/avatar.webp` (500 by 481, clear background) and `assets/avatar-blink.webp` (the same size, only the closed eyes).

**Change the logo:** `src/characters/Marks.jsx`, then `assets/icon-*.svg`, `icon-*.png` and `share-*.png`.

**Give dangerOS its own domain** (planned): GitHub Pages allows one custom domain per repo, so dangerOS needs its own repo or host.
1. Put a copy of this site there, with `dangeros/index.html` as its front page and its asset paths fixed.
2. In `src/site.js`, make `URLS.os` the new address, and make `whoFromUrl` check the domain name as well as the path.
3. Moving between two domains loads a new page, so `flip` in `src/desk.jsx` must go there instead of using `pushState`. The visitor's name will not carry over. Do not pass it in the address without asking Stephen.
4. Make `/dangeros/` here forward to the new domain, so old links keep working.
5. Update the page addresses in both `index.html` files and in `sitemap.xml`.

## Known rough edges

- `src/styles.css` grew in layers: later sections override earlier ones. When you touch a component, fold its styles into one place.
- Fonts are the system font on Apple devices and Figtree elsewhere. The wordmark is always Outfit.
- Many styles sit inline in the windows. Fine for one-offs. Move a style to the stylesheet when a second window needs it.
