<script
	setup
	lang="ts"
>
import { useMutation, useQuery } from "@vue/apollo-composable";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseCard from "~/components/ui/BaseCard.vue";
import BaseEmptyState from "~/components/ui/BaseEmptyState.vue";
import BaseErrorState from "~/components/ui/BaseErrorState.vue";
import BaseModal from "~/components/ui/BaseModal.vue";
import BaseSkeleton from "~/components/ui/BaseSkeleton.vue";
import PageTitle from "~/components/ui/PageTitle.vue";
import {
	ChatReportStatus,
	DeleteChatMessageDocument,
	GetChatReportsDocument,
	type GetChatReportsQuery,
	ResolveChatReportDocument,
} from "~/graphql/generated";

definePageMeta({
	middleware: "auth",
});

useHead({
	title: "Denúncias de chat",
});

type ChatReport = GetChatReportsQuery["chatReports"]["entries"][number];

const auth = useAuth();
const { showToast } = useToast();
const selectedStatus = ref<"ALL" | ChatReportStatus>(ChatReportStatus.Pending);
const { page, pageSize, offset, resetPage } = usePagination(1, 25);
const reportToDelete = ref<ChatReport | null>(null);
const isDeleteDialogOpen = ref(false);
const { result, loading, error, refetch } = useQuery(
	GetChatReportsDocument,
	() => ({
		limit: pageSize.value,
		offset: offset.value,
		status: selectedStatus.value === "ALL" ? undefined : selectedStatus.value,
	}),
	{
		enabled: auth.hasAdminAccess,
		fetchPolicy: "network-only",
	},
);
const reportPage = computed(() => result.value?.chatReports);
const reports = computed(() => reportPage.value?.entries ?? []);
const totalPages = computed(() => Math.max(1, Math.ceil((reportPage.value?.total ?? 0) / pageSize.value)));
const { shortDateTime } = useDateFormat();
const { mutate: resolveChatReport, loading: resolving } = useMutation(ResolveChatReportDocument);
const { mutate: deleteChatMessage, loading: deleting } = useMutation(DeleteChatMessageDocument);

watch(selectedStatus, resetPage);

function showFeedback(success: boolean, message: string) {
	showToast({ variant: success ? "success" : "error", text: message });
}

function statusLabel(status: ChatReportStatus) {
	switch (status) {
		case ChatReportStatus.Pending:
			return "Pendente";
		case ChatReportStatus.Resolved:
			return "Resolvida";
		case ChatReportStatus.Dismissed:
			return "Descartada";
	}
}

function scopeLabel(report: ChatReport) {
	if (report.scope === "GLOBAL") return "Global";
	if (report.scope === "PRIVATE") return "Privada";
	return `Gangue${report.gangId ? ` #${report.gangId}` : ""}`;
}

