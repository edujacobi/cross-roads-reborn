<script
	setup
	lang="ts"
>
import { Bell } from "@lucide/vue";
import { useApolloClient } from "@vue/apollo-composable";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseCard from "~/components/ui/BaseCard.vue";
import BaseEmptyState from "~/components/ui/BaseEmptyState.vue";
import BaseErrorState from "~/components/ui/BaseErrorState.vue";
import BaseSelector, { type SelectorOption } from "~/components/ui/BaseSelector.vue";
import BaseSkeleton from "~/components/ui/BaseSkeleton.vue";
import BaseTableFooter from "~/components/ui/BaseTableFooter.vue";
import PageTitle from "~/components/ui/PageTitle.vue";
import RefreshButton from "~/components/ui/RefreshButton.vue";
import type { ImagePath } from "~/constants/imagePaths";
import {
	GetMyNotificationsDocument,
	type GetMyNotificationsQuery,
	MarkAllNotificationsReadDocument,
	MarkNotificationReadDocument,
} from "~/graphql/generated";
import { NotificationType } from "../../src/core/types/Notifications";

definePageMeta({ middleware: "auth" });
useHead({ title: "Notificações" });

const { resolveClient } = useApolloClient();
const { showToast } = useToast();
const { identity, unreadCount, beginUpdate, finishUpdate } = useNotificationCount();
const { relative } = useDateFormat();
const { page, pageSize, offset } = usePagination(1, 25);
if (!Number.isSafeInteger(page.value) || page.value < 1) page.value = 1;
const selectedType = ref<NotificationType | null>(null);

const typeLabels: Record<number, { icon?: ImagePath; text: string }> = {
	[NotificationType.Other]: {
		text: "Outras",
	},
	[NotificationType.Daily]: {
		icon: "/images/ui_elements/Heads.png",
		text: "Recompensa diária",
	},
	[NotificationType.Job]: {
		icon: "/images/situations/job.png",
		text: "Trabalho",
	},
	[NotificationType.Robbery]: {
		icon: "/images/situations/robbery.png",
		text: "Roubos",
	},
	[NotificationType.Free]: {
		icon: "/images/situations/prison.png",
		text: "Prisão",
	},
	[NotificationType.Hospital]: {
		icon: "/images/situations/hospital.png",
		text: "Hospital",
	},
	[NotificationType.AlmsGive]: {
		icon: "/images/ui_elements/Alms.png",
		text: "Doação de esmola",
	},
	[NotificationType.AlmsReceive]: {
		icon: "/images/ui_elements/Alms.png",
		text: "Recebimento de esmola",
	},
	[NotificationType.Scavenge]: {
		icon: "/images/situations/scavenging.png",
		text: "Vasculhar",
	},
	[NotificationType.BeatUp]: {
		icon: "/images/situations/beatup.png",
		text: "Espancamentos",
	},
	[NotificationType.Casino]: {
		icon: "/images/situations/casino.png",
		text: "Cassino",
	},
	[NotificationType.Gang]: {
		icon: "/images/situations/gang-action.png",
		text: "Gangue",
	},
	[NotificationType.InvestmentYield]: {
		icon: "/images/situations/defending-investment.png",
		text: "Rendimento de investimento",
	},
	[NotificationType.InvestmentExpired]: {
		icon: "/images/situations/defending-investment.png",
		text: "Investimento encerrado",
	},
	[NotificationType.Vote]: {
		text: "Votação no Top.gg",
	},
};

const typeOptions: SelectorOption[] = [
	{ label: "Todas", value: "" },
	...Object.entries(typeLabels).map(([value, data]) => ({ label: data.text, value, imagePath: data.icon })),
];

const history = ref<GetMyNotificationsQuery["myNotifications"] | null>(null);
const loading = ref(false);
const pending = ref<string | null>(null);
const loadError = ref(false);
let requestVersion = 0;
const totalPages = computed(() => Math.max(1, Math.ceil((history.value?.total ?? 0) / pageSize.value)));

async function loadHistory() {
	const version = ++requestVersion;
	const owner = identity.value;
	if (!import.meta.client || !owner) {
		history.value = null;
		loading.value = false;
		return;
	}

	const countRequest = beginUpdate();
	loading.value = true;
	loadError.value = false;
	try {
		const { data } = await resolveClient().query({
			query: GetMyNotificationsDocument,
			variables: { limit: pageSize.value, offset: offset.value, type: selectedType.value },
			fetchPolicy: "no-cache",
			context: { queryDeduplication: false },
		});
		if (version !== requestVersion || owner !== identity.value) return;
		const lastPage = Math.max(1, Math.ceil(data.myNotifications.total / pageSize.value));
		if (page.value > lastPage) {
			page.value = lastPage;
			return;
		}
		history.value = data.myNotifications;
		finishUpdate(countRequest, data.myNotifications.unreadCount);
	} catch {
		if (version === requestVersion && owner === identity.value) loadError.value = true;
	} finally {
		if (version === requestVersion && owner === identity.value) loading.value = false;
	}
}

watch(
	[identity, offset, selectedType],
	([owner], [previousOwner]) => {
		if (owner !== previousOwner) {
			history.value = null;
			pending.value = null;
		}
		void loadHistory();
	},
	{ immediate: true },
);

function applyFilter(value: string) {
	const type = value === "" ? null : Number(value);
	if (selectedType.value === type && page.value === 1) {
		void loadHistory();
		return;
	}
	selectedType.value = type;
	page.value = 1;
}

