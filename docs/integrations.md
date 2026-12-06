# Telegram、Webhook 与 ResourceTool

打开通知预览，接入自动化和 RT。

### Telegram 通知 {#Telegram-通知}

打开 **系统 → 通知模板**。填写 Bot Token 和接收目标，选择订阅事件，例如新片入库、洗版或播放。选预设后可以用示例数据预览，也可以复制为自定义并编辑 `{{变量}}`。从编辑器的变量列表选择当前事件支持的字段。

实时预览使用示例数据。需要确认实际投递时，保存后主动发送一条测试消息，再到目标群组或频道核对。Token 后续可以在同一处更换。

### Webhook {#Webhook}

先在接收服务复制接受 POST 的完整地址，再到「通知模板」的 Webhook 设置填写并保存。接收端需要请求头时，按它的要求填写。默认 JSON 使用 Emby 风格字段。点「发送测试」后确认接收端看到 `Event=system.webhooktest`，再按所需事件名设置自动化，例如 `library.new`、`library.version_added` 和 `playback.start`。若接收端只支持表单，可用 Form，接收端会收到 `event` 与 `data` 两个字段。

### ResourceTool（RT） {#ResourceToolRT}

1. 在 **系统设置 → 通知与集成** 为 ResourceTool 单独创建一枚 API 密钥。
2. 在 RT 的 **Emby 助手** 新建实例，填入 RT 容器能访问的 Reelio 面板地址，例如 `http://192.168.1.10:8096`，再填入密钥。
3. 用 RT 的「从 Emby 拉取」检查媒体库。需要管理用户时，先用普通测试账号验证建号与权限写回，再接入成员账号。
4. API 密钥具有服务器管理权限。停用这个对接时，在 Reelio 撤销该密钥。 [ResourceTool 用户管理文档](https://wiki.resourcetool.pro/features/emby-user-mgmt/)
