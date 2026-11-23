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

1. 复制 `public/journals/` 中的一个日记文件夹，给副本起一个唯一的名字，例如 `2027-02-01-brussels`。
2. 修改 `meta.json` 的标题、日期、地名、地区编号和经纬度。在 `index.html` 编写正文，把素材放入同级 `media/`，用 `./media/文件名` 引用。保留指向 `../../` 的返回链接。
3. 重启开发服务或运行 `npm run build`。索引自动生成，目录名决定日记网址。

省州使用 ISO 3166-2 编号，如云南 `CN-YN`；国家使用两位国家代码，如比利时 `BE`。经纬度为十进制度数，南纬和西经使用负数。每个文件夹独立生成地点光点，相同地区编号共用区域高亮。

## 素材

陆地点阵由 Natural Earth 1:10m Admin 1 的真实行政区多边形采样生成，每个采样点保留国家和省州归属。该地图数据属于公有领域。[Natural Earth 地图数据](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)

两篇示例日记为虚构旅行手记。洱海和丽江图片均为本项目原创风景插画，大理页的四秒 H.264 短片由洱海插画制作。所有媒体和地图点阵随项目提供。
