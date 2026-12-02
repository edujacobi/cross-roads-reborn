<script
	setup
	lang="ts"
>
import { ChevronDown } from "@lucide/vue";

export interface SelectorOption {
	label: string;
	value: string;
	imagePath?: string;
	colorHex?: string;
}

interface Props {
	id: string;
	modelValue?: string;
	label?: string;
	ariaLabel?: string;
	placeholder?: string;
	options: SelectorOption[];
	disabled?: boolean;
	variant?: "collumn" | "row" | "inline";
}

const props = withDefaults(defineProps<Props>(), {
	modelValue: undefined,
	label: undefined,
	placeholder: "Selecione...",
	disabled: false,
	variant: "row",
});

const emit = defineEmits<(e: "update:modelValue", value: string) => void>();

const isOpen = ref(false);
const focusedIndex = ref(-1);
const triggerRef = ref<HTMLButtonElement | null>(null);
const listboxRef = ref<HTMLDivElement | null>(null);

const selectedOption = computed(() => props.options.find((o) => o.value === props.modelValue));
const selectedLabel = computed(() => selectedOption.value?.label || props.placeholder);
const activeOptionId = computed(() =>
	isOpen.value && focusedIndex.value >= 0 && focusedIndex.value < props.options.length
		? `${props.id}-option-${focusedIndex.value}`
		: undefined,
);

function toggle() {
	if (props.disabled) return;
	isOpen.value = !isOpen.value;
}

function close(restoreFocus = true) {
	isOpen.value = false;
	focusedIndex.value = -1;
	if (restoreFocus) triggerRef.value?.focus();
}

function selectOption(value: string) {
	emit("update:modelValue", value);
	close();
}

function handleKeyDown(e: KeyboardEvent) {
	if (props.disabled) return;

	if (!isOpen.value) {
		if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			toggle();
		}
		return;
	}

	switch (e.key) {
		case "ArrowDown":
			e.preventDefault();
			if (props.options.length) {
				focusedIndex.value = (focusedIndex.value + 1) % props.options.length;
			}
			break;
		case "ArrowUp":
			e.preventDefault();
			if (props.options.length) {
				focusedIndex.value = (focusedIndex.value - 1 + props.options.length) % props.options.length;
			}
			break;
		case "Home":
			e.preventDefault();
			focusedIndex.value = props.options.length ? 0 : -1;
			break;
		case "End":
			e.preventDefault();
			focusedIndex.value = props.options.length - 1;
			break;
		case "Enter":
		case " ":
			e.preventDefault();
			if (focusedIndex.value >= 0 && focusedIndex.value < props.options.length) {
				selectOption(props.options[focusedIndex.value].value);
			}
			break;
		case "Escape":
			e.preventDefault();
			close();
			break;
		case "Tab":
			close(false);
			break;
	}
}

function handleClickOutside(e: MouseEvent) {
	const target = e.target as Node;
	if (
		listboxRef.value &&
		!listboxRef.value.contains(target) &&
		triggerRef.value &&
		!triggerRef.value.contains(target)
	) {
		close(false);
	}
}

onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));

watch(isOpen, (open) => {
	if (open) {
		focusedIndex.value = props.options.findIndex((o) => o.value === props.modelValue);
		if (focusedIndex.value === -1) focusedIndex.value = props.options.length ? 0 : -1;
	}
});
</script>

<template>
	<div
		class="base-selector"
		:class="[{ 'is-disabled': disabled, 'is-open': isOpen}, variant]"
	>
		<label
			v-if="label"
			:for="id"
			class="selector-label"
		>
			{{ label }}
		</label>

		<div class="selector-wrapper">
			<button
				:id="id"
				ref="triggerRef"
				type="button"
				role="combobox"
				:disabled="disabled"
				:aria-label="ariaLabel"
				:aria-expanded="isOpen"
				aria-haspopup="listbox"
				:aria-controls="isOpen ? `${id}-listbox` : undefined"
				:aria-activedescendant="activeOptionId"
				class="selector-trigger"
				@click="toggle"
				@keydown="handleKeyDown"
			>
				<span class="selector-trigger-content">
					<NuxtImg
						v-if="selectedOption?.imagePath"
						:src="selectedOption.imagePath"
						alt=""
						width="20"
						height="20"
						class="selector-trigger-image"
					/>
					<span
						v-else-if="selectedOption?.colorHex"
						class="selector-trigger-swatch"
						:style="{ backgroundColor: selectedOption.colorHex }"
					/>
					<span class="selector-trigger-label">{{ selectedLabel }}</span>
				</span>
				<ChevronDown
					:size="16"
					class="selector-chevron"
					:class="{ 'is-open': isOpen }"
					aria-hidden="true"
				/>
			</button>

			<Transition name="selector">
				<div
					v-if="isOpen"
					:id="`${id}-listbox`"
					ref="listboxRef"
					class="selector-dropdown"
					role="listbox"
					:aria-labelledby="id"
				>
					<div
						v-for="(option, index) in options"
						:key="option.value"
						:id="`${id}-option-${index}`"
						role="option"
						:aria-selected="option.value === modelValue"
						tabindex="-1"
						class="selector-option"
						:class="{ 'is-selected': option.value === modelValue, 'is-focused': index === focusedIndex }"
						@click="selectOption(option.value)"
						@keydown.enter.prevent="selectOption(option.value)"
						@keydown.space.prevent="selectOption(option.value)"
						@mouseenter="focusedIndex = index"
					>
						<NuxtImg
							v-if="option.imagePath"
							:src="option.imagePath"
							alt=""
							width="20"
							height="20"
							class="selector-option-image"
						/>
						<span
							v-else-if="option.colorHex"
							class="selector-option-swatch"
							:style="{ backgroundColor: option.colorHex }"
						/>
						<span class="selector-option-label">{{ option.label }}</span>
					</div>
				</div>
			</Transition>
		</div>
	</div>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;
