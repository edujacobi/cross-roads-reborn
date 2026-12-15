export default defineNuxtRouteMiddleware(async () => {
	if (import.meta.server) return;

	const auth = useAuth();
	await auth.fetchUser();
	if (auth.user.value?.isVip) return;

	useToast().showToast({
		variant: "warning",
		text: "Amigos e Chat estão disponíveis apenas para membros VIP.",
	});
	return navigateTo("/me", { replace: true });
});
