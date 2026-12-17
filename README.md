# 第七小组 · 倾角实验室

在人因工程课程实验中，20 名参与者使用笔记本自带键盘，在 0° 至 70° 的八个档位分别完成短时打字任务。网站根据使用目标提供试用档位、比较依据和智谱生成的试调建议。

[进入实验室](https://koiwang233.github.io/tilt-lab-seven/) · [直接获取推荐](https://koiwang233.github.io/tilt-lab-seven/recommend/) · [实验问答](https://koiwang233.github.io/tilt-lab-seven/ask/)

## 运行与发布

在项目根目录运行 `node build.mjs`。该命令生成 GitHub Pages 使用的 `docs/`，以及可单独部署的云端入口 `dist/worker.mjs`。使用 GitHub Pages 的 `main` 分支和 `/docs` 文件夹发布，更新源码后需重新构建并一起提交。

本版本基于 [第七小组 V2](https://github.com/AG000-star/tilt-lab-seven/tree/V2)。照片识别、角度推荐和常见问题均在浏览器本地运行。自由提问依赖原有云端接口的跨域授权。

片头沿用原项目授权的视觉与交互，来源见 [原片头项目](https://github.com/yannicksong0106/dsh-550c-boot)、[许可](LICENSE.txt)和[致谢](CREDITS.md)。
