import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SECTION_COLORS, createSpherePoints, createSphereEdges, scrollFraction, activeSectionIndex } from "../app/particle-sphere-utils.mjs";

const root = process.cwd();
const page = readFileSync(join(root, "app/page.tsx"), "utf8");
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const features = page.match(/const featured: Project\[\] = \[([\s\S]*?)\n\];/);
assert.ok(features, "Featured projects array must be present");
const featuredNames = [...features[1].matchAll(/^\s+title:\s+"([^"]+)"/gm)].map((match) => match[1]);

test("all eight featured projects appear in the requested order", () => {
  assert.deepEqual(featuredNames, [
    "Particle Engine AI",
    "DOT AI",
    "Scene Studio",
    "LearnTranslate",
    "Autonomous Driving Research",
    "Studly Prototype",
    "DragonLume",
    "PyDangeon",
  ]);
});

test("requested titles and status descriptions are present", () => {
  for (const label of ["Snake AI local", "Studly Prototype", "In development", "JSON-powered infographic video maker"]) {
    assert.ok(page.includes(label), "Missing: " + label);
  }
});

test("About navigation targets the hero, and research link targets experience", () => {
  assert.match(page, /<section className="hero-wrapper" id="about"/);
  assert.match(page, /className="experience-card" id="research"/);
  assert.doesNotMatch(page, /className="section about-section"/);
});

test("uploaded CV portrait is served from the Next.js public directory", () => {
  assert.ok(existsSync(join(root, "public/CVpic.png")), "CVpic.png must be in public/");
  assert.match(page, /"\/CVpic\.png"/);
});

