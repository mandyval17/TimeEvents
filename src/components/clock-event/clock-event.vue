<template>
	<div
		class="h-screen w-screen bg-[#121212] flex justify-center items-center"
		@click="handleClockClick"
	>
		<!-- Loading overlay -->
		<div
			v-if="`loading`"
			class="fixed inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center z-20"
		>
			<div class="mb-3">
				<div
					class="w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin"
				></div>
			</div>
			<p class="text-white text-center max-w-[80%] text-lg">
				Generating event for {{ currentTime.hours }}:{{
					currentTime.minutes.toString().padStart(2, '0')
				}}
			</p>
			<button
				class="text-[#aaa] mt-2 hover:underline"
				@click.stop="cancelRequest"
			>
				Cancel
			</button>
		</div>

		<!-- Clock container -->
		<div
			class="relative w-80 h-80 rounded-full bg-gradient-to-b from-[#1e1e1e] to-[#0a0a0a] shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(255,255,255,0.05)] cursor-pointer"
		>
			<!-- Digital time display -->
			<p class="w-full text-center mt-12 text-white font-mono tracking-wider">
				{{ formattedTime }}
			</p>

			<!-- Clock center -->
			<div
				class="absolute top-1/2 left-1/2 w-3.5 h-3.5 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2 z-10 shadow-[0_0_10px_rgba(255,255,255,0.6)]"
			></div>

			<!-- Clock hands -->
			<div
				v-for="(hand, idx) in hands"
				:key="idx"
				class="absolute top-1/2 left-1/2 origin-bottom rounded-full filter drop-shadow-[0_0_5px_rgba(0,0,0,0.5)]"
				:style="{
					width: `${hand.width}px`,
					height: `${hand.length}px`,
					background: hand.color,
					transform: `translate(-50%, -100%) rotate(${hand.deg}deg)`,
					transition: `transform ${hand.transition}`,
				}"
			></div>

			<!-- Clock markers -->
			<div
				v-for="i in 60"
				:key="'marker-' + i"
				class="absolute top-1/2 left-1/2 origin-bottom"
				:class="{
					'w-1.5 h-4': i % 5 === 0,
					'w-0.5 h-2': i % 5 !== 0,
				}"
				:style="{
					background: i % 5 === 0 ? '#ddd' : '#ddd',
					opacity: i % 5 === 0 ? 1 : 0.6,
					transform: `translate(-50%, -100%) rotate(${
						i * 6
					}deg) translateY(-150px)`,
				}"
			></div>

			<!-- Clock numbers -->
			<div
				v-for="num in numberPositions"
				:key="'num-' + num.value"
				class="absolute top-1/2 left-1/2 text-white font-medium"
				:style="{
					transform: `translate(-50%, -50%) rotate(${num.rotation}deg) translateY(-140px) rotate(-${num.rotation}deg)`,
				}"
			>
				{{ num.value }}
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
// import toast from 'vue-toastification';
import { BACKEND_URL } from '../../const';

const NUMBER_POSITIONS = Array.from({ length: 12 }, (_, i) => ({
	value: i + 1,
	rotation: (i + 1) * 30,
	offset: 130,
}));

const date = ref(new Date());
const loading = ref(false);
const currentTime = ref({ hours: 0, minutes: 0 });
const controllerRef = ref(null);
const router = useRouter();

const formattedTime = computed(() => {
	return date.value.toLocaleTimeString();
});

const seconds = computed(() => date.value.getSeconds());
const minutes = computed(() => date.value.getMinutes());
const hours = computed(() => date.value.getHours());

const secondDeg = computed(() => seconds.value * 6);
const minuteDeg = computed(() => minutes.value * 6 + seconds.value * 0.1);
const hourDeg = computed(() => (hours.value % 12) * 30 + minutes.value * 0.5);

const hands = computed(() => [
	{
		deg: hourDeg.value,
		length: 90,
		width: 8,
		color: '#fafafa',
		transition: '0.5s ease-in-out',
	},
	{
		deg: minuteDeg.value,
		length: 120,
		width: 6,
		color: '#bbbbbb',
		transition: '0.3s ease-in-out',
	},
	{
		deg: secondDeg.value,
		length: 140,
		width: 2,
		color: '#e33',
		transition: '0.1s linear',
	},
]);

const numberPositions = ref(NUMBER_POSITIONS);

let timer = null;

onMounted(() => {
	timer = setInterval(() => {
		date.value = new Date();
	}, 1000);
});

onUnmounted(() => {
	clearInterval(timer);
	if (controllerRef.value) {
		controllerRef.value.abort();
	}
});

const cancelRequest = () => {
	loading.value = false;
	if (controllerRef.value) {
		controllerRef.value.abort();
		// toast('Request cancelled');
	}
};

const handleClockClick = async () => {
	if (loading.value) return;

	loading.value = true;
	currentTime.value = { hours: hours.value, minutes: minutes.value };

	try {
		controllerRef.value = new AbortController();
		const res = await axios.post(
			`${BACKEND_URL}/event/${hours.value}/${minutes.value}`,
			{},
			{ signal: controllerRef.value.signal }
		);

		sessionStorage.setItem('fromClock', 'true');
		sessionStorage.setItem('eventData', res.data.data);
		router.push({
			name: 'event-details',
		});
	} catch (error) {
		console.log(error);
		if (axios.isCancel(error) || error.name === 'CanceledError') {
			// toast('Request cancelled');
		} else if (axios.isAxiosError(error)) {
			// toast.error(error.response?.data?.message || 'Request failed');
		} else {
			// toast.error('Unexpected error occurred');
		}
	} finally {
		loading.value = false;
	}
};
</script>
