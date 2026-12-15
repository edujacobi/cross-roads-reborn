<script
	setup
	lang="ts"
>
import { Handshake, Swords, UserRoundX } from "@lucide/vue";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { nextTick } from "vue";
import UserPicture from "~/components/UserPicture.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseCard from "~/components/ui/BaseCard.vue";
import BaseEmptyState from "~/components/ui/BaseEmptyState.vue";
import BaseErrorState from "~/components/ui/BaseErrorState.vue";
import BaseInput from "~/components/ui/BaseInput.vue";
import BaseModal from "~/components/ui/BaseModal.vue";
import BaseSkeleton from "~/components/ui/BaseSkeleton.vue";
import PageTitle from "~/components/ui/PageTitle.vue";
import {
	FriendRequestAction,
	FriendshipMode,
	GetMyFriendshipsDocument,
	RemoveFriendshipDocument,
	ResolveFriendRequestDocument,
	SearchUsersDocument,
	type SearchUsersQuery,
	SendFriendRequestDocument,
	SetFriendshipModeDocument,
	SetUserIgnoredDocument,
} from "~/graphql/generated";

type RequestTab = "received" | "sent";

const requestTabs: { id: RequestTab; label: string }[] = [
	{ id: "received", label: "Recebidas" },
	{ id: "sent", label: "Enviadas" },
];

definePageMeta({
	middleware: ["auth", "vip"],
});

useHead({
	title: "Amizades",
});

const auth = useAuth();
const { showToast } = useToast();
const searchQuery = ref("");
const isAddPlayerOpen = ref(false);
const isRequestsOpen = ref(false);
const isIgnoredUsersOpen = ref(false);
const activeRequestTab = ref<RequestTab>("sent");
const requestTabList = ref<HTMLElement | null>(null);
const selectedMode = ref<FriendshipMode>(FriendshipMode.Peaceful);
const friendToRemove = ref<{ userId: string; nickname: string | null } | null>(null);
const isUnfriendDialogOpen = ref(false);
const {
	result: friendshipsResult,
	loading: friendshipsLoading,
	error: friendshipsError,
	refetch,
} = useQuery(
	GetMyFriendshipsDocument,
	{},
	{
		fetchPolicy: "cache-and-network",
	},
);
const friendships = computed(() => friendshipsResult.value?.myFriendships);
const friends = computed(() => friendships.value?.friends ?? []);
const incoming = computed(() => friendships.value?.incoming ?? []);
const outgoing = computed(() => friendships.value?.outgoing ?? []);
const ignoredUsers = computed(() => friendships.value?.ignoredUsers ?? []);
const ignoredUserIds = computed(() => new Set(ignoredUsers.value.map((user) => user.userId)));
const hasPendingRequests = computed(() => incoming.value.length > 0 || outgoing.value.length > 0);
const { result: searchResult, loading: searching } = useQuery(
	SearchUsersDocument,
	() => ({
		search: searchQuery.value.trim(),
		limit: 10,
		offset: 0,
	}),
	{
		enabled: computed(() => searchQuery.value.trim().length > 0),
		debounce: 300,
	},
);
const searchUsers = computed<SearchUsersQuery["users"]["users"]>(() => searchResult.value?.users.users ?? []);
const { mutate: sendFriendRequest, loading: sending } = useMutation(SendFriendRequestDocument);
const { mutate: resolveFriendRequest, loading: resolving } = useMutation(ResolveFriendRequestDocument);
const { mutate: removeFriendship, loading: removing } = useMutation(RemoveFriendshipDocument);
const { mutate: setFriendshipMode, loading: savingMode } = useMutation(SetFriendshipModeDocument);
const { mutate: setUserIgnored, loading: updatingIgnore } = useMutation(SetUserIgnoredDocument);

watch(
	() => friendships.value?.mode,
	(mode) => {
		if (mode) selectedMode.value = mode;
	},
	{ immediate: true },
);

function showFeedback(success: boolean, message: string) {
	showToast({ variant: success ? "success" : "error", text: message });
}

function getErrorMessage(caughtError: unknown) {
	return caughtError instanceof Error ? caughtError.message : String(caughtError);
}

function formatLastSeen(value: string | null) {
	return value
		? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value))
		: "Sem atividade web registrada";
}

