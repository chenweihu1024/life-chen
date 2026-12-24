export const sedimentRepo = "https://github.com/chenweihu1024/chen-ai-skill";

export type SedimentSkill = {
  slug: string;
  name: string;
  summary: string;
  detail: boolean;
};

export const sedimentSkills: SedimentSkill[] = [
  {
    slug: "keyboard-weather",
    name: "键盘天气",
    summary: "让你的记录告诉你：你的 workflow 下雨了吗？^ ^",
    detail: true,
  },
  {
    slug: "keep-real",
    name: "keep-real",
    summary: "客观批判，保持真实，杜绝造假。",
    detail: true,
  },
  {
    slug: "project-master",
    name: "项目大师",
    summary: "多方式 => 了解一个项目",
    detail: true,
  },
  {
    slug: "sharp-eye",
    name: "火眼金睛",
    summary: "快速看清技术脉络",
    detail: true,
  },
  {
    slug: "ai-war-correspondent",
    name: "AI战地记者",
    summary: "你的前线战报官",
    detail: true,
  },
  {
    slug: "ai-fullstack-interview",
    name: "全栈面试官",
    summary: "试试你能回答多少？",
    detail: true,
  },
  {
    slug: "java-acceptance",
    name: "java-acceptance",
    summary: "基于java的验收校验",
    detail: true,
  },
  {
    slug: "kotlin-acceptance",
    name: "kotlin-acceptance",
    summary: "基于kotlin的验收校验",
    detail: true,
  },
  {
    slug: "function-check",
    name: "function-check",
    summary: "方法原子维度check",
    detail: true,
  },
  {
    slug: "java-backend-interview",
    name: "java-backend-interview",
    summary: "你的 Java 后端面试官",
    detail: true,
  },
  {
    slug: "frontend-interview",
    name: "frontend-interview",
    summary: "你的前端开发工程师面试官",
    detail: true,
  },
  {
    slug: "android-interview",
    name: "android-interview",
    summary: "你的 Android 客户端面试官",
    detail: true,
  },
  {
    slug: "ai-agent-interview",
    name: "ai-agent-interview",
    summary: "你的 AI Agent 开发工程师面试官",
    detail: true,
  },
];

export const featuredSedimentSkills = sedimentSkills.slice(0, 6);
