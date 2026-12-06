import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import HomeFlow from './HomeFlow.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'home-hero-image': () => h(HomeFlow),
  }),
}
