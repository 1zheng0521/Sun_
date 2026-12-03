# 数据库文档（sun_mineral_db）

姓名：孙家政 | 学号：24001011001 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash

说明：以下 SQL 按执行顺序记录，可直接据此重建数据库与测试数据（每表 20 条）。
源文件：`db/sun_schema.sql`。

```sql
-- 姓名：孙家政 | 学号：24001011001 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 数据库：sun_mineral_db | 说明：地质矿石科普展示（移动端）建库建表与测试数据

SET NAMES utf8mb4;
DROP DATABASE IF EXISTS sun_mineral_db;
CREATE DATABASE sun_mineral_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sun_mineral_db;

-- 1. 分类表
CREATE TABLE sun_category (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  code VARCHAR(50) NOT NULL COMMENT '分类英文代码',
  icon VARCHAR(50) NOT NULL DEFAULT 'sun_icon_crystal' COMMENT '图标类名',
  description VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类说明',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sun_category_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='矿石分类表';

-- 2. 矿石表
CREATE TABLE sun_mineral (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '矿石ID',
  category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  name VARCHAR(60) NOT NULL COMMENT '矿石名称',
  en_name VARCHAR(80) NOT NULL COMMENT '英文名称',
  formula VARCHAR(80) NOT NULL COMMENT '化学式',
  hardness DECIMAL(3,1) NOT NULL COMMENT '莫氏硬度',
  density DECIMAL(4,2) NOT NULL COMMENT '密度 g/cm3',
  color VARCHAR(60) NOT NULL COMMENT '常见颜色',
  origin VARCHAR(100) NOT NULL COMMENT '主要产地',
  formation VARCHAR(255) NOT NULL COMMENT '成因',
  summary VARCHAR(255) NOT NULL COMMENT '一句话简介',
  content TEXT NOT NULL COMMENT '详细介绍',
  image VARCHAR(120) NOT NULL COMMENT '图片路径',
  views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1上架 0下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_sun_mineral_category (category_id),
  KEY idx_sun_mineral_name (name),
  CONSTRAINT fk_sun_mineral_category FOREIGN KEY (category_id) REFERENCES sun_category (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='矿石标本表';

-- 3. 用户表
CREATE TABLE sun_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录名',
  password_hash VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar VARCHAR(120) NOT NULL DEFAULT 'images/sun_avatar_default.svg' COMMENT '头像',
  email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1正常 0禁用',
  last_login_at DATETIME NULL COMMENT '最近登录时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sun_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 4. 收藏表
CREATE TABLE sun_favorite (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  mineral_id INT UNSIGNED NOT NULL COMMENT '矿石ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sun_favorite (user_id, mineral_id),
  CONSTRAINT fk_sun_fav_user FOREIGN KEY (user_id) REFERENCES sun_user (id) ON DELETE CASCADE,
  CONSTRAINT fk_sun_fav_mineral FOREIGN KEY (mineral_id) REFERENCES sun_mineral (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 分类测试数据（20 条）
INSERT INTO sun_category (name, code, icon, description, sort_order) VALUES
('硅酸盐矿物', 'silicate', 'sun_icon_crystal', '由硅氧四面体骨架构成，是地壳中分布最广的矿物大类', 1),
('碳酸盐矿物', 'carbonate', 'sun_icon_layers', '含碳酸根离子，常见于沉积岩与热液脉中', 2),
('氧化物矿物', 'oxide', 'sun_icon_hexagon', '金属或非金属与氧结合，多为重要矿石', 3),
('硫化物矿物', 'sulfide', 'sun_icon_cube', '金属与硫结合，金属光泽明显', 4),
('硫酸盐矿物', 'sulfate', 'sun_icon_layers', '含硫酸根，多形成于蒸发环境', 5),
('卤化物矿物', 'halide', 'sun_icon_hexagon', '含氟、氯等卤族元素，硬度普遍偏低', 6),
('磷酸盐矿物', 'phosphate', 'sun_icon_crystal', '含磷酸根，是磷肥与生物骨骼的重要来源', 7),
('自然元素矿物', 'native', 'sun_icon_cube', '以单质形式产出，如自然金、自然铜', 8),
('氢氧化物矿物', 'hydroxide', 'sun_icon_layers', '含氢氧根，多为表生风化产物', 9),
('硼酸盐矿物', 'borate', 'sun_icon_hexagon', '含硼氧络阴离子，产于盐湖与干旱区', 10),
('钨酸盐矿物', 'tungstate', 'sun_icon_cube', '钨的重要矿石来源，密度普遍较大', 11),
('钼酸盐矿物', 'molybdate', 'sun_icon_crystal', '钼的次生矿物，颜色鲜艳', 12),
('砷酸盐矿物', 'arsenate', 'sun_icon_hexagon', '含砷酸盐，多为氧化带次生矿物', 13),
('钒酸盐矿物', 'vanadate', 'sun_icon_crystal', '含钒络阴离子，晶体形态多样', 14),
('铬酸盐矿物', 'chromate', 'sun_icon_cube', '含铬矿物，工业上用于冶金与耐火材料', 15),
('黏土矿物', 'clay', 'sun_icon_layers', '粒度极细的层状含水铝硅酸盐', 16),
('沸石族矿物', 'zeolite', 'sun_icon_hexagon', '架状铝硅酸盐，具有吸附与离子交换性', 17),
('长石族矿物', 'feldspar', 'sun_icon_crystal', '地壳中最常见的造岩矿物之一', 18),
('云母族矿物', 'mica', 'sun_icon_layers', '层状硅酸盐，极完全解理，可剥成薄片', 19),
('宝石级矿物', 'gem', 'sun_icon_star', '达到宝石加工要求的矿物晶体', 20);

-- 矿石测试数据（20 条）
INSERT INTO sun_mineral (category_id, name, en_name, formula, hardness, density, color, origin, formation, summary, content, image, views, status, created_at) VALUES
(1, '石英', 'Quartz', 'SiO2', 7.0, 2.65, '无色、乳白、烟灰', '巴西、马达加斯加、江苏东海', '岩浆热液充填与伟晶岩结晶', '最常见的造岩矿物，硅氧四面体骨架结构', '石英是二氧化硅的结晶产物，晶体呈六方柱状，柱面有横纹。它硬度较高、化学性质稳定，是玻璃、电子与光学工业的重要原料。含微量杂质时可形成紫水晶、烟晶、芙蓉石等变种。', 'images/sun_mineral_01.jpg', 1286, 1, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, '方解石', 'Calcite', 'CaCO3', 3.0, 2.71, '无色、白色、浅黄', '广西桂林、湖南郴州', '沉积作用与热液交代', '碳酸钙结晶，具三组完全解理与双折射', '方解石是石灰岩与大理岩的主要组成矿物，遇稀盐酸剧烈起泡。其晶形多达数百种，冰洲石变种具有强烈双折射，可用于偏光仪器。钟乳石、石笋也都是方解石沉积形成。', 'images/sun_mineral_02.jpg', 942, 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, '赤铁矿', 'Hematite', 'Fe2O3', 5.5, 5.26, '铁黑、樱红', '辽宁鞍山、河北宣化', '沉积变质与火山作用', '最重要的铁矿石之一，条痕呈樱红色', '赤铁矿名称源于希腊语“血”，粉末条痕呈樱红色是重要鉴定特征。它可呈镜面状金属光泽的片状集合体，也可呈鲕状、块状。鞍山式铁矿即以赤铁矿为主，是钢铁工业的基础原料。', 'images/sun_mineral_03.jpg', 1104, 1, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(4, '黄铁矿', 'Pyrite', 'FeS2', 6.5, 5.01, '浅黄铜色', '湖南、西班牙里奥廷托', '热液与沉积成岩', '俗称愚人金，黄铜色金属光泽', '黄铁矿晶体常呈立方体，晶面有条纹，因颜色与光泽酷似黄金而被称作“愚人金”。它是提取硫和制造硫酸的主要原料，也常与金、铜矿伴生产出，可作为找矿标志。', 'images/sun_mineral_04.jpg', 876, 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, '石膏', 'Gypsum', 'CaSO4·2H2O', 2.0, 2.32, '无色、白色、浅粉', '湖北应城、山东枣庄', '蒸发沉积作用', '含水硫酸钙，纤维状变种称纤维石膏', '石膏在干旱盐湖环境中蒸发结晶形成，硬度低，可用指甲刻划。透明板状变种称透石膏，纤维状称纤维石膏，细粒块状即常见石膏。它是建筑材料、水泥缓凝剂与医用固定材料的重要原料。', 'images/sun_mineral_05.jpg', 655, 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(6, '萤石', 'Fluorite', 'CaF2', 4.0, 3.18, '紫、绿、蓝、无色', '内蒙古、浙江武义', '中低温热液充填', '色彩丰富的卤化物，具荧光现象', '萤石晶体多呈立方体或八面体，因含稀土与色心而呈现丰富色彩，在紫外光下常发出蓝紫色荧光，“荧光”一词即源于此。它是冶金熔剂与氟化工的基础原料，晶体美观，也常被作为观赏矿物。', 'images/sun_mineral_06.jpg', 1338, 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(7, '磷灰石', 'Apatite', 'Ca5(PO4)3(F,Cl,OH)', 5.0, 3.20, '绿、黄、蓝', '云南、贵州', '岩浆结晶与生物沉积', '磷的主要矿石矿物，六方柱状晶体', '磷灰石是脊椎动物骨骼与牙齿的无机成分，也是磷肥工业的核心原料。晶体呈六方柱状，常带油脂光泽。在磷块岩矿床中，它由生物碎屑与化学沉积共同富集形成，是重要的战略资源。', 'images/sun_mineral_07.jpg', 512, 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(8, '自然金', 'Gold', 'Au', 2.5, 19.30, '金黄', '山东招远、河南小秦岭', '热液石英脉与砂矿', '化学性质极稳定的贵金属单质', '自然金以单质形式产出，密度极大，延展性极佳，可锤成极薄金箔。它不与空气和水反应，因而在砂矿中常保留原始形态。招远金矿是中国最重要的黄金产地之一，矿石多为含金石英脉。', 'images/sun_mineral_08.jpg', 2043, 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(9, '针铁矿', 'Goethite', 'FeO(OH)', 5.0, 4.28, '褐黄、暗褐', '江西、湖北', '风化残余与沉积', '褐铁矿的主要组成矿物，针状集合体', '针铁矿常呈肾状、葡萄状或针状集合体，是含铁矿物风化水解的产物。它与纤铁矿等一起构成褐铁矿，是低品位铁矿石的重要类型，也常作为土壤与沉积物的致色矿物。', 'images/sun_mineral_09.jpg', 398, 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(10, '硼砂', 'Borax', 'Na2B4O7·10H2O', 2.0, 1.73, '无色、白色', '青海察尔汗、西藏', '盐湖蒸发结晶', '含硼酸盐湖矿物，易溶于水', '硼砂产于干旱区盐湖与盐霜中，是硼砂湖蒸发浓缩的产物。它易溶于水，加热后失去结晶水膨胀成玻璃状硼砂球。工业上用于玻璃、搪瓷、洗涤剂与阻燃剂生产，也是传统的焊接助熔剂。', 'images/sun_mineral_10.jpg', 421, 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(11, '黑钨矿', 'Wolframite', '(Fe,Mn)WO4', 4.5, 7.12, '黑褐、褐红', '江西赣州、湖南柿竹园', '高温热液石英脉', '钨的主要矿石，密度大、具弱磁性', '黑钨矿是铁锰钨酸盐的固溶体系列，晶体呈板状或柱状，密度大、手感沉重是重要鉴定特征。赣南钨矿带是世界著名的黑钨矿产地，矿石主要来自高温热液石英脉，是钨冶炼的主要原料。', 'images/sun_mineral_11.jpg', 733, 1, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(12, '钼铅矿', 'Wulfenite', 'PbMoO4', 3.0, 6.50, '橙黄、橙红', '云南、美国亚利桑那', '铅锌矿氧化带', '颜色鲜艳的钼酸盐，板状晶体', '钼铅矿常见于铅锌矿床的氧化带，晶体呈薄板状或锥状，颜色从橙黄到橙红十分醒目。它是提取钼的次要矿石，但因其晶体形态与色彩，成为矿物收藏界颇受欢迎的观赏标本。', 'images/sun_mineral_12.jpg', 356, 1, DATE_SUB(NOW(), INTERVAL 8 DAY)),
(13, '臭葱石', 'Scorodite', 'FeAsO4·2H2O', 3.5, 3.15, '蓝绿、灰绿', '广西、云南', '含砷矿物氧化', '砷酸盐次生矿物，晶体呈双锥状', '臭葱石多由毒砂等含砷矿物氧化形成，是砷在表生环境中的稳定载体。晶体呈斜方双锥状，颜色为蓝绿至灰绿。研究它的稳定性对矿区砷污染治理与重金属固化具有实际意义。', 'images/sun_mineral_13.jpg', 287, 1, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(14, '钒铅矿', 'Vanadinite', 'Pb5(VO4)3Cl', 3.0, 6.88, '橙红、棕红', '新疆、摩洛哥', '铅矿氧化带', '含钒铅矿物，六方柱状晶体', '钒铅矿常见于干旱地区铅矿床氧化带，晶体呈六方柱状、针状，橙红色十分鲜艳。它是提取钒的矿物原料之一，因晶体形态优美，也是收藏市场上常见的观赏矿物标本。', 'images/sun_mineral_14.jpg', 264, 1, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(15, '铬铁矿', 'Chromite', 'FeCr2O4', 5.5, 4.60, '黑色', '西藏罗布莎、内蒙古', '岩浆早期结晶分异', '唯一的工业铬矿石，弱磁性', '铬铁矿是岩浆早期结晶分异的产物，常富集于超基性岩体中，形成豆荚状矿体。它是铬铁合金与耐火材料的唯一工业矿物来源，不锈钢生产离不开它。西藏罗布莎是我国最重要的铬铁矿产地。', 'images/sun_mineral_15.jpg', 478, 1, DATE_SUB(NOW(), INTERVAL 11 DAY)),
(16, '高岭石', 'Kaolinite', 'Al2Si2O5(OH)4', 2.5, 2.60, '白色、浅灰', '江西景德镇、江苏苏州', '长石风化水解', '层状黏土矿物，陶瓷原料', '高岭石由长石等铝硅酸盐风化水解而成，粒度极细，可塑性与耐火性良好。景德镇高岭村因盛产此土而得名，高岭土是陶瓷、造纸、涂料工业不可替代的原料。', 'images/sun_mineral_16.jpg', 812, 1, DATE_SUB(NOW(), INTERVAL 12 DAY)),
(17, '方沸石', 'Analcime', 'NaAlSi2O6·H2O', 5.5, 2.27, '无色、白色', '浙江、河北', '火山岩气孔充填', '架状铝硅酸盐，具离子交换能力', '方沸石常充填于玄武岩气孔中，晶体呈偏方二十四面体。其架状结构中含有可交换的钠离子与沸石水，因此具有吸附、筛分与离子交换性能，被广泛用作水处理与催化材料。', 'images/sun_mineral_17.jpg', 302, 1, DATE_SUB(NOW(), INTERVAL 13 DAY)),
(18, '正长石', 'Orthoclase', 'KAlSi3O8', 6.0, 2.57, '肉红、浅黄', '湖南、山东', '岩浆结晶与伟晶岩', '常见造岩矿物，两组完全解理', '正长石是钾长石的一种，晶体呈短柱状或板状，常见肉红色，两组解理近于直角。它是花岗岩、正长岩的主要组成矿物，风化后可变为高岭石，是陶瓷与玻璃工业的重要原料。', 'images/sun_mineral_18.jpg', 689, 1, DATE_SUB(NOW(), INTERVAL 14 DAY)),
(19, '白云母', 'Muscovite', 'KAl2(AlSi3O10)(OH)2', 2.5, 2.80, '无色、银白', '新疆阿尔泰、四川', '花岗伟晶岩与热液', '层状硅酸盐，可剥成透明薄片', '白云母具有极完全的底面解理，可剥成富有弹性的透明薄片，古代用作窗片与装饰。它绝缘、耐热性能优异，是电气绝缘材料的重要原料。阿尔泰伟晶岩中的白云母晶体巨大，极具观赏价值。', 'images/sun_mineral_19.jpg', 455, 1, DATE_SUB(NOW(), INTERVAL 15 DAY)),
(20, '刚玉', 'Corundum', 'Al2O3', 9.0, 3.98, '蓝、红、无色', '海南、山东、缅甸', '富铝贫硅的岩浆与变质作用', '硬度仅次于金刚石，红蓝宝石的原石', '刚玉是氧化铝的结晶，莫氏硬度达 9，是天然的耐磨材料。含铬呈红色的称红宝石，含铁钛呈蓝色的称蓝宝石，二者均为贵重宝石。工业上用作研磨材料、轴承与激光元件。', 'images/sun_mineral_20.jpg', 1892, 1, DATE_SUB(NOW(), INTERVAL 7 DAY));

-- 用户测试数据（20 条，密码统一为 123456 的 bcrypt 哈希）
INSERT INTO sun_user (username, password_hash, nickname, email, role, status, last_login_at, created_at) VALUES
('admin', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '系统管理员', 'admin@sun-mineral.com', 'admin', 1, NOW(), DATE_SUB(NOW(), INTERVAL 40 DAY)),
('sun_stone', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '岩石收藏家', 'stone@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 35 DAY)),
('sun_crystal', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '晶体爱好者', 'crystal@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 32 DAY)),
('sun_geo', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '地质小学徒', 'geo@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 30 DAY)),
('sun_miner', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '矿区笔记', 'miner@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 28 DAY)),
('sun_quartz', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '紫水晶控', 'quartz@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 26 DAY)),
('sun_fossil', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '化石猎人', 'fossil@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 24 DAY)),
('sun_lava', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '火山观察者', 'lava@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 22 DAY)),
('sun_sand', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '沙砾微光', 'sand@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY)),
('sun_lab', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '实验室白大褂', 'lab@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 19 DAY)),
('sun_gem', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '宝石鉴定师', 'gem@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)),
('sun_iron', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '铁矿石迷', 'iron@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 11 DAY), DATE_SUB(NOW(), INTERVAL 17 DAY)),
('sun_cave', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '溶洞探险', 'cave@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
('sun_desert', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '戈壁拾荒', 'desert@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY)),
('sun_teach', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '地理老师', 'teach@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)),
('sun_student', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '中学生阿明', 'student@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),
('sun_photo', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '矿物摄影', 'photo@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 16 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),
('sun_museum', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '博物馆志愿者', 'museum@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 17 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
('sun_rover', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '野外记录员', 'rover@example.com', 'user', 1, DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
('sun_newbie', '$2a$10$gXob5MDxSrs42eg76LmRU.ee15A5CdN3wXXP4YkP5lTnzPwpxUNcy', '刚入坑的小白', 'newbie@example.com', 'user', 1, NULL, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- 收藏测试数据（20 条）
INSERT INTO sun_favorite (user_id, mineral_id, created_at) VALUES
(2, 1, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(2, 6, DATE_SUB(NOW(), INTERVAL 8 DAY)),
(3, 8, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, 20, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(4, 2, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(4, 18, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 3, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 11, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(6, 1, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(6, 19, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(7, 5, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(8, 15, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(9, 16, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(10, 7, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 20, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(12, 4, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(13, 2, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(14, 10, NOW()),
(15, 17, NOW()),
(16, 12, NOW());
```

---

## 2026-12-03 图片资源扩展名同步（.jpg → .svg）

> 说明：20 张矿石标本图改为本地 SVG 插画（无外部依赖、无文字截图），同步更新 sun_mineral.image 字段。

```sql
USE sun_mineral_db;

UPDATE sun_mineral
   SET image = REPLACE(image, '.jpg', '.svg');

-- 验证：应为 20
SELECT COUNT(*) AS svg_total FROM sun_mineral WHERE image LIKE '%.svg';
```
