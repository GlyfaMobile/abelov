# Abelov 3D website

A scroll-driven 3D site for Abelov (Sales, Engineering, IT Academy + Workspace).
The story and every camera beat are in [ANIMATION_SCRIPT.md](ANIMATION_SCRIPT.md).

Stack: Svelte 5 + Vite, three.js, GSAP (ScrollTo for the header links).

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview
```

In dev, add `?t=` to jump to any point of the story, e.g. `/?t=4.45` (the power cut).
`t` is in sections: 0 hero, 1 Sales, 2 Engineering, 3 IT Academy, 4 Workspace, 5 Why Abelov, 6 Contact.

## Where things live

| File | What |
|---|---|
| `src/lib/content.js` | All copy, brand colours, courses, contact details. **Edit placeholders here.** |
| `src/lib/scene.js` | The three.js building, camera rail (`CAMERA`), the laptop's journey (`LAPTOP`) and every timed effect. |
| `src/App.svelte` | Page sections, scroll → `t`, header, splash, contact form. |
| `src/app.css` | Styles, light/dark tokens, mobile layout. |

## Still to do

- Replace placeholder colours, copy, courses, prices, stats and contact details (see "Open questions" in the script).
- The contact form only shows a success message. It does not send anywhere yet (`submit()` in `App.svelte`).
