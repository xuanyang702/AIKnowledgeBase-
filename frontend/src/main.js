import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import App from "./App.vue";
import router from "./router";
import "./assets/styles/main.css";

// 创建前端应用实例并挂载全局依赖。
const 应用实例 = createApp(App);
const 状态管理实例 = createPinia();

应用实例.use(状态管理实例);
应用实例.use(router);
应用实例.use(ElementPlus);

应用实例.mount("#app");
