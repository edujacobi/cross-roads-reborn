import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

test("invite polling logs failures without a toast and retries successfully", async () => {
	const source = readFileSync(new URL("../components/GangInvitePrompt.vue", import.meta.url), "utf8");
	const loadInvites = source.match(/async function loadInvites\(\) \{[\s\S]*?\n\}\r?\n\r?\nasync function respondToInvite/)?.[0]
		.replace(/\r?\n\r?\nasync function respondToInvite$/, "")
		.replace("import.meta.client", "true");
	assert.ok(loadInvites);

	const error = new Error("Failed to fetch");
	const warnings = [];
	const toasts = [];
	const invite = { value: null };
	let fail = true;
	const query = () => fail
		? Promise.reject(error)
		: Promise.resolve({ data: { myGangInvites: [{ notificationId: "invite" }] } });
	const load = new Function(
		"identity", "props", "resolveClient", "MyGangInvitesDocument", "invite", "console", "showToast",
		`let loading = false; let queryErrorLogged = false; ${ts.transpile(loadInvites)}; return loadInvites;`,
	)(
		{ value: "owner" }, {}, () => ({ query }), {}, invite,
		{ warn: (...args) => warnings.push(args) }, (...args) => toasts.push(args),
	);

	await load();
	await load();
	assert.deepEqual(warnings, [["Failed to check gang invites:", error]]);
	assert.deepEqual(toasts, []);

	fail = false;
	await load();
	assert.equal(invite.value.notificationId, "invite");
	fail = true;
	await load();
	assert.equal(warnings.length, 2);
	assert.deepEqual(toasts, []);
});
