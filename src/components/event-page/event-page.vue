<script setup>
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';

const router = useRouter();
const route = useRoute();

const htmlString = ref('');
const cameFromClock = sessionStorage.getItem('fromClock');

// Get `htmlString` passed via sessionStorage (since `state` doesn't exist in Vue Router)
onMounted(() => {
	const data = sessionStorage.getItem('eventData');
	if (!data || !cameFromClock) {
		router.replace('/');
	} else {
		htmlString.value = data;
		sessionStorage.removeItem('fromClock');
	}
});
</script>

<template>
	<div v-if="htmlString" class="event-content" v-html="htmlString" />
	<div v-else>
		<p>No event data found</p>
	</div>
</template>

<style scoped>
.event-content img {
	max-width: 100%;
}
.event-content a {
	word-break: break-word;
}
</style>
