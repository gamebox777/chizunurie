# 本物の画面でストア用スクリーンショットを撮る

本番サイトを画面なしの Chrome で開き、iPhone 6.3 型（1206×2622）と iPad 13 型（2064×2752）の大きさで日英 5 枚ずつ撮る。

- 塗り・レベル・ランキングは `gen.cjs` と `shoot.cjs` の見本データ。ランキングの名前は架空。
- 書き込みの通信は手元で止めるので、本番のデータとランキングには何も残らない。
- 広告の通信も止める。

使い方（作業用フォルダーに 2 つのファイルを写さず、このフォルダーで実行してよい。`node_modules` などはコミットしない）：

    npm i --no-save --no-package-lock puppeteer-core
    node gen.cjs            # painted.json を作る
    node shoot.cjs          # out/ に全部。例: node shoot.cjs iphone-6.3/ja

提出したのは JPEG に直した `graphics/screenshots-real/`。
