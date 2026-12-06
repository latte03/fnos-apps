# 飞牛字体服务 / font-service

> 上游项目：[latte03/font-service](https://github.com/latte03/font-service)
>
> 当前版本：`0.5.2`
>
> 许可证：Apache-2.0

NAS 上的集中字体仓库：字体上传一次，按 SHA-256 全局去重存储；其他应用通过
`FONT_SERVICE_URL` 或目录挂载复用同一份字体，不必在各自的 FPK、镜像里重复捆绑字体。
内置 React 管理界面，支持字体上传、预览、浏览 NAS 目录、压缩包导入、家族管理、
CSS/文件接口与目录挂载视图。

## 功能

- **集中管理**：家族、字重、斜体、格式与字体 specimen 预览，支持授权目录浏览和发布。
- **全局去重**：相同内容只存一个 blob，同家族同形态重新上传会覆盖元数据。
- **多种接入**：浏览器用 CSS API，服务端渲染用文件 API，fontconfig 应用挂载 `share/fonts/`。
- **压缩包导入**：ZIP / 7z / RAR 字体包，按运行环境能力动态启用解压格式。
- **访问控制**：读、CSS 与文件接口开放；上传、删除、发布等写操作需要 Bearer token。
- **数据留存**：元数据在 `fonts.db`，字体在 `blobs/`，挂载视图可重建；卸载默认保留应用数据。

## 系统要求

- fnOS `1.1.3100` 及以上。
- 仅 x86（amd64）：上游只发布 `font-service-<版本>-x86.fpk`。
- 依赖应用中心运行时 `python312`；安装时需要能访问 Python 包镜像。
- 不依赖 Docker。服务端口：`9480`。

## 安装与使用

1. 安装时可填写写操作 token；留空则首次启动自动生成，保存在
   `@appconf/font-service/token`。
2. 打开桌面「飞牛字体服务」入口，上传字体或在管理页选择 NAS 授权目录。
3. 其他应用设置 `FONT_SERVICE_URL=http://127.0.0.1:9480`；Docker 消费端改用 NAS 的局域网地址。
4. 页面接入可使用 `GET /css?family=<家族名>` 返回的 `@font-face`。

## 安全提示

- 写操作 token 不要外泄，也不要放进公开的穿透隧道；只透传 CSS、字体文件等读接口。
- 默认监听 `0.0.0.0:9480`，请不要把管理面直接暴露到公网。
- 字体版权归各自权利人所有。公开分发字体前，请确认字体许可证允许分发。
- 应用数据在 `@appdata/font-service`，配置与 token 在 `@appconf/font-service`；卸载前按需备份。

## 上游资料

- [项目主页与源码](https://github.com/latte03/font-service)
- [0.5.2 发布说明](https://github.com/latte03/font-service/releases/tag/v0.5.2)
- [问题反馈](https://github.com/latte03/font-service/issues)

本页由源维护者整理；应用图标取自上游 FPK，遵循上游 Apache-2.0 许可。
