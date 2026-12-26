# 反复听 · The Art of Doing Science and Engineering

《做科学与工程的艺术》中英对照 36 章：神经语音朗读、逐词高亮跟随、点词查注释（音标/词性/中文）、中文译文对照、重复遍数可调。

**全部资源自托管**：页面、36 章整轨音频（`assets/ch/`）、7388 词神经发音切片（`assets/w/`）、图标与 manifest 都在本仓库，无外部 CDN 依赖。

## iPhone 免安装使用

1. Safari 打开 https://flashtony2005.github.io/Sciencebook/
2. 分享 → 「添加到主屏幕」，从图标进入即为独立 App
3. 顶部「⬇」→ 想听的章节点「缓存」，之后断网也能开页、能听、能看高亮、能点词
4. 「⬇」小按钮可把整章存成 m4a 到「文件」App

## 结构

- `index.html` — 单文件应用（文本 + 词典 + 词级时间轴内联）
- `sw.js` — Service Worker：外壳预缓存 + 音频缓存优先
- `manifest.webmanifest`、`icon-*.png` — 主屏图标与安装信息
- `assets/ch/ch01..ch30,fm01..fm06.m4a` — 36 章整轨音频（344 MB）
- `assets/w/w00..w13,n00..n10.m4a` — 单词发音切片（52 MB）

## 本地预览

```
python3 -m http.server 8765
```

Service Worker 需要 http/https 环境，`file://` 下不可用。

## 更新

改完 `git push`，GitHub Pages 自动重建；要强制老客户端更新缓存，把 `sw.js` 里 `recite-v3` 版本号加一。
