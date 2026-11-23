# 区域目录来源与缺项

2026-11-24 生成。共 250 个国家和地区条目、2857 个可选区域。全球目录采用公开来源快照，各地行政改革与编码表更新可能不同步。

## 生成口径

- 范围为 ISO 3166-1 的 249 个国家和地区，加上 CLDR 和 GeoNames 使用的 XK（科索沃，用户自定义码）。中英文国家名取自 Babel 的 CLDR 地区名称。欧洲按 CLDR 49 地域包含树中 150 的后代统一判定，另将 SG 设为整国。TR 属西亚。
- 在非欧洲国家和地区，主要逐行读取 GeoNames 的 admin1CodesASCII。其第一列为行政区内部代码，第四列为 GeoNames ID。仅导入该一级名录。按相同实体的 Wikidata P1566/P300、Natural Earth 的 gn_id/iso_3166_2 和同一国家内唯一的规范化名称交叉关联 ISO 代码。冲突和重复候选保留备用编号。
- 地区中文名取自 CLDR 中文区划表、Natural Earth 的 name_zh，以及与同一 GeoNames ID 关联的 GeoNames 或 Wikidata 中文标签。名称可能跨简繁体。英文名取自 GeoNames 英文表、CLDR、ISO 区划数据或下列地方名录。缺少已确认的中文名用 JSON null 表示。
- 中国采用 ISO 所列的 34 个省级单位。美国采用 50 州、哥伦比亚特区及 6 个外岛地区。具有独立两位码的地区同时保留顶层目录，例如 HK 和 US-PR 所对应的 PR。不同粒度可以覆盖同一地理范围。
- 层级例外按来源类型筛选。孟加拉国选 Division；尼泊尔选 Province；马绍尔群岛选 Municipality；PS 选 Governorate；TW 选一级地方自治单位 County、City、Special municipality。新加坡与欧洲按国家点亮。
- 菲律宾依 PSA 增补 Negros Island Region 并更新 Bangsamoro；布隆迪、布基纳法索、马里按下列官方区划来源校正。对于更名或重划后的地区，没有沿用无法核实的旧译名。
- 未能唯一确认 ISO 对应码的 320 项另用有命名空间的 ID：geonames 为 GeoNames 数值标识，psgc 为菲律宾统计局编码，ml-law 为马里 2023-007 号法律地区编号，local 为按国家和公开地名构造的项目键。local 不代表官方编码。
- 验证时从磁盘重新解析 JSON，检查字段、国家代码范围、欧洲规则、整国区域结构、地区 ID 全局唯一和代表性国家的区划数量。没有逐国核查每项区划与最新地方立法的一致性。

## 数据来源

