import html from "@shikijs/langs/html-derivative";
import json from "@shikijs/langs/json";
import less from "@shikijs/langs/less";
import markdown from "@shikijs/langs/markdown";
import powershell from "@shikijs/langs/powershell";
import sass from "@shikijs/langs/sass";
import scss from "@shikijs/langs/scss";
import shell from "@shikijs/langs/shellscript";
import stylus from "@shikijs/langs/stylus";
import tsx from "@shikijs/langs/tsx";
import typescript from "@shikijs/langs/typescript";
import yaml from "@shikijs/langs/yaml";

// Shiki 首次加载外层语法时，嵌套围栏和部分嵌入语言只能引用已注册的规则。
// HTML 规则包含 JS 和 CSS，TSX 用于 MDX 的导入、组件标签和表达式。
export const codeGrammars = [
  ...html,
  ...json,
  ...less,
  ...powershell,
  ...sass,
  ...scss.filter((grammar) => grammar.name === "scss"),
  ...shell,
  ...stylus,
  ...tsx,
  ...typescript,
  ...yaml,
  ...markdown,
];
