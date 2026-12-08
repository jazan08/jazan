# JAZAN Heritage Character Asset Library

This directory is organized so you can seamlessly swap the temporary AI-generated full-body character concepts with your original studio photography, 3D renders, or illustrated character library without changing any layout code.

## Folder Structure

```text
public/assets/characters/
└── full-body/
    ├── mountain-boy.png      # Salman — Mountain Governorates (Fayfa / Al-Dayer)
    ├── tihama-girl.png       # Joud — Tihama Governorates (Jasmine & Heritage)
    └── coastal-child.png     # Rayan — Coastal Governorates (Bareheaded, seashells)
```

## Replacement Specifications

- **Format:** Transparent `PNG` (32-bit RGBA) or lossless/high-quality transparent `WebP` (recommended `< 450 KB` for optimal mobile loading).
- **Canvas & Framing:** Portrait full-body (`~1000 × 1600 px` or `3:5` / `2:3` aspect ratio).
- **Vertical Grounding:** Align the character's feet/hem cleanly near the bottom `2%–5%` of the frame; Concept 06 automatically renders a soft ground contact shadow beneath them.
- **Lighting:** Soft warm golden-hour rim light blends best with the mountain dawn, Tihama afternoon, and Red Sea sunset backdrops.
- **Zero-Code Drop-In:** Replace the `.png` files in `full-body/` with the exact same filenames, then open `src/config/characterAssets.ts` and set `isGeneratedPlaceholder: false` for each replaced character.
