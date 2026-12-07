# Daily Data Pipeline: course site

A tiny static site (no build step). Every dark code box runs real Python in the browser via Pyodide.
Progress, ticks and streaks are stored per browser in localStorage. No login, no server.

## Add a new day
1. Copy `days/day-02.html` to `days/day-03.html` and change `data-lesson="day-03"`, the title and the content.
2. Runnable code: `<pre class="py" data-title="file.py">...</pre>` (escape `<` as `&lt;`).
3. Auto-checked challenge: add `data-check="name" data-expect="text that must be printed"`.
   Optional anti-hardcoding: `data-twist="old=>new" data-twist-expect="new answer"` reruns the code with swapped data.
4. In `assets/app.js`, add the day to `LESSONS` with `status: "current"` (and remove it from `COMING_SOON`).
5. Set the previous current day to `status: "closed", closedOn: "<date>"`. Closed days stay readable for latecomers, with a banner pointing to the current day.

## Privacy
Unlisted: public URL, not linked anywhere, `noindex` meta tags and `robots.txt` keep search engines out.

## After changing app.js or style.css
Bump the `?v=...` on the `<script>` and `<link>` tags in every page, so browsers fetch the new file instead of a cached one.
