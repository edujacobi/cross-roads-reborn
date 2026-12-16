<script
	setup
	lang="ts"
>
import { Eye, EyeOff, Flag, Megaphone, Pin, Send, Trash, UserRoundX } from "@lucide/vue";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { onMounted, onUnmounted } from "vue";
import SpecialShopIcon from "~/components/icons/SpecialShopIcon.vue";
import UserPicture from "~/components/UserPicture.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseCard from "~/components/ui/BaseCard.vue";
import BaseEmptyState from "~/components/ui/BaseEmptyState.vue";
import BaseErrorState from "~/components/ui/BaseErrorState.vue";
import BaseModal from "~/components/ui/BaseModal.vue";
import BaseSkeleton from "~/components/ui/BaseSkeleton.vue";
import { useFallbackUserImage } from "~/composables/useFallbackImage";
import {
	ChatScope,
	DeleteChatMessageDocument,
	GetChatMessagesDocument,
	type GetChatMessagesQuery,
	GetChatUnreadCountDocument,
	GetMyPrivateChatsDocument,
	MarkChatReadDocument,
	ReportChatMessageDocument,
	SendChatMessageDocument,
	SetUserIgnoredDocument,
} from "~/graphql/generated";
import { readSseData } from "~/utils/readSseData";

definePageMeta({
	middleware: ["auth", "vip"],
});

useHead({
	title: "Conversas",
});

type ChatMessage = NonNullable<GetChatMessagesQuery["chatMessages"]>["messages"][number];

const auth = useAuth();
const config = useRuntimeConfig();
const route = useRoute();
const router = useRouter();
const { showToast } = useToast();
const { relative } = useDateFormat();
const chatDateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const channels = [
	{ value: ChatScope.Global, label: "Global" },
	{ value: ChatScope.Gang, label: "Gangue" },
	{ value: ChatScope.Private, label: "Privado" },
];
const scope = ref<ChatScope>(ChatScope.Global);
const selectedPrivateChatId = ref<string>();
const content = ref("");
const megaphone = ref(false);
const beforeId = ref<string | undefined>();
const messages = ref<ChatMessage[]>([]);
const messageList = ref<HTMLOListElement | null>(null);
const hasMore = ref(false);
const activePin = ref<NonNullable<GetChatMessagesQuery["chatMessages"]>["activePin"]>(null);
const isLoadingOlder = ref(false);
const streamStatus = ref<"connecting" | "connected" | "reconnecting">("connecting");
const messageForm = ref<HTMLFormElement | null>(null);
const reportTarget = ref<ChatMessage | null>(null);
const reportReason = ref("");
const isReportDialogOpen = ref(false);
const revealedMessageIds = ref(new Set<string>());
let streamController: AbortController | null = null;
let markReadTimer: ReturnType<typeof setTimeout> | null = null;
let pinExpiryTimer: ReturnType<typeof setTimeout> | null = null;
let scrollHeightBeforeOlder: number | null = null;
let shouldFollowLatest = true;
let lastCompositionEndAt: number | null = null;
const MAX_LENGTH = 280;

const targetId = computed(() => {
	if (scope.value === ChatScope.Gang) return auth.user.value?.gangId?.toString();
	if (scope.value === ChatScope.Private) return selectedPrivateChatId.value;
	return undefined;
});
const canLoadMessages = computed(() => scope.value === ChatScope.Global || Boolean(targetId.value));
const {
	result: chatQueryResult,
	loading,
	error,
	refetch,
} = useQuery(
	GetChatMessagesDocument,
	() => ({
		scope: scope.value,
		targetId: targetId.value,
		beforeId: beforeId.value,
		limit: 50,
	}),
	{
		enabled: canLoadMessages,
		fetchPolicy: "network-only",
	},
);
const {
	result: privateChatsQueryResult,
	loading: privateChatsLoading,
	error: privateChatsError,
	refetch: refetchPrivateChats,
} = useQuery(GetMyPrivateChatsDocument, () => ({}), {
	enabled: computed(() => scope.value === ChatScope.Private),
	fetchPolicy: "network-only",
});
const { mutate: sendChatMessage, loading: sending } = useMutation(SendChatMessageDocument);
const { mutate: markChatRead } = useMutation(MarkChatReadDocument);
const { result: chatUnreadResult, refetch: refetchChatUnread } = useQuery(
	GetChatUnreadCountDocument,
	{},
	{
		enabled: computed(() => Boolean(auth.token.value) && Boolean(auth.user.value?.isVip)),
		pollInterval: 30_000,
	},
);
const chatUnreadCounts = computed(() => chatUnreadResult.value?.chatUnreadCount ?? { global: 0, gang: 0, private: 0 });

