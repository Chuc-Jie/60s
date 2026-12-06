import type { EndpointDoc } from '../types.ts'

export const funEndpoints: EndpointDoc[] = [
  {
    id: 'answer',
    method: 'GET',
    path: '/v2/answer',
    summary: '随机或按序号返回《答案之书》的一条答案，附中英文对照，可用于做决定、抽签或趣味互动。',
    params: [
      { name: 'id', type: 'string', desc: '答案序号（数组下标，从 0 开始）；不传则随机返回一条，超出范围返回 404' },
    ],
    fields: [
      { name: 'id', type: 'string', desc: '答案编号（语料中的原始 id 字符串）' },
      { name: 'answer', type: 'string', desc: '中文答案' },
      { name: 'answer_en', type: 'string', desc: '英文答案' },
      { name: 'index', type: 'number', desc: '该答案在语料中的下标（从 0 开始）' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "id": "224",
    "answer": "要做就做好，否则就不要去做",
    "answer_en": "Do it well or don't do it at all",
    "index": 223
  }
}`,
    notes: [
      '数据来源：内置语料 src/modules/answer/answer.json',
      'id 按数组下标解析，与响应里的 data.id 字段并不等价；不传 id 时随机抽取，每次结果不同',
      'encoding=text 只返回答案原文，encoding=markdown 输出带序号的卡片式文案',
    ],
  },
  {
    id: 'luck',
    method: 'GET',
    path: '/v2/luck',
    summary: '随机返回一条今日运势，包含运势类别、评分、建议以及该建议在文案中的序号。',
    params: [{ name: 'id', type: 'string', desc: '运势序号（数组下标，从 0 开始）；不传则随机，超出范围返回 404' }],
    fields: [
      { name: 'luck_desc', type: 'string', desc: '运势类别（如「恋愛運」「関係運」）' },
      { name: 'luck_rank', type: 'number', desc: '运势评分（原始数值，配合 luck_desc 解读）' },
      { name: 'luck_tip', type: 'string', desc: '今日运势建议' },
      { name: 'luck_tip_index', type: 'number', desc: '建议文案在所属类别中的下标' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "luck_desc": "恋愛運",
    "luck_rank": 21,
    "luck_tip": "把伴侣放在第一位以增进感情的一天",
    "luck_tip_index": 16
  }
}`,
    notes: [
      '数据来源：内置语料 src/modules/luck/luck.json',
      '指定 id 时运势类别与评分固定，luck_tip 仍会从该类别的建议中随机抽取',
      'encoding=text 返回「类别: 建议」的简短文本',
    ],
  },
  {
    id: 'dad-joke',
    method: 'GET',
    path: '/v2/dad-joke',
    summary: '随机或按序号返回一条冷笑话（Dad Joke），适合聊天、日报或随机玩梗。',
    params: [{ name: 'id', type: 'string', desc: '笑话序号（数组下标，从 0 开始）；不传则随机，超出范围返回 404' }],
    fields: [
      { name: 'index', type: 'number', desc: '该笑话在语料中的下标（从 0 开始）' },
      { name: 'content', type: 'string', desc: '笑话正文' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "index": 56,
    "content": "“小鬼，你修的什么法，为何我伤不了你？” “我修的未成年保护法。”"
  }
}`,
    notes: [
      '数据来源：内置语料 src/modules/dad-joke/dad-joke.json',
      '不传 id 时随机抽取；encoding=text 只返回笑话正文，适合直接推送',
    ],
  },
  {
    id: 'awesome-js',
    method: 'GET',
    path: '/v2/awesome-js',
    summary: '随机或按题号返回一道 JavaScript 面试题，含题干、代码片段、选项、答案与解析。',
    params: [
      { name: 'id', type: 'string', desc: '题目 ID（从 1 开始，匹配 data.id）；不传则随机抽题，未找到返回 404' },
    ],
    fields: [
      { name: 'id', type: 'number', desc: '题目 ID' },
      { name: 'question', type: 'string', desc: '题干' },
      { name: 'code', type: 'string', desc: '题目代码片段，部分题目没有该字段' },
      { name: 'options', type: 'string[]', desc: '选项列表，通常以 A: / B: 开头' },
      { name: 'answer', type: 'string', desc: '正确答案对应的选项字母' },
      { name: 'explanation', type: 'string', desc: '答案解析，含 Markdown 行内代码' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "id": 1,
    "question": "输出是什么？",
    "code": "function sayHi() {\\n  console.log(name)\\n  console.log(age)\\n  var name = 'Lydia'\\n  let age = 21\\n}\\n\\nsayHi()",
    "options": [
      "A: \`Lydia\` 和 \`undefined\`",
      "B: \`Lydia\` 和 \`ReferenceError\`",
      "C: \`ReferenceError\` 和 \`21\`"
    ],
    "answer": "D",
    "explanation": "在函数内部，我们首先通过 \`var\` 关键字声明了 \`name\` 变量。这意味着变量被提升了（内存空间在创建阶段就被设置好了），直到程序运行到定义变量位置之前默认值都是 \`undefined\`。因为当我们打印 \`name\` 变量时还没有执行到定义变量的位置，因此变量的值保持为 \`undefined\`。\\n\\n通过 \`let\` 和 \`const\` 关键字声明的变量…"
  }
}`,
    notes: [
      '题库来源：内置 awesome-js.json（JavaScript 面试题合集）',
      'id 与题目自身的 id 匹配，而不是数组下标；code 为可选字段，可能缺失',
      'encoding=markdown 会把代码包进 javascript 代码块，适合直接展示',
    ],
  },
  {
    id: 'changya',
    method: 'GET',
    path: '/v2/changya',
    summary: '随机抓取一条唱鸭（singduck）用户翻唱作品，返回演唱者、歌曲、歌词与音频直链。',
    encodings: ['json', 'text', 'markdown', 'audio'],
    fields: [
      { name: 'user.nickname', type: 'string', desc: '演唱者昵称' },
      { name: 'user.gender', type: 'string', desc: '演唱者性别原始值（如 female）' },
      { name: 'user.avatar_url', type: 'string', desc: '演唱者头像地址' },
      { name: 'song.name', type: 'string', desc: '歌曲名' },
      { name: 'song.singer', type: 'string', desc: '原唱歌手' },
      { name: 'song.lyrics', type: 'string[]', desc: '歌词，已按句拆分' },
      { name: 'audio.url', type: 'string', desc: '音频直链（wav，带鉴权参数）' },
      { name: 'audio.duration', type: 'number', desc: '音频时长（毫秒）' },
      { name: 'audio.like_count', type: 'number', desc: '作品点赞数' },
      { name: 'audio.link', type: 'string', desc: '作品在线收听页' },
      { name: 'audio.publish', type: 'string', desc: '发布时间（Asia/Shanghai 格式化）' },
      { name: 'audio.publish_at', type: 'number', desc: '发布时间戳（毫秒）' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "user": {
      "nickname": "  Faa",
      "gender": "female",
      "avatar_url": "http://img-cdn.api.singduck.cn/user-img/ec7f20f8ee514172b54bfdbfc0649b45.jpg"
    },
    "song": {
      "name": "一格格",
      "singer": "卫兰",
      "lyrics": [
        "缠住吻住春风吹住我吗",
        "缠住吻住郁金香是你吗",
        "缠住吻住诗画歌颂爱吗"
      ]
    },
    "audio": {
      "url": "http://audio-cdn.api.singduck.cn/ugc/230319_1676502390_c65abde47a17.wav?auth_key=1796834946-0-0-d5b9a2bb59dce53b074c1c07d0571a7b",
      "duration": 30797,
      "like_count": 4962,
      "link": "https://m.singduck.cn/user-piece/cont_jov3lixipX1myTZJ8",
      "publish": "2023/03/19 13:36:47",
      "publish_at": 1679204207000
    }
  }
}`,
    notes: [
      '实时抓取 m.singduck.cn 页面内嵌的 __NEXT_DATA__，无缓存，每次随机返回一条作品',
      'encoding=audio 会 302 跳转到音频直链；链接带 auth_key 且有有效期，取到后应立即播放，不要长期保存',
      '音频与头像均为 http 直链，在 https 页面中播放可能受混合内容策略限制',
    ],
  },
  {
    id: 'kfc',
    method: 'GET',
    path: '/v2/kfc',
    summary: '随机返回一条「疯狂星期四」文案（v50 梗），用于群聊、朋友圈整活。',
    fields: [
      { name: 'index', type: 'number', desc: '文案在列表中的下标（从 0 开始）' },
      { name: 'kfc', type: 'string', desc: '文案正文，可能较长' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "index": 422,
    "kfc": "我家的后面有一个很大的园，相传叫作百草园。现在是早已并屋子一起卖给朱 文公的子孙了，连那最末次的相见也已经隔了七八年，其中似乎确凿只有一些野草 ；但那时却是我的乐园。\\n  不必说碧绿的菜畦，光滑的石井栏，高大的皂荚树，紫红的桑椹；也不必说鸣 蝉在树叶里长吟，肥胖的黄蜂伏在菜花上，轻捷的叫天子（云雀）忽然从草间直窜 向云霄里去了。单是周围的短短的泥墙根一带，就…"
  }
}`,
    notes: [
      '文案来源：GitHub 仓库 vikiboss/v50 的 static/v50.json，失败时回退 https://v50.deno.dev/list',
      '服务端进程内缓存 1 天，同一天内文案池不变',
      'encoding=markdown 会附上该文案在列表中的序号',
    ],
  },
  {
    id: 'duanzi',
    method: 'GET',
    path: '/v2/duanzi',
    summary: '随机或按序号返回一条中文搞笑段子，可直接用于聊天或内容填充。',
    params: [{ name: 'id', type: 'string', desc: '段子序号（数组下标，从 0 开始）；不传则随机，超出范围返回 404' }],
    fields: [
      { name: 'index', type: 'number', desc: '段子在语料中的下标（从 0 开始）' },
      { name: 'duanzi', type: 'string', desc: '段子正文' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "index": 84,
    "duanzi": "宁愿不说话看起来像个傻子，也不要，开口证明自己的确如此。"
  }
}`,
    notes: ['数据来源：内置语料 src/modules/duanzi/duanzi.json', '不传 id 时随机抽取；encoding=text 只返回段子正文'],
  },
  {
    id: 'hitokoto',
    method: 'GET',
    path: '/v2/hitokoto',
    summary: '随机或按序号返回一条「一言」句子，适合签名、卡片、每日一句等场景。',
    params: [{ name: 'id', type: 'string', desc: '句子序号（数组下标，从 0 开始）；不传则随机，超出范围返回 404' }],
    fields: [
      { name: 'index', type: 'number', desc: '句子在语料中的下标（从 0 开始）' },
      { name: 'hitokoto', type: 'string', desc: '句子正文' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "index": 2048,
    "hitokoto": "人必将诞生，终将死去。"
  }
}`,
    notes: [
      '数据来源：内置语料 src/modules/hitokoto/hitokoto.json',
      '不传 id 时随机抽取，每次请求结果可能不同；encoding=markdown 输出引用块样式',
    ],
  },
  {
    id: 'fabing',
    method: 'GET',
    path: '/v2/fabing',
    summary: '生成一条「发病文学」文案，并把文案里的称呼占位符替换成指定名字，用于玩梗互动。',
    params: [
      {
        name: 'name',
        type: 'string',
        default: '主人',
        desc: '替换文案中的称呼（模板里的 [name] 占位符），如「宝宝」「亲爱的」',
      },
      { name: 'id', type: 'string', desc: '文案序号（数组下标，从 0 开始）；不传则随机，超出范围返回 404' },
    ],
    fields: [
      { name: 'index', type: 'number', desc: '该文案在语料中的下标（从 0 开始）' },
      { name: 'saying', type: 'string', desc: '替换称呼后的完整文案' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "index": 58,
    "saying": "电梯遇到了主人，我按了八层，转眼看到他脸红了，然后他反手按了四层还傻笑，我看他八层四喜欢我☺️"
  }
}`,
    notes: [
      '文案模板内置 src/modules/fabing/fabing.json，正文中的 [name] 会被替换为 name 参数',
      'name 与 id 同时传入时，先按 id 取模板，再替换其中的称呼',
      'encoding=markdown 会在结尾标注献给的名字',
    ],
  },
  {
    id: 'moyu',
    method: 'GET',
    path: '/v2/moyu',
    summary: '摸鱼日历：返回指定日期的农历、节假日状态、周末与月底/年末倒计时、摸鱼进度和每日格言。',
    params: [{ name: 'date', type: 'string', default: '今天', desc: '日期，格式 YYYY-MM-DD；不传则取今天' }],
    fields: [
      { name: 'date.gregorian', type: 'string', desc: '公历日期（YYYY-MM-DD）' },
      { name: 'date.weekday', type: 'string', desc: '星期几（中文）' },
      { name: 'date.lunar.monthCN', type: 'string', desc: '农历月份（中文）' },
      { name: 'date.lunar.dayCN', type: 'string', desc: '农历日期（中文）' },
      { name: 'date.lunar.zodiac', type: 'string', desc: '生肖' },
      { name: 'today.isWeekend', type: 'boolean', desc: '是否周末' },
      { name: 'today.isHoliday', type: 'boolean', desc: '是否法定节假日' },
      { name: 'today.isWorkday', type: 'boolean', desc: '是否工作日（含调休判断）' },
      { name: 'today.holidayName', type: 'string | null', desc: '节假日名称，非节假日为 null' },
      { name: 'today.solarTerm', type: 'string | null', desc: '当日节气，无则为 null' },
      { name: 'countdown.toWeekEnd', type: 'number', desc: '距离周六还有几天' },
      { name: 'countdown.toYearEnd', type: 'number', desc: '距离年底还有几天' },
      { name: 'progress.year.percentage', type: 'number', desc: '本年已过进度百分比' },
      { name: 'nextHoliday', type: 'object | null', desc: '下一个法定假期（name / date / until / duration）' },
      { name: 'moyuQuote', type: 'string', desc: '按日期固定的摸鱼格言' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "date": {
      "gregorian": "2026-12-07",
      "weekday": "星期一",
      "dayOfWeek": 1,
      "lunar": {
        "year": 2026,
        "month": 10,
        "day": 29,
        "yearCN": "二零二六",
        "monthCN": "十月",
        "dayCN": "廿九",
        "isLeapMonth": false,
        "yearGanZhi": "丙午",
        "monthGanZhi": "己亥",
        "dayGanZhi": "乙卯",
        "zodiac": "马"
      }
    },
    "today": {
      "isWeekend": false,
      "isHoliday": false,
      "isWorkday": true,
      "holidayName": null,
      "solarTerm": "大雪",
      "lunarFestivals": []
    },
    "progress": {
      "week": {
        "passed": 1,
        "total": 7,
        "remaining": 6,
        "percentage": 14
      },
      "month": {
        "passed": 7,
        "total": 31,
        "remaining": 24,
        "percentage": 23
      },
      "year": {
        "passed": 341,
        "total": 365,
        "remaining": 24,
        "percentage": 93
      }
    },
    "currentHoliday": null,
    "nextHoliday": null,
    "nextWeekend": {
      "date": "2026-12-12",
      "weekday": "星期六",
      "daysUntil": 5
    },
    "countdown": {
      "toWeekEnd": 5,
      "toFriday": 4,
      "toMonthEnd": 24,
      "toYearEnd": 24
    },
    "moyuQuote": "认真工作只会让你的老板买上更好的车，而摸鱼会让你的心情更加愉悦。"
  }
}`,
    notes: [
      '节假日与农历数据来自 chinese-days（含调休安排），按日期缓存，同一天结果稳定',
      'nextHoliday 只向前查找非周末的法定假期（最多 365 天），currentHoliday 与 nextHoliday 均可能为 null',
      '摸鱼格言按日期固定；传入未来日期可查看那一天的摸鱼状态',
    ],
  },
]
