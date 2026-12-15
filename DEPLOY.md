# 部署與分享說明

目標:把這個材料管理頁面放上網路,取得一個**固定網址**分享給其他人;之後只要 `git push`,約 1 分鐘後對方重新整理就能看到最新版。

## 已完成的準備

- ✅ `.gitignore`(排除 `node_modules/`、`dist/`,線上會自行打包)
- ✅ `netlify.toml`(Netlify 部署設定,匯入時自動套用,不用手動填)
- ✅ Git repo 已建立並推上 GitHub 私人倉庫

## 步驟一:建立 Netlify 帳號(約 1 分鐘)

1. 開啟 https://app.netlify.com/signup
2. 點 **「Sign up with GitHub」**,用你的 GitHub 帳號(Jipin701)授權登入
   (免費方案即可,私人 repo 也能部署)

## 步驟二:匯入 repo 並部署(約 2 分鐘)

1. 登入後點 **「Add new site」→「Import an existing project」**
2. 選 **「GitHub」**,授權 Netlify 存取(可只允許選定 repo)
3. 在清單中選擇這個 repo(名稱內含 material-management)
4. 部署設定**不用改**——`netlify.toml` 已自動帶入:
   - Build command:`npm run build`
   - Publish directory:`dist`
5. 點 **「Deploy」**,等約 1 分鐘即完成

## 步驟三:分享網址

部署完成後,Netlify 會給一個固定網址,例如:

```
https://隨機名稱.netlify.app
```

- 點 Site overview 的網址 → **Site settings → Site details → Change site name** 可改成好記的名字,例如 `material-mgmt-demo.netlify.app`
- 把這個網址直接傳給對方即可,對方不需要任何帳號就能瀏覽

## 之後如何更新(日常流程)

```bash
git add .
git commit -m "更新說明"
git push
```

推上 GitHub 後 Netlify 會**自動重新部署**,約 1 分鐘後對方重新整理頁面就是新版
(前端檔名帶 hash,不會有快取舊版問題)。

## 替代方案:Vercel / Cloudflare Pages

做法幾乎相同(都是「用 GitHub 登入 → 匯入 repo → 自動偵測 Vite → 部署」),擇一即可:

| 平台 | 匯入網址 | 備註 |
|------|---------|------|
| Vercel | https://vercel.com/new | 零設定,自動偵測 Vite |
| Cloudflare Pages | https://dash.cloudflare.com → Workers & Pages | Build command `npm run build`、輸出 `dist` |

若改用其他平台,`netlify.toml` 留著不影響(其他平台會忽略它)。

## 注意事項

- 這個版本的資料是 **localStorage 模擬資料**,存在每個人自己的瀏覽器裡:
  對方開啟網址會看到與你相同的種子示範資料,適合 UI / 流程評審。
- 日後接上真實後端時,網址不變,只需抽換 `src/api/` 層。
- Repo 目前是**私人倉庫**:程式碼不公開,但部署出來的網址是公開可瀏覽的
  (示範用沒問題;若日後需要登入控管,再加前端帳號或平台層的存取控制)。
