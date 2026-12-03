# LINE管理者通知 v039（サーバーのみ）
Vault: edel_line_access_token / edel_line_user_id。秘密の値はGitHub・SQL本文・ブラウザ・応答に出さない。HTTP拡張で固定LINE URLに送信、pg_netキューを使わない。専用非公開schema（APIに公開しない）、既存審査処理やRLSは変更しない。DB接続は信頼できる管理者のみ。
AをSQL Editorで実行、LINE API ACCEPTED 200 と端末受信を確認してからBを実行。Aは試験を1件だけ登録する。Bは5分毎に確認、新規をまとめ、次回の実行で送信（最大約10分、サービス稼働時）。既に審査済みになった項目は初回送信前に除外。既存の未処理も初回通知対象。個人情報、画像、投稿者名は送らない。
写真はstorage.objectsにファイルがあるpending、猛者はsubmitted_atあり、プロフィールはpending+updated_at単位、通報は未解決。送信済みキーを保存し再通知しない。LINE retry keyを永続化し、最大3回・20時間内、API 409は受理済み扱い。その他4xxまたは再試行上限で停止、管理者確認。毎月180件はこの仕組みの推定上限（試験含む。他のLINE配信は含めない）。月跨ぎの未確定再送を停止。LINE側の無料枠・受信通知設定は別。
状態確認: sql/line-notifications-v039-status.sql。停止: select cron.unschedule('edel-line-review-v039');。失敗時は状態・HTTPコードで調査、安易に新規キーを発行しない。試験および実DB構文・権限・通信はユーザー環境で未検証。Supabase無料プロジェクトの停止・障害中は動かない。
