# MC 三国时代服务器主页

Minecraft Three Kingdoms Era 服务器的静态主页，使用原生 HTML、CSS 和 JavaScript 编写，可直接部署到 GitHub Pages，无需构建工具或后端服务。

## 服务器信息

- 服务器名称：MC三国时代（Minecraft Three Kingdoms Era）
- 支持版本：1.21.11
- Java 版地址：`mc.ithink537.top`（默认端口）
- 基岩版地址：`mc.ithink537.top`，端口 `11003`
- 玩家交流群：QQ群 `1091127792`
- 首次进入服务器后输入 `/nation` 选择国籍

## 仓库与联系

- GitHub 仓库：[Sean537/MC_TKE_Page](https://github.com/Sean537/MC_TKE_Page)
- Gitee 仓库：[sean537/MC_TKE_Page](https://gitee.com/sean537/MC_TKE_Page)
- 服主 GitHub：[@Sean537](https://github.com/Sean537)
- 电子邮箱：[wushaoquan666@outlook.com](mailto:wushaoquan666@outlook.com)
- 个人网站：[www.ithink537.top](https://www.ithink537.top)

## 目录结构

```text
.
├── index.html          # 页面结构与新闻卡片
├── articles.html       # 玩家指南、公告及文章模板
├── admin.html          # 公开的腐竹与官吏管理手册
├── prices.html         # 国库基准价目表
├── css/
│   └── style.css       # 页面样式、Hero 动效、响应式布局与文章阅读样式
├── js/
│   └── main.js         # 复制按钮、文章阅读与图片预览交互
├── fonts/
│   └── Minecraft.ttf  # Minecraft 点阵字体
└── images/
    ├── server-logo.png # 服务器 Logo
    └── server-logo.jpg # 服务器 Logo 图片
```

## 本地预览

文章模板内嵌在各自页面。建议通过本地 HTTP 服务验证分享链接与图片。剪贴板不可用时会提示手动复制。

## 实时服务器状态

主页会分别检测 Java 版和基岩版的在线状态与玩家人数，每分钟自动重新查询；切回浏览器标签页时也会立即更新。状态由第三方 MCSrvStat 查询 API 提供，第三方可能缓存检测结果，因此不保证秒级更新；状态 API 无法访问时，页面会显示“暂不可用”。“探测延迟”指浏览器到状态 API 的请求往返耗时，不等于玩家客户端连接 Minecraft 服务器的游戏内延迟。

## 维护文章与管理手册

在 `articles.html`（玩家）或 `admin.html`（管理）复制一个带 `data-group` 的 template，设置唯一 id、分组和 h1。相邻同组模板自动组成左侧目录，正文可搜索。链接格式为 `articles.html?article=article-menu` 或 `admin.html?article=staff-public`。旧首页的 article 参数会转到阅读页。不要修改已发布的文章 ID。管理手册是公开资料，不要放凭据或私人记录。

正文使用 h2、h3 或 h4 时，当前文章的标题会展开为段落目录。已有小标题可设置固定且全页唯一的英文 id。未设置时采用文章 ID 加段落序号。搜索会显示高亮片段，点片段进入原文。复制链接可保留当前小标题。

更新插件时，请在隔离环境重新核对注册命令、别名、子命令和权限。玩家速查在 article-commands，管理专用入口在 staff-tke。服务端问答资料单独维护在本服 AiPlayerPaper 配置中，只能写公开内容。

## 部署到 GitHub Pages

仓库中的 `.github/workflows/static.yml` 监听 `537main` 分支。使用该工作流时，请在 **Settings → Pages** 将来源选为 **GitHub Actions**，推送后在 Actions 检查部署结果。页面使用相对路径，支持项目子路径。
