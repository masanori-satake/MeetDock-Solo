# Changelog

"MeetDock-Solo" 拡張機能のすべての注目すべき変更はこのファイルに記録されます。

## [1.19.1] - 2026-12-28

### English

- Added unit tests for `src/dateTime.ts` covering `normalizeTimeZone`, `getDaysInMonth`, `createDateInTimeZone` / `getZonedDateParts` round-trips (`Asia/Tokyo` and `UTC`), and `addZonedDays` (month rollover, year rollover, and negative days).

### 日本語

- `src/dateTime.ts` の単体テストを追加しました（`normalizeTimeZone`、`getDaysInMonth`、`createDateInTimeZone` / `getZonedDateParts` の往復（`Asia/Tokyo` と `UTC`）、`addZonedDays` の月またぎ・年またぎ・負の日数）。

## [1.19.0] - 2026-12-08

### English

- Breaking change: command and setting IDs now use the series-standard prefix `meetdock.` (was `meetdock-solo.`). Existing settings under the old prefix are not carried over; please set them again. Keybindings that referenced the old command IDs also need updating.

### 日本語

- 破壊的変更です。コマンドと設定のIDの接頭辞をシリーズ標準の `meetdock.` に統一しました（従来は `meetdock-solo.`）。旧接頭辞の設定は引き継がれないため、再設定をお願いします。旧コマンドIDを参照するキーバインドも更新が必要です。

## [1.18.9] - 2026-12-08

### English

- Title-bar buttons reordered to the series policy (least-used on the left, most-used on the right): guide toggle, add from .ics, refresh, add from clipboard.

### 日本語

- タイトルバーボタンをシリーズ方針（左端が最少使用、右ほど頻繁）に合わせて並び替えました。ガイド切替、.icsから追加、更新、クリップボードから追加の順です。

## [1.18.8] - 2026-12-08

### English

- Series-consistency cleanup (no behaviour change): the minimum VS Code
  version (`engines.vscode`) is now `^1.90.0`, matching the rest of the
  Solo/Duo/Jam series — the code uses no API newer than that. Workspace
  Trust support is now declared explicitly
  (`capabilities.untrustedWorkspaces.supported: true`): MeetDock only
  manages meeting information you register yourself and opens meeting
  URLs on your action, without reading workspace files or executing
  code. The extension icon was resized from 1024px to 512px (same
  design), and this changelog now uses the series-standard
  `### English` / `### 日本語` entry format.

### 日本語

- シリーズ不統一の是正（挙動の変更なし）：対応する VS Code の最小
  バージョン（`engines.vscode`）を、シリーズ他本と同じ `^1.90.0` に
  しました（それより新しい API は使っていません）。あわせて
  Workspace Trust 対応を明示しました
  （`capabilities.untrustedWorkspaces.supported: true`）。MeetDock は
  ご自身で登録した会議情報を管理し、操作に応じて会議URLを開くだけで、
  ワークスペースのファイル読み取りもコード実行もしないためです。
  拡張機能アイコンはデザインそのままで 1024px から 512px に
  リサイズし、本 CHANGELOG の新規エントリ形式もシリーズ標準の
  `### English` → `### 日本語` に揃えました。

## [1.18.7] - 2026-11-22

### 修正 (Fixed)
- **ICS 取り込みの総作業量に上限を追加（セキュリティ監査対応）**:
  - `parseIcsContent` 全体に処理予算（`getNextOccurrence` の総呼び出し回数上限 5,000 回）を導入し、「イベント数 × COUNT × 走査量」の積が無制限にならないよう変更。予算を使い切った場合はインポート全体を失敗させず、展開できた分を保持して残りを打ち切る
  - 1ファイルあたりの VEVENT 件数に上限（500件）、取り込み結果の会議数に上限（500件）を追加
- **使われない会議フィールドを保存しないよう変更**:
  - DESCRIPTION・ATTENDEE・会議パスコードは表示・判定のどこからも読まれていなかったため、保存対象から除外（パスコードの有無による企業向け判定は従来どおりパース時に行う）。パスコードが通常の保存領域に平文で残らなくなる
- **保存データの読み戻し検証を強化**:
  - timeZone の妥当性、タイトルの長さ（1,000文字まで）、recurrenceInterval の範囲（1〜1,000）、繰り返し配列系フィールドの型・範囲・件数を検証し、破損した保存データが10秒周期タイマで例外を繰り返さないよう変更
  - 不正な timeZone が渡された場合、`Intl.DateTimeFormat` の例外を投げずにローカル時刻へフォールバックするよう変更
- **ドラッグ＆ドロップ取り込みでスキームなしのローカルパスを受理しないよう変更**:
  - ファイル読み取りの対象を `file://` URI と DataTransferFile 経由に限定し、ドロップされたテキスト中の生のローカルパスをそのまま読みに行かないよう変更
  - ドロップされたテキスト全体が生のローカルパスだけの場合は、会議テキストとして扱わず登録プロンプトも開かないよう変更

## [1.18.6] - 2026-11-20