async function markRead(id?: string) {
	if (pending.value || !identity.value) return;
	const owner = identity.value;
	const countRequest = beginUpdate();
	pending.value = id ?? "all";
	try {
		const result = id
			? (
					await resolveClient().mutate({
						mutation: MarkNotificationReadDocument,
						variables: { id },
						fetchPolicy: "no-cache",
					})
				)?.data?.markNotificationRead
			: (
					await resolveClient().mutate({
						mutation: MarkAllNotificationsReadDocument,
						fetchPolicy: "no-cache",
					})
				)?.data?.markAllNotificationsRead;
		if (owner !== identity.value) return;
		if (!result?.success) throw new Error("Mutation failed");
		finishUpdate(countRequest, result.unreadCount);
		showToast({
			text: id ? "Notificação marcada como lida." : "Notificações marcadas como lidas.",
			variant: "success",
		});
		await loadHistory();
	} catch {
		if (owner === identity.value)
			showToast({
				text: "Não foi possível marcar as notificações como lidas. Tente novamente.",
				variant: "error",
			});
	} finally {
		if (owner === identity.value) pending.value = null;
	}
}
</script>

<template>
	<main class="notifications-page">
		<PageTitle
			title="Notificações"
			subtitle="Suas notificações ficam disponíveis por 30 dias."
		>
			<template #actions>
				<div class="notifications-page__actions">
					<RefreshButton
						variant="secondary"
						:disabled="loading || !!pending"
						@click="loadHistory"
					/>
					<BaseButton
						variant="secondary"
						:disabled="loading || !!pending || !unreadCount"
						@click="markRead()"
						size="sm"
					>
						{{ pending === "all" ? "Marcando..." : "Marcar todas como lidas" }}
					</BaseButton>
				</div>
			</template>
		</PageTitle>

		<BaseCard
			title="Histórico de notificações"
			subtitle="Clique na notificação para marcar como lida"
			no-padding-x
		>
			<template #actions>
				<BaseSelector
					id="notification-type"
					:model-value="selectedType === null ? '' : String(selectedType)"
					label="Filtrar"
					variant="inline"
					:options="typeOptions"
					:disabled="!!pending"
					@update:model-value="applyFilter"
				/>
			</template>
			<div
				v-if="loading"
				class="notifications-page__loading"
				role="status"
				aria-label="Carregando notificações"
			>
				<BaseSkeleton
					v-for="i in 3"
					:key="i"
					width="100%"
					height="3rem"
				/>
			</div>

			<BaseErrorState v-else-if="loadError">
				Não foi possível carregar as notificações. Use Atualizar para tentar novamente.
			</BaseErrorState>
			<BaseEmptyState
				v-else-if="!history?.entries.length"
				:icon="Bell"
			>
				{{
					selectedType === null
						? "Nenhuma notificação nos últimos 30 dias."
						: "Nenhuma notificação deste tipo nos últimos 30 dias."
				}}
			</BaseEmptyState>

			<ol
				v-else
				class="notifications-page__list"
			>
				<li
					v-for="entry in history.entries"
					:key="entry.id"
					class="notifications-page__item"
				>
					<button
						type="button"
						class="notifications-page__row"
						:disabled="!!pending || !!entry.readAt"
						:aria-labelledby="`notification-${entry.id}`"
						:aria-description="entry.readAt ? 'Notificação lida.' : 'Marcar como lida.'"
						:aria-busy="pending === entry.id"
						@click="markRead(entry.id)"
					>
						<span class="notifications-page__meta">
							<span
								v-if="!entry.readAt"
								class="notifications-page__meta--not-read"
							></span>
							<NuxtImg
								v-if="typeLabels[entry.type].icon"
								:src="typeLabels[entry.type].icon"
								alt=""
								width="16"
							/>
							<span>{{ typeLabels[entry.type].text }}</span>
							<time
								:datetime="entry.createdAt"
								class="notifications-page__meta--date"
							>
								{{ relative(entry.createdAt, true) }}
							</time>
						</span>
						<span
							:id="`notification-${entry.id}`"
							class="notifications-page__body"
						>
							{{ entry.body }}
						</span>
					</button>
				</li>
			</ol>

			<template
				v-if="history && history.total > 0 && !loading && !loadError"
				#footer
			>
				<BaseTableFooter
					label-item="notificações"
					label-navigation="Paginação das notificações"
					:index="history.entries.length"
					:offset="offset"
					:total="history.total"
					:page="page"
					:pages="totalPages"
					@click-previous="page--"
					@click-next="page++"
				/>
			</template>
		</BaseCard>
	</main>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;
@use "~/assets/scss/mixins" as *;

.notifications-page {
	display: flex;
	flex-direction: column;
	gap: $spacing-lg;

	&__actions {
		display: flex;
		gap: $spacing-sm;
		align-items: center;
	}

	&__list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	&__item {
		border-bottom: 1px solid $border-subtle;

		&:first-child .notifications-page__row { padding-top: 0; }
		&:last-child { border-bottom: 0; }
		&:last-child .notifications-page__row { padding-bottom: 0; }
	}

	&__row {
		display: block;
		width: 100%;
		padding: $spacing-md;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;

		&:disabled { cursor: default; }
		&:hover:not(:disabled) { background: $bg-card-hover; }
		&:focus-visible { @include focus-outline; }
	}

	&__meta {
		display: flex;
		flex-wrap: wrap;
		gap: $spacing-xs;
		color: $text-secondary;
		font-size: $font-size-12;
		align-items: center;

		&--not-read {
			width: 0.5rem;
			height: 0.5rem;
			aspect-ratio: 1;
			background-color: $color-danger;
			border-radius: $radius-full;
			box-shadow: 0 0 16px 0 $color-danger;
		}

		&--date {
			color: $text-muted;
		}
	}

	&__body {
		display: block;
		margin: $spacing-sm 0;
		color: $text-primary;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-size: $font-size-14;
	}

	&__loading {
		display: flex;
		flex-direction: column;
		gap: $spacing-md;
	}
}
</style>
