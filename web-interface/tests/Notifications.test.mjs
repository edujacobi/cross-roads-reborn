import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { compileScript, parse } from "@vue/compiler-sfc";
import ts from "typescript";
import * as vue from "vue";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../pages/notifications.vue", import.meta.url), "utf8");
const { descriptor } = parse(source);
const script = compileScript(descriptor, { id: "notification-filter-test", inlineTemplate: true });
const code = ts.transpileModule(script.content.replaceAll("import.meta.client", "true"), {
	compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const types = { exports: {} };
new Function(
	"exports",
	ts.transpileModule(readFileSync(new URL("../../src/core/types/Notifications.ts", import.meta.url), "utf8"), {
		compilerOptions: { module: ts.ModuleKind.CommonJS },
	}).outputText,
)(types.exports);

function findComponent(node, name, matches = () => true) {
	if (!node || typeof node !== "object") return null;
	if ((node.type === name || node.type?.name === name) && matches(node)) return node;
	const children = Array.isArray(node.children)
		? node.children
		: Object.values(node.children ?? {}).flatMap((slot) => (typeof slot === "function" ? slot() : []));
	for (const child of children) {
		const component = findComponent(child, name, matches);
		if (component) return component;
	}
	return null;
}

async function createPage(t, { mutationSuccess = true, readAt = null } = {}) {
	const requests = [];
	const mutations = [];
	const toasts = [];
	const mutationResult = { success: mutationSuccess, unreadCount: 0 };
	const entry = { id: "1", type: 0, body: "Sample", createdAt: new Date().toISOString(), readAt };
	const page = vue.ref(3);
	const scope = vue.effectScope();
	t.after(() => scope.stop());
	const component = { exports: {} };
	const localRequire = (id) => {
		if (id === "vue") return { ...require(id), resolveComponent: (name) => name };
		if (id === "@vue/apollo-composable") {
			return {
				useApolloClient: () => ({
					resolveClient: () => ({
						query: ({ variables }) => {
							requests.push(variables);
							return Promise.resolve({ data: { myNotifications: { entries: [entry], total: 100, unreadCount: 7 } } });
						},
						mutate: (options) => {
							mutations.push(options);
							if (mutationSuccess) entry.readAt = new Date().toISOString();
							return Promise.resolve({
								data: { markNotificationRead: mutationResult, markAllNotificationsRead: mutationResult },
							});
						},
					}),
				}),
			};
		}
		if (id.endsWith(".vue")) return { default: { name: id.split("/").at(-1).slice(0, -4) } };
		return types.exports;
	};
	const globals = {
		ref: vue.ref,
		computed: vue.computed,
		watch: vue.watch,
		definePageMeta: () => undefined,
		useHead: () => undefined,
		useToast: () => ({ showToast: (toast) => toasts.push(toast) }),
		useNotificationCount: () => ({
			identity: vue.ref("owner"),
			unreadCount: vue.ref(7),
			beginUpdate: () => undefined,
			finishUpdate: () => undefined,
		}),
		useDateFormat: () => ({ relative: () => "" }),
		usePagination: () => ({
			page,
			pageSize: vue.ref(25),
			offset: vue.computed(() => (page.value - 1) * 25),
		}),
	};
	new Function("require", "module", "exports", ...Object.keys(globals), code)(
		localRequire,
		component,
		component.exports,
		...Object.values(globals),
	);
	const render = scope.run(() => component.exports.default.setup({}, { expose: () => undefined }));
	await vue.nextTick();
	requests.length = 0;
	const row = () => findComponent(render({}, []), "button", (node) => node.props.class === "notifications-page__row");
	return {
		page,
		requests,
		mutations,
		toasts,
		row,
		selector: () => findComponent(render({}, []), "BaseSelector"),
		markAll: () => findComponent(render({}, []), "BaseButton").props.onClick(),
		markOne: () => row().props.onClick(),
	};
}

test("selecting a notification type immediately requests the first page once", async (t) => {
	const { page, requests, selector } = await createPage(t);
	selector().props["onUpdate:modelValue"]("2");
	await vue.nextTick();
	assert.equal(page.value, 1);
	assert.deepEqual(requests, [{ limit: 25, offset: 0, type: 2 }]);
	assert.equal(selector().props["model-value"], "2");
});

test("selection distinguishes Other from all notification types", async (t) => {
	const { requests, selector } = await createPage(t);
	for (const [value, type] of [
		["0", 0],
		["", null],
	]) {
		requests.length = 0;
		selector().props["onUpdate:modelValue"](value);
		await vue.nextTick();
		assert.deepEqual(requests, [{ limit: 25, offset: 0, type }]);
		assert.equal(selector().props["model-value"], value);
	}
});

test("broadened categories retain their numeric filters", async (t) => {
	const { requests, selector } = await createPage(t);
	for (const [label, value] of [
		["Roubos", "3"],
		["Espancamentos", "9"],
		["Cassino", "10"],
		["Gangue", "11"],
	]) {
		assert.ok(selector().props.options.some((option) => option.label === label && option.value === value));
		requests.length = 0;
		selector().props["onUpdate:modelValue"](value);
		await vue.nextTick();
		assert.deepEqual(requests, [{ limit: 25, offset: 0, type: Number(value) }]);
	}
});

for (const [action, message] of [
	["markOne", "Notificação marcada como lida."],
	["markAll", "Notificações marcadas como lidas."],
]) {
	test(`${action} shows success feedback through toast and refreshes history`, async (t) => {
		const state = await createPage(t);
		await state[action]();
		assert.deepEqual(state.toasts, [{ text: message, variant: "success" }]);
		assert.equal(state.requests.length, 1);
	});
}

test("clicking an unread row marks that notification and disables it after refresh", async (t) => {
	const state = await createPage(t);
	assert.equal(state.row().props.type, "button");
	assert.equal(state.row().props.disabled, false);
	assert.equal(state.row().props["aria-labelledby"], "notification-1");
	await state.markOne();
	assert.deepEqual(state.mutations[0].variables, { id: "1" });
	assert.equal(state.row().props.disabled, true);
});

test("read rows are not actionable", async (t) => {
	const state = await createPage(t, { readAt: new Date().toISOString() });
	assert.equal(state.row().props.disabled, true);
	assert.equal(state.mutations.length, 0);
});

test("pending row actions disable activation and prevent duplicate mutations", async (t) => {
	const state = await createPage(t);
	const marking = state.markOne();
	assert.equal(state.row().props.disabled, true);
	assert.equal(state.row().props["aria-busy"], true);
	await state.markOne();
	await marking;
	assert.equal(state.mutations.length, 1);
});

test("a failed row action displays error feedback and allows retry", async (t) => {
	const state = await createPage(t, { mutationSuccess: false });
	await state.markOne();
	assert.deepEqual(state.toasts, [
		{
			text: "Não foi possível marcar as notificações como lidas. Tente novamente.",
			variant: "error",
		},
	]);
	assert.equal(state.row().props.disabled, false);
});