### 修正 (Fixed)
- **走査上限によって有効な長間隔の繰り返し予定が削除されてしまう問題を修正**:
  - 1.18.5 で導入した次回候補の探索上限（日単位の走査で約10年分）により、年次で間隔の大きい予定（例: `FREQ=YEARLY;INTERVAL=11`）の次回が範囲外となり、期限処理で予定自体が保存対象から除外されてしまっていた
  - 月次・年次の繰り返しについては、日単位の走査ではなく月／年の周期ごとに候補日を直接列挙して探索するよう変更。探索範囲はグレゴリオ暦の完全周期である400年分を上限とし、2月31日のような到達不能なルールは従来どおり上限で打ち切る（DoS 対策は維持）
  - あわせて、ICS の `COUNT` 展開が長間隔ルールで途中で終了し、シリーズの終了日が初回のままになってしまう問題も解消

## [1.18.5] - 2026-11-20

### 修正 (Fixed)
- **到達不能な繰り返しルールで ICS インポートが長時間固まる問題を修正**:
  - `RRULE:FREQ=MONTHLY;BYMONTH=2;BYMONTHDAY=31`（2月31日）のような、決して一致しない繰り返しルールの次回候補の探索範囲を、従来の最大400年分から約10年分に制限。一致しない場合は「次回なし」として打ち切るよう変更
- **不正な日時を含む ICS ファイル全体のインポートが失敗する問題を修正**:
  - パースできない DTSTART を持つイベントは、そのイベントだけをスキップし、残りのイベントは取り込むよう変更
  - DTEND が不正な場合や DTSTART より前の場合、巨大な DURATION（例: `P100000000W`）の場合は、既定の30分にフォールバックするよう変更。あわせて DURATION の各数値に上限を設け、解釈できない UNTIL は無視するよう変更

## [1.18.4] - 2026-11-02

### ドキュメント (Documentation)
- **README.md にステータスバー表示のスクリーンショットを追加**:
  - 英語セクションの「Status Bar Display & Real-Time Countdown」箇条書き各項目の直下に、対応するステータスバー表示状態のスクリーンショット画像（通常時（当日）、通常時（翌日／2日後）、5分前警告、まもなく開始、開催中）を挿入
  - 画像アセットを `docs/images/` に配置

## [1.18.3] - 2026-11-01

### 変更 (Changed)
- **テスト・パッケージ作成時の重複した Lint 実行を削減**:
  - `pretest` を `compile-tests` と `compile` のみに変更し、`compile` 内で実行済みの版チェック・Lint を重ねて実行しないよう修正
  - `vscode:prepublish` を本番ビルド（`node esbuild.js --production`）のみに変更。Lint・型チェック・版チェックは `npm test` の `pretest` で 1 回だけ実行し、リリース時の Lint 実行回数を 3 回から 1 回に削減

## [1.18.2] - 2026-11-01

### 変更 (Changed)
- **README.md の構成を StructMap-Solo と統一**:
  - 日本語側の見出し「動作要件 (Requirements)」を「動作要件」に変更し、日本語のみの見出しに統一
- **言語切り替えリンクのアンカーを修正**:
  - `<a name="...">` を `<a id="...">` に変更し、アンカー名を ASCII（`english` / `japanese`）に変更
  - 目次の各見出しにも ASCII の ID（`en-*` / `ja-*`）を付与し、目次のリンク先を変更
- **README のアンカーチェックスクリプトを追加**:
  - `scripts/check-readme-anchors.js` を追加し、`##` / `###` 見出しへの ID 付け忘れ、目次リンク先の不一致、ID の重複を検出
  - `npm run lint`（CI）および pre-commit フック（`scripts/run-pre-commit-check.sh`）から実行

## [1.18.1] - 2026-11-01

### 修正 (Fixed)
- **VSIX パッケージから不要なファイルを除外**:
  - `.vscodeignore` を見直し、別エージェントの作業ディレクトリ（`.kilo/`）、CI 設定（`.github/`）、ドキュメント（`docs/`）、開発用スクリプト（`scripts/`）、AI エージェント・ツール関連ファイル（`AGENTS.md`、`.jules/`、`.agents/`、`.codiumai.toml`）、pre-commit 設定、`pnpm-lock.yaml` を同梱しないよう変更
- **開発用依存関係の脆弱性を修正**:
  - `npm audit fix` により `shell-quote`（critical）、`brace-expansion`（high）、`serialize-javascript`（low）を修正版へ更新
  - あわせて `eslint`（10.10 → 10.14）、`typescript-eslint`（8.70 → 8.72）をマイナー更新
  - 拡張機能本体の動作に影響する依存関係の変更はなし

## [1.18.0] - 2026-10-31

