import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const requiredText = (value, field) => {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${field} must be a non-empty string`);
    }
    return value.trim();
};

const color = (value, field) => {
    if (!/^#[0-9a-f]{6}$/i.test(value ?? "")) {
        throw new Error(`${field} must be a six-digit hex color`);
    }
    return value;
};

const escapeHtml = (value) =>
    value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

export async function buildMuseum(configPath, outputPath) {
    const absoluteConfig = resolve(configPath);
    const root = dirname(absoluteConfig);
    const absoluteOutput = resolve(outputPath);
    const outputDirectory = dirname(absoluteOutput);
    const museum = JSON.parse(await readFile(absoluteConfig, "utf8"));
    const title = requiredText(museum.title, "title");
    const subtitle = requiredText(museum.subtitle, "subtitle");
    const intro = requiredText(museum.intro, "intro");
    if (!Array.isArray(museum.exhibits) || museum.exhibits.length < 3 || museum.exhibits.length > 6) {
        throw new Error("exhibits must contain between 3 and 6 items");
    }

    const exhibits = await Promise.all(
        museum.exhibits.map(async (exhibit, index) => {
            const image = requiredText(exhibit.image, `exhibits[${index}].image`).replaceAll("\\", "/");
            if (isAbsolute(image) || /^[a-z]:/i.test(image)) {
                throw new Error(`exhibits[${index}].image must be a relative path`);
            }
            const absoluteImage = resolve(root, image);
            const relativeImage = relative(root, absoluteImage);
            if (relativeImage === ".." || relativeImage.startsWith(`..${sep}`) || isAbsolute(relativeImage)) {
                throw new Error(`exhibits[${index}].image must stay inside the museum folder`);
            }
            if (!(await stat(absoluteImage)).isFile()) {
                throw new Error(`exhibits[${index}].image must point to a file`);
            }
            const imageFromOutput = relative(outputDirectory, absoluteImage);
            if (isAbsolute(imageFromOutput)) {
                throw new Error("The museum output must be on the same drive as its images");
            }
            return {
                title: requiredText(exhibit.title, `exhibits[${index}].title`),
                date: requiredText(exhibit.date, `exhibits[${index}].date`),
                label: requiredText(exhibit.label, `exhibits[${index}].label`),
                image: imageFromOutput.split(sep).map(encodeURIComponent).join("/"),
                alt: requiredText(exhibit.alt, `exhibits[${index}].alt`),
            };
        }),
    );

    const palette = {
        paper: color(museum.palette?.paper, "palette.paper"),
        ink: color(museum.palette?.ink, "palette.ink"),
        accent: color(museum.palette?.accent, "palette.accent"),
    };
    const data = JSON.stringify(exhibits).replaceAll("<", "\\u003c");
    const navigation = exhibits
        .map(
            (exhibit, index) =>
                `<button class="ticket" type="button" data-index="${index}" aria-current="${index === 0}"><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtml(exhibit.title)}</button>`,
        )
        .join("");

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${palette.paper}">
<title>${escapeHtml(title)}</title>
<style>
:root{--paper:${palette.paper};--ink:${palette.ink};--accent:${palette.accent};--line:color-mix(in srgb,var(--ink) 25%,transparent);font-family:Georgia,"Times New Roman",serif;color:var(--ink);background:var(--paper)}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 15% 10%,color-mix(in srgb,var(--accent) 12%,transparent),transparent 35%),var(--paper)}button{font:inherit;color:inherit}.shell{width:min(1380px,100%);margin:auto;padding:clamp(18px,4vw,64px)}header{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,520px);gap:clamp(24px,7vw,110px);align-items:end;border-bottom:1px solid var(--line);padding-bottom:clamp(22px,4vw,48px)}.kicker{font:700 .72rem/1.2 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}h1{font-size:clamp(3rem,9vw,8rem);font-weight:500;letter-spacing:-.065em;line-height:.78;margin:.28em 0 0;max-width:9ch}.intro{font-size:clamp(1rem,1.6vw,1.3rem);line-height:1.55;margin:0}.intro strong{display:block;font:600 clamp(1.2rem,2vw,2rem)/1.15 system-ui,sans-serif;margin-bottom:18px}.museum{display:grid;grid-template-columns:minmax(210px,280px) minmax(0,1fr);gap:clamp(24px,5vw,80px);padding-top:clamp(26px,5vw,68px)}nav{display:flex;flex-direction:column;align-items:stretch}.ticket{display:grid;grid-template-columns:3ch 1fr;text-align:left;gap:12px;border:0;border-top:1px solid var(--line);background:transparent;padding:18px 6px;cursor:pointer;transition:padding .2s,color .2s}.ticket:last-child{border-bottom:1px solid var(--line)}.ticket span{font:700 .7rem/1.6 system-ui,sans-serif;color:var(--accent)}.ticket[aria-current=true]{padding-left:18px;color:var(--accent)}.stage{min-width:0}.frame{position:relative;overflow:hidden;background:#111;box-shadow:0 20px 60px color-mix(in srgb,var(--ink) 25%,transparent);aspect-ratio:5/3}.frame img{display:block;width:100%;height:100%;object-fit:cover;transition:opacity .25s,transform .7s}.frame::after{content:"";position:absolute;inset:0;border:1px solid color-mix(in srgb,var(--paper) 40%,transparent);pointer-events:none}.caption{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,.8fr);gap:28px;padding-top:24px}.caption h2{font-size:clamp(2rem,4vw,4.5rem);font-weight:500;line-height:.95;letter-spacing:-.045em;margin:0}.caption p{font-size:1.05rem;line-height:1.6;margin:0}.date{font:700 .72rem/1.4 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin-bottom:12px!important}.controls{display:flex;gap:10px;justify-content:flex-end;margin-top:24px}.controls button{width:48px;height:48px;border:1px solid var(--line);border-radius:50%;background:transparent;cursor:pointer}.controls button:hover,.controls button:focus-visible{background:var(--ink);color:var(--paper);outline:none}.credit{margin-top:70px;padding-top:18px;border-top:1px solid var(--line);font:600 .72rem/1.5 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}.credit a{color:inherit}.fade{opacity:.2!important;transform:scale(1.015)}@media(max-width:760px){header,.museum,.caption{grid-template-columns:1fr}.museum{gap:28px}nav{flex-direction:row;overflow-x:auto}.ticket{min-width:190px;border-bottom:1px solid var(--line)}h1{font-size:clamp(3.6rem,20vw,6.5rem)}.caption{gap:14px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}
</style>
</head>
<body>
<main class="shell">
<header><div><div class="kicker">Polli Pocket Museum</div><h1>${escapeHtml(title)}</h1></div><p class="intro"><strong>${escapeHtml(subtitle)}</strong>${escapeHtml(intro)}</p></header>
<div class="museum"><nav aria-label="Exhibits">${navigation}</nav><section class="stage" aria-live="polite"><div class="frame"><img id="art" src="${escapeHtml(exhibits[0].image)}" alt="${escapeHtml(exhibits[0].alt)}"></div><div class="caption"><div><p class="date" id="date">${escapeHtml(exhibits[0].date)}</p><h2 id="name">${escapeHtml(exhibits[0].title)}</h2></div><p id="label">${escapeHtml(exhibits[0].label)}</p></div><div class="controls"><button id="previous" type="button" aria-label="Previous exhibit">←</button><button id="next" type="button" aria-label="Next exhibit">→</button></div></section></div>
<footer class="credit">Images and curation made with <a href="https://pollinations.ai" target="_blank" rel="noreferrer">Pollinations.ai</a></footer>
</main>
<script id="museum-data" type="application/json">${data}</script>
<script>
const exhibits=JSON.parse(document.getElementById("museum-data").textContent);let current=0;const art=document.getElementById("art"),name=document.getElementById("name"),date=document.getElementById("date"),label=document.getElementById("label"),tickets=[...document.querySelectorAll(".ticket")];function show(index){current=(index+exhibits.length)%exhibits.length;const item=exhibits[current];art.classList.add("fade");setTimeout(()=>{art.src=item.image;art.alt=item.alt;name.textContent=item.title;date.textContent=item.date;label.textContent=item.label;tickets.forEach((ticket,i)=>ticket.setAttribute("aria-current",String(i===current)));art.classList.remove("fade")},120)}tickets.forEach((ticket,index)=>ticket.addEventListener("click",()=>show(index)));document.getElementById("previous").addEventListener("click",()=>show(current-1));document.getElementById("next").addEventListener("click",()=>show(current+1));addEventListener("keydown",event=>{if(event.key==="ArrowLeft")show(current-1);if(event.key==="ArrowRight")show(current+1)});
</script>
</body>
</html>`;

    await mkdir(outputDirectory, { recursive: true });
    await writeFile(absoluteOutput, html);
    return { exhibits: exhibits.length, output: absoluteOutput };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [, , configPath, outputPath = "index.html"] = process.argv;
    if (!configPath) {
        console.error("Usage: node build-museum.mjs <museum.json> [index.html]");
        process.exitCode = 1;
    } else {
        buildMuseum(configPath, outputPath)
            .then(({ exhibits, output }) => console.log(`Built ${exhibits} exhibits: ${output}`))
            .catch((error) => {
                console.error(error.message);
                process.exitCode = 1;
            });
    }
}
