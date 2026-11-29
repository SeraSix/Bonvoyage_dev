# BonVoyage

使用 Vite、原生 JavaScript 和 Three.js 构建的静态旅行日记。地球仪从东亚开始，左右拖动可旋转球体。点击金色光点、地点标签或左侧日记标题均可阅读全文。

## 本地运行

使用 Node.js 22.12 或更新版本，在项目根目录运行：

```sh
npm install
npm run dev
```

访问终端显示的地址。云端日记使用 Supabase 邮箱密码登录、Postgres 行级权限和私有 Storage。每个账号的首页只读取本人日记元数据，进入阅读页后加载正文和媒体。

## 初始化与上线

1. 在 BonVoyage 的 Supabase SQL Editor 中运行仓库里的 `supabase/setup.sql` 一次，创建日记表、私有桶和访问策略。
2. 如需自助注册，启用 Authentication 的 Allow new users to sign up，配置自定义 SMTP，并在 URL Configuration 中填写正式站点地址。用户从登录页点击「创建账号」并验证邮箱。仅限邀请时可关闭公开注册，在 Users 页面创建账号。生产前端只使用项目 URL 和 publishable key。
3. 本地分别登录 A、B。A 保存一篇带图日记，B 应无法从首页、A 的阅读页或编辑页获取它；用 B 的认证会话直接下载 A 的媒体也应被拒绝。切回 A 应能正常编辑。
4. 运行 `npm run build`，用 `npm run preview` 在本机预览 `/BonVoyage/`。将 `dist/` 里面的文件上传至 GitHub 的 `BonVoyage` 仓库根目录，在 Settings → Pages 选择从 `main` 分支的 `/(root)` 发布。正式网址为 `https://你的用户名.github.io/BonVoyage/`。在 Supabase 的 Redirect URLs 中添加完整网址。
5. 新版的构建只发布应用和地图。旧版日记保存在本地 `public/journals/`，需要指定归属账号后再迁移。曾公开发布的副本或旧部署须单独处理。

## 素材

编辑器的区域预览使用 `public/globe/region-mask.png`。这张 4096 × 2048 等经纬度遮罩按像素中心扫描填充 Natural Earth 1:10m Admin 1 的多边形（含岛屿和内环）。它与 `land.json` 共用区域表顺序，须配套更新。红通道是从 1 起算的国家索引，绿、蓝通道组成从 1 起算的区域索引，0 表示背景。整国选择按国家通道匹配，省州选择按区域索引匹配。[Natural Earth 数据来源](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

陆地点阵由 Natural Earth 1:10m Admin 1 的真实行政区多边形采样生成，每个采样点保留国家和省州归属。该地图数据属于公有领域。[Natural Earth 地图数据](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

两篇示例日记为虚构旅行手记。洱海和丽江图片均为本项目原创风景插画，大理页的四秒 H.264 短片由洱海插画制作。所有媒体和地图点阵随项目提供。