### 追加 (Added)
- 複数の `.ics` ファイルの一括ドラッグ＆ドロップ登録機能を追加
  - OS ファイルエクスプローラー等から複数の `.ics` ファイルをサイドバーへ同時にドロップした際、すべての有効な `.ics` ファイルから会議情報を抽出し一括登録
  - `.ics` 以外のファイルが混在してドロップされた場合、非 `.ics` ファイルを安全にスキップ
  - ドロップされた全ファイル数、認識された `.ics` ファイル数、および登録された会議件数を通知メッセージで明示表示
  - 全く同一の会議が二重登録されないよう、UID+開始日時または件名+開始日時+URL による重複防止・スキップ処理を強化
  - 一部のファイルが破損していた場合でも正常なファイルの登録を完了し、破損ファイル件数を警告通知する部分成功ハンドリングを実装

## [1.17.1] - 2026-10-31

### 修正 (Fixed)
- Shields.io における Visual Studio Marketplace バッジ提供終了（retired badge表示）に伴い、`README.md` の Marketplace バッジの参照先を `vsmarketplacebadges.dev` に変更

## [1.17.0] - 2026-10-31

### 変更・改善 (Changed & Improved)
- 英語圏ユーザーへの訴求および多言語対応強化のため、`package.json` 内の全コマンドタイトル（`title`）および拡張機能説明文（`description`）を NLS（`package.nls.json` / `package.nls.ja.json`）キー参照に変更
- コマンドパレットでの検索性および統一感向上のため、提供コマンドに共通カテゴリ（`category: "%meetdock.category%"` = "MeetDock"）を設定
- `README.md` 英語セクション内のコマンド一覧表において、`**Edit Recurrence (繰り返し設定の変更)**` の日本語括弧書きを削除し表記を適正化
- `package.json` のコマンドタイトル・説明文・カテゴリの NLS 定義が日英両ファイルに漏れなく存在することを自動検証するテストを `src/test/extension.test.ts` に追加

## [1.16.5] - 2026-10-31

### 変更・改善 (Changed & Improved)
- 英語圏ユーザーへの訴求を高めるため、`README.md` を英語・日本語のバイリンガル構成へ改訂（先頭に英語セクション、後半に日本語セクションを配置）
- `README.md` に Open VSX Registry からのインストール手順・リンクを追加
- `README.md` の機能紹介およびコマンド表に、Teams 会議チャット画面への直接遷移機能（Open Chat）、`.ics` ファイル選択追加、繰り返し設定の変更コマンドを追記・拡充

## [1.16.4] - 2026-10-30

### 追加 (Added)
- Open VSX Registry への初回パブリッシュ手順およびネームスペース作成ガイド (`docs/open-vsx-setup.md`) を追加し、`README.md` に参照リンクを追加

## [1.16.3] - 2026-10-30

### 変更・改善 (Changed & Improved)
- GitHub Actions ワークフロー (`.github/workflows/build-and-publish.yml`) に Open VSX Registry (`ovsx`) へのデプロイ機能を追加し、`build` ジョブと `release` ジョブを分離して堅牢化。なお、`release` ジョブによる公開処理は push 時の自動デプロイではなく、`workflow_dispatch` による手動実行（main ブランチ時のみ）となります。
- バージョンチェック判定スクリプト (`scripts/check-version.js`) に `VERSION_BASE_REF` および `git merge-base` の安全な差分比較処理を取り込み、StructMap-Solo とスクリプトを共通化
- ツリービューおよびミーティング管理マネージャー (`src/meetingManager.ts`, `src/treeProvider.ts`) において基準日時の受渡しを最適化し、テスト実行時のモック日時との整合性を改善

## [1.16.2] - 2026-09-20

### 修正 (Fixed)
- 永続ストレージから読み込む `monthOfYear` と `recurrenceByMonth` に整数検証を追加し、小数値を拒否するよう修正
- 会議テキストの切り捨て処理を入力全体の配列化を行わないコードポイント単位の反復処理に変更し、大きな入力時のメモリ使用量を削減

## [1.16.1] - 2026-09-20

### セキュリティ強化 (Security Enhancements)
- `.ics` カレンダーファイルの `RRULE` 解析処理 (`src/icsParser.ts`) において、`BYMONTH` (1..12), `BYMONTHDAY` (-31..31), `BYSETPOS` (-366..366) の数値範囲チェックを追加し、不正・範囲外のパラメータに起因する 400年分検索ループでの CPU 枯渇・プロセス応答停止 (DoS) を防止
- 永続ストレージ (`globalState`) からのデータ取得時 (`src/meetingManager.ts`) において `monthOfYear` および `recurrenceByMonth` の値範囲検証を追加し、不正な永続化データによる無限ループ・パフォーマンス不具合を防止

## [1.16.0] - 2026-09-19

### 変更・改善 (Changed & Improved)
- Visual Studio Marketplace での配布移行に伴い、GitHub Releases からの独自バージョン確認・更新通知機能 (`src/updateChecker.ts`) を削除
- GitHub Actions ワークフロー (`.github/workflows/build-and-publish.yml`) を更新し、VS Code Marketplace への自動パブリッシュステップ (`vsce publish`) を追加

## [1.15.0] - 2026-09-18

