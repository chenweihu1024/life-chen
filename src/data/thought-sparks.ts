export type ThoughtSpark = {
  zh: string;
  en: string;
  body?: string;
  items?: string[];
};

export const thoughtSparks: ThoughtSpark[] = [
  {
    zh: "AI时代的浪潮下，如何成为弄潮儿？",
    en: "In the tide of the AI age, how does one ride the wave?",
  },
  {
    zh: "AI 时代浪潮下的独立游戏",
    en: "Indie games in the tide of the AI age",
    body: "独立游戏不单单不会被 AI 消灭，更可能被逐渐拆成几类更轻、更快、更个人的形态，如雨后春笋般透出新时代AI的气息，像是一个个「小作者 + 强工具」的短内容实验室，而不单单是所谓更廉价的 3A。",
  },
  {
    zh: "百模大战",
    en: "The war of a hundred models",
    body: '不单单是"谁家参数更大"的战争，更是同一条能力曲线上的产能和渠道战争。先是百花齐放，最终还是几家收口，其他的中段模型逐渐被同质化，泯然众人。',
  },
  {
    zh: "AI时代下的程序员",
    en: "Programmers in the AI age",
    body: '从 "写代码的人" 到 “带模型干活的工程师”，这场所谓的"大逃杀"本身筛选的会是什么样的人?',
    items: [
      "能够定义问题本质，把模糊的需求定义转为边界清晰的可约束条件？",
      "头脑里有庞大的项目落地实战经验，执行力max ?",
      "懂业务、懂边界、懂架构，能够推进核心专项和落地，把想法安稳落在产品结果中？",
      "保持了项目上的理性思维 却又不失 天马行空的想象力和冒险思维，能够借助AI快速试错和落地？",
      "ToDo....",
    ],
  },
];
