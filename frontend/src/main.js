import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import ui from './plugins/ui';
import './assets/main.css';
import './assets/theme.css';

createApp(App).use(router).use(ui).mount('#app');
