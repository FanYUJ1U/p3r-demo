/**
 * Personal Site Content Configuration.
 * Edit text, projects, reading cards, and contact info here without touching animation or layout code.
 */
window.SITE_CONFIG = {
  brand: {
    title: "LUNE VIVANTE // PERSONAL ARCHIVE",
    orbitalRingText: "SUR LE LAC · LUNE VIVANTE · NOCTURNE · ARCHIVE · ",
    heroLines: {
      back: "Sur le lac",
      mid: "lune vivante",
      front: "月行水上。"
    },
    backdropWords: {
      top: "MOON",
      bottom: "LUNE",
      blueTop: "SUR",
      blueBottom: "LUNE"
    }
  },
  mdPlayer: {
    trackTitle: "Midnight Nocturne (Lo-Fi)",
    subtitle: "Clear morning light, your voice...",
    durationSeconds: 207
  },
  about: {
    tag: "OPERATOR FILE // ARCHIVE",
    nameZh: "林屿",
    nameEn: "LIN YU",
    bio: "独立视觉设计与创意前端开发者。专注于日本潮流平面构成、高对比几何动效与浏览器原生 3D 交互体验，在理性秩序与深蓝浪潮之间构建数字空间。",
    focus: "交互动效 / 平面视觉 / 前端工程",
    base: "上海 · SHANGHAI",
    footer: "SUR LE LAC LUNE VIVANTE — KINETIC PERSONAL SITE"
  },
  contact: {
    email: "linyu@lune.design",
    links: [
      { label: "GitHub", href: "https://github.com/FanYUJ1U" },
      { label: "Bilibili", href: "https://www.bilibili.com" },
      { label: "Mail", href: "mailto:linyu@lune.design" }
    ]
  },
  projects: [
    {
      roman: "I",
      zhTitle: "蓝调排版",
      title: "BLUE HOUR TYPE",
      sub: "高对比平面排版与斜切动效实验",
      cat: "EDITORIAL / CSS 3D",
      stack: "HTML5 · CSS 3D · CLIP-PATH",
      desc: "基于纯色几何拼贴与 CSS 3D 透视构建的动态排版实验，让网页标题像舞台布景一样具备空间纵深。",
      detail: "通过多层 Z 轴分离文字与背景大圆，结合线性插值鼠标视差，在 60fps 下复刻主机级 UI 的空间呼吸感。"
    },
    {
      roman: "II",
      zhTitle: "月夜电台",
      title: "MOONLIT RADIO",
      sub: "Web Audio 合成随身听与黑胶视觉",
      cat: "WEB AUDIO / SVG",
      stack: "WEB AUDIO API · SVG ANIMATION",
      desc: "复刻随身听 Play MD 与实体卡带细节，用浏览器原生合成器奏出午夜 Lo-Fi 和弦。",
      detail: "支持实体卷轴旋转、实时倒计时读数与频谱跳动，不依赖外部音频文件即可即时发声。"
    },
    {
      roman: "III",
      zhTitle: "水波网格",
      title: "WATERCOLOR GRID",
      sub: "程序化水波焦散与平面构成实验",
      cat: "CANVAS / CAUSTICS",
      stack: "HTML5 CANVAS · VECTOR SHAPES",
      desc: "将即时演算的水下光影波纹与锐利几何碎片结合，点击屏幕任意处都能激起层层同心水花。",
      detail: "在极简波普与月夜水影双形态之间平滑过渡，保持网页轻量流畅与高辨识度视觉张力。"
    },
    {
      roman: "IV",
      zhTitle: "深水折射",
      title: "TARTARUS SHADER",
      sub: "Z 轴景深卡片陈列与 3D 空间翻面",
      cat: "3D PERSPECTIVE / UI",
      stack: "PRESERVE-3D · BLUR DEPTH",
      desc: "用纯原生 CSS 3D 构建按空间纵深逐级缩小与虚化的队列式作品展架。",
      detail: "支持鼠标滚轮、键盘方向键、触摸滑动与 3D 正反翻面查看技术栈详情。"
    }
  ],
  tarotCards: [
    {
      numeral: "XVII · THE STAR",
      footer: "TRIGGER // CLICK TO FLIP",
      ribbonZh: "行动",
      ribbonEn: "Trigger",
      menuWord: "FLOW",
      backCat: "01 / MOTION RULE",
      backTitle: "硬边斜切转场",
      backBody: "用三段错位斜切遮罩替代普通淡入淡出，页面切换干净利落。",
      art: "star"
    },
    {
      numeral: "I · THE MAGICIAN",
      footer: "CRAFT // CLICK TO FLIP",
      ribbonZh: "方式",
      ribbonEn: "Craft",
      menuWord: "CRAFT",
      backCat: "02 / COLOR BLOCK",
      backTitle: "纯色几何拼贴",
      backBody: "纯黑、纸白、钴蓝搭配一抹荧光柠檬黄，打造高反差波普视觉。",
      art: "magician"
    },
    {
      numeral: "XIV · TEMPERANCE",
      footer: "AIM // CLICK TO FLIP",
      ribbonZh: "目标",
      ribbonEn: "Aim",
      menuWord: "TYPE",
      backCat: "03 / TYPOGRAPHY",
      backTitle: "3D 透视色差浮字",
      backBody: "将文字拆分到多个 Z 轴景深平面，随鼠标摆动产生真实的空气错位感。",
      art: "temperance"
    },
    {
      numeral: "VII · THE CHARIOT",
      footer: "RECOIL // CLICK TO FLIP",
      ribbonZh: "反应",
      ribbonEn: "Recoil",
      menuWord: "HALO",
      backCat: "04 / DUAL FORM",
      backTitle: "波普与月夜双形态",
      backBody: "一键从极简几何海报态切换至深水焦散与青蓝蝴蝶飞舞的月夜水面态。",
      art: "chariot"
    }
  ]
};
