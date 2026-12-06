# 0.0.52 — 食事語彙拡張
- edel-food.js に食材・料理・飲料 249 系統、表記 450 種（正規化後）を定義。既存IDを維持。かな/カナ・全半角正規化、長い一致優先で麻婆豆腐/豆腐などを区別。同じ語の重複を除去。短い曖昧語に簡易境界判定。認識した既知料理名と分類別コメントで返答。豆腐の個別反応・調理法・味付け分岐追加。否定・希望・時制・一部の非食事文を先に判定。辞書ベースで文意理解は限定的、曖昧な語や混合文の誤判定は残る。
- 475 表記の完全一致試験、複合名・複数料理、豆腐3回答、否定/希望/時制/写真、個人入力非反復を検査。構文試験。実機未検証。追加SQLなし。

- Follow-up: additional ambiguity guards for そばにいる / いくらですか / パンダ / もちろん / 水曜日, third-party eating and photo/video references. Rechecked all 475 alias forms, tofu variants, existing beef/ramen branches, multiple meals, privacy and moderation. These are heuristic guards, not a comprehensive natural language parser.
