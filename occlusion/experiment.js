// 遮蔽と影のメデューサ (2026-12-16)。メデューサ_表情/実験/experiment.js を元にした。事前登録 https://osf.io/zjvfh
// 24試行：女性4人と男性4人を並べ替えて4組 × 役2 × 条件3。各条件8試行のうち4試行ずつ L1 が左と右。1試行で左右の人物の経験性を評定する。
// 評定のあと，奥行きの確認 (3条件の画像を1枚ずつ，同じ組，L1 は左)：左右の人物がそれぞれ壁と比べてどこにいるか (-5〜+5) と，四角い部分が写真か窓か。
// ?pipe=off で送信せず手元に CSV を保存，?debug で画面の大きさの条件を外す，?id=... で Yahoo の ID を記録する。
const params = new URLSearchParams(location.search);
const pipeId = params.get('pipe') === 'off' ? '' : SETTINGS.datapipe_id;
const pid = Math.random().toString(36).slice(2, 12).replace(/[^a-z0-9]/g, '');
const filename = `${pid}.csv`;   // DataPipe の Psych-DS のメタデータが subject-<名前>_data.csv の表を作るので，名前は参加者の ID だけにする
let completed = false;
const showEnd = failed => {
  const body = completed
    ? `<p>以上で実験は終わりです。ご協力ありがとうございました。</p><p>作業完了コード：<b style="font-size:28px">${SETTINGS.completion_code}</b></p>
       <p>このコードを控えて，Yahoo!クラウドソーシングの画面に戻って入力してください。</p>`
      + (failed ? '<p>データの送信に失敗しました。お手数ですが，このページを閉じずに，Yahoo!クラウドソーシングのメッセージ機能で依頼者にお知らせください。</p>' : '')
    : '<p>申し訳ありません。お使いの環境ではこの実験に参加できません。</p>';
  jsPsych.getDisplayElement().innerHTML = `<div class="jspsych-content-wrapper"><div class="jspsych-content">${body}</div></div>`;
};
const jsPsych = initJsPsych({
  on_finish: () => { if (!pipeId) { jsPsych.data.get().localSave('csv', filename); showEnd(false); } },
  extensions: [{
    type: jsPsychExtensionPipe,
    params: {
      experiment_id: pipeId || 'none', filename, enabled: Boolean(pipeId),
      wait_message: '<p>データを送信しています。このままお待ちください。</p>',
      on_save: result => showEnd(!result.ok),
    },
  }],
});
const R = jsPsych.randomization;
jsPsych.data.addProperties({ pid, crowd_id: params.get('id') || '' });

// 試行の組み立て
const w = R.shuffle(SETTINGS.women), m = R.shuffle(SETTINGS.men);
const pairs = [];
for (let i = 0; i < SETTINGS.n_couples; i++) pairs.push([w[i], m[i]], [m[i], w[i]]);
let trials = [];
for (const cond of SETTINGS.conds) {
  const sides = R.shuffle(['L', 'L', 'L', 'L', 'R', 'R', 'R', 'R']);
  pairs.forEach(([l1, l2], k) => trials.push({ l1, l2, cond, side: sides[k], file: `${l1}_${l2}_${cond}_${sides[k]}.png` }));
}
trials = R.shuffle(trials);
const dim = SETTINGS.dim;
const checkImgs = R.shuffle(SETTINGS.conds).map(cond => ({ cond, file: `${SETTINGS.check_pair[0]}_${SETTINGS.check_pair[1]}_${cond}_L.png` }));

function guardForm(check) {
  const h = e => {
    const msg = check();
    if (msg) { e.preventDefault(); e.stopPropagation(); document.querySelector('.err').textContent = msg; }
  };
  document.addEventListener('submit', h, true);
  return () => document.removeEventListener('submit', h, true);
}
let unguard = () => {};
const picked = name => document.querySelector(`input[name=${name}]:checked`);
function scaleHtml(name, vals, lo, hi, mid) {
  return `<div class="scale"><span class="end">${lo}</span>
    ${vals.map(v => `<label><input type="radio" name="${name}" value="${v}"><br>${v > 0 && vals[0] < 0 ? '+' + v : v}${mid && v === 0 ? '<br>' + mid : ''}</label>`).join('')}
    <span class="end">${hi}</span></div>`;
}
const R11 = [...Array(11).keys()], D11 = [...Array(11).keys()].map(v => v - 5);
function fitImage(reserve) {
  const im = document.querySelector('img.stim2d');
  if (!im) return;
  const wpx = Math.min(900, window.innerWidth * 0.9, (window.innerHeight - reserve) * 1.5);
  im.style.width = Math.max(300, wpx) + 'px';
}
let reserveNow = 330;
window.addEventListener('resize', () => fitImage(reserveNow));

const consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="left">
    <h3>人物の画像を評価する調査</h3>
    <p>この度は，実験にご参加いただき，誠にありがとうございます。</p>
    <p>本研究では，人間の認知特性を明らかにすることを目的として，コンピュータを用いた調査を行います。所要時間は，準備や説明を含めて約${SETTINGS.minutes}分です。</p>
    <p>本研究への参加は，参加者の皆様の自由な意思によるものであり，参加を辞退されても不利益は一切ございません。また，参加に同意された後でも，理由を問わず，途中で同意を撤回できます。その場合も，不利益が生じることはございません。</p>
    <p>なお，本研究を通じて得られた情報は，本研究に直接関わる目的以外には使用されません。研究の成果は学術論文や学会発表などで公表されることがありますが，データは匿名化し，統計処理した結果だけを公表するため，個人が特定されることはございません。匿名化したデータは，ほかの研究者が結果を検証できるよう，学術研究用のデータリポジトリで公開します。公開するデータには，氏名など個人を特定できる情報は含まれません。</p>
    <p>謝礼はYahoo!クラウドソーシングを通して支払われます。実験の最後に作業完了コードが表示されますので，必ず控えて，Yahoo!クラウドソーシングのページに戻って入力してください。</p>
    <p>本研究は，九州大学大学院人間環境学府倫理委員会の承認 (承認番号: ${SETTINGS.ethics_no}) を得た上で実施されています。</p>
    <p>本研究に関するお問い合わせは，以下の連絡先にお願いいたします。<br>担当者: 山田祐樹<br>連絡先 (email): yamadayuk@gmail.com</p>
    <p>パソコンで参加してください。スマートフォンやタブレットでは参加できません。</p></div>`,
  choices: ['同意して参加する'],
};
const browserCheck = {
  type: jsPsychBrowserCheck,
  features: ['width', 'height', 'browser', 'browser_version', 'mobile', 'os'],
  minimum_width: params.has('debug') ? 0 : 1024, minimum_height: params.has('debug') ? 0 : 700,
  inclusion_function: d => !d.mobile && window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches &&
    !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)),
  exclusion_message: () => '<p>申し訳ありません。この実験は，マウスを使えるパソコンで，画面の幅が1024画素以上，高さが700画素以上の環境でのみ参加できます。</p>',
  window_resize_message: '<p>ブラウザの窓を大きくしてください。</p><p>幅：<span id="browser-check-min-width"></span>，高さ：<span id="browser-check-min-height"></span></p><p>いまの幅：<span id="browser-check-actual-width"></span>，高さ：<span id="browser-check-actual-height"></span></p>',
  resize_fail_button_text: '大きくできない',
};
const demographics = {
  type: jsPsychSurveyHtmlForm,
  preamble: '<p>あなたについて教えてください。</p>',
  html: `<p>年齢：<input name="age" type="number" min="18" max="100" required> 歳</p>
    <p>性別：<label><input type="radio" name="gender" value="male" required>男性</label>
    <label><input type="radio" name="gender" value="female">女性</label>
    <label><input type="radio" name="gender" value="none">回答しない</label></p>`,
  button_label: '次へ',
  data: { phase: 'demographics' },
};
const fullscreen = {
  type: jsPsychFullscreen, fullscreen_mode: true,
  message: '<p>ここから画面を全体表示にします。</p>', button_label: '全体表示にする',
};
const intro = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="left"><h3>課題の説明</h3>
    <p>これから，2人の人物が写った画像を24枚お見せします。1人は壁の前に立っている人物，もう1人は壁の四角い部分の中にいる人物です。</p>
    <p>画像ごとに，左の人物と右の人物のそれぞれについて評価していただきます。はじめに，評価していただく特徴を説明します。</p></div>`,
  choices: ['次へ'],
};
const definition = [{
  type: jsPsychSurveyHtmlForm,
  preamble: `<div class="left"><p>これからご説明するポイントに沿って，「${dim.name}」について，画像に写っている人物に対して評価を行っていただきます。</p>
    <p>「${dim.name}」とは，${dim.def}</p></div>`,
  html: `<p>以上の説明に従って，最も${dim.name}のある者を選んでください。</p>
    <p>${R.shuffle(dim.check).map(c => `<label style="margin:0 12px"><input type="radio" name="check" value="${c}" required>${c}</label>`).join('')}</p>`,
  button_label: '次へ',
  data: { phase: 'definition', dim: dim.key },
  on_finish: x => { x.check_correct = x.response.check === '人間'; },
}, {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>最も説明に合うのは「人間」です。</p><p>説明をよく理解した上で，次のページへ進んでください。</p>`,
  choices: ['評価を始める'],
}];
function mainTrial(t, k) {
  return {
    type: jsPsychSurveyHtmlForm,
    preamble: `<img class="stim2d" src="${SETTINGS.stim_dir + t.file}">`,
    html: `<div class="rate2d"><p class="label"><b>左の人物</b>の${dim.name}を評価してください。</p>${scaleHtml('left', R11, '最も低い', '最も高い')}
      <p class="label"><b>右の人物</b>の${dim.name}を評価してください。</p>${scaleHtml('right', R11, '最も低い', '最も高い')}</div><div class="err"></div>`,
    button_label: '次へ',
    data: { phase: 'main', trial_no: k + 1, dim: dim.key, ...t },
    on_load: () => {
      reserveNow = 330; fitImage(reserveNow);
      unguard = guardForm(() => picked('left') && picked('right') ? '' : '左右の人物の両方について数字を選んでください。');
    },
    on_finish: d => {
      unguard();
      d.rating_left = Number(d.response.left); d.rating_right = Number(d.response.right);
      d.L1 = d.side === 'L' ? d.rating_left : d.rating_right;
      d.L2 = d.side === 'L' ? d.rating_right : d.rating_left;
      d.medusa = d.L1 - d.L2;
    },
  };
}
const attention = {
  type: jsPsychSurveyHtmlForm,
  html: `<div class="left"><p>この画面では画像は表示しません。以下の質問には，説明を読んでいるかを確かめるため，必ず「3」を選んでください。</p>
    <p>今日の天気はどうですか：
    ${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="acq" value="${v}" required>${v}</label>`).join(' ')}</p></div>`,
  button_label: '次へ',
  data: { phase: 'attention' },
  on_finish: d => { d.acq_pass = d.response.acq === '3'; },
};
const mainTimeline = trials.map((t, k) => mainTrial(t, k));
mainTimeline.splice(R.randomInt(8, 16), 0, attention);

const checkIntro = {
  type: jsPsychHtmlButtonResponse,
  stimulus: '<div class="left"><p>評価はこれで終わりです。</p><p>最後に，画像を3枚お見せします。それぞれの画像について，人物がどこにいるように見えるかなどをお聞きします。見えたとおりに答えてください。</p></div>',
  choices: ['次へ'],
};
const depthQ = who => `<p class="label"><b>${who}の人物</b>は，後ろの壁と比べてどこにいるように見えますか。</p>
  ${scaleHtml('depth_' + (who === '左' ? 'left' : 'right'), D11, '壁よりずっと奥', '壁よりずっと手前', '壁と同じ')}`;
const WIN = ['壁に掛かった写真', '壁に開いた窓', 'どちらとも言えない'];
const checkTrials = checkImgs.map((c, k) => ({
  type: jsPsychSurveyHtmlForm,
  preamble: `<img class="stim2d" src="${SETTINGS.stim_dir + c.file}">`,
  html: `<div class="rate2d depth">${depthQ('左')}${depthQ('右')}
    <p class="label">右の人物の周りの，青空と野原が見える四角い部分は，次のどれに見えますか。</p>
    <div class="win">${WIN.map((v, i) => `<label><input type="radio" name="window" value="${['photo', 'window', 'cannot_say'][i]}">${v}</label>`).join('')}</div></div><div class="err"></div>`,
  button_label: '次へ',
  data: { phase: 'depth_check', check_no: k + 1, cond: c.cond, file: c.file, l1: SETTINGS.check_pair[0], l2: SETTINGS.check_pair[1], side: 'L' },
  on_load: () => {
    reserveNow = 430; fitImage(reserveNow);
    unguard = guardForm(() => picked('depth_left') && picked('depth_right') && picked('window') ? '' : 'すべての質問に答えてください。');
  },
  on_finish: d => {
    unguard();
    d.depth_L1 = Number(d.response.depth_left); d.depth_L2 = Number(d.response.depth_right); d.window = d.response.window;
  },
}));
const post = {
  type: jsPsychSurveyHtmlForm,
  html: `<div class="left"><p>実験について気づいたことや感想があれば書いてください (任意)：<br><textarea name="comment" rows="4" cols="70"></textarea></p></div>`,
  button_label: '送信する',
  data: { phase: 'post' },
  on_finish: () => { completed = true; const v = validity(); jsPsych.data.addProperties({ valid: v.valid, exclusion: v.reason }); },
};
// 除外の基準は事前登録どおり (注意の確認と経験性の定義の確認問題) だけ
function validity() {
  const d = jsPsych.data.get(), reason = [];
  if (!d.filter({ phase: 'attention' }).values().every(x => x.acq_pass)) reason.push('attention');
  if (!d.filter({ phase: 'definition' }).values().every(x => x.check_correct)) reason.push('definition');
  return { valid: reason.length === 0, reason: reason.join('+') };
}
const files = new Set([...trials.map(t => SETTINGS.stim_dir + t.file), ...checkImgs.map(c => SETTINGS.stim_dir + c.file)]);
const preload = { type: jsPsychPreload, images: [...files] };
jsPsych.run([preload, consent, browserCheck, demographics, fullscreen, intro, ...definition, ...mainTimeline, checkIntro, ...checkTrials, post]);