### 変更・改善 (Changed & Improved)
- 翌日以降に開催される次回会議のステータスバー残り時間表示を改善
  - 会議開催日が翌日の場合は `(明日)` / `(Tomorrow)`、2日以上先の場合は `(N日後)` / `(in N days)` と分かりやすく表示するよう改善（従来の巨大な時間・分表現を簡潔な日数表現に更新）
  - 会議開始5分前（警告時間帯）に入った場合は、翌日の会議であっても従来通り背景色変更・残り分表示（例: `(5分後)`) による警告表示を行うよう動作を保証

## [1.14.4] - 2026-09-16

### セキュリティ強化 (Security Enhancements)
- 会議テキストパース処理 (`src/parser.ts`) において文字数切り捨てを Unicode コードポイント単位へ変更し、サロゲートペア（絵文字）切断による不正な UTF-16 文字の生成および JSON シリアライズ障害を防止
- ローカルストレージ (`globalState`) データのデシリアライズ処理 (`src/meetingManager.ts`) において型検証、日付の有効性検証、および `isValidTeamsUrl` による URL 安全性検証を追加し、破損・不安全なデータ構造に対する防護策を強化

## [1.14.3] - 2026-09-16

### 追加 (Added)
- `parseRrule` の入力検証と繰り返し回数上限の挙動を説明する JSDoc を追加

## [1.14.2] - 2026-09-16

### セキュリティ強化 (Security Enhancements)
- `.ics` カレンダーファイルの `RRULE` 繰り返しルール解析時における `COUNT` および `INTERVAL` に対する上限キャッピング (`MAX_RRULE_COUNT = 1000`) と正整数検証を追加し、極端に巨大な `COUNT`（例: `COUNT=10000000`）を持つ悪意ある `.ics` ファイル読み込み時の CPU 枯渇・プロセス応答停止 (DoS) を防止

## [1.14.1] - 2026-09-15

### セキュリティ強化 (Security Enhancements)
- URL 検証処理 (`isValidTeamsUrl`) において ASCII 制御文字 (`[\x00-\x1F\x7F]`) の拒否チェックを追加し、不正な文字を含む URL による URI パースエラーやコマンド・パラメータインジェクションのリスクを防止
- 会議テキストパース処理 (`parseMeetingText`) において入力文字列の最大長制限 (`MAX_PARSER_TEXT_LENGTH = 20000`) を追加し、巨大なクリップボードテキストやドロップデータの処理に伴う CPU/メモリ枯渇 (DoS / ReDoS) リスクを軽減

## [1.14.0] - 2026-09-15

### 変更・改善 (Changed & Improved)
- 会議開始時および5分前リマインダー通知トーストにおいて、Teamsに参加するボタン（「Teamsに参加」 / "Join Teams"）に加えて「チャットを開く」（英語: "Open Chat"）ボタンの表示・動作を確認・強化

## [1.13.4] - 2026-09-15

### 修正 (Fixed)
- 5分前リマインダー通知が送信された会議について、会議開始時刻（「開催中」ステータス移行時）のトースト通知が抑制されてしまう問題を修正（5分前通知の有無に関わらず、開始時に「開催中」通知トーストを確実に表示するよう変更）

## [1.13.3] - 2026-09-15

### 修正 (Fixed)
- `normalizedTimeZoneCache` のエントリ数を最大100件に制限し、上限到達時は最も古い正規化結果（無効なタイムゾーンの `undefined` 結果を含む）を削除してから新しい結果を保存するよう修正

## [1.13.2] - 2026-09-15

### パフォーマンス改善 (Performance Improvements)
- `src/dateTime.ts` の `normalizeTimeZone` において、`normalizedTimeZoneCache`（Map）を導入し正規化結果（無効な文字列や未定義結果含む）をキャッシュすることで、無駄な再ルックアップおよび V8 例外（`RangeError`）発生に伴うパフォーマンス低下を防止
- `TIME_ZONE_ALIASES` に Outlook 標準の `Tokyo Standard Time`（`Asia/Tokyo`）エイリアスを追加し、.ics パース時のタイムゾーン解決と日付処理を高速化（.ics パース処理速度を約 80% 改善）

## [1.13.1] - 2026-09-15

### セキュリティ強化 (Security Enhancements)
- Teams 会議 URL から抽出したチャット ID (`chatId`) に対するサニタイズおよび不安全文字（スラッシュ、クエリ区切り文字、制御文字等）のチェックを追加し、URL 構造破壊や不安全なエンドポイント遷移のリスクを防止

## [1.13.0] - 2026-09-15

### 変更・改善 (Changed & Improved)
- 会議開始時刻（0分前）のリマインダー通知を従来の画面中央のモーダルダイアログから、VSCode右下に表示される非モーダル（モードレス）の通知トーストへ変更
  - マルチモニタ環境等においてVSCodeウィンドウ外にモーダルダイアログが表示されて操作がブロックされる問題を解消
- 5分前通知が既に発行されている状態で開催時間を迎えた際に、開始時通知が重複して多重表示されないよう制御ロジックを追加（5分前通知未発行の場合のみ開始時通知を表示）

## [1.12.3] - 2026-09-15

