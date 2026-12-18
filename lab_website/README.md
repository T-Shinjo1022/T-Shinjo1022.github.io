# 長研究室ホームページ — HOME (Three.js)

山口大学 長研究室のHOME試作です。HTML・CSS・JavaScriptを分離してあり、GitHub Pagesなどの静的ホスティングで公開できます。

## ファイル構成

```text
lab-website/
├── index.html                 # HOME（A）
├── lab.html                   # 研究室紹介（B）
├── members.html               # メンバー（E）
├── seminar.html               # ゼミ一覧（A）
├── events.html                # イベント（D）
├── join.html                  # 配属希望者向け（E）
├── access.html                # アクセス（C）
├── papers.html                # 論文・研究業績（E）
├── career.html                # 進路（C）
├── profile.html               # 教員個人紹介（A、独立ページ化は要確認）
│
├── seminar/
│   ├── vr.html                # VRゼミ（A）
│   ├── design.html            # デザインゼミ（C）
│   ├── motion.html            # モーションゼミ（D）
│   └── m-sharp.html           # モーションシャープニングゼミ（B）
│
├── css/
│   ├── common.css            # 全ページ共通（A）
│   ├── home.css              # HOME専用（A）
│   ├── lab.css               # 研究室紹介専用（B）
│   ├── members.css           # メンバー専用（E）
│   ├── events.css            # イベント専用（D）
│   ├── join.css              # 配属希望者向け専用（E）
│   ├── access.css            # アクセス専用（C）
│   ├── papers.css            # 論文・研究業績専用（E）
│   ├── career.css            # 進路専用（C）
│   ├── profile.css           # 教員個人紹介専用（A、要確認）
│   ├── seminar.css           # ゼミページ共通（A）
│   ├── vr.css                # VRゼミ専用（A）
│   ├── design.css            # デザインゼミ専用（C）
│   ├── motion.css            # モーションゼミ専用（D）
│   └── m-sharp.css           # モーションシャープニング専用（B）
│
├── js/
│   ├── common.js             # 共通ナビゲーション等（A）
│   └── home.js               # HOMEの錯視体験等（A）
│   # ページ専用JSが必要な場合のみ、ページ名.jsを追加
│
├── images/
│   ├── common/               # 共通ロゴなど（A）
│   ├── home/                 # HOME用（A）
│   ├── lab/                  # 研究室紹介用（B）
│   ├── members/              # メンバー用（E）
│   ├── events/               # イベント用（D）
│   ├── join/                 # 配属希望者向け用（E）
│   ├── access/               # アクセス用（C）
│   ├── papers/               # 論文・研究業績用（E）
│   ├── career/               # 進路用（C）
│   ├── professor/            # 教員個人紹介用（A、要確認）
│   └── seminar/
│       ├── vr/               # VRゼミ用（A）
│       ├── design/           # デザインゼミ用（C）
│       ├── motion/           # モーションゼミ用（D）
│       └── m-sharp/          # モーションシャープニング用（B）
│
├── docs/                     # 設計書・開発ルール（既存資料を維持）
│   ├── common/
│   │   ├── 共通開発ルール.md
│   │   ├── 役割分担と進行管理.md
│   │   ├── ファイル構成と命名規則.md   # この文書
│   │   └── AI依頼テンプレート.md
│   ├── pages/                # 各ページの設計書
│   └── design-guide.md       # 共通デザイン仕様（Aが管理）
└── README.md
```

## 動作確認

`index.html` をChrome/Edgeで開くか、より確実にはプロジェクト直下でローカルサーバーを起動してください。

```bash
python -m http.server 8000
```

その後 `http://localhost:8000/` を開きます。Three.js v0.180.0をCDNから取得するので、初回表示にはインターネット接続が必要です。

## GitHubに置く手順

1. GitHubの研究室用リポジトリのルートに、`index.html`、`css/`、`js/`、`README.md` をアップロードします。
2. GitHub Pages を使う場合は **Settings → Pages → Build and deployment → Deploy from a branch** を選び、ブランチ `main`、フォルダー `/(root)` を指定します。
3. 公開URLを開いてThree.jsとスマホ表示を確認します（Pagesの反映には時間がかかることがあります）。

## 共同開発時のルール

- `index.html` はA担当のHOMEです。各担当のHTMLは、ルート直下に配置する想定です。
- ナビゲーションのリンク先 `lab.html`、`members.html`、`seminar.html`、`events.html`、`access.html`、`students.html` は **未作成** です。各担当の完成後に配置します。
- 共通ヘッダー・フッターを全ページで統一する場合は、共通CSSを `css/common.css` に切り出すと管理しやすくなります。
- ゼミ別ページ、先生紹介、進路ページは担当間でパス名を決めてからナビゲーションを更新してください。
- 変更は担当ブランチで作業し、Pull Requestで確認してから `main` にマージする運用がおすすめです。

## 注意

- Three.jsの表示高さは、プログラム内部の1280×720の描画基準です。縮小表示された画面のCSSピクセルと必ずしも一致しません。
- 奥の直方体は同じ画面上の高さになるよう3D実寸を調整しています。大きさの恒常性の心理的効果を厳密に実証するものではありません。
- HTML/CSS/JSの静的検査を行っていますが、実ブラウザのGPUによる描画は環境により異なります。

## 今回の修正（明るい配色・正面CG）

- 元の白・青ベースのデザインと文言に戻しました。
- ロゴ・フッターの英語表記は `OSA LABORATORY` に統一しました。
- HOMEのCGカードと吹き出しの傾きを無くしました。
- Three.jsのキャンバスサイズを表示枠の実寸と同期し、正面から見た廊下のカメラを固定しました。
- HTMLだけでなく `css/` と `js/` を一緒にGitHubに配置してください。


## コードの書式・編集ルール

- HTML / CSS / JavaScript は **スペース4つ**でインデントを統一します（`.editorconfig` に設定済み）。
- CSS はセレクタの `{` を開いて、**プロパティごとに1行**で記述します。
- JavaScript は処理を1行に詰め込まず、**処理ブロック単位で改行**します。
- 共通の文字や配置は `css/style.css`、メニューや2D錯視は `js/main.js`、廊下CGは `js/illusion3d.js` を編集します。
- 表示内容の文言・リンクは `index.html` にあります。
- 既存の表示・動作は維持したまま書式を整えた版です。変更後はブラウザで動作を確認してください。
