<script
	setup
	lang="ts"
>
import { useApolloClient } from "@vue/apollo-composable";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseModal from "~/components/ui/BaseModal.vue";
import { useMoneyFormat } from "~/composables/useMoneyFormat";
import { useToast } from "~/composables/useToast";
import { imagePaths } from "~/constants/imagePaths";
import { MyGangInvitesDocument, type MyGangInvitesQuery, RespondToGangInviteDocument } from "~/graphql/generated";
import { getErrorMessage } from "~/utils/getErrorMessage";

type GangInvite = MyGangInvitesQuery["myGangInvites"][number];

const props = defineProps<{ preview?: boolean }>();
const emit = defineEmits<{ close: [] }>();
const auth = useAuth();
const { resolveClient } = useApolloClient();
const { formatMoney } = useMoneyFormat();
const { showToast } = useToast();
const mockInvite: GangInvite = {
	notificationId: "preview",
	gangId: "preview",
	gangName: "Os Corvos",
	gangAcronym: "COR",
	joinCost: 25_000,
};
const identity = computed(() =>
	auth.isAuthenticated.value && !auth.loading.value
		? JSON.stringify([auth.token.value, auth.user.value?.userId])
		: "",
);
const invite = ref<GangInvite | null>(props.preview ? mockInvite : null);
const responding = ref(false);
let pollTimer: ReturnType<typeof setInterval> | undefined;
let loading = false;
let queryErrorNotified = false;

async function loadInvites() {
	const owner = identity.value;
	if (props.preview || !import.meta.client || !owner || loading) return;

	loading = true;
	try {
		const { data } = await resolveClient().query({
			query: MyGangInvitesDocument,
			fetchPolicy: "no-cache",
			context: { queryDeduplication: false },
		});
		if (owner !== identity.value) return;
		invite.value = data.myGangInvites.find(item => item.notificationId === invite.value?.notificationId)
			?? data.myGangInvites[0]
			?? null;
		queryErrorNotified = false;
	}
	catch (error) {
		if (owner === identity.value && !queryErrorNotified) {
			showToast({
				variant: "error",
				text: `Não foi possível verificar convites de gangue: ${getErrorMessage(error, "Tente novamente.")}`,
			});
			queryErrorNotified = true;
		}
	}
	finally {
		loading = false;
	}
}

async function respondToInvite(accept: boolean) {
	const currentInvite = invite.value;
	const owner = identity.value;
	if (!currentInvite || responding.value || (!props.preview && !owner)) return;

	if (props.preview) {
		invite.value = null;
		showToast({ text: "Prévia visual: nenhuma resposta foi enviada.", variant: "neutral" });
		emit("close");
		return;
	}

	responding.value = true;
	try {
		const response = await resolveClient().mutate({
			mutation: RespondToGangInviteDocument,
			variables: { notificationId: currentInvite.notificationId, accept },
			fetchPolicy: "no-cache",
		});
		if (owner !== identity.value) return;

		const result = response?.data?.respondToGangInvite;
		if (!result?.success) {
			invite.value = null;
			showToast({ variant: "error", text: result?.message ?? "Não foi possível responder ao convite." });
		}
		else {
			invite.value = null;
			showToast({ variant: "success", text: result.message });
		}
		void loadInvites();
	}
	catch (error) {
		if (owner === identity.value) {
			showToast({
				variant: "error",
				text: `Não foi possível responder ao convite: ${getErrorMessage(error, "Tente novamente.")}`,
			});
		}
	}
	finally {
		if (owner === identity.value) responding.value = false;
	}
}

watch(
	identity,
	(owner) => {
		if (props.preview) return;
		invite.value = null;
		responding.value = false;
		queryErrorNotified = false;
		if (pollTimer) clearInterval(pollTimer);
		pollTimer = undefined;
		if (!owner || !import.meta.client) return;

		void loadInvites();
		pollTimer = setInterval(() => void loadInvites(), 10_000);
	},
	{ immediate: true },
);

onBeforeUnmount(() => {
	if (pollTimer) clearInterval(pollTimer);
});
</script>

<template>
	<BaseModal
		:open="!!invite"
		title="Convite para gangue"
		:description="preview ? 'Prévia visual: nenhuma resposta será enviada.' : 'Uma gangue quer que você faça parte do grupo.'"
		:icon="imagePaths.situations.gangAction"
		:dismissible="false"
	>
		<div
			v-if="invite"
			class="gang-invite"
			:aria-busy="responding"
		>
			<p>
				Você recebeu um convite para entrar em
				<strong>{{ invite.gangName }} [{{ invite.gangAcronym }}]</strong>.
			</p>
			<p class="gang-invite__cost">
				Custo para entrar: <strong>{{ formatMoney(invite.joinCost) }}</strong>
			</p>
			<p class="gang-invite__expiry">Responda em até três minutos.</p>
		</div>

		<template #footer>
			<BaseButton
				variant="secondary"
				:disabled="responding"
				@click="respondToInvite(false)"
			>
				{{ responding ? "Aguarde..." : "Recusar" }}
			</BaseButton>
			<BaseButton
				variant="success"
				:disabled="responding"
				@click="respondToInvite(true)"
			>
				{{ responding ? "Aguarde..." : "Aceitar" }}
			</BaseButton>
		</template>
	</BaseModal>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;

.gang-invite {
	display: flex;
	flex-direction: column;
	gap: $spacing-sm;

	p {
		margin: 0;
		color: $text-secondary;
	}

	strong {
		color: $text-primary;
	}

	&__cost {
		font-size: $font-size-14;
	}

	&__expiry {
		font-size: $font-size-12;
	}
}
</style>