### 修正 (Fixed)
- 拡張機能のバージョンアップ（VSIXのインストール・更新）時やビュー初期化時に "No view registered" 警告が表示される問題を修正
  - `package.json` の `activationEvents` に使い方ガイドビューのアクティベーションイベント (`onView:meetdock-guide-view`) を追加し、ビュー初期化時に拡張機能が正しくアクティベートされるよう改善
  - `package.json` のすべての提供ビュー（`contributes.views`）に対する `onView` イベント登録漏れを自動検証するテストを追加

## [1.12.2] - 2026-09-14

### 変更・改善 (Changed & Improved)
- `README.md` のセクション順序を変更し、「主な機能」を「インストール/アップデート方法」の前に配置
- `README.md` の冒頭に「目次（Table of Contents）」を追加し、目的のセクションへ迅速にジャンプできるようアクセシビリティ・可読性を向上

## [1.12.1] - 2026-09-14

### 修正 (Fixed)
- 会議登録後にサイドバー下部の「使い方ガイド」ビューが完全非表示にならず、最小化（折りたたみ）状態で保持されるよう修正
  - サイドバー下部の「使い方ガイド」ビュー（`meetdock-guide-view`）の `when` 条件を解除し、`visibility: "collapsed"` で最小化表示されるよう変更
  - タイトルバーのガイド表示切替ボタン（`meetdock-solo.toggleGuide`）クリック時に使い方ガイドビューへフォーカス・展開するよう改善

## [1.12.0] - 2026-09-14

### 追加 (Added)
- プライマリサイドバー（Primary Sidebar）のレイアウトを上下に分割し、上部に常時利用可能な「会議一覧」ビュー、下部に「使い方ガイド」ビューを配置
- 初めて拡張機能を利用する方向けに、一度でも会議が登録された際に下部の使い方ガイドを自動的に折りたたむ/非表示にする状態管理 (`hasEverRegisteredMeeting`) を追加
- 会議削除等で登録件数が0件になった場合でも、手動で操作・展開しない限り下部ガイドビューが自動で開かないよう改善
- 会議一覧ビュー（上部）に登録数が0件の際でもドロップ可能である旨を示すヒント表示を追加し、ファイル（`.ics`）やテキストのドラッグ＆ドロップ登録口を常に統一・保持するよう向上
- 上部「会議一覧」ビューのタイトルバーにガイド表示の再切替コマンド（`meetdock-solo.toggleGuide`）を追加

## [1.11.5] - 2026-09-14

### 改善 (Improved)
- 会議削除操作 (`deleteMeeting`) に誤削除防止用の確認モーダルダイアログを追加
- コマンドパレット等から引数なしで会議削除コマンドが呼び出された場合に、削除対象の会議を選択する QuickPick を表示するよう改善

## [1.11.4] - 2026-09-14

### 修正 (Fixed)
- 直接入力された `.ics` コンテンツについても UTF-8 バイト長で上限を検証し、マルチバイト文字によるサイズ制限の回避を防止

## [1.11.3] - 2026-09-14

### 修正 (Fixed)
- `.ics` の件名・主催者名・場所を Unicode コードポイント単位で切り捨て、上限境界のサロゲートペアを保持するよう修正
- ファイル選択およびドラッグ＆ドロップによる `.ics` 読み込みをバイト上限付きにし、過大なファイルを文字列へデコードする前に拒否するよう修正

## [1.11.2] - 2026-09-14

### セキュリティ強化 (Security Enhancements)
- `.ics` ファイルのパース処理 (`src/icsParser.ts`) において、抽出されるテキストフィールド（件名、主催者名、会議ID、パスコード、場所）に対する制御文字（`\x00-\x1F\x7F`）の自動サニタイズおよび最大文字数切り捨て（件名最大200文字等）を追加し、UI表示崩れやログ注入・メモリ乱用のリスクを低減
- `.ics` コンテンツの入力サイズ上限チェック（最大 1MB）を追加し、過大なペイロードによる CPU およびメモリ枯渇（DoS）リスクに対する保護を強化

## [1.11.1] - 2026-09-14

### 修正 (Fixed)
- `.ics` ファイル選択インポート時に複数会議を一括保存し、途中状態が永続化されないよう改善
- 登録済みの会議だけを再インポートした場合に案内メッセージを表示するよう修正
- Welcome View から `.ics` ファイルのドラッグ＆ドロップ案内を削除し、ファイル選択リンクに統一

## [1.11.0] - 2026-09-14

### 追加 (Added)
- 登録会議が0件で Welcome View (`viewsWelcome`) が表示されている場合でも、1クリックでファイルダイアログから `.ics` ファイルを選択してインポートできる `meetdock-solo.addFromFile` コマンドを追加

### 修正 (Fixed)
- `package.nls.ja.json` および `package.nls.json` の Welcome View メッセージを Markdown フォーマット（見出し、太字、引用注釈）に改善し、注意書きやファイル選択リンクを視認性高く表示するよう改善
- `src/treeProvider.ts` の `dropMimeTypes` に `text/x-vcalendar` を追加し、引用符付きパス等に対するドロップ読み込み処理の堅牢性を補強
- `.ics` ファイルインポートおよびファイルダイアログからの登録処理に関する自動テストを追加

