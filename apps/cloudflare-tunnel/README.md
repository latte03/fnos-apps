# Cloudflare Tunnel

> 上游项目：[latte03/cloudflare-tunnel](https://github.com/latte03/cloudflare-tunnel)
>
> 当前版本：`2026.10.7-11`
>
> 许可证：Apache-2.0

Cloudflare Tunnel 是飞牛 fnOS 上的原生 Cloudflare 隧道管理应用：Go 服务端 + 内嵌 Web 面板，并托管 `cloudflared` 进程。它通过 Cloudflare API 管理账号、隧道与 Ingress 路由，把 NAS 上的服务发布到公网，不需要公网 IP、不需要端口映射，也不依赖 Docker。

## 功能

- **隧道管理**：列出、创建、删除 token 托管隧道，连接或断开选中的隧道，实时查看状态；进程意外退出时自动重连。
- **路由（Ingress）**：按隧道增删改路由、拖拽排序、设置兜底服务，改动自动保存，保存后自动创建或更新对应的 CNAME 记录；`config.yml` 实时预览与复制。
- **运行日志**：`cloudflared` 日志实时推送，支持暂停、筛选、查看详情和下载。
- **接入**：创建与吊销 API Key，供脚本或客户端调用应用自带的 HTTP API 与 SSE。
- **界面**：跟随 fnOS 的浅色 / 深色主题，适配手机到桌面的宽度。

## 系统要求

- fnOS `0.9.27` 及以上。
- 仅 x86（amd64）设备：上游目前只发布 `cloudflare-tunnel-<版本>-x86.fpk`。
- 服务端口：`18960`；不依赖 Docker。
- 需要能访问 Cloudflare API 与 Cloudflare 边缘网络。
- 同一时间只运行一条隧道。
- 需要 Cloudflare 账号，且域名已托管在 Cloudflare。

## 安装与使用

1. 在 Cloudflare 控制台创建 API Token，权限为 `Account → Cloudflare Tunnel → Edit`、`Zone → DNS → Edit`、`Zone → Zone → Read`。
2. 安装后打开应用，在「设置」页填入账号 ID 与 API Token 并验证；这些信息不在安装向导里填写。
3. 在「隧道」页创建或选择一条隧道，在「路由」页添加域名与服务地址，然后连接隧道。

## 安全提示

- 账号 ID、API Token 与 API Key 保存在应用共享目录的配置文件里（权限 `0600`），不要外泄；API Token 不会通过接口返回。
- 服务监听 `0.0.0.0:18960`，请只在可信网络内访问，不要把该端口直接暴露到公网。
- 卸载时默认保留共享目录里的配置与数据；选择「清除」会删除账号、Token、隧道状态与 API Key，且不可恢复。

## 上游资料

- [项目主页与源码](https://github.com/latte03/cloudflare-tunnel)
- [2026.10.7-11 发布说明](https://github.com/latte03/cloudflare-tunnel/releases/tag/v2026.10.7-11)
- [问题反馈](https://github.com/latte03/cloudflare-tunnel/issues)

本页由源维护者整理；应用图标取自上游安装包，遵循 Apache-2.0 许可。
