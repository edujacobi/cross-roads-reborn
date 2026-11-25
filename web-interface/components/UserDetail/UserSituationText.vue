<script
	setup
	lang="ts"
>
import { useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import { useDateFormat } from "~/composables/useDateFormat";
import { useSituation } from "~/composables/useSituation";
import { GetJobsDocument, type GetMePageQuery, GetScavengeLocationsDocument } from "~/graphql/generated";

const props = defineProps<{
	user: NonNullable<GetMePageQuery["user"]>;
}>();
const user = computed(() => props.user);
const { result: jobsResult } = useQuery(GetJobsDocument, {}, { enabled: computed(() => user.value.isWorking) });
const currentJob = computed(() => jobsResult.value?.jobs.find((job) => job.id === user.value.currentJobId));
const { result: scavengeLocationsResult } = useQuery(
	GetScavengeLocationsDocument,
	{},
	{ enabled: computed(() => user.value.isScavenging) },
);
const currentScavengeLocation = computed(() =>
	scavengeLocationsResult.value?.scavengeLocations.find((location) => location.id === user.value.scavengingId),
);
type SituationSegment = {
	label: string;
	labelTo?: string;
	targetId?: string;
	targetName?: string;
	detail?: string | null;
	detailTo?: string;
};
const activityTargetId = computed(() => {
	if (user.value.isBeingBeated) return user.value.beatenByUserId;
	if (user.value.isBeating) return user.value.beaterUserId;
	if (user.value.isBeingRobbed) return user.value.robbedByUserId;
	if (user.value.isRobbing) return user.value.robberUserId;
	return null;
});
const situationSegments = computed<SituationSegment[]>(() => {
	const segments: SituationSegment[] = [];
	const addActivity = (label: string, targetId: string | null, fallbackLabel = label) => {
		if (!targetId) {
			segments.push({ label: fallbackLabel });
			return;
		}

		segments.push({
			label,
			targetId,
			targetName:
				targetId === activityTargetId.value
					? (user.value.activityTargetNickname ?? `Jogador ${targetId}`)
					: `Jogador ${targetId}`,
		});
	};

	if (user.value.isDead) return [{ label: "Morto", labelTo: "/cemetery" }];
	if (user.value.isScavenging) {
		segments.push({ label: "Vasculhando", detail: currentScavengeLocation.value?.name });
	}
	if (user.value.isInPrison && user.value.isInHospital) {
		segments.push({ label: "Preso e hospitalizado" });
	} else {
		if (user.value.isInHospital) segments.push({ label: "Hospitalizado" });
		if (user.value.isInPrison) segments.push({ label: "Preso" });
	}
	if (user.value.isBeingBeated) {
		addActivity("Sendo espancado por", user.value.beatenByUserId, "Sendo espancado");
	}
	if (user.value.isBeating) {
		addActivity("Espancando", user.value.beaterUserId);
	}
	if (user.value.isDefendingInvestment) segments.push({ label: "Defendendo investimento" });
	if (user.value.isInGangAction) {
		addActivity("Em ação de gangue", user.value.isRobbing ? user.value.robberUserId : null);
	}
	if (user.value.isBeingRobbed) {
		addActivity("Sendo roubado por", user.value.robbedByUserId, "Sendo roubado");
	}
	if (user.value.isRobbing && !user.value.isInGangAction) {
		if (user.value.robberyLocationId !== null) {
			segments.push({ label: "Roubando", detail: user.value.robberyLocationName ?? "Local desconhecido" });
		} else {
			addActivity("Roubando", user.value.robberUserId);
		}
	}
	if (user.value.isWorking) {
		segments.push({
			label: "Trabalhando como",
			detail: currentJob.value?.name ?? "Trabalho",
			detailTo: "/jobs",
		});
	}
	if (user.value.isInCasino) segments.push({ label: "Apostando no cassino" });
	if (segments.length === 0) segments.push({ label: "Vadiando" });

	return segments;
});
const situationTimers = computed(() => {
	const timers: { label: string; endsAt: string }[] = [];
	if (user.value.isDead && user.value.deadUntil) {
		timers.push({ label: "Morte", endsAt: user.value.deadUntil });
	} else {
		if (user.value.isInPrison && user.value.prisonTime) {
			timers.push({ label: "Prisão", endsAt: user.value.prisonTime });
		}
		if (user.value.isInHospital && user.value.hospitalTime) {
			timers.push({ label: "Hospital", endsAt: user.value.hospitalTime });
		}
		if (user.value.isWorking && user.value.jobEndsIn) {
			timers.push({ label: "Trabalho", endsAt: user.value.jobEndsIn });
		}
	}
	if (user.value.isWanted && user.value.wantedTime) {
		timers.push({ label: "Procurado", endsAt: user.value.wantedTime });
	}
	return timers;
});
const { getSituationImageUrl } = useSituation();
const { relative } = useDateFormat();
</script>

<template>
	<p class="user-situation">
		<NuxtImg
			:src="getSituationImageUrl(user.situationId)"
			class="user-situation__image"
			alt=""
			width="40"
			height="40"
		/>
		<template
			v-for="(segment, index) in situationSegments"
			:key="index"
		>
			<span v-if="index > 0">e</span>
			<NuxtLink
				v-if="segment.labelTo"
				:to="segment.labelTo"
			>
				{{ segment.label }}
			</NuxtLink>
			<span v-else>{{ segment.label }}</span>
			<NuxtLink
				v-if="segment.targetId"
				:to="`/users/${segment.targetId}`"
			>
				{{ segment.targetName }}
			</NuxtLink>
			<span v-if="segment.detail && !segment.detailTo">{{ segment.detail }}</span>
			<NuxtLink
				v-if="segment.detail && segment.detailTo"
				:to="segment.detailTo"
			>
				{{ segment.detail }}
			</NuxtLink>
		</template>
		<time
			v-for="timer in situationTimers"
			:key="timer.label"
			:datetime="timer.endsAt"
			class="user-situation__timer"
		>
			{{ timer.label }}
			termina {{ relative(timer.endsAt, true) }}
		</time>
	</p>
</template>

<style
	lang="scss"
	scoped
>
@use "~/assets/scss/variables" as *;

.user-situation {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6px;
	margin: $spacing-sm 0;
	font-size: 1.2rem;
	font-weight: $font-weight-semibold;

	&__image {
		width: 2.5rem;
	}

	&__timer {
		color: $text-secondary;
		font-size: $font-size-14;
		font-weight: $font-weight-normal;
	}
}
</style>
