<script
	setup
	lang="ts"
>
import GangInvitePrompt from "~/components/GangInvitePrompt.vue";
import GlobalItemDetailModal from "~/components/GlobalItemDetailModal.vue";
import PlayerOnboarding from "~/components/PlayerOnboarding.vue";
import Sidebar from "~/components/Sidebar.vue";
</script>

<template>
	<div class="main-layout">
		<a
			class="skip-link"
			href="#page-content"
		>
			Pular para o conteúdo principal
		</a>
		<Sidebar />

		<!-- Main Content Area -->
		<div class="main-content-wrapper">
			<div
				id="page-content"
				class="page-content"
				tabindex="-1"
			>
				<slot />
			</div>
		</div>

		<GlobalItemDetailModal />
		<GangInvitePrompt />
		<PlayerOnboarding />
	</div>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;
@use "~/assets/scss/mixins" as *;

.main-layout {
	display: flex;
	height: 100vh;
	overflow: hidden;

	// ponytail: stack sidebar and content on mobile
	@media (max-width: $bp-tablet) {
		flex-direction: column;
		height: auto;
		min-height: 100vh;
		overflow: visible;
	}
}

.main-content-wrapper {
	flex: 1;
	display: flex;
	flex-direction: column;
	overflow: hidden;

	// ponytail: allow natural scrolling on mobile
	@media (max-width: $bp-tablet) {
		overflow: visible;
	}
}

.page-content {
	flex: 1;
	overflow-y: auto;
	@include scrollbar-custom;

	&:not(:has(.chat-page)){
		padding: $spacing-lg;
	}

	// ponytail: compact padding on mobile
	@media (max-width: $bp-tablet) {
		overflow-y: visible;
		margin-bottom: 5rem;

		&:not(:has(.chat-page)){
			padding: $spacing-md;
		}
	}
}
</style>
