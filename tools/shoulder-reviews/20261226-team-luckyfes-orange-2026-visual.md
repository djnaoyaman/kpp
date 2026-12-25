# LuckyFes 橙 V6 独立actual visual PASS
renderer exact `0dcb2997fe60a05fddc8cae6c48b5df1e5d985cdbfd79466d51ffd7b9fa2378c`、HTML SHA `f0d1a7f3a0d9d39c59734a98d0f6bca11164664688064edc2ce9fc4a88c7e866`。

V4は帽＋リボンsolo下端不足と橙袖上端の矩形パッチで保留。V6のPC/SP実WebGLを再取得し、0/32/90/180/270の5方向各全体・soloを全件実見。正面/背面左右袖の濃橙矩形消失、白胸・エプロン花刺繍/ベルト・橙段裾、髪・帽、靴が全方向で明瞭なパッチなし。帽single＋両リボンは画角内に収まり、V4切れ解消。肩腕/手首の接続、足首・靴の見た目に破綻なし。PC/SP初期フレーミングと復帰に差なし。

- `visual/v6-whole-pc.jpg`, `v6-solo-pc.jpg`, `v6-whole-sp.jpg`, `v6-solo-sp.jpg`, `v6-front-detail.jpg`, `v6-hd-32-90-180.jpg`。
- 1440×900 cold #kx-ex-3d 27.3s, room top15.7, canvas全部表示、必須4資材200、errors0/overflow0。実描画2523 calls。
- 390×900 cold #kx-ex-3d 38.5s, room top16.0, canvas全部表示、必須4資材200、errors0/overflow0、actual6126 draw calls。実touch47°→0、帽off/on、solo5方向→0、4focus→全身、肩+8/reset全6値0→panel閉：すべて復帰0ハッシュ完全同一。各全体/solo5角度hash異なる、0復帰完全一致。
- 実PNG保存：1600×1600 RGBAプレビュー/Blob/実ダウンロード同一バイト1,876,234、署名正常、背景デコ画像1024×ロード、保存PNG目視良好 (`visual/v6-export-preview.png`、原物 `actual-mobile-download.png`)。
- `visual/browser-fast.log`と`verify.py`に全機能証拠。候補は凍結、本番への書込みはrootのみ。
- 実測PC操作97.7s、SP重い着脱/solo復帰35.6s、肩+8 42.2s、reset 23.3s、PNG30.3s。SwiftShader CPU実処理と重複drawが主要ボトルネック。次ハーネスは角度32の重複input+changeを最終changeへ統合、角度別を即時ファイル＋NDJSON保存、別着同browser順次。実機能/画像品質を削らない。

AI multi-angle rotation and connection reviewer
luckyfes-orange-2026 0dcb2997fe60a05fddc8cae6c48b5df1e5d985cdbfd79466d51ffd7b9fa2378c PASS
