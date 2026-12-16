// 影のメデューサの設定 (2026-12-16)。事前登録 https://osf.io/shqc7
const SETTINGS = {
  // DataPipe の実験 ID (先生が作成，Psych-DS なし)。URL に ?pipe=off を付けると送らずに手元に CSV を保存する
  datapipe_id: 'UMrVS15gGpFx',
  completion_code: '955176',
  ethics_no: '2024-012',
  minutes: 10,
  stim_dir: 'stim/',
  women: ['W1', 'W2', 'W3', 'W4'],
  men: ['M1', 'M2', 'M3', 'M4'],
  n_couples: 4,                       // カップル1組から 役2 × 条件3 = 6試行，計24試行
  conds: ['ctrl', 'L1f', 'L2f'],      // ctrl：影なし，L1f：L1 だけが壁に影，L2f：L2 の人物だけが写真の背景に影
  check_pair: ['W1', 'M1'],           // 奥行きの確認に使う組 (L1，L2)。L1 は左
  // 以前の調査 (遮蔽と影のメデューサ) の題名。同意画面に参加できない旨を出す。Yahoo の回答不可リストでも除く
  previous_title: '【約10分・PC限定】人物の画像を評価する調査 [OSM-1]',
  dim: { key: 'experience', name: '経験性', def: '人物が空腹，恐怖，痛み，楽しみ，怒り，欲求，性格，意識，誇り，恥ずかしさ，喜びなどを感じる能力です。', check: ['人間', '猫', '蜘蛛'] },
};
