import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { compile, computed, createRenderer, createSSRApp, h, nextTick, ref, watch } from "vue";
import { renderToString } from "vue/server-renderer";

const source = readFileSync(new URL("../pages/gangs/[id].vue", import.meta.url), "utf8");
const startButton = source.match(/<BaseButton\s+v-else-if="gang\.base && gang\.canViewShipmentInfo && gang\.canImport"[\s\S]*?<\/BaseButton>/)?.[0]
	?.replace('v-else-if="gang.base && gang.canViewShipmentInfo && gang.canImport"', 'v-if="gang.base && gang.canViewShipmentInfo && gang.canImport"');
const modal = source.match(/<BaseModal\s+v-model:open="isImportStartConfirmationOpen"[\s\S]*?<\/BaseModal>/)?.[0];
if (!startButton || !modal) throw new Error("Shipment confirmation controls not found.");
const render = compile(`<div>${startButton}${modal}</div>`);

function makeNode(type) {
	return { type, props: {}, children: [], parent: null, text: "" };
}
const renderer = createRenderer({
	createElement: makeNode,
	createText: (text) => ({ ...makeNode("text"), text }),
	createComment: (text) => ({ ...makeNode("comment"), text }),
	setText: (node, text) => { node.text = text; },
	setElementText: (node, text) => { node.text = text; },
	patchProp: (node, key, _old, value) => { node.props[key] = value; },
	insert: (node, parent, anchor) => {
		node.parent = parent;
		const index = parent.children.indexOf(anchor);
		parent.children.splice(index < 0 ? parent.children.length : index, 0, node);
	},
	remove: (node) => {
		if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1);
	},
	parentNode: (node) => node.parent,
	nextSibling: () => null,
});

function find(node, predicate) {
	if (predicate(node)) return node;
	for (const child of node.children) {
		const match = find(child, predicate);
		if (match) return match;
	}
}

function button(root, label) {
	return find(root, node => node.type === "button" && (node.text.trim() === label || node.children.some(child => child.text.trim() === label)));
}

test("starting a shipment requires confirmation and can be cancelled", async () => {
	const root = makeNode("root");
	const open = ref(false);
	let starts = 0;
	const app = renderer.createApp({
		setup: () => ({
			gang: { base: {}, canViewShipmentInfo: true, canImport: true, canStartImport: true, importCost: 500_000, importSuccessChance: 0.6 },
			startingImport: false,
			isImportStartConfirmationOpen: open,
			startGangShipmentImport: () => { starts++; },
			formatMoney: (amount) => String(amount),
		}),
		render,
	});
	app.component("BaseButton", { render() { return h("button", this.$attrs, this.$slots.default?.()); } });
	app.component("BaseModal", {
		props: ["open", "title", "dismissible"],
		render() { return this.open ? h("dialog", [this.$slots.default?.(), this.$slots.footer?.()]) : null; },
	});
	app.mount(root);

	button(root, "Iniciar importação").props.onClick();
	await nextTick();
	assert.equal(starts, 0);
	assert.ok(find(root, node => node.type === "dialog"));
	assert.ok(find(root, node => node.text.includes("500000") && node.text.includes("60%")));
	button(root, "Voltar").props.onClick();
	await nextTick();
	assert.equal(starts, 0);
	assert.equal(find(root, node => node.type === "dialog"), undefined);

	button(root, "Iniciar importação").props.onClick();
	await nextTick();
	button(root, "Confirmar importação").props.onClick();
	assert.equal(starts, 1);
	app.unmount();
});

test("cooldown expiry refreshes shipment eligibility", async () => {
	const cooldownCode = source.match(/const importCooldownActive = computed\([\s\S]*?\n\}\);/)?.[0];
	if (!cooldownCode) throw new Error("Shipment cooldown watcher not found.");
	const gang = ref({ importCooldownEndsAt: "2026-01-01T06:00:00Z" });
	const importProgressTime = ref(Date.parse("2026-01-01T05:59:59Z"));
	let refreshes = 0;
	const importCooldownActive = new Function(
		"computed", "watch", "gang", "importProgressTime", "refetch", "showToast",
		`${ts.transpile(cooldownCode)}\nreturn importCooldownActive;`,
	)(computed, watch, gang, importProgressTime, () => { refreshes++; return Promise.resolve(); }, () => assert.fail("Unexpected refresh error"));

	assert.equal(importCooldownActive.value, true);
	importProgressTime.value += 1_000;
	await nextTick();
	assert.equal(importCooldownActive.value, false);
	assert.equal(refreshes, 1);
});

test("shipment status shows the cooldown rather than a generic unavailable message", async () => {
	const ready = source.match(/<div\s+v-else\s+class="gang-import gang-import__ready"[\s\S]*?<\/div>/)?.[0]
		?.replace("v-else", "");
	if (!ready) throw new Error("Shipment status not found.");
	const app = createSSRApp({
		setup: () => ({
			gang: { importCost: 500_000, importSuccessChance: 0.6, importCooldownEndsAt: "2026-01-01T06:00:00Z", canImport: true, canStartImport: false },
			importCooldownActive: true,
			formatMoney: () => "Cr$ 500.000",
			relative: () => "em 3 horas",
			longDateTime: () => "1 de janeiro, 03:00",
		}),
		render: compile(ready),
	});
	const html = await renderToString(app);
	assert.match(html, /Próxima importação em 3 horas/);
	assert.match(html, /1 de janeiro, 03:00/);
	assert.doesNotMatch(html, /Importação indisponível no momento/);
});