test("project galleries have no missing local image references", () => {
  const imagePaths = [...page.matchAll(/image:\s+"(\/projects\/[^"]+)"/g)].map(x => x[1]);
  for (const asset of imagePaths) {
    assert.ok(existsSync(join(root, "public", asset.replace(/^\//, ""))), asset + " is missing");
  }
});

test("category filters and accessible mobile navigation are provided", () => {
  for (const label of ["Web Apps", "Games", "AI / ML", "Systems", "Embedded", "Research", "Mobile Apps"]) {
    assert.ok(page.includes(label));
  }
  assert.match(page, /aria-pressed=\{filter === f\}/);
  assert.match(page, /aria-controls="primary-navigation"/);
  assert.match(page, /event\.key === "Escape"/);
});

test("desktop gallery is four columns and hero name stays printable", () => {
  assert.match(css, /featured-grid.*more-grid.*grid-template-columns: repeat\(4,minmax\(0,1fr\)\)/s);
  assert.match(css, /@media print[\s\S]*?\.hero h1 span/);
});


test("verified GitHub links are attached to the corresponding featured project", () => {
  const matches = [
    ["DOT AI", "https://github.com/Forkan01/dot-ai", true],
    ["LearnTranslate", "https://github.com/Forkan01/learntranslate", false],
    ["Autonomous Driving Research", "https://github.com/Forkan01/HSHL_Research", false],
    ["DragonLume", "https://github.com/Forkan01/Dragonlume", true],
    ["PyDangeon", "https://github.com/Forkan01/PyDangeon", true],
  ];
  for (const [title, url, privateRepo] of matches) {
    const entry = features[1].split(/(?=^\s+title:\s+")/m).find(s => s.startsWith("    title: " + JSON.stringify(title)));
    assert.ok(entry, "Missing project: " + title);
    assert.ok(entry.includes("github: " + JSON.stringify(url)), "Missing GitHub URL for " + title);
    assert.equal(entry.includes("githubPrivate: true"), privateRepo, "Incorrect visibility for " + title);
  }
  assert.match(page, /Private GitHub repositories can only be viewed by authorized accounts/);
});

test("More Projects show labeled links rather than icon-only actions", () => {
  assert.match(page, /<ExternalLink size=\{14\}\/><span>Demo<\/span>/);
  assert.match(page, /<Github size=\{14\}\/><span>GitHub<\/span>/);
  assert.match(css, /\.mini-links a\s*\{/);
});


test("degree, screenshot and accessibility improvements are present", () => {
  assert.match(page, /B\.Eng\. \(in progress\)/);
  assert.doesNotMatch(page, /B\.Sc\./);
  assert.ok(existsSync(join(root, "public/projects/todo-flutter.png")));
  assert.ok(existsSync(join(root, "app/icon.svg")));
  assert.ok(existsSync(join(root, "app/opengraph-image.tsx")));
  assert.ok(!existsSync(join(root, "CVpic.png")));
  assert.match(page, /className="skip-link"/);
  assert.match(page, /role="status"/);
  assert.match(page, /fetchPriority="high"/);
});


test("particle sphere geometry is deterministic and bounded", () => {
  const points = createSpherePoints(130);
  assert.equal(points.length, 130);
  assert.deepEqual(points, createSpherePoints(130));
  assert.ok(points.every(p => Math.abs(p.x*p.x+p.y*p.y+p.z*p.z-1)<1e-10));
  const edges = createSphereEdges(points);
  assert.ok(edges.length > 0 && edges.length < 600);
  assert.ok(edges.every(([a,b]) => a>=0 && b<130 && a<b));
});

test("particle scroll state clamps progress and detects active sections", () => {
  assert.equal(scrollFraction(250,2000,1000),0.25);
  assert.equal(scrollFraction(-20,2000,1000),0);
  assert.equal(scrollFraction(2000,2000,1000),1);
  assert.equal(scrollFraction(0,1000,1000),0);
  assert.equal(scrollFraction(NaN,2000,1000),0);
  assert.equal(activeSectionIndex([0,100,200,300,400],250,false),2);
  assert.equal(activeSectionIndex([0,100,200,300,400],350,true),4);
  assert.equal(SECTION_COLORS.length,5);
});

test("header uses an accessible scroll-reactive particle sphere", () => {
  const sphere = readFileSync(join(root,"app/particle-sphere.tsx"),"utf8");
  assert.match(page, /<ParticleSphere \/>/);
  assert.doesNotMatch(page, /<ScrollProgress|className="nav-cta"/);
  for (const token of ["requestAnimationFrame","cancelAnimationFrame","ResizeObserver","prefers-reduced-motion","visibilitychange","Back to top","activeSectionIndex"]) assert.ok(sphere.includes(token), token);
  assert.doesNotMatch(sphere, /particle-sphere-toggle|toggleAnimation|Pause particle animation/);
  assert.doesNotMatch(css, /\.particle-sphere-toggle/);
  assert.match(css,/\.particle-sphere-canvas/);
  assert.doesNotMatch(css,/\.scroll-dial/);
});


test("Scene Studio links directly to its production website instead of a private repository", () => {
  const scene = features[1].split(/(?=^\s+title:\s+")/m).find(s => s.startsWith('    title: "Scene Studio"'));
  assert.ok(scene);
  assert.ok(scene.includes('demo: "https://scene-studio-beige.vercel.app/"'));
  assert.doesNotMatch(scene, /github:|githubPrivate:/);
});

test("PyDangeon has a featured game card with verified scope and dedicated artwork", () => {
  const entry = features[1].split(/(?=^\s+title:\s+")/m).find(s => s.startsWith('    title: "PyDangeon"'));
  assert.ok(entry);
  for (const label of ["Godot 4", "GDScript", "Python", "The First Spark", "The Rune Vault", "In development"]) assert.ok(entry.includes(label), label);
  assert.match(entry, /art: "pydangeon"/);
  assert.match(page, /project\.art === "pydangeon"/);
  assert.match(page, /Gamepad2, Code2\]\[index\]/);
  assert.match(page, /"EDTECH \+ GAME DEVELOPMENT"\]\[index\]/);
  assert.match(css, /\.art-pydangeon/);
});


test("Particle Engine AI is first and has both production links and its own illustration",()=>{
  assert.equal(featuredNames[0],"Particle Engine AI");
  const entry=features[1].split(/(?=^\s+title:\s+")/m).find(s=>s.startsWith('    title: "Particle Engine AI"'));
  assert.ok(entry);
  assert.match(entry,/demo: "https:\/\/particle-ai-ochre\.vercel\.app\/"/);
  assert.match(entry,/educationDemo: "https:\/\/particle-ai-ochre\.vercel\.app\/education"/);
  assert.match(page,/href=\{project\.educationDemo\}>Education Demo/);
  assert.match(page,/project\.art === "particle"/);
  assert.match(css,/\.art-particle/);
});


test("engineering showcase promotes both projects without gallery duplicates", () => {
  const featuredStart = page.indexOf('const featured: Project[]');
  const moreStart = page.indexOf('const moreProjects: Project[]');
  const filtersStart = page.indexOf('const filters');
  const top = page.slice(page.indexOf('const showcase: ShowcaseProject[]'), featuredStart);
  const galleries = page.slice(featuredStart, filtersStart);
  assert.ok(top.indexOf('title: "Precision Farming Robot"') < top.indexOf('title: "Deep Reinforcement Learning for Gaming"'));
  for (const title of ["Precision Farming Robot", "Deep Reinforcement Learning for Gaming"]) {
    assert.ok(top.includes('title: "' + title + '"'));
    assert.ok(!galleries.includes('title: "' + title + '"'));
  }
  assert.ok(moreStart > featuredStart);
  assert.ok(top.includes("https://github.com/Neaz145126/Team-4"));
  assert.ok(top.includes("https://github.com/Forkan01/Automatic-Game-Playing-with-DL--Autonomous-Sys.-B"));
  assert.ok(page.indexOf('id="projects" aria-labelledby="showcase-title"') < page.indexOf('id="featured-projects"'));
  assert.ok(top.includes('videoId: "iX7sIKOKPbo"'));
  assert.ok(top.includes('videoId: "1IJDDS-OBSI"'));
  assert.match(page, /showcase\.map\(project => <ShowcaseCard/);
});

test("showcase video loads only after user action and has an external fallback", () => {
  const card = page.slice(page.indexOf("function ShowcaseCard"), page.indexOf("function FeaturedCard"));
  assert.match(card, /useState\(false\)/);
  assert.match(card, /\{loaded \? \(/);
  assert.match(card, /onClick=\{\(\) => setLoaded\(true\)\}/);
  assert.match(card, /youtube-nocookie\.com\/embed\//);
  assert.doesNotMatch(card, /autoplay=1/);
  assert.match(card, /allowFullScreen/);
  assert.match(card, /Watch on YouTube/);
  assert.match(card, /onError=\{\(\) => setThumbnailFailed\(true\)\}/);
  assert.match(css, /\.showcase-player \{[^}]*aspect-ratio: 16 \/ 9/);
  assert.match(css, /@media \(max-width: 780px\) \{\s*\.showcase-card \{ grid-template-columns: 1fr/);
});


test("agricultural vision project uses actual notebook results without duplicating Drone Farming AI", () => {
  const top = page.slice(page.indexOf("const showcase: ShowcaseProject[]"), page.indexOf("const featured: Project[]"));
  assert.match(top, /title: "Agricultural Plant & Disease Detection"/);
  assert.match(top, /accuracy: "94\.87%"/);
  assert.match(top, /classes: "12"/);
  assert.match(top, /images: "5,659"/);
  assert.match(top, /ResNet-50/);
  assert.match(top, /not validated outputs of this classifier/);
  assert.match(top, /Modeling_Training\.ipynb/);
  assert.match(top, /Testing\.ipynb/);
  assert.doesNotMatch(page, /title: "Drone Farming AI"/);
  assert.ok(existsSync(join(root, "public/projects/plant-confusion-matrix.png")));
  assert.match(page, /project\.results \? \(/);
  assert.match(page, /not an independent field-test or disease-detection accuracy/);
  assert.match(css, /\.plant-metrics/);
});


test("engineering toolbox contains eight categories and retains existing skills", () => {
  const block = page.match(/const skillGroups = \[([\s\S]*?)\n\];/);
  assert.ok(block);
  const titles = [...block[1].matchAll(/title: "([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(titles, ["Programming Languages", "AI & Machine Learning", "Computer Vision & Data", "Robotics & Embedded Systems", "Mechanical Design & CAD", "Systems Engineering", "Software & Web Development", "Development & Game Tools"]);
  const items = [...block[1].matchAll(/items: (\[[^\n]*?\])/g)].flatMap(m => JSON.parse(m[1]));
  for (const skill of ["Python", "TypeScript", "JavaScript", "C / C++", "Dart", "Kotlin", "SQL", "GDScript", "Next.js", "React", "React Native", "Expo", "Flutter", "Supabase", "REST APIs", "Deep Learning", "Reinforcement Learning", "Computer Vision", "LLM APIs", "Data Processing", "Linux", "Git", "Docker", "ROS / ROS2", "CARLA", "Godot", "Unity", "PyTorch", "fastai", "ResNet-50", "DQN", "OpenCV", "Image Classification", "Image Segmentation", "Data Augmentation", "Model Evaluation", "Jupyter Notebook", "Robotics", "Arduino", "Embedded Systems", "Sensor Integration", "SolidWorks", "Tinkercad", "Mechanical Design", "3D Modelling", "TAPAAL", "Petri Nets", "Use Case Modelling", "System Architecture", "Verification & Validation", "Pygame"]) {
    assert.ok(items.includes(skill), "Missing skill: " + skill);
  }
  assert.equal(new Set(items).size, items.length);
  assert.match(page, /academic team work/);
  assert.match(css, /\.skills-grid \{ grid-template-columns: repeat\(4,minmax\(0,1fr\)\); \}/);
  assert.match(css, /\.skill-cyan \.skill-icon/);
  assert.match(css, /\.skill-purple \.skill-icon/);
});