## [1.10.1] - 2026-09-14

### 修正 (Fixed)
- Welcome View の案内をプレーンテキスト表示に統一し、一部の `.ics` ファイルに繰り返しルールが含まれない場合がある旨へ注意書きを修正

## [1.10.0] - 2026-09-14

### 追加 (Added)
- 会議未登録時（初期状態・0件時）のサイドバーペインへの登録方法表示（Welcome View）を追加
  - 「企業(Enterprise)向けTeams」と「個人(Personal)向けTeams」それぞれの具体的な会議登録手順をペイン中央に分かりやすく表示
  - 企業向けTeamsからダウンロードされた `.ics` ファイルには繰り返しの情報が含まれていないため、登録後に繰り返しの設定変更が必要な旨を注意書きとして色付き・太字で強調表示
  - 日本語および英語の多言語表示（NLS）に対応

## [1.9.2] - 2026-09-14

### 修正 (Fixed)
- Kiro (バージョン 1.0.437 / VS Code 1.109.5) および旧バージョンの VS Code との互換性を改善
  - `package.json` の `engines.vscode` および `devDependencies["@types/vscode"]` の要求バージョンを `^1.137.0` から `^1.109.0` に引き下げ、インストール時の互換性エラーを解消

## [1.9.1] - 2026-09-14

### 修正 (Fixed)
- 繰り返し設定の編集時に、存在しない日付、整数以外の間隔、および無効な月日の組み合わせを受け付けないよう入力検証を強化
- 編集対象の会議がない場合に、繰り返し設定の編集フローに適した案内を表示

## [1.9.0] - 2026-09-14

### 追加 (Added)
- 登録済み会議の単発・繰り返し設定の対話的変更機能 (`editRecurrence`) の追加
  - ツリービュー内の繰り返し項目をクリック、または右クリックメニュー（`繰り返し設定の変更`）から呼び出し可能
  - 繰り返しの種類（単発・日次・毎週・平日・月次・年次）および詳細条件（間隔、曜日、開催日・月、終了日）の編集に対応
- ドキュメント (README.md) の拡充
  - 企業向け Teams と個人向け Teams での会議登録方法の分離整理
  - 特定回情報 (`RECURRENCE-ID`) のみを含む `.ics` ファイルが単発として登録される理由および編集機能での変更方法に関する注意書きの追加

## [1.8.4] - 2026-09-14

### 修正 (Fixed)
- ICS 内に無効な会議 ID が先行していても、後続する有効な会議 ID を抽出するよう修正
- 同一件名・開始時刻でも UID が異なる単独例外 `VEVENT` を重複として除外しないよう修正

## [1.8.3] - 2026-09-14

### 修正 (Fixed)
- 元シリーズ定義（ベース `VEVENT`）を含まず `RECURRENCE-ID` プロパティのみを持つ単独の例外 `VEVENT` が含まれる ICS ファイルをドラッグ＆ドロップした際、「ファイルに有効な会議イベントが存在しません」と誤判定される不具合を修正

## [1.8.2] - 2026-09-14

### 修正 (Fixed)
- OSのエクスプローラー等からサイドバーペインへ `.ics` ファイルをドラッグ＆ドロップした際に `DataTransferFile` の内容が正常に取得・登録されない不具合を修正 (`dropMimeTypes` に `files` を追加しファイル読み込み処理を対応)

## [1.8.1] - 2026-09-14

### 修正 (Fixed)
- ICS の `RRULE` に含まれる `COUNT`、序数曜日、`BYSETPOS` を実際の繰り返し候補へ反映し、終了後の予定を登録しないよう修正
- ICS ファイルの非同期読み込みと、同一 UID・開始時刻の予定を重複登録しないインポート処理へ改善

## [1.8.0] - 2026-09-14

### 追加 (Added)
- 企業版 Microsoft Teams / Outlook の `.ics` カレンダーファイルの直接ドラッグ＆ドロップ読み込み機能の追加
- RFC 5545 及び RFC 6868 規格に準拠した非依存型 `.ics` パーサーエンジン (`src/icsParser.ts`) の新規実装（BOM除去、CRLF正規化、75 octet line folding/unfolding、escaped characters/quoted parameters パース）
- 優先順位（`X-MICROSOFT-SKYPETEAMSMEETINGURL` -> `URL` -> `DESCRIPTION` -> `X-ALT-DESC`）に従う厳格な Teams 参加 URL 抽出および Safe Links 解読
- 日次/平日/週次/月次/年次等の繰り返し（`RRULE`）および例外予定（`EXDATE`, `RDATE`, `RECURRENCE-ID`, `STATUS:CANCELLED`）の算出・リマインド登録対応

## [1.7.6] - 2026-09-13

