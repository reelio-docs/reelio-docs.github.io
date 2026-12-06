# 部署与首次登录

下载 Compose，配置端口、密码和媒体目录。

**Compose 和 `.env` 都不用填写面板 URL 或播放 URL。** 两个端口映射的右边分别是容器内的 `8096` 和 `18096`。左边的宿主机端口可以改，访问时用实际映射的端口。需要发布一条线路时，在 Reelio 网页的 **系统设置 → 播放线路** 填地址。 [播放线路设置](./playback.md)

## 安装文件 {#安装文件}

<a href="./downloads/compose.yaml" download>下载 Compose</a> · <a href="./downloads/env.example" download>下载环境变量样例</a>

本地视频和 STRM 用上面的安装文件。Google Drive 挂载和原生监听使用同一个 Reelio 镜像，可在同一个项目里加 GD 挂载，同时保留原来的媒体库。 [Google Drive 部署与原生监听](./google-drive.md)

### 准备目录和端口 {#准备目录和端口}

* 一台支持 Docker Compose 的 NAS 或 Linux 服务器。官方发布镜像目前提供 `linux/amd64`，也就是常见的 Intel 或 AMD x86-64 设备。
* 一个媒体目录。下文用 `/volume1/media` 举例，请改成你在 NAS 上实际看到的路径。
* 两个可用的宿主机端口。示例用 `8096` 打开管理网页，用 `18096` 连接播放器。数据库和 Redis 由 Compose 启动，通过项目内部网络连接。
* 两份不同的密码，分别用于数据库和首次登录。使用官方镜像时，若要启用新建媒体库和扫描，还需准备 Reelio 激活码。

下载本页的两个文件，保存到 NAS 上同一个新目录，例如 `/volume1/docker/reelio`。保留 `compose.yaml` 的文件名，将 `env.example` 复制成 `.env`。在 NAS 的 Docker 项目界面导入时，也选择这个目录作为项目目录。

```bash
cp env.example .env
```

保留样例的其他值，打开 `.env` 填好下列项目。示例适用于**通过局域网访问**的安装。

| 项目 | 填写方法 |
| --- | --- |
| `POSTGRES_PASSWORD` | 设置一个随机密码。这个字段会放进数据库连接地址，推荐用 `openssl rand -hex 24` 生成，避免需额外转义的字符。 |
| `REELIO_ADMIN_PASSWORD` | 设置另一个强密码，首次用 `admin` 登录时使用。 |
| `MEDIA_DIR` | 填宿主机上的真实媒体目录，例如 `/volume1/media`。容器里它显示为 `/media`。 |
| `REELIO_TAG` | 填已发布的版本号，例如 `0.1.34`，便于确认正在使用的版本。 |
| `REELIO_BIND`、`REELIO_PLAYBACK_BIND` | 从同一局域网的其他设备访问时，两项都填 `0.0.0.0`，并在防火墙限制到所需网络。只供同机反代访问时，可保留样例的回环地址。 |
| `REELIO_PANEL_PORT`、`REELIO_PLAYBACK_PORT` | 默认分别为 `8096`、`18096`。宿主机端口冲突时可以改，保存后重建应用容器。 |

示例只挂载本地媒体目录，适用于本地视频和保存在该目录里的 STRM 文件。需要让容器读取额外挂载的网盘目录时，按[存储指南](./storage.md#给容器增加网盘挂载)配置。

### 启动 Docker 项目 {#启动-Docker-项目}

终端执行以下命令。飞牛、群晖等 NAS 也可在 Docker 项目页面导入 `compose.yaml`，让项目读取同目录的 `.env` 后启动。项目应包含 `serve`、`worker`、`postgres` 和 `redis`。

```bash
docker compose config --quiet
docker compose pull
docker compose up -d --no-build
docker compose ps
```

`worker` 负责扫库和获取影片资料。如果只启用了 `serve`，需要给该服务设置 `REELIO_WORKER_ENABLED=true` 并重建容器，扫描任务才会开始。建议首次使用时直接保留示例的独立 `worker` 服务。 [Docker Compose 命令](https://docs.docker.com/reference/cli/docker/compose/up/)

### 登录和激活 {#登录和激活}

1. 浏览器访问 `http://NAS的IP:8096`。端口改过就用实际端口，浏览器里的 `localhost` 只代表当前设备。
2. 用 `admin` 和刚设置的密码登录。已有数据库的管理员密码沿用现有值，修改 `.env` 中的首次密码不会重置它。
3. 如果页面提示未激活，进入 **系统设置 → 常规设置**，粘贴激活码。激活后回到「媒体库与扫描」确认可以新建库。
4. 到后台「运行状态」查看版本和服务状态。命令行也可访问面板地址加 `/readyz`，就绪时会返回 `{"status":"ready"}`。