async function updateReport(report: ChatReport, status: ChatReportStatus) {
	try {
		const response = await resolveChatReport({ reportId: report.id, status });
		const mutationResult = response?.data?.resolveChatReport;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível atualizar a denúncia.");
		if (mutationResult?.success) await refetch();
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

function requestDelete(report: ChatReport) {
	reportToDelete.value = report;
	isDeleteDialogOpen.value = true;
}

async function confirmDelete() {
	if (!reportToDelete.value) return;
	try {
		const response = await deleteChatMessage({
			messageId: reportToDelete.value.messageId,
			scope: reportToDelete.value.scope,
			reportId: reportToDelete.value.id,
		});
		const mutationResult = response?.data?.deleteChatMessage;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível remover a mensagem.");
		if (mutationResult?.success) {
			isDeleteDialogOpen.value = false;
			reportToDelete.value = null;
			await refetch();
		}
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}
</script>

<template>
	<main class="chat-reports-page">
		<PageTitle
			title="Denúncias de chat"
			subtitle="Analise as mensagens denunciadas. O conteúdo enviado à moderação fica preservado para análise."
		/>

		<BaseCard title="Fila de moderação">
			<label class="chat-reports-page__filter">
				<span>Filtrar por status</span>
				<select
					v-model="selectedStatus"
					name="status"
				>
					<option value="PENDING">Pendentes</option>
					<option :value="ChatReportStatus.Resolved">Resolvidas</option>
					<option :value="ChatReportStatus.Dismissed">Descartadas</option>
					<option value="ALL">Todas</option>
				</select>
			</label>

			<BaseSkeleton
				v-if="loading && !reportPage"
				width="100%"
				height="10rem"
			/>
			<BaseErrorState
				v-else-if="error && !reportPage"
				title="Não foi possível carregar as denúncias"
				description="Atualize a página para tentar novamente."
			/>
			<BaseEmptyState v-else-if="!reports.length">
				<h3>Nenhuma denúncia nesta fila</h3>
				<p>Novas denúncias de mensagens aparecerão aqui.</p>
			</BaseEmptyState>
			<ul
				v-else
				class="chat-reports-page__list"
			>
				<li
					v-for="report in reports"
					:key="report.id"
				>
					<article>
						<header>
							<div>
								<strong>{{ scopeLabel(report) }}</strong>
								<span class="chat-reports-page__status">{{ statusLabel(report.status) }}</span>
							</div>
							<time :datetime="report.createdAt">{{ shortDateTime(report.createdAt) }}</time>
						</header>
						<p class="chat-reports-page__message">{{ report.snapshotContent }}</p>
						<dl>
							<div>
								<dt>Motivo</dt>
								<dd>{{ report.reason }}</dd>
							</div>
							<div>
								<dt>Autor</dt>
								<dd><NuxtLink :to="`/users/${report.senderId}`">{{ report.senderId }}</NuxtLink></dd>
							</div>
							<div>
								<dt>Denunciante</dt>
								<dd><NuxtLink :to="`/users/${report.reporterId}`">{{ report.reporterId }}</NuxtLink></dd>
							</div>
						</dl>
						<footer v-if="auth.canWrite.value">
							<BaseButton
								v-if="report.status === ChatReportStatus.Pending"
								size="sm"
								variant="success"
								:disabled="resolving"
								@click="updateReport(report, ChatReportStatus.Resolved)"
							>
								Resolver
							</BaseButton>
							<BaseButton
								v-if="report.status === ChatReportStatus.Pending"
								size="sm"
								variant="secondary"
								:disabled="resolving"
								@click="updateReport(report, ChatReportStatus.Dismissed)"
							>
								Descartar
							</BaseButton>
							<BaseButton
								size="sm"
								variant="danger"
								:disabled="deleting"
								@click="requestDelete(report)"
							>
								Remover mensagem
							</BaseButton>
						</footer>
					</article>
				</li>
			</ul>

			<nav
				v-if="reportPage && reportPage.total > pageSize"
				class="chat-reports-page__pagination"
				aria-label="Paginação das denúncias"
			>
				<BaseButton
					variant="secondary"
					:disabled="loading || page <= 1"
					@click="page--"
				>
					Anterior
				</BaseButton>
				<span>Página {{ page }} de {{ totalPages }}</span>
				<BaseButton
					variant="secondary"
					:disabled="loading || page >= totalPages"
					@click="page++"
				>
					Próxima
				</BaseButton>
			</nav>
		</BaseCard>

		<BaseModal
			v-model:open="isDeleteDialogOpen"
			title="Remover mensagem denunciada"
			description="A mensagem deixará de aparecer no chat. A cópia da denúncia continuará preservada para a moderação."
		>
			<template #footer>
				<BaseButton
					variant="secondary"
					@click="isDeleteDialogOpen = false"
				>
					Cancelar
				</BaseButton>
				<BaseButton
					variant="danger"
					:disabled="deleting"
					@click="confirmDelete"
				>
					{{ deleting ? "Removendo..." : "Confirmar remoção" }}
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

.chat-reports-page {
	display: grid;
	gap: $spacing-lg;

	&__filter {
		display: grid;
		gap: $spacing-xs;
		max-width: 20rem;
		margin-bottom: $spacing-md;
		font-weight: 600;

		select {
			min-height: 2.75rem;
			padding: $spacing-sm;
			border: 1px solid $border-subtle;
			border-radius: $radius-sm;
			background: $bg-input;
			color: $text-primary;
			font: inherit;
		}
	}

	&__list {
		display: grid;
		gap: $spacing-md;
		padding: 0;
		list-style: none;

		article {
			padding: $spacing-md;
			border: 1px solid $border-subtle;
			border-radius: $radius-md;
			background: $bg-card;
		}

		header,
		header div,
		footer {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: $spacing-sm;
		}

		header {
			justify-content: space-between;
		}

		header time {
			color: $text-secondary;
			font-size: $font-size-12;
		}

		dl {
			display: flex;
			flex-wrap: wrap;
			gap: $spacing-lg;
		}

		dl div {
			display: grid;
			gap: $spacing-xs;
		}

		dt {
			color: $text-secondary;
			font-size: $font-size-12;
		}

		dd {
			margin: 0;
		}

		a {
			color: $text-primary;
		}
	}

	&__message {
		padding: $spacing-md;
		border: 1px solid $border-subtle;
		border-inline-start-color: $color-brand;
		background: $bg-card-hover;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	&__status {
		color: $text-secondary;
		font-size: $font-size-12;
	}

	&__pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: $spacing-md;
		margin-top: $spacing-md;
	}
}
</style>