function formatUnlockTime(value: string | null) {
	if (!value || new Date(value) <= new Date())
		return "Você pode alterar esse modo agora. Alterar o modo bloqueia a mudança por 24 horas.";
	return `Disponível novamente em ${formatLastSeen(value)}.`;
}

function getEffectiveFriendshipMode(friendMode: FriendshipMode) {
	return friendships.value?.mode === FriendshipMode.Aggressive && friendMode === FriendshipMode.Aggressive
		? FriendshipMode.Aggressive
		: FriendshipMode.Peaceful;
}

function getFriendshipModeClass(friendMode: FriendshipMode) {
	return getEffectiveFriendshipMode(friendMode) === FriendshipMode.Peaceful
		? "friends-page__mode-badge--peaceful"
		: "friends-page__mode-badge--aggressive";
}

function openRequests() {
	activeRequestTab.value = incoming.value.length ? "received" : "sent";
	isRequestsOpen.value = true;
}

function handleRequestTabKeydown(event: KeyboardEvent) {
	const currentIndex = requestTabs.findIndex((tab) => tab.id === activeRequestTab.value);
	let nextIndex: number;

	if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % requestTabs.length;
	else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + requestTabs.length) % requestTabs.length;
	else if (event.key === "Home") nextIndex = 0;
	else if (event.key === "End") nextIndex = requestTabs.length - 1;
	else return;

	event.preventDefault();
	activeRequestTab.value = requestTabs[nextIndex].id;
	nextTick(() => {
		requestTabList.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
	});
}

async function sendRequest(targetUserId: string) {
	try {
		const response = await sendFriendRequest({ userId: targetUserId });
		const mutationResult = response?.data?.sendFriendRequest;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível enviar a solicitação.");
		if (mutationResult?.success) await refetch();
	} catch (caughtError: unknown) {
		showFeedback(false, getErrorMessage(caughtError));
	}
}

async function handleRequest(requestId: string, action: FriendRequestAction) {
	try {
		const response = await resolveFriendRequest({ requestId, action });
		const mutationResult = response?.data?.resolveFriendRequest;
		showFeedback(
			mutationResult?.success ?? false,
			mutationResult?.message ?? "Não foi possível atualizar a solicitação.",
		);
		if (mutationResult?.success) await refetch();
	} catch (caughtError: unknown) {
		showFeedback(false, getErrorMessage(caughtError));
	}
}

function requestUnfriend(userId: string, nickname: string | null) {
	friendToRemove.value = { userId, nickname };
	isUnfriendDialogOpen.value = true;
}

async function confirmUnfriend() {
	if (!friendToRemove.value) return;
	try {
		const response = await removeFriendship({ userId: friendToRemove.value.userId });
		const mutationResult = response?.data?.removeFriendship;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível desfazer a amizade.");
		if (mutationResult?.success) {
			isUnfriendDialogOpen.value = false;
			friendToRemove.value = null;
			await refetch();
		}
	} catch (caughtError: unknown) {
		showFeedback(false, getErrorMessage(caughtError));
	}
}

async function saveMode() {
	try {
		const response = await setFriendshipMode({ mode: selectedMode.value });
		const mutationResult = response?.data?.setFriendshipMode;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível alterar o modo.");
		if (mutationResult?.success) await refetch();
	} catch (caughtError: unknown) {
		showFeedback(false, getErrorMessage(caughtError));
	}
}

async function setIgnored(userId: string, ignored: boolean) {
	try {
		const response = await setUserIgnored({ userId, ignored });
		const mutationResult = response?.data?.setUserIgnored;
		showFeedback(
			mutationResult?.success ?? false,
			mutationResult?.message ?? "Não foi possível atualizar os jogadores ignorados.",
		);
		if (mutationResult?.success) await refetch();
	} catch (caughtError: unknown) {
		showFeedback(false, getErrorMessage(caughtError));
	}
}
</script>