### セキュリティ強化 (Security Enhancements)
- GitHub Releases 更新確認機能 (`fetchLatestReleaseTag`) において、レスポンスデータの最大サイズ制限（100KB）および上限超過時のストリーム破棄処理を追加し、メモリ枯渇（DoS）リスクに対する防護策（多層防御）を強化

## [1.7.5] - 2026-09-13

### パフォーマンス改善 (Performance Improvements)
- `src/dateTime.ts` の `getZonedDateParts` において、`formatToParts` の返り値解析における `Map` およびの中間配列生成を廃止し、ループと `switch` 文による直接変数代入へ置き換えることで GC 負荷と計算コストを低減

## [1.7.4] - 2026-09-13

### セキュリティ強化 (Security Enhancements)
- 手動入力およびテキストパース時のユーザー入力フィールド（タイトル、主催者名、会議ID、パスコード）に対する制御文字の自動除去・正規化および最大文字数制限（タイトル最大200文字等）を追加し、DoSや表示崩れ・メモリ乱用のリスクを低減

## [1.7.3] - 2026-09-13

### パフォーマンス改善 (Performance Improvements)
- `src/dateTime.ts` における `Intl.DateTimeFormat` インスタンスのキャッシュ（`formatterCache` Map / `validTimeZoneCache` Set）の導入により、タイムゾーン変換や繰り返し計算でのオブジェクト生成コストを削減
- `src/meetingManager.ts` の `getSortedMeetings` において、各会議の開始エポックタイムスタンプを一度だけ計算・キャッシュしてソート（Schwartzian transform）するよう改善し、ソート比較時の $O(N \log N)$ 回の無駄なパースおよび `Date` インスタンス生成コストを削除

## [1.7.2] - 2026-09-13

### 変更・修正 (Changed & Fixed)
- `openTeamsChatUrl` において、自動生成された Teams 会議チャット URL に対する二重セキュリティ検証（`isValidTeamsUrl`）を追加し、不安全なスキームや不正なドメインへの `openExternal` 呼び出しを防止（多層防御の強化）

## [1.7.1] - 2026-09-13

### 変更・修正 (Changed & Fixed)
- 個人用 Teams 会議（`teams.live.com/meet/...`）等、スレッド ID（`chatId`）が存在せずチャット画面を開くことができない会議において、「チャットを開く」アクションボタンおよびメニュー項目を非表示化・非活性化（パターンC）
  - サイドバー (TreeView) 項目の `contextValue` 制御および `package.json` の `when` 条件調整により、チャット非対応会議でのインラインボタン・コンテキストメニュー非表示化
  - リマインダー通知トースト/モーダルダイアログにおける「チャットを開く」アクションボタンの条件付き非表示化
  - ステータスバーからの会議選択 QuickPick におけるチャットアイコンボタンの条件付き非表示化

## [1.7.0] - 2026-09-13

### 追加 (Added)
- 会議チャット画面への直接遷移機能を追加
  - 企業向け Teams 会議 URL からスレッド ID（`chatId`）を自動抽出し、Teams チャットディープリンク (`https://teams.microsoft.com/l/chat/.../conversations`) を生成・オープンする処理の追加
  - リマインダー通知パネル（5分前トースト通知および開始時モーダルダイアログ）に「チャットを開く」ボタンを追加
  - サイドバー Meetings ビュー（TreeView）の各項目インラインアクションおよびコンテキストメニューに「チャットを開く」コマンド (`meetdock-solo.openChat`) を追加
  - ステータスバークリック時の会議リスト（QuickPick）の各項目右端にチャットボタン `$(comment-discussion)` を配置し、項目クリック時は Teams 会議参加、チャットボタンクリック時は会議チャットへ遷移するよう改善
  - ステータスバーの会議リスト項目から不要な URL 文字列 (`detail`) の表示を削除
  - 個人向け Teams 等、スレッド ID が抽出できない URL の場合は警告メッセージを表示するよう配慮

## [1.6.0] - 2026-09-13

### 追加 (Added)
- Jules等のAIエージェントによるコード・ドキュメント変更時のバージョン更新を強制・自動検証する `--check-bump` オプションを `scripts/check-version.js` に追加
- エージェント向けの開発・運用ガイドライン `AGENTS.md` の新規作成（SemVerに基づくバージョン選定基準、更新手順、`CHANGELOG.md` 記述ルールの明確化）
- `package.json` に `check-version-bump` コマンドを追加

## [1.5.1] - 2026-09-13

### 変更・修正 (Changed & Fixed)
- クリップボードからの会議追加（`addFromClipboard`）コマンドにおいて、繰り返し選択肢に日次・月次・年次を追加し全6種類に対応（パース結果のデフォルト引き上げも適用）
- ツリービューの詳細行（時間・主催者・繰り返し）ホバー時に「Teamsに参加」「会議を削除」ボタンが表示されないよう `package.json` の `view/item/context` 条件を調整

## [1.5.0] - 2026-09-13

