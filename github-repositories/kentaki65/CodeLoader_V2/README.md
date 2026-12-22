# CodeLoader_V2

---

## 概要
CodeLoaderV2 は、ゲーム内のブロックに保存されたコードを自動でロード・実行し、ホットリロードに対応したコード管理ツールです。  
複数のコールバックを安全に管理し、権限付きコマンドでコードのロードやアンロードも可能です。

## 連絡先 / サポート
- 質問・相談がある場合は Discord で連絡してください： **Discord:** `initial_ki`
---

## 主な特徴

- コードブロックの自動読み込み（AutoLoad）
- ホットリロード対応（HotReload）
- F8を押しても本体コードが露出する心配なし
- 文字数制限の16000文字以上を記述可能
- イベントコールバック管理
  - `tick`
  - `onPlayerJoin`
  - `onPlayerClick` など...
- コード依存関係の管理
- プレイヤー権限による安全なロード/アンロード
- デバッグログの出力切替（通常ログとDEBUGログ）

---

## 設定

コード冒頭の設定セクションで変更可能です。

```js
const allowedDbIds = ["5hfyzhrl29vwqhxyvaahe"]; // 権限を持つプレイヤーDBID
const DisplayLog = true;       // 通常ログ表示
const DisplayDEBUGLog = false; // デバッグログ表示
const SaveDestination = [0,0,0]; // コードブロックの座標
const WorldCallbacks = [
  "tick",
  "onPlayerJoin",
  "onPlayerClick"
];
```
## saveCodeMetadata の使い方

`saveCodeMetadata(position, metadata)` を使うことで、コードブロックの情報を保存・自動ロード設定できます。また使用しないと自動ロードされ無いことに注意してください。

```js
saveCodeMetadata(thisPos, {
  codeName: "test",   // コード名
  codeType: "auto",   // "auto" ならサーバー起動後に自動ロードされる
  creator: "kentaki", // 作者名
  dependsOn: []       // 依存コード名の配列（必要なら指定）
});
```

* `position` … コードブロックの座標 `[x, y, z]`
* `metadata` … コードの情報（名前、タイプ、作者、依存関係など）
* `codeType: "auto"` にすると、tick 60回後に自動でロードされます

---

## 使い方

1. `allowedDbIds` を設定し、権限を持つプレイヤーを登録
2. コードをブロックに保存（`saveCodeMetadata`を忘れずに！）
3. サーバー起動後、60 tick で自動ロード（または`/load <codeName>`で手動ロード）

---

## プレイヤーコマンド例

* `/load <codeName>` … 指定コードのロード・リロード
* `/unload <codeName>` … 指定コードのアンロード
* `/reloadauto` … 全自動ロード対象を再読み込み

---

## 例: `Hello World`を表示させる

- コードローダーを導入した状態でコードブロックに下のコードを貼り付けてください。
```js
onPlayerClick = (playerId) => {
  api.log("hello world!!");
};

saveCodeMetadata(thisPos,{
  codeName: "test",     // コード名
  codeType: "auto",     // autoなら自動でロード
  creator: "kentaki",   // 作者名
});
```

> ⚠️ 注意
>
> * 変数 `WorldCallbacks` に `onPlayerClick` を追加する必要があります
> * コードを保存するブロック座標は `thisPos` のように正しく指定してください

---
