# Studio of One
GitHub Pages publishes the docs/ directory from main at https://joinstudioofone.com/.
Keep docs/CNAME and docs/.nojekyll intact. Build static pages inside docs/ and check them at the domain root. Never commit secrets or private downloads. Only push to main when asked to publish.
Keep paid assets outside this public repository.

## Landing page releases
- Keep /kit/ stable. Its allowlisted campaign parameters go to the public Kit form. Test the destination without submitting a real email.
- Edit copy in docs/index.html, styles in docs/studio.css and player controls in docs/studio.js. Update both the timeline and accessible descriptions if the cuts change.
- Keep the free lessons aligned with the active sequence. Label generated imagery accurately. The Singapore footage is real.
- Run node tools/check.mjs and node --check docs/studio.js. Preview from docs/ with a server that supports video range requests. Check both cuts, seek, menu, mobile layouts, signup links and the image notes.
- After an authorized push to main, run node tools/check.mjs --live once Pages finishes deploying. A cache delay can cause a temporary mismatch.
