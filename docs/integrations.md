# Telegram、Webhook 与 ResourceTool

把 Reelio 的事件发到 Telegram，把 Webhook 接到自动化工具，或用 ResourceTool 管理媒体库和成员。

### Telegram 通知 {#Telegram-通知}

1. 打开左侧的 **通知模板**，切到 **Telegram 设置**。填写 Bot Token 和接收消息的 Chat ID。
2. 在 **订阅事件** 勾选新媒体入库、洗版或需要的失败提醒。如果要看播放动态、扫描进度或成员订阅，展开 **更多事件**。折叠时仍能看到里面已选几项。
3. 切回 **通知模板**，选一种消息和模板。模板写成 `{{title}}` 时，发送时会用实际片名替换它。用编辑器里的变量列表插入当前消息支持的字段。
4. 右边用例子实时预览。满意后点击 **保存**。如果想确认 Telegram 是否收到，去 **投递与测试** 主动发一条测试消息。

![Telegram 通知模板左边编辑、右边实时预览，示例为新片入库](/images/telegram-template.webp)

![Telegram 设置的订阅事件，常用项在前，其他事件可以展开](/images/telegram-events.webp)

刚开始可以只勾新媒体入库和新版本入库。播放器开始、暂停，或任务进度变化都可能经常发生。按需要开启即可。要暂停 Telegram 自动发送，可清空勾选后保存。

### Webhook {#Webhook}

1. 在接收服务复制接收请求的完整网址。打开 Reelio 的 **通知模板 → Webhook**，粘贴到地址栏。
2. 通常选择 JSON。接收服务明确要求 Form 时选表单格式。如果接收服务给了认证请求头，就把名字和值填进请求头区域。
3. 保存后到 **投递与测试** 发送测试。在接收服务里看到 `Event=system.webhooktest`，就说明两边已连通。
4. 在接收服务按事件名称设置自动化。例如 `library.new` 表示新片入库，`library.version_added` 表示已有影片新增片源，`playback.start` 表示开始播放。JSON 使用 Emby 风格字段，Form 会收到 `event` 和 `data` 两个字段。

### ResourceTool（RT） {#ResourceToolRT}

1. 在 **系统设置 → 通知与集成** 为 ResourceTool 单独创建一枚 API 密钥。
2. 在 RT 的 **Emby 助手** 新建实例，填入 RT 容器能访问的 Reelio 面板地址，例如 `http://192.168.1.10:8096`，再填入密钥。
3. 用 RT 的「从 Emby 拉取」检查媒体库。需要管理用户时，先用普通测试账号验证建号与权限写回，再接入成员账号。
4. API 密钥具有服务器管理权限。停用这个对接时，在 Reelio 撤销该密钥。 [ResourceTool 用户管理文档](https://wiki.resourcetool.pro/features/emby-user-mgmt/)
