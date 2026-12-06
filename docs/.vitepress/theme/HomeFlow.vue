<script setup lang="ts">
import { withBase } from 'vitepress'

const steps = [
  { name: 'Docker 部署', detail: '启动面板和扫描服务', path: '/deploy.html' },
  { name: '添加媒体库', detail: '选择电影和剧集目录', path: '/library.html' },
  { name: '扫描与匹配', detail: '入库后补充海报和简介', path: '/scan.html' },
  { name: '连接播放器', detail: '用 Emby 兼容客户端试播', path: '/playback.html' },
]
</script>

<template>
  <nav class="setup-flow" aria-label="初次使用流程">
    <ol>
      <li v-for="step in steps" :key="step.path">
        <a :href="withBase(step.path)">
          <span>{{ step.name }}</span>
          <small>{{ step.detail }}</small>
        </a>
      </li>
    </ol>
  </nav>
</template>
