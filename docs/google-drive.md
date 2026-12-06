# Google Drive 部署与原生监听

Reelio `0.1.34` 的正式镜像已经支持 GD 原生监听。本地或 STRM 安装可以原地加上 GD，沿用现有数据库和媒体库。

| 用法 | 需要配置什么 |
| --- | --- |
| 直接播放 GD 视频，手动或定时扫库 | 把 GD 挂载到 NAS 和 Reelio 容器，再建一个指向挂载目录的媒体库。 |
| 让 GD 新片自动触发扫描 | 在以上基础上，为对应的存储后端开启「Google Drive 实时变更」并填写授权。 |

原生监听由 Reelio 主动查询 Google Drive API，默认约每分钟查一次。发现文件变更后会安排扫描，实际扫描和播放仍从挂载目录读取文件。只需 worker 能连到 Google，无需额外开端口或配置 Webhook。 [Google Drive 变更机制](https://developers.google.com/workspace/drive/api/guides/manage-changes)

## compose.gdrive.yaml {#gd-compose}

复制下面的完整配置，保存为 `compose.gdrive.yaml`，与 [基础部署的 `compose.yaml` 和 `.env`](./deploy.md#安装文件) 放在同一目录。

<<< ./snippets/compose.gdrive.yaml

## 把 GD 挂载给 Reelio

1. 先在 NAS 上挂载 Google Drive，例如用 rclone 把远端 `gd:` 挂到 `/mnt/gdrive`。在 NAS 上确认能看到并打开一条实际视频。使用 rclone FUSE 时，让容器的 UID `10001` 有权限读取挂载，例如在宿主机允许的情况下启用 `--allow-other`。 [rclone 挂载说明](https://rclone.org/commands/rclone_mount/)
2. 如果 NAS 上的实际挂载点不同，在 `.env` 加上 `GDRIVE_DIR=/你的实际挂载路径`。容器内统一用 `/gdrive`。上面的配置会为 `serve` 和 `worker` 都加上 GD 的只读挂载。
3. 在原项目目录执行以下命令。已有项目如果指定过项目名，继续使用同一个。以后更新镜像或重建应用时也保留两个 `-f` 参数，让新容器继续带上 GD 挂载。如果 NAS 的项目界面只能导入一份文件，可以用终端执行下面的命令，或把上面两处 `/gdrive` 挂载和允许根目录合到现有的 Compose 里。

```bash
docker compose -f compose.yaml -f compose.gdrive.yaml config --quiet
docker compose -f compose.yaml -f compose.gdrive.yaml up -d --no-build
docker compose -f compose.yaml -f compose.gdrive.yaml exec serve ls /gdrive
docker compose -f compose.yaml -f compose.gdrive.yaml exec worker ls /gdrive
```

4. 网页进入 **内容库 → 媒体库与扫描 → 存储后端**，点击 **添加存储**，类型选 **本地磁盘 / NAS**，基础目录填 `/gdrive`。建库后点 **添加路径**，选这个存储后端，再选例如 `Movies` 或 `TV` 的子目录。运行一次 **扫描**，随后用播放器打开一条视频。

如果已有 GD 挂载，两种容器都能读到同一个目录，且该目录已列入 `REELIO_ALLOWED_ROOTS`，可直接编辑现有存储后端。

## 在网页开启原生监听

编辑刚建立的存储后端，打开 **Google Drive 实时变更**。按实际挂载范围填以下字段。

| 网页字段 | 怎么填 |
| --- | --- |
| 共享盘 ID | 使用个人云端硬盘时留空。使用共享盘时填共享盘 ID。复用 rclone 配置时可留空，Reelio 会尝试读取远端的 `team_drive`。 |
| 挂载根目录 ID | 挂载整个盘时留空。只挂载某个子文件夹时，填写与基础目录对应的文件夹 ID，例如 Google Drive 文件夹链接中 `/folders/` 后面的那段。 |
| 轮询间隔 | 留空默认约 `60s`，也可填 `2m`。少于 `15s` 会按 `15s` 处理。 |

授权任选一种，确保对应账号可以访问所填的 GD 目录。

| 授权方式 | 网页里怎么填 |
| --- | --- |
| 服务账号或独立 OAuth 授权 | 在 **凭据 JSON** 粘贴可访问该目录的服务账号 JSON，或包含 `client_id`、`client_secret`、`refresh_token` 的授权 JSON。已把 JSON 作为只读文件挂进 worker 的话，也可只填 **凭据文件路径**，使用容器内路径。自己创建 Google Cloud 项目时，需要启用 Google Drive API。 |
| 复用已有的 rclone 授权 | 填 **rclone 配置路径** 和 **rclone 远端名**。把实际的 `rclone.conf` 只读挂进 worker，网页填写容器内的路径，远端名例如 `gd`。这一方式要求远端配置里有自己的 `client_id`、`client_secret`，且 `token` 里有 `refresh_token`。使用 rclone 内置客户端的配置通常缺少前两项，此时选独立授权方式。 |

## 确认自动入库

1. 先完成一次手动扫描。第一次启用监听时，Reelio 从当前的 GD 变更进度开始追踪，监控启动前已存在的影片由首次扫描入库。
2. 保存后等 worker 启动监听。可执行 `docker compose -f compose.yaml -f compose.gdrive.yaml logs --tail 100 worker`，查找「Google Drive 变更跟踪已启动」。然后往媒体库对应的 GD 文件夹放一个能正常播放的新测试视频。
3. 等待轮询、挂载刷新和扫描排队。检查 **系统运维 → 任务队列** 及 **内容库 → 条目浏览**，确认新视频自动入库并能播放。

| 现象 | 先查什么 |
| --- | --- |
| 容器里看不到新文件 | 先确认 NAS 挂载仍在线。若 rclone 的目录缓存尚未刷新，等到 `ls /gdrive` 能看到文件再检查入库。若 NAS 重挂后容器仍看不到目录，在挂载恢复后重建应用容器。 |
| 日志提示「Google Drive 变更拉取失败」 | 检查 worker 能否访问 Google、授权是否已失效、账号能否访问共享盘，以及共享盘 ID 是否正确。 |
| GD 有变更，库里却没入新片 | 确认库路径使用了开启监听的那个存储后端，挂载根目录 ID 与实际挂载范围一致。可先手动扫一次确认路径和文件可读。 |
