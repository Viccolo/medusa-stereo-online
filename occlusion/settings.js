// 遮蔽と影のメデューサの設定 (2026-12-16)。事前登録 https://osf.io/zjvfh
const SETTINGS = {
  // DataPipe の実験 ID (先生が作成，Psych-DS のメタデータを有効にした)。URL に ?pipe=off を付けると送らずに手元に CSV を保存する
  datapipe_id: 'I2dK7gwXrxjP',
  completion_code: '225917',
  ethics_no: '2024-012',
  minutes: 10,
  stim_dir: 'stim/',
  women: ['W1', 'W2', 'W3', 'W4'],
  men: ['M1', 'M2', 'M3', 'M4'],
  n_couples: 4,                       // カップル1組から 役2 × 条件3 = 6試行，計24試行
  conds: ['near', 'far', 'ctrl'],     // near：写真が帯の手前，far：帯が写真の手前，ctrl：帯なし
  check_pair: ['W1', 'M1'],           // 奥行きの確認に使う組 (L1，L2)。L1 は左
  dim: { key: 'experience', name: '経験性', def: '人物が空腹，恐怖，痛み，楽しみ，怒り，欲求，性格，意識，誇り，恥ずかしさ，喜びなどを感じる能力です。', check: ['人間', '猫', '蜘蛛'] },
};
