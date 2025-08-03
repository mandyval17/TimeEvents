import { createRouter, createWebHistory } from 'vue-router';
import ClockEvent from './components/clock-event/clock-event.vue';
import EventPage from './components/event-page/event-page.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: ClockEvent
  },
  {
    path: '/event-details',
    name: 'event-details',
    component: EventPage
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