@use "~/assets/scss/mixins" as *;
@use "sass:color";

.base-selector {
	display: flex;
	gap: $spacing-sm;
	min-width: 0;
	max-width: 100%;

	&.row {
		flex-direction: row;
		align-items: center;
		flex-wrap: wrap;
	}

	&.collumn {
		flex-direction: column;
		align-items: flex-start;
	}

	&.inline {
		flex-direction: row;
		align-items: center;

		@media (max-width: $bp-mobile) {
			width: 100%;

			.selector-wrapper {
				width: auto;
			}

			.selector-label {
				margin: 0;
			}
		}
	}

	@media (max-width: $bp-mobile) {
		flex-grow: 1;

		&.row {
			flex-direction: column;
			align-items: flex-start;
			width: 100%;
		}
	}

	.selector-enter-active,
	.selector-leave-active {
		transition: opacity 0.14s ease, transform 0.18s $motion-ease-out;
		transform-origin: top center;
	}

	.selector-enter-from,
	.selector-leave-to {
		opacity: 0;
		transform: translateY(-0.35rem) scale(0.98);
	}

	&.is-disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.selector-label {
		font-size: $font-size-12;
		font-weight: $font-weight-medium;
		color: $text-secondary;
		text-align: right;
		white-space: nowrap;

		@media (max-width: $bp-mobile) {
			text-align: left;
			margin-top: $spacing-sm;
		}
	}

	.selector-wrapper {
		position: relative;
		flex: 1 1 auto;
		width: 15rem;
		min-width: 0;
		max-width: 100%;

		@media (max-width: $bp-mobile) {
			width: 100%;
		}
	}

	.selector-trigger {
		width: 100%;
		@include flex-between;
		gap: $spacing-sm;
		padding: 0.625rem 0.875rem;
		background-color: $bg-card-hover;
		border: 1px solid $border-subtle;
		border-radius: $radius-sm;
		color: $text-primary;
		font-size: $font-size-14;
		font-weight: $font-weight-medium;
		cursor: pointer;
		outline: none;
		@include transition-all;

		&:hover:not(:disabled) {
			background-color: color.adjust($bg-card-hover, $lightness: 6%);
			border-color: $border-focus;
		}

		&:focus-visible {
			@include focus-outline;
		}

		&:disabled {
			cursor: not-allowed;
		}

		.selector-trigger-content {
			display: flex;
			align-items: center;
			gap: $spacing-sm;
			min-width: 0;

			.selector-trigger-label {
				@include truncate;
			}

			.selector-trigger-image {
				flex-shrink: 0;
			}

			.selector-trigger-swatch {
				flex-shrink: 0;
				width: 20px;
				height: 20px;
				border-radius: 50%;
				border: 2px solid $border-subtle;
			}
		}

		.selector-chevron {
			flex-shrink: 0;
			transition: transform $transition-fast ease-in-out;

			&.is-open {
				transform: rotate(180deg);
			}
		}
	}

	.selector-dropdown {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		z-index: 50;
		max-height: 12.5rem;
		overflow-y: auto;
		background-color: $bg-card;
		border: 1px solid $border-card;
		border-radius: $radius-sm;
		box-shadow: $shadow-md;
		padding: 0;
		margin: 0;
		list-style: none;
		@include scrollbar-custom;
	}

	.selector-option {
		display: flex;
		align-items: center;
		gap: $spacing-sm;
		padding: 0.5rem 0.875rem;
		cursor: pointer;
		color: $text-secondary;
		@include transition-bg;

		&:hover,
		&.is-focused {
			background-color: $bg-hover;
		}

		&.is-selected {
			color: $text-primary;
			font-weight: $font-weight-semibold;
		}

		.selector-option-image {
			flex-shrink: 0;
		}

		.selector-option-swatch {
			flex-shrink: 0;
			width: 20px;
			height: 20px;
			border-radius: 50%;
			border: 2px solid $border-subtle;
		}

		.selector-option-label {
			@include truncate;
			font-size: 0.85rem;
		}
	}
}
</style>
