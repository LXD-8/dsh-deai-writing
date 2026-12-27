# dsh-deai-writing

给 DeepSeek Harness（DSH）用的「去 AI 味」写作插件。它注册一个名为 `deai-writing` 的技能，告诉代理怎样删掉文字里的模板腔、空话、翻译腔和宣传腔，同时守住事实、数字、限定条件和技术术语。

仓库地址：<https://github.com/LXD-8/dsh-deai-writing>

规则参考了 [blader/humanizer](https://github.com/blader/humanizer)、[op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) 和 [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop)，并针对中文写作、界面文案和中英对照翻译做了整理。

## 怎么用

安装后，新建会话时技能列表里会出现 `deai-writing`；直接提要求即可触发，也可以点名技能：

> 用 `deai-writing` 技能把这段说明去一下 AI 味，数字和条件别改。
>
> 帮我把这份中文界面文案和英文原文对一遍，看看有没有漏译、错译、增译。

适合这些场景：

- 中文文章、评论、文档、提交说明和发布说明的润色
- 界面文案、报错提示和帮助文本的去模板化
- 中英对照的翻译审查：对照源语言检查漏译、错译、增译和翻译腔
- 英文 prose 的去套话改写

## 它做什么，不做什么

- **写作要求**：文案要简明扼要，同时做到准确、专业、简洁、自然；不漏关键信息，不改变原意，不凭空增补；术语一致，大小写、标点、空格统一；空间受限时适当缩短。
- **会做**：剪掉模板铺垫、客服腔、空泛拔高和假对比；把“进行＋动词”和层层“的”改成直接表达；检查翻译的准确性和术语一致性。
- **不会**：编造数据、例子或引文；改动代码、命令、路径、URL、占位符；为了“像人”强行加口语、段子或第一人称经历。
- **不加额外请求**：插件本身只注册一份技能说明，不调用模型、不联网、不读写用户数据。只有在会话里加载这个技能后，代理才会按它改写文字。
- **没有配置项**：装好即用；停用或卸载插件后技能随之移除。

## 安装

要求 DSH `^0.4.0-rc.1`。

在 DSH 的 **Plugins → Add plugin** 中填入 GitHub 仓库地址：

```text
https://github.com/LXD-8/dsh-deai-writing
```

也可以填入 `github:LXD-8/dsh-deai-writing`。插件管理器会把安装固定在某个提交上；仓库有新提交后，在 **Plugins** 页面更新这个插件，或者移除后重新添加仓库地址。

本机开发时，把仓库克隆到工作区的 `plugins/dsh-deai-writing`，再用插件管理添加这个本地目录。本地目录通过 `link:` 接入，修改文件后重新加载插件即可生效，无需先推送。

安装后的技能名是 `deai-writing`，插件名是 `去 AI 味写作` / `De-AI writing`。

## 本地检查

测试使用 Node.js 内置测试运行器，要求 Node.js 22 或更新版本，无需安装依赖：

```sh
npm test
```

推送和拉取请求都会在 GitHub Actions 中运行同一套测试。

## 文件结构

```text
dsh-deai-writing/
├── .github/workflows/ci.yml # GitHub Actions 测试
├── cordis.patch.yml         # 插入一个 Host 插件行
├── index.js                 # 把技能正文注册到 ctx.skills
├── skills/deai-writing.md   # 代理实际读取的写作规则
├── tests/plugin.test.mjs    # 清单、资源与注册生命周期的回归测试
├── locale/                  # 中英文标题与说明
├── icon.svg
├── README.md
└── LICENSE
```

改技能正文只需要编辑 `skills/deai-writing.md`，然后重新加载插件；插件卸载时会自动注销技能。

## 来源与许可

本项目和它所参考的三个项目都使用 MIT 许可。技能正文是新写的，示例为本项目自写，没有逐字复制上游文本。

- [blader/humanizer](https://github.com/blader/humanizer) — 按读者和文体判断、保留事实与限定、识别常见 AI 写作痕迹的基础框架。
- [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) — 中文表达检查项的来源，包括“进行＋动词”、层叠的“的”、被动句、四字词排比和客服腔。
- [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop) — 删填充语、优先主动句和具体动词的编辑原则。

本项目以 MIT 许可发布，见 [LICENSE](LICENSE)。
