import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = new URL('..', import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), 'utf8');
const pkg = JSON.parse(read('package.json'));
const index = read('src/pages/index.astro');
const header = read('src/components/Header.astro');
const globalCss = read('src/styles/global.css');
const tokenCss = read('src/styles/tokens.css');
const hero = read('src/components/Hero.astro');
const footer = read('src/components/FooterStatus.astro');
const about = read('src/pages/about.astro');
const contact = read('src/pages/contact.astro');
const themeToggle = read('src/components/ThemeToggle.astro');
const contentConfig = read('src/content.config.ts');
const projectsData = read('src/data/projects.ts');
const notesIndex = read('src/pages/notes.astro');
const noteDetail = read('src/pages/notes/[slug].astro');
const labDetail = read('src/pages/labs/[slug].astro');
const siteConfig = read('src/config/site.ts');
const siteHead = read('src/components/SiteHead.astro');
const astroConfig = read('astro.config.mjs');
const robotsTxt = read('public/robots.txt');
const cloudflareHeaders = read('public/_headers');
const sitemap = read('src/pages/sitemap.xml.ts');
const noteFiles = walk('src/content/notes').filter((file) => file.endsWith('.md'));

for (const id of ['about', 'work', 'contact']) {
  assert.match(index + read('src/components/FooterStatus.astro'), new RegExp(`id=["']${id}["']`), `missing section id #${id}`);
}

const pageLayout = read('src/layouts/PageLayout.astro');

for (const href of ['/about', '/labs']) {
  assert.match(header, new RegExp(`href: ['"]${href}['"]`), `header navbar missing ${href}`);
  assert.match(pageLayout, new RegExp(`href: ['"]${href}['"]`), `page layout navbar missing ${href}`);
}

// WORK remains a homepage section, while LABS is the dedicated project index.
assert.match(index, /<section id="work"[\s\S]*href="\/labs"/, 'homepage work section should link to the labs index');

