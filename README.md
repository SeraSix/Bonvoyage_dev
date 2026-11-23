# 足迹地球仪 · Travel Globe

使用 Vite、原生 JavaScript 和 Three.js 构建的静态旅行日记。地球仪从东亚开始，左右拖动可旋转球体。点击金色光点、地点标签或左侧日记标题均可阅读全文。

## 本地运行

使用 Node.js 22.12 或更新版本，在项目根目录运行：

```sh
npm install
npm run dev
```

访问终端显示的本地网址。`npm run build` 生成 `dist/`，用 `npm run preview` 可预览构建结果。将整个 `dist/` 的内容部署到静态站点根目录或 GitHub Pages 项目子目录即可。

## 新增日记

本机运行 `npm run dev` 后，可从首页右上角点击「新建日记」，也可直接打开开发服务的 `/editor/`。在「日期与旅行地点」选择国家，按需再选省或州。预览地球仪会填充所选区域。新日记自动使用区域名称和区域内部的代表坐标；编辑旧日记时，保留同一区域已有的具体地名和经纬度。每次提交上限为 32 MB。

编辑器将完整地区目录与 `editor/region-locations.json` 取交集。该表从实际遮罩取样：国家至少覆盖 128 个像素，一级区域至少覆盖 32 个像素，且须有距背景至少 2 像素的内部点。表中的经纬度来自距区域外部最远的像素中心。更新遮罩时应同步更新此表。

本地编辑器以 `meta.json` 和 `content.json` 为源文件，保存时生成 `index.html` 并更新首页索引。提交日记时将整个文件夹加入 Git。生产构建只发布阅读页面和静态资源。手写页面仍可按下面的步骤添加；缺少可编辑正文、遇到未知内容块或阅读页已被手工修改时，编辑器会保留原文件。

1. 复制 `public/journals/` 中的一个日记文件夹，给副本起一个唯一的名字，例如 `2027-02-01-brussels`。
2. 修改 `meta.json` 的标题、日期、地名、地区编号和经纬度。在 `index.html` 编写正文，把素材放入同级 `media/`，用 `./media/文件名` 引用。保留指向 `../../` 的返回链接。
3. 重启开发服务或运行 `npm run build`。索引自动生成，目录名决定日记网址。

省州使用 ISO 3166-2 编号，如云南 `CN-YN`；国家使用两位国家代码，如比利时 `BE`。经纬度为十进制度数，南纬和西经使用负数。每个文件夹独立生成地点光点，相同地区编号共用区域高亮。

## 素材

编辑器的区域预览使用 `public/globe/region-mask.png`。这张 4096 × 2048 等经纬度遮罩按像素中心扫描填充 Natural Earth 1:10m Admin 1 的多边形（含岛屿和内环）。它与 `land.json` 共用区域表顺序，须配套更新。红通道是从 1 起算的国家索引，绿、蓝通道组成从 1 起算的区域索引，0 表示背景。整国选择按国家通道匹配，省州选择按区域索引匹配。[Natural Earth 数据来源](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

陆地点阵由 Natural Earth 1:10m Admin 1 的真实行政区多边形采样生成，每个采样点保留国家和省州归属。该地图数据属于公有领域。[Natural Earth 地图数据](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

两篇示例日记为虚构旅行手记。洱海和丽江图片均为本项目原创风景插画，大理页的四秒 H.264 短片由洱海插画制作。所有媒体和地图点阵随项目提供。
