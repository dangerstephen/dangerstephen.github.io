# stephendangerfield.com

Stephen Dangerfield's personal site and the dangerOS Studios site. They are one page app that looks like a small computer with two accounts. A switch in the top bar flips between them with a blink.

**This repo is public, and every file in it is served on the web.** Never add prices under discussion, client names, legal or tax details, private plans, or keys. Those live in the private `studio-hq` folder.

## The idea

- Stephen is a person. On the site he is the cartoon of himself. **Never call Stephen a robot.** The blue **robot** is his sidekick ("hi! i'm his robot.").
- dangerOS is a red **monster**. The robot and the monster share one body shape.
- Each service has its own small monster that shows what the service is. It has as many fangs as the danger level.
- "Danger" comes from his last name. "OS" is because the studio builds operating systems for work. The customer is the one who becomes dangerous.
- Cute and edgy, and still something an executive would hire. When those pull apart, choose clear.
- "Watching you" is a joke with a real point: good AI pays attention, shows what it knows, and forgets when asked.

## Where things are

| Path | What it is |
|---|---|
| `src/content/` | **All the words.** Start here for most changes. Has its own AGENTS.md |
| `src/windows/` | One file per window. `index.js` holds sizes, positions and web addresses |
| `src/characters/` | Robot, monster, the small monsters (`Beasts.jsx`), cartoon Stephen, the two small logos, and how eyes move (`eyes.js`) |
| `src/ui/` | Menu bar with the switch, dock, all icons, the phone home screen (`Home.jsx`) |
| `src/desk.jsx` | The computer itself: windows, chat, dragging, switching. Changes here affect everything |
| `src/memory.js` | Remembers chats for 48 hours, in the visitor's own browser |
| `src/time.js` | How long typing takes, and times the way people say them |
| `src/site.js` | Web addresses, tab title and icon |
| `src/styles/` | All styles, one file per area. `base.css` holds colors, type, buttons and motion. In each file, phones come last, under `.ph` |
| `assets/` | Built `app.js` and `styles.css`, plus fonts, photo, icons, share images |
| `scripts/share/` | The pictures people see when they share a link, drawn from the real characters |
| `resume/index.html` | The resume, as one self-contained page. The source for `resume.pdf`. Public, so never put a phone number in it |
| `resume.pdf` | Made from the page by `npm run resume`. `stephen_dangerfield_2021.pdf` is a copy, so old links still work |
| `index.html`, `dangeros/index.html` | Page titles, share cards, and plain text for search engines and visitors without JavaScript |

In code, `me` always means Stephen and `os` always means dangerOS.

## Working on it

1. Change files in `src/`. Never edit `assets/app.js` or `assets/styles.css` by hand.
2. `npm run build`, then `npm test`. Both must pass.
3. Look at it with `npm start`, on a wide window and a phone-sized one, on both sites. A phone's browser bars take a lot of room: **use 402 by 705 for an iPhone**, not the full screen size, and check 375 by 553 for small ones.
4. Commit `src/` and `assets/` together.

Pushing to `master` changes the live site. Work on a branch and let Stephen look first.

Plain Preact with JSX, `h` imported by hand, and no other runtime library. Keep it that way unless there is a strong reason.

## How it should feel

The bar: an Apple designer opens it, and sends it to their team. Small things decide that.

- **Phones are not small computers.** `me` opens on a home screen with a message waiting. Windows with a lot in them are sheets: they slide up, and close with a pull, the X, or the back gesture. `demo` is a card, with the monster reacting below. `isSheet` in `src/windows/index.js` says which is which.
- **Everything you can tap looks like it,** answers right away (`:active` styles), and is at least 44 pixels to the finger.
- **Nothing covers the creature or its words** without a reason. On phones its size comes from the room that is left (`measure` in `src/desk.jsx`). On computers, windows open clear of the right side.
- **Eyes can be grabbed.** Press on the robot or the monster and pull: the eye sticks to the finger, the body leans, and it wobbles back. People love this. Each eye is a small spring in `src/characters/eyes.js`. Never put a CSS transition on `.look`: it starts over with every movement, and the eye stops following.
- **"What it knows" on dangerOS is the pitch in one window.** The monster guesses and you say yep or nope, then the file shows what you told it, what it noticed, and what your device told it. See `src/content/file.js`.
- **A demo always starts at the first step while someone is watching.** Never let anyone arrive at a finished one.
- **The chat types like a person.** A moment to read, then dots for one to three seconds, random for each message (`typingTime` in `src/time.js`). Never an instant answer.
- **The chat never writes first.** After its hello it only answers. No nudges when someone goes quiet. The robot and the monster may speak up in their own bubble.
- **Motion** uses the springs in `base.css`: `--smooth`, `--snappy`, `--bouncy`, and `--slide` for sheets. Things leave as well as arrive: see `shut` in `src/desk.jsx`.
- **Shadows and blurs never sit on something that is always moving.** They get redrawn every frame and warm up phones.
- Plain quotes in the content files are fine. `src/ui/quotes.js` makes them curly.