function hasUnreadForScope(channelScope: ChatScope) {
	if (channelScope === ChatScope.Global) return chatUnreadCounts.value.global > 0;
	if (channelScope === ChatScope.Gang) return chatUnreadCounts.value.gang > 0;
	if (channelScope === ChatScope.Private) return chatUnreadCounts.value.private > 0;
	return false;
}
const { mutate: reportChatMessage, loading: reporting } = useMutation(ReportChatMessageDocument);
const { mutate: deleteChatMessage, loading: deleting } = useMutation(DeleteChatMessageDocument);
const { mutate: setUserIgnored, loading: ignoring } = useMutation(SetUserIgnoredDocument);
const activeChat = computed(() => chatQueryResult.value?.chatMessages ?? null);
const activePinMessage = computed(
	() => messages.value.find((message) => message.id === activePin.value?.messageId) ?? null,
);
const privateChats = computed(() => privateChatsQueryResult.value?.myPrivateChats ?? []);
const activePrivateChat = computed(() => privateChats.value.find((chat) => chat.userId === targetId.value) ?? null);
const activePrivateChatName = computed(
	() => activePrivateChat.value?.nickname ?? (targetId.value ? `Jogador ${targetId.value}` : ""),
);
const deleteTarget = ref<ChatMessage | null>(null);
const isDeleteDialogOpen = ref(false);

watch(
	() => [scope.value, targetId.value],
	() => {
		beforeId.value = undefined;
		messages.value = [];
		activePin.value = null;
		hasMore.value = false;
		isLoadingOlder.value = false;
		scrollHeightBeforeOlder = null;
		shouldFollowLatest = true;
		megaphone.value = false;
		revealedMessageIds.value = new Set();
		if (canLoadMessages.value) void refetch();
	},
);

watch(
	() => [route.query.scope, route.query.userId],
	() => {
		if (route.query.scope === "PRIVATE" && typeof route.query.userId === "string") {
			scope.value = ChatScope.Private;
			selectedPrivateChatId.value = route.query.userId;
		}
	},
	{ immediate: true },
);

watch(activeChat, async (page) => {
	if (!page) return;
	const wasLoadingOlder = isLoadingOlder.value;
	messages.value = isLoadingOlder.value ? [...page.messages, ...messages.value] : page.messages;
	hasMore.value = page.hasMore;
	activePin.value = page.activePin ?? null;
	isLoadingOlder.value = false;
	if (!wasLoadingOlder) await markCurrentChatRead();
});

watch(messages, async () => {
	await nextTick();
	const list = messageList.value;
	if (!list) return;
	if (scrollHeightBeforeOlder !== null) {
		list.scrollTop += list.scrollHeight - scrollHeightBeforeOlder;
		scrollHeightBeforeOlder = null;
		return;
	}
	if (shouldFollowLatest) list.scrollTop = list.scrollHeight;
});

watch(activePin, (pin) => {
	if (pinExpiryTimer) clearTimeout(pinExpiryTimer);
	if (!pin) return;
	pinExpiryTimer = setTimeout(
		() => {
			activePin.value = null;
			pinExpiryTimer = null;
		},
		Math.max(0, new Date(pin.expiresAt).getTime() - Date.now()),
	);
});

function showFeedback(success: boolean, message: string) {
	showToast({ variant: success ? "success" : "error", text: message });
}

