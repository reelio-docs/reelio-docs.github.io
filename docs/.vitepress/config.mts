import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Reelio 用户 Wiki',
  description: '用 Reelio 接替 Emby Server 的图文指南，涵盖部署、扫库和连接播放器。',
  base: '/',
  themeConfig: {
    siteTitle: 'Reelio',
    nav: [
      { text: '开始使用', link: '/deploy' },
      { text: '功能手册', link: '/features' },
    ],
    sidebar: [
      {
        text: '开始使用',
        items: [
          { text: '从 Emby 切换到 Reelio', link: '/switch-from-emby' },
          { text: '部署与首次登录', link: '/deploy' },
          { text: '添加媒体库', link: '/library' },
          { text: '首次扫描与日常更新', link: '/scan' },
          { text: '连接播放器与配置线路', link: '/playback' },
        ],
      },
      {
        text: '功能与维护',
        items: [
          { text: '功能使用手册', link: '/features' },
          { text: 'STRM、115 和其他存储', link: '/storage' },
          { text: 'Google Drive 部署与原生监听', link: '/google-drive' },
          { text: '账号、注册与订阅', link: '/accounts' },
          { text: 'Telegram、Webhook 与 RT', link: '/integrations' },
          { text: '备份、升级与排障', link: '/maintenance' },
        ],
      },
    ],
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: (value) => {
              const text = value.trim().toLowerCase()
              const segments = new Intl.Segmenter('zh-CN', { granularity: 'word' })
              const words = [...segments.segment(text)]
                .filter(({ isWordLike }) => isWordLike)
                .map(({ segment }) => segment)
              const chinese = text.match(/[\p{Script=Han}]+/gu) ?? []
              const pairs = chinese.flatMap((run) => [...run].slice(1).map((char, i) => run[i] + char))
              return [...new Set([...words, ...pairs])]
            },
          },
        },
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示摘要',
            resetButtonTitle: '清除搜索',
            backButtonTitle: '返回',
            noResultsText: '没有找到相关内容',
            footer: { selectText: '打开', navigateText: '选择', closeText: '关闭' },
          },
        },
      },
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    sidebarMenuLabel: '章节',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '切换主题',
    lightModeSwitchTitle: '切换浅色主题',
    darkModeSwitchTitle: '切换深色主题',
    langMenuLabel: '切换语言',
  },
})
