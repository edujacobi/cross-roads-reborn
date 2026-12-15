<script
	setup
	lang="ts"
>
import { CircleUserRound } from "@lucide/vue";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import AttackIcon from "~/components/icons/AttackIcon.vue";
import SpecialShopIcon from "~/components/icons/SpecialShopIcon.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseInput from "~/components/ui/BaseInput.vue";
import BaseModal from "~/components/ui/BaseModal.vue";
import BaseToggleMenu from "~/components/ui/BaseToggleMenu.vue";
import { useAuth } from "~/composables/useAuth";
import { useMoneyFormat } from "~/composables/useMoneyFormat";
import { imagePaths } from "~/constants/imagePaths";
import {
	FriendRequestAction,
	GetAlmsStatusDocument,
	GetMyFriendshipsDocument,
	GetUserSelfActionsDocument,
	GetVipGiftOptionsDocument,
	GiftVipDocument,
	GiveAlmsDocument,
	RemoveFriendshipDocument,
	ResolveFriendRequestDocument,
	SendFriendRequestDocument,
	StartBeatUpDocument,
	StartUserRobberyDocument,
} from "~/graphql/generated";
import { ItemId } from "../../../src/core/types/Ids";

const props = defineProps<{ userId: string }>();

const emit = defineEmits<{
	feedback: [type: "success" | "error", message: string];
	refresh: [];
}>();

const isMenuOpen = ref(false);
const giftDialogOpen = ref(false);
const duelAction = ref<"beatUp" | "userRobbery" | null>(null);
const useGrenade = ref(false);
const vipDays = ref(7);
const auth = useAuth();
const { formatMoney, formatPlain } = useMoneyFormat();
const isOtherUser = computed(() => !!auth.user.value && auth.user.value.userId !== props.userId);
const {
	result: friendshipsResult,
	loading: friendshipsLoading,
	error: friendshipsError,
	refetch: refetchFriendships,
} = useQuery(
	GetMyFriendshipsDocument,
	{},
	{
		enabled: computed(() => isOtherUser.value && Boolean(auth.user.value?.isVip)),
		fetchPolicy: "cache-and-network",
	},
);
const friendships = computed(() => friendshipsResult.value?.myFriendships);
const acceptedFriendship = computed(
	() => friendships.value?.friends.find(({ userId }) => userId === props.userId) ?? null,
);
const incomingFriendRequest = computed(
	() => friendships.value?.incoming.find(({ userId }) => userId === props.userId) ?? null,
);
const outgoingFriendRequest = computed(
	() => friendships.value?.outgoing.find(({ userId }) => userId === props.userId) ?? null,
);
const friendshipActionLabel = computed(() => {
	if (friendshipsError.value) return "Amizades indisponíveis";
	if (friendshipsLoading.value && !friendships.value) return "Carregando amizade...";
	if (acceptedFriendship.value) return "Desfazer amizade";
	if (incomingFriendRequest.value) return "Aceitar amizade";
	if (outgoingFriendRequest.value) return "Solicitação enviada";
	return "Fazer amizade";
});
const { mutate: sendFriendRequest, loading: sendingFriendRequest } = useMutation(SendFriendRequestDocument);
const { mutate: resolveFriendRequest, loading: resolvingFriendRequest } = useMutation(ResolveFriendRequestDocument);
const { mutate: removeFriendship, loading: removingFriendship } = useMutation(RemoveFriendshipDocument);
const friendshipActionLoading = computed(
	() => sendingFriendRequest.value || resolvingFriendRequest.value || removingFriendship.value,
);
const unfriendDialogOpen = ref(false);
const {
	result: selfActionsResult,
	loading: selfActionsLoading,
	error: selfActionsError,
	refetch: refetchSelfActions,
} = useQuery(GetUserSelfActionsDocument, () => ({ id: auth.user.value?.userId ?? "" }), {
	enabled: isOtherUser,
	fetchPolicy: "network-only",
});
const automaticGrenade = computed(() => selfActionsResult.value?.user?.automaticGrenade ?? false);
const grenadeCount = computed(
	() => selfActionsResult.value?.user?.items.find(({ id }) => id === ItemId.Grenade)?.quantity ?? 0,
);
const { mutate: startBeatUp, loading: startingBeatUp } = useMutation(StartBeatUpDocument);
const { mutate: startUserRobbery, loading: startingUserRobbery } = useMutation(StartUserRobberyDocument);
const startingDuel = computed(() => startingBeatUp.value || startingUserRobbery.value);
const {
	result: giftOptionsResult,
	loading: giftOptionsLoading,
	error: giftOptionsError,
	refetch: refetchGiftOptions,
} = useQuery(GetVipGiftOptionsDocument, () => ({ giverId: auth.user.value?.userId ?? "", receiverId: props.userId }), {
	enabled: isOtherUser,
	fetchPolicy: "cache-and-network",
});
const giftOptions = computed(() => giftOptionsResult.value);
const minimumDays = computed(() => giftOptions.value?.specialShop.vipMinimumDays ?? 7);
const giftPrice = computed(() => vipDays.value * (giftOptions.value?.specialShop.vipPricePerDay ?? 0));
const specialCoins = computed(() => giftOptions.value?.giver?.specialCoin ?? 0);
const { mutate: giftVip, loading: giftVipLoading } = useMutation(GiftVipDocument);
const canGiftVip = computed(
	() =>
		isOtherUser.value &&
		!!giftOptions.value?.giver &&
		!!giftOptions.value?.receiver &&
		!giftOptions.value.receiver.vipEternal &&
		!giftOptionsLoading.value &&
		!giftOptionsError.value &&
		!giftVipLoading.value &&
		Number.isSafeInteger(vipDays.value) &&
		vipDays.value >= minimumDays.value &&
		Number.isSafeInteger(giftPrice.value) &&
		giftPrice.value > 0 &&
		giftPrice.value <= specialCoins.value,
);
const { result: almsStatusResult, loading: almsStatusLoading } = useQuery(
	GetAlmsStatusDocument,
	() => ({ receiverId: props.userId }),
	{ fetchPolicy: "cache-and-network" },
);
const almsStatus = computed(() => almsStatusResult.value?.almsStatus);
const { mutate: giveAlms, loading: giveAlmsLoading } = useMutation(GiveAlmsDocument);