async function markCurrentChatRead() {
	try {
		const response = await markChatRead({ scope: scope.value, targetId: targetId.value });
		const result = response?.data?.markChatRead;
		if (!result?.success) showFeedback(false, result?.message ?? "Não foi possível marcar o chat como lido.");
		else void refetchChatUnread();
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

function normalizeChatMessage(value: unknown): ChatMessage | null {
	if (typeof value !== "object" || value === null) return null;
	const message = value as Record<string, unknown>;

	if (
		!(typeof message.id === "string" || typeof message.id === "number") ||
		typeof message.scope !== "string" ||
		typeof message.senderId !== "string" ||
		typeof message.content !== "string" ||
		typeof message.createdAt !== "string" ||
		!Object.values(ChatScope).includes(message.scope as ChatScope)
	)
		return null;

	return {
		id: String(message.id),
		scope: message.scope as ChatScope,
		senderId: message.senderId,
		senderNickname: typeof message.senderNickname === "string" ? message.senderNickname : null,
		senderAvatarUrl: typeof message.senderAvatarUrl === "string" ? message.senderAvatarUrl : null,
		senderAvatarDecoration:
			typeof message.senderAvatarDecoration === "string" ? message.senderAvatarDecoration : "default",
		recipientId: typeof message.recipientId === "string" ? message.recipientId : null,
		gangId: message.gangId === null || message.gangId === undefined ? null : String(message.gangId),
		gangRole: typeof message.gangRole === "string" ? message.gangRole : null,
		content: message.content,
		isIgnored: message.isIgnored === true,
		canIgnore: message.canIgnore === true,
		isOfficial: message.isOfficial === true,
		promotedAt: typeof message.promotedAt === "string" ? message.promotedAt : null,
		createdAt: message.createdAt,
	};
}

function formatChatDate(value: string) {
	return chatDateFormatter.format(new Date(value));
}

function getPrivateChatPreview(chat: (typeof privateChats.value)[number]) {
	const prefix = chat.lastMessage.senderId === auth.user.value?.userId ? "Você: " : "";
	return `${prefix}${chat.lastMessage.content}`;
}

function selectPrivateChat(userId: string) {
	scope.value = ChatScope.Private;
	selectedPrivateChatId.value = userId;
	void router.replace({ query: { ...route.query, scope: "PRIVATE", userId } });
}

function getMessageClasses(message: ChatMessage) {
	return {
		"chat-page__message--official": message.isOfficial,
		"chat-page__message--promoted": Boolean(message.promotedAt),
	};
}

function isMessageHidden(message: ChatMessage) {
	return message.isIgnored && !revealedMessageIds.value.has(message.id);
}

function toggleMessageVisibility(message: ChatMessage) {
	const nextIds = new Set(revealedMessageIds.value);
	if (nextIds.has(message.id)) nextIds.delete(message.id);
	else nextIds.add(message.id);
	revealedMessageIds.value = nextIds;
}

function scheduleMarkRead() {
	if (!shouldFollowLatest) return;
	if (markReadTimer) clearTimeout(markReadTimer);

	markReadTimer = setTimeout(() => {
		markReadTimer = null;
		void markCurrentChatRead();
	}, 300);
}

function isForCurrentChat(message: ChatMessage) {
	if (message.scope !== scope.value) return false;
	if (scope.value === ChatScope.Global) return true;
	if (scope.value === ChatScope.Gang) return String(message.gangId) === targetId.value;

	return Boolean(
		targetId.value &&
			auth.user.value?.userId &&
			((message.senderId === auth.user.value.userId && message.recipientId === targetId.value) ||
				(message.senderId === targetId.value && message.recipientId === auth.user.value.userId)),
	);
}

function handleStreamEvent(serialized: string) {
	const event: unknown = JSON.parse(serialized);

	if (typeof event !== "object" || event === null) return;

	const data = event as Record<string, unknown>;

	if (data.type === "connected") {
		streamStatus.value = "connected";
		void refetch();
		return;
	}

	const cutoff = data.cutoff;
	if (data.type === "messages-expired" && typeof cutoff === "string") {
		const cutoffDate = new Date(cutoff);
		messages.value = messages.value.filter((message) => new Date(message.createdAt) >= cutoffDate);
		if (scope.value === ChatScope.Private) void refetchPrivateChats();
		return;
	}

	const incomingMessage = normalizeChatMessage(data.message);

	if (
		data.type === "message" &&
		scope.value === ChatScope.Private &&
		incomingMessage?.scope === ChatScope.Private &&
		(auth.user.value?.userId === incomingMessage.senderId || auth.user.value?.userId === incomingMessage.recipientId)
	) {
		void refetchPrivateChats();
	}

	if (data.type === "message" && incomingMessage && isForCurrentChat(incomingMessage)) {
		if (!messages.value.some((message) => message.id === incomingMessage.id)) {
			messages.value = [...messages.value, incomingMessage];
			scheduleMarkRead();
		}
		if (incomingMessage.promotedAt && incomingMessage.scope === ChatScope.Global) {
			activePin.value = {
				messageId: incomingMessage.id,
				expiresAt: new Date(new Date(incomingMessage.promotedAt).getTime() + 24 * 60 * 60_000).toISOString(),
			};
		}
		return;
	}

	if (data.type === "message-deleted" && (typeof data.messageId === "string" || typeof data.messageId === "number")) {
		messages.value = messages.value.filter((message) => message.id !== String(data.messageId));
		if (activePin.value?.messageId === String(data.messageId)) activePin.value = null;
		if (scope.value === ChatScope.Private) void refetchPrivateChats();
	}
}

async function listenForChatEvents(controller: AbortController, token: string) {
	const signal = controller.signal;

	while (!signal.aborted) {
		try {
			const response = await fetch(`${config.public.apiBaseUrl}/sse/chat`, {
				headers: { Authorization: `Bearer ${token}` },
				signal,
			});

			for await (const event of readSseData(response)) {
				handleStreamEvent(event);
			}
		} catch {
			if (signal.aborted) return;
		}

		if (signal.aborted) return;

		streamStatus.value = "reconnecting";
		await new Promise((resolve) => setTimeout(resolve, 3_000));
	}
}

function connectChatStream() {
	streamController?.abort();
	const token = auth.token.value;

	if (!token || !import.meta.client) return;

	streamStatus.value = "connecting";
	streamController = new AbortController();

	void listenForChatEvents(streamController, token);
}

function handleMessageKeydown(event: KeyboardEvent) {
	if (event.key !== "Enter" || event.shiftKey) return;
	event.preventDefault();

	if (event.isComposing) return;
	// Safari may dispatch the confirming Enter after compositionend.
	if (lastCompositionEndAt !== null && Math.abs(event.timeStamp - lastCompositionEndAt) < 50) return;

	messageForm.value?.requestSubmit();
}

function handleMessageCompositionEnd(event: CompositionEvent) {
	lastCompositionEndAt = event.timeStamp;
}

async function submitMessage() {
	if (!canLoadMessages.value || !content.value.trim()) return;
	try {
		const response = await sendChatMessage({
			scope: scope.value,
			targetId: targetId.value,
			content: content.value,
			megaphone: megaphone.value,
		});

		const mutationResult = response?.data?.sendChatMessage;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível enviar a mensagem.");

		if (!mutationResult?.success) return;

		content.value = "";
		megaphone.value = false;
		await refetch();
		if (scope.value === ChatScope.Private) void refetchPrivateChats();
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

async function loadOlderMessages() {
	const firstMessage = messages.value[0];
	if (!firstMessage || !hasMore.value || loading.value) return;

	if (messageList.value) scrollHeightBeforeOlder = messageList.value.scrollHeight;

	isLoadingOlder.value = true;
	beforeId.value = firstMessage.id;

	await refetch({
		scope: scope.value,
		targetId: targetId.value,
		beforeId: firstMessage.id,
		limit: 50,
	});
}

function updateScrollFollowState() {
	const list = messageList.value;

	if (list) {
		const wasFollowingLatest = shouldFollowLatest;
		shouldFollowLatest = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
		if (!wasFollowingLatest && shouldFollowLatest) scheduleMarkRead();
	}
}

function openReportDialog(message: ChatMessage) {
	reportTarget.value = message;
	reportReason.value = "";
	isReportDialogOpen.value = true;
}

async function ignoreMessageSender(message: ChatMessage) {
	try {
		const response = await setUserIgnored({ userId: message.senderId, ignored: true });
		const mutationResult = response?.data?.setUserIgnored;
		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível ignorar o jogador.");
		if (mutationResult?.success) {
			revealedMessageIds.value = new Set();
			await Promise.all([refetch(), refetchPrivateChats()]);
		}
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

async function submitReport() {
	if (!reportTarget.value) return;
	try {
		const response = await reportChatMessage({
			messageId: reportTarget.value.id,
			reason: reportReason.value,
		});

		const mutationResult = response?.data?.reportChatMessage;

		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível enviar a denúncia.");

		if (mutationResult?.success) isReportDialogOpen.value = false;
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

function requestDelete(message: ChatMessage) {
	deleteTarget.value = message;
	isDeleteDialogOpen.value = true;
}

async function confirmDelete() {
	if (!deleteTarget.value) return;
	try {
		const response = await deleteChatMessage({ messageId: deleteTarget.value.id, scope: scope.value });
		const mutationResult = response?.data?.deleteChatMessage;

		showFeedback(mutationResult?.success ?? false, mutationResult?.message ?? "Não foi possível remover a mensagem.");

		if (mutationResult?.success) {
			isDeleteDialogOpen.value = false;
			deleteTarget.value = null;
			await refetch();
		}
	} catch (caughtError: unknown) {
		showFeedback(false, caughtError instanceof Error ? caughtError.message : String(caughtError));
	}
}

watch(() => auth.token.value, connectChatStream);

onMounted(connectChatStream);
onUnmounted(() => {
	streamController?.abort();
	if (markReadTimer) clearTimeout(markReadTimer);
	if (pinExpiryTimer) clearTimeout(pinExpiryTimer);
});
</script>

<template>
	<main class="chat-page">
		<BaseErrorState
			v-if="error"
			title="Não foi possível carregar o chat"
			description="Tente novamente quando a conexão estiver disponível."
		/>

		<BaseCard
			v-else
			class="chat-page__card"
			:title="scope === ChatScope.Global ? 'Chat global'
					: scope === ChatScope.Gang ? 'Chat da gangue'
					: 'Mensagem privada'"
		>
			<template #actions>
				<nav
					class="chat-page__channels"
					aria-label="Canais de conversa"
				>
					<BaseButton
						v-for="channel in channels"
						:key="channel.value"
						:variant="scope === channel.value ? 'primary' : 'secondary'"
						:disabled="channel.value === ChatScope.Gang && !auth.user.value?.gangId"
						:aria-pressed="scope === channel.value"
						@click="scope = channel.value"
					>
						{{ channel.label }}
						<span
							v-if="hasUnreadForScope(channel.value)"
							class="chat-page__channel-dot"
							aria-hidden="true"
						/>
					</BaseButton>
				</nav>
			</template>

			<aside
				v-if="activePin && scope === ChatScope.Global"
				class="chat-page__pin"
				aria-label="Mensagem em destaque"
			>
				<strong>
					<Pin :size="16" />
					Mensagem fixada
				</strong>
				<div class="chat-page__pin-content">
					<p v-if="!activePinMessage || !isMessageHidden(activePinMessage)">
						{{ activePinMessage?.content ?? "A mensagem em destaque está carregando." }}
					</p>
					<p v-else>Mensagem de jogador ignorado.</p>
					<BaseButton
						v-if="activePinMessage?.isIgnored"
						size="sm"
						variant="ghost"
						no-text
						:aria-label="isMessageHidden(activePinMessage) ? 'Mostrar mensagem fixada' : 'Ocultar mensagem fixada'"
						:aria-pressed="!isMessageHidden(activePinMessage)"
						@click="toggleMessageVisibility(activePinMessage)"
					>
						<Eye
							v-if="isMessageHidden(activePinMessage)"
							:size="16"
							aria-hidden="true"
						/>
						<EyeOff
							v-else
							:size="16"
							aria-hidden="true"
						/>
					</BaseButton>
				</div>
				<time :datetime="activePin.expiresAt">Fixada até {{ formatChatDate(activePin.expiresAt) }}</time>
			</aside>

			<section class="chat-page__conversation">
				<aside
					v-if="scope === ChatScope.Private"
					class="chat-page__private-sidebar"
				>
					<h2>Mensagens diretas</h2>
					<div
						v-if="privateChatsError"
						class="chat-page__private-list-error"
						role="alert"
					>
						Não foi possível carregar as conversas.
						<BaseButton
							variant="secondary"
							@click="refetchPrivateChats()"
						>
							Tentar novamente
						</BaseButton>
					</div>
					<BaseSkeleton
						v-else-if="privateChatsLoading && !privateChats.length"
						width="100%"
						height="4rem"
					/>
					<p
						v-else-if="!privateChats.length"
						class="chat-page__private-list-empty"
					>
						Suas conversas recentes aparecerão aqui.
					</p>
					<nav
						v-else
						class="chat-page__private-chat-list"
						aria-label="Conversas privadas"
					>
						<button
							v-for="chat in privateChats"
							:key="chat.userId"
							type="button"
							class="chat-page__private-chat"
							:aria-pressed="targetId === chat.userId"
							@click="selectPrivateChat(chat.userId)"
						>
							<UserPicture
								:image-url="chat.avatarUrl ?? useFallbackUserImage(chat.userId)"
								:decoration="chat.avatarDecoration"
								alt=""
								:width="36"
								:height="36"
								:lazy="true"
								image-class="member-avatar"
							/>
							<span class="chat-page__private-chat-copy">
								<strong>{{ chat.nickname || `Jogador ${chat.userId}` }}</strong>
								<span>{{ getPrivateChatPreview(chat) }}</span>
							</span>
							<time :datetime="chat.lastMessage.createdAt">
								{{ relative(chat.lastMessage.createdAt, true) }}
							</time>
						</button>
					</nav>
				</aside>

				<div class="chat-page__conversation-main">
					<header
						v-if="scope === ChatScope.Private && targetId"
						class="chat-page__private-header"
					>
						<UserPicture
							:image-url="activePrivateChat?.avatarUrl ?? useFallbackUserImage(targetId)"
							:decoration="activePrivateChat?.avatarDecoration ?? 'default'"
							alt=""
							:width="36"
							:height="36"
							:lazy="true"
							image-class="member-avatar"
						/>
						<strong>{{ activePrivateChatName }}</strong>
					</header>

					<BaseButton
						v-if="hasMore"
						variant="secondary"
						:disabled="isLoadingOlder || loading"
						@click="loadOlderMessages"
					>
						{{ isLoadingOlder ? "Carregando..." : "Carregar mensagens anteriores" }}
					</BaseButton>

					<BaseSkeleton
						v-if="loading && !messages.length"
						width="100%"
						height="14rem"
					/>

					<BaseEmptyState v-else-if="!messages.length && !loading">
						<h3>
							{{
								scope === ChatScope.Private && !targetId
									? "Selecione uma conversa"
									: canLoadMessages
										? "Ainda não há mensagens"
										: "Você não participa de uma gangue"
							}}
						</h3>
						<p>Mensagens comuns são removidas após 30 dias.</p>
					</BaseEmptyState>

					<ol
						ref="messageList"
						v-else
						class="chat-page__messages"
						aria-label="Mensagens da conversa"
						aria-live="polite"
						aria-relevant="additions"
						@scroll="updateScrollFollowState"
					>
						<li
							v-for="message in messages"
							:key="message.id"
							class="chat-page__message"
							:class="getMessageClasses(message)"
						>
							<UserPicture
								:image-url="message.senderAvatarUrl ?? useFallbackUserImage(message.senderId)"
								:decoration="message.senderAvatarDecoration"
								alt=""
								:width="40"
								:height="40"
								:lazy="true"
								image-class="member-avatar"
							/>
							<div class="chat-page__message-body">
								<header>
									<NuxtLink
										class="chat-page__sender"
										:to="`/users/${message.senderId}`"
									>
										{{ message.senderNickname || `Jogador ${message.senderId}` }}
									</NuxtLink>
									<span
										v-if="scope === ChatScope.Gang && message.gangRole"
										class="chat-page__role"
									>
										{{ message.gangRole }}
									</span>
									<span
										v-if="message.isOfficial"
										class="chat-page__official-label"
									>
										Comunicado oficial
									</span>
									<span
										v-if="message.promotedAt"
										class="chat-page__megaphone-label"
									>
										<Megaphone :size="14" />
										Megafone
									</span>
									<time
										:datetime="message.createdAt"
										:data-popover-text="formatChatDate(message.createdAt)"
									>
										{{ relative(message.createdAt, true) }}
									</time>
								</header>

								<div class="chat-page__message-body--content">
									<div
										v-if="isMessageHidden(message)"
										class="chat-page__ignored-message"
									>
										<span>Mensagem de jogador ignorado.</span>
										<BaseButton
											size="sm"
											variant="ghost"
											:aria-label="`Mostrar mensagem de ${message.senderNickname || `Jogador ${message.senderId}`}`"
											@click="toggleMessageVisibility(message)"
										>
											<Eye
												:size="16"
												aria-hidden="true"
											/>
											Mostrar mensagem
										</BaseButton>
									</div>
									<p v-else>{{ message.content }}</p>
									<aside class="chat-page__message-body--actions">
										<BaseButton
											v-if="message.isIgnored && !isMessageHidden(message)"
											size="sm"
											variant="ghost"
											no-text
											aria-label="Ocultar mensagem novamente"
											data-popover-text="Ocultar mensagem"
											@click="toggleMessageVisibility(message)"
										>
											<EyeOff :size="16" />
										</BaseButton>
										<BaseButton
											v-if="message.canIgnore && !message.isIgnored"
											size="sm"
											variant="ghost"
											:disabled="ignoring"
											no-text
											aria-label="Ignorar jogador"
											data-popover-text="Ignorar jogador"
											@click="ignoreMessageSender(message)"
										>
											<UserRoundX :size="16" />
										</BaseButton>
										<BaseButton
											v-if="scope === ChatScope.Global && auth.canWrite.value"
											size="sm"
											variant="ghost"
											:disabled="deleting"
											no-text
											@click="requestDelete(message)"
											aria-label="Remover"
											data-popover-text="Remover"
										>
											<Trash :size="16" />
										</BaseButton>
										<BaseButton
											size="sm"
											variant="ghost"
											no-text
											@click="openReportDialog(message)"
											aria-label="Denunciar"
											data-popover-text="Denunciar"
										>
											<Flag :size="16" />
										</BaseButton>
									</aside>
								</div>
							</div>
						</li>
					</ol>

					<form
						v-if="canLoadMessages && activeChat?.canSend !== false"
						ref="messageForm"
						class="chat-page__composer"
						action="/chat"
						method="post"
						@submit.prevent="submitMessage"
					>
						<label
							for="chat-message"
							class="visually-hidden"
						>
							Mensagem
						</label>
						<p
							id="chat-message-help"
							class="visually-hidden"
						>
							Até {{ MAX_LENGTH }} caracteres. Enter envia; Shift+Enter cria uma nova linha.
						</p>
						<div
							class="chat-page__composer-input"
							:class="{'chat-page__composer-input--megaphone': megaphone}"
						>
							<textarea
								id="chat-message"
								v-model="content"
								name="message"
								rows="1"
								required
								:placeholder="`Conversar no chat ${scope === ChatScope.Global ? 'Global' : scope === ChatScope.Gang ? 'da Gangue' : 'privado'}...`"
								aria-describedby="chat-message-help"
								@keydown="handleMessageKeydown"
								@compositionend="handleMessageCompositionEnd"
							></textarea>
							<BaseButton
								type="submit"
								variant="secondary"
								class="chat-page__send-button"
								:disabled="sending || !content.trim()"
								no-text
							>
								<Send
									:size="18"
									aria-hidden="true"
								/>
								<span class="visually-hidden">Enviar mensagem</span>
							</BaseButton>
						</div>
						<footer>
							<span
								class="chat-page__message-length"
								:class="{surpassed: content.length > MAX_LENGTH}"
							>
								{{ content.length }}
								/ {{ MAX_LENGTH }}
							</span>
							<label
								v-if="scope === ChatScope.Global"
								class="chat-page__megaphone-control"
							>
								<input
									v-model="megaphone"
									type="checkbox"
									name="megaphone"
								>
								Usar <Megaphone :size="12" /> <strong>Megafone</strong> por
								<SpecialShopIcon
									:size="14"
									variant="solid"
								/>
								50 moedas especiais
							</label>
						</footer>
					</form>
					<p
						v-else-if="scope === ChatScope.Private && targetId"
						class="chat-page__private-blocked"
					>
						Novas mensagens privadas não estão disponíveis nesta conversa.
					</p>
				</div>
			</section>
		</BaseCard>

		<BaseModal
			v-model:open="isReportDialogOpen"
			title="Denunciar mensagem"
			description="A moderação receberá a mensagem e o motivo da denúncia."
		>
			<form
				id="report-chat-message-form"
				class="chat-page__report-form"
				action="/chat"
				method="post"
				@submit.prevent="submitReport"
			>
				<label for="report-reason">Motivo da denúncia</label>
				<textarea
					id="report-reason"
					v-model="reportReason"
					name="reason"
					:maxlength="1_000"
					required
				></textarea>
				<BaseButton
					type="submit"
					:disabled="reporting || !reportReason.trim()"
				>
					{{ reporting ? "Enviando..." : "Enviar denúncia" }}
				</BaseButton>
			</form>
		</BaseModal>
		<BaseModal
			v-model:open="isDeleteDialogOpen"
			title="Remover mensagem"
		>
			<p>A mensagem deixará de aparecer no chat. A ação será registrada na auditoria.</p>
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
@use "~/assets/scss/mixins" as *;

.chat-page {
	height: calc(100dvh - $spacing-xl);

	&__card {
		block-size: 100%;
	}

	&__channels {
		display: inline-flex;
		flex-wrap: wrap;
		gap: $spacing-sm;
	}

	&__channel-dot {
		width: 8px;
		height: 8px;
		border-radius: $radius-full;
		background-color: $color-danger;
		box-shadow: 0 0 8px 0 $color-danger;
		flex-shrink: 0;
	}

	&__hint {
		margin: 0;
		color: $text-secondary;
		font-size: $font-size-14;
	}

	&__card :deep(.base-card__body) {
		display: flex;
		flex-direction: column;
		gap: 0;
		min-block-size: 0;
		padding: 0;
	}

	&__conversation {
		display: flex;
		flex: 1 1 0;
		min-inline-size: 0;
		min-block-size: 0;
	}

	&__private-sidebar {
		display: flex;
		flex: 0 0 17rem;
		flex-direction: column;
		gap: $spacing-sm;
		min-inline-size: 0;
		min-block-size: 0;
		padding: $spacing-sm;
		border-inline-end: 1px solid $border-subtle;
		background: $bg-card;

		h2 {
			margin: 0;
			font-size: $font-size-14;
		}
	}

	&__private-chat-list {
		@include scrollbar-custom();
		display: flex;
		flex-direction: column;
		gap: $spacing-xs;
		min-block-size: 0;
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}

	&__private-chat {
		display: flex;
		align-items: center;
		gap: $spacing-sm;
		inline-size: 100%;
		min-inline-size: 0;
		padding: $spacing-sm;
		border: 0;
		border-radius: $radius-md;
		background: transparent;
		color: $text-primary;
		font: inherit;
		text-align: start;
		cursor: pointer;
		transition: background-color $transition-fast ease;

		&:hover,
		&[aria-pressed="true"] {
			background: $bg-card-hover;
		}

		&:focus-visible {
			outline: 2px solid $color-brand;
			outline-offset: -2px;
		}

		time {
			flex: 0 0 auto;
			color: $text-muted;
			font-size: $font-size-12;
			white-space: nowrap;
		}
	}

	&__private-chat-copy {
		display: grid;
		flex: 1 1 0;
		gap: 0.125rem;
		min-inline-size: 0;

		strong,
		> span {
			overflow: hidden;
			text-overflow: ellipsis;
		}

		strong {
			font-size: $font-size-14;
			font-weight: $font-weight-semibold;
			white-space: nowrap;
		}

		> span {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
			color: $text-secondary;
			font-size: $font-size-12;
			line-height: 1.35;
			overflow-wrap: anywhere;
		}
	}

	&__private-list-empty,
	&__private-list-error {
		margin: 0;
		color: $text-secondary;
		font-size: $font-size-12;
	}

	&__private-list-error {
		display: grid;
		gap: $spacing-sm;
	}

	&__conversation-main {
		display: flex;
		flex: 1 1 0;
		flex-direction: column;
		min-inline-size: 0;
		min-block-size: 0;
	}

	&__private-header {
		display: flex;
		align-items: center;
		gap: $spacing-sm;
		min-block-size: 3.5rem;
		padding: $spacing-sm $spacing-md;
		border-bottom: 1px solid $border-subtle;

		strong {
			min-inline-size: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	&__status {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: $spacing-sm;
		width: 100%;

		h2 {
			margin: 0;
			font-size: $font-size-16;
		}

		span {
			color: $text-secondary;
			font-size: $font-size-12;
		}
	}

	&__pin {
		padding: $spacing-md;
		border: 1px solid #d6aa46;
		background: color-mix(in srgb, #d6aa46 12%, transparent);
		color: #f0c65c;

		p {
			margin: $spacing-xs 0;
			font-size: 1.2rem;
			font-weight: 700;
			overflow-wrap: anywhere;
		}

		time {
			font-size: $font-size-12;
		}
	}

	&__pin-content {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: $spacing-sm;
	}

	&__messages {
		@include scrollbar-custom();
		display: flex;
		flex-direction: column;
		flex: 1 1 0;
		gap: 0;
		min-block-size: 0;
		overflow-y: auto;
		overscroll-behavior-y: contain;
		list-style: none;
		margin: 0;
		padding-block: $spacing-sm 0;
	}

	&__message {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-items: start;
		gap: $spacing-sm;
		padding: $spacing-sm $spacing-md $spacing-md $spacing-md;
		font-size: $font-size-14;
		transition: background-color $transition-fast ease;
		overflow-wrap: anywhere;
		position: relative;

		&:hover {
			background: $bg-card-hover;
		}

		header {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
			gap: $spacing-sm;
		}

		header time {
			color: $text-muted;
			font-size: $font-size-12;
		}

		p {
			margin: $spacing-xs 0 0;
			line-height: 1.45;
			white-space: pre-wrap;
		}

		&--promoted {
			background-color: color-mix(in srgb, #d6aa46 15%, transparent);

			&:hover {
				background: color-mix(in srgb, #d6aa46 20%, transparent);
			}

			p {
				color: #f0c65c;
				font-size: $font-size-16;
				font-weight: $font-weight-bold;
			}
		}

		&:hover &-body--actions,
		&:focus-within &-body--actions {
			display: flex;
		}

		&-length {
			font-size: $font-size-12;
			color: $text-secondary;

			&.surpassed {
				color: $color-danger;
			}
		}
	}

	&__message-body {
		min-inline-size: 0;

		&--content {
			display: flex;
			width: 100%;
			gap: $spacing-sm;
			justify-content: space-between;
		}

		&--actions {
			position: absolute;
			right: $spacing-md;
			top: $spacing-sm;
			gap: $spacing-sm;
			display: none;
		}
	}

	@media (hover: none) {
		&__message-body--actions {
			position: static;
			display: flex;
			justify-content: flex-end;
		}
	}

	&__ignored-message {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: $spacing-sm;
		color: $text-secondary;
		font-style: italic;
	}

	&__private-blocked {
		margin: 0;
		padding: $spacing-md;
		border-top: 1px solid $border-subtle;
		color: $text-secondary;
		text-align: center;
	}

	&__sender {
		color: $color-brand;
		font-weight: $font-weight-bold;
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	&__role,
	&__official-label,
	&__megaphone-label {
		padding: 0.125rem 0.375rem;
		border-radius: $radius-full;
		background: $bg-card-hover;
		color: $text-secondary;
		font-size: $font-size-12;

		svg {
			vertical-align: text-bottom;
		}
	}

	&__official-label {
		color: $color-brand;
	}

	&__megaphone-label {
		background: color-mix(in srgb, #d6aa46 15%, transparent);
		color: #f0c65c;
		font-weight: 600;
	}

	&__composer {
		display: grid;
		gap: $spacing-xs;
		padding: $spacing-md $spacing-md;
		border-top: 1px solid $border-subtle;
		background: $bg-card;
		margin-top: auto;

		footer {
			display: flex;
			justify-content: space-between;
			gap: $spacing-sm
		}
	}

	&__composer-label {
		color: $text-secondary;
		font-size: $font-size-12;
		font-weight: $font-weight-semibold;
	}

	&__composer-input {
		display: flex;
		align-items: flex-end;
		gap: $spacing-sm;
		padding: $spacing-xs;
		border: 1px solid $border-subtle;
		border-radius: $radius-md;
		background: $bg-input;

		&:focus-within {
			outline: 2px solid $color-brand;
			outline-offset: 2px;
		}

		textarea {
			@include scrollbar-custom();
			flex: 1 1 auto;
			min-inline-size: 0;
			min-block-size: 2.75rem;
			max-block-size: 10rem;
			padding: $spacing-sm;
			border: 0;
			border-radius: $radius-sm;
			background: transparent;
			color: $text-primary;
			line-height: 1.5;
			resize: none;
			outline: 0;
			font-size: $font-size-14;
		}

		&--megaphone {
			background: color-mix(in srgb, #d6aa46 5%, transparent);
			border-color: #d6aa46;
		}
	}

	&__send-button {
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		padding: $spacing-sm;
	}

	&__report-form {
		display: grid;
		gap: $spacing-sm;

		label {
			font-weight: $font-weight-semibold;
		}

		textarea {
			width: 100%;
			min-height: 5rem;
			padding: $spacing-sm;
			border: 1px solid $border-subtle;
			border-radius: $radius-sm;
			background: $bg-input;
			color: $text-primary;
			font: inherit;
			font-size: max(1rem, 1em);
			resize: vertical;

			&:focus-visible {
				outline: 3px solid $color-brand;
				outline-offset: 2px;
			}
		}
	}

	&__megaphone-control {
		input {
			margin-right: $spacing-xs;
		}

		display: flex;
		align-items: center;
		gap: $spacing-xs;
		min-block-size: 2rem;
		color: $text-secondary;
		font-size: $font-size-12;
	}

	@media (max-width: $bp-mobile) {
		&__card {
			min-block-size: min(66dvh, 40rem);
		}

		&__conversation {
			flex-direction: column;
		}

		&__private-sidebar {
			flex: 0 0 auto;
			block-size: 9.5rem;
			border-inline-end: 0;
			border-bottom: 1px solid $border-subtle;
		}

		&__private-chat-list {
			flex-direction: row;
			overflow-x: auto;
			overflow-y: hidden;
			padding-block-end: $spacing-xs;
		}

		&__private-chat {
			flex: 0 0 14rem;
		}

		&__message {
			gap: $spacing-sm;
			padding-inline: $spacing-sm;
		}

		&__composer {
			padding: $spacing-sm;
		}
	}
}
</style>
