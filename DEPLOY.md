# 部署與分享說明

## 分享網址(固定不變)

```
https://jipin701.github.io/material-management/
```

把這個網址傳給對方即可,對方不需要任何帳號就能瀏覽。

## 目前架構

| 項目 | 內容 |
|------|------|
| 託管 | GitHub Pages(repo:`Jipin701/material-management`,公開) |
| 自動部署 | GitHub Actions:`.github/workflows/deploy.yml` |
| 觸發方式 | 每次 push 到 `main` 分支,自動建置 + 部署(約 1~2 分鐘) |

## 之後如何更新(日常流程)

```bash
git add .
git commit -m "更新說明"
git push
```

推上 GitHub 後自動重新部署,完成後對方**重新整理頁面就是最新版**
(前端檔名帶 hash,不會有快取舊版問題)。

部署進度可在 GitHub repo 的 **Actions** 頁籤查看:
https://github.com/Jipin701/material-management/actions

## 部署設定細節(備查)

- Pages 啟用方式:Settings → Pages → Source = **GitHub Actions**
- 因專案網址是子路徑(`/material-management/`),workflow 建置時帶
  `npm run build -- --base=/material-management/`;本機開發(`npm run dev`)不受影響
- 手動重新部署:repo **Actions** 頁 → 「Deploy to GitHub Pages」→ **Run workflow**

## 注意事項

- 這個版本的資料是 **localStorage 模擬資料**,存在每個人自己的瀏覽器裡:
  對方開啟網址會看到與你相同的種子示範資料,適合 UI / 流程評審。
- 日後接上真實後端時,網址不變,只需抽換 `src/api/` 層。
- repo 目前是**公開**的:程式碼可被任何人檢視(內容為示範用 UI + 虛擬資料,無任何機密)。
- 若日後想改回私人 repo:GitHub Pages 免費版不支援私人 repo,
  需升級 GitHub Pro,或改用 Netlify / Vercel(免費且支援私人 repo)。