watch(
	() => props.userId,
	() => {
		isMenuOpen.value = false;
		giftDialogOpen.value = false;
		duelAction.value = null;
		useGrenade.value = false;
		vipDays.value = minimumDays.value;
		unfriendDialogOpen.value = false;
	},
);

function openDuelModal(action: "beatUp" | "userRobbery") {
	isMenuOpen.value = false;
	useGrenade.value = false;
	duelAction.value = action;
}

async function launchDuel() {
	const action = duelAction.value;
	if (!action) return;

	try {
		const variables = {
			targetUserId: props.userId,
			useGrenade: useGrenade.value || automaticGrenade.value,
		};
		const result =
			action === "beatUp"
				? (await startBeatUp(variables))?.data?.startBeatUp
				: (await startUserRobbery(variables))?.data?.startUserRobbery;
		emit("feedback", result?.success ? "success" : "error", result?.message ?? "Não foi possível iniciar a ação.");
		if (result?.success) {
			duelAction.value = null;
			useGrenade.value = false;
			try {
				await refetchSelfActions();
			} catch (error: unknown) {
				emit(
					"feedback",
					"error",
					error instanceof Error ? error.message : "Não foi possível atualizar a quantidade de granadas.",
				);
			}
		}
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Erro inesperado.");
	}
}

async function handleGiftVip() {
	if (!canGiftVip.value) {
		emit("feedback", "error", "Verifique a quantidade de dias e seu saldo de Moedas Especiais.");
		return;
	}
	try {
		const result = await giftVip({ receiverId: props.userId, days: vipDays.value });
		const response = result?.data?.giftVip;
		if (!response) {
			emit("feedback", "error", "Não foi possível presentear VIP.");
			return;
		}
		emit("feedback", response.success ? "success" : "error", response.message);
		if (response.success) {
			giftDialogOpen.value = false;
			emit("refresh");
		}
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Erro inesperado.");
		return;
	}
	try {
		await refetchGiftOptions();
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Não foi possível atualizar o saldo.");
	}
}

async function handleGiveAlms() {
	try {
		const result = await giveAlms({ receiverId: props.userId });
		const response = result?.data?.giveAlms;

		if (!response) {
			emit("feedback", "error", "Não foi possível realizar a doação.");
			return;
		}

		emit("feedback", response.success ? "success" : "error", response.message);
		if (response.success) {
			emit("refresh");
		}
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Erro inesperado.");
	}
}

async function refreshFriendshipData() {
	try {
		await refetchFriendships();
		emit("refresh");
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Não foi possível atualizar as amizades.");
	}
}

async function handleFriendAction() {
	if (acceptedFriendship.value) {
		isMenuOpen.value = false;
		unfriendDialogOpen.value = true;
		return;
	}
	isMenuOpen.value = false;

	try {
		let response: { success: boolean; message: string } | undefined;
		if (incomingFriendRequest.value) {
			response = (
				await resolveFriendRequest({
					requestId: incomingFriendRequest.value.requestId,
					action: FriendRequestAction.Accept,
				})
			)?.data?.resolveFriendRequest;
		} else {
			response = (await sendFriendRequest({ userId: props.userId }))?.data?.sendFriendRequest;
		}

		if (!response) {
			emit("feedback", "error", "Não foi possível atualizar a amizade.");
			return;
		}
		emit("feedback", response.success ? "success" : "error", response.message);
		if (response.success) await refreshFriendshipData();
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Erro inesperado.");
	}
}

