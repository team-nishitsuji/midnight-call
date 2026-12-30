/* Midnight Call — Episode 1 「午前零時の予告電話」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    kuon: { name: '久遠宗一郎', face: 'kuon' }, chikage: { name: '有村千景', face: 'chikage' }, saginuma: { name: '鷺沼', face: 'saginuma' },
    caller: { name: '？？？', face: null }, yasu: { name: '漁協のヤスさん', face: 'yasu' }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '『ミッドナイト・コール』のDJ。元・新聞の校閲記者。言葉の食い違いを見逃さない。' },
    chikage: { name: '有村千景（45）', role: '局長', face: 'chikage', desc: '灯台FMの創業者。毎晩24時30分、灯室の記念灯を自分の手でともす。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '元・船舶通信士の技術担当。無口で頑固。副調整室の卓を守る。' },
    haru: { name: '真壁ハル（20）', role: '電話受付', face: 'haru', desc: 'アルバイトの大学生。リクエスト電話の受付と、ハガキの整理を担当。' },
    kuon: { name: '久遠宗一郎（52）', role: '作家・今夜のゲスト', face: 'kuon', desc: '霧ヶ浦出身の作家。文学賞受賞作『潮の名前』の作者。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '霧の県道を越えて駆けつけた刑事。理屈っぽい。' }
  };
  var CLUES = {
    cue: { name: 'キューシート', cat: '物', desc: '今夜の進行表。24:13『灯台のブルース』、24:30 記念灯の点灯、25:00 ゲストコーナー。\n曲名は、かかるまで放送では言わない決まり。', tl: [['24:13', 'キューシート：『灯台のブルース』'], ['24:30', 'キューシート：記念灯の点灯'], ['25:00', 'キューシート：ゲストコーナー']] },
    call: { name: '予告電話（24:12）', cat: '記録', desc: '非通知。機械で変えた声。\n「リクエストを、ひとつ。『灯台のブルース』を」\n「今夜、灯がともる時──灯台守は、二度と降りてこない」', tl: [['24:12', '予告電話']] },
    narumi: { name: '鳴海不動産の脅し', cat: '証言', desc: '灯台を売れと迫る不動産屋。先月、脅しまがいの手紙を送ってきた（古賀の話）。' },
    koga_light: { name: '点灯の習慣（古賀の証言）', cat: '証言', desc: '千景は毎晩、灯室のスイッチを自分の手で入れる。几帳面なのに、点灯だけは決まって二、三分遅れる。タイマーは「無粋」だと言って使わない。' },
    paint: { name: '手すりのペンキ', cat: '物', desc: '螺旋階段の手すりは、23時ごろ古賀が黒く塗ったばかり。まだ乾いていない。', tl: [['23:00', '古賀が階段の手すりを黒く塗る']] },
    door: { name: '戸締まり', cat: '証言', desc: '久遠が来てから、玄関の鈴は一度も鳴っていない。裏口はいつも内側から鎖（ハルの話）。', tl: false },
    pencil: { name: '鉛筆の原稿', cat: '物', desc: '久遠の原稿はすべて鉛筆書き。筆箱にも鉛筆と消しゴムだけ。本人も「私は鉛筆しか使わない」と言った。' },
    guest_talk: { name: '控室での立ち話', cat: '証言', desc: '曲の間に会ったときの久遠の話。「ラジオは切っていたよ。原稿に集中したくてね」。変な電話があったと話すと、「ほう。『灯がともる時』、か。ずいぶん芝居がかった電話の主だね」。' },
    intercom: { name: '千景のインターホン（24:15）', cat: '記録', desc: '24:15、千景の声。「イタズラよ。放送は止めないで」「25時のゲストコーナー、台本どおりにね。今夜は大事な話をするつもり」\n千景がまちがいなく元気だった、最後の時刻。', tl: [['24:15', '千景の声がインターホンから']] },
    postcard_late: { name: '「遅刻点灯」のハガキ', cat: '物', desc: 'リスナー「港の猫」より。「24時30分ぴったりに点いたことは、私の知る限り一度もありません」', tl: false },
    stains: { name: '黒い汚れ、三人ぶん', cat: '物', desc: '点灯の少し前。久遠のシャツの袖口、ハルのブラウスの袖、古賀の手に、それぞれ黒い汚れがあった。本人たちによると、久遠は「万年筆のインク」、ハルは「スタンプのインク」、古賀は「ペンキ」。', tl: [['24:28', '久遠がブースに来る。久遠とハルと古賀に黒い汚れ']] },
    cuff: { name: '久遠の袖口', cat: '物', desc: '近くで見た、袖口の黒い汚れ。明かりにかざすと、つやがある。布に染みているのではなく、膜のように貼りついている。' },
    paint_gloss: { name: 'ペンキとインクの見分け方', cat: '証言', desc: 'ペンキは、乾きかけるとつやのある膜になる。インクは布の中まで染みて、つやは出ない（古賀の話）。' },
    haru_ink: { name: 'ハルの袖の染み', cat: '物', desc: 'ハガキを仕分ける、日付スタンプのインク。指でこすると青くのびる。つやはない。' },
    light2430: { name: '24時30分ちょうどの点灯', cat: '記録', desc: '時報が鳴りおわると同時に、記念灯がともった。今夜だけ、ぴったり。', tl: [['24:30', '記念灯がぴったりにともる']] },
    haru_away: { name: 'ハルの離席', cat: '証言', desc: '記念灯がともってしばらくして、ハルは給湯室へコーヒーを淹れに行った。', tl: [['24:40', 'このころ、ハルが給湯室へ']] },
    body: { name: '千景さんの様子', cat: '物', desc: '灯室の床に倒れていた。頭の後ろを殴られ、気を失っている。血だまりは縁から乾きはじめ、手は氷のように冷えていた。脈は弱いが、息はある。' },
    weapon: { name: '灯台型の文鎮', cat: '物', desc: '真鍮製。開局5周年の記念品。血がついている。これで殴られたのだろう。' },
    switch_off: { name: '灯室のスイッチ', cat: '物', desc: '千景が毎晩、自分の手で入れるスイッチ。灯はともっているのに、「切」のまま。' },
    timer: { name: '機械式タイマー', cat: '物', desc: '灯具の電源につながれた古いタイマー。差してあるピンは24時30分の一本だけ。ほこりの上に、新しい指の跡。', tl: [['24:30', 'タイマーのピン']] },
    yakochu: { name: '夜光虫のハガキ', cat: '物', desc: '千景が握りしめていた。1995年の消印。差出人はペンネーム「夜光虫」。\n「潮が名前を呼ぶ夜、少女は灯台の灯を数えた。ひとつ、ふたつ、みっつ。数え終わるまでに、あの人は帰ってくると信じて」' },
    memo: { name: '千景の台本メモ', cat: '物', desc: '「25:00 久遠先生へ。『潮の名前』第三章の一節は、どこから？」\n「今夜、ぜんぶ電波に乗せる。夜光虫のために」', tl: [['25:00', '千景の台本メモ「久遠先生へ」']] },
    novel: { name: '『潮の名前』の一節', cat: '物', desc: '久遠の受賞作。第三章の一節が、夜光虫のハガキと一字一句同じ。' },
    yakochu_past: { name: '夜光虫というリスナー', cat: '記録', desc: '1994〜96年、局の「ハガキ物語」コーナーに毎週物語を送ってきたリスナー。96年の秋にぱたりと途絶えた。当時のコーナーの審査員は、久遠宗一郎。' },
    booth_door: { name: 'ブースの防音扉', cat: '物', desc: 'ON AIRの間、ブースの防音扉は閉まる。中にいると、外の足音や話し声はまったく聞こえない。' },
    log: { name: '古賀の操作ログ', cat: '記録', desc: '24:00〜25:05、卓の操作が毎分、途切れずに記録されている。古賀は持ち場を離れていない。', tl: [['24:00', '古賀の操作ログが始まる（25:05まで途切れなし）']] },
    phone_memo: { name: '受付メモ', cat: '記録', desc: '24:12 非通知（予告電話）。24:18〜24:21「漁協のヤスさん」。24:22〜24:27「灯台下暗し」。\nハルは受話器を持ったまま、メモを書き続けていた。', tl: [['24:12', '受付：非通知の予告電話'], ['24:18', '受付：「漁協のヤスさん」（24:21まで）'], ['24:22', '受付：「灯台下暗し」（24:27まで）']] },
    kuon_away: { name: '久遠の離席', cat: '証言', desc: '久遠は「お手洗いを借りるよ」と受付の後ろを通っていった。漁協のヤスさんの電話が来る、少し前。戻ったのは「灯台下暗し」さんの長電話が終わったころで、そのままブースへ（ハルの話。時刻は覚えていない）。', tl: function () { return G.flag('joined') ? [['24:16', '久遠が「お手洗い」へ（ハルの話と受付メモから）'], ['24:27', '久遠が戻って、ブースへ（ハルの話と受付メモから）']] : []; } },
    steps_sound: { name: '階段の音', cat: '証言', desc: '「灯台下暗し」さんの長電話のあいだに、ハルは階段のほうから「カン、カン」という音を聞いた気がする。風かもしれない、とも言っている。', tl: false },
    sink: { name: '洗面台の黒い跡', cat: '物', desc: '手洗いの洗面台の縁に、黒い汚れがこすりつけてある。誰かがここで手を洗ったらしい。' },
    vc: { name: 'おもちゃのボイスチェンジャー', cat: '物', desc: '控室のごみ箱の底。丸めた原稿用紙の下に、隠すように捨ててあった。' },
    sell: { name: '灯台を売る話', cat: '証言', desc: '古賀は先月、「いっそ売っちまえば楽になる」と言って、千景と大げんかになった（古賀の話）。' },
    haru_scold: { name: '叱られたハル', cat: '証言', desc: '先週、ハルは千景にきつく叱られ、シフトを減らすと言われた（古賀の話）。' }
  };
  CLUES.phone_memo.desc += '\n電話の名前と時刻は、かならず書く。それが受付の仕事だ。';

  function talk(who, text, opt) { opt = opt || {}; opt.via = 'トークバック'; return say(who, text, opt); }
  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }
  function phone(text, opt) { opt = opt || {}; opt.via = '電話'; return say('caller', text, opt); }


  // =================================================================== 0. THE HARBOUR ROAD (walk)
  async function chWalk() {
    G.person('ruka');
    var talked = {};
    await G.walk({
      scene: 'walk', worldW: 480, start: 40,
      prompt: '行きたい所をタップすると、ルカが歩きます（キーボードなら ←→ で歩き、Enter で調べる）。\n光っているものは調べられます。灯台の扉まで行けば、局に入ります。',
      spots: [
        { id: 'bus', x: 34, face: -1, r: [14, 54, 18, 46], mark: [22, 54], run: async function () {
          await n('「霧ヶ浦港」。最終バスはもう行ってしまった。');
        } },
        { id: 'yasu', x: 132, face: 1, r: [139, 78, 14, 26], mark: [146, 76], run: async function () {
          await say('yasu', 'おう、ルカちゃん。今夜も聴くぞ。');
          await say('yasu', '千景さんの“遅刻点灯”、今夜は何分遅れるか、漁協のみんなで賭けてんだ。');
          await say('yasu', 'そうだ、さっき古賀さんが灯台の階段の手すりを塗ってたぞ。黒いペンキ、ぷんぷん匂わせてな。');
          talked.yasu = true;
        } },
        { id: 'car', x: 222, face: 1, r: [232, 80, 54, 20], mark: [258, 80], run: async function () {
          await n('黒いセダン。フロントガラスに「鳴海不動産」の駐車証。中には誰もいない。');
          await think('（灯台を売れってしつこい、あの不動産屋……。こんな時間に、なんでここに）');
          G.flag('sawCar', true);
        } },
        { id: 'sea', x: 350, face: 1, r: [290, 70, 130, 18], mark: [356, 78], run: async function () {
          SND.play('horn');
          await n('霧の向こうで、霧笛が低く鳴った。');
          await n('黒い海。灯台の灯は、まだともっていない。点灯は24時30分だ。');
        } },
        { id: 'door', x: 438, face: 1, exit: true, r: [436, 72, 20, 28], mark: [446, 80], run: async function () {
          G.patchScene({ bellRing: true }); SND.play('bell');
          await n('灯台の扉を開ける。頭の上で、真鍮の鈴が鳴った。');
          await n('放送まで、あと30分。');
        } }
      ]
    });
  }

  // =================================================================== 1. OPENING
  async function chOpen() {
    G.setTime('23:30'); G.setOnAir(false);
    G.setScene('fogscape', { lit: false });
    await G.caption('1999年12月18日（土）　23:30', 'KIRIGAURA PORT', 2400);
    await n('霧ヶ浦の岬に、役目を終えた灯台がある。');
    await n('いまは、小さなラジオ局。\n土曜の真夜中だけ、この灯台はもう一度、海を照らす。');
    await chWalk();
    G.setScene('booth', { onAir: false, time: '23:50', lampLit: false });
    G.setTime('23:50'); G.person('chikage');
    await n('ブースに、先客がいた。局長の千景さんが、ルカの椅子に座ってマイクを見ている。');
    await say('chikage', 'あら、見つかっちゃった。……たまに座りたくなるのよ。ここ、いい席でしょう。');
    await say('ruka', '局長の席は、上にあるじゃないですか。灯台でいちばん高い所に。');
    await say('chikage', '上はね、よく見えるけど、声が遠いの。');
    await n('千景さんは立ちあがって、椅子をルカのほうへ回した。');
    await G.mood('放送まで、まだ少しある。千景さんに……', [
      ['「点灯、どうして毎晩遅れるんです？」', ['chikage', 'ふふ。数えてるのよ。ひとつ、ふたつ、って。数え終わってからでないと、ともせないの。'], ['ruka', '何を、数えてるんですか？'], ['chikage', '……それは、今夜の放送が終わったら話すわ。']],
      ['「今夜、何かいいことでも？」', ['chikage', 'わかる？ ……長いこと数えてきたものがあってね。今夜、やっと数え終わる気がするの。'], ['ruka', '数える……？'], ['chikage', '放送が終わったら話すわ。先に台本を仕上げないと。']],
      ['何も聞かずに、のど飴を差し出す', ['chikage', 'ありがとう。……今夜は、私のほうが長くしゃべるかもしれないものね。'], [null, '千景さんは飴を口に入れて、小さく「ひとつ」と数えた。何を数えたのかは、わからなかった。']]
    ]);
    await say('chikage', 'じゃあ、上に戻るわ。階段の手すり、さわっちゃだめよ。古賀さんに叱られるから。');
    await n('階段を上っていく足音が、鉄の音から、だんだん霧の音に変わっていった。');
    G.setScene('black', {});
    await G.caption('23:58', 'ON AIR 2 MINUTES', 1300);
    G.setTime('23:58');
    G.setScene('booth', { onAir: false, time: '23:58', lampLit: false });
    G.person('ruka');
    G.person('koga');
    await n('ガラスの向こうの副調整室から、技術の古賀さんの声が届く。ブースと連絡をとる「トークバック」だ。');
    await talk('koga', '霧の夜は、電波が遠くまで飛ぶ。……二分前だぞ、ルカ。');
    await say('ruka', 'はいはい。千景さんは？');
    await talk('koga', '上だ。灯室で書き物をしてる。今夜は妙に張り切ってたな。');
    G.person('haru'); G.person('kuon');
    await talk('haru', 'ルカさん、久遠先生は控室で原稿を見てます！ お茶もお出ししました！');
    await n('机の上には、今夜のキューシート（進行表）。', {});
    G.setScene('cu_cuesheet', {});
    await say('ruka', '24時13分に『灯台のブルース』。24時30分、記念灯の点灯。25時からゲストコーナー……。');
    await say('ruka', '曲名は、かかるまで放送では言わない。リスナーには、流れてからのお楽しみ。うちの流儀だ。');
    G.clue('cue');
    G.setScene('booth', { onAir: false, time: '23:59', lampLit: false });
    await talk('koga', '10秒前。');
    await G.wait(400);
    G.setOnAir(true); G.setTime('24:00'); SND.play('onair'); G.flash();
    await n('ON AIRのランプが、白くともる。');
    G.song('オープニング', 0);
    await onair('こんばんは。土曜の真夜中、霧ヶ浦灯台FM『ミッドナイト・コール』。お相手は、汐見ルカです。');
    await onair('今夜も外は真っ白。港の皆さん、足もとに気をつけて。\n24時30分には、いつものように、この灯台に灯がともります。');
    G.setTime('24:05');
    await onair('まずは一通。ペンネーム「消しゴム派」さん。「寝る前に一枚だけ書くつもりが、もう三枚目です」。……三枚とも読みますから、今夜はもう寝てください。');
    await n('ガラスの向こうで、古賀さんの口のはしが、ほんの少しだけ上がった。');
    G.songOff();
    G.setTime('24:11');
    await G.caption('24:11', 'REQUEST CALL', 1500);
    await talk('haru', 'ルカさん、リクエストの電話、一本つなぎます！ ……お名前は、言いたくないそうです。');
    SND.play('ring'); G.patchScene({});
    await G.wait(900);
    await onair('はい、ミッドナイト・コールです。こんばんは。');
    SND.play('eerie');
    await G.staticFx(350, 1);
    await phone('……{g|リクエストを、ひとつ}。');
    await n('低く、ひずんだ声。機械で変えた声だ。');
    await phone('『灯台のブルース』を。');
    await think('（……次にかける予定の曲だ）');
    await phone('今夜、灯がともる時──');
    G.fx.static = 1; SND.play('eerie2');
    await phone('{g|灯台守は、二度と降りてこない}。', { shake: true });
    G.fx.static = 0;
    await onair('……もしもし？ それ、どういう意味──');
    SND.play('hangup');
    await n('電話は、切れていた。');
    await n('三秒。ラジオでは、長すぎる沈黙だ。');
    await n('ガラスの向こうで、古賀さんがこちらを見ている。その手は、いつでも曲を出せる位置にあった。');
    await onair('……失礼しました。ずいぶん詩的なリクエストでしたね。では、お届けしましょう。『灯台のブルース』。');
    G.clue('call');
    G.setTime('24:13'); G.song('灯台のブルース', 270);
    await talk('koga', '……なんだ、今のは。');
    await say('ruka', 'わかりません。……でも、いたずらにしては、笑ってなかった。');
    await talk('koga', '曲は4分半ある。動くなら今のうちだ。曲が終わる前に、マイクの前に戻れよ。');
  }

  // =================================================================== 2. BETWEEN THE SONGS
  async function chKyokkan() {
    G.setTime('24:13'); G.setOnAir(true); G.song('灯台のブルース', 270);
    G.setScene('booth', { onAir: true, time: '24:13', lampLit: false });
    await G.caption('曲間タイム', 'BETWEEN THE SONGS', 1800);
    await n('【曲間タイム】\n曲が流れている間だけ、ブースを離れて動ける。\n動けるのは【3回】まで。曲が終わる前に戻ろう。');
    G.hintFn = function () { return { from: '霧の中の灯台', text: '曲の合間に動くなら、灯台の中にいる人たちの話を聞いて回るのがいいと思います。上の灯室まで行く時間は……さすがにないかも？' }; };
    var done = {}, acts = 0, times = ['24:14', '24:15', '24:16'], left = ['3:10', '2:05', '1:00'];
    while (acts < 3) {
      G.setScene('booth', { onAir: true, time: G.st.time, lampLit: false });
      var opts = [
        { text: '副調整室の古賀さんに話を聞く', cls: done.koga ? 'done' : '', tag: done.koga ? '済' : '' },
        { text: '電話受付のハルちゃんに話を聞く', cls: done.haru ? 'done' : '', tag: done.haru ? '済' : '' },
        { text: 'ゲスト控室の久遠先生を訪ねる', cls: done.guest ? 'done' : '', tag: done.guest ? '済' : '' },
        { text: '螺旋階段の下から上をうかがう', cls: done.stairs ? 'done' : '', tag: done.stairs ? '済' : '' },
        { text: 'ハガキを読む（ヒント）', cls: 'done', tag: G.tf('残り{0}', G.st.hints) }
      ];
      G.prompt(G.tf('残り行動：【{0}回】　どこへ行く？', 3 - acts));
      var c = await G.choose(opts);
      if (c === 4) { await G.useHint(); continue; }
      var key = ['koga', 'haru', 'guest', 'stairs'][c];
      if (done[key]) { await n('そこはもう調べた。ほかを当たろう。'); continue; }
      done[key] = true; G.setTime(times[acts]); G.songLeft(G.tf('残り {0}', left[acts]));
      SND.play('door');
      if (key === 'koga') await visitKoga();
      if (key === 'haru') await visitHaru();
      if (key === 'guest') await visitGuest(acts);
      if (key === 'stairs') await visitStairs();
      acts++;
      if (acts === 2) await chikageIntercom();
    }
    G.setTime('24:17'); G.songLeft('残り 0:05');
    G.setScene('booth', { onAir: true, time: '24:17', lampLit: false });
    await n('曲が終わる。ルカはブースへ駆け戻り、マイクのフェーダーに指をかけた。');
    G.songOff();
  }
  async function visitKoga() {
    G.setScene('subcon', { tapeRolling: true, rukaInBooth: false, onAir: true });
    await say('koga', '非通知だった。声は機械で変えてる。あの割れ方は、おもちゃのボイスチェンジャーだな。');
    await say('koga', '……鳴海不動産の線もある。灯台を売れってしつこい、あの連中だ。');
    await say('koga', '先月は脅しまがいの手紙まで来た。局長は笑って破り捨ててたがな。');
    G.clue('narumi');
    await say('ruka', '「灯がともる時」って言ってた。点灯は24時30分……。');
    await say('koga', 'あの人は毎晩、灯室のスイッチを自分の手で入れる。几帳面なくせに、点灯だけは決まって二、三分遅れるんだ。');
    await say('koga', '本人いわく「灯台守の儀式」だとさ。タイマーなんて無粋なものは使わない、ってな。');
    G.clue('koga_light');
    await say('koga', '……ああ、それと。23時ごろ、螺旋階段の手すりを黒く塗り直した。まだ乾いてねえから、触るなよ。');
    await n('古賀さんは、黒く汚れたままの手をひらひらさせた。');
    G.clue('paint');
  }
  async function visitHaru() {
    G.setScene('phone', { lineLit: -1 });
    await say('haru', 'ル、ルカさん……。さっきの電話、私がつないだんです。すみません、変な人だって気づかなくて……。');
    await say('ruka', 'ねえ。今夜のキューシートのコピー、何部作った？');
    await say('haru', '3部です。副調整室の古賀さんと、ここの受付と……あと、控室の久遠先生に。進行を確認したいっておっしゃったので。');
    G.clue('cue', G.CLUES.cue.desc + '\nコピーは3部。副調整室（古賀）、電話受付（ハル）、ゲスト控室（久遠）。原本はブースのルカ。');
    await say('ruka', '今夜、外から誰か来た？');
    await say('haru', 'いいえ。先生がいらしてから、玄関の鈴は一度も鳴ってません。……いらしたの、何時だったかな。放送の準備で、ばたばたしてて。裏口はいつも内側から鎖ですし。');
    G.clue('door');
    await n('話しながらも、ハルちゃんは手を休めない。届いたハガキに、日付のスタンプをぽんぽんと押していく。');
  }
  async function visitGuest(acts) {
    if (acts <= 1) {
      G.setScene('guest', { kuonThere: true });
      await say('kuon', 'やあ、汐見くん。曲の間に抜けてきたのかい。');
      await say('ruka', '先生、放送は聴いてました？');
      await say('kuon', 'いや、ラジオは切っていたよ。原稿に集中したくてね。');
      await say('ruka', 'さっき、番組に変な電話があったんです。予告みたいな。');
      await say('kuon', 'ほう。「灯がともる時」、か。……ずいぶん芝居がかった電話の主だね。');
      await say('kuon', '気にすることはない。土曜の夜中だ、寂しい人もいるだろう。');
      G.clue('guest_talk');
      await n('テーブルの原稿用紙は、すべて鉛筆書きだった。');
      await say('kuon', '私は鉛筆しか使わない。書いては消し、消しては書く。物書きなんて、そんなものさ。');
      G.clue('pencil');
      await n('糊のきいた白いシャツの袖が、原稿用紙の上をさらさらと動いている。');
      G.flag('cleanCuff', true);
    } else {
      G.setScene('guest', { kuonThere: false });
      await n('控室には誰もいない。');
      await say('haru', '先生なら、さっきお手洗いに行かれましたよ！', { label: '真壁ハル（廊下から）' });
      await n('テーブルの原稿用紙は、すべて鉛筆書き。開いたままの筆箱にも、鉛筆と消しゴムしか入っていない。');
      G.clue('pencil', '久遠の原稿はすべて鉛筆書き。筆箱にも鉛筆と消しゴムだけ。');
      G.flag('sawKuonAway', true);
    }
  }
  async function visitStairs() {
    G.setScene('stairs', {});
    await n('灯室へ続く、鉄の螺旋階段。72段。\n見上げると、闇の中で手すりがとぐろを巻いている。');
    await n('手すりには「ペンキ塗りたて」の札。黒いペンキが、まだ濡れて光っている。');
    G.clue('paint');
    await n('上から物音はしない。千景さんは、灯室で書き物をしているはずだ。');
    await say('ruka', '（上まで往復したら、曲が終わる。……今は戻ろう）', { label: '汐見ルカ（心の声）' });
  }
  async function chikageIntercom() {
    SND.play('onair');
    await n('壁のインターホンが鳴った。');
    await say('chikage', 'ルカ？ さっきの電話、上でも聞いてたわ。', { via: 'インターホン' });
    await say('chikage', 'イタズラよ。気にしないで。放送は、絶対に止めないこと。', { via: 'インターホン' });
    await say('chikage', 'それと……25時のゲストコーナー。台本どおりにね。私が上から入るから。', { via: 'インターホン' });
    await say('chikage', '今夜は、ちょっと大事な話をするつもりなの。', { via: 'インターホン' });
    G.setTime('24:15');
    G.clue('intercom');
  }

  // =================================================================== 3. THE LIGHT
  async function chLight() {
    G.hintFn = null;
    G.setTime('24:17'); G.setOnAir(true);
    G.setScene('booth', { onAir: true, time: '24:17', lampLit: false });
    await say('ruka', 'お届けしたのは『灯台のブルース』でした。……さあ、ハガキを読みましょう。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', 'ペンネーム「港の猫」さん。\n「毎週、千景さんの“遅刻点灯”を楽しみにしています。24時30分ぴったりに点いたことは、私の知る限り一度もありません。今夜は何分遅れるか、家族で当てっこします」', { label: '汐見ルカ（ON AIR）' });
    G.clue('postcard_late');
    G.song('霧笛のワルツ', 0);
    G.setTime('24:28'); G.patchScene({ time: '24:28' });
    SND.play('door');
    await say('kuon', '失礼。少し早いが、ブースの空気に慣れておきたくてね。');
    await say('haru', 'お茶、ここに置きますね。……あっ。');
    await n('ハルちゃんが、自分の袖を見て顔をしかめた。黒い染みがついている。');
    await say('haru', 'またスタンプのインク……。ハガキの日付を押してると、いつもこうなんです。');
    await say('kuon', 'はは、私もだ。万年筆のインクだよ。物書きの勲章さ。');
    await n('見れば、久遠先生のシャツの袖口にも、黒い汚れがある。');
    await say('koga', '俺なんざ、手がまるごとペンキだ。', { via: 'トークバック' });
    await say('ruka', '今夜は、みんなどこか黒いんですね。');
    G.clue('stains');
    await n('ハルちゃんが出ていき、防音扉が重い音を立てて閉まる。ブースの中には、外の物音がまったく届かない。');
    G.setScene('booth', { onAir: true, time: '24:29', lampLit: false });
    G.songOff();
    await say('haru', '24時30分です！', { via: 'トークバック' });
    SND.play('jiho'); await G.wait(3000);
    G.setTime('24:30'); G.patchScene({ lampLit: true, time: '24:30' }); G.flash();
    await n('時報が鳴りおわると同時に、卓の記念灯ランプが白くともった。');
    await say('ruka', '……点きました！ 霧ヶ浦灯台、ただいま点灯です。しかも──ぴったり24時30分。千景さん、やればできるじゃないですか。', { label: '汐見ルカ（ON AIR）' });
    await say('kuon', 'きれいなものだね。');
    G.clue('light2430');
    G.setScene('fogscape', { lit: true });
    await n('霧の海に、灯台の光が回りはじめる。');
    G.setTime('24:40'); G.setScene('booth', { onAir: true, time: '24:40', lampLit: true });
    await say('koga', 'ハル、すまんがコーヒーを頼む。', { via: 'トークバック' });
    await n('ガラスの向こうを、ハルが給湯室へ歩いていく。十分ほどして、カップを持って戻ってきた。');
    G.clue('haru_away');
    G.setTime('25:00'); G.patchScene({ time: '25:00' });
    await say('ruka', '25時です。ここからはゲストコーナー。霧ヶ浦が生んだ作家、久遠宗一郎さんをお迎えしています。', { label: '汐見ルカ（ON AIR）' });
    await say('kuon', 'こんばんは、久遠です。この灯台の放送には、昔から縁があってね。', { label: '久遠宗一郎（ON AIR）' });
    await say('ruka', '受賞作『潮の名前』は、海で亡くなった少女の物語ですね。', { label: '汐見ルカ（ON AIR）' });
    await say('kuon', 'ああ。書くのに、ずいぶん長くかかったよ。', { label: '久遠宗一郎（ON AIR）' });
    await say('ruka', 'では、今夜はうちの局長から、先生に質問があるそうです。千景さん、どうぞ。', { label: '汐見ルカ（ON AIR）' });
    await G.staticFx(500, 0.4);
    await n('……返事がない。');
    await say('koga', 'インターホンにも出ねえ。', { via: 'トークバック' });
    G.setTime('25:03'); G.song('霧笛のワルツ', 0);
    await say('ruka', '古賀さん、卓をお願い。上を見てくる。');
    G.songOff();
    G.setScene('stairs', {});
    for (var i = 0; i < 4; i++) { SND.play('step'); await G.wait(160); }
    await n('とっさに手すりをつかんだ。──ぬるり、とした感触。');
    await say('ruka', 'っ……ペンキ！', { shake: true });
    await n('手のひらが黒く汚れている。塗ったばかりの、黒いペンキだ。');
    G.clue('paint', '螺旋階段の手すりは、23時ごろ古賀が黒く塗ったばかり。まだ乾いていない。\n触れれば手や袖に必ず付き、簡単には落ちない。ルカも手のひらを汚した。');
    G.setScene('black', {}); SND.play('door');
    G.setTime('25:05');
    await n('灯室の扉を、開けた。');
    G.setScene('lamproom', { body: true, lit: true });
    G.flash('purple'); SND.play('heart'); G.shake();
    await n('回るレンズの光の下に──');
    await n('千景さんが、倒れていた。');
    await say('haru', '局長！', { sfx: 'scream', shake: true });
    await n('頭のまわりに、血だまりが広がっている。ルカは膝をついて、千景さんの首すじに指を当てた。');
    await n('……ある。弱い。でも、脈がある。');
    await say('ruka', '生きてる。……古賀さん、救急車！ 千景さんが、頭を殴られてる！', { shake: true });
    await say('koga', '…………わかった。すぐ呼ぶ。', { via: 'インターホン' });
    await say('koga', 'いいか、ルカ、よく聞け。船じゃ、けが人の世話も俺の仕事だった。頭は動かすな。布で傷を押さえて、毛布をかけろ。それから、話しかけてやれ。', { via: 'インターホン' });
    G.setScene('lamproom', { body: true, lit: true, blanket: true });
    await n('ルカは言われたとおりにした。千景さんの手は、氷のように冷たかった。');
    await say('haru', '局長、局長……。どうして……。だって、さっき灯が点いて……。');
    await n('千景さんは、目を開けなかった。レンズだけが回りつづけ、光が三人の顔を順番に照らしていく。');
    G.setTime('25:08');
    await say('koga', '県道は霧で通行止めだ。救急は巡視艇で、海から来る。……一時間は、かかるそうだ。', { via: 'インターホン' });
    await n('一時間。だれかが、そばについていなければならない。');
    SND.play('step');
    await say('kuon', 'どうしたんだ、大きな声が……。これは……。なんてことだ。');
    await G.mood('千景さんのそばに、だれがつく？', [
      ['「私が残ります」', ['haru', '……だめです。ルカさんは、放送が。'], ['haru', '私がいます。いさせてください。……局長のお茶、いつも私が淹れてたんです。']],
      ['「ハルちゃん、お願いできる？」', ['haru', '……はい。ずっと、話しかけてます。'], [null, 'ハルちゃんは涙をふいて、千景さんの枕もとに座った。']],
      ['「先生、お願いできますか」', ['kuon', 'もちろんだ。君たちは、仕事があるだろう。'], ['koga', '……いや、ハルにしろ。先生は客だ。客に頼むことじゃねえ。', { via: 'インターホン' }], ['haru', 'は、はい。私がいます。']]
    ]);
    G.setScene('lamproom', { body: true, lit: true, blanket: true, haru: true });
    G.clue('body');
    await say('koga', '放送は……どうする。止めるか。', { via: 'インターホン' });
    await say('ruka', '……止めない。千景さんは「絶対に止めないこと」って言った。それに、あの電話の主は、きっとこの放送を聴いてる。', { ref: ['intercom'] });
    await say('koga', '……わかった。テープの音楽で25時50分まではつなぐ。それ以上は無理だ。', { via: 'インターホン' });
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('25:10'); G.setOnAir(true);
    G.setScene('lamproom', { body: true, lit: true, blanket: true, haru: true });
    await say('kuon', 'あの予告電話だ。外の人間の仕業に違いない。鳴海とかいう不動産屋が、この灯台を狙っていたと聞いたよ。');
    if (G.flag('sawCar')) {
      await say('ruka', '（そういえば来るとき、表に鳴海不動産の黒い車が停まってた。中は空っぽだった）', { label: '汐見ルカ（心の声）', ref: ['!sawCar'] });
    }
    if (!G.hasClue('door')) {
      await say('haru', 'で、でも……先生がいらしてから、玄関の鈴は一度も鳴ってないし、裏口は内側から鎖なのに……。');
      G.clue('door');
    }
    await say('ruka', '（本当に、外の誰か？ ……整理しよう）', { label: '汐見ルカ（心の声）' });
    await G.caption('推理', 'DEDUCTION', 1600);
    await n('【推理パート】\n間違えると【電波】が1本減る。5本すべて失うと「放送事故」。推理は、はじめからやり直しだ。');
    G.hintFn = function () { return { from: '港の猫', text: '曲名って、かかるまで内緒なんですよね。電話の人は、どうして知ってたんだろう。玄関の鈴の音も、ラジオでよく聞こえますよね。' }; };
    await G.phase(async function () {
      G.setScene('lamproom', { body: true, lit: true, blanket: true, haru: true });
      await G.askChoice('予告電話の主は、どこにいた人物？', ['灯台の外にいた人物', '灯台の中にいた人物'], 1, 'いや……外の人間だとすると、説明できないことがある。');
      await say('ruka', '電話の主は『灯台のブルース』をリクエストした。……私が、次にかけるつもりだった曲を。', { ref: ['call'] });
      await G.presentAsk('電話の主は、なぜ次の曲を知っていた？　それがわかる手がかりは？', ['cue'], 'それじゃ、次の曲を知っていた理由にならない。……曲の順番が書いてあるものは？');
      await say('ruka', '曲名は、かかるまで放送では言わない。あの時点で次の曲を知っていたのは、キューシートを見た人だけ。', { ref: ['cue'] });
      await say('ruka', 'それに、久遠先生が来てから、玄関の鈴は鳴っていない。裏口は内側から鎖。……外からは、誰も入っていないんです。', { ref: ['door'] });
      await say('ruka', '千景さんを襲った人は、今、この灯台の中にいる。', { shake: true, flash: true });
    });
    await say('kuon', '……我々の中に、だと？');
    await say('haru', 'うそ……。だって、ここには、私たちしか……。');
    await n('四人の顔を、光が順番に照らしては、通りすぎていく。');
    await G.hunch('いま、いちばん気になるのは？（まちがいはありません）', [
      ['古賀さん', ['think', '（手すりにペンキを塗ったのは、古賀さん。機械にも、この灯台にも、いちばんくわしい。……考えたくない。でも、考えないと）']],
      ['ハルちゃん', ['think', '（電話をつないだのは、ハルちゃん。灯がともったあと、しばらく席を外していた。……あの涙が、うそだとは思えないけれど）']],
      ['久遠先生', ['think', '（今夜はじめて、この灯台に来た人。でも、灯がともる前から、ずっと私のとなりにいた）']],
      ['まだ、わからない', ['think', '（誰の顔を見ても、昨日までと同じ顔に見える。……決めつけるのは、よそう）']]
    ]);
    await say('ruka', 'テープがつなげるのは、あと四十分。……調べよう。');
  }

  // =================================================================== 5. INVESTIGATION
  // what the later chapters lean on, the open question that each one answers, and a listener's nudge
  var KEYS = ['switch_off', 'timer', 'koga_light', 'yakochu', 'novel', 'booth_door', 'phone_memo', 'kuon_away', 'log', 'stains', 'cuff', 'paint_gloss', 'pencil', 'vc'];
  var ASK = {
    switch_off: '灯は、どうやってともった？ 灯室のスイッチは？', timer: '灯は、どうやってともった？ 灯室の壁の箱は？', koga_light: '千景さんは、いつもどんなふうに灯をともしていた？',
    yakochu: '千景さんが、にぎりしめているものは？', novel: 'ハガキの文章を、どこかで読んだことは？', booth_door: 'ブースの中に、外の音は届く？',
    phone_memo: '電話が続いていたのは、何時から何時まで？', kuon_away: '電話のあいだに、席を立った人は？', log: '古賀さんは、ずっと卓にいた？',
    stains: '三人の黒い汚れは？', cuff: '久遠先生の袖口の汚れは、近くで見ると？', paint_gloss: 'インクとペンキは、どう見分ける？', pencil: '久遠先生は、何で原稿を書いている？', vc: 'あの声を変えた道具は、どこに？'
  };
  var HINTS = {
    switch_off: { from: '港の猫', text: '千景さん、いつもスイッチを自分の手で入れるんですよね。今夜のスイッチ、どうなってました？' },
    timer: { from: '灯台下暗し', text: '昔の番組で聞いたんですけど、灯室の壁には、昔の灯台守が使っていた古い機械がまだ残ってるんですよね？' },
    yakochu: { from: '夜の釣り人', text: '大事なものは、最後まで手放さないものですよね。手の中まで、よく見てあげてください。' },
    novel: { from: '文学少女A', text: '久遠先生の『潮の名前』、第三章が大好きです。誰かの言葉に、よく似ている気がして……。' },
    pencil: { from: '消しゴム派', text: '作家さんって、何で原稿を書くんでしょう。万年筆？ それとも……？' },
    booth_door: { from: 'ラジオ少年', text: '放送ブースって、ON AIRのランプが点いてる間は、外の音が入らないようになってるんですよね？' },
    vc: { from: '掃除当番', text: 'いらないものって、つい部屋のごみ箱に捨てちゃいますよね。' },
    phone_memo: { from: '漁協のヤス', text: 'さっき電話でつないでもらったよ。ハルちゃん、熱心にメモを取ってたなあ。受付にあるんじゃねえか。' },
    log: { from: '機械好き', text: '放送の卓って、操作の記録が紙に残るんですよね？' },
    kuon_away: { from: '灯台下暗し', text: '電話でハルちゃんと話してる時、誰かが後ろを通っていったみたいでしたよ。ハルちゃんに聞いてみて。' },
    koga_light: { from: '港の猫', text: '千景さんの点灯のこと、古賀さんならよく知ってると思います。' },
    stains: { from: '消しゴム派', text: '今夜は、みんなどこか黒いんですよね。' },
    cuff: { from: '洗濯屋', text: '汚れは、遠くから見てもわかりませんよ。本人に頼んで、袖口を近くで見せてもらわなきゃ。' },
    paint_gloss: { from: '洗濯屋', text: 'インクとペンキは、別ものです。ペンキを塗った人に、汚れのことを見せて聞いてみては？' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function kogaTopics() {
    return [
      { t: '点灯の習慣について', run: async function () {
        await say('koga', 'あの人は毎晩、灯室のスイッチを自分の手で入れる。几帳面なくせに、点灯だけは決まって二、三分遅れるんだ。');
        await say('koga', 'タイマーなんて無粋なものは使わない、ってのが口癖だった。');
        G.clue('koga_light');
      } },
      { t: '手すりのペンキについて', run: async function () {
        await say('koga', '23時ごろだ。放送の支度の前に、俺が塗った。錆がひどかったんでな。局長には、さわるなと言っておいた。');
        await say('koga', '塗ったのは螺旋階段の手すりだけだ。今夜この灯台で、ほかにペンキなんぞ使っちゃいねえ。');
        G.clue('paint', G.clueDesc('paint') + '\n今夜ペンキを塗ったのは、この手すりだけ（古賀の話）。');
        G.flag('paintOnly', true);
      } },
      { t: '古賀さんは、ずっとどこに？', run: async function () {
        await say('koga', 'ON AIRの間、俺は卓から一歩も離れてねえ。お前もガラス越しに見てただろう。');
        await say('koga', '疑うなら、そこのログを見ろ。操作の記録が毎分残ってる。');
      } },
      { t: '千景さんと、もめたことは？', run: async function () {
        await say('koga', '……先月な。「いっそ売っちまえば楽になる」って言ったら、大げんかになった。三日、口をきいてくれなかったよ。');
        await say('koga', 'あの人が灯台を手放すわけがねえ。わかってて言った。……体がしんどそうだったんだ。');
        G.clue('sell');
        await say('koga', 'もめたと言やあ、ハルもだ。先週、局長にこっぴどく叱られてた。シフトを減らすとまで言われてな。');
        G.clue('haru_scold');
      } },
      { t: '夜光虫のこと', hidden: function () { return !G.hasClue('yakochu'); }, run: async function () {
        await say('koga', '夜光虫……懐かしい名前だ。昔、局長が担当してた「ハガキ物語」のコーナーに、毎週すごい話を書いてきた子だ。');
        await say('koga', '96年の秋に、ぱたりと来なくなった。……海で亡くなったと、局長が言ってた。');
        await say('koga', 'あのコーナーの審査員か？ ……久遠先生だよ。');
        G.clue('yakochu_past');
      } }
    ];
  }
  var kogaShow = {
    dflt: ['……さあな。俺には、わからん。', 'そいつは、俺の畑じゃねえな。'],
    show: {
      stains: glossTalk, cuff: glossTalk, haru_ink: glossTalk,
      timer: async function () {
        await say('koga', 'あの箱か。昔の灯台守が使ってたやつだ。俺がたまに油を差してるから、動くには動く。');
        await say('koga', '使い方？ 俺と局長と……そうだな。取材だの見学だので、上まで案内した客には、見せてやったこともある。');
        await say('ruka', '（使い方を知っていた人は、古賀さんのほかにもいる）', { label: '汐見ルカ（心の声）' });
      },
      switch_off: async function () {
        await say('koga', '……「切」？ そんなはずがあるか。灯は、ともってるじゃねえか。');
        await say('koga', 'スイッチを入れずに、ともす方法があるとすりゃ……いや。局長は、あれは使わねえ。');
      },
      vc: async function () {
        await say('koga', 'ああ、この音だ。あの割れ方は、こいつにまちがいねえ。……どこにあった。');
      },
      yakochu: async function () {
        await say('koga', '……夜光虫か。その子のことは、局長がずっと気にかけてた。');
      }
    }
  };
  async function glossTalk() {
    await say('koga', '黒い汚れを、どう見分けるか？ ……簡単だ。俺の手を見てみろ。');
    await n('古賀さんは、スタンドの明かりに手をかざした。黒い指が、にぶく光った。');
    await say('koga', 'ペンキは、乾きかけると膜になる。だから、つやが出る。インクは布の中まで染みちまって、光りゃしねえ。');
    G.clue('paint_gloss');
  }
  function haruTopics() {
    return [
      { t: '千景さんの具合', run: async function () {
        await say('haru', '呼ぶと、ときどき、まぶたが動く気がするんです。……気のせいかな。気のせいじゃ、ないですよね。');
        await say('haru', '早く来て、お船……。');
      } },
      { t: '電話のあいだに、席を立った人', run: async function () {
        await say('haru', '久遠先生が「お手洗いを借りるよ」って、私の後ろを通っていきました。……何時だったかは、ごめんなさい、時計を見てなくて。');
        await say('haru', 'でも、そのあとすぐ、漁協のヤスさんから電話が来たんです。だから、その少し前。');
        await say('haru', '戻ってきたのは……「灯台下暗し」さんの電話を、やっと切ったところでした。あの人、話が長いんです。先生はそのまま、ブースのほうへ。');
        G.clue('kuon_away');
        await say('haru', 'あと……変なことを言ってもいいですか。その長電話のあいだに、階段のほうで「カン、カン」って。風かもしれないし、私の気のせいかも……。');
        G.clue('steps_sound');
        await say('ruka', '（時刻は覚えていなくても、順番は覚えてる。……電話の時刻なら、受付のメモに残っているはず）', { label: '汐見ルカ（心の声）' });
      } },
      { t: 'コーヒーを淹れに行ったこと', run: async function () {
        await say('haru', '古賀さんに頼まれて、給湯室に行っただけです。お湯がなかなか沸かなくて……それだけです。階段なんて上がってません。');
      } },
      { t: '千景さんに叱られたこと', hidden: function () { return !G.hasClue('haru_scold'); }, run: async function () {
        await say('haru', '……本当です。私がハガキの整理を間違えて、昔のハガキの箱をごちゃごちゃにしちゃって。');
        await say('haru', 'でも局長、その箱の中の一枚を、すごく大事そうに見てました。怒ってたっていうより……泣きそうな顔で。');
      } }
    ];
  }
  var haruShow = {
    dflt: ['ごめんなさい、私、わからないです……。', 'えっと……見たこと、ないと思います。'],
    show: {
      stains: async function () {
        await say('haru', '私のは、スタンプのインクです。……ほら。指でこすると、青くのびるんです。');
        await n('たしかに、つやはない。布に、しっとり染みている。');
        G.clue('haru_ink');
      },
      yakochu: async function () {
        await say('haru', 'このハガキ……。私がごちゃごちゃにしちゃった箱に、入ってたやつです。局長、ずっと持ってたんだ……。');
      },
      vc: async function () {
        await say('haru', 'おもちゃ……？ じゃあ、あの電話の人、この建物の中からかけてきたってことですか。……やだ、私、「少々お待ちください」って言っちゃった。');
      },
      phone_memo: async function () {
        await say('haru', '電話のお名前と時刻は、必ず書くんです。局長に、最初に教わったので。……頭の中は、もう順番くらいしか残ってないですけど。');
      }
    }
  };
  function kuonTopics() {
    return [
      { t: '曲のあいだ、どこに？', run: async function () {
        await say('kuon', '腹の具合が悪くてね。手洗いにこもっていた。年は取りたくないものだ。');
      } },
      { t: '千景さんのこと', run: async function () {
        await say('kuon', '古い知り合いだよ。昔、この局のハガキのコーナーで、審査員をしていてね。……惜しい人だ。いや、助かると信じているが。');
        await say('kuon', '灯がともったとき、あの人は元気だった。そのあとで上へ行けた者は……私の口からは、言いにくいがね。');
        await n('久遠は、受付のほうへちらりと目をやった。');
      } },
      { t: '袖口の汚れを、見せてもらえますか', run: async function () {
        await say('kuon', 'これかね？ ……物好きだな、君も。どうぞ。');
        await lookCuff();
      } }
    ];
  }
  async function lookCuff() {
    var ok = await G.look({ scene: 'cu_cuff', lead: '〔久遠先生の袖口〕\n気になる所をタップして、近くで見よう。', spots: [
      { id: 'smear', r: [90, 60, 24, 32], run: async function () {
        await n('袖口の縁の、黒い汚れ。明かりにかざすと、にぶく光った。……つやがある。');
        await n('布の目に染みているというより、薄い膜になって、上に貼りついている。');
        G.clue('cuff');
        await say('kuon', 'インクだよ。言っただろう。万年筆の、ね。');
      } },
      { id: 'hand', extra: true, r: [116, 46, 40, 40], run: async function () {
        await n('指は、きれいに洗ってある。爪のあいだまで。');
      } }
    ] });
    G.setScene('guest', { kuonThere: true, vcSeen: G.hasClue('vc') });
    return ok;
  }
  var kuonShow = {
    dflt: ['それが、どうかしたのかね。', 'ふむ。……推理小説なら、よくできた小道具だ。'],
    show: {
      stains: async function () {
        await say('kuon', 'これかね？ ……物好きだな、君も。どうぞ。');
        await lookCuff();
      },
      yakochu: async function () {
        await n('久遠はハガキを手に取らなかった。目だけが、文字を追っていた。');
        await say('kuon', '……昔の投稿だね。毎週、何百枚と来たんだ。一枚ずつは、覚えていないよ。');
      },
      novel: async function () {
        await say('kuon', '似た言い回しくらい、いくらでもあるさ。言葉というのは、みんなの持ち物だからね。');
        await say('ruka', '（一字一句同じ文章を、「似た言い回し」とは言わない）', { label: '汐見ルカ（心の声）' });
      },
      vc: async function () {
        await say('kuon', 'ほう。それが、この部屋に？ ……気味の悪い話だ。誰でも入れる部屋だからね、ここは。');
      },
      timer: async function () {
        await say('kuon', 'タイマー？ さあ、機械のことは……。技術の古賀さんに聞くといい。');
      },
      pencil: async function () {
        await say('kuon', 'ああ、鉛筆だ。昔から、これでなくては書けないんだよ。');
      }
    }
  };

  async function chSearch() {
    G.setTime('25:12'); G.setOnAir(true);
    await G.caption('調査', 'INVESTIGATION', 1500);
    if (!G.resumed()) await n('【調査】\n気になる所をタップして調べよう。光っていない所にも、何かあるかもしれない。\n人には、話を聞くほかに、手帳の【手がかりを見せる】こともできる。\n「移動」で灯台の中を歩ける。考えがまとまったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: '港の猫', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    var locs = {
      lamproom: { name: '灯室', scene: 'lamproom', desc: '72段の上。ハルちゃんが、千景さんについている。', state: function () { return { body: true, blanket: true, haru: true, lit: true, cardTaken: G.hasClue('yakochu'), memoTaken: G.hasClue('memo') }; }, spots: function () {
        return [
          { id: 'body', r: [32, 90, 34, 22], run: async function () {
            await n('千景さんは、頭の後ろを強く殴られて、気を失っている。');
            await n('血だまりは、もう縁から乾きはじめていた。毛布の下の手も、まだ冷たい。');
            await say('ruka', '（灯がともってから、まだ四十分ちょっと。……それにしては、時間がたっているように見える）', { label: '汐見ルカ（心の声）' });
            G.clue('body');
          } },
          { id: 'weapon', r: [19, 93, 10, 17], mark: [24, 94], run: async function () {
            await n('灯台の形をした真鍮の文鎮。開局5周年の記念品だ。血がついている。');
            G.clue('weapon');
          } },
          { id: 'haru', r: [84, 60, 28, 28], mark: [96, 62], run: async function () { await G.talkMenu('haru', haruTopics, haruShow); } },
          { id: 'hand', r: [66, 72, 16, 14], mark: [75, 79], hidden: function () { return G.hasClue('yakochu'); }, run: async function () {
            await say('haru', '局長、ずっと何か握ってるんです。……離してくれなくて。');
            await say('ruka', '千景さん。……ちょっとだけ、見せてくださいね。');
            await n('指を一本ずつほどく。くしゃくしゃになった、古いハガキだった。');
            G.setScene('cu_postcard', { blood: true });
            await n('1995年の消印。差出人は、ペンネーム「夜光虫」。');
            await n('細い字で、物語の一節が書かれている。\n「潮が名前を呼ぶ夜、少女は灯台の灯を数えた。ひとつ、ふたつ、みっつ。数え終わるまでに、あの人は帰ってくると信じて」');
            G.clue('yakochu');
            G.setScene('lamproom', locs.lamproom.state());
          } },
          { id: 'memo', r: [8, 52, 38, 8], mark: [35, 55], run: async function () {
            await n('机の上に、千景さんの字で書かれた台本メモ。');
            await n('「25:00 久遠先生へ。『潮の名前』第三章の一節は、どこから？」\n「今夜、ぜんぶ電波に乗せる。夜光虫のために」');
            G.clue('memo');
            G.patchScene({ memoTaken: true });
          } },
          { id: 'switch', r: [114, 40, 12, 16], run: async function () {
            await n('壁のスイッチ。長年さわられて、つまみの角だけが丸く光っている。千景さんが毎晩、自分の手で入れるスイッチだ。');
            await n('……つまみは、「切」のほうに倒れたままだった。');
            await say('ruka', '（灯は、ともっている。なのに、スイッチは入っていない……？）', { label: '汐見ルカ（心の声）' });
            G.clue('switch_off');
          } },
          { id: 'timer', r: [130, 38, 22, 26], mark: [141, 44], run: async function () {
            await n('壁の箱の中に、古い機械式のタイマー。灯具の電源コードが、ここにつながっている。');
            var ok = await G.look({ scene: 'cu_timer', lead: '〔古いタイマー〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'pin', r: [83, 18, 13, 13], run: async function () {
                await n('時刻を決めるピンは、ひとつしか差さっていない。──24時30分。');
              } },
              { id: 'finger', r: [94, 28, 14, 14], run: async function () {
                await n('まわりは埃だらけなのに、文字盤の縁に、新しい指の跡がある。誰かが、最近ここに触った。');
              } }
            ] });
            G.setScene('lamproom', locs.lamproom.state());
            if (!ok) return 'again';
            await say('ruka', 'タイマー……？ 千景さんは、こんなもの使わないはずなのに。');
            G.clue('timer');
          } }
        ];
      } },
      stairs: { name: '螺旋階段', scene: 'stairs', desc: '灯室へ続く鉄の階段。手すりは塗りたて。', spots: function () {
        return [
          { id: 'rail', r: [36, 36, 70, 40], mark: [58, 58], run: async function () {
            await n('手すりの黒いペンキは、まだ乾いていない。ルカの手のひらにも、同じ黒がこびりついている。');
            await n('ルカがつかんだ跡のほかに、もう一か所、布でこすったような跡があった。');
          } },
          { id: 'wc', r: [0, 58, 15, 62], mark: [7, 84], run: async function () {
            await n('手洗いの中。洗面台の縁に、黒い汚れが少しこすりつけてある。');
            await say('ruka', '（誰かが、ここで手を洗った……？ 今夜は、黒い手の人ばかりだけれど）', { label: '汐見ルカ（心の声）' });
            G.clue('sink');
          } }
        ];
      } },
      booth: { name: '放送ブース', scene: 'booth', desc: 'ルカの持ち場。テープの音楽が流れている。', state: function () { return { onAir: true, time: G.st.time, lampLit: true }; }, spots: function () {
        return [
          { id: 'onair', r: [12, 6, 44, 16], mark: [34, 14], run: async function () {
            await n('ON AIRのランプ。これが点いている間、ブースの防音扉は閉まる。');
            await n('中にいると、外の足音も話し声も、まったく聞こえない。生放送に雑音を入れないためだ。');
            await say('ruka', '（24時28分から25時すぎまで、久遠先生はずっとこの中にいた。……私も）', { label: '汐見ルカ（心の声）' });
            G.clue('booth_door');
          } }
        ];
      } },
      subcon: { name: '副調整室', scene: 'subcon', desc: '古賀さんの持ち場。', state: function () { return { tapeRolling: true, rukaInBooth: false }; }, spots: function () {
        return [
          { id: 'koga', r: [66, 30, 32, 32], mark: [82, 32], run: async function () { await G.talkMenu('koga', kogaTopics, kogaShow); } },
          { id: 'log', r: [114, 66, 38, 44], run: async function () {
            await n('卓の操作ログ。24時から25時05分まで、毎分、古賀さんの操作が途切れずに印字されている。');
            G.clue('log');
          } }
        ];
      } },
      phone: { name: '電話受付', scene: 'phone', desc: '玄関の横。ハルちゃんの席は、空いている。', state: function () { return { lineLit: -1, haruThere: false }; }, spots: function () {
        return [
          { id: 'memo', r: [14, 82, 42, 32], mark: [34, 94], run: async function () {
            await n('ハルちゃんの受付メモ。\n24:12 非通知（予告電話）\n24:18〜24:21 漁協のヤスさん\n24:22〜24:27 灯台下暗し さん');
            G.clue('phone_memo');
          } },
          { id: 'rack', r: [118, 12, 34, 38], mark: [136, 20], run: async function () {
            await n('昔のハガキを綴じたファイル。「ハガキ物語」コーナー、1994〜1996年。');
            if (G.hasClue('yakochu')) {
              await n('「夜光虫」の名前が、毎週のように並んでいる。最後の一枚は1996年の秋。');
              await n('ファイルの表紙には、当時の審査員の名前。──久遠宗一郎。');
              G.clue('yakochu_past');
            } else { await n('ペンネームがずらりと並んでいる。今は、どれが大事なのかわからない。'); return 'again'; }
          } },
          { id: 'door', r: [6, 10, 34, 60], run: async function () {
            await n('玄関の扉。開け閉めすれば、上の鈴がかならず鳴る。鍵も鎖も、こわされた様子はない。');
          } }
        ];
      } },
      guest: { name: 'ゲスト控室', scene: 'guest', desc: '久遠先生が待っている。', state: function () { return { kuonThere: true, vcSeen: G.hasClue('vc') }; }, spots: function () {
        return [
          { id: 'kuon', r: [30, 38, 32, 32], mark: [46, 40], run: async function () { await G.talkMenu('kuon', kuonTopics, kuonShow); } },
          { id: 'ms', r: [39, 77, 22, 10], run: async function () {
            await n('久遠先生の原稿。すべて鉛筆書きだ。開いた筆箱にも、鉛筆と消しゴムしか入っていない。');
            if (!G.hasClue('pencil')) G.clue('pencil', '久遠の原稿はすべて鉛筆書き。筆箱にも鉛筆と消しゴムだけ。');
          } },
          { id: 'book', r: [92, 79, 13, 8], mark: [98, 80], run: async function () {
            if (G.hasClue('yakochu')) {
              await n('久遠宗一郎『潮の名前』。付箋のついた第三章を開く。');
              await n('「潮が名前を呼ぶ夜、少女は灯台の灯を数えた。ひとつ、ふたつ、みっつ。数え終わるまでに、あの人は帰ってくると信じて」');
              await say('ruka', '……夜光虫のハガキと、一字一句、同じ。', { shake: true });
              G.clue('novel');
            } else { await n('久遠宗一郎『潮の名前』。去年、大きな文学賞をとった。第三章に付箋がついている。'); return 'again'; }
          } },
          { id: 'trash', r: [126, 88, 22, 28], run: async function () {
            await n('ごみ箱。いちばん上は、丸めた原稿用紙。書きかけの一行が、鉛筆で黒く塗りつぶしてある。');
            await n('その下に、何か硬いものがある。');
            G.setScene('cu_voicechanger', {});
            await n('──おもちゃのボイスチェンジャーだ。');
            G.clue('vc');
            G.setScene('guest', locs.guest.state());
          } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'lamproom',
      beat: G.beats([G.once('beat1', function () { return KEYS.length - missing().length >= 7; }, async function () {
        G.setScene('phone', { lineLit: 0, haruThere: false }); SND.play('ring');
        await n('受付の電話が鳴った。誰もいない席で、鳴りつづけている。ルカが受話器をとった。');
        await say('yasu', 'おう、ルカちゃんか。今夜の賭けは流れちまったよ。ぴったりに点くなんて、誰も賭けてねえんだもの。', { via: '電話' });
        await say('yasu', 'みんなで言ってたんだ。千景さん、具合でも悪いんじゃねえかって。……元気なんだろ？', { via: '電話' });
        await G.mood('ヤスさんは、まだ何も知らない。', [
          ['「……また、来週話しますね」', ['yasu', 'そうかい。じゃあ来週は、もうちっと遅れてくれって伝えといてくれ。', { via: '電話' }], [null, '電話が切れてからも、ルカはしばらく受話器を置けなかった。']],
          ['「ヤスさん、朝になったら電話します」', ['yasu', '……なんだよ、あらたまって。……わかった。起きて待ってるよ。', { via: '電話' }], [null, 'ヤスさんは、それ以上聞かなかった。']],
          ['「千景さんが、けがをしました」', [null, '受話器の向こうで、ヤスさんの息が止まった。'], ['yasu', '……そうか。……岸壁に、灯りを出しとく。迎えの船が、まっすぐ着けるようにな。', { via: '電話' }]]
        ]);
        await say('ruka', '（港じゅうの人が、遅れることを知っていた。……知らなかったのは、誰？）', { label: '汐見ルカ（心の声）' });
      }), G.once('beat1b', function () { return KEYS.length - missing().length >= 11; }, async function () {
        G.setScene('lamproom', { body: true, blanket: true, haru: true, lit: true, cardTaken: true });
        await say('haru', 'ルカさん！ 局長が……！', { via: 'インターホン' });
        await n('階段を駆けあがる。千景さんの唇が、かすかに動いていた。');
        await say('chikage', '……ひとつ……。……ふたつ……。');
        await say('haru', '数えてる……。局長、何を数えてるんですか。局長。');
        await n('みっつめは、聞こえなかった。千景さんは、また深い眠りに落ちていった。');
        await say('haru', '……私、続きを数えてます。局長が、起きるまで。');
      })]),
      deduce: async function () {
        var m = missing();
        if (m.length) {
          await say('ruka', '（……まだだ。わからないことが、残っている）', { label: '汐見ルカ（心の声）' });
          await n(G.tf('【気になること】\n{0}', m.slice(0, 3).map(function (k) { return G.T('・') + G.T(ASK[k]); }).join('\n')));
          return false;
        }
        var c = await G.choose(['推理を始める（調査は終わりになる）', 'もう少し調べる']);
        return c === 0;
      },
      deduceReady: function () { return missing().length === 0; }
    });
  }

  // =================================================================== 6. NOISE (testimony)
  async function chNoise() {
    G.setTime('25:50'); G.setOnAir(true);
    G.setScene('booth', { onAir: true, time: '25:50', lampLit: true });
    await G.caption('25:50', 'THE BOOTH', 1400);
    await say('koga', 'テープが終わる。あと10分で26時、エンディングだ。', { via: 'トークバック' });
    await say('kuon', '汐見くん。巡視艇を待つまでもない。状況は明らかだ。');
    await say('kuon', '灯がともったとき、千景さんはまだ元気だった。それから25時までに上へ行けたのは、誰だ？');
    await say('kuon', '私はずっとこのブースで、君の隣にいた。古賀さんは卓の前。……真壁くんは、コーヒーを淹れると言って、しばらく席を外していたね。');
    await say('haru', 'わ、私じゃない！ 私、コーヒーを……！', { via: 'インターホン', shake: true });
    await say('kuon', 'それに、私は聞いたんだよ。階段を上がっていく足音をね。24時45分だ。間違いない。');
    if (G.st.flags.hunch === 2) {
      await say('ruka', '（ハルちゃん。……私も、いちばん最初に疑った。でも今は、そのときとは違うことを知っている）', { label: '汐見ルカ（心の声）' });
    } else if (G.st.flags.hunch === 1) {
      await say('ruka', '（私は、古賀さんを疑っていた。……ログを見るまでは）', { label: '汐見ルカ（心の声）', ref: ['log'] });
    }
    await say('ruka', '（ハルちゃんは「ごめんなさい、時計を見てなくて」と言った。ふつうは、そうだ。……この人だけが、分まで言いきる）', { label: '汐見ルカ（心の声）', ref: ['kuon_away'] });
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1600);
    await n('【ノイズを拾え】\n証言の中から嘘を選び、それとぶつかる手がかりをつきつけよう。');
    G.hintFn = function () { return { from: 'ラジオ少年', text: '灯がともったからって、灯台守がスイッチを入れたとは限りませんよね。それと、ブースの中って外の音が聞こえるんでしたっけ？' }; };
    var hint1 = G.hintFn;
    await G.phase(async function () {
      G.hintFn = hint1;
      G.setScene('booth', { onAir: true, time: '25:50', lampLit: true });
      await G.testimony({
        who: 'kuon', title: '久遠の証言　その1',
        lines: [
          { key: 'a', text: '灯がともった時、千景さんは元気だった。スイッチを入れたのは、あの人だ。' },
          { key: 'b', text: '灯がともってから25時まで、私はずっとこのブースにいた。' },
          { key: 'c', text: '24時45分ちょうどに、階段を上がっていく足音を聞いた。間違いない。' },
          { key: 'd', text: '上へ行けたのは、コーヒーで席を外していた真壁くんだけだ。' }
        ],
        need: ['a', 'c'],
        wrong: function (k, id) {
          if (k === 'b') return '……それは事実だ。私自身が見ている。ほかを当たろう。';
          if (k === 'd') return 'これは結論にすぎない。崩すなら、その前提のほうだ。';
          return 'その手がかりでは、この証言は崩れない。';
        },
        pairs: {
          a: { ok: ['switch_off', 'timer', 'koga_light', 'postcard_late', 'light2430'], run: async function (id) {
            if (id === 'switch_off') {
              await say('ruka', '灯室のスイッチは、「切」のままでした。千景さんは今夜、スイッチを入れていないんです。', { ref: ['switch_off'] });
              await say('kuon', '……では、灯はどうやってともったと言うのかね。');
              await G.presentAsk('千景さんの手でないなら、灯をともしたのは何？', ['timer'], 'それでは、灯はともせない。……灯室の壁に、何があった？');
              await say('ruka', '灯室の壁の、古い機械式タイマーです。差してあったピンは、24時30分の一本だけでした。', { ref: ['timer'] });
            } else if (id === 'timer') {
              await say('ruka', '灯をともしたのは、千景さんじゃありません。灯室の壁に、古い機械式タイマーがありました。差してあったピンは、24時30分の一本だけ。', { ref: ['timer'] });
              await say('kuon', '……ふん。千景さんが自分で仕掛けたのかもしれないだろう。');
              await G.presentAsk('千景さんが自分でタイマーを使ったはずがない。そう言える根拠は？', ['koga_light', 'postcard_late'], 'それでは、千景さんがタイマーを使わなかったとは言えない。');
            } else {
              await say('ruka', '時間ぴったりの点灯。それが、おかしいんです。', { ref: ['light2430'] });
              await say('kuon', '時間どおりに点いて、何がおかしい。千景さんがスイッチを入れた。それだけだろう。');
              await G.presentAsk('千景さんの手でないなら、灯をともしたのは何？', ['timer'], 'それでは、灯はともせない。……灯室の壁に、何があった？');
              await say('ruka', '灯室の壁の、古い機械式タイマーです。差してあったピンは、24時30分の一本だけでした。', { ref: ['timer'] });
            }
            await say('ruka', '千景さんは毎晩、心の中で数えてから、自分の手でスイッチを入れていた。だから二、三分遅れる。「遅刻点灯」は、港じゅうの楽しみでした。', { ref: ['koga_light', 'postcard_late'] });
            await say('ruka', 'それが今夜だけ、時報とぴったり同時。……点けたのは千景さんの手じゃない。タイマーです。', { ref: ['light2430'] });
            await say('ruka', '灯がともったとき、千景さんはもう倒れていた。元気な声を聞いたのは、インターホンが最後です。襲われたのは──そのあと、灯がともるまでの間。', { shake: true, ref: ['intercom'] });
            G.flag('timeBroken', true);
          } },
          c: { ok: ['booth_door'], run: async function () {
            await say('ruka', 'ありえません。ON AIRの間、ブースの防音扉は閉まっています。中にいたら、外の足音なんて聞こえない。', { ref: ['booth_door'] });
            await say('kuon', '……聞こえた、気がしただけだ。');
            await say('ruka', '気がしただけなのに、「24時45分ちょうど」なんですか。……今夜、時刻をそこまで言いきったのは、先生だけです。');
            await say('ruka', '先生。……どうして、ハルちゃんのせいにしたいんですか。', { shake: true });
          } }
        }
      });
      await say('kuon', '……だとしても、だ。あんな機械の使い方を知っているのは、技術屋だけじゃないのかね。');
      await n('ガラスの向こうで、古賀さんの手が止まった。');
      await say('ruka', '（時間が変われば、アリバイの意味も変わる。……三人の居場所を、並べなおそう）', { label: '汐見ルカ（心の声）' });
      G.hintFn = function () { return { from: '機械好き', text: '卓の記録は途切れてないし、受付のメモも書き続けてた。席を外したのがいつか、ハルちゃんと久遠先生で比べてみて。' }; };
      await G.grid({
        title: '居場所の表', go: 'この表で考える',
        lead: '【居場所の表】\n持ち場やブースにいたら○、席を外していたら×。\nハルちゃんは時刻を覚えていない。話の順番を、受付のメモと合わせよう。',
        cols: ['電話が二本続くあいだ', '灯がともる前後', 'コーヒーのころ'],
        rows: [
          { name: '古賀さん', ans: [1, 1, 1], wrong: '……古賀さんの行が、手がかりと合わない。卓の操作は、どう残っていた？' },
          { name: 'ハルちゃん', ans: [1, 1, 0], wrong: '……ハルちゃんの行が、手がかりと合わない。電話を受けていたのは誰で、コーヒーを淹れに行ったのは誰だった？' },
          { name: '久遠先生', ans: [0, 1, 1], wrong: '……久遠先生の行が、手がかりと合わない。席を立ったのは、ヤスさんの電話の少し前。戻ったのは、「灯台下暗し」さんの長電話のあと。' }
        ]
      });
      G.flag('joined', true);
      await say('ruka', '古賀さんの操作は、毎分ログに残っている。……卓から離れて、上へ行く時間はありません。', { ref: ['log'] });
      await say('koga', '……ふん。', { via: 'トークバック' });
      await say('ruka', '灯がともったあとに席を外したのは、たしかにハルちゃんだけ。先生は、そう思わせたかった。', { ref: ['haru_away'] });
      await say('ruka', 'でも本当の時間は、灯がともる前です。ハルちゃんは、ヤスさんと「灯台下暗し」さんの電話を続けて受けていた。その二本のあいだ、ずっと「お手洗い」に立っていたのは──久遠先生、あなただけです。', { ref: ['phone_memo', 'kuon_away'] });
      await say('kuon', '……馬鹿馬鹿しい。私は手洗いにいた。それだけだ。');
    });
    G.hintFn = function () { return { from: '消しゴム派', text: '鉛筆しか使わない人の袖に、インクは付きませんよね。それと、控室のごみ箱、気になりませんでした？' }; };
    await G.phase(async function () {
      await G.testimony({
        who: 'kuon', title: '久遠の証言　その2',
        lines: [
          { key: 'e', text: '腹の具合が悪くて、手洗いにこもっていただけだ。' },
          { key: 'f', text: '階段になど、一歩も近づいていない。' },
          { key: 'g', text: '袖口の汚れは、万年筆のインクだ。' },
          { key: 'h', text: '予告電話？ 私は控室で原稿を書いていた。電話などかけていない。' }
        ],
        need: ['g', 'h'],
        wrong: function (k) {
          if (k === 'e') return '手洗いに寄ったのは、本当かもしれない。……もっと、はっきりした嘘をさがそう。';
          if (k === 'f') return 'このままでは「近づいていない」を崩せない。まず、別の嘘をはがさないと。';
          return 'その手がかりでは、この証言は崩れない。';
        },
        pairs: {
          g: { ok: ['pencil', 'cuff', 'paint_gloss'], soft: { stains: '真壁くんも、古賀さんも、黒かったじゃないか。私のだけを疑うのかね。', haru_ink: 'それは真壁くんの袖の話だ。私のは、万年筆だよ。' }, run: async function (id) {
            var pencilLine = G.flag('cleanCuff') ? '先生は鉛筆しか使わない。ご自分で、そうおっしゃいました。控室の原稿も、筆箱の中も、鉛筆だけです。' : '先生は、鉛筆しか使っていない。控室の原稿も、筆箱の中も、鉛筆だけでした。';
            if (id !== 'pencil') {
              await say('ruka', 'インクは布に染みて、つやが出ない。先生の袖口の黒は、つやのある膜になっていました。……それは、インクじゃありません。', { ref: ['cuff', 'paint_gloss'] });
              await say('kuon', '言いがかりだ。私は物書きだよ。万年筆のインクくらい、袖に付くさ。');
              await say('ruka', pencilLine, { ref: ['pencil'] });
            } else {
              await say('ruka', pencilLine, { ref: ['pencil'] });
              await say('kuon', '……どこかで付いた汚れだろう。');
              await say('ruka', 'つやのある膜になっている黒は、ひとつしかありません。乾きかけの、ペンキです。', { ref: ['cuff', 'paint_gloss'] });
            }
            await n('久遠の右手が、左の袖口を隠した。');
            await say('ruka', '今夜この灯台でペンキが塗られていたのは、螺旋階段の手すりだけ。', { ref: ['paint'] });
            await say('ruka', '私も、さっき灯室へ駆けあがるときにつかんで──このとおり。', { shake: true });
            await n('ルカは、黒く汚れた手のひらを開いて見せた。');
            await say('kuon', '…………。');
            G.flag('inkBroken', true);
          } },
          f: { ok: ['paint', 'sink', 'steps_sound'], run: async function (id) {
            if (!G.flag('inkBroken')) {
              if (id === 'steps_sound') await say('kuon', '階段の音？ 千景さんが下りてきかけたのかもしれないだろう。私には関係ない。');
              else await say('kuon', 'ペンキ？ 私の手を見たまえ。汚れてなどいないだろう。');
              await say('ruka', '（……まだ崩しきれない。先に、別の嘘をはがさないと）', { label: '汐見ルカ（心の声）' });
              return false;
            }
            await say('ruka', 'その袖口のペンキが、何よりの証拠です。');
          } },
          h: { ok: ['vc', 'guest_talk'], run: async function (id) {
            if (id === 'guest_talk') {
              await say('ruka', '曲の間に控室でお会いしたとき、先生は「ラジオは切っていた」とおっしゃった。なのに、電話の言葉「灯がともる時」をご存じでした。私は「予告みたいな」としか、言っていなかったのに。', { ref: ['guest_talk'] });
              await say('kuon', '……あの程度の文句、誰でも思いつく。');
            }
            await say('ruka', '控室のごみ箱の底に、おもちゃのボイスチェンジャーが捨ててありました。', { ref: ['vc'] });
            await say('ruka', '予告電話が鳴ったとき、ハルちゃんはその電話を受けていた。古賀さんは、ガラスの向こうで卓についていた。……誰にも見られず電話をかけられたのは、控室の先生だけです。', { ref: ['call'] });
          } }
        }
      });
    });
    await say('kuon', '……証拠は、それだけか。');
    await say('kuon', '私が、千景さんを襲わなければならない理由が、どこにある。');
    await say('koga', '26時だ。エンディング、いくぞ。', { via: 'トークバック' });
    await say('ruka', '……古賀さん。マイク、上げて。');
  }

  // =================================================================== 7. ON AIR deduction
  async function chOnair() {
    G.setTime('26:00'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '26:00', lampLit: true });
    await G.caption('ON AIR推理', 'THE ENDING', 1800);
    await say('ruka', '26時になりました。『ミッドナイト・コール』、今夜のエンディングは……いつもと少し違うお話をさせてください。', { label: '汐見ルカ（ON AIR）' });
    await n('【ON AIR推理】\n生放送で事件の真相を語る、台本を組み立てよう。');
    G.hintFn = function () { return { from: '港の猫', text: '袖口の黒い汚れがつく場所って、今夜はひとつしかないんですよね。それから、千景さんがずっと握っていたものは……。' }; };
    await G.phase(async function () {
      await G.scriptBuilder('エンディング台本', [
        { label: '予告電話をかけ、千景さんを襲った人物', kind: 'choice', options: ['古賀鉄郎', '真壁ハル', '久遠宗一郎', '鳴海不動産の誰か'], ok: [2] },
        { label: '犯人が螺旋階段を上った証拠', kind: 'clue', ok: ['cuff', 'paint'] },
        { label: '犯人が千景さんを襲った理由を示すもの', kind: 'clue', ok: ['yakochu', 'novel', 'memo', 'yakochu_past'] }
      ]);
    });
    G.setScene('fogscape', { lit: true });
    await say('ruka', '今夜、24時すぎ。控室にひとりきりだった人が、携帯電話とおもちゃのボイスチェンジャーで、この番組に予告の電話をかけました。', { label: '汐見ルカ（ON AIR）', ref: ['vc', 'call'] });
    await say('ruka', 'リクエストは『灯台のブルース』。……まだ誰にも言っていなかった、次の曲です。', { label: '汐見ルカ（ON AIR）', ref: ['cue'] });
    await say('ruka', '「今夜、灯がともる時」。事件が起きるのは灯がともる時だと、私たちに思いこませるための電話でした。', { label: '汐見ルカ（ON AIR）' });
    G.setScene('stairs', {});
    await say('ruka', '曲が終わるころ、その人は「お手洗いへ」と言って席を立ち、72段の螺旋階段を上りました。', { label: '汐見ルカ（ON AIR）', ref: ['kuon_away'] });
    G.setScene('lamproom', { body: true, lit: false });
    await say('ruka', '灯室で千景さんを殴り、壁の古いタイマーを24時30分に合わせて、階段を下りた。', { label: '汐見ルカ（ON AIR）', ref: ['timer'] });
    G.setScene('booth', { onAir: true, time: '26:02', lampLit: true });
    await say('ruka', '24時30分。灯は時報とぴったり同時にともりました。私たちは千景さんが元気だと信じ、その人はブースで、私の隣に座っていた。……完璧なアリバイのはずでした。', { label: '汐見ルカ（ON AIR）', ref: ['light2430'] });
    await say('ruka', 'でも、千景さんの灯は、一度だって時間どおりにともったことがないんです。', { label: '汐見ルカ（ON AIR）', ref: ['postcard_late'] });
    await say('ruka', 'この番組を聴いている人なら、みんな知っています。……その人は、知らなかった。一度も、ちゃんと聴いたことがなかったから。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', 'そして今夜、螺旋階段の手すりは塗りたてだった。……先生。その袖口の黒は、インクじゃありません。', { label: '汐見ルカ（ON AIR）', ref: ['paint', 'cuff'] });
    G.setScene('cu_postcard', { blood: true });
    await say('ruka', '理由は、千景さんの手の中にありました。1995年、「夜光虫」というリスナーが送ってくれた物語のハガキ。', { label: '汐見ルカ（ON AIR）', ref: ['yakochu'] });
    await say('ruka', 'その一節は、先生の受賞作『潮の名前』の第三章と、一字一句同じでした。', { label: '汐見ルカ（ON AIR）', ref: ['novel'] });
    G.setScene('booth', { onAir: true, time: '26:04', lampLit: true });
    await say('ruka', 'それを書いたのは──久遠宗一郎さん。あなたです。', { label: '汐見ルカ（ON AIR）', shake: true, flash: true });
    await say('kuon', '…………。');
    await say('kuon', '……あの子は、死んだんだ。1996年の秋、海でね。');
    await say('kuon', '誰にも読まれずに消えていく物語だった。私が拾いあげなければ、あれは海の底だ。……私は、あれを生かしてやったんだよ。');
    await say('ruka', '生かした？ あの子の名前を消して、自分の名前を書いて？');
    await say('kuon', '千景さんは先週、電話でこう言った。「次の放送で、全部話します。先生の口からでもいい」と。……今夜しか、なかったんだ。おもちゃも、電話の文句も、用意してきた。');
    await say('kuon', 'それでも灯室で、もう一度だけ頼んだ。黙っていてくれと。……彼女は、あのハガキを握って、首を振った。');
    await say('kuon', '「灯がともる時、灯台守は二度と降りてこない」。……詩人だろう？ 私は最後まで、物書きでいたかったんだ。');
    await say('haru', '……降りてきます。', { via: 'インターホン' });
    await say('haru', '局長は、ちゃんと降りてきます。私、ずっと手を握ってますから。……あったかいんです。ずっと、あったかいんです。', { via: 'インターホン' });
    await n('久遠は何も言わず、両手で顔を覆った。');
  }

  // =================================================================== a fork: how the night's last minute is spent
  async function chLast() {
    G.hintFn = null; G.setTime('26:09'); G.setOnAir(true); G.setScene('booth', { onAir: true, time: '26:09', lampLit: true });
    await n('番組の終わりまで、あと少し。ガラスの向こうで、古賀さんが、指を一本立てた。……残り、1分。');
    await say('ruka', '（この夜を、どう終えよう）', { label: '汐見ルカ（心の声）' });
    if (await G.fork('mc1', '残り1分を、どう使おう。', ['夜光虫さんのハガキを、もう一枚読む', '何も流さず、無音にする']) === 0) {
      await say('ruka', '……最後に、一枚だけ、ハガキを読ませてください。1995年に届いた、ペンネーム「夜光虫」さんから。', { label: '汐見ルカ（ON AIR）' });
      SND.play('page');
      await n('ルカは、綴じたファイルを開いた。四年ぶりに、電波に乗る言葉だった。');
      await say('ruka', '「潮が名前を呼ぶ夜、少女は灯台の灯を数えた。ひとつ、ふたつ、みっつ。数え終わるまでに、あの人は帰ってくると信じて」', { label: '汐見ルカ（ON AIR）' });
      await say('ruka', 'これを書いたのは、「夜光虫」さんです。……ほかの、誰でもありません。', { label: '汐見ルカ（ON AIR）' });
      await n('久遠の肩が、小さくふるえた。顔は、上げなかった。');
      await say('haru', '局長のそばに、ラジオを置きました。……きっと、聞こえてます。', { via: 'インターホン' });
      await say('ruka', '夜光虫さん。遅くなって、ごめんなさい。', { label: '汐見ルカ（ON AIR）' });
    } else {
      await say('ruka', '古賀さん。30秒だけ、音を止めてください。');
      await say('koga', '……無音は、放送事故だぞ。', { via: 'トークバック' });
      await say('ruka', 'はい。……今夜だけ、事故にしてください。');
      await n('古賀さんは、しばらくルカを見ていた。それから、うなずいた。');
      await say('ruka', '名前を消された人と、いま眠っている人のために。……30秒だけ、何も流しません。', { label: '汐見ルカ（ON AIR）' });
      await G.wait(2600);
      await n('波の音がした。霧の奥で、どこかの船の鐘が、ひとつ鳴った。');
      await G.wait(1600);
      await n('受付の電話は、一本も鳴らなかった。……誰も、ラジオを切らなかった。');
      await say('haru', '局長の、息の音が聞こえます。……ちゃんと、聞こえます。', { via: 'インターホン' });
      await n('30秒が、過ぎた。');
    }
    await say('ruka', '……霧ヶ浦灯台FM『ミッドナイト・コール』。お相手は、汐見ルカでした。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', 'この灯台の灯は、今夜も消えません。', { label: '汐見ルカ（ON AIR）' });
    G.setOnAir(false); SND.play('onair');
    await say('koga', '…………。', { via: 'トークバック' });
    await n('古賀さんは何も言わず、卓のフェーダーを、いつもよりゆっくり下ろした。');
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd() {
    G.hintFn = null;
    G.setTime('26:12'); G.setOnAir(false);
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうから、巡視艇のサーチライトが近づいてくる。岸壁には、漁船の灯りがずらりと並んで、船を導いていた。');
    await n('千景さんは毛布にくるまれて、担架で灯台を降りていった。ハルちゃんが、最後まで手を離さなかった。');
    await say('haru', '……命は、助かるそうです。でも、いつ目を覚ますかは、わからないって……。');
    G.setScene('booth', { onAir: false, time: '26:30', lampLit: true });
    G.setTime('26:30');
    G.person('saginuma');
    await n('巡視艇には、見慣れないコートの男も乗っていた。');
    await say('saginuma', '県警の鷺沼だ。……生放送で人を名指しした？ 正気か、あんた。');
    await say('ruka', '電波に乗せた言葉は、もう消せませんから。');
    await say('saginuma', 'いいか。あんたの推理は、おれの仕事の代わりにはならん。指紋も、証言も、全部おれが取り直す。');
    await n('鷺沼は一時間かけて、灯室と控室をひとりで調べた。出てきたとき、手袋の先が黒く汚れていた。');
    await say('saginuma', '……久遠宗一郎。署まで来てもらう。理由は、おれの口から言う。ラジオの受け売りじゃなくな。');
    await n('久遠は、一度だけ灯室のほうを見上げて、それから黙って歩きだした。');
    if (G.flag('sawCar')) {
      await say('ruka', '表に停まっていた、鳴海不動産の車は？', { ref: ['!sawCar'] });
      await say('saginuma', '鳴海なら駅前の飲み屋で酔いつぶれてたよ。車は昼から置きっぱなしだそうだ。……おい、なんでおれが答えてるんだ。');
    }
    G.setScene('lamproom', { body: false, lit: true, memoTaken: true });
    await n('夜明け前。ルカはひとり、灯室に上った。');
    await n('誰もいない椅子の背に、千景さんのカーディガンが掛かっている。');
    await say('ruka', '（……ひとつ、ふたつ、みっつ）', { label: '汐見ルカ（心の声）' });
    await n('数えてみても、何を数えていたのかは、わからなかった。');
    await n('病院へ届けるものをまとめようと、千景さんの机の引き出しを開けた。封筒が、ひとつ入っていた。');
    await n('表書きには、千景さんの字で、こうあった。');
    G.fx.static = 0.6; SND.play('eerie2');
    await n('{g|「夜光虫の死は、事故ではない」}', { shake: true });
    G.fx.static = 0;
    await n('中に入っていたのは、古い新聞記事の写しが一枚。──「少女、漁船から転落」。');
    G.setScene('fogscape', { lit: true });
    await G.caption('第1話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n第2話「霧笛が三度鳴る夜」へつづく。');
  }

  G.registerEpisode({
    id: 'ep1', rev: 2, title: '第1話　午前零時の予告電話', sub: '灯台FMの生放送中、予告どおりに灯台守が倒れた', startTime: '23:30',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    forks: [{ id: 'mc1', name: '放送の、最後の1分', ways: 2 }],
    chapters: [
    { id: 'open', title: 'オープニング', fn: chOpen },
    { id: 'kyokkan', title: '曲間タイム', fn: chKyokkan },
    { id: 'light', title: '灯がともる時', fn: chLight },
    { id: 'first', title: '推理', fn: chFirst },
    { id: 'search', title: '調査', fn: chSearch },
    { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
    { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'last', title: '最後の1分', fn: chLast, fork: 'mc1' },
    { id: 'end', title: 'エピローグ', fn: chEnd }
  ]
  });
})();
