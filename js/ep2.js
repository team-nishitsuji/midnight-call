/* Midnight Call — Episode 2 「霧笛が三度鳴る夜」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    yasu: { name: '漁協のヤスさん', face: 'yasu' }, nagi: { name: '磯村凪', face: 'nagi' }, hiyama: { name: '檜山透', face: 'hiyama' },
    sengoku: { name: '千石船長', face: 'sengoku' }, isomura: { name: '磯村剛', face: 'isomura' }, saginuma: { name: '鷺沼', face: 'saginuma' }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '『ミッドナイト・コール』のDJ。今夜は港から年越しの生中継。' },
    isomura: { name: '磯村剛（61）', role: '漁協の組合長', face: 'isomura', desc: '霧ヶ浦漁協の組合長。頑固で、帳簿の数字にうるさい。' },
    nagi: { name: '磯村凪（29）', role: '食堂の店主', face: 'nagi', desc: '組合長の娘。港の食堂「なぎ」を切り盛りする。今夜は年越しそばを出している。' },
    hiyama: { name: '檜山透（44）', role: '漁協の経理', face: 'hiyama', desc: '漁協の金庫番。物腰がやわらかく、いつも革の手袋をはめている。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師・倉庫の夜番', face: 'yasu', desc: '灯台へ向かうルカに、いつも声をかける漁師。今夜は冷凍倉庫の夜番。' },
    sengoku: { name: '千石船長（66）', role: '第三海神丸の船長', face: 'sengoku', desc: '0時の汽笛を鳴らす船の船長。口数は少ないが、時計は正確。' },
    haru: { name: '真壁ハル（20）', role: '中継アシスタント', face: 'haru', desc: '中継車で録音と進行表を担当。' },
    koga: { name: '古賀鉄郎（63）', role: '技術（灯台の局から）', face: 'koga', desc: '灯台の局で中継を受けている。元・船舶通信士で、汽笛の音にくわしい。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '年越しの港の警備に来ていた。灯台の事件以来、ルカとは犬猿の仲。' }
  };
  var CLUES = {
    e2_tape: { name: '中継の録音（23:40）', cat: '記録', desc: '23:40、放送のマイクが霧笛を拾っていた。短く3回。ひび割れた、ざらついた音。', tl: [['23:40', '中継の録音に、霧笛が短く3回']] },
    e2_rule: { name: '霧笛の合図表', cat: '物', desc: '倉庫事務所の壁の決まり。\n長く1回＝作業はじめ\n短く3回＝中は無人、施錠せよ\n長く2回＝非常事態' },
    e2_cracked: { name: '割れた霧笛', cat: '証言', desc: '冷凍倉庫の霧笛は去年の嵐で割れ、ざらついた音で鳴る。船の汽笛とはすぐ聞き分けられる（古賀の話）。' },
    e2_weather: { name: '今夜の気温', cat: '記録', desc: '23:45の放送で読んだ気象情報。霧ヶ浦の気温はプラス2度。霜はおりていない。', tl: [['23:45', '気象情報：気温プラス2度、霜はおりていない']] },
    e2_horn0: { name: '0時の汽笛', cat: '記録', desc: '0:00ちょうど、港じゅうの船が長い汽笛を鳴らした。第三海神丸の汽笛は檜山が鳴らした（大勢が見ている）。', tl: [['24:00', '港じゅうの船が汽笛。檜山が第三海神丸で鳴らす']] },
    e2_isomura: { name: '組合長の行き先', cat: '証言', desc: '23:20、組合長は「倉庫で帳簿を確かめてくる。檜山に見せる前にな」と言って食堂を出た（ルカも聞いた）。', tl: [['23:20', '組合長が「倉庫で帳簿を確かめてくる」と食堂を出る']] },
    e2_hiyama_seen: { name: '桟橋の檜山', cat: '証言', desc: '放送の前、ルカは桟橋で檜山とすれ違った。「船の準備に行く」と言っていた。', tl: false },
    e2_body: { name: '組合長の遺体', cat: '物', desc: '冷凍庫の中、扉にもたれて座っていた。体は冷えきり、髪も服も霜で真っ白だ。' },
    e2_wound: { name: '頭の傷', cat: '物', desc: '組合長の後頭部に殴られた傷。血は凍っている。殴られて気を失い、そのあと冷凍庫で目をさましたらしい。' },
    e2_frost3: { name: '扉の霜の「3」', cat: '物', desc: '冷凍庫の扉の内側、霜に指で書いた「3」。組合長が最後に残したもの。' },
    e2_door: { name: '冷凍庫の扉', cat: '物', desc: '古い型で、内側には取っ手がない。外から南京錠をかけると、中からは絶対に開かない。分厚い扉と送風機の音で、中の声も外には届かない。' },
    e2_thermo: { name: '冷凍庫の温度計', cat: '物', desc: '冷凍庫の中はマイナス25度。大きな送風機が、冷たい風を吹きつけている。ここにいれば、服にも髪にもすぐ白い霜がつき、体はみるみる冷える。' },
    e2_ledger: { name: '組合長の手帳', cat: '物', desc: '遺体の胸ポケット。「檜山　帳簿　1200万　合わない」と書かれている。' },
    e2_lever: { name: '霧笛のレバー', cat: '物', desc: '事務所の壁の、霧笛を鳴らすレバー。握りの霜に、革の手袋の細かい型が押しついている。' },
    e2_cotton: { name: '壁の軍手', cat: '物', desc: '事務所の壁に、漁師たちの軍手が掛けてある。倉庫で働く人は、みな綿の軍手を使う。' },
    e2_yasu: { name: 'ヤスさんの証言', cat: '証言', desc: '倉庫の霧笛が短く3回鳴ったので、煙草を一本吸ってから、冷凍庫の扉に南京錠をかけた。合図が鳴れば中は確認済み。だから扉は開けなかった。', tl: false },
    e2_book: { name: '施錠簿', cat: '記録', desc: '事務所の窓ぎわに下がった帳面。鍵をかけたら必ず書く決まり。今夜の欄に、ヤスさんの字で「23:50　施錠」。', tl: [['23:50', '施錠簿：冷凍庫に南京錠']] },
    e2_captain: { name: '第三海神丸の航海日誌', cat: '記録', desc: '千石船長の字で「23:47　檜山、乗船」。人が乗れば必ず書く。乗ってきた檜山は、ひどく息を切らしていたという。', tl: [['23:47', '航海日誌：檜山が第三海神丸に乗船']] },
    e2_coat: { name: '檜山の肩の霜', cat: '証言', desc: '乗ってきた檜山のコートの肩が、白く霜をかぶっていた（千石船長の話）。' },
    e2_gloves: { name: '檜山の革手袋', cat: '物', desc: '檜山はいつも黒い革の手袋をはめている。今夜の港で革手袋なのは、檜山だけ。' },
    e2_nagi: { name: '凪の証言', cat: '証言', desc: '凪は夕方からずっと、食堂で年越しそばを出していた（客が大勢いた）。父は「帳簿が合わない」と何日も悩んでいた。', tl: false },
    e2_saginuma: { name: '鷺沼の見立て', cat: '証言', desc: '「この冷え方なら、冷凍庫に入れられたのは23時半ごろだ」（鷺沼の話）。', tl: [['23:30', '鷺沼の見立て：冷凍庫に入れられたのは23時半ごろ']] },
    e2_log: { name: '中継の進行表', cat: '記録', desc: 'ハルの書いた進行表。23:40「ハガキ読み中、霧笛3回入る」。23:45 気象情報。0:00 汽笛・年越し。', tl: false }
  };

  function radio(who, text) { return say(who, text, { via: '中継回線' }); }
  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }

  // =================================================================== 1. THE PIER
  async function chOpen() {
    G.setTime('23:20'); G.setOnAir(false);
    G.setScene('boat', { captain: false });
    await G.caption('1999年12月31日（金）　23:20', 'NEW YEAR\'S EVE', 2400);
    await n('大みそかの霧ヶ浦港。年が変わる瞬間、港じゅうの船がいっせいに汽笛を鳴らす。');
    await n('霧ヶ浦灯台FMは今夜、その瞬間を港から生中継する。');
    G.person('ruka'); G.person('haru'); G.person('koga');
    var met = {};
    await G.walk({
      scene: 'pier', worldW: 560, start: 90,
      state: { npcs: [{ x: 196, look: 'isomura', dir: 1 }, { x: 292, look: 'yasu' }, { x: 430, look: 'hiyama' }] },
      prompt: '桟橋を歩こう（タップ、またはキーボードの ←→ と Enter）。\n食堂の組合長にあいさつしてから、中継車に入ろう。',
      spots: [
        { id: 'isomura', x: 184, face: 1, r: [190, 78, 12, 26], mark: [196, 76], hidden: function () { return met.isomura; }, run: async function () {
          G.person('isomura'); G.person('nagi');
          await say('isomura', 'おう、灯台のお嬢さんか。今夜は港を頼んだぞ。');
          await say('ruka', '組合長、どちらへ？ もうすぐ年越しそばの時間ですよ。');
          await say('isomura', '倉庫で帳簿を確かめてくる。……檜山に見せる前にな。すぐ戻る。');
          await n('組合長は、冷凍倉庫のほうへ歩いていった。');
          await say('nagi', 'もう、父さんったら。そば、のびちゃうよ！', { label: '磯村凪（食堂から）' });
          await say('isomura', 'おれの分は、葱を多めにな！', { label: '磯村剛（霧の中から）' });
          await n('凪さんは笑って、のれんの奥に消えた。湯気と、出汁のにおいがした。');
          met.isomura = true; G.clue('e2_isomura');
          G.sceneState.npcs = G.sceneState.npcs.filter(function (x) { return x.look !== 'isomura'; });
        } },
        { id: 'yasu', x: 280, face: 1, r: [286, 78, 12, 26], mark: [292, 76], run: async function () {
          await say('yasu', 'よう、ルカちゃん。今夜はおれが冷凍倉庫の夜番だ。');
          await say('yasu', '倉庫の霧笛、聞いたことあるか？ 去年の嵐で割れちまってよ、ビャアッて、ひでえ声で鳴るんだ。');
          G.flag('heardCracked', true);
        } },
        { id: 'hiyama', x: 418, face: 1, r: [424, 78, 12, 26], mark: [430, 76], hidden: function () { return met.hiyama; }, run: async function () {
          G.person('hiyama');
          await say('hiyama', 'これは汐見さん。中継、楽しみにしていますよ。');
          await n('黒い革の手袋をはめた手で、檜山は帽子のつばに触れた。');
          await say('hiyama', '私は船の準備に行かないと。0時の汽笛は、毎年私が鳴らす決まりでね。');
          met.hiyama = true; G.clue('e2_hiyama_seen');
        } },
        { id: 'boat', x: 480, face: 1, r: [486, 60, 60, 40], mark: [530, 66], run: async function () {
          await n('第三海神丸。0時の汽笛を鳴らす船だ。操舵室に、千石船長の白いひげが見える。');
        } },
        { id: 'van', x: 50, face: -1, exit: true, r: [14, 70, 64, 30], mark: [40, 76], run: async function () {
          if (!met.isomura) { await say('haru', 'ルカさん！ 中継の前に、食堂の組合長にあいさつしておいてって、古賀さんが。', { label: '真壁ハル（中継車から）' }); return 'stay'; }
          SND.play('door');
          await n('中継車に乗りこむ。放送まで、あと少し。');
        } }
      ]
    });
  }

  // =================================================================== 2. ON AIR FROM THE PIER
  async function chOnair1() {
    G.setTime('23:30'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('van', { playing: true });
    await radio('koga', '回線よし。……いけ、ルカ。');
    await onair('こんばんは。大みそかの『ミッドナイト・コール』、今夜は霧ヶ浦港から生中継でお届けします。お相手は汐見ルカです。');
    await onair('あと30分で1999年が終わります。0時になったら、港の船がいっせいに汽笛を鳴らしますよ。');
    G.setTime('23:40'); G.patchScene({});
    await onair('ハガキを読みましょう。ペンネーム「港の猫」さん。「今年もいろいろありましたが──」');
    SND.play('crackhorn'); await G.wait(700); SND.play('crackhorn'); await G.wait(700); SND.play('crackhorn'); await G.wait(500);
    G.setScene('pier', { camX: 220, rx: 60, hornBlast: true, npcs: [] });
    await n('霧の奥で、霧笛が鳴った。短く、三回。ざらついた、割れた音。');
    G.setScene('van', { playing: true });
    await radio('koga', '……今のは冷凍倉庫の霧笛だな。割れた声ですぐわかる。');
    await radio('koga', '短く3回は「中は無人、施錠せよ」の合図だ。夜番に、鍵をかけろって知らせてるんだよ。');
    G.clue('e2_tape'); G.clue('e2_cracked');
    await onair('……港の皆さんにはおなじみの音だそうです。続きを読みますね。');
    G.setTime('23:45');
    await onair('ここで気象情報。霧ヶ浦の現在の気温はプラス2度。霧は濃いですが、霜はおりていません。足もとに気をつけて。');
    G.clue('e2_weather');
    G.setTime('23:59');
    await say('haru', 'ルカさん、あと1分です！');
    await onair('カウントダウンいきますよ。10、9、8……3、2、1──');
    G.setTime('24:00'); SND.play('horn'); G.flash();
    G.setScene('boat', { horn: true, hiyama: true });
    await n('港じゅうの船が、長い汽笛を鳴らした。第三海神丸の甲板で、檜山が汽笛のひもを引いている。');
    G.clue('e2_horn0');
    G.setScene('van', { playing: true });
    await onair('あけまして、おめでとうございます！ 2000年です。');
    await n('汽笛が、ひとつ、またひとつと消えていく。最後の一隻が鳴りやむと、港は、さっきより静かになった。');
    G.setTime('24:15');
    await n('それから、しばらくたって。中継車の扉を叩く音がした。');
    await say('nagi', 'ルカさん……父さん、見なかった？ そば、のびちゃって。倉庫から戻ってこないの。');
    await say('nagi', 'いつもは、汽笛が鳴ったら一番に帰ってきて、「おめでとう」って言うのに。……葱、もう切っちゃったのに。');
    await say('ruka', '……一緒に見に行きましょう。ハルちゃん、しばらく曲でつないで。');
    G.song('年越しメドレー', 0);
    await say('haru', 'まかせてください！');
    G.songOff();
  }

  // =================================================================== 3. DISCOVERY
  async function chFound() {
    G.setTime('24:20'); G.setOnAir(true);
    await G.walk({
      scene: 'pier', worldW: 560, start: 60, state: { npcs: [{ x: 300, look: 'yasu' }] },
      prompt: '冷凍倉庫へ向かおう。',
      spots: [
        { id: 'wh', x: 300, face: 1, exit: true, r: [220, 36, 120, 64], mark: [262, 70], run: async function () {
          await say('yasu', 'どうした、凪ちゃん。組合長？ ……倉庫にはいねえよ。「無人」の合図が鳴ったから、おれが鍵をかけたんだ。');
          await say('nagi', 'でも、父さん「倉庫に行く」って……！');
          await say('ruka', 'ヤスさん。開けてください。今すぐ。');
        } }
      ]
    });
    G.setScene('office', { leverDown: false });
    await n('倉庫の事務所。灯りはついたまま。机の上には、開いたままの帳簿。');
    SND.play('door');
    G.setScene('freezer', { body: true, frost3: false, breath: true });
    G.flash('purple'); SND.play('heart'); G.shake();
    await n('冷凍庫の扉が開いた。白い冷気の向こうに──');
    await n('組合長が、扉にもたれて座っていた。');
    await say('nagi', '父さん……！ 父さん！', { sfx: 'scream', shake: true });
    await n('髪も服も、霜で真っ白だ。後頭部には、凍った血がこびりついている。');
    await say('yasu', 'う、うそだろ……おれが、鍵を……。');
    await n('ヤスさんの手から、鍵の束が落ちた。誰も、拾わなかった。');
    await G.mood('霜の中に、二人が立ちつくしている。', [
      ['凪さんのそばへ行く', [null, '凪さんは、父親の手を両手で包んでいた。温めれば、まだ間に合うみたいに。'], ['nagi', '……冷たいよ。ねえ、父さん。こんなに冷たい。'], [null, 'ルカは自分のコートを脱いで、凪さんの肩にかけた。']],
      ['ヤスさんのそばへ行く', ['yasu', '……おれ、扉の前で煙草を吸ったんだ。すぐそこで。'], ['yasu', '何か聞こえなかったか、ずっと考えてる。……何も聞こえなかった。何も。'], [null, 'ルカは、かける言葉を見つけられなかった。']],
      ['落ちた鍵を拾う', [null, '鍵は、氷のように冷たかった。使いこまれて、角がすっかり丸くなっている。'], ['yasu', '……捨ててくれ。そんなもん。'], ['ruka', '預かっておきます。……ちゃんと、わかるまで。']]
    ]);
    G.setTime('24:40');
    G.person('saginuma');
    await say('saginuma', 'どいてくれ。県警の鷺沼だ。港の警備に来ていた。');
    await say('saginuma', '……また、あんたか。汐見ルカ。');
    await n('鷺沼は遺体に触れ、顔をしかめた。');
    await say('saginuma', '体が芯まで冷えきっている。殴られて、ここに入れられたのは……23時半ごろだな。');
    G.clue('e2_saginuma');
    await say('saginuma', 'それで、この扉に鍵をかけたのは？');
    await say('yasu', '……おれだ。合図が鳴って、煙草を一本吸って。それから、いつもどおりに。');
    await say('saginuma', 'じゃあ話は早い。殴って放りこみ、鍵をかけて、凍え死にさせた。そういうことだろう。');
    await say('yasu', 'ち、違う！ 中に人がいるなんて、知らなかったんだ！', { shake: true });
    SND.play('step');
    await say('hiyama', '何の騒ぎです……組合長！ なんてことだ……。', {});
    await think('（……待って。ヤスさんが鍵をかけたのは、あの霧笛があったから）');
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('24:45');
    G.setScene('office', { leverDown: false });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '港の猫', text: '倉庫の霧笛って、夜番の人への合図なんですよね？ それと、殴られて気を失った人は、自分で何かできるのかな。' }; };
    if (!G.hasClue('e2_rule')) {
      await n('事務所の壁に、霧笛の合図の決まりが貼ってある。');
      G.clue('e2_rule');
    }
    if (!G.hasClue('e2_yasu')) {
      await say('yasu', '合図が鳴ったら、中は確認済みってことなんだ。だから扉は開けねえ。何十年も、そうしてきた……。');
      G.clue('e2_yasu');
    }
    if (!G.hasClue('e2_wound')) {
      await n('組合長の後頭部には、殴られた傷があった。');
      G.clue('e2_wound');
    }
    await G.phase(async function () {
      await say('saginuma', '中に人がいると知っていて、鍵をかけた。それ以外に何がある。');
      await G.presentAsk('ヤスさんが、中を確かめずに鍵をかけた理由を示すものは？', ['e2_rule', 'e2_yasu'], 'それでは、ヤスさんが扉を開けなかった理由にならない。……あの霧笛には、どんな決まりがあった？');
      await say('ruka', '短く3回は「中は無人、施錠せよ」。ヤスさんは、決まりどおりに鍵をかけただけです。');
      await say('saginuma', 'なら、その合図は組合長が自分で鳴らしたんだろう。戸締まりをして、帰るつもりでな。');
      await say('ruka', '組合長は頭を殴られ、気を失っていた。霧笛のレバーは事務所の壁、冷凍庫の外です。自分で鳴らせたはずがない。');
      await G.askChoice('霧笛を鳴らした誰かは、何のためにそうしたのか？', ['船に知らせるため', 'ヤスさんに外から鍵をかけさせるため', '組合長を呼び出すため'], 1, '……違う。あの合図が、実際に何を引き起こしたかを考えよう。');
      await say('ruka', '犯人は組合長を殴って冷凍庫に入れ、霧笛で「無人」の合図を鳴らした。……何も知らないヤスさんに、鍵をかけさせるために。', { shake: true, flash: true });
    });
    await say('saginuma', '……人に鍵をかけさせた、だと？');
    await say('saginuma', 'いいだろう。応援が来るのは夜明けだ。それまでに、その「誰か」を見せてみろ。');
    await say('saginuma', '……中継車の音楽は、いつまで続く。');
    await say('ruka', '真壁さんが、ありったけのレコードをつないでくれています。それが終わるまでに。');
  }

  // =================================================================== 5. INVESTIGATION (walk the pier)
  var KEYS = ['e2_rule', 'e2_yasu', 'e2_book', 'e2_lever', 'e2_cotton', 'e2_gloves', 'e2_captain', 'e2_coat', 'e2_ledger', 'e2_frost3', 'e2_thermo', 'e2_wound'];
  var WHERE = { e2_rule: '冷凍倉庫', e2_yasu: '冷凍倉庫の前', e2_book: '冷凍倉庫', e2_lever: '冷凍倉庫', e2_cotton: '冷凍倉庫', e2_gloves: '第三海神丸', e2_captain: '第三海神丸', e2_coat: '第三海神丸', e2_ledger: '冷凍倉庫', e2_frost3: '冷凍倉庫', e2_thermo: '冷凍倉庫', e2_wound: '冷凍倉庫' };
  var HINTS = {
    e2_lever: { from: '機械好き', text: '霧笛のレバー、霜がついてたら、握った手の跡が残りそうですよね。' },
    e2_cotton: { from: '漁協のおかみ', text: '倉庫で働く人の手袋って、だいたい決まってるのよ。事務所の壁を見てごらん。' },
    e2_gloves: { from: 'ラジオ少年', text: '冬の港で、手袋をしてない人はいませんよね。どんな手袋かな？' },
    e2_captain: { from: '夜の釣り人', text: '船長さんは時計に正確な人だって、港じゃ有名ですよ。' },
    e2_coat: { from: '夜の釣り人', text: '船長さん、乗ってきた人の様子もよく見てそう。' },
    e2_ledger: { from: '文房具屋', text: '組合長さん、胸ポケットにいつも手帳を入れてましたよね。' },
    e2_frost3: { from: '雪国育ち', text: '冷凍庫の扉の内側、霜に何か残ってたりしませんか？' },
    e2_thermo: { from: '冷凍屋の息子', text: '冷凍庫の中って何度なんだろう。外とは全然違いますよね。' },
    e2_rule: { from: '港の猫', text: '倉庫の霧笛の決まり、どこかに書いてあるんですか？' },
    e2_yasu: { from: '漁協のヤス', text: 'おれの話も、ちゃんと聞いてくれよな……。' },
    e2_book: { from: '几帳面な船乗り', text: '鍵をかけたら、どこかに書いておく決まりがあるんじゃないかな。事務所の窓のあたりとか。' },
    e2_wound: { from: '港の猫', text: '組合長さんの体を、もう一度よく見てあげてください。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function hiyamaTopics() {
    return [
      { t: '今夜、どこにいたか', run: async function () {
        await say('hiyama', '放送が始まるころには、もう船にいましたよ。汽笛の準備がありますからね。千石船長に聞いてもらえばわかる。');
      } },
      { t: '組合長とのこと', run: async function () {
        await say('hiyama', '二十年の付き合いです。……組合長がいなければ、私は今ごろ路頭に迷っていた。');
      } },
      { t: 'その手袋', run: async function () {
        await say('hiyama', 'これですか。冷え性でね。一年じゅう、革の手袋が手放せないんです。');
        await n('漁師たちの軍手とはちがう、黒い革の手袋だ。');
        G.clue('e2_gloves');
      } },
      { t: '三回鳴った霧笛', run: async function () {
        await say('hiyama', '船の上で聞きましたよ。どこの霧笛かまでは、わかりませんがね。');
      } }
    ];
  }
  function sengokuTopics() {
    return [
      { t: '檜山さんが船に来た時間', run: async function () {
        await say('sengoku', '待っとれ。……ほれ、航海日誌だ。「23:47　檜山、乗船」。人が乗れば書く。四十年、そうしてきた。');
        await say('sengoku', '書かんことも、覚えとる。駆けてきたらしくてな、ひどく息を切らしとった。');
        G.clue('e2_captain');
      } },
      { t: 'そのときの様子', run: async function () {
        await say('sengoku', '妙なことに、コートの肩が真っ白だった。霜をかぶったみたいにな。');
        await say('sengoku', '今夜はそんなに冷えちゃおらん。どこで、あんな霜をつけてきたんだか。');
        G.clue('e2_coat');
      } },
      { t: '0時の汽笛', run: async function () {
        await say('sengoku', '汽笛のひもは、毎年檜山が引く。今年もそうだ。');
      } }
    ];
  }
  function yasuTopics() {
    return [
      { t: '鍵をかけたときのこと', run: async function () {
        await say('yasu', '霧笛が短く3回鳴って……いつもみたいに煙草を一本吸って、それから南京錠をかけた。何時かなんて、いちいち見ちゃいねえよ。書くのは施錠簿だ。事務所に下がってる。');
        await say('yasu', '合図が鳴ったら、中は確認済みってことなんだ。だから扉は開けねえ。何十年も、そうしてきた……。');
        G.clue('e2_yasu');
      } },
      { t: '霧笛を鳴らした人', run: async function () {
        await say('yasu', '見てねえ。おれが来たとき、事務所にはもう誰もいなかった。灯りはついてたがな。');
      } },
      { t: '割れた霧笛', run: async function () {
        await say('yasu', '去年の嵐で割れちまった。ビャアッて鳴るから、船の汽笛とはまちがえようがねえ。');
        G.clue('e2_cracked');
      } }
    ];
  }
  function nagiTopics() {
    return [
      { t: '組合長が出ていったときのこと', run: async function () {
        await say('nagi', '放送の始まる前。ルカさんも、いたでしょ。「倉庫で帳簿を確かめる、檜山に見せる前に」って。');
        await say('nagi', 'ここ何日も「帳簿が合わない」って、夜中まで電卓を叩いてた……。');
        G.clue('e2_nagi');
      } },
      { t: '凪さんはずっとここに？', run: async function () {
        await say('nagi', '夕方から、ずっとこのカウンター。大みそかだもの、手を止めるひまなんてなかった。お客さん、みんな見てるよ。');
      } }
    ];
  }
  async function talkMenu(who, topics) {
    var heard = G.st.flags['heard_' + who] || {};
    for (;;) {
      var vis = topics();
      var opts = vis.map(function (x) { return { text: x.t, cls: heard[x.t] ? 'done' : '', tag: heard[x.t] ? '済' : '' }; });
      opts.push({ text: 'もどる', cls: vis.every(function (x) { return heard[x.t]; }) ? 'back attn' : 'back' });
      G.prompt(G.tf('{0}に、何を聞く？', G.T(G.CHARS[who].name)));
      var c = await G.choose(opts);
      if (c === vis.length) break;
      heard[vis[c].t] = true; G.st.flags['heard_' + who] = heard;
      await vis[c].run();
    }
  }

  var warehouse = {
    office: { name: '倉庫の事務所', scene: 'office', state: function () { return { leverDown: false }; }, spots: function () {
      return [
        { id: 'chart', r: [6, 6, 44, 38], mark: [28, 10], run: async function () {
          await n('霧笛の合図表。\n長く1回＝作業はじめ\n短く3回＝中は無人、施錠せよ\n長く2回＝非常事態');
          G.clue('e2_rule');
        } },
        { id: 'lever', r: [58, 12, 20, 34], mark: [68, 18], run: async function () {
          G.setScene('cu_lever', {});
          await n('霧笛のレバー。壁一枚むこうは冷凍庫だ。冷えきった握りに、うっすら霜がついている。');
          await n('その霜に、細かい格子の型が押しついていた。……革の手袋の、しぼの跡だ。');
          G.clue('e2_lever');
          G.setScene('office', { leverDown: false });
        } },
        { id: 'gloves', r: [82, 12, 30, 16], mark: [96, 16], run: async function () {
          await n('壁のフックに、使いこんだ綿の軍手が並んでいる。');
          await say('yasu', '倉庫で働くもんは、みんな軍手だ。革なんか、すぐ凍ってひび割れちまう。', { label: '漁協のヤスさん（戸口から）' });
          G.clue('e2_cotton');
        } },
        { id: 'ledger', r: [20, 78, 40, 24], mark: [40, 82], run: async function () {
          await n('開いたままの帳簿。数字のいくつかに、赤鉛筆で印がついている。');
          await think('（組合長は、ここで帳簿を確かめていた。そこへ、誰かが来た）');
        } },
        { id: 'window', r: [116, 6, 40, 66], mark: [136, 20], run: async function () {
          await n('窓ぎわに、ひもで下げた帳面。表紙に「施錠簿」とある。');
          await n('今夜の欄には、ヤスさんの太い字。「23:50　施錠」。その下は、まだ空いている。');
          G.clue('e2_book');
          await n('窓の向こうに、冷凍庫の扉。外から南京錠がかかる造りだ。');
        } }
      ];
    } },
    freezer: { name: '冷凍庫の中', scene: 'freezer', state: function () { return { body: true, frost3: G.isSeen('freezer', 'door') || G.hasClue('e2_frost3'), breath: true }; }, spots: function () {
      return [
        { id: 'body', r: [60, 64, 40, 36], mark: [80, 70], run: async function () {
          await n('組合長は、扉にもたれて座っている。片手を扉にのばしたまま、動かなくなっていた。');
          G.clue('e2_body');
          await n('後頭部に、殴られた傷。血は凍っている。');
          G.clue('e2_wound');
        } },
        { id: 'pocket', r: [70, 80, 22, 12], mark: [80, 86], run: async function () {
          G.setScene('cu_notebook', {});
          await n('胸ポケットに、手帳。最後のページに、組合長の太い字。');
          await n('「檜山　帳簿　1200万　合わない」');
          G.clue('e2_ledger');
          await n('……その下に、もう一行。かすれた字で。\n「96年秋の事故のこと、千景さんに話しておけば」');
          G.flag('isoNote', true);
          G.setScene('freezer', warehouse.freezer.state());
        } },
        { id: 'door', r: [56, 14, 48, 50], mark: [80, 24], run: async function () {
          G.patchScene({ frost3: true });
          await n('扉の内側。霜の上に、指でなぞった跡がある。──「3」。');
          await think('（組合長は目をさまして、閉じこめられたと気づいた。そして……「3」）');
          G.clue('e2_frost3');
          await n('扉の内側には、取っ手がない。外から鍵をかけられたら、中からは開けられない。扉は分厚く、どれだけ叩いても、外には聞こえないだろう。');
          G.clue('e2_door');
        } },
        { id: 'thermo', r: [106, 16, 12, 24], mark: [112, 20], run: async function () {
          await n('温度計はマイナス25度。天井の送風機が、うなりながら冷たい風を吹きつける。髪にも袖にも、たちまち霜がついた。');
          G.clue('e2_thermo');
        } }
      ];
    } }
  };

  async function chSearch() {
    G.setTime('24:50'); G.setOnAir(true);
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n桟橋を歩いて、建物や人をタップしよう。建物の中では、光っている所を調べる。\n手がかりが揃ったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: '港の猫', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    await G.walk({
      scene: 'pier', worldW: 560, start: 300, nav: true,
      state: { npcs: [{ x: 292, look: 'yasu' }, { x: 520, look: 'hiyama' }, { x: 340, look: 'saginuma' }] },
      prompt: '〔霧ヶ浦港・桟橋〕\n行きたい所をタップしよう。建物の扉や人を調べられる。',
      deduce: async function () {
        var m = missing();
        if (m.length) {
          var places = []; m.forEach(function (k) { if (places.indexOf(WHERE[k]) < 0) places.push(WHERE[k]); });
          await think('（……まだ、何かが足りない気がする）');
          await n(G.tf('まだ調べ足りない場所：{0}', places.map(G.T).join(G.T('、'))));
          return false;
        }
        var c = await G.choose(['推理を始める（調査は終わりになる）', 'もう少し調べる']);
        return c === 0;
      },
      deduceReady: function () { return missing().length === 0; },
      beat: G.once('beat2', function () { return KEYS.length - missing().length >= 7; }, async function () {
        G.setScene('diner', {});
        await say('nagi', 'ルカさん。ヤスさんも。……入って。体、冷えたでしょう。');
        await n('食堂の客は、もう帰っていた。カウンターに、年越しそばがふたつ。すっかりのびて、つゆを吸いきっている。');
        await say('nagi', '捨てられなくて。……食べてくれる？ 葱、多いけど。');
        await G.mood('のびたそばから、かすかに湯気が立っている。', [
          ['ひと口すすって、「おいしい」と言う', ['nagi', '嘘ばっかり。……父さんもね、いっつもそう言ったの。のびてても、「うまい」って。'], [null, '凪さんは、少しだけ笑った。']],
          ['黙って、最後まで食べる', [null, 'つゆの一滴まで飲んで、箸を置いた。'], ['nagi', '……ありがとう。']],
          ['「凪さんも、食べてください」', ['nagi', '……そうだね。年、越さなきゃね。'], [null, '凪さんは葱だけをすくって、長いことかんでいた。']]
        ]);
        await n('ヤスさんは、箸をとらなかった。どんぶりを両手で持ったまま、じっと下を見ていた。');
        await say('yasu', '……組合長はよ、合図は絶対に守れって、おれに教えた人なんだ。守れば、誰も死なねえって。');
      }),
      spots: [
        { id: 'van', x: 50, face: -1, r: [14, 70, 64, 30], mark: [40, 76], run: async function () {
          G.setScene('van', { playing: true });
          await say('haru', 'ルカさん……。録音、全部回ってます。進行表もつけてます。');
          await n('ハルの進行表。「23:40 ハガキ読み中、霧笛3回入る」「23:45 気象情報」「0:00 汽笛・年越し」');
          G.clue('e2_log');
          await radio('koga', '倉庫の霧笛は割れてるから、船の汽笛とは聞きまちがえようがない。録音を何度聴いても同じだ。あの三回は、倉庫のだよ。');
          G.clue('e2_cracked');
        } },
        { id: 'diner', x: 160, face: 1, r: [150, 62, 24, 38], mark: [160, 70], run: async function () {
          G.setScene('diner', {});
          await talkMenu('nagi', nagiTopics);
        } },
        { id: 'yasu', x: 280, face: 1, r: [286, 78, 12, 26], mark: [292, 76], run: async function () { await talkMenu('yasu', yasuTopics); } },
        { id: 'sagi', x: 330, face: 1, r: [334, 78, 12, 26], mark: [340, 76], run: async function () {
          await say('saginuma', '検視の先生が来るのは夜明けだ。……あれだけ冷えてるんだ、入れられたのは23時半ごろ。おれの見立ては変わらんぞ。');
          await think('（マイナス25度の風を浴びつづければ、体はあっという間に冷える。もっとあとの時刻かもしれない）');
        } },
        { id: 'warehouse', x: 318, face: 1, r: [308, 58, 24, 42], mark: [318, 66], run: async function () {
          SND.play('door');
          await G.explore({ locs: warehouse, start: 'office', leave: true });
        } },
        { id: 'boat', x: 492, face: 1, r: [486, 60, 60, 40], mark: [530, 66], run: async function () {
          G.setScene('boat', { captain: true, hiyama: true });
          for (;;) {
            G.prompt('〔第三海神丸〕\n誰に話を聞く？');
            var c = await G.choose(['千石船長に話を聞く', '檜山さんに話を聞く', { text: '桟橋にもどる', cls: 'back' }]);
            if (c === 0) await talkMenu('sengoku', sengokuTopics);
            else if (c === 1) await talkMenu('hiyama', hiyamaTopics);
            else break;
          }
        } }
      ]
    });
  }

  // =================================================================== 6. NOISE
  async function chNoise() {
    G.setTime('25:30'); G.setOnAir(true);
    G.setScene('freezer', { body: true, frost3: true, breath: true });
    await G.caption('25:30', 'THE DOOR', 1300);
    await say('saginuma', '扉の霜の「3」か。……第三海神丸の「3」だろう。千石船長の船だ。船長を引っぱるか。');
    await say('yasu', 'ま、待ってくれよ。3時の「3」じゃねえのか。やられた時刻を残したんだ。');
    await say('nagi', '……父さんのことだもの。帳簿の数字かもしれない。最後まで、そればっかりだったから。');
    await think('（読み方は、ひとつじゃない。……思いこみで決めたら、また誰かが犯人にされる）');
    await G.caption('「3」を読む', 'READ THE MARK', 1500);
    await n('【「3」を読む】\n成り立たない読み方を、手がかりでひとつずつ消していこう。最後に残ったものが、組合長の伝えたかったことだ。');
    G.hintFn = function () { return { from: '雪国育ち', text: '後ろから殴られた人は、相手の顔を見ていませんよね。それに、もう手帳に書いてあることを、もう一度書くでしょうか。' }; };
    await G.phase(async function () {
      G.setScene('freezer', { body: true, frost3: true, breath: true });
      await G.testimony({
        who: 'saginuma', title: '扉の「3」',
        lead: '【「3」を読む】\n成り立たない読み方を選び、手がかりで消そう。',
        ask: '「{0}」\nこの読み方が成り立たない、と言える手がかりは？', attack: 'この読み方を消す', back: 'ほかの読み方を見る', broken: 'この読み方は、もう消した。',
        lines: [
          { key: 'a', who: 'saginuma', text: '第三海神丸の「3」。犯人は船の人間だと書いた。' },
          { key: 'b', who: 'yasu', text: '3時の「3」。やられた時刻を書いた。' },
          { key: 'c', who: 'nagi', text: '帳簿の「3」。合わない数字のことを書いた。' },
          { key: 'd', who: 'ruka', text: '霧笛3回の「3」。聞こえた合図のことを書いた。' }
        ],
        need: ['a', 'b', 'c'],
        wrong: function (k) { if (k === 'd') return '……いや、この読み方は崩れない。消すのは、ほかの三つだ。'; return 'その手がかりでは、この読み方は消せない。'; },
        pairs: {
          a: { ok: ['e2_wound'], soft: { e2_captain: '船長が自分でそう言っただけだろう。疑いが晴れたことにはならん。', e2_body: '倒れていた場所はわかった。だが、相手が誰かを知っていたかどうかは別の話だ。', e2_horn0: '0時に船にいたからといって、23時半にもいたとはかぎらん。' }, run: async function () {
            await say('ruka', '傷は後頭部です。組合長は後ろから殴られて、そのまま気を失った。相手の顔も、どこの船の人かも、見ていません。');
            await say('saginuma', '……見ていない相手のことは、書けないか。');
          } },
          b: { ok: ['e2_yasu', 'e2_saginuma', 'e2_tape'], run: async function () {
            await say('ruka', '組合長が閉じこめられたのは、年が明ける前です。ヤスさんが鍵をかけたあとに、港じゅうの汽笛が鳴った。3時は、まだ来ていません。');
            await say('yasu', 'そ、そうか……。そうだよな。');
          } },
          c: { ok: ['e2_ledger'], soft: { e2_nagi: 'ずっと悩んでたのは本当よ。だから、最後まで帳簿のことを……って思ったの。', e2_isomura: '帳簿を見に行ったんだもの。だから、帳簿のことかなって。' }, run: async function () {
            await say('ruka', '帳簿のことなら、胸ポケットの手帳に、もう書いてありました。「檜山　帳簿　1200万　合わない」。凍えた指で、もう一度書く必要はないんです。');
            await say('nagi', '……うん。父さんは、同じことを二度書く人じゃない。');
          } }
        }
      });
    });
    await say('ruka', '残ったのは、霧笛の「3回」。もうろうとしながら、組合長はあの合図を聞いた。自分を閉じこめたのは、あの三回の霧笛だと、伝えたかったんです。', { shake: true });
    await say('saginuma', '……つまり、霧笛を鳴らした奴を探せ、ということか。');
    SND.play('step');
    G.setScene('office', { leverDown: false });
    await say('hiyama', '私も知りたいですね。……組合長を、あんな目に遭わせたのは誰なのか。');
    await say('ruka', '檜山さん。あなたの話を、もう一度聞かせてください。');
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: 'ラジオ少年', text: 'プラス2度の夜に霜はつかないし、レバーを握った手袋の跡も残ってる。船長さんの時計も正確だって。' }; };
    await G.phase(async function () {
      G.setScene('office', { leverDown: false });
      await G.testimony({
        who: 'hiyama', title: '檜山の証言',
        lines: [
          { key: 'a', text: '放送が始まるころには、私はもう船にいた。千石船長に聞けばわかる。' },
          { key: 'd', text: '倉庫になど、今夜は一度も近づいていない。' },
          { key: 'e', text: '霧笛のレバーなど、触ったこともない。' },
          { key: 'g', text: '鍵をかけたのはヤスさんだ。私は何もしていない。' }
        ],
        need: ['a', 'd', 'e'],
        wrong: function (k) { if (k === 'g') return '鍵をかけたのは、たしかにヤスさんだ。崩すなら別の所だ。'; return 'その手がかりでは、この証言は崩れない。'; },
        pairs: {
          a: { ok: ['e2_captain'], soft: { e2_hiyama_seen: '放送の前に、桟橋でお会いしたでしょう。あのあと、まっすぐ船へ行ったんですよ。', e2_coat: 'コートの話と、船に着いた時刻は、関係ありませんよ。' }, run: async function () {
            await say('ruka', '船長の航海日誌では、あなたが乗ったのは23時47分。放送が始まるどころか、気象情報まで読み終わったあとです。しかも、ひどく息を切らしていた。');
            await say('hiyama', '……少し、遅れただけですよ。');
            await say('ruka', '23時40分の霧笛から、ちょうど7分。倉庫から船まで駆ければ、そのくらいです。');
          } },
          d: { ok: ['e2_coat'], soft: { e2_lever: '革の手袋の跡？ 革の手袋くらい、誰でも持っているでしょう。', e2_gloves: '革の手袋なら、ほかにも持っている人はいますよ。' }, run: async function () {
            await say('ruka', '船に来たとき、あなたのコートの肩は霜で真っ白だったそうです。');
            await say('hiyama', '……霧が凍っただけでしょう。冬の夜ですから。');
            await G.presentAsk('霜が「霧が凍っただけ」ではない、と言える根拠は？', ['e2_weather', 'e2_thermo'], 'それでは、霜の出どころはわからない。');
            await say('ruka', '今夜の気温はプラス2度。放送でも読みました。霜はおりていない。');
            await say('ruka', 'あんな霜がつくのは、マイナス25度の冷凍庫の中だけです。', { shake: true });
          } },
          e: { ok: ['e2_lever'], soft: { e2_gloves: '手袋をしているだけで、レバーに触ったことになるんですか。' }, run: async function () {
            await say('ruka', 'レバーの握りの霜に、革の手袋の型が押しついていました。');
            await say('hiyama', '革の手袋の人間なんて、いくらでもいるでしょう。');
            await say('ruka', '倉庫で働く人は、みんな綿の軍手です。革はすぐ凍って割れるから。……今夜の港で革の手袋をしているのは、檜山さん、あなただけです。');
          } }
        }
      });
    });
    await say('hiyama', '……どうして私が、組合長を。二十年の付き合いですよ。');
    await say('saginuma', '……おい。続きは、あんたの番組で言うつもりか。');
    await radio('koga', 'ルカ、音楽が終わる。マイク、戻すぞ。');
  }

  // =================================================================== 7. ON AIR
  async function chOnair2() {
    G.setTime('25:40'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('van', { playing: true });
    await G.caption('ON AIR推理', 'NEW YEAR\'S NIGHT', 1600);
    await onair('……霧ヶ浦港から、『ミッドナイト・コール』です。年が明けたばかりの港で起きたことを、お話しさせてください。');
    await n('【あの夜の順番】\n生放送で語る前に、起きたことを順番に並べよう。ひとつだけ、起きていないことがまじっている。');
    G.hintFn = function () { return { from: '港の猫', text: '手帳の「時刻表」に、霧笛と、船と、鍵の時刻が並んでいますよ。霧笛のあと、犯人は7分で船に着いているんですよね。' }; };
    await G.phase(async function () {
      G.setScene('van', { playing: true });
      await G.order({
        title: 'あの夜の順番',
        lead: '【あの夜の順番】\n起きた順にタップ。起きていないものは選ばない。',
        items: [
          { id: 'lock', text: '冷凍庫に、南京錠がかかる' },
          { id: 'three', text: '組合長が、扉の霜に「3」と書く' },
          { id: 'hit', text: '犯人が組合長を殴り、冷凍庫に運ぶ' },
          { id: 'check', text: 'ヤスさんが、冷凍庫の中を確かめる' },
          { id: 'ship', text: '犯人が、第三海神丸に駆けこむ' },
          { id: 'whistle', text: '港じゅうの船が、長い汽笛を鳴らす' },
          { id: 'horn', text: '倉庫の霧笛が、短く3回鳴る' }
        ],
        decoy: 'check', decoyLine: '……ヤスさんは、中を確かめていない。だから、この事件は起きてしまったんだ。',
        rules: [
          ['hit', 'horn', '……霧笛から船まで、7分しかない。組合長を運びこんだのは、霧笛の前だ。'],
          ['horn', 'three', '……「3」は、三回の霧笛を聞いたあとでなければ書けない。'],
          ['horn', 'ship', '……犯人が船に着いたのは、霧笛の7分あと。'],
          ['horn', 'lock', '……鍵がかかったのは、合図のあとだ。合図があったから、鍵をかけた。'],
          ['ship', 'lock', '……船長の航海日誌では、23時47分。施錠簿では、23時50分。'],
          ['lock', 'whistle', '……港じゅうの汽笛は、0時ちょうど。鍵は、もうかかっていた。']
        ]
      });
    });
    G.setScene('office', { leverDown: true });
    await onair('放送の始まる、少し前。組合長は、合わない帳簿を確かめに冷凍倉庫へ向かいました。');
    await onair('そこへ来た犯人は、組合長を殴って気を失わせ、冷凍庫の中に運びこんだ。');
    G.setScene('pier', { camX: 220, rx: 60, hornBlast: true, npcs: [] });
    await onair('23時40分。犯人は事務所のレバーを引き、霧笛を短く3回鳴らしました。「中は無人、施錠せよ」。');
    await onair('夜番のヤスさんは、いつもどおりに煙草を一本吸って、決まりどおりに冷凍庫に鍵をかけた。……犯人は、自分の手を汚さずに、組合長を閉じこめたんです。');
    G.setScene('boat', { horn: true, hiyama: true });
    await onair('そして0時。犯人は船の上で、大勢の前で汽笛を鳴らした。完璧なアリバイのはずでした。');
    await onair('でも、肩についた冷凍庫の霜と、霧笛のレバーに残った革手袋の跡は、消せなかった。');
    G.setScene('van', { playing: true });
    await onair('では、なぜ。……犯人には、組合長に帳簿を見られては困るわけがありました。');
    G.setScene('cu_notebook', {});
    await onair('組合長の手帳には、「檜山　帳簿　1200万　合わない」。……檜山透さん。あなたです。', { shake: true, flash: true });
    G.setScene('office', { leverDown: false });
    await say('hiyama', '…………。');
    await say('hiyama', '……株で穴をあけたんです。少しずつ埋めるつもりだった。組合長は「年が明けたら理事会にかける」と言った。');
    await say('hiyama', '殴ったあと、怖くなって……あの合図を思いついた。鍵をかけるのはヤスさんだ。私じゃない。……そう、自分に言い聞かせた。');
    await say('nagi', '……父さんね、「理事会の前に、檜山と二人で話す」って言ってたよ。', { label: '磯村凪（戸口から）' });
    await say('nagi', '「二十年だぞ。言い分があるなら、先に聞いてやらんとな」って。……だから今夜、ひとりで確かめに行ったの。');
    await n('長いあいだ、送風機の音だけが聞こえていた。');
    await say('ruka', '組合長は、最後に扉の霜に「3」と書いていました。あの3回の霧笛が罠だと、誰かに伝えるために。');
    await say('ruka', 'その割れた霧笛の音が、ずっとあなたを指していたんです。');
    await n('檜山は、革の手袋をゆっくり外した。');
    await onair('……新しい年の最初の放送が、こんな話になってしまいました。霧ヶ浦灯台FM、『ミッドナイト・コール』。お相手は汐見ルカでした。');
    G.setOnAir(false); SND.play('onair');
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd2() {
    G.hintFn = null;
    G.setTime('26:10'); G.setOnAir(false);
    G.setScene('pier', { camX: 240, rx: 300, dir: -1, npcs: [{ x: 330, look: 'saginuma' }, { x: 270, look: 'yasu', dir: 1 }] });
    await say('saginuma', '……今回は、あんたの勝ちだ。ヤスさんへの見立ては、おれの間違いだった。');
    await say('yasu', 'ルカちゃん……ありがとうよ。おれ、もう二度と、確かめずに鍵はかけねえ。');
    await say('nagi', '父さん、最後まで帳簿のことばっかり。……でも、ちゃんと「3」って残してくれた。');
    if (G.flag('isoNote')) {
      await think('（組合長の手帳の最後の一行。「96年秋の事故のこと、千景さんに話しておけば」）');
      await think('（1996年の秋。……夜光虫が、海で亡くなった年だ）');
    } else {
      await say('saginuma', 'それと、組合長の手帳にもう一行あった。「96年秋の事故のこと、千景さんに話しておけば」。……心当たりは？');
      await think('（1996年の秋。……夜光虫が、海で亡くなった年だ）');
    }
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうで、灯台の光が回っている。');
    await G.caption('第2話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n第3話「リクエストは死者から」へつづく。');
  }

  G.registerEpisode({
    id: 'ep2', title: '第2話　霧笛が三度鳴る夜', sub: '年越しの港に、割れた霧笛が三度鳴った', startTime: '23:20',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    chapters: [
      { id: 'open', title: '大みそかの桟橋', fn: chOpen },
      { id: 'onair1', title: '年越し中継', fn: chOnair1 },
      { id: 'found', title: '冷凍庫', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair2 },
      { id: 'end', title: 'エピローグ', fn: chEnd2 }
    ]
  });
})();
