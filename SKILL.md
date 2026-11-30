---
name: polli-pocket-museum
description: Turn any subject, memory, fictional world, or collection into a polished interactive mini-museum using Pollinations text and image models. Use when a user asks for a creative gallery, exhibition, visual story, worldbuilding artifact, or shareable HTML experience.
license: MIT
compatibility: Requires Node.js 20+, the polli CLI, internet access, and a browser.
metadata:
  author: ismailbanouigu
  version: "1.0.0"
---

# Polli Pocket Museum

Create a small, accessible museum that works offline after generation. The final folder contains `index.html`, `museum.json`, and local image assets.

## 1. Confirm the brief

Infer or ask for only what is missing:

- the museum subject;
- the mood or visual language;
- three to six exhibits;
- the intended audience.

Do not imitate a living artist or reuse copyrighted characters unless the user supplied and owns them. Prefer a visual description such as “inked field-guide plates” or “soft geometric collage.”

## 2. Check Pollinations access

Run:

```bash
polli auth status
```

If it is not authenticated, ask the user to run `polli auth login`. Never request, print, or save their key in the project.

## 3. Curate the exhibition

Use a Pollinations text model to draft concise exhibit copy. Ask for JSON only, then inspect it before saving:

```bash
polli gen text --model openai/gpt-5.4-nano "Design a 4-exhibit pocket museum about <subject>. Return JSON with title, subtitle, intro, and exhibits containing title, date, label, imagePrompt, and alt. Keep each label under 70 words."
```

Edit weak or repetitive copy yourself. The model is a collaborator, not an authority.

## 4. Generate the art

Create one 1280×768 landscape image per exhibit with the free `zimage` model. Keep a shared visual language and vary the composition:

```bash
mkdir -p assets
polli gen image "<imagePrompt>, <shared visual language>, museum plate, no text" --model zimage --width 1280 --height 768 --safe --output assets/01.png
```

Use numbered filenames. Verify every file opens and visually matches its alt text. Regenerate obvious failures before continuing.

## 5. Write `museum.json`

Use this shape:

```json
{
  "title": "Museum title",
  "subtitle": "One-line invitation",
  "intro": "Two short sentences that frame the collection.",
  "palette": {
    "paper": "#efe7d6",
    "ink": "#171512",
    "accent": "#b54a32"
  },
  "exhibits": [
    {
      "title": "Exhibit title",
      "date": "Imagined date or era",
      "label": "Curator label under 70 words.",
      "image": "assets/01.png",
      "alt": "Concrete description of the image."
    }
  ]
}
```

Use three to six exhibits. All images must be local paths below the museum folder. Write useful alt text; do not copy the image prompt.

## 6. Build and inspect

From the museum folder, run the builder from this skill:

```bash
node <skill-path>/scripts/build-museum.mjs museum.json index.html
python -m http.server 4173
```

Open `http://127.0.0.1:4173`. Check desktop and mobile widths, every exhibit, keyboard arrows, image loading, contrast, and reduced-motion behavior. Fix the source JSON or images and rebuild; do not hand-edit generated HTML.

## 7. Deliver

Return the museum folder and mention:

- which Pollinations models were used;
- how to open it locally;
- that all generated assets remain local after the build.

See `examples/impossible-weather/` for a complete example.