async function confirmUnfriend() {
	try {
		const result = await removeFriendship({ userId: props.userId });
		const response = result?.data?.removeFriendship;
		if (!response) {
			emit("feedback", "error", "Não foi possível desfazer a amizade.");
			return;
		}

		emit("feedback", response.success ? "success" : "error", response.message);
		if (response.success) {
			unfriendDialogOpen.value = false;
			await refreshFriendshipData();
		}
	} catch (error: unknown) {
		emit("feedback", "error", error instanceof Error ? error.message : "Erro inesperado.");
	}
}
</script>

<template>
	<template v-if="almsStatus || isOtherUser">
		<BaseToggleMenu
			v-model:open="isMenuOpen"
			menu-id="user-profile-floating-menu"
			menu-label="Ações para este jogador"
			toggle-label="Ações"
			open-label="Abrir ações"
			close-label="Fechar ações"
		>
			<template #icon>
				<CircleUserRound
					:size="24"
					aria-hidden="true"
				/>
			</template>
			<BaseButton
				v-if="isOtherUser && auth.user.value?.isVip"
				:variant="acceptedFriendship ? 'danger' : 'secondary'"
				:disabled="friendshipsLoading || !!friendshipsError || friendshipActionLoading || !!outgoingFriendRequest"
				@click="handleFriendAction"
			>
				{{ friendshipActionLabel }}
			</BaseButton>

			<BaseButton
				v-if="isOtherUser"
				variant="ghost"
				:disabled="giftVipLoading"
				@click="isMenuOpen = false; giftDialogOpen = true"
			>
				<NuxtImg
					:src="imagePaths.badges.vip"
					width="18"
					height="18"
					alt=""
					aria-hidden="true"
				/>
				Presentear VIP
			</BaseButton>

			<BaseButton
				v-if="almsStatus"
				variant="secondary"
				size="lg"
				:disabled="almsStatusLoading || giveAlmsLoading || !almsStatus.canGive"
				@click="isMenuOpen = false; handleGiveAlms()"
			>
				<NuxtImg
					src="/images/ui_elements/Alms.png"
					width="18"
					height="18"
					alt=""
				/>
				Doar {{ formatMoney(almsStatus.value) }}
			</BaseButton>

			<BaseButton
				v-if="isOtherUser"
				variant="secondary"
				size="lg"
				@click="openDuelModal('beatUp')"
			>
				<NuxtImg
					:src="imagePaths.situations.beatup"
					width="18"
					height="18"
					alt=""
					aria-hidden="true"
				/>
				Espancar
			</BaseButton>
			<BaseButton
				v-if="isOtherUser"
				variant="secondary"
				size="lg"
				@click="openDuelModal('userRobbery')"
			>
				<NuxtImg
					:src="imagePaths.situations.robbery"
					width="18"
					height="18"
					alt=""
					aria-hidden="true"
				/>
				Roubar
			</BaseButton>
		</BaseToggleMenu>

		<BaseModal
			v-model:open="unfriendDialogOpen"
			title="Desfazer amizade"
			description="A conversa privada continuará disponível para leitura, mas novas mensagens exigirão uma amizade ativa."
		>
			<template #footer>
				<BaseButton
					variant="secondary"
					:disabled="removingFriendship"
					@click="unfriendDialogOpen = false"
				>
					Cancelar
				</BaseButton>
				<BaseButton
					variant="danger"
					:disabled="removingFriendship"
					@click="confirmUnfriend"
				>
					{{ removingFriendship ? "Desfazendo..." : "Desfazer amizade" }}
				</BaseButton>
			</template>
		</BaseModal>

		<BaseModal
			:open="duelAction !== null"
			:title="duelAction === 'beatUp' ? 'Espancar jogador' : 'Roubar jogador'"
			description="O alvo poderá reagir durante a ação."
			@update:open="duelAction = null"
		>
			<form
				id="user-duel-form"
				class="user-profile-floating-actions__duel"
				@submit.prevent="launchDuel()"
			>
				<p
					v-if="selfActionsError"
					role="alert"
				>
					Não foi possível carregar a quantidade de granadas.
				</p>
				<label v-else-if="!selfActionsLoading && !automaticGrenade && grenadeCount > 0">
					<input
						v-model="useGrenade"
						type="checkbox"
						:disabled="startingDuel"
					>
					<NuxtImg
						src="/images/items/18_Grenade.png"
						width="24"
						height="24"
						alt=""
						aria-hidden="true"
						style="vertical-align: middle; margin-left: 0.5rem"
					/>
					Usar granada
				</label>
				<p
					v-else-if="!selfActionsLoading && automaticGrenade"
					role="status"
				>
					Uso automático de granadas ativado.
				</p>
				<p
					v-if="!selfActionsLoading && !selfActionsError && grenadeCount > 0"
					class="user-profile-floating-actions__grenade-info"
				>
					Ao usar a granada, você recebe
					<AttackIcon
						:size="16"
						variant="solid"
					/>
					+5 ATK.
				</p>
				<small
					v-if="!selfActionsLoading && !selfActionsError && selfActionsResult?.user"
					class="user-profile-floating-actions__grenade-info"
				>
					Você possui {{ grenadeCount }} {{ grenadeCount === 1 ? "granada" : "granadas" }}.
				</small>
			</form>
			<template #footer>
				<BaseButton
					variant="secondary"
					:disabled="startingDuel"
					@click="duelAction = null"
				>
					Cancelar
				</BaseButton>
				<BaseButton
					type="submit"
					form="user-duel-form"
					:disabled="startingDuel"
					:class="duelAction === 'beatUp' ? 'btn-beatup' : 'btn-robbery'"
				>
					{{ startingDuel ? "Iniciando..." : duelAction === "beatUp" ? "Espancar" : "Roubar" }}
				</BaseButton>
			</template>
		</BaseModal>

		<BaseModal
			v-model:open="giftDialogOpen"
			title="Presentear VIP"
			:description="`Mínimo de ${minimumDays} dias. O custo será descontado das suas Moedas Especiais.`"
		>
			<form
				id="gift-vip-form"
				class="user-profile-floating-actions__gift"
				@submit.prevent="handleGiftVip"
			>
				<label for="gift-vip-days">Dias de VIP</label>
				<BaseInput
					id="gift-vip-days"
					v-model.number="vipDays"
					type="number"
					:min="minimumDays"
					step="1"
					required
					:disabled="giftVipLoading"
				/>
				<p v-if="giftOptionsLoading">Carregando saldo e preço...</p>
				<p
					v-else-if="giftOptionsError"
					role="alert"
				>
					Não foi possível carregar o saldo e o preço. Tente novamente.
				</p>
				<template v-else-if="giftOptions">
					<p class="user-profile-floating-actions__gift__balance">
						Você possui
						<SpecialShopIcon
							:size="14"
							variant="solid"
						/>
						{{ formatPlain(specialCoins) }} Moedas Especiais
					</p>
					<p>
						Total:
						<SpecialShopIcon
							:size="14"
							variant="solid"
						/>
						{{ formatPlain(giftPrice) }} Moedas Especiais
					</p>
					<p
						v-if="giftOptions.receiver?.vipEternal"
						class="user-profile-floating-actions__gift__vip-notice"
					>
						Este jogador já possui
						<NuxtImg
							:src="imagePaths.badges.vip"
							width="20"
							height="20"
							alt=""
							aria-hidden="true"
						/>
						VIP Eterno.
					</p>
					<p
						v-else-if="giftPrice > specialCoins"
						role="alert"
					>
						Saldo insuficiente de Moedas Especiais.
					</p>
				</template>
			</form>
			<template #footer>
				<BaseButton
					variant="secondary"
					:disabled="giftVipLoading"
					@click="giftDialogOpen = false"
				>
					Cancelar
				</BaseButton>
				<BaseButton
					type="submit"
					form="gift-vip-form"
					:disabled="!canGiftVip"
				>
					{{ giftVipLoading ? "Enviando..." : "Presentear" }}
				</BaseButton>
			</template>
		</BaseModal>
	</template>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;
@use "sass:color";

.user-profile-floating-actions {
	&__gift {
		display: flex;
		flex-direction: column;
		gap: $spacing-sm;

		p {
			display: flex;
			align-items: center;
			gap: $spacing-xs;
		}

		&__balance {
			font-size: $font-size-14;
			color: $text-secondary;
		}

		&__vip-notice {
			font-size: $font-size-14;
			color: $color-vip;
		}
	}

	&__duel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: $spacing-xs;

		p {
			margin: 0;
		}
	}

	&__grenade-info {
		color: $text-secondary;
		font-size: $font-size-12;
	}

}

.base-button.btn-beatup {
	background-color: $color-beatup;

	&:hover:not(:disabled) {
		background-color: color.adjust($color-beatup, $lightness: 10%);
	}
}

.base-button.btn-robbery {
	color: $text-primary;
	background-color: $color-robbery;

	&:hover:not(:disabled) {
		background-color: color.adjust($color-robbery, $lightness: 10%);
	}
}
</style>
