# letskiki.co.uk

Static site for Let’s Kiki, served by GitHub Pages. Pages are generated from the app’s policy texts (lets-kiki-android `app/src/main/assets/legal`), so edit the policies there first.

Search: each page has its own title, description, canonical address and sharing tags in `<head>`. Keep them when you regenerate a page. When you add a page, give it the same tags and add it to `sitemap.xml`. `promo.html` is left out of the sitemap on purpose. Titles and descriptions don't name specific languages.

Kiki: `kiki.js` swaps the picture inside each `<div class="kiki">` for a moving Kiki with the same drawing and moves as the app (`LiveKiki.kt`), and lets people spin Kiki in every direction. Without the script the ordinary picture stays. Keep the Pause button, and keep Kiki still for people whose device asks for less motion.

Kiki’s voice: tapping the speech bubble plays `kiki-voice/*.mp3`. If you change a line’s words in `kiki.js` or a `data-hello`, record it again, update `VOICE` in `kiki.js` and raise the `?v=` number after `.mp3` there; a line without a recording has no bubble. The voice is a blend of a woman’s and a man’s voice in Kokoro-82M (Apache 2.0, credited on `credits.html`), so it sounds like neither. Don’t shift its pitch or tone: that made the first voice sound odd.

**After any change to `style.css`, `menu.js`, `kiki.js`, `share.js` or `contact.js`, run `python3 stamp.py` and commit the pages it updates.** Otherwise returning visitors see the new page with their phone's old saved styles.

Menu: the `<header>` menu is the same on every page, Home included, and the page you’re on is marked “You’re here” (French labels in `fr-ca/`). “Pick a language” opens `languages.html`, the flag buttons; Home doesn’t repeat them. “Get the app” goes straight to Google Play; every other option opens its own page, never a section of Home. Flags in `flags/` are from flag-icons (MIT), except Spain’s, which is the plain civil flag.

Share and QR code: `share.js` opens the phone’s own share sheet, or copies the link. Keep its text neutral about the person sharing, and don’t add tracking. `qr-app.svg` opens the Google Play page and only shows on computers.

Calendar reminder: `open.html` is the page behind `letskiki.co.uk/open`, the link the app can put in a calendar reminder. Its button opens the app, or Google Play if the app isn't there. Keep the address: it is saved in people's calendars. It's left out of the sitemap on purpose, and it should stay neutral, because other people may see the calendar. `.well-known/assetlinks.json` holds Google Play’s signing fingerprint (public, not a secret), so Android opens the app straight from that link; `_config.yml` makes GitHub Pages publish that folder.

Contact form: `contact.js` sends the form on `contact.html` to our form service (code and setup in lets-kiki-android `tools/contact-relay`), which emails help@letskiki.co.uk. `contact-form.json` holds its address twice: `website` switches this form on, `app` switches on the forms in the app. Blank means off: the page then shows the email address only, and the app opens the person’s email app. Don’t switch either on until the privacy policy describing it is live. The address isn’t a secret; spam limits are in the service.
