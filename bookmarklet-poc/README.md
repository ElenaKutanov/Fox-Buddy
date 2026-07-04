# Bookmarklet PoC

## Files

- `fox-bookmarklet-source.js`: readable source of the bookmarklet logic.
- `bookmarklet-generator.html`: generates the final `javascript:` URL and includes iPad Chrome setup steps.

## Direct bookmarklet code

Open `bookmarklet-generator.html` and copy the generated URL from the textarea.

## iPad Chrome quick steps

1. Copy bookmarklet URL from generator page.
2. Create a normal bookmark in Chrome on iPad.
3. Edit that bookmark.
4. Replace URL with copied `javascript:` URL.
5. Open target website and tap the bookmark.
