ゲームまとめサイト

構成
  index.html     ... 一覧ページ（最初に開かれるページ）
  midnight/      ... ミッドナイト・ベイライン
  garage/        ... 裏通りガレージ
  factory/       ... 残響工場
  img/           ... 一覧ページのサムネイル

公開のしかた（GitHub Pages の場合）
  1. GitHub でリポジトリを新規作成する（Public）
  2. このフォルダの中身をすべてアップロードする（index.html がリポジトリの一番上に来るように）
  3. Settings > Pages で、Branch を main / (root) にして Save
  4. 数分後に https://ユーザー名.github.io/リポジトリ名/ で開ける

公開のしかた（Cloudflare Pages の場合）
  1. Workers & Pages > Create > Pages > Upload assets
  2. プロジェクト名を決める（これが https://プロジェクト名.pages.dev になる）
  3. このフォルダの中身をアップロードして Deploy

index.html の直したいところ
  ・制作者名: 下の方の「制作: （ここに名前を入れてください）」
  ・サイト名: <title> と「GAME PORTFOLIO」
  ・ゲームを増やすとき: 新しいフォルダを作り、index.html の <article class="game"> を1つコピーして書き換える
