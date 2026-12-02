# Abdullah Al Forkan — Personal Portfolio

A light, infographic-style, responsive personal portfolio built with Next.js, React and TypeScript.

## Run locally

Requires Node.js 22 or later.

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```

Open http://localhost:3000.

The site deliberately avoids API keys, databases and live generation calls.

## Page structure

1. **About / Hero** — introduction, profile picture, social links and quick facts
2. **Engineering Showcase** — Precision Farming Robot, Deep Reinforcement Learning for Gaming and Agricultural Plant & Disease Detection, with videos or genuine notebook results
3. **Featured Projects** — eight selected projects, four per row on most laptop/desktop screens
4. **More Projects** — compact category-filtered gallery
5. **Skills & Technologies** — eight categories covering programming, AI/ML, computer vision and data, robotics and embedded systems, CAD, systems engineering, web development and game/development tools
6. **Education & Experience** — includes a research anchor for autonomous driving
7. **Contact & footer**

The **About** navbar link returns to the hero rather than jumping below projects. Mobile navigation closes on link selection or Escape.

## Engineering showcase

- Precision Farming Robot — [team repository](https://github.com/Neaz145126/Team-4), [competition video](https://youtu.be/iX7sIKOKPbo).
- Deep Reinforcement Learning for Gaming — [repository](https://github.com/Forkan01/Automatic-Game-Playing-with-DL--Autonomous-Sys.-B), [test demo](https://youtu.be/1IJDDS-OBSI).
- Agricultural Plant & Disease Detection — [team repository](https://github.com/Forkan01/Autonomous-Systems-B-Lab_Group-D), ResNet-50/fastai crop and weed classification with 94.87% recorded validation accuracy over 12 classes and 5,659 source images. The card includes the original confusion matrix from the training notebook and links to training and testing notebooks. Disease detection was a wider project objective, not a validated classifier output.

Videos use lazy thumbnail images and click-to-load YouTube privacy-enhanced players with no autoplay and a direct watch link. If embedding is disabled by the video owner, use the direct link.

## Featured projects

1. Particle Engine AI — [Playground](https://particle-ai-ochre.vercel.app/) and [Education demo](https://particle-ai-ochre.vercel.app/education)
2. DOT AI — in development
3. Scene Studio — JSON-powered infographic/video editor ([Live Demo](https://scene-studio-beige.vercel.app/))
4. LearnTranslate — in development
5. Autonomous Driving Research — links to research experience
6. Studly Prototype — live prototype link
7. DragonLume — original game in development (private repository)
8. PyDangeon — Godot 4 educational dungeon RPG with Python coding puzzles (private repository)

Descriptions indicate development/prototype status where relevant. Links point to existing GitHub repositories or published prototypes.

## Profile picture

The uploaded `CVpic.png` has been copied to `public/CVpic.png` so Next.js can serve it at `/CVpic.png`. The redundant repository-root copy has been removed; the public asset is the single source. If the picture fails to load, the hero falls back to the public GitHub avatar.

## Project artwork

The Todo Flutter card uses the real screenshot from `Forkan01/Todo_Flutter/App_picture.png`. Other cards use clearly labeled CSS/HTML illustrations until real project screenshots are provided. This deliberately avoids broken image icons or pretending illustrations are exact product screenshots.

To replace a card's illustrative art with a real screenshot, put the image under `public/projects/` and add `image: "/projects/name.png"` to the corresponding project object in `app/page.tsx`.

## Verification

Run `npm test` to verify requested featured-project order, anchored navigation, photo path, filter UI and local image references. Run `npm run typecheck` and `npm run build` for full TypeScript and production checks.

No deployment or GitHub Actions workflow is required to preview locally. Before release, check keyboard navigation, mobile viewports (320–430px), image loading and production Lighthouse performance.

## Contact

Portfolio contact email: `aaforkan29@gmail.com`. No placeholder Download CV button is presented; add a PDF before enabling that action.

## Degree and social sharing

HSHL's [Electronic Engineering programme](https://www.hshl.de/en/studying/en-study-programs/en-bachelors-programs/en-electronic-engineering/) awards a Bachelor of Engineering (B.Eng.); the site marks it as in progress. A local SVG icon and a static Next.js Open Graph image provide branded sharing previews. No domain is assumed before deployment.