- [GeoNames 导出说明与 CC BY 4.0 许可](https://download.geonames.org/export/dump/readme.txt) · [一级行政区英文名录](https://download.geonames.org/export/dump/admin1CodesASCII.txt) · [各地语言别名](https://download.geonames.org/export/dump/alternatenames/)
- [Unicode CLDR 地理分类](https://github.com/unicode-org/cldr-json/blob/main/cldr-json/cldr-core/supplemental/territoryContainment.json) · [CLDR 中英文区划名](https://github.com/unicode-org/cldr/tree/main/common/subdivisions) · [Babel 地区名称](https://babel.pocoo.org/en/latest/api/core.html)
- [pycountry 的 ISO 3166-1 名录](https://github.com/pycountry/pycountry/blob/main/src/pycountry/databases/iso3166-1.json) · [ISO 3166-2 类型、父级与编码数据集](https://github.com/amckenna41/iso3166-2/blob/main/iso3166_2/iso3166-2.json)
- [Natural Earth Admin 1 属性表，公有领域](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) · [Wikidata GeoNames ID](https://www.wikidata.org/wiki/Property:P1566) · [Wikidata ISO 区划码](https://www.wikidata.org/wiki/Property:P300)
- [TW 地方政府层级](https://english.president.gov.tw/Page/106) · [巴勒斯坦统计局区划说明](https://microdata.pcbs.gov.ps/PCBS-Metadata-ar-v5.2/index.php/catalog/640/variable/V85) · [菲律宾统计局 PSGC](https://psa.gov.ph/classification/psgc/summary)
- [布隆迪统计局省份表](https://insbudemo.insbu.bi/PopulationDataPage) · [布基纳法索政府区划名录](https://www.presidencedufaso.bf/conseil-des-ministres-du-2-juillet-2025/) · [英国 PCGN 新旧区划代码对照](https://assets.publishing.service.gov.uk/media/65a66925640602000d3cb720/Burkina_Faso_Toponymic_Factfile.pdf) · [马里行政区法律表](https://dnat.gouv.ml/wp-content/uploads/2025/03/Loi_n%C2%B02023-007_portant_cr%C3%A9ation_Collectivit%C3%A9s_territoriales_en_R%C3%A9publique_Mali1.pdf)

## 未取得一级单位清单的 19 个条目

以下条目在采用的 GeoNames 一级名录及 ISO 区划表中均无记录。保留空的 regions 数组。空数组仅描述本目录的数据覆盖情况。

南极洲（AQ）、阿鲁巴（AW）、圣巴泰勒米（BL）、布韦岛（BV）、科科斯（基林）群岛（CC）、库拉索（CW）、圣诞岛（CX）、西撒哈拉（EH）、福克兰群岛（FK）、南乔治亚和南桑威奇群岛（GS）、赫德岛和麦克唐纳群岛（HM）、英属印度洋领地（IO）、法属圣马丁（MF）、诺福克岛（NF）、纽埃（NU）、皮特凯恩群岛（PN）、荷属圣马丁（SX）、特克斯和凯科斯群岛（TC）、英属维尔京群岛（VG）。

## 名称和编码缺项

缺少已确认中文名 235 条；英文名缺项 0 条。下表按国家和地区列出全部受影响记录。

| 国家或地区 | 区域 ID | 英文名 | 缺项 |
|---|---|---|---|
| AI | geonames:11205389 | Blowing Point | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205392 | Sandy Ground | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205393 | Sandy Hill | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205396 | The Valley | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205433 | East End | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205436 | North Hill | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205437 | West End | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205438 | South Hill | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205439 | The Quarter | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205440 | North Side | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205441 | Island Harbour | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205442 | George Hill | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205443 | Stoney Ground | 中文名、ISO 3166-2 对应码 |
| AI | geonames:11205444 | The Farrington | 中文名、ISO 3166-2 对应码 |
| AO | geonames:13645449 | Cubango | 中文名、ISO 3166-2 对应码 |
| AO | geonames:13645450 | Icolo e Bengo Province | 中文名、ISO 3166-2 对应码 |
| AO | geonames:13645451 | Moxico Leste Province | 中文名、ISO 3166-2 对应码 |
| AO | geonames:13645452 | Cuando Province | 中文名、ISO 3166-2 对应码 |
| AS | geonames:5880873 | Western District | ISO 3166-2 对应码 |
| AS | geonames:5881199 | Swains Island | ISO 3166-2 对应码 |
| AS | geonames:5881219 | Eastern District | ISO 3166-2 对应码 |
| AS | geonames:5881436 | Manu'a | ISO 3166-2 对应码 |
| AS | geonames:7309441 | Rose Island | ISO 3166-2 对应码 |
| AZ | geonames:147163 | Shusha | ISO 3166-2 对应码 |
| AZ | geonames:147435 | Nakhchivan | ISO 3166-2 对应码 |
| AZ | geonames:409418 | Lankaran Sahari | ISO 3166-2 对应码 |
| AZ | geonames:409419 | Shusha City | ISO 3166-2 对应码 |
| AZ | geonames:585031 | Shaki | ISO 3166-2 对应码 |
| BF | BF-01 | Bankui | 中文名 |
| BF | BF-02 | Tannounyan | 中文名 |
| BF | BF-03 | Kadiogo | 中文名 |
| BF | BF-04 | Nakambé | 中文名 |
| BF | BF-05 | Kuilsé | 中文名 |
| BF | BF-06 | Nando | 中文名 |
| BF | BF-07 | Nazinon | 中文名 |
| BF | BF-08 | Goulmou | 中文名 |
| BF | BF-09 | Guiriko | 中文名 |
| BF | BF-10 | Yaadga | 中文名 |
| BF | BF-11 | Oubri | 中文名 |
| BF | BF-12 | Liptako | 中文名 |
| BF | BF-13 | Djôrô | 中文名 |
| BF | local:BF:sirba | Sirba | 中文名、ISO 3166-2 对应码 |
| BF | local:BF:soum | Soum | 中文名、ISO 3166-2 对应码 |
| BF | local:BF:sourou | Sourou | 中文名、ISO 3166-2 对应码 |
| BF | local:BF:tapoa | Tapoa | 中文名、ISO 3166-2 对应码 |
| BI | local:BI:buhumuza | Buhumuza | 中文名、ISO 3166-2 对应码 |
| BI | local:BI:bujumbura | Bujumbura | 中文名、ISO 3166-2 对应码 |
| BI | local:BI:burunga | Burunga | 中文名、ISO 3166-2 对应码 |
| BI | local:BI:butanyerera | Butanyerera | 中文名、ISO 3166-2 对应码 |
| BI | local:BI:gitega | Gitega | 中文名、ISO 3166-2 对应码 |
| BM | geonames:3572972 | Warwick | ISO 3166-2 对应码 |
| BM | geonames:3573026 | Southampton | ISO 3166-2 对应码 |
| BM | geonames:3573031 | Smithʼs | ISO 3166-2 对应码 |
| BM | geonames:3573050 | Sandys | ISO 3166-2 对应码 |
| BM | geonames:3573057 | Saint Georgeʼs | ISO 3166-2 对应码 |
| BM | geonames:3573062 | Saint George | ISO 3166-2 对应码 |
| BM | geonames:3573095 | Pembroke | ISO 3166-2 对应码 |
| BM | geonames:3573103 | Paget | ISO 3166-2 对应码 |
| BM | geonames:3573195 | Hamilton | ISO 3166-2 对应码 |
| BM | geonames:3573198 | Hamilton city | ISO 3166-2 对应码 |
| BM | geonames:3573251 | Devonshire | ISO 3166-2 对应码 |
| BS | BS-GC | Grand Cay | 中文名 |
| BW | BW-ST | Sowa Town | 中文名 |
| BW | geonames:11778168 | City of Francistown | 中文名、ISO 3166-2 对应码 |
| CF | geonames:12902745 | Mambéré | 中文名、ISO 3166-2 对应码 |
| CF | geonames:12902746 | Ouham-Fafa | 中文名、ISO 3166-2 对应码 |
| CF | geonames:12902747 | Lim-Pendé | 中文名、ISO 3166-2 对应码 |
| CI | geonames:11153151 | Abidjan Autonomous District | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695124 | Aitutaki | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695126 | Atiu | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695127 | Mangaia | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695384 | Manihiki | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695385 | Ma'uke | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695386 | Mitiaro | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695387 | Palmerston | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695388 | Penrhyn | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695389 | Pukapuka | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695390 | Rakahanga | 中文名、ISO 3166-2 对应码 |
| CK | geonames:11695425 | Rarotonga | 中文名、ISO 3166-2 对应码 |
| CO | geonames:3685413 | Cundinamarca | ISO 3166-2 对应码 |
| CO | geonames:3688685 | Bogota D.C. | ISO 3166-2 对应码 |
| DZ | geonames:12226389 | El Menia | 中文名、ISO 3166-2 对应码 |
| DZ | geonames:12226391 | El Mghair | 中文名、ISO 3166-2 对应码 |
| ET | geonames:12902749 | Central Ethiopia Regional State | 中文名、ISO 3166-2 对应码 |
| ET | geonames:12902766 | South Ethiopia Regional State | 中文名、ISO 3166-2 对应码 |
| ET | geonames:12902784 | South West Ethiopia Peoples' Region | 中文名、ISO 3166-2 对应码 |
| GF | geonames:6690605 | Guyane | 中文名、ISO 3166-2 对应码 |
| GP | geonames:6690363 | Guadeloupe | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038478 | Piti | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038555 | Santa Rita | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038590 | Sinajana | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038652 | Talofofo | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038661 | Tamuning | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038739 | Umatac | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038796 | Yigo | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4038811 | Yona | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043396 | Merizo | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043416 | Mangilao | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043524 | Agana Heights | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043614 | Chalan Pago-Ordot | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043691 | Asan | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043725 | Agat | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043877 | Dededo | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4043885 | Barrigada | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4044019 | Hagatna | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4044041 | Inarajan | 中文名、ISO 3166-2 对应码 |
| GU | geonames:4044148 | Mongmong-Toto-Maite | 中文名、ISO 3166-2 对应码 |
| HK | geonames:1818224 | Yuen Long | ISO 3166-2 对应码 |
| HK | geonames:1818458 | Tsuen Wan | ISO 3166-2 对应码 |
| HK | geonames:1818672 | Tai Po | ISO 3166-2 对应码 |
| HK | geonames:1819049 | Sai Kung District | ISO 3166-2 对应码 |
| HK | geonames:1819708 | Islands | ISO 3166-2 对应码 |
| HK | geonames:7533598 | Central and Western | ISO 3166-2 对应码 |
| HK | geonames:7533607 | Wan Chai | ISO 3166-2 对应码 |
| HK | geonames:7533608 | Eastern District | ISO 3166-2 对应码 |
| HK | geonames:7533609 | Southern District | ISO 3166-2 对应码 |
| HK | geonames:7533610 | Yau Tsim Mong District | ISO 3166-2 对应码 |
| HK | geonames:7533611 | Sham Shui Po District | ISO 3166-2 对应码 |
| HK | geonames:7533612 | Kowloon City | ISO 3166-2 对应码 |
| HK | geonames:7533613 | Wong Tai Sin District | ISO 3166-2 对应码 |
| HK | geonames:7533614 | Kwun Tong District | ISO 3166-2 对应码 |
| HK | geonames:7533615 | Kwai Tsing District | ISO 3166-2 对应码 |
| HK | geonames:7533616 | Tuen Mun | ISO 3166-2 对应码 |
| HK | geonames:7533617 | North District | ISO 3166-2 对应码 |
| HK | geonames:7533618 | Sha Tin | ISO 3166-2 对应码 |
| ID | geonames:12503511 | Central Papua | 中文名、ISO 3166-2 对应码 |
| ID | geonames:12503512 | Highland Papua | 中文名、ISO 3166-2 对应码 |
| ID | geonames:12503513 | South Papua | 中文名、ISO 3166-2 对应码 |
| IL | geonames:11821181 | Judea and Samaria Area | ISO 3166-2 对应码 |
| IQ | geonames:12218240 | Halabja | 中文名、ISO 3166-2 对应码 |
| IR | geonames:1159456 | Sistan and Baluchestan | ISO 3166-2 对应码 |
| IR | geonames:126878 | Kohgiluyeh and Boyer-Ahmad | ISO 3166-2 对应码 |
| IR | geonames:139677 | Chaharmahal and Bakhtiari | ISO 3166-2 对应码 |
| IR | geonames:142549 | East Azerbaijan | ISO 3166-2 对应码 |
| IR | geonames:418862 | Isfahan | ISO 3166-2 对应码 |
| IR | geonames:6201375 | Razavi Khorasan | ISO 3166-2 对应码 |
| KG | geonames:10300944 | Osh City | 中文名、ISO 3166-2 对应码 |
| KP | geonames:12902702 | Nampo | 中文名、ISO 3166-2 对应码 |
| KP | geonames:12902703 | Kaesong | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10346796 | George Town | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10375968 | West Bay | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10375969 | Bodden Town | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10375970 | North Side | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10375971 | East End | 中文名、ISO 3166-2 对应码 |
| KY | geonames:10375972 | Sister Island | 中文名、ISO 3166-2 对应码 |
| KZ | geonames:1538316 | Baikonur | 中文名、ISO 3166-2 对应码 |
| LA | geonames:1652238 | Vientiane | ISO 3166-2 对应码 |
| MA | geonames:11281875 | Oriental | ISO 3166-2 对应码 |
| MA | geonames:11281880 | Marrakesh-Safi | 中文名、ISO 3166-2 对应码 |
| MA | geonames:11281884 | Guelmim-Oued Noun | 中文名、ISO 3166-2 对应码 |
| MA | geonames:11281885 | Laayoune-Sakia El Hamra | 中文名、ISO 3166-2 对应码 |
| MA | geonames:11281886 | Dakhla-Oued Ed-Dahab | 中文名、ISO 3166-2 对应码 |
| MG | geonames:12494965 | Fitovinany Region | 中文名、ISO 3166-2 对应码 |
| MG | geonames:12494968 | Vatovavy Region | 中文名、ISO 3166-2 对应码 |
| MG | geonames:7670842 | Diana | ISO 3166-2 对应码 |
| MG | geonames:7670846 | Sava | ISO 3166-2 对应码 |
| MG | geonames:7670847 | Sofia | ISO 3166-2 对应码 |
| MG | geonames:7670848 | Analanjirofo | ISO 3166-2 对应码 |
| MG | geonames:7670849 | Boeny | ISO 3166-2 对应码 |
| MG | geonames:7670850 | Betsiboka | ISO 3166-2 对应码 |
| MG | geonames:7670851 | Alaotra Mangoro | ISO 3166-2 对应码 |
| MG | geonames:7670852 | Melaky | ISO 3166-2 对应码 |
| MG | geonames:7670853 | Bongolava | ISO 3166-2 对应码 |
| MG | geonames:7670854 | Vakinankaratra | ISO 3166-2 对应码 |
| MG | geonames:7670855 | Itasy | ISO 3166-2 对应码 |
| MG | geonames:7670856 | Analamanga | ISO 3166-2 对应码 |
| MG | geonames:7670857 | Atsinanana | ISO 3166-2 对应码 |
| MG | geonames:7670902 | Menabe | ISO 3166-2 对应码 |
| MG | geonames:7670904 | Amoron'i Mania | ISO 3166-2 对应码 |
| MG | geonames:7670905 | Upper Matsiatra | ISO 3166-2 对应码 |
| MG | geonames:7670907 | Ihorombe | ISO 3166-2 对应码 |
| MG | geonames:7670908 | Atsimo-Atsinanana | ISO 3166-2 对应码 |
| MG | geonames:7670910 | Anosy | ISO 3166-2 对应码 |
| MG | geonames:7670911 | Androy | ISO 3166-2 对应码 |
| MG | geonames:7670913 | Atsimo-Andrefana | ISO 3166-2 对应码 |
| ML | ml-law:11 | Nioro | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:12 | Kita | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:13 | Dioïla | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:14 | Nara | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:15 | Bougouni | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:16 | Koutiala | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:17 | San | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:18 | Douentza | 中文名、ISO 3166-2 对应码 |
| ML | ml-law:19 | Bandiagara | 中文名、ISO 3166-2 对应码 |
| MO | geonames:11875154 | Nossa Senhora de Fátima | 中文名、ISO 3166-2 对应码 |
| MO | geonames:11875155 | Santo António | ISO 3166-2 对应码 |
| MO | geonames:11875156 | São Lázaro | ISO 3166-2 对应码 |
| MO | geonames:11875157 | Sé | ISO 3166-2 对应码 |
| MO | geonames:11875158 | São Lourenço | ISO 3166-2 对应码 |
| MO | geonames:11875159 | Our Lady of Carmo | ISO 3166-2 对应码 |
| MO | geonames:11875160 | Cotai | ISO 3166-2 对应码 |
| MO | geonames:11875161 | Saint Francis Xavier | ISO 3166-2 对应码 |
| MP | geonames:4041530 | Rota | ISO 3166-2 对应码 |
| MP | geonames:4041552 | Saipan | ISO 3166-2 对应码 |
| MP | geonames:4041650 | Tinian | ISO 3166-2 对应码 |
| MP | geonames:7733156 | Northern Islands | ISO 3166-2 对应码 |
| MQ | geonames:6690603 | Martinique | 中文名、ISO 3166-2 对应码 |
| MR | geonames:11496391 | Nouakchott West | 中文名、ISO 3166-2 对应码 |
| MR | geonames:11496392 | Nouakchott North | 中文名、ISO 3166-2 对应码 |
| MS | geonames:3578039 | Saint Peter | ISO 3166-2 对应码 |
| MS | geonames:3578044 | Saint Georges | ISO 3166-2 对应码 |
| MS | geonames:3578045 | Saint Anthony | ISO 3166-2 对应码 |
| MV | geonames:1337624 | Male | ISO 3166-2 对应码 |
| MZ | geonames:1040649 | Maputo Province | ISO 3166-2 对应码 |
| MZ | geonames:1105845 | Maputo City | ISO 3166-2 对应码 |
| NC | geonames:2140464 | South Province | ISO 3166-2 对应码 |
| NC | geonames:2140685 | North Province | ISO 3166-2 对应码 |
| NC | geonames:7521415 | Loyalty Islands | ISO 3166-2 对应码 |
| NP | NP-P1 | Koshi | 中文名 |
| NP | NP-P3 | Bagmati | 中文名 |
| NP | NP-P4 | Gandaki | 中文名 |
| NP | NP-P7 | Sudurpashchim | 中文名 |
| PF | geonames:4019991 | Marquesas Islands | ISO 3166-2 对应码 |
| PF | geonames:4030621 | Tuamotu-Gambier Islands | ISO 3166-2 对应码 |
| PF | geonames:4034364 | Leeward Islands | 中文名、ISO 3166-2 对应码 |
| PF | geonames:4034365 | Îles du Vent | 中文名、ISO 3166-2 对应码 |
| PF | geonames:4034366 | Austral Islands | ISO 3166-2 对应码 |
| PH | psgc:1800000000 | Negros Island Region | 中文名、ISO 3166-2 对应码 |
| PH | psgc:1900000000 | Bangsamoro Autonomous Region in Muslim Mindanao | 中文名、ISO 3166-2 对应码 |
| PM | geonames:3424935 | Saint-Pierre | ISO 3166-2 对应码 |
| PM | geonames:3424938 | Miquelon-Langlade | ISO 3166-2 对应码 |
| PR | geonames:4562487 | Adjuntas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562503 | Aguada | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562512 | Aguadilla | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562516 | Aguas Buenas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562531 | Aibonito | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562605 | Añasco | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562640 | Arecibo | ISO 3166-2 对应码 |
| PR | geonames:4562682 | Arroyo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562771 | Barceloneta | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562779 | Barranquitas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562837 | Bayamón | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4562997 | Cabo Rojo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563011 | Caguas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563065 | Camuy | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563169 | Canóvanas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563244 | Carolina | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563299 | Cataño | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563309 | Cayey | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563380 | Ceiba | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563774 | Ciales | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563778 | Cidra | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563812 | Coamo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4563921 | Comerío | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4564004 | Corozal | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4564071 | Culebra | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4564134 | Dorado | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4564949 | Fajardo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4564993 | Florida | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565091 | Guánica | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565107 | Guayama | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565112 | Guayanilla | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565120 | Guaynabo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565126 | Gurabo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565348 | Hatillo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565381 | Hormigueros | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565449 | Humacao | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565581 | Isabela | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565684 | Jayuya | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565713 | Juana Díaz | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565720 | Juncos | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565900 | Lajas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565910 | Lares | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565961 | Las Marías | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4565981 | Las Piedras | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566025 | Loíza | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566106 | Luquillo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566138 | Manatí | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566180 | Maricao | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566209 | Maunabo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566217 | Mayagüez | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566272 | Moca | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566334 | Morovis | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566397 | Naguabo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566403 | Naranjito | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566456 | Orocovis | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566654 | Patillas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566689 | Peñuelas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4566886 | Ponce | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4567727 | Rincón | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4567734 | Quebradillas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4567823 | Río Grande | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568015 | Sabana Grande | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568043 | Salinas | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568105 | San Germán | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568138 | San Juan | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568150 | San Lorenzo | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568177 | San Sebastián | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568213 | Santa Isabel | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568404 | Toa Alta | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568408 | Toa Baja | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568452 | Trujillo Alto | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568491 | Utuado | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568529 | Vega Alta | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568534 | Vega Baja | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568684 | Villalba | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568909 | Yabucoa | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568918 | Yauco | 中文名、ISO 3166-2 对应码 |
| PR | geonames:4568924 | Vieques | 中文名、ISO 3166-2 对应码 |
| QA | geonames:11777514 | Al-Shahaniya | 中文名、ISO 3166-2 对应码 |
| RE | geonames:6690283 | Reunion | 中文名、ISO 3166-2 对应码 |
| SC | SC-26 | Ile Perseverance I | 中文名 |
| SC | SC-27 | Ile Perseverance II | 中文名 |
| SC | geonames:11876017 | Outer Islands | 中文名、ISO 3166-2 对应码 |
| ST | geonames:2410764 | São Tomé Island | ISO 3166-2 对应码 |
| TF | geonames:1546558 | Kerguelen | ISO 3166-2 对应码 |
| TF | geonames:1547221 | Saint-Paul-et-Amsterdam | ISO 3166-2 对应码 |
| TF | geonames:6690916 | Îles Éparses | ISO 3166-2 对应码 |
| TF | geonames:6690917 | Terre-Adélie | 中文名、ISO 3166-2 对应码 |
| TF | geonames:936339 | Crozet | ISO 3166-2 对应码 |
| TK | geonames:4031091 | Nukunonu | 中文名、ISO 3166-2 对应码 |
| TK | geonames:4031112 | Fakaofo | 中文名、ISO 3166-2 对应码 |
| TK | geonames:4031116 | Atafu | 中文名、ISO 3166-2 对应码 |
| VI | geonames:7267902 | Saint Croix Island | ISO 3166-2 对应码 |
| VI | geonames:7267903 | Saint John Island | ISO 3166-2 对应码 |
| VI | geonames:7267904 | Saint Thomas Island | ISO 3166-2 对应码 |
| VN | geonames:13494347 | Hưng Yên Province | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494351 | Da Nang City | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494355 | Dak Lak | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494356 | Lam Dong | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494357 | Dong Nai | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494358 | Ho Chi Minh City (HCMC) | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494360 | Dong Thap | 中文名、ISO 3166-2 对应码 |
| VN | geonames:13494363 | Can Tho City | 中文名、ISO 3166-2 对应码 |
| XK | XK | Kosovo | 正式 ISO 3166-1 代码 |
| YT | geonames:7521421 | Acoua | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521422 | Bandraboua | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521423 | Bandrele | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521424 | Bouéni | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521425 | Chiconi | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521426 | Chirongui | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521427 | Dembeni | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521428 | Dzaoudzi | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521429 | Kani-Kéli | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521430 | Koungou | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521431 | Mamoudzou | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521432 | Mtsamboro | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521433 | M'Tsangamouji | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521434 | Ouangani | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521435 | Pamandzi | 中文名、ISO 3166-2 对应码 |
| YT | geonames:7521436 | Sada | ISO 3166-2 对应码 |
| YT | geonames:7521437 | Tsingoni | 中文名、ISO 3166-2 对应码 |