<template>
	<main class="friends-page">
		<PageTitle
			title="Amizades"
			subtitle="Gerencie seus amigos e escolha como as amizades afetam os confrontos."
		/>

		<BaseCard
			title="Tipo de amizade"
			subtitle="Se qualquer um dos dois escolher Pacífica, nenhum poderá roubar ou espancar o outro."
		>
			<form
				class="friends-page__mode-form"
				@submit.prevent="saveMode"
			>
				<fieldset>
					<label
						class="friends-page__mode-choice friends-page__mode-choice--peaceful"
						:class="{ 'is-selected': selectedMode === FriendshipMode.Peaceful }"
					>
						<input
							v-model="selectedMode"
							type="radio"
							name="friendship-mode"
							:value="FriendshipMode.Peaceful"
						>
						<Handshake
							:size="18"
							aria-hidden="true"
						/>
						Pacífica
					</label>
					<label
						class="friends-page__mode-choice friends-page__mode-choice--aggressive"
						:class="{ 'is-selected': selectedMode === FriendshipMode.Aggressive }"
					>
						<input
							v-model="selectedMode"
							type="radio"
							name="friendship-mode"
							:value="FriendshipMode.Aggressive"
						>
						<Swords
							:size="18"
							aria-hidden="true"
						/>
						Agressiva
					</label>
				</fieldset>

				<div class="friends-page__mode-actions">
					<p>{{ formatUnlockTime(friendships?.modeUnlocksAt ?? null) }}</p>
					<BaseButton
						type="submit"
						:disabled="savingMode || selectedMode === friendships?.mode"
					>
						{{ savingMode ? "Salvando..." : "Salvar modo" }}
					</BaseButton>
				</div>
			</form>
		</BaseCard>

		<BaseCard title="Seus amigos">
			<template #actions>
				<div class="friends-page__tools">
					<BaseModal
						v-model:open="isAddPlayerOpen"
						title="Adicionar jogador"
						description="As solicitações só ocupam uma vaga quando forem aceitas."
					>
						<template #trigger>
							<BaseButton>Adicionar jogador</BaseButton>
						</template>
						<p
							v-if="friendships"
							class="friends-page__capacity"
						>
							{{ friendships.friendCount }} de {{ friendships.friendLimit }} amizades
						</p>
						<search>
							<form
								class="friends-page__search"
								action="/friends"
								method="get"
								@submit.prevent
							>
								<label for="friend-search">Buscar por nickname ou ID</label>
								<BaseInput
									id="friend-search"
									v-model="searchQuery"
									name="search"
									type="search"
									autocomplete="off"
									placeholder="Digite um nickname ou ID"
								/>
							</form>
						</search>
						<ul
							v-if="searchQuery.trim()"
							class="friends-page__list"
							aria-live="polite"
						>
							<li
								v-for="player in searchUsers"
								:key="player.id"
							>
								<NuxtLink :to="`/users/${player.id}`">
									{{ player.nickname || `Jogador ${player.id}` }}
								</NuxtLink>
								<BaseButton
									size="sm"
									:disabled="sending || player.id === auth.user.value?.userId || (friendships?.friendCount ?? 0) >= (friendships?.friendLimit ?? 0)"
									@click="sendRequest(player.id)"
								>
									Enviar solicitação
								</BaseButton>
							</li>
							<li
								v-if="searching"
								role="status"
							>
								Buscando jogadores...
							</li>
							<li v-else-if="!searchUsers.length">Nenhum jogador encontrado.</li>
						</ul>
					</BaseModal>

					<BaseModal
						v-model:open="isIgnoredUsersOpen"
						title="Jogadores ignorados"
						description="Mensagens deles ficam ocultas e conversas privadas ficam indisponíveis. A amizade não é alterada."
					>
						<template #trigger>
							<BaseButton variant="secondary">
								<UserRoundX
									:size="16"
									aria-hidden="true"
								/>
								Ignorados
								<span v-if="ignoredUsers.length">({{ ignoredUsers.length }})</span>
							</BaseButton>
						</template>
						<BaseSkeleton
							v-if="friendshipsLoading && !friendships"
							width="100%"
							height="4rem"
						/>
						<BaseEmptyState v-else-if="!ignoredUsers.length">
							<h3>Nenhum jogador ignorado</h3>
							<p>Quem você ignorar aparecerá aqui.</p>
						</BaseEmptyState>
						<ul
							v-else
							class="friends-page__list friends-page__list--people"
						>
							<li
								v-for="ignoredUser in ignoredUsers"
								:key="ignoredUser.userId"
							>
								<NuxtLink
									class="friends-page__person-link"
									:to="`/users/${ignoredUser.userId}`"
								>
									<UserPicture
										:image-url="ignoredUser.avatarUrl || useFallbackUserImage(ignoredUser.userId)"
										:decoration="ignoredUser.avatarDecoration"
										image-class="friends-page__avatar"
									/>
									<span>{{ ignoredUser.nickname || `Jogador ${ignoredUser.userId}` }}</span>
								</NuxtLink>
								<BaseButton
									variant="secondary"
									size="sm"
									:disabled="updatingIgnore"
									@click="setIgnored(ignoredUser.userId, false)"
								>
									Desfazer ignorar
								</BaseButton>
							</li>
						</ul>
					</BaseModal>

					<BaseModal
						v-model:open="isRequestsOpen"
						title="Solicitações"
						description="Acompanhe as solicitações de amizade recebidas e enviadas."
					>
						<template #trigger>
							<BaseButton
								variant="secondary"
								:aria-label="hasPendingRequests ? 'Solicitações, há pedidos pendentes' : 'Solicitações'"
								@click="openRequests"
							>
								Solicitações
								<span
									v-if="hasPendingRequests"
									class="friends-page__notification-dot"
									aria-hidden="true"
								/>
							</BaseButton>
						</template>
						<div
							ref="requestTabList"
							class="friends-page__request-tabs"
							role="tablist"
							aria-label="Solicitações de amizade"
							@keydown="handleRequestTabKeydown"
						>
							<button
								v-for="tab in requestTabs"
								:id="`friend-requests-tab-${tab.id}`"
								:key="tab.id"
								type="button"
								role="tab"
								:aria-selected="activeRequestTab === tab.id"
								:tabindex="activeRequestTab === tab.id ? 0 : -1"
								@click="activeRequestTab = tab.id"
							>
								{{ tab.label }}
								<span
									v-if="(tab.id === 'received' ? incoming.length : outgoing.length) > 0"
									class="friends-page__request-count"
								>
									{{ tab.id === "received" ? incoming.length : outgoing.length }}
								</span>
							</button>
						</div>
						<section
							class="friends-page__request-panel"
							role="tabpanel"
							:aria-labelledby="`friend-requests-tab-${activeRequestTab}`"
							:tabindex="(activeRequestTab === 'received' ? incoming.length : outgoing.length) ? undefined : 0"
						>
							<BaseSkeleton
								v-if="friendshipsLoading && !friendships"
								width="100%"
								height="4rem"
							/>
							<BaseErrorState
								v-else-if="friendshipsError && !friendships"
								title="Não foi possível carregar as solicitações"
								description="Tente atualizar a página."
							/>

							<template v-else-if="activeRequestTab === 'received'">
								<BaseEmptyState v-if="!incoming.length">
									<h3>Nenhuma solicitação recebida</h3>
									<p>Quando alguém quiser adicionar você, a solicitação aparecerá aqui.</p>
								</BaseEmptyState>
								<ul
									v-else
									class="friends-page__list friends-page__list--people"
								>
									<li
										v-for="request in incoming"
										:key="request.requestId"
									>
										<NuxtLink
											class="friends-page__person-link"
											:to="`/users/${request.userId}`"
										>
											<UserPicture
												:image-url="request.avatarUrl || useFallbackUserImage(request.userId)"
												:decoration="request.avatarDecoration"
												image-class="friends-page__avatar"
											/>
											<span>{{ request.nickname || `Jogador ${request.userId}` }}</span>
										</NuxtLink>
										<div class="friends-page__actions">
											<BaseButton
												size="sm"
												:disabled="resolving || (friendships?.friendCount ?? 0) >= (friendships?.friendLimit ?? 0)"
												@click="handleRequest(request.requestId, FriendRequestAction.Accept)"
											>
												Aceitar
											</BaseButton>
											<BaseButton
												variant="secondary"
												size="sm"
												:disabled="resolving"
												@click="handleRequest(request.requestId, FriendRequestAction.Reject)"
											>
												Recusar
											</BaseButton>
										</div>
									</li>
								</ul>
							</template>
							<template v-else>
								<BaseEmptyState v-if="!outgoing.length">
									<h3>Nenhuma solicitação enviada</h3>
									<p>As solicitações que você enviar aparecerão aqui.</p>
								</BaseEmptyState>
								<ul
									v-else
									class="friends-page__list friends-page__list--people"
								>
									<li
										v-for="request in outgoing"
										:key="request.requestId"
									>
										<NuxtLink
											class="friends-page__person-link"
											:to="`/users/${request.userId}`"
										>
											<UserPicture
												:image-url="request.avatarUrl || useFallbackUserImage(request.userId)"
												:decoration="request.avatarDecoration"
												image-class="friends-page__avatar"
											/>
											<span>{{ request.nickname || `Jogador ${request.userId}` }}</span>
										</NuxtLink>
										<BaseButton
											variant="secondary"
											size="sm"
											:disabled="resolving"
											@click="handleRequest(request.requestId, FriendRequestAction.Cancel)"
										>
											Cancelar solicitação
										</BaseButton>
									</li>
								</ul>
							</template>
						</section>
					</BaseModal>
				</div>
			</template>
			<BaseSkeleton
				v-if="friendshipsLoading && !friendships"
				width="100%"
				height="6rem"
			/>
			<BaseErrorState
				v-else-if="friendshipsError && !friendships"
				title="Não foi possível carregar sua lista"
				description="Tente atualizar a página."
			/>
			<BaseEmptyState v-else-if="!friends.length">
				<h3>Sua lista ainda está vazia</h3>
				<p>Busque um jogador acima para enviar sua primeira solicitação.</p>
			</BaseEmptyState>
			<ul
				v-else
				class="friends-page__list friends-page__list--people"
			>
				<li
					v-for="friend in friends"
					:key="friend.userId"
				>
					<NuxtLink
						class="friends-page__person-link"
						:to="`/users/${friend.userId}`"
					>
						<UserPicture
							:image-url="friend.avatarUrl || useFallbackUserImage(friend.userId)"
							:decoration="friend.avatarDecoration"
							image-class="friends-page__avatar"
						/>
						<div class="friends-page__identity">
							<span class="friends-page__person-name">
								{{ friend.nickname || `Jogador ${friend.userId}` }}
							</span>
							<span :class="['friends-page__mode-badge', getFriendshipModeClass(friend.friendshipMode)]">
								<Handshake
									v-if="getEffectiveFriendshipMode(friend.friendshipMode) === FriendshipMode.Peaceful"
									:size="15"
									aria-hidden="true"
								/>
								<Swords
									v-else
									:size="15"
									aria-hidden="true"
								/>
								{{
									getEffectiveFriendshipMode(friend.friendshipMode) === FriendshipMode.Peaceful
										? "Amizade pacífica"
										: "Amizade agressiva"
								}}
							</span>
							<span class="friends-page__last-seen"> Visto na web: {{ formatLastSeen(friend.lastWebSeenAt) }} </span>
						</div>
					</NuxtLink>
					<div class="friends-page__actions">
						<BaseButton
							:to="`/chat?scope=PRIVATE&userId=${friend.userId}`"
							variant="secondary"
							size="sm"
						>
							Enviar mensagem
						</BaseButton>
						<BaseButton
							v-if="!ignoredUserIds.has(friend.userId)"
							variant="ghost"
							size="sm"
							:disabled="updatingIgnore"
							@click="setIgnored(friend.userId, true)"
						>
							Ignorar
						</BaseButton>
						<BaseButton
							variant="danger"
							size="sm"
							:disabled="removing"
							@click="requestUnfriend(friend.userId, friend.nickname)"
						>
							Desfazer amizade
						</BaseButton>
					</div>
				</li>
			</ul>
		</BaseCard>

		<BaseModal
			v-model:open="isUnfriendDialogOpen"
			title="Desfazer amizade"
			:description="`Desfazer a amizade com ${friendToRemove?.nickname || 'este jogador'}? A conversa privada continuará disponível para leitura.`"
		>
			<template #footer>
				<BaseButton
					variant="secondary"
					@click="isUnfriendDialogOpen = false"
				>
					Manter amizade
				</BaseButton>
				<BaseButton
					variant="danger"
					:disabled="removing"
					@click="confirmUnfriend"
				>
					{{ removing ? "Desfazendo..." : "Desfazer amizade" }}
				</BaseButton>
			</template>
		</BaseModal>
	</main>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;

