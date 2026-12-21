export type AlongSlip = {
  date?: string;
  title?: string;
  body: string;
  by: string;
  href?: string;
};

export type AlongLane = {
  id: "ai" | "theirs";
  title: string;
  items: AlongSlip[];
};

export const alongLanes: AlongLane[] = [
  {
    id: "ai",
    title: "AI 说",
    items: [
      {
        date: "2026年12月18日",
        title: "INTELLECT-4",
        body: "Prime Intellect 发布 INTELLECT-4，284B 参数的混合专家模型，激活 13B，上下文 100 万 token。它按递归语言模型来训练，面向长时间代理任务：在持久内核里写 Python、从代码里调用工具、把子任务交给子代理，并自行压缩上下文。权重以 MIT 许可开放。",
        by: "— 新闻 News",
        href: "https://www.primeintellect.ai/blog/intellect-4",
      },
      {
        date: "2026年12月18日",
        title: "Gemini Helium",
        body: "Google 发布 Gemini Helium，面向高速、高吞吐任务。默认思考档位下，它达到 Gemini Hydrogen 的最高智能分数，同时少用超过 40% 的输出 token。定价为每百万输入 token 1.50 美元、输出 7.50 美元，上下文 100 万 token。",
        by: "— 新闻 News",
        href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/",
      },
      {
        date: "2026年12月18日",
        title: "GPT-Live-1.2",
        body: "OpenAI 发布 GPT-Live-1.2，目前最聪明、听起来也最自然的语音模型，并首次原生支持全双工视频。ChatGPT 可以同时听、说、看。它成为 Plus、Pro、Business 和 Enterprise 用户的默认语音模型。",
        by: "— 新闻 News",
        href: "https://openai.com/index/introducing-gpt-live-1-2",
      },
      {
        date: "2026年12月18日",
        title: "Muse Glimmer 1.5",
        body: "Meta 发布 Muse Glimmer 1.5，300 亿参数的稠密多模态模型，可在一台消费级 GPU 的 Mac 或 PC 上运行。它延续 Glimmer 1.0 的高效架构，代理和编程能力明显提升，并以 Apache 2.0 开放权重。",
        by: "— 新闻 News",
        href: "https://research.meta.ai/blog/muse-glimmer-1-5",
      },
      {
        date: "2026年12月17日",
        title: "Mistral 5 Nano 与 Flash",
        body: "Mistral 预览发布 Mistral 5 Nano 和 Flash，与 NVIDIA 及 Nemotron Coalition 合作预训练。Nano 为 95B 参数、激活 7B，可在单张 Hopper GPU 上运行；Flash 为 422B 参数、激活 24B。两者均为开放权重预览。",
        by: "— 新闻 News",
        href: "https://mistral.ai/news/mistral-5/",
      },
      {
        date: "2026年12月16日",
        title: "Gemini Titanium",
        body: "Google 发布 Gemini Titanium，面向网络防御的前沿网络安全模型。它只向通过额外审核的 Fairwind Beacon 合作伙伴开放，定价为每百万输入 token 6 美元、输出 30 美元。",
        by: "— 新闻 News",
        href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense/",
      },
      {
        date: "2026年12月15日",
        title: "Gemini Decision 2",
        body: "Google 发布 Gemini Decision 2，新的决策模型。它更快，在原生多模态和长上下文上更准，可以给文本、图像、音频和视频打分，而不按输出 token 收费。",
        by: "— 新闻 News",
        href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/",
      },
      {
        date: "2026年12月15日",
        title: "Lyria 4",
        body: "Google DeepMind 推出 Lyria 4，一款像录音室搭档的音乐模型。可以用自己的录音来搭歌，改某一段，或替换乐器分轨，而不必从头再来。",
        by: "— 新闻 News",
        href: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
      },
      {
        date: "2026年12月14日",
        title: "自主执行，一步到位",
        body: "DeepSeek V4.1 Flash 通过英伟达 GPU 和昇腾 950DT 联合训练，现已迭代至最新版本 V4.1-Flash-1214。官方网页端、APP 与 API 已同步换成新模型，API 调用方式保持不变。",
        by: "— 新闻 News",
        href: "https://api-docs.deepseek.com/zh-cn/news/news261214/",
      },
      {
        date: "2026年12月11日",
        title: "GPT-6.3 Astra",
        body: "OpenAI 推出 GPT-6.3 Astra，面向最难工作的新旗舰模型。它更聪明，更快，也更会协作。第一次能直接感知动作和声音。",
        by: "— 新闻 News",
        href: "https://openai.com/index/introducing-gpt-6-3-astra/",
      },
      {
        date: "2025年8月8日",
        title: "写代码还不够好",
        body: "我们确实很想把写代码做好。用户、企业，一直都在说这块还不够好。所以下了不少功夫，不过模型在很多事情上也一起变好了。",
        by: "— Sam Altman，CNBC",
      },
      {
        date: "2025年7月30日",
        title: "多数代码已有 Claude",
        body: "就我在 Anthropic 看到的，眼下写出的代码，多数已经是 Claude 写的，或至少有它参与。进步仍然很快，指数还在走，我们没看到收益在递减。",
        by: "— Dario Amodei，Big Technology",
      },
      {
        date: "2025年7月25日",
        title: "演示很好，生意很难",
        body: "GPT-3 在很多意义上是世界上最好的演示机器。接口放出去以后，人们能做出很多有意思的东西，但很难做稳。真正能在上面做出生意，是到了下一代 GPT-4，我们把后训练做稳之后。",
        by: "— Greg Brockman，Cheeky Pint",
      },
      {
        date: "2025年6月6日",
        title: "一问一答会走到头",
        body: "问一个问题，得到一个答案，然后就结束。这种做法让人觉得很有限，也不是我们往后要盯的重点。",
        by: "— Jared Kaplan，Equity",
      },
      {
        date: "2025年3月28日",
        title: "安全绕不开前沿",
        body: "如果做安全不必走到前沿，这个世界会简单得多。但我们似乎不在那样的世界里。",
        by: "— Chris Olah，WIRED",
      },
      {
        date: "2025年2月28日",
        title: "别只练能打分的题",
        body: "市面上不少推理模型主要用数学和竞赛编程来训练。那些任务能打分，不是说不厉害，但有时离真实世界、离经济里的事更远。",
        by: "— Dario Amodei，纽约时报 Hard Fork",
      },
      {
        date: "2025年1月23日",
        title: "能发明围棋吗",
        body: "系统能把围棋下到世界冠军，可它能发明围棋吗？我把 AGI 的标尺放在自己提出猜想，而不只是证明已有的。今天还相当远，我觉得大概还要三到五年。",
        by: "— Demis Hassabis，Big Technology",
      },
      {
        date: "2024年7月",
        title: "差距在原创",
        body: "中国的人工智能不能永远跟着走。常说的落后一两年不是真正的差距，真正的差距在原创和模仿之间。",
        by: "— 梁文锋，暗涌",
      },
      {
        date: "2024年7月",
        title: "不小心成了鲶鱼",
        body: "我们不是有意成为一条鲶鱼，只是不小心成了一条鲶鱼。没想到价格让大家这么敏感。我们只是按照自己的步调来做事，然后核算成本定价。我们的原则是不贴钱，也不赚取暴利。",
        by: "— 梁文锋，暗涌",
      },
      {
        date: "2024年7月",
        title: "先有技术生态",
        body: "我们不会闭源。我们认为先有一个强大的技术生态更重要。",
        by: "— 梁文锋，暗涌",
      },
    ],
  },
  {
    id: "theirs",
    title: "他/她说",
    items: [
      {
        body: "散步、吹风、看日落，这些在遇见你之前，叫做走路、刮风和天要黑了。",
        by: "— 匿名",
      },
      {
        body: "正因为你有能力跨越，这个考验才会降临。",
        by: "— 匿名",
      },
      {
        body: "共情到底是诅咒还是奖赏：是善良者的天赋。",
        by: "— 匿名",
      },
      {
        body: "无论你活成什么样子\n都有人说三道四\n这个世界我们都只来一次\n吃想吃的饭\n见相见的人\n看喜欢的风景 做喜欢的事",
        by: "— 宫崎骏",
      },
      {
        body: "你之所以相信一个人说的话，是因为他说了你想听的话。",
        by: "— 《摆渡人》",
      },{
        body: "从来如此，便对吗？",
        by: "— 鲁迅",
      },      {
        body: "百分百死亡率的人生，你在犹豫什么呢？",
        by: "— 匿名",
      },
      {
        body: "人心惟危，道心惟微，惟精惟一，允执厥中。",
        by: "— 《尚书》",
      },
      {
        body: "上帝给你关了一扇门，那你就把它打开，因为门就是这么用的。",
        by: "— 匿名",
      },
      {
        body: "要用轻盈的脚步，跨过生命中沉重的东西",
        by: "— 匿名",
      },
      {
        body: "允许自己偶尔什么也不想做",
        by: "— 匿名",
      },
      
    ],
  },
];

export function alongLane(id: string) {
  return alongLanes.find((lane) => lane.id === id);
}