const navSource = header + pageLayout;
assert.match(
  navSource,
  /label:\s*['"]LABS['"],\s*href:\s*['"]\/labs['"]/,
  'primary LABS nav should point to the labs index page',
);



assert.match(about + contact + footer, /mailto:ktythaung@gmail\.com/, 'contact surfaces must use Freddie\'s real email');
assert.doesNotMatch(about + contact + footer, /hello@ktt\.dev/, 'placeholder email must not appear in live contact surfaces');
assert.doesNotMatch(footer, /SYSTEM OPERATIONAL|footer-status/, 'footer should not show the old system operational status block');
assert.match(footer, /Freddie K\./, 'footer should show the Freddie K. brand');
assert.doesNotMatch(footer, /ktt\.dev|kt\.dev/i, 'footer must not show old KTT/KT.DEV branding');
assert.match(themeToggle, /class="theme-toggle is-dark"/, 'theme toggle should render a default visible dark icon before JS runs');
assert.doesNotMatch(themeToggle, /class="nav-pill theme-toggle/, 'theme toggle should not inherit full nav-pill sizing');
assert.match(themeToggle, /width:\s*2\.75rem/, 'theme toggle should stay compact instead of becoming a large nav tile');
assert.match(themeToggle, /height:\s*2\.75rem/, 'theme toggle should keep a compact square hit area');
assert.match(themeToggle, /theme-icon-svg/, 'theme toggle should use an SVG icon, not the old CSS-only dot');
assert.match(themeToggle, /class="moon-icon"/, 'theme toggle needs a visible moon icon group');
assert.match(themeToggle, /class="sun-icon"/, 'theme toggle needs a visible sun icon group');
assert.match(themeToggle, /sun-rays/, 'theme toggle should include animated light-mode rays');
assert.match(themeToggle, /freddie-portfolio-theme/, 'theme toggle should use the freddie-portfolio localStorage key');
assert.doesNotMatch(themeToggle + pageLayout, /ktt-dev-theme/, 'no source file should reference the old ktt-dev-theme localStorage key');
assert.match(themeToggle, /vector-effect="non-scaling-stroke"/, 'theme icon strokes should render crisply and reliably');
assert.match(themeToggle, /transition:/, 'theme toggle icon should animate between light and dark states');
assert.match(index, /<SiteHead\s*\/>/, 'homepage should use shared SiteHead metadata component');
assert.match(read('src/layouts/PageLayout.astro'), /<SiteHead[\s\S]*path=\{path\}/, 'inner pages should use shared SiteHead metadata component');
assert.match(siteHead, /rel="canonical"/, 'shared head should render canonical URLs');
assert.match(siteHead, /og:url/, 'shared head should render Open Graph URLs');
assert.match(siteHead, /twitter:image/, 'shared head should render Twitter image metadata');
assert.match(siteHead, /rel="icon" href="\/favicon\.ico\?v=offscript-k-black2"/, 'shared head should use the Offscript K favicon for browser tabs');
assert.match(siteHead, /rel="icon" type="image\/png" sizes="512x512" href="\/favicon\.png\?v=offscript-k-black2"/, 'shared head should expose the Offscript K PNG favicon');
assert.match(siteHead, /rel="apple-touch-icon" href="\/apple-touch-icon\.png\?v=offscript-k-black2"/, 'shared head should expose the Offscript K Apple touch icon');
assert.match(astroConfig, /PUBLIC_SITE_URL/, 'Astro config should allow production site URL override');
assert.match(siteConfig, /freddie-portfolio\.pages\.dev/, 'site config should include a free Cloudflare Pages fallback origin');
assert.match(robotsTxt, /Sitemap:\s*https:\/\/freddie-portfolio\.pages\.dev\/sitemap\.xml/, 'robots.txt should point crawlers at the sitemap');
assert.match(cloudflareHeaders, /X-Frame-Options:\s*DENY/, 'Cloudflare headers should include clickjacking protection');
assert.match(sitemap, /getCollection\('notes'\)/, 'sitemap should include content collection notes');
assert.match(sitemap, /projects\.map/, 'sitemap should include labs project routes');
assert.doesNotMatch(header, /brand-symbol|sirius-lunar-node\.png/, 'Sirius mark should be favicon-only and must not render inside the page header');
for (const asset of [
  'public/favicon.png',
  'public/favicon.ico',
  'public/apple-touch-icon.png',
]) {
  assert.ok(statSync(join(root, asset)).size > 0, `${asset} should exist and be non-empty`);
}

assert.doesNotMatch(index, /gsap|data-animate/i, 'page must not hide content from JS after first paint');
assert.match(index, /class="section-pointer" href="\/about"/, 'homepage about section should point to the full about page');
assert.match(index, /class="section-pointer" href="\/labs"/, 'homepage labs section should point to the labs index page');
assert.doesNotMatch(index, /mini-preview-grid/, 'homepage should avoid dense preview-card grids');
assert.match(hero, /profile-about\.jpg/, 'main hero must reuse the existing About portrait asset');
assert.match(hero, /\.\.\/assets\/images\/profile-about\.jpg/, 'main hero must import the portrait from a repo-local asset path');
assert.match(about, /\.\.\/assets\/images\/profile-about\.jpg/, 'about page must import the portrait from a repo-local asset path');
assert.doesNotMatch(hero + about, /imported\/freddie-portfolio-v2/, "buildable pages must not import assets from Freddie's local imported folder");
assert.match(hero, /<Image[\s\S]*alt=/, 'main hero portrait must render as an accessible responsive Astro image');
assert.match(hero, /font-size:\s*clamp\(1\.55rem, 3\.15vw, 3\.05rem\)/, 'hero headline should be reduced so text is not visually dominant');
assert.match(hero, /max-width:\s*20ch/, 'hero headline should use a wider measure to reduce poster-like line breaks');
assert.ok(Number(hero.match(/width=\{(\d+)\}/)?.[1]) >= 352, 'hero image needs at least 2x desktop pixel density for Retina displays');
assert.match(hero, /width:\s*11rem/, 'main hero desktop CSS image size should match the original portfolio md:w-44 sizing');
assert.match(hero, /width:\s*7rem/, 'main hero mobile CSS image size should match the original portfolio w-28 sizing');

assert.match(globalCss, /width:\s*min\(1080px, calc\(100% - 2rem\)\)/, 'page shell should use the approved balanced desktop layout width');
assert.match(globalCss, /\.grid-tags\s*>\s*span\s*{/, 'grid tag styles must target only direct child tag labels');
assert.doesNotMatch(globalCss, /\.grid-tags\s+span\s*{/, 'broad grid tag selector makes nested tag dots render as large pills');
assert.match(contentConfig, /publisher:\s*z\.string\(\)\.optional\(\)\.default\('Freddie K\.'\)/, 'notes schema should include a default publisher');
for (const file of noteFiles) {
  assert.match(read(file), /^publisher:\s*["']Freddie K\.["']/m, `${file} missing Freddie K. publisher frontmatter`);
}
assert.match(notesIndex + noteDetail, /note\.data\.publisher/, 'notes pages should render note publisher metadata');
assert.match(projectsData, /sourceUrl:\s*'https:\/\/github\.com\/FreddieKT\/xlab-agent-platform'/, 'labs project data should link to a current public source');
assert.doesNotMatch(projectsData, /pos-starter-kit|ktm-cargo|paperclip/, 'labs project data should not include replaced project entries');
assert.match(labDetail, /project\.sourceUrl/, 'labs detail should render the public source link');
assert.match(tokenCss, /--panel-overlay:/, 'theme tokens need theme-aware panel overlay');
assert.doesNotMatch(globalCss, /rgba\(10, 13, 18, 0\.92\)/, 'global styles still contain stale hardcoded dark panel rgba');

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const rel = join(dir, name);
    const abs = join(root, rel);
    return statSync(abs).isDirectory() ? walk(rel) : [rel];
  });
}

const sourceFiles = walk('src').filter((file) => /\.(astro|css|ts)$/.test(file));
const staleDarkPattern = /background:\s*rgba\(10, 13, 18, 0\.92\)/;
const stale = sourceFiles.filter((file) => staleDarkPattern.test(read(file)));
assert.deepEqual(stale, [], `stale hardcoded dark component backgrounds: ${stale.join(', ')}`);

// Motion system (docs/MOTION.md): timing lives in tokens.css only; pages crossfade natively.
const motionTokenFile = 'src/styles/tokens.css';
const hardcodedMotion = sourceFiles.filter((file) => file !== motionTokenFile && /\b\d+m?s\b|cubic-bezier|\bease(-in|-out|-in-out)?\b/.test(read(file).replace(/--motion-[a-z]+/g, '').replace(/\bease\s*:/g, '')));
assert.deepEqual(hardcodedMotion, [], `motion durations/easing must use tokens: ${hardcodedMotion.join(', ')}`);
assert.match(read('src/styles/motion.css'), /@view-transition\s*\{\s*navigation:\s*auto/, 'pages must use the native cross-document view transition');

// :hover sticks after a tap on touch screens, so every hover rule must sit inside @media (hover: hover).
const ungatedHover = sourceFiles.filter((file) => {
  let depth = 0;
  const gates = [];
  for (const line of read(file).split('\n')) {
    if (/@media\s*\(hover:\s*hover\)/.test(line)) gates.push(depth);
    if (/:hover/.test(line) && !gates.length) return true;
    depth += (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;
    while (gates.length && depth <= gates.at(-1)) gates.pop();
  }
  return false;
});
assert.deepEqual(ungatedHover, [], `:hover outside @media (hover: hover): ${ungatedHover.join(', ')}`);

// GSAP is for interaction-only layout motion (docs/MOTION.md rule 7): imported only through these files.
const gsapAllowed = ['src/scripts/motion.ts', 'src/pages/about.astro'];
const gsapImports = sourceFiles.filter((file) => /from ['"]gsap/.test(read(file)) && !gsapAllowed.includes(file));
assert.deepEqual(gsapImports, [], `gsap imported outside the interaction allowlist: ${gsapImports.join(', ')}`);

// Homepage projects are an accordion: one row open at a time, each open row links to its lab.
// The /labs index keeps the plain link rows.
assert.ok(existsSync(join(root, 'src/components/ProjectAccordion.astro')), 'homepage projects accordion component is missing');
const projectAccordion = read('src/components/ProjectAccordion.astro');
assert.match(index, /<ProjectAccordion\b/, 'homepage projects should render as an accordion');
assert.doesNotMatch(index, /<ProjectAccordion\b[^>]*\bopen=/, 'no row opens by itself on load: an open row looks already clicked');
assert.doesNotMatch(index, /<ProjectCard\b/, 'homepage should not use the plain project link rows');
assert.match(projectAccordion, /<details[^>]*\bname="projects"/, 'accordion rows must share one details name so only one opens at a time');
assert.match(projectAccordion, /<summary[\s\S]*project\.title[\s\S]*<\/summary>/, 'each accordion row summary should show the project title');
assert.doesNotMatch(projectAccordion, /\.acc\[open\]\s*\{[^}]*background/, 'an open row must not look pressed: the tint is only for hover, focus and touch press');
assert.match(projectAccordion, /\.acc\[open\]\s*\{[^}]*box-shadow:\s*inset 2px 0 0 var\(--accent\)/, 'an open row is marked by a thin accent line on its left edge');
assert.match(projectAccordion, /project\.summary/, 'open rows should show the real project summary');
assert.match(projectAccordion, /href=\{`\/labs\/\$\{project\.slug\}`\}/, 'each open row should link to its lab page');
assert.match(read('src/pages/labs/index.astro'), /<ProjectCard\b/, 'the labs index should keep the plain project link rows');

// Markers: section labels read as [ LABEL ], and no page draws small circle markers.
const ruleBody = (css, selector) => [...css.matchAll(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`, 'g'))].map((match) => match[1]).join('\n');
assert.match(ruleBody(globalCss, '.section-label::before'), /content:\s*["']\[["']/, 'section labels should open with a [ bracket');
assert.match(ruleBody(globalCss, '.section-label::after'), /content:\s*["']\]["']/, 'section labels should close with a ] bracket');
assert.doesNotMatch(ruleBody(globalCss, '.section-label::before'), /border-radius/, 'section label marker should not be a ring');
const dotMarkupFiles = sourceFiles.filter((file) => file.endsWith('.astro') && /class=["'][^"']*\b[a-z]+-dot\b/.test(read(file)));
assert.deepEqual(dotMarkupFiles, [], `circle dot markers still rendered in: ${dotMarkupFiles.join(', ')}`);
const ringMarkerFiles = sourceFiles.filter((file) => /(stack-tag|timeline-units[^{]*li)::before\s*\{[^}]*border-radius:\s*999px/.test(read(file)));
assert.deepEqual(ringMarkerFiles, [], `ring-shaped list markers still drawn in: ${ringMarkerFiles.join(', ')}`);

// Hero: a full-width particle wave behind the copy with a pause control, and a framed, numbered
// tag strip whose highlight steps through the tags. This is the one ambient exception in docs/MOTION.md.
assert.match(hero, /<div class="hero-wave">\s*<canvas aria-hidden="true"><\/canvas>/, 'hero needs the decorative wave canvas, hidden from screen readers');
assert.doesNotMatch(hero, /wave-switch|is-paused|--hit-/, 'the hero has no pause button or hidden click target');
assert.match(hero, /<script is:inline type="module" src="\/hero-wave\.js/, 'hero should load the wave script from public/');
assert.ok(existsSync(join(root, 'public/hero-wave.js')), 'public/hero-wave.js is missing');
const heroWave = read('public/hero-wave.js');
assert.match(heroWave, /prefers-reduced-motion: reduce/, 'the wave must stay still under reduced motion');
assert.match(heroWave, /visibilitychange/, 'the wave must stop while the tab is hidden');
assert.doesNotMatch(heroWave, /querySelector\('button'\)|--hit-/, 'the wave script must not look for a pause button');
assert.ok(statSync(join(root, 'public/hero-wave.js')).size <= 9 * 1024, 'the wave script must stay under 9 KB');
assert.doesNotMatch(heroWave, /fetch\(|XMLHttpRequest|eval\(|new Function/, 'the wave script must not load or run outside code');
assert.ok(existsSync(join(root, 'public/hero-wave.png')), 'the still wave image for no-script visitors is missing');
assert.match(hero, /@media \(scripting: none\)[\s\S]*hero-wave\.png/, 'only no-script visitors should download the still wave image');
assert.match(hero, /counter\(hero-tag, decimal-leading-zero\)/, 'hero tags should be numbered 01 to 04');
assert.match(hero, /animation:[^;]*var\(--motion-ambient\)/, 'the tag highlight must take its step from the --motion-ambient token');
// The highlight is one soft band of light that glides across the whole strip, 01 to 04, then rests; a hovered tag runs a quick glint.
assert.match(hero, /\)\)\}\s*<div class="tag-glide" aria-hidden="true"><\/div>\s*<\/div>/, 'the strip needs one decorative light layer after its tags');
assert.doesNotMatch(hero, /tag-beam|beam-(seq|draw|tip|fill|spin)/, 'the per-tag line is replaced by the strip glide');
assert.match(hero, /\.hero-tags \{[^}]*position:\s*relative/, 'the light layer is placed inside the strip');
assert.match(hero, /\.tag-glide \{[^}]*background:\s*var\(--tag-glide\)/, 'the light takes its look from the theme token');
assert.match(hero, /\.tag-glide \{[^}]*animation:\s*tag-glide calc\(var\(--motion-ambient\) \* 4\) var\(--motion-glide\) infinite/, 'one glide takes four ambient steps and eases in and out');
assert.match(hero, /@keyframes tag-glide \{\s*0% \{ transform: translateX\(-70%\) skewX\(-18deg\); \}\s*55%, 100% \{ transform: translateX\(70%\) skewX\(-18deg\); \}/, 'the light crosses the strip once, then rests off screen');
assert.match(hero, /@media \(hover: hover\)\s*\{\s*\.hero-tags > span:hover::after \{[^}]*animation:[^;]*var\(--motion-ambient\)/, 'a hovered tag runs a quick glint (pointer devices only)');
assert.match(hero, /\.hero-tags > span \{[^}]*overflow:\s*hidden/, 'the hover glint stays inside its tag');
assert.doesNotMatch(hero, /:hover[^{}]*\.tag-glide[^{}]*\{[^}]*animation/, 'hover must never change the strip glide animation, or it restarts mid-pass');
assert.match(hero, /prefers-reduced-motion:\s*reduce\)\s*\{\s*\.tag-glide,\s*\.hero-tags > span::after\s*\{\s*animation:\s*none/, 'the light must stop under reduced motion');
assert.match(hero, /prefers-reduced-motion:\s*reduce\)\s*\{[^@]*span:hover::after\s*\{\s*animation:\s*none/, 'a hovered tag must not glint under reduced motion: the hover rule outranks the plain reduced-motion rule');
assert.doesNotMatch(hero, /hero-tag-bar/, 'the old underline animation is replaced');
assert.match(tokenCss, /--tag-glide:[\s\S]*--tag-glide:[\s\S]*--tag-glide:/, 'the light needs dark, light and system-light tokens');
const lightGlides = [...tokenCss.matchAll(/--tag-glide:([^;]*);/g)].slice(1).map((match) => match[1]);
assert.equal(lightGlides.length, 2, 'light and system-light each need a glare token');
for (const glide of lightGlides) {
  assert.doesNotMatch(glide.replace(/rgba\((255, 255, 255|0, 0, 0), [\d.]+\)/g, ''), /rgba|rgb\(|#|color-mix|hsl/, 'the light theme glare adds no colour: white and grey only');
}
assert.doesNotMatch(tokenCss, /--beam-(tail|head)/, 'the old line colours are gone');
assert.match(tokenCss, /--motion-glide:\s*cubic-bezier\(0\.37, 0, 0\.63, 1\)/, 'the light eases in and out softly');
assert.match(tokenCss, /--motion-ambient:\s*0\.8s/, 'one hover glint takes 0.8 s, and one strip glide four of them');
assert.match(hero, /prefers-reduced-motion:\s*reduce[\s\S]*animation:\s*none/, 'the tag highlight must stop under reduced motion');
const heroKeyframes = [...hero.matchAll(/@keyframes[^{]*\{((?:[^{}]*\{[^}]*\})*)[^}]*\}/g)].map((match) => match[1]).join('\n');
assert.doesNotMatch(heroKeyframes, /\b(color|background|width|height|margin|gap):/, 'the ambient highlight animates transform and opacity only (docs/MOTION.md rule 3)');
assert.doesNotMatch(heroKeyframes, /var\(/, 'keyframe values must be plain numbers: a var() in a keyframe makes the motion jump instead of gliding');
assert.match(tokenCss, /--motion-ambient:/, 'tokens need the ambient motion step');
assert.match(read('docs/MOTION.md'), /Ambient exception/, 'docs/MOTION.md must document the hero ambient exception');

console.log('prototype checks passed');
