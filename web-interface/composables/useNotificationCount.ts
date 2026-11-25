import { useApolloClient } from "@vue/apollo-composable";
import { GetNotificationUnreadCountDocument } from "~/graphql/generated";

export function useNotificationCount() {
	const auth = useAuth();
	const { resolveClient } = useApolloClient();
	const state = useState<{ identity: string; count: number | null; version: number; committed: number }>(
		"notification-count",
		() => ({
			identity: "",
			count: null,
			version: 0,
			committed: 0,
		}),
	);
	const identity = computed(() =>
		auth.isAuthenticated.value && !auth.loading.value
			? JSON.stringify([auth.token.value, auth.user.value?.userId])
			: "",
	);

	watch(
		identity,
		(value) => {
			if (state.value.identity !== value) {
				const version = state.value.version + 1;
				state.value = { identity: value, count: null, version, committed: version };
			}
		},
		{ immediate: true, flush: "sync" },
	);

	function beginUpdate() {
		return { identity: identity.value, version: ++state.value.version };
	}

	function finishUpdate(request: { identity: string; version: number }, count: number) {
		if (request.identity && request.identity === identity.value && request.version >= state.value.committed) {
			state.value.count = count;
			state.value.committed = request.version;
		}
	}

	async function refreshCount() {
		if (!import.meta.client || !identity.value) return;
		const request = beginUpdate();
		try {
			const { data } = await resolveClient().query({
				query: GetNotificationUnreadCountDocument,
				fetchPolicy: "no-cache",
				context: { queryDeduplication: false },
			});
			finishUpdate(request, data.notificationUnreadCount);
		} catch {
			// The inbox provides an explicit retry and error state.
		}
	}

	return {
		identity,
		unreadCount: computed(() => (identity.value === state.value.identity ? state.value.count : null)),
		beginUpdate,
		finishUpdate,
		refreshCount,
	};
}
