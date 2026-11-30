# BonVoyage

使用 Vite、原生 JavaScript 和 Three.js 构建的静态旅行日记。地球仪从东亚开始，左右拖动可旋转球体。点击金色光点、地点标签或左侧日记标题均可阅读全文。

## 本地运行与发布

使用 Node.js 22.12 或更新版本。在项目根目录的 `.env.local` 中设置 `VITE_CLOUDBASE_ENV_ID`、`VITE_CLOUDBASE_REGION` 和 `VITE_CLOUDBASE_PUBLISHABLE_KEY`。最后一项使用环境的浏览器公开密钥。

1. 新环境选择 CloudBase PostgreSQL，在 SQL 工作台执行一次 `cloudbase/setup.sql`，创建日记表、私有媒体桶和所有者权限策略。
2. 开启邮箱登录，配置注册邮件和网页安全域名。
3. 执行 `npm ci` 和 `npm run dev`。用两个账号检查本人日记可以保存和编辑，另一账号无法读取正文或媒体。
4. 执行 `npm run build`，用 `npm run preview` 从根路径预览。使用已登录的 CloudBase CLI 执行 `tcb hosting deploy dist -e <环境ID>` 将网页上传到网站根目录。
5. 构建只发布应用和地图，旧版日记保存在本地 `public/journals/`。

## 素材

编辑器的区域预览使用 `public/globe/region-mask.png`。这张 4096 × 2048 等经纬度遮罩按像素中心扫描填充 Natural Earth 1:10m Admin 1 的多边形（含岛屿和内环）。它与 `land.json` 共用区域表顺序，须配套更新。红通道是从 1 起算的国家索引，绿、蓝通道组成从 1 起算的区域索引，0 表示背景。整国选择按国家通道匹配，省州选择按区域索引匹配。[Natural Earth 数据来源](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

陆地点阵由 Natural Earth 1:10m Admin 1 的真实行政区多边形采样生成，每个采样点保留国家和省州归属。该地图数据属于公有领域。[Natural Earth 地图数据](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

两篇示例日记为虚构旅行手记。洱海和丽江图片均为本项目原创风景插画，大理页的四秒 H.264 短片由洱海插画制作。所有媒体和地图点阵随项目提供。
