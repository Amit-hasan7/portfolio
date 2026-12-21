# Amit Hasan portfolio

React + Vite + Three.js. The meadow shader is the background; page scroll drives the time of day (golden hour to night).

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # outputs dist/, deploy to Netlify

- Content: `src/data/content.ts` (projects marked `placeholder: true` are sample entries to replace)
- Styles: `src/styles.css`
- Shader and character: `components/originkit/ui/meadow-sundown-custom-style.tsx`, `public/models/character-leaning.glb`

## Device-aware shader

- `src/App.tsx` reads the device (portrait, touch, low-end) and passes `advanced.maxWiden`, `advanced.pixelRatio`, `advanced.detail` and `placement.tilt` to the shader.
- `maxWiden` (added to the shader component) caps how far the lens widens on narrow screens.
- The shader loads in its own chunk; a CSS `.poster` gradient shows first and stays if WebGL is unavailable.
- Content sits on glass panels (`.glass`), so the meadow stays visible between sections.
