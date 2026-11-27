import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createSSRApp, h } from "vue";
import { compile } from "vue";
import { renderToString } from "vue/server-renderer";

const source = readFileSync(new URL("../pages/gangs/[id].vue", import.meta.url), "utf8");
const template = source.match(/<fieldset class="gang-base-options">[\s\S]*?<\/fieldset>/)?.[0];
if (!template) throw new Error("Gang base options not found.");
const render = compile(template);

function renderOptions(selectedBaseId, buyingBase = false) {
	const app = createSSRApp({
		setup: () => ({
			gang: {
				money: 2_000_000,
				baseCost: 1_000_000,
				base: null,
				availableBases: [
					{ id: 1, name: "Aeroporto", description: "Descrição", modifierAttack: 1 },
					{ id: 2, name: "Bunker", description: "Descrição", modifierDefense: 1 },
				],
			},
			selectedBaseId,
			buyingBase,
			getGangBaseImageUrl: () => "/base.png",
		}),
		render,
	});
	app.component("NuxtImg", { render: () => h("img", { alt: "" }) });
	return renderToString(app);
}

test("base options expose radio selection and mark only the selected card", async () => {
	const html = await renderOptions(2);
	assert.match(html, /for="gang-base-2" class="gang-base-option gang-base-option--selected"/);
	assert.match(html, /id="gang-base-2"[^>]*type="radio"[^>]*checked/);
	assert.doesNotMatch(html, /for="gang-base-1" class="gang-base-option gang-base-option--selected"/);
	assert.doesNotMatch(html, /Selecionar/);
});

test("base options cannot be changed while purchasing", async () => {
	const html = await renderOptions(1, true);
	assert.equal((html.match(/ disabled/g) ?? []).length, 2);
});

test("clearing the selection removes the selected border and checked state", async () => {
	const html = await renderOptions(null);
	assert.doesNotMatch(html, /gang-base-option--selected| checked/);
});