## Rules that must hold

- **No tracking, cookies or outside requests, and nothing is stored but the chats.** Each chat stays in the visitor's own browser until 48 hours after their last message (`src/memory.js`). Nothing is kept before they write, nothing is ever sent, and "Start over" (one chat) and "Forget me" (everything) wipe it right away. The site promises this at the top of the chat, in "What it knows", in the "Do not open" folder, and in the chat's own answers (`src/content/`). If it ever has to change, change those promises first.
- **Two more exceptions, both on purpose.** The "Do not open" folder looks up the visitor's IP and city at GeoJS, only after they press the button that says so. Never make it automatic. And the resume saves drafts in the browser, only in `#edit` mode, which visitors never open. `npm test` fails on any other outside request.
- **The chat never pretends to be AI.** It is written answers that rotate. Asked directly, it says so. Keep that, even as it gets smarter.
- **Pretend work is labeled.** "Demo with sample data" stays until the demo is real.
- **Nothing pretends to be sent.** Messages open the visitor's email app. If a real form is added, say what happens to the message.
- **The switch is visible on every screen size**, including phones.
- **Motion respects** the reduced motion setting. Everything works by keyboard.
- **`CNAME` stays.** Without it the domain stops working.
- **The text in both `index.html` files matches the app.** Update them when the headline, services or bio change.

## Recipes

**Change words:** `src/content/`, then check the two `index.html` files.

**Add a service:** add an entry to `services` in `src/content/dangeros.js`, and draw its monster in `src/characters/Beasts.jsx`. The tile, the buttons and its web address appear by themselves. Then update the list in `dangeros/index.html`, and run `npm run share`: the monsters are on the share picture. Six tiles fill a phone screen exactly, so a seventh means looking at that screen again.

**Add a window:**
1. Create `src/windows/Name.jsx`. Copy `Projects.jsx`, the simplest one.
2. Add its key to `WIDTHS` and to `PLACES` for each site it belongs to, in `src/windows/index.js`.
3. If it has more than a few lines in it, add it to `SHEETS` for that site in the same file, so phones show it full screen.
4. Add it to `WINDOWS` in `src/desk.jsx`.
5. Add a way in: the dock (`src/ui/Dock.jsx`) or the menu (`src/ui/MenuBar.jsx`). The phone dock is full at five icons. Draw the icon in `src/ui/Icons.jsx`.
6. Give the creature something to say about it: `windows` in `src/content/characters.js`.

**Change the resume:** open `/resume/#edit`, click any words, then press Keep changes and put the downloaded file at `resume/index.html`. Or edit the text in `<main class="page">` by hand. Then run `npm run resume` and check that it is still one page. If the facts changed, update `src/content/stephen.js` too.

**Add a guess:** `guesses` in `src/content/file.js`. Say when it fits, what gave it away, and a reply for yes and for no. The first ones that fit are asked first.

**Teach the chat something:** add a topic in `src/content/chat.js`, with two or three answers so it does not repeat itself. The topic with the most matching words wins. For a new kind of boring task, add it to `src/content/tasks.js`: the chat and the live demo both use it.

**Change the cartoon:** `assets/avatar.webp` (500 by 481, clear background) and `assets/avatar-blink.webp` (the same size, only the closed eyes).

**Change the logo:** `src/characters/Marks.jsx` and `assets/icon-*.svg`, then `npm run share` for the rest.

**Change a share picture:** `scripts/share/cards.jsx`, then `npm run share`. Apps remember pictures by their address, so rename the file (and its address in the two `index.html` files) when people must see the new one right away.

**Give dangerOS its own domain** (planned): GitHub Pages allows one custom domain per repo, so dangerOS needs its own repo or host.
1. Put a copy of this site there, with `dangeros/index.html` as its front page and its asset paths fixed.
2. In `src/site.js`, make `URLS.os` the new address, and make `whoFromUrl` check the domain name as well as the path.
3. Moving between two domains loads a new page, so `flip` in `src/desk.jsx` must go there instead of using `pushState`. The visitor's name and chats will not carry over, because browsers keep them per domain. Do not pass them in the address without asking Stephen.
4. Make `/dangeros/` here forward to the new domain, so old links keep working.
5. Update the page addresses in both `index.html` files and in `sitemap.xml`.

## Known rough edges

- Fonts are the system font on Apple devices and Figtree elsewhere. The wordmark is always Outfit. Apple's font is narrower, so lines break differently on an iPhone than in a test browser.
- The keyboard on a phone is handled by `keyboard` in `src/desk.jsx`. Test browsers have no real one, so try the chat on a real phone after changing it.
