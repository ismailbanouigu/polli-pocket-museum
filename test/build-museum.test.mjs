import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildMuseum } from "../scripts/build-museum.mjs";

const museum = (image) => ({
    title: "Tiny <Museum>",
    subtitle: "Three impossible objects",
    intro: "A short collection.",
    palette: { paper: "#f4efe4", ink: "#171512", accent: "#b54a32" },
    exhibits: [1, 2, 3].map((number) => ({
        title: `Object ${number}`,
        date: "Tomorrow",
        label: "A label with enough meaning.",
        image,
        alt: "A geometric object on a table.",
    })),
});

test("builds an escaped, keyboard-navigable museum", async () => {
    const root = await mkdtemp(join(tmpdir(), "pocket-museum-"));
    await writeFile(join(root, "art.png"), "image");
    await writeFile(join(root, "museum.json"), JSON.stringify(museum("art.png")));
    const output = join(root, "index.html");
    const result = await buildMuseum(join(root, "museum.json"), output);
    const html = await readFile(output, "utf8");
    assert.equal(result.exhibits, 3);
    assert.match(html, /Tiny &lt;Museum&gt;/);
    assert.match(html, /ArrowRight/);
    assert.match(html, /Made with|made with/);
    assert.doesNotMatch(html, /<h1>Tiny <Museum>/);
});

test("rejects collections outside the three-to-six exhibit contract", async () => {
    const root = await mkdtemp(join(tmpdir(), "pocket-museum-"));
    await writeFile(join(root, "art.png"), "image");
    const invalid = museum("art.png");
    invalid.exhibits = invalid.exhibits.slice(0, 2);
    await writeFile(join(root, "museum.json"), JSON.stringify(invalid));
    await assert.rejects(
        buildMuseum(join(root, "museum.json"), join(root, "index.html")),
        /between 3 and 6/,
    );
});

test("resolves image URLs relative to the generated HTML", async () => {
    const root = await mkdtemp(join(tmpdir(), "pocket-museum-"));
    const assets = join(root, "assets");
    await mkdir(assets);
    const image = join(assets, "plate #1.png");
    await writeFile(image, "image");
    const config = join(root, "museum.json");
    await writeFile(config, JSON.stringify(museum("assets\\plate #1.png")));

    const output = join(root, "view", "index.html");
    await buildMuseum(config, output);
    const html = await readFile(output, "utf8");
    const src = html.match(/<img id="art" src="([^"]+)"/)?.[1];
    assert.equal(src, "../assets/plate%20%231.png");
    assert.equal(fileURLToPath(new URL(src, pathToFileURL(output))), image);
});