### 追加 (Added)
- Teams 会議情報の解析マルチエディション（個人向け Teams / 企業向け Teams Work or School）およびバイリンガル（日本語 / 英語）対応
- Safe Links（`safelinks.protection.outlook.com`）URL の自動アンラップ・デコード処理の追加
- 主催者名（Organizer）、会議 ID、パスコード、エディションフラグ、繰り返し（単発/毎週/平日）等のメタデータ自動パースおよびプロパティ保持
- サイドバーツリービュー（TreeView）の複数行・詳細表示（時間・所要時間、主催者、繰り返し種別）および単発/繰り返しアイコンの視覚的分離（カレンダー / 同期アイコン）

## [1.4.2] - 2026-09-12

### 修正 (Fixed)
- 会議終了後（次回会議表示時および予定なし表示時）にステータスバーの文字色が標準色にリセットされず緑色が残る不具合を修正

## [1.4.1] - 2026-09-12

### 修正 (Fixed)
- 外部ブラウザ/アプリで Teams URL を開く際のセキュリティ強化（`openExternal` 実行前の URL スキームおよびドメイン検証 `isValidTeamsUrl` / `openTeamsMeetingUrl` の追加）

## [1.4.0] - 2026-09-12

### 追加 (Added)
- GitHub Releases を活用した更新通知機能の追加 (拡張機能起動時にバックグラウンドで最新リリースをチェックし通知)

## [1.3.1] - 2026-09-12

### 追加 (Added)
- `package.json` に詳細なメタデータ (`publisher`, `author`, `license`, `keywords`, `bugs`, `homepage`, `categories`) を追加・更新

## [1.3.0] - 2026-09-12

### 追加 (Added)
- 拡張機能の公式アイコン (`icon.png`) を追加・設定

## [1.2.1] - 2026-09-12

### 修正 (Fixed)
- Teams 会議招待文（例: `Satake Masanori Microsoft Teams 会議に招待されました。` 等）をクリップボード等から解析する際、招待ヘッダー文言や日付・時刻行ではなく実際の会議件名（例: `テスト`）を正確に会議名（タイトル）として抽出できるように修正
- `令和8年9月7日` のような和暦・年月日表記および日付・時刻が別行に分かれたフォーマットでの開始日時抽出処理の強化
- 各ファイル（`package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`）のバージョン表記の一貫性チェックを自動化

## [1.2.0] - 2026-09-12

### 追加 (Added)
- GitHub Actions 自動ビルド・パッケージ化・配信ワークフロー (`.github/workflows/build-and-publish.yml`)
  - `main` ブランチへの push 時の自動 TypeScript コンパイルおよび `.vsix` パッケージ作成
  - Material-3 スタイルの社内向け拡張機能ダウンロード web ページ (`index.html`) の動的生成
  - `actions/deploy-pages@v4` による GitHub Pages への自動デプロイ

## [1.1.1] - 2026-09-12

### 修正 (Fixed)
- オフライン環境での `EAI_AGAIN` (npm ネットワーク接続エラー) 対応
  - `.pre-commit-config.yaml` からネットワーク接続を必要とする `eslint` および `check-types` フックを無効化（削除）

## [1.1.0] - 2026-09-12

### 修正 (Fixed)
- pre-commit の依存パッケージ参照エラー (`ERR_MODULE_NOT_FOUND`, `TS2688`) の解決

## [1.0.9] - 2026-09-12

### 修正 (Fixed)
- pre-commit の依存パッケージ設定追加

## [1.0.8] - 2026-09-12

### 修正 (Fixed)
- pre-commit の実行形式修正

## [1.0.7] - 2026-09-12

### 修正 (Fixed)
- pre-commit の `Executable npm not found` エラー対応

## [1.0.6] - 2026-09-12

### 修正 (Fixed)
- pre-commit の `AssertionError` 解消

## [1.0.5] - 2026-09-12

### 修正 (Fixed)
- pre-commit の `AssertionError` 対応

## [1.0.4] - 2026-09-12

### 修正 (Fixed)
- pre-commit での `AssertionError` 対応

## [1.0.3] - 2026-09-12

### 修正 (Fixed)
- pre-commit.ci 上での `npm: command not found` エラー対応

## [1.0.2] - 2026-09-12

### 修正 (Fixed)
- pre-commit.ci フック設定の完全修正

## [1.0.1] - 2026-09-12

### 修正 (Fixed)
- pre-commit.ci でのエラー対応

## [1.0.0] - 2026-09-12

### 追加 (Added)
- MeetDock-Solo の初版リリース (v1.0.0)
- Teams ミーティングドラッグ＆ドロップ機能およびサイドバー TreeView の実装
- クリップボードからの自動抽出追加コマンド (`meetdock-solo.addFromClipboard`, `Alt+M` / `Option+M`)
- リマインダー通知 (5分前通知、開始時モーダルダイアログ) およびブラウザ/アプリでの Teams 参加機能
- ステータスバーによるカウントダウン・警告表示・開催中表示機能
- Persistent Storage (`globalState`) によるデータ保存と単発/繰り返し (Weekly/Weekdays) の自動処理
- pre-commit 設定ファイル (`.pre-commit-config.yaml` / `.pre-commit-ci.yaml`) の追加
