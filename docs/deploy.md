# 部署与首次登录

在飞牛上选一版，复制这一版的完整 `compose.yaml` 和 `.env`。两个文件放在同一个项目目录。

| 我的媒体在哪里 | 选哪一版 |
| --- | --- |
| 本地视频、NAS 文件夹或 STRM | [普通版](#普通版) |
| 飞牛已挂载 Google Drive，想直接扫 GD 或开启自动入库 | [GD 原生监听版](#gd原生监听版)，也可以同时保留本地库和 STRM 库 |

目前正式镜像适用于 `linux/amd64`，也就是常见的 Intel / AMD x86-64 设备。新建媒体库和扫描需要在首次登录后激活 Reelio。

## 1. 选择配置 {#安装文件}

两个版本都需要在 `.env` 填写独立的数据库密码和管理员密码。

| 两版通用的字段 | 怎么填 |
| --- | --- |
| `POSTGRES_PASSWORD` | 新装时填一串随机十六进制字符，可用 `openssl rand -hex 24` 生成。已有项目继续用原来的数据库密码。 |
| `REELIO_ADMIN_PASSWORD` | 新装时填另一个强密码，用于首次以 `admin` 登录。密码含 `$` 或 `#` 时，可用单引号包住值。 |
| `REELIO_PANEL_PORT`、`REELIO_PLAYBACK_PORT` | 默认 `8096` 打开网页，`18096` 连接播放器。端口占用时改这里，访问时用修改后的端口。 |
| `REELIO_BIND`、`REELIO_PLAYBACK_BIND` | 局域网直连保留样例的 `0.0.0.0`。只允许同机反代访问时，两项可改成 `127.0.0.1`。 |
| `TZ` | 默认是 `Asia/Shanghai`，可改为所在地区的时区。 |

两版的 `compose.yaml` 都直接使用 `dickl0/reelio:latest`。复制选中版本的完整 Compose，再填同一版的 `.env` 即可。

部署后想改端口、目录或网页里的设置，可以查这张表，确认是否需要重启或重新部署。 [设置生效与重启](./maintenance.md#修改设置后要重启吗)

**面板和播放 URL 都在网页配置。** 局域网直连可直接用飞牛 IP 和对应端口。使用域名或希望对成员发布线路时，到 **系统设置 → 播放线路** 填写。 [播放线路与反代](./playback.md)

### 普通版 {#普通版}

把 `MEDIA_DIR` 改成飞牛上存放视频或 STRM 的实际目录，例如 `/vol1/1000/媒体`。在 Reelio 网页建库时，这个目录显示为 `/media`。

::: code-group

<<< ./snippets/env.example{bash} [.env]

<<< ./snippets/compose.yaml [compose.yaml]

:::

### GD 原生监听版 {#gd原生监听版}

先在飞牛上用 rclone 等工具挂载 Google Drive，确认飞牛能从挂载路径打开视频。把 `GDRIVE_DIR` 填成这个实际路径，例如 `/mnt/gdrive`。只用 GD 时，`MEDIA_DIR` 保留 `./media` 即可，同时用本地视频或 STRM 时改成实际目录。

这份完整 Compose 会同时把 GD 挂给播放服务和扫描服务。两者在容器里都通过 `/gdrive` 读取。

::: code-group

<<< ./snippets/env.gdrive.example{bash} [.env]

<<< ./snippets/compose.gdrive.yaml [compose.yaml]

:::

## 2. 在飞牛启动 {#启动-Docker-项目}

1. 在飞牛准备一个项目目录，把选中版本的 `.env` 保存到该目录。文件名就是 `.env`，避免编辑器加上 `.txt`。
2. 打开飞牛的 **Docker → Compose → 新建项目**，选择同一个项目目录，粘贴选中版本的完整 Compose。如果已经把它保存为 `compose.yaml`，可以直接导入该文件。已有 Reelio 切换到 GD 版时，在原项目更新配置，保留原项目名和数据卷，把 `GDRIVE_DIR` 加到原来的 `.env`。若原来已配置 `REELIO_ALLOWED_ROOTS`，在末尾追加 `,/gdrive`。 [飞牛 Compose 界面示例](https://doc.istoreos.com/zh/guide/ddnsto/quickstart/install-guide/fn.html)
3. 启动项目，等 `postgres`、`redis`、`serve` 和 `worker` 启动。若界面提示找不到变量，可在项目目录通过 SSH 执行以下命令，显式指定 `.env`。 [Docker Compose 的环境变量用法](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)

```bash
docker compose --env-file .env config --quiet
docker compose --env-file .env up -d
docker compose --env-file .env ps
```

## 3. 登录并建库 {#登录和激活}

1. 浏览器打开 `http://飞牛IP:8096`，使用 `admin` 和刚设的密码登录。端口改过就用实际端口。已有数据库继续用原管理员密码。
2. 如果页面提示未激活，到 **系统设置 → 常规设置** 填写激活码。
3. 普通版用 `/media` 建库并首次扫描。GD 版用 `/gdrive` 建库，首次扫描后在对应的存储后端开启 **Google Drive 实时变更**，把授权填在网页里。 [创建本地媒体库](./library.md) · [开启 GD 原生监听](./google-drive.md#开启原生监听)

![Reelio 网页登录页，右侧有用户名和密码输入框](/images/login.webp)

## 启动后打不开怎么办

1. 在飞牛的项目里看 `serve` 是否运行。它负责网页和播放。刚启动时等数据库就绪，再刷新。
2. 用浏览器打开飞牛的实际 IP 和 `REELIO_PANEL_PORT`。如果浏览器不在飞牛上，`127.0.0.1` 表示浏览器那台设备。
3. 网页能开却扫不了库时，检查 Reelio 是否激活、`worker` 是否运行，以及媒体目录能否读取。在后台 **系统运维 → 运行日志** 可以看具体原因。
