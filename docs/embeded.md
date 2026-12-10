## Fthiotida diorama embed

Partner sites (local media, municipalities) can embed the Fthiotida forecast diorama as an iframe.

### What partners paste

```html
<div data-fwm-embed="fthiotida" data-lng="el" data-partner="lamia-news"></div>
<script async src="https://myweathr.com/embed.js"></script>
<a href="https://myweathr.com/el?utm_source=lamia-news&utm_medium=embed"
    >Καιρός Φθιώτιδας από το myWeathr</a
>
```

- `data-lng`: `el` (default) or `en`. The partner chooses the language; it is never detected from the reader's browser.
- `data-partner`: free-text slug used for tracking. There is no partner registry yet.
- The visible `<a>` is the backlink and the no-JavaScript fallback.
- For sites that strip scripts, an iframe-only version (no auto-resize):
  `<iframe src="https://myweathr.com/embed/el/fthiotida?partner=lamia-news" style="width:100%;height:800px;border:0"></iframe>`
