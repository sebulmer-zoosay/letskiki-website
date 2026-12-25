# letskiki.co.uk

Static site for Let’s Kiki, served by GitHub Pages. Pages are generated from the app’s policy texts (lets-kiki-android `app/src/main/assets/legal`), so edit the policies there first.

Search: each page has its own title, description, canonical address and sharing tags in `<head>`. Keep them when you regenerate a page. When you add a page, give it the same tags and add it to `sitemap.xml`. `promo.html` is left out of the sitemap on purpose. Titles and descriptions don't name specific languages.

Kiki: `kiki.js` swaps the picture inside each `<div class="kiki">` for a moving Kiki with the same drawing and moves as the app (`LiveKiki.kt`), and lets people spin Kiki in every direction. Without the script the ordinary picture stays. Keep the Pause button, and keep Kiki still for people whose device asks for less motion.

Kiki’s voice: tapping the speech bubble plays `kiki-voice/*.mp3`. If you change a line’s words in `kiki.js` or a `data-hello`, record it again and update `VOICE` in `kiki.js`; a line without a recording has no bubble. The voice is Piper en_GB-cori-medium (CC BY 4.0, keep the credit on `credits.html`), shifted so it sounds like neither a man nor a woman.

Menu: the `<header>` with the menu is the same on every page (French labels in `fr-ca/`). When you add a page, copy it in and add the new page to the menu everywhere. Flags in `flags/` are from flag-icons (MIT), except Spain’s, which is the plain civil flag.
