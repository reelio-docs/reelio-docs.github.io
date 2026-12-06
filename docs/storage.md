# STRM、115 和其他存储

设置路径映射、网盘挂载和原片删除。

**STRM 是指向视频的小文件。** 建库时选存放 `.strm` 的目录，播放时 Reelio 再按文件里的目标地址找视频。

| 媒体来源 | 首次使用怎么配 |
| --- | --- |
| 本地视频或 NAS 共享 | 先把目录挂到容器，再使用「本地磁盘 / NAS」后端。 |
| STRM 指向另一个本地路径 | 进入 **系统设置 → 存储与 STRM**。如果 STRM 里的原路径在容器里找不到，添加映射，例如将 `/CloudNAS/Movies` 映射到 `/mnt/CloudNAS/Movies`。用「检查文件路径」验证一个完整文件路径后再试播。 |
| 115 网盘 STRM | 先确认 STRM 指向的内容可用。后台搜索「115 网盘」配置取链需要的账号和播放方式，再用播放器试播一条。个人 115 绑定在网页账户页办理。 |
| Google Drive 原片 | 先把 GD 挂载到 NAS，再给 Reelio 增加 `/gdrive` 挂载。需要自动发现变更时，在对应的存储后端开启「Google Drive 实时变更」。 [Google Drive 部署与原生监听](./google-drive.md) |
| S3 / MinIO | 在「添加存储后端」选 S3 / MinIO，填写 Bucket、区域、Endpoint 和访问凭证，再在媒体库选择要扫的前缀。MinIO 通常需要启用路径风格访问。只有 MinIO 已接入 Reelio 的 Docker 网络、且服务确实名为 `minio` 时，才能用 `http://minio:9000`。 |

管理员需要联动删除 CloudDrive2 原片时，在 **系统设置 → 存储与 STRM → CD2 原片删除** 填写 CD2 地址和 API 令牌。先验证地址和令牌，再选择并验证 CD2 目录，填写 Reelio 路径与 CD2 目录的映射，最后只为需要联动的媒体库开启功能。首次请用专门的测试文件验证。删除原片会影响网盘上的实际文件。

### 给容器增加网盘挂载 {#给容器增加网盘挂载}

先确认 NAS 上能打开实际目录。假设挂载在 NAS 的 `/mnt/CloudNAS`，在 `compose.yaml` 里找到 `serve` 和 `worker`，在两者的 `volumes` 下各加一行。这样面板和扫描服务会看到同一个目录。如果只读取文件，可保留 `ro`。

```yaml
- /mnt/CloudNAS:/mnt/CloudNAS:ro
```

在 `.env` 的 `REELIO_ALLOWED_ROOTS` 末尾追加 `,/mnt/CloudNAS`，执行 `docker compose up -d --no-build` 应用配置。回到网页检查一条完整路径，能找到后再扫库或播放。

### 设置网盘变更通知 {#设置网盘变更通知}

只想定时更新时，在后台「系统运维 → 计划任务」查看当前任务安排。需要 CloudDrive2 变更回调时，在服务端配置 `REELIO_SCAN_WEBHOOK_TOKEN` 并重建应用服务，再按 CD2 的回调表单填写它能访问的 Reelio 面板地址。Reelio 入站路径为 `/hooks/clouddrive`，它使用管理员在服务端设置的专用令牌。

Google Drive 可以使用 Drive API 自动发现变更，个人云端硬盘和共享盘均可配置。 [Google Drive 部署与原生监听](./google-drive.md)

CD2 原片删除和 CD2 入库回调使用不同凭据。前者在网页填写由 CD2 签发的 API 令牌，后者使用你为 Reelio 设置的接收令牌。