.friends-page {
	display: grid;
	gap: $spacing-lg;

	&__tools {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: $spacing-md;
	}

	&__mode-form,
	&__mode-actions,
	&__search,
	&__list li,
	&__actions {
		display: flex;
		gap: $spacing-md;
	}

	&__mode-form,
	&__search,
	&__identity {
		flex-direction: column;
	}

	&__mode-form fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: $spacing-md;
		border: 0;
		padding: 0;
	}

	&__mode-form legend,
	&__search label {
		margin-bottom: $spacing-sm;
		font-weight: 600;
	}

	&__mode-form label {
		display: inline-flex;
		align-items: center;
		gap: $spacing-xs;
		min-block-size: 2.75rem;
	}

	&__mode-choice {
		padding: $spacing-xs $spacing-md;
		border: 1px solid $border-subtle;
		border-radius: $radius-md;
		color: $text-secondary;

		input {
			display: none;
		}

		&--peaceful {
			accent-color: $color-success;
		}

		&--aggressive {
			accent-color: $color-danger;
		}

		&.is-selected {
			color: $text-primary;
		}

		&--peaceful.is-selected {
			border-color: $color-success;
			background-color: color-mix(in lab, $color-success 12%, $bg-subtle);
		}

		&--aggressive.is-selected {
			border-color: $color-danger;
			background-color: color-mix(in lab, $color-danger 12%, $bg-subtle);
		}

		&:not(&.is-selected):hover{
			background-color: $bg-card-hover;
			border-color: $border-focus;
			cursor: pointer;
		}
	}

	&__mode-actions,
	&__list li {
		align-items: center;
		justify-content: space-between;
	}

	&__mode-actions p,
	&__capacity {
		color: $text-secondary;
		font-size: $font-size-14;
	}

	&__list {
		list-style: none;
		padding: 0;
		margin: $spacing-md 0 0;

		li {
			padding: $spacing-md 0;
			flex-wrap: wrap;
		}

		a {
			color: $text-primary;
			font-weight: 600;
			text-decoration: none;
		}
	}

	&__list--people {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0 $spacing-md;

		li {
			align-items: center;
			flex-direction: row;
			justify-content: space-between;
			min-inline-size: 0;
		}
	}

	&__person-link {
		display: flex;
		align-items: center;
		gap: $spacing-md;
		min-inline-size: 0;
	}

	&__identity {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: $spacing-xs;
		min-inline-size: 0;
	}

	&__person-name {
		overflow-wrap: anywhere;
	}

	&__mode-badge {
		display: inline-flex;
		align-items: center;
		gap: $spacing-xs;
		padding: 0.2rem $spacing-sm;
		border-radius: $radius-full;
		font-size: $font-size-14;
		font-weight: 600;

		&--peaceful {
			color: $color-success;
			background: rgba($color-success, 0.12);
		}

		&--aggressive {
			color: $color-danger;
			background: rgba($color-danger, 0.12);
		}
	}

	&__last-seen {
		color: $text-secondary;
		font-size: $font-size-14;
	}

	&__search {
		max-width: 32rem;
	}

	&__notification-dot {
		flex: 0 0 auto;
		inline-size: 0.55rem;
		block-size: 0.55rem;
		border-radius: $radius-full;
		background: $color-danger;
		box-shadow: 0 0 0 2px $bg-card-hover;
	}

	&__request-tabs {
		display: flex;
		flex-wrap: nowrap;
		gap: $spacing-md;
		border-block-end: 1px solid $border-subtle;
		margin-block-end: $spacing-md;

		button {
			position: relative;
			flex: 0 0 auto;
			min-block-size: 2.75rem;
			padding: $spacing-sm $spacing-md;
			border: 0;
			border-radius: $radius-sm $radius-sm 0 0;
			background: transparent;
			color: $text-secondary;
			font: inherit;
			cursor: pointer;

			&:focus-visible {
				outline: 2px solid $color-brand;
				outline-offset: 2px;
			}

			&[aria-selected="true"] {
				color: $color-brand;
				font-weight: $font-weight-semibold;

				&::after {
					position: absolute;
					inset-inline: 0;
					inset-block-end: -1px;
					border-block-end: 2px solid $color-brand;
					content: "";
				}
			}
		}
	}

	&__request-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-inline-size: 1.25rem;
		block-size: 1.25rem;
		padding-inline: $spacing-xs;
		border-radius: $radius-full;
		background: color-mix(in srgb, $color-danger 70%, black);
		color: #fff;
		font-size: $font-size-12;
		font-weight: $font-weight-bold;
		line-height: 1;
	}

	@media (max-width: 40rem) {
		&__mode-actions,
		&__list li {
			align-items: stretch;
			flex-direction: column;
		}
	}
}

:global(.user-avatar-frame > .friends-page__avatar) {
	width: 3rem;
	height: 3rem;
	border-width: 3px;
}
</style>
