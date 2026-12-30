/* Midnight Call — Episode 2 「霧笛が三度鳴る夜」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    yasu: { name: '漁協のヤスさん', face: 'yasu' }, nagi: { name: '磯村凪', face: 'nagi' }, hiyama: { name: '檜山透', face: 'hiyama' },
    sengoku: { name: '千石船長', face: 'sengoku' }, isomura: { name: '磯村剛', face: 'isomura' }, saginuma: { name: '鷺沼', face: 'saginuma' },
    caller: { name: '酒屋のご主人', face: null }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '『ミッドナイト・コール』のDJ。今夜は港から年越しの生中継。' },
    isomura: { name: '磯村剛（61）', role: '漁協の組合長', face: 'isomura', desc: '霧ヶ浦漁協の組合長。頑固で、帳簿の数字にうるさい。' },
    nagi: { name: '磯村凪（29）', role: '食堂の店主', face: 'nagi', desc: '組合長の娘。港の食堂「なぎ」を切り盛りする。今夜は年越しそばを出している。' },
    hiyama: { name: '檜山透（44）', role: '漁協の経理', face: 'hiyama', desc: '漁協に二十年。物腰がやわらかく、誰にでも気がきく。0時の汽笛のひもを引く役。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師・倉庫の夜番', face: 'yasu', desc: '灯台へ向かうルカに、いつも声をかける漁師。今夜は冷凍倉庫の夜番。' },
    sengoku: { name: '千石船長（66）', role: '第三海神丸の船長', face: 'sengoku', desc: '0時の汽笛を鳴らす船の船長。口数は少ないが、時計は正確。' },
    haru: { name: '真壁ハル（20）', role: '中継アシスタント', face: 'haru', desc: '中継車で録音と進行表を担当。' },
    koga: { name: '古賀鉄郎（63）', role: '技術（灯台の局から）', face: 'koga', desc: '灯台の局で中継を受けている。元・船舶通信士で、汽笛の音にくわしい。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '夜明けに、霧の晴れた県道を通って港に着いた。' }
  };
  var CLUES = {
    e2_tape: { name: '三回の霧笛（23:40）', cat: '記録', desc: '23:40、ハガキを読んでいるとき、放送のマイクが霧笛を拾った。短く3回。ひび割れた、ざらついた音。\n古賀によると、冷凍倉庫の霧笛で、「中は無人、施錠せよ」の合図。', tl: [['23:40', '倉庫の霧笛が、短く3回']] },
    e2_radio: { name: '船の無線', cat: '記録', desc: '霧笛が三回鳴ったとき、古賀は千石船長と、船の無線で0時の段取りを話していた。霧笛がかぶって、船長に聞き返された（古賀の話）。', tl: false },
    e2_rule: { name: '霧笛の合図表', cat: '物', desc: '倉庫事務所の壁の決まり。\n長く1回＝作業はじめ\n短く3回＝中は無人、施錠せよ\n長く2回＝非常事態' },
    e2_cracked: { name: '割れた霧笛', cat: '証言', desc: '冷凍倉庫の霧笛は去年の嵐で割れ、ざらついた音で鳴る。船の汽笛とはすぐ聞き分けられる（古賀の話）。' },
    e2_weather: { name: '今夜の気温', cat: '記録', desc: '霧笛のあとの放送で読んだ気象情報。霧ヶ浦の気温はプラス2度。霜はおりていない。', tl: [['23:45', '気象情報：気温プラス2度、霜はおりていない']] },
    e2_horn0: { name: '0時の汽笛', cat: '記録', desc: '0:00ちょうど、港じゅうの船が長い汽笛を鳴らした。第三海神丸の汽笛は檜山が鳴らした（大勢が見ている）。', tl: [['24:00', '港じゅうの船が汽笛。檜山が第三海神丸で鳴らす']] },
    e2_isomura: { name: '組合長の行き先', cat: '証言', desc: '放送の前、組合長は「倉庫で帳簿を確かめてくる。年が明けたら、理事会だからな」と言って食堂の前を離れた（ルカも聞いた）。', tl: [['23:20', '組合長が「倉庫で帳簿を確かめてくる」と言って歩いていく']] },
    e2_quarrel: { name: '桟橋の言い争い', cat: '証言', desc: '放送の前、組合長と千石船長が低い声で言い争っていた。\n「いつまで黙っとるつもりだ、船長」「……その話は、よせ」', tl: false },
    e2_hiyama_seen: { name: '懐炉を配る檜山', cat: '証言', desc: '放送の前、檜山は桟橋で漁師たちに懐炉を配っていた。「私もこれから、船の準備です」。', tl: false },
    e2_body: { name: '組合長の様子', cat: '物', desc: '冷凍庫の中、扉にもたれて気を失っていた。髪も服も、霜で真っ白。いまは食堂の奥の座敷で、診療所の先生が診ている。まだ目を覚まさない。' },
    e2_wound: { name: '頭の傷', cat: '証言', desc: '後頭部に、固い物で殴られた傷。転んでできる傷ではない（診療所の先生の話）。後ろから殴られたらしい。' },
    e2_frost3: { name: '扉の霜の「3」', cat: '物', desc: '冷凍庫の扉の内側、霜に指で書いた「3」。閉じこめられた組合長が残したもの。' },
    e2_door: { name: '冷凍庫の扉', cat: '物', desc: '古い型で、内側には取っ手がない。外から南京錠をかけると、中からは絶対に開かない。分厚い扉と送風機の音で、中の声も外には届かない。' },
    e2_thermo: { name: '冷凍庫の温度計', cat: '物', desc: '冷凍庫の中はマイナス25度。大きな送風機が、冷たい風を吹きつけている。少しいるだけで、服にも髪にもすぐ白い霜がつく。' },
    e2_drag: { name: '床の引きずった跡', cat: '物', desc: '冷凍庫の床の霜に、入り口から奥の棚まで、重い物を引きずった跡。その先に、扉のほうへ這って戻った跡。運んだ人も、冷凍庫の奥まで入ったことになる。' },
    e2_ledger: { name: '組合長の手帳', cat: '物', desc: '上着の胸ポケットに入っていた。最後のページに「帳簿　1200万　合わない」「本人に、先に聞く」。' },
    e2_books: { name: '帳簿の係', cat: '証言', desc: '漁協の帳簿をつけているのは、二十年間、檜山ひとり（檜山の話）。' },
    e2_lever: { name: '霧笛のレバー', cat: '物', desc: '事務所の壁の、霧笛を鳴らすレバー。握りの霜に、革の手袋の細かい型が押しついている。' },
    e2_cotton: { name: '壁の軍手', cat: '物', desc: '事務所の壁に、漁師たちの軍手が掛けてある。倉庫で働く人は、みな綿の軍手を使う。' },
    e2_yasu: { name: 'ヤスさんの証言', cat: '証言', desc: '倉庫の霧笛が短く3回鳴ったので、煙草を一本吸ってから、冷凍庫の扉に南京錠をかけた。合図が鳴れば中は確認済み。だから扉は開けなかった。', tl: false },
    e2_book: { name: '施錠簿', cat: '記録', desc: '事務所の窓ぎわに下がった帳面。鍵をかけたら必ず書く決まり。今夜の欄に、ヤスさんの字で「23:50　施錠」。', tl: [['23:50', '施錠簿：冷凍庫に南京錠']] },
    e2_captain: { name: '第三海神丸の航海日誌', cat: '記録', desc: '千石船長の字で「23:25　船長、帰船」「23:47　檜山、乗船」。人が乗れば必ず書く。', tl: [['23:47', '航海日誌：檜山が第三海神丸に乗船']] },
    e2_coat: { name: '檜山の肩', cat: '証言', desc: '船に駆けこんできた檜山は、ひどく息を切らし、コートの肩が白く霜をかぶっていた（千石船長の話）。' },
    e2_gloves: { name: '革の手袋の二人', cat: '証言', desc: '今夜の港で革の手袋をしているのは、千石船長と檜山の二人だけ。' },
    e2_nagi: { name: '凪の証言', cat: '証言', desc: '凪は夕方からずっと、食堂で年越しそばを出していた（客が大勢いた）。父は「帳簿が合わない」と何日も悩んでいた。', tl: false },
    e2_log: { name: '中継の進行表', cat: '記録', desc: 'ハルの書いた進行表。「ハガキ」「気象情報」「カウントダウン」の順。ハガキの欄に「途中で霧笛3回入る」。', tl: false }
  };

  // =================================================================== 1. THE PIER
  async function chOpen() {
    G.setTime('23:20'); G.setOnAir(false);
    G.setScene('boat', { captain: false });
    await G.caption('1999年12月31日（金）　23:20', 'NEW YEAR\'S EVE', 2400);
    await n('千景さんは、まだ眠ったままだ。となりの町の病院で、二週間になる。');
    await n('それでも、大みそかは来る。年が変わる瞬間、霧ヶ浦港では、船という船がいっせいに汽笛を鳴らす。');
    await n('霧ヶ浦灯台FMは今夜、その瞬間を港から生中継する。……千景さんが、ずっとやりたがっていた企画だった。');
    G.person('ruka'); G.person('haru'); G.person('koga');
    var met = {};
    await G.walk({
      scene: 'pier', worldW: 560, start: 90,
      state: { npcs: [{ x: 190, look: 'isomura', dir: 1 }, { x: 208, look: 'sengoku', dir: -1 }, { x: 292, look: 'yasu' }, { x: 430, look: 'hiyama' }] },
      prompt: '桟橋を歩こう（タップ、またはキーボードの ←→ と Enter）。\n食堂の前の組合長にあいさつしてから、中継車に入ろう。',
      spots: [
        { id: 'isomura', x: 176, face: 1, r: [184, 78, 32, 26], mark: [198, 76], hidden: function () { return met.isomura; }, run: async function () {
          G.person('isomura'); G.person('nagi'); G.person('sengoku');
          await n('食堂の前で、組合長と千石船長が、顔を寄せて話していた。声は低いが、とげがある。');
          await say('isomura', 'いつまで黙っとるつもりだ、船長。');
          await say('sengoku', '……その話は、よせ。大みそかだぞ。');
          await n('船長は、大きな革の手袋で帽子をぐいと下げ、船のほうへ歩いていった。');
          G.clue('e2_quarrel');
          await say('isomura', '……おう、灯台のお嬢さんか。みっともねえとこを見せたな。千景さんの具合は、どうだ。');
          await say('ruka', 'まだ、眠ってます。……組合長、どちらへ？ もうすぐ年越しそばの時間ですよ。');
          await say('isomura', '倉庫で帳簿を確かめてくる。年が明けたら、理事会だからな。すぐ戻る。');
          await say('nagi', 'もう、父さんったら。そば、のびちゃうよ！', { label: '磯村凪（食堂から）' });
          await say('isomura', 'おれの分は、葱を多めにな！');
          await n('組合長は笑って、霧の中へ消えた。のれんの奥から、湯気と、出汁のにおいがした。');
          met.isomura = true; G.clue('e2_isomura');
          G.sceneState.npcs = G.sceneState.npcs.filter(function (x) { return x.look !== 'isomura' && x.look !== 'sengoku'; });
        } },
        { id: 'yasu', x: 280, face: 1, r: [286, 78, 12, 26], mark: [292, 76], run: async function () {
          await say('yasu', 'よう、ルカちゃん。今夜はおれが冷凍倉庫の夜番だ。');
          await say('yasu', '倉庫の霧笛、聞いたことあるか？ 去年の嵐で割れちまってよ、ビャアッて、ひでえ声で鳴るんだ。');
          await say('yasu', '直す金もねえ。おれの船の修理代だって、組合長に待ってもらってる身だ。……今年こそ、ちゃんと返さねえとな。');
        } },
        { id: 'hiyama', x: 418, face: 1, r: [424, 78, 12, 26], mark: [430, 76], hidden: function () { return met.hiyama; }, run: async function () {
          G.person('hiyama');
          await say('hiyama', 'これは汐見さん。冷えるでしょう。懐炉をどうぞ。');
          await n('檜山は、漁師のひとりひとりに懐炉を手わたしては、「よいお年を」と頭を下げていた。');
          await say('hiyama', '私もこれから、船の準備です。0時の汽笛は、毎年私が鳴らす決まりでしてね。中継、楽しみにしていますよ。');
          met.hiyama = true; G.clue('e2_hiyama_seen');
        } },
        { id: 'boat', x: 480, face: 1, r: [486, 60, 60, 40], mark: [530, 66], run: async function () {
          await n('第三海神丸。0時の汽笛を鳴らす船だ。操舵室に、灯りがともっている。');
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
    await say('koga', '回線よし。……いけ、ルカ。', { via: '中継回線' });
    await say('ruka', 'こんばんは。大みそかの『ミッドナイト・コール』、今夜は霧ヶ浦港から生中継でお届けします。お相手は汐見ルカです。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', '病院のラジオでも、聴こえているといいな。……千景さん、港は今夜もにぎやかですよ。', { label: '汐見ルカ（ON AIR）' });
    if (G.way('mc1') === 1) {
      await say('ruka', '「夜光虫」さんのハガキを、また読んでほしい。……そんなお便りが、この二週間、たくさん届いています。', { label: '汐見ルカ（ON AIR）' });
    }
    if (G.way('mc1') === 2) {
      await say('ruka', 'あの夜の、30秒の無音。「はじめて、うちの時計の音を聴きました」と、お便りをもらいました。', { label: '汐見ルカ（ON AIR）' });
    }
    await say('ruka', 'もうすぐ1999年が終わります。0時になったら、港の船がいっせいに汽笛を鳴らしますよ。', { label: '汐見ルカ（ON AIR）' });
    G.setTime('23:40'); G.patchScene({});
    await say('ruka', 'ハガキを読みましょう。ペンネーム「港の猫」さん。「今年もいろいろありましたが──」', { label: '汐見ルカ（ON AIR）' });
    SND.play('crackhorn'); await G.wait(700); SND.play('crackhorn'); await G.wait(700); SND.play('crackhorn'); await G.wait(500);
    G.setScene('pier', { camX: 220, rx: 60, hornBlast: true, npcs: [] });
    await n('霧の奥で、霧笛が鳴った。短く、三回。ざらついた、割れた音。');
    G.setScene('van', { playing: true });
    await say('koga', '……今のは冷凍倉庫の霧笛だな。割れた声ですぐわかる。', { via: '中継回線' });
    await say('koga', '短く3回は「中は無人、施錠せよ」の合図だ。夜番に、鍵をかけろって知らせてるんだよ。', { via: '中継回線' });
    G.clue('e2_tape');
    G.clue('e2_cracked');
    await say('koga', 'おかげで、千石船長に聞き返されちまった。今ちょうど、船の無線で0時の段取りを話してたんでな。', { via: '中継回線' });
    G.clue('e2_radio');
    await say('ruka', '……港の皆さんにはおなじみの音だそうです。続きを読みますね。', { label: '汐見ルカ（ON AIR）' });
    G.setTime('23:45');
    await say('ruka', 'ここで気象情報。霧ヶ浦の現在の気温はプラス2度。霧は濃いですが、霜はおりていません。足もとに気をつけて。', { label: '汐見ルカ（ON AIR）' });
    G.clue('e2_weather');
    G.setTime('23:59');
    await say('haru', 'ルカさん、あと1分です！');
    await say('ruka', 'カウントダウンいきますよ。10、9、8……3、2、1──', { label: '汐見ルカ（ON AIR）' });
    G.setTime('24:00'); SND.play('horn'); G.flash();
    G.setScene('boat', { horn: true, hiyama: true });
    await n('港じゅうの船が、長い汽笛を鳴らした。第三海神丸の甲板で、檜山が汽笛のひもを引いている。');
    G.clue('e2_horn0');
    G.setScene('van', { playing: true });
    await say('ruka', 'あけまして、おめでとうございます！ 2000年です。', { label: '汐見ルカ（ON AIR）' });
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
    await n('組合長が、扉にもたれて座っていた。髪も服も、霜で真っ白だ。');
    await say('nagi', '父さん……！ 父さん！', { sfx: 'scream', shake: true });
    await n('返事はない。ルカは、霜のついた唇に耳を寄せた。……かすかな音がする。');
    await say('ruka', '息がある！ ヤスさん、足を持って。食堂まで運びます！', { shake: true });
    await say('yasu', 'お、おう！ ……組合長、死ぬな。死なねえでくれよ。');
    G.setTime('24:30');
    G.setScene('diner', {});
    await n('食堂の奥の座敷に、ありったけの布団と湯たんぽ。客の漁師たちが、黙ってストーブを運びこんでくる。');
    await n('診療所の先生が、寝巻きに半纏をはおって駆けつけた。長いこと脈をとって、やっと息をついた。');
    await n('「助かるよ。だが、あと三十分遅かったら、わからなかった。……目を覚ますのは、朝だろうね」');
    await G.mood('座敷の入り口に、ヤスさんが立ちつくしている。', [
      ['凪さんのそばへ行く', [null, '凪さんは、父親の手を両手で包んでいた。'], ['nagi', '……冷たい。でもね、いま、指が動いたの。ほんのちょっとだけ。'], [null, 'ルカは自分のコートを脱いで、凪さんの肩にかけた。']],
      ['ヤスさんのそばへ行く', ['yasu', '……おれ、扉の前で煙草を吸ったんだ。すぐそこで。'], ['yasu', '何か聞こえなかったか、ずっと考えてる。……何も聞こえなかった。何も。'], [null, 'ルカは、かける言葉を見つけられなかった。']],
      ['ヤスさんの落とした鍵を拾う', [null, '鍵は、氷のように冷たかった。使いこまれて、角がすっかり丸くなっている。'], ['yasu', '……捨ててくれ。そんなもん。'], ['ruka', '預かっておきます。……ちゃんと、わかるまで。']]
    ]);
    G.clue('e2_body');
    await n('先生が、小さな声で付け足した。\n「頭の後ろに傷がある。固い物で殴られてるね。転んで、こうはならん」');
    G.clue('e2_wound');
    await say('haru', 'ルカさん、警察に電話しました！ ……でも、霧で県道が止まってて、着くのは夜明けになるって……。', { label: '真壁ハル（戸口から）' });
    SND.play('step');
    await say('hiyama', '組合長が見つかったと……。ああ、なんてことだ。');
    await say('sengoku', '……鍵をかけたのは、誰だ。');
    await say('yasu', '……おれだ。合図が鳴って、煙草を一本吸って。それから、いつもどおりに南京錠をかけた。');
    await say('yasu', '合図が鳴ったら、中は確認済みってことなんだ。だから扉は開けねえ。何十年も、そうしてきた……。');
    G.clue('e2_yasu');
    await n('食堂が、しんとした。誰も、ヤスさんの顔を見なかった。');
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('24:45');
    G.setScene('diner', {});
    await say('sengoku', '組合長が自分で合図を鳴らして、忘れ物でも取りに戻ったんだろう。足をすべらせて、頭を打った。……運が悪かっただけだ。');
    await say('hiyama', 'ええ、きっとそうです。ヤスさんを責めては、かわいそうですよ。……中をひと目、見てさえいればとは思いますが。');
    await say('yasu', '…………。');
    await say('ruka', '（誰も、ヤスさんを責めてはいない。なのに、みんながヤスさんのせいにしている）', { label: '汐見ルカ（心の声）' });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '港の猫', text: '診療所の先生は、傷のことを何て言ってました？ それと、倉庫の霧笛って、夜番の人への合図なんですよね。' }; };
    await G.phase(async function () {
      G.setScene('diner', {});
      await G.presentAsk('「足をすべらせた」のではない。そう言える手がかりは？', ['e2_wound'], 'それでは、事故だったかもしれない、という話は消えない。……先生は、傷を見て何と言った？');
      await say('ruka', '転んだ傷ではないそうです。組合長は、後ろから固い物で殴られた。……誰かに、やられたんです。', { ref: ['e2_wound'] });
      await say('sengoku', '……なら、霧笛を鳴らしたのは。');
      await G.presentAsk('ヤスさんが、中を確かめずに鍵をかけた理由を示すものは？', ['e2_yasu', 'e2_tape'], 'それでは、ヤスさんが扉を開けなかった理由にならない。……あの霧笛は、何の合図だった？');
      await say('ruka', '短く3回は「中は無人、施錠せよ」。ヤスさんは、決まりどおりに鍵をかけただけです。', { ref: ['e2_tape', 'e2_yasu'] });
      await G.askChoice('霧笛を鳴らした誰かは、何のためにそうしたのか？', ['船に知らせるため', 'ヤスさんに外から鍵をかけさせるため', '組合長を呼び出すため'], 1, '……違う。あの合図が、実際に何を引き起こしたかを考えよう。');
      await say('ruka', '誰かが組合長を殴って冷凍庫に入れ、「無人」の合図を鳴らした。……何も知らないヤスさんに、鍵をかけさせるために。', { shake: true, flash: true });
    });
    await say('yasu', '……おれの手を、使ったってのか。');
    await n('ヤスさんは、自分の両手をじっと見おろした。');
    await say('nagi', 'ルカさん。……父さんが起きたら、いちばんに誰がやったのかって聞くと思う。そのとき、「わからない」とも「ヤスさんだ」とも、言いたくない。');
    await G.hunch('いま、いちばん気になるのは？（まちがいはありません）', [
      ['ヤスさん', ['think', '（鍵をかけた本人で、組合長に借りもある。……でも、あの手のふるえは、演技だろうか）']],
      ['千石船長', ['think', '（組合長と言い争っていた。「いつまで黙っとるつもりだ」。……船長は、何を黙っているんだろう）']],
      ['檜山さん', ['think', '（親切な人だ。親切すぎる、と思うのは、私の性格が悪いんだろうか）']],
      ['まだ、わからない', ['think', '（今夜の港には、五十人はいた。……霧が、みんなの顔を隠していた）']]
    ]);
    await say('haru', 'ルカさん、レコードはありったけ積んできました。まだまだつなげます！');
  }

  // =================================================================== 5. INVESTIGATION (walk the pier)
  var KEYS = ['e2_rule', 'e2_book', 'e2_lever', 'e2_cotton', 'e2_gloves', 'e2_captain', 'e2_coat', 'e2_ledger', 'e2_books', 'e2_frost3', 'e2_drag', 'e2_thermo'];
  var ASK = {
    e2_rule: '霧笛の合図は、どこに決まりが書いてある？', e2_book: '鍵がかかったのは、何時？ 夜番は、どこに書く？', e2_lever: '霧笛のレバーに、誰かの跡は残っていない？', e2_cotton: '倉庫で働く人は、どんな手袋をしている？',
    e2_gloves: '革の手袋をしている人は、今夜の港に何人いる？', e2_captain: '霧笛が鳴ったころ、船には誰が乗っていた？', e2_coat: '船に来た人の様子に、変わったことは？', e2_ledger: '組合長は、何を確かめに行った？ 持ち物は？',
    e2_books: '合わない帳簿は、誰がつけている？', e2_frost3: '組合長は、冷凍庫の中で何をした？', e2_drag: '組合長は、どうやって冷凍庫に入れられた？', e2_thermo: '冷凍庫の中は、どれくらい寒い？'
  };
  var HINTS = {
    e2_lever: { from: '機械好き', text: '霧笛のレバー、霜がついてたら、握った手の跡が残りそうですよね。' },
    e2_cotton: { from: '漁協のおかみ', text: '倉庫で働く人の手袋って、だいたい決まってるのよ。事務所の壁を見てごらん。' },
    e2_gloves: { from: 'ラジオ少年', text: 'レバーに残った手袋の跡、港の人に見せてみたら？ 誰がどんな手袋か、ヤスさんなら知ってそう。' },
    e2_captain: { from: '夜の釣り人', text: '船長さんは時計に正確な人だって、港じゃ有名ですよ。' },
    e2_coat: { from: '夜の釣り人', text: '船長さん、乗ってきた人の様子もよく見てそう。' },
    e2_ledger: { from: '文房具屋', text: '組合長さん、胸ポケットにいつも手帳を入れてましたよね。上着は、凪さんが預かってるのかな。' },
    e2_books: { from: '文房具屋', text: '帳簿が合わないなら、つけている人に、組合長の手帳を見せて聞くのが早いと思います。' },
    e2_frost3: { from: '雪国育ち', text: '冷凍庫の扉の内側、霜に何か残ってたりしませんか？' },
    e2_drag: { from: '雪国育ち', text: '霜って、足もとにもつきますよね。冷凍庫の床、よく見ました？' },
    e2_thermo: { from: '冷凍屋の息子', text: '冷凍庫の中って何度なんだろう。外とは全然違いますよね。' },
    e2_rule: { from: '港の猫', text: '倉庫の霧笛の決まり、事務所の壁に貼ってあるんじゃないですか？' },
    e2_book: { from: '几帳面な船乗り', text: '鍵をかけたら、どこかに書いておく決まりがあるんじゃないかな。事務所の窓のあたりとか。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function hiyamaTopics() {
    return [
      { t: '今夜、どこにいたか', run: async function () {
        await say('hiyama', '放送が始まるころには、もう船にいましたよ。汽笛の準備がありますからね。');
      } },
      { t: '組合長とのこと', run: async function () {
        await say('hiyama', '二十年の付き合いです。……組合長がいなければ、私は今ごろ路頭に迷っていた。');
        await say('hiyama', '早く、目を覚ましてくれるといいのですが。……先生は、何か言っていましたか。話は、できそうだと？');
      } },
      { t: '三回鳴った霧笛', run: async function () {
        await say('hiyama', '船の上で聞きましたよ。どこの霧笛かまでは、わかりませんがね。');
      } },
      { t: '組合長と船長の言い争い', run: async function () {
        await say('hiyama', 'ああ、あれは昔からです。千石さんの船のことで、何か……。いえ、私の口からは。');
      } }
    ];
  }
  var hiyamaShow = {
    dflt: ['ほう……。私には、ちょっと。', 'さあ、どうでしょう。お役に立てなくて、すみません。'],
    show: {
      e2_ledger: async function () {
        await n('檜山は手帳のページを、少し長く見ていた。');
        await say('hiyama', '1200万……。漁協の帳簿は、二十年、私ひとりでつけています。合わないなんて、初耳ですね。書きちがいじゃないでしょうか。');
        G.clue('e2_books');
      },
      e2_lever: async function () {
        await say('hiyama', '手袋の跡、ですか。……冷え性でしてね、私もこのとおり革です。でも、革の手袋は、千石さんもしておられるでしょう。');
        G.clue('e2_gloves');
      },
      e2_frost3: async function () {
        await say('hiyama', '「3」……。第三海神丸の、3でしょうか。……いえ、そんな。船長が、まさか。');
      }
    }
  };
  function sengokuTopics() {
    return [
      { t: '霧笛が鳴ったころ、船にいた人', run: async function () {
        await say('sengoku', '待っとれ。……ほれ、航海日誌だ。「23:25　船長、帰船」。「23:47　檜山、乗船」。人が乗れば書く。四十年、そうしてきた。');
        await say('sengoku', '霧笛が何時だったかは知らん。日誌には、船のことしか書かんのでな。');
        G.clue('e2_captain');
      } },
      { t: '檜山さんが来たときの様子', hidden: function () { return !G.hasClue('e2_captain'); }, run: async function () {
        await say('sengoku', '書かんことも、覚えとる。駆けてきたらしくてな、ひどく息を切らしとった。');
        await say('sengoku', '妙なことに、コートの肩が真っ白だった。霜をかぶったみたいにな。……今夜は、そんなに冷えちゃおらんのに。');
        G.clue('e2_coat');
      } },
      { t: '組合長と、言い争っていたこと', run: async function () {
        await say('sengoku', '……聞いとったのか。');
        await say('sengoku', '昔の話だ。組合長は「話せ」と言う。わしは「まだだ」と言う。……三年、そればっかりだ。');
        await say('sengoku', 'いずれ、話す。今夜じゃない。');
      } }
    ];
  }
  var sengokuShow = {
    dflt: ['……わしに聞かれても、わからん。', '船のことなら答える。それ以外は、知らん。'],
    show: {
      e2_lever: async function () {
        await say('sengoku', '革の手袋の跡か。……わしのも革だ。舵を握るにゃ、革がいい。');
        await say('sengoku', '疑うなら、好きなだけ疑え。逃げも隠れもせん。');
        await n('船長は手袋を脱いで、机にどんと置いた。古い革は、しぼがすり減って、つるつるに光っていた。');
        G.clue('e2_gloves');
      },
      e2_frost3: async function () {
        await say('sengoku', '「3」か。わしの船だと、言いたいんだろう。……組合長が、そう書いたのならな。');
      },
      e2_quarrel: async function () {
        await say('sengoku', '……聞かんでくれ。まだ、言えん。');
      }
    }
  };
  function yasuTopics() {
    return [
      { t: '鍵をかけたときのこと', run: async function () {
        await say('yasu', '霧笛が短く3回鳴って……いつもみたいに煙草を一本吸って、それから南京錠をかけた。何時かなんて、いちいち見ちゃいねえよ。書くのは施錠簿だ。事務所に下がってる。');
      } },
      { t: '霧笛を鳴らした人', run: async function () {
        await say('yasu', '見てねえ。おれが来たとき、事務所にはもう誰もいなかった。灯りはついてたがな。');
      } },
      { t: '組合長とのこと', run: async function () {
        await say('yasu', '船の修理代を、ずっと待ってもらってる。「魚で返せ」って、笑ってくれてよ。……おれが、あの人を閉じこめるわけがねえだろう。');
      } }
    ];
  }
  var yasuShow = {
    dflt: ['わかんねえよ……。頭が、まわらねえ。', 'すまねえ。おれには、さっぱりだ。'],
    show: {
      e2_lever: async function () {
        await say('yasu', '革の手袋……？ 倉庫で革なんか使うやつはいねえよ。すぐ凍ってひび割れちまう。');
        await say('yasu', '今夜の港で革っていやあ、千石船長と、檜山さんの二人だけだな。');
        G.clue('e2_gloves');
      },
      e2_book: async function () {
        await say('yasu', 'おう、おれの字だ。……いつもどおりに書いた。いつもどおりにな。');
      },
      e2_ledger: async function () {
        await say('yasu', '1200万!? そんな金、うちの組合のどこにあったんだよ。');
      }
    }
  };
  function nagiTopics() {
    return [
      { t: '組合長の持ち物', run: async function () {
        await say('nagi', '上着、ぬれちゃったから脱がせたの。胸ポケットに、これが。……父さん、寝るときも離さなかった手帳。');
        await lookNotebook();
      } },
      { t: 'ここ何日かのこと', run: async function () {
        await say('nagi', 'ずっと「帳簿が合わない」って、夜中まで電卓を叩いてた……。誰にも言うなって、口止めされてたんだけど。');
        G.clue('e2_nagi');
      } },
      { t: '凪さんはずっとここに？', run: async function () {
        await say('nagi', '夕方から、ずっとこのカウンター。大みそかだもの、手を止めるひまなんてなかった。お客さん、みんな見てるよ。');
      } }
    ];
  }
  async function lookNotebook() {
    var ok = await G.look({ scene: 'cu_notebook', lead: '〔組合長の手帳〕\n最後のページ。気になる所をタップして読もう。', spots: [
      { id: 'sum', r: [36, 46, 60, 24], run: async function () {
        await n('組合長の太い字。「帳簿　1200万　合わない」。');
      } },
      { id: 'self', r: [36, 72, 74, 10], run: async function () {
        await n('そのすぐ下に。「本人に、先に聞く」。……名前は、書いていない。');
      } },
      { id: 'old', extra: true, r: [30, 88, 98, 20], run: async function () {
        await n('ページのいちばん下に、かすれた字で、もう一行。\n「96年秋の事故のこと、千景さんに話しておけば」');
        G.flag('isoNote', true);
      } }
    ] });
    if (ok) G.clue('e2_ledger');
    G.setScene('diner', {});
  }
  var nagiShow = {
    dflt: ['ごめん、わからない……。', 'うーん……父さんなら、わかるかも。'],
    show: {
      e2_frost3: async function () {
        await say('nagi', '……父さんの「3」だ。上が平らで、角ばってて。帳簿につける数字の癖なの。');
        await say('nagi', '目を覚まして、これを書いたんだ。……ひとりで、真っ暗な中で。');
      },
      e2_ledger: async function () {
        await say('nagi', '「先に聞く」……。父さんらしい。いきなり人前で責めたり、しない人だから。');
      }
    }
  };

  var warehouse = {
    office: { name: '倉庫の事務所', scene: 'office', state: function () { return { leverDown: false }; }, spots: function () {
      return [
        { id: 'chart', r: [6, 6, 44, 38], mark: [28, 10], run: async function () {
          await n('霧笛の合図表。\n長く1回＝作業はじめ\n短く3回＝中は無人、施錠せよ\n長く2回＝非常事態');
          G.clue('e2_rule');
        } },
        { id: 'lever', r: [58, 12, 20, 34], mark: [68, 18], run: async function () {
          await n('霧笛のレバー。壁一枚むこうは冷凍庫だ。冷えきった握りに、うっすら霜がついている。');
          var ok = await G.look({ scene: 'cu_lever', lead: '〔霧笛のレバー〕\n気になる所をタップして、近くで見よう。', spots: [
            { id: 'grip', r: [100, 14, 42, 42], run: async function () {
              await n('握りの霜に、細かい格子の型が押しついていた。……指の形に、四つ。');
              await say('ruka', '（軍手の編み目じゃない。もっと細かい。……革の、しぼの跡だ）', { label: '汐見ルカ（心の声）' });
            } },
            { id: 'plate', extra: true, r: [44, 10, 20, 100], run: async function () {
              await n('鉄の台座。「引く時間で長短を分けること」と、かすれたペンキの字。');
            } }
          ] });
          G.setScene('office', { leverDown: false });
          if (!ok) return 'again';
          G.clue('e2_lever');
        } },
        { id: 'gloves', r: [82, 12, 30, 16], run: async function () {
          await n('壁のフックに、使いこんだ綿の軍手が並んでいる。どれも、漁師の名前入りだ。');
          await n('フックの上に張り紙。「革手袋は凍って割れる。軍手を使うこと」');
          G.clue('e2_cotton');
        } },
        { id: 'ledger', r: [20, 78, 40, 24], mark: [40, 82], run: async function () {
          await n('開いたままの帳簿。数字のいくつかに、赤鉛筆で印がついている。');
          await say('ruka', '（組合長は、ここで帳簿を確かめていた。そこへ、誰かが来た）', { label: '汐見ルカ（心の声）' });
        } },
        { id: 'window', r: [116, 6, 40, 66], mark: [136, 20], run: async function () {
          await n('窓ぎわに、ひもで下げた帳面。表紙に「施錠簿」とある。');
          await n('今夜の欄には、ヤスさんの太い字。「23:50　施錠」。その下は、まだ空いている。');
          G.clue('e2_book');
          await n('窓の向こうに、冷凍庫の扉。外から南京錠がかかる造りだ。');
        } }
      ];
    } },
    freezer: { name: '冷凍庫の中', scene: 'freezer', state: function () { return { frost3: G.hasClue('e2_frost3'), breath: true, drag: true }; }, spots: function () {
      return [
        { id: 'door', r: [56, 14, 48, 60], mark: [80, 24], run: async function () {
          var ok = await G.look({ scene: 'cu_frost', lead: '〔扉の内側〕\n一面の霜。気になる所をタップして、近くで見よう。', spots: [
            { id: 'three', r: [62, 58, 30, 38], run: async function () {
              await n('霜の低いところに、指でなぞった跡がある。──「3」。');
              await say('ruka', '（組合長は目をさまして、閉じこめられたと気づいた。そして……「3」）', { label: '汐見ルカ（心の声）' });
              G.clue('e2_frost3');
            } },
            { id: 'edge', extra: true, r: [120, 20, 24, 70], run: async function () {
              await n('扉のふち。取っ手があるはずの場所に、何もない。外から鍵をかけられたら、中からは開けられない造りだ。');
              await n('扉は分厚い。どれだけ叩いても、送風機の音にかき消されて、外には聞こえないだろう。');
              G.clue('e2_door');
            } }
          ] });
          G.setScene('freezer', warehouse.freezer.state());
          if (!ok) return 'again';
        } },
        { id: 'floor', r: [28, 99, 104, 18], run: async function () {
          await n('床の霜に、二本の線。入り口から奥の棚まで、重い物を引きずった跡だ。その先に、扉のほうへ這って戻ったような、乱れた跡がある。');
          await say('ruka', '（殴った人は、組合長を引きずって、奥まで運んだ。……その人も、この中に入ったんだ）', { label: '汐見ルカ（心の声）' });
          G.clue('e2_drag');
        } },
        { id: 'thermo', r: [106, 16, 12, 24], mark: [112, 20], run: async function () {
          await n('温度計はマイナス25度。天井の送風機が、うなりながら冷たい風を吹きつける。ルカの髪にも肩にも、たちまち白い霜がついた。');
          G.clue('e2_thermo');
        } }
      ];
    } }
  };

  async function chSearch() {
    G.setTime('24:50'); G.setOnAir(true);
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n桟橋を歩いて、建物や人をタップしよう。\n人には、手帳の【手がかりを見せる】と、思いがけない話が聞けることもある。\n考えがまとまったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: '港の猫', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    await G.walk({
      scene: 'pier', worldW: 560, start: 180, nav: true,
      state: { npcs: [{ x: 292, look: 'yasu' }] },
      prompt: '〔霧ヶ浦港・桟橋〕\n行きたい所をタップしよう。建物の扉や人を調べられる。',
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
      deduceReady: function () { return missing().length === 0; },
      beat: G.once('beat2', function () { return KEYS.length - missing().length >= 7; }, async function () {
        G.setScene('diner', {});
        await say('nagi', 'ルカさん。ヤスさんも。……入って。体、冷えたでしょう。');
        await n('食堂の客は、もう帰っていた。カウンターに、年越しそばがふたつ。すっかりのびて、つゆを吸いきっている。');
        await say('nagi', '捨てられなくて。……食べてくれる？ 葱、多いけど。');
        await G.mood('のびたそばから、かすかに湯気が立っている。', [
          ['ひと口すすって、「おいしい」と言う', ['nagi', '嘘ばっかり。……父さんもね、いっつもそう言うの。のびてても、「うまい」って。'], [null, '凪さんは、少しだけ笑った。']],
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
          await n('ハルの進行表。「ハガキ（途中で霧笛3回入る）」「気象情報」「カウントダウン」「汽笛・年越し」。');
          G.clue('e2_log');
          await say('haru', 'あと、聴いてる人から電話がどんどん来てるんです。「何かあったのか」って。……みんな、心配してます。');
          await say('koga', '録音を聴き直した。何度聴いても、あの三回は倉庫の霧笛だ。……船長の「何だ今のは、聞こえんぞ」って声も、こっちのテープに残ってる。', { via: '中継回線' });
        } },
        { id: 'diner', x: 160, face: 1, r: [150, 62, 24, 38], mark: [160, 70], run: async function () {
          G.setScene('diner', {});
          await G.talkMenu('nagi', nagiTopics, nagiShow);
        } },
        { id: 'yasu', x: 280, face: 1, r: [286, 78, 12, 26], mark: [292, 76], run: async function () { await G.talkMenu('yasu', yasuTopics, yasuShow); } },
        { id: 'warehouse', x: 318, face: 1, r: [308, 58, 24, 42], mark: [318, 66], run: async function () {
          SND.play('door');
          await G.explore({ locs: warehouse, start: 'office', leave: true });
        } },
        { id: 'boat', x: 492, face: 1, r: [486, 60, 60, 40], mark: [530, 66], run: async function () {
          G.setScene('boat', { captain: true, hiyama: true });
          for (;;) {
            G.prompt('〔第三海神丸〕\n誰に話を聞く？');
            var c = await G.choose(['千石船長に話を聞く', '檜山さんに話を聞く', { text: '桟橋にもどる', cls: 'back' }]);
            if (c === 0) await G.talkMenu('sengoku', sengokuTopics, sengokuShow);
            else if (c === 1) await G.talkMenu('hiyama', hiyamaTopics, hiyamaShow);
            else break;
          }
        } }
      ]
    });
  }

  // =================================================================== 6. NOISE
  async function chNoise() {
    G.setTime('25:30'); G.setOnAir(true);
    G.setScene('freezer', { frost3: true, breath: true });
    await G.caption('25:30', 'THE DOOR', 1300);
    await n('冷凍庫の前に、四人が集まった。霜の上の「3」を、誰もが黙って見ている。');
    await say('hiyama', '……言いにくいのですが。第三海神丸の「3」では、ないでしょうか。');
    await n('千石船長は、何も言わなかった。');
    await say('yasu', 'ま、待ってくれよ。3時の「3」じゃねえのか。やられた時刻を残したんだ。');
    await say('nagi', '……父さんのことだもの。帳簿の数字かもしれない。ずっと、そればっかりだったから。');
    await say('ruka', '（読み方は、ひとつじゃない。……思いこみで決めたら、また誰かのせいにされる）', { label: '汐見ルカ（心の声）' });
    await G.caption('「3」を読む', 'READ THE MARK', 1500);
    await n('【「3」を読む】\n成り立たない読み方を、手がかりでひとつずつ消していこう。最後に残ったものが、組合長の伝えたかったことだ。');
    G.hintFn = function () { return { from: '雪国育ち', text: '後ろから殴られた人は、相手の顔を見ていませんよね。それに、もう手帳に書いてあることを、もう一度書くでしょうか。' }; };
    await G.phase(async function () {
      G.setScene('freezer', { frost3: true, breath: true });
      await G.testimony({
        who: 'hiyama', title: '扉の「3」',
        lead: '【「3」を読む】\n成り立たない読み方を選び、手がかりで消そう。',
        ask: '「{0}」\nこの読み方が成り立たない、と言える手がかりは？', attack: 'この読み方を消す', back: 'ほかの読み方を見る', broken: 'この読み方は、もう消した。',
        lines: [
          { key: 'a', who: 'hiyama', text: '第三海神丸の「3」。船の人間にやられたと書いた。' },
          { key: 'b', who: 'yasu', text: '3時の「3」。やられた時刻を書いた。' },
          { key: 'c', who: 'nagi', text: '帳簿の「3」。合わない数字のことを書いた。' },
          { key: 'd', who: 'ruka', text: '霧笛3回の「3」。聞こえた合図のことを書いた。' }
        ],
        need: ['a', 'b', 'c'],
        wrong: function (k) { if (k === 'd') return '……いや、この読み方は崩れない。消すのは、ほかの三つだ。'; return 'その手がかりでは、この読み方は消せない。'; },
        pairs: {
          a: { ok: ['e2_wound', 'e2_radio'], soft: { e2_captain: '船長がご自分で書いた日誌でしょう。それだけでは、何とも……。', e2_quarrel: 'ええ、言い争っていたそうですね。やはり、船長と何か……。' }, run: async function (id) {
            if (id === 'e2_radio') {
              await say('ruka', '霧笛が鳴ったとき、船長は船の無線で、灯台の古賀さんと話していました。テープにも声が残っています。船長には、鳴らせません。', { ref: ['e2_radio'] });
              await say('sengoku', '……ああ。やかましくて、聞き返した覚えがある。');
            } else {
              await say('ruka', '傷は後頭部です。組合長は後ろから殴られて、そのまま気を失った。相手の顔も、どこの船の人かも、見ていません。', { ref: ['e2_wound'] });
              await say('hiyama', '……見ていない相手のことは、書けませんか。');
            }
          } },
          b: { ok: ['e2_yasu', 'e2_book', 'e2_horn0'], run: async function () {
            await say('ruka', '組合長が閉じこめられたのは、年が明ける前です。ヤスさんが鍵をかけたあとに、港じゅうの汽笛が鳴った。3時は、まだ来ていません。', { ref: ['e2_yasu', 'e2_horn0'] });
            await say('yasu', 'そ、そうか……。そうだよな。');
          } },
          c: { ok: ['e2_ledger'], soft: { e2_nagi: 'ずっと悩んでたのは本当よ。だから、こんなときまで帳簿のことを……って思ったの。', e2_isomura: '帳簿を見に行ったんだもの。だから、帳簿のことかなって。' }, run: async function () {
            await say('ruka', '帳簿のことなら、胸ポケットの手帳に、もう書いてありました。「帳簿　1200万　合わない」。凍えた指で、もう一度書く必要はないんです。', { ref: ['e2_ledger'] });
            await say('nagi', '……うん。父さんは、同じことを二度書く人じゃない。');
          } }
        }
      });
    });
    await say('ruka', '残ったのは、霧笛の「3回」。もうろうとしながら、組合長はあの合図を聞いた。自分を閉じこめたのは、あの三回の霧笛だと、伝えたかったんです。', { shake: true, ref: ['e2_tape', 'e2_frost3'] });
    await say('sengoku', '……なら、霧笛を鳴らした奴を探せばいい。');
    await say('hiyama', '私も知りたいですね。……組合長を、あんな目に遭わせたのは誰なのか。');
    await say('ruka', '檜山さん。あなたの話を、もう一度聞かせてください。');
    G.setScene('office', { leverDown: false });
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: 'ラジオ少年', text: 'プラス2度の夜に霜はつかないし、レバーを握った手袋の跡も残ってる。船長さんの日誌には、何て書いてありました？' }; };
    await G.phase(async function () {
      G.setScene('office', { leverDown: false });
      await G.testimony({
        who: 'hiyama', title: '檜山の証言',
        lines: [
          { key: 'a', text: '放送が始まるころには、私はもう船にいましたよ。' },
          { key: 'd', text: '倉庫になど、今夜は一度も近づいていません。' },
          { key: 'e', text: '霧笛のレバーなど、触ったこともない。' },
          { key: 'g', text: '鍵をかけたのはヤスさんです。私は何もしていない。' }
        ],
        need: ['a', 'd', 'e'],
        wrong: function (k) { if (k === 'g') return '鍵をかけたのは、たしかにヤスさんだ。崩すなら別の所だ。'; return 'その手がかりでは、この証言は崩れない。'; },
        pairs: {
          a: { ok: ['e2_captain'], soft: { e2_hiyama_seen: '放送の前に、桟橋でお会いしたでしょう。あのあと、まっすぐ船へ行ったんですよ。', e2_coat: 'コートの話と、船に着いた時刻は、関係ありませんよ。' }, run: async function () {
            await say('ruka', '船長の航海日誌では、あなたが乗ったのは23時47分。放送が始まるどころか、気象情報まで読み終わったあとです。', { ref: ['e2_captain', 'e2_weather'] });
            await say('hiyama', '……少し、遅れただけですよ。懐炉を配るのに、手間どりましてね。');
          } },
          d: { ok: ['e2_coat'], soft: { e2_lever: '革の手袋の跡？ 革の手袋くらい、誰でも持っているでしょう。', e2_gloves: '革の手袋なら、千石さんだってしておられる。', e2_drag: '誰かが引きずった、というだけの話でしょう。' }, run: async function () {
            await say('ruka', '船に来たとき、あなたのコートの肩は霜で真っ白だったそうです。', { ref: ['e2_coat'] });
            await say('hiyama', '……霧が凍っただけでしょう。冬の夜ですから。');
            await G.presentAsk('霜が「霧が凍っただけ」ではない、と言える根拠は？', ['e2_weather', 'e2_thermo'], 'それでは、霜の出どころはわからない。');
            await say('ruka', '今夜の気温はプラス2度。放送でも読みました。霜はおりていない。', { ref: ['e2_weather'] });
            await say('ruka', 'あんな霜がつくのは、マイナス25度の冷凍庫の中だけです。組合長を引きずって、奥まで運んだ人の肩にも、ついたはずです。', { shake: true, ref: ['e2_thermo', 'e2_drag'] });
          } },
          e: { ok: ['e2_lever'], soft: { e2_gloves: '手袋をしているだけで、レバーに触ったことになるんですか。' }, run: async function () {
            await say('ruka', 'レバーの握りの霜に、革の手袋の型が押しついていました。倉庫で働く人は、みんな綿の軍手です。', { ref: ['e2_lever', 'e2_cotton'] });
            await say('hiyama', '革の手袋なら、千石さんもしておられる。なぜ、私だと？');
            await G.presentAsk('レバーを引いたのは船長ではない。そう言える手がかりは？', ['e2_radio', 'e2_captain'], 'それでは、船長だったかもしれない、という話は消えない。……霧笛が鳴ったとき、船長は何をしていた？');
            await say('ruka', '霧笛が鳴ったあの瞬間、船長は船の無線で古賀さんと話していました。残る革の手袋は、一人だけです。', { ref: ['e2_radio', 'e2_gloves'] });
          } }
        }
      });
    });
    await say('hiyama', '……どうして私が、組合長を。二十年の付き合いですよ。');
    await say('hiyama', '手袋に、霜に、日誌。……どれも、たまたまかもしれない。私が倉庫にいたところを、誰か見たとでも？');
    await n('誰も、答えられなかった。今夜の霧は、一歩先も見えない。');
    await say('koga', 'ルカ、音楽が終わる。マイク、戻すぞ。', { via: '中継回線' });
  }

  // =================================================================== 7. ON AIR
  async function chOnair2() {
    G.setTime('25:40'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('van', { playing: true });
    await G.caption('ON AIR推理', 'NEW YEAR\'S NIGHT', 1600);
    await say('ruka', '……霧ヶ浦港から、『ミッドナイト・コール』です。年が明けたばかりの港で、ひとりの人がけがをしました。命は、助かりました。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', '今夜、この放送を聴きながら港にいた方に、お願いがあります。ハガキを読んでいたとき、倉庫の霧笛が三回鳴りましたね。……あのころ、何か見ませんでしたか。', { label: '汐見ルカ（ON AIR）' });
    await n('言い終わらないうちに、中継車の電話が鳴りだした。一本、また一本。');
    await say('haru', 'ル、ルカさん、つながりっぱなしです！ ……メモ、読みますね。');
    await n('【つなぐ電話を選ぶ】\nリスナーは、時計のかわりに番組で覚えている。話の中身を読んで、放送につなぐ一本を選ぼう。');
    G.hintFn = function () { return { from: '港の猫', text: '番組の順番は、ハガキ、気象情報、カウントダウン。霧笛が鳴ったのは、ハガキの途中でしたよね。' }; };
    await G.phase(async function () {
      G.setScene('van', { playing: true });
      await G.askChoice('霧笛を鳴らして倉庫から出てきた人。その姿を見たのは、どの電話？', [
        '「気象情報のとき、食堂で凪ちゃんにそばのおかわりをもらったよ」',
        '「ハガキの途中で霧笛が鳴って、すぐあとだ。倉庫の前で人とぶつかった」',
        '「カウントダウンのとき、船の上で汽笛のひもを持つ檜山さんが見えた」',
        '「番組が始まる前、倉庫の前でヤスさんが煙草を吸ってたよ」'
      ], 1, '……ちがう。霧笛が鳴ったのは、ハガキを読んでいる途中。知りたいのは、その直後の、倉庫のまわりだ。');
      await say('caller', '酒屋だよ。配達の帰りにラジオを聴いててね。ルカちゃんがハガキを読んでる途中で、ビャアッ、ビャアッ、ビャアッ、と来た。', { via: '電話' });
      await say('caller', 'そのすぐあとだ。倉庫の戸口から飛びだしてきた人と、まともにぶつかった。霧で顔は見えなかったが……ひやっとしたんだよ。', { via: '電話' });
      await say('ruka', 'ひやっとした、というと？', { label: '汐見ルカ（ON AIR）' });
      await say('caller', 'コートがさ。冷蔵庫に顔をつっこんだみたいに、冷たかった。向こうは「失礼」って言って、海のほうへ走っていった。', { via: '電話' });
      await say('ruka', '（顔は、見ていない。でも……ぶつかったなら、何か残っているかもしれない）', { label: '汐見ルカ（心の声）' });
      await G.askChoice('酒屋のご主人に、何をたずねる？', ['相手の顔', 'ぶつかった場所に、落ちていた物', '正確な時刻'], 1, '……霧で顔は見えなかった、と言っていた。時計も見ていないだろう。ぶつかったときに、残った物は？');
      await say('ruka', 'ぶつかった場所に、何か落ちていませんでしたか。', { label: '汐見ルカ（ON AIR）' });
      await say('caller', 'ああ！ そういや、懐炉を拾ったんだ。まだあったかいのをいくつも、ひもで束ねたやつ。配達の荷物に入れたまま、忘れてたよ。', { via: '電話' });
    });
    await n('中継車の外で、小さな音がした。檜山が、空になったコートのポケットに手を入れたまま、立っていた。');
    await say('sengoku', '……今夜、港じゅうに懐炉を配ったのは、ひとりだけだ。');
    G.setScene('office', { leverDown: true });
    await say('ruka', '放送の前。組合長は、合わない帳簿を確かめに冷凍倉庫へ向かいました。', { label: '汐見ルカ（ON AIR）', ref: ['e2_isomura'] });
    await say('ruka', 'そこへ来た人が、組合長を後ろから殴り、冷凍庫の中に引きずって運んだ。', { label: '汐見ルカ（ON AIR）', ref: ['e2_wound', 'e2_drag'] });
    G.setScene('pier', { camX: 220, rx: 60, hornBlast: true, npcs: [] });
    await say('ruka', 'そして事務所のレバーを引き、霧笛を短く三回鳴らしました。「中は無人、施錠せよ」。', { label: '汐見ルカ（ON AIR）', ref: ['e2_rule', 'e2_lever'] });
    await say('ruka', '夜番の人は、決まりどおりに鍵をかけました。……悪いのは、その人の手じゃありません。その手を使った人です。', { label: '汐見ルカ（ON AIR）' });
    await n('倉庫の前で、ヤスさんが帽子をとって、目もとを押さえた。');
    G.setScene('boat', { horn: true, hiyama: true });
    await say('ruka', 'その人は船まで走り、0時には大勢の前で汽笛を鳴らした。……でも、肩についた霜と、落としてきた懐炉は、消せなかった。', { label: '汐見ルカ（ON AIR）', ref: ['e2_coat', 'e2_horn0'] });
    G.setScene('pier', { camX: 0, rx: 60, dir: 1, npcs: [{ x: 90, look: 'hiyama' }, { x: 120, look: 'sengoku' }, { x: 136, look: 'nagi' }] });
    await say('hiyama', '…………。');
    await say('hiyama', '……株で穴をあけたんです。少しずつ埋めるつもりだった。年が明けたら理事会だ、と聞いて、頭が真っ白になって。');
    await say('hiyama', '殴ったあと、怖くなって……あの合図を思いついた。鍵をかけるのはヤスさんだ。私じゃない。……そう、自分に言い聞かせた。');
    await say('nagi', '……父さんの手帳に、書いてあったよ。「本人に、先に聞く」って。', { ref: ['e2_ledger'] });
    await say('nagi', '理事会の前に、檜山さんと二人で話すつもりだったの。「二十年だぞ。言い分があるなら、先に聞いてやらんとな」って。……だから今夜、ひとりで確かめに行ったんだよ。');
    await n('長いあいだ、波の音だけが聞こえていた。');
    await say('hiyama', '……組合長は。……助かるんですね。');
    await say('nagi', '助かる。……だから、父さんに、自分で言って。');
    await n('檜山は、革の手袋をゆっくり外した。');
    G.setScene('van', { playing: true });
    await say('ruka', '……新しい年の最初の放送が、こんな話になってしまいました。霧ヶ浦灯台FM、『ミッドナイト・コール』。お相手は汐見ルカでした。', { label: '汐見ルカ（ON AIR）' });
    G.setOnAir(false); SND.play('onair');
  }

  // =================================================================== a fork: whose side to wait at until morning
  async function chWait() {
    G.hintFn = null; G.setTime('27:20'); G.setOnAir(false);
    G.setScene('pier', { camX: 0, rx: 60, dir: 1, npcs: [{ x: 96, look: 'yasu' }, { x: 136, look: 'sengoku', dir: 1 }] });
    await n('放送は終わった。組合長が目を覚ますまで、まだ何時間かある。霧の中に、背中が二つ見えた。');
    await n('倉庫の前に、鍵を握ったままのヤスさん。桟橋の端に、海を見ている千石船長。');
    if (await G.fork('mc2', '夜明けまで、どちらのそばにいよう。', ['ヤスさんと、倉庫の戸を閉めに行く', '千石船長と、桟橋の端に立つ']) === 0) {
      await say('yasu', 'ルカちゃん。……戸を、閉めなきゃならねえんだ。このままじゃ、魚がだめになっちまう。');
      await say('yasu', 'でもよ。手が、動かねえんだ。');
      await say('ruka', '一緒に行きます。');
      G.setScene('freezer', { frost3: true, breath: true });
      await n('冷凍庫の前で、ヤスさんは、大きく息を吸った。');
      await say('yasu', '誰か、いるかあ！', { shake: true });
      await n('返事はない。ヤスさんは中へ入って、奥の棚のうしろまで、ひとつずつ見て回った。');
      await say('yasu', 'いねえな！ 閉めるぞ！', { shake: true });
      await say('yasu', '……もう一回だけ、いいか。');
      await say('ruka', 'はい。何回でも。');
      await n('三回呼んで、三回待った。それから、ヤスさんは鍵をかけた。がちゃん、と重い音がした。');
      await say('yasu', '合図が鳴っても、もう、それだけじゃ閉めねえ。おれが呼んで、おれが見て、それから閉める。……三回だ。');
      await say('ruka', '（三回の霧笛のかわりに、三回の声。……この港の新しい年は、そうやって始まる）', { label: '汐見ルカ（心の声）' });
    } else {
      await n('船長は、ふり向かなかった。ルカは少しはなれて、となりに立った。');
      await say('sengoku', '冷えるぞ。中に入っとれ。');
      await say('ruka', '船長こそ。');
      await n('船長は自分の船から毛布を一枚持ってきて、だまってルカに渡した。');
      await say('sengoku', '……あんたの放送な。言い間違いが、多い。');
      await say('ruka', 'すみません。');
      await say('sengoku', '直さんでいい。あれが出ると、ああ、生きた人間がいま喋っとるんだ、と思う。……夜の海じゃ、それが助かる。');
      await n('霧の中で、灯台の光が、ゆっくりと回った。');
      await say('sengoku', '千景さんが起きたら……いや。起きる前に、言わにゃならんことが、あるんだがな。');
      await say('ruka', 'いつでも、聴いてます。');
      await say('sengoku', '……そうか。あんたは、そういう仕事だったな。');
      await say('ruka', '（それきり、船長は黙った。波の音だけを、ふたりで聴いていた）', { label: '汐見ルカ（心の声）' });
    }
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd2() {
    G.hintFn = null;
    G.setTime('30:50'); G.setOnAir(false);
    G.setScene('pier', { camX: 240, rx: 300, dir: 1, npcs: [{ x: 330, look: 'saginuma' }, { x: 270, look: 'yasu', dir: 1 }] });
    await G.caption('夜明け', 'NEW YEAR\'S DAY', 1400);
    await n('霧が切れて、県道の灯りが見えはじめたころ、一台の車が桟橋に入ってきた。');
    await say('saginuma', '県警の鷺沼だ。……また、あんたか。汐見ルカ。');
    await say('saginuma', '本人が、自分で駐在所に電話してきた。「私がやりました」とな。おれは、それを確かめに来ただけだ。ラジオは関係ない。');
    await say('ruka', 'はい。');
    await say('saginuma', '……それと、素人が現場を歩き回るな。レバーの霜なんぞ、もう溶けかけてるじゃないか。');
    await say('yasu', '溶ける前に見たのが、ルカちゃんだったんだよ。刑事さん。');
    await say('saginuma', '…………。');
    SND.play('door');
    await say('nagi', 'ルカさん！ ヤスさん！ ……父さん、起きた！');
    await say('nagi', '最初に何て言ったと思う？ 「そば、のびたか」だって。');
    await n('ヤスさんは、その場にしゃがみこんで、声をあげて泣いた。');
    await say('yasu', 'ルカちゃん……ありがとうよ。おれ、もう二度と、確かめずに鍵はかけねえ。');
    if (G.flag('isoNote')) {
      await say('ruka', '（組合長の手帳の最後の一行。「96年秋の事故のこと、千景さんに話しておけば」）', { label: '汐見ルカ（心の声）', ref: ['!isoNote'] });
    } else {
      await say('nagi', 'それとね、父さんの手帳に、もう一行あったの。「96年秋の事故のこと、千景さんに話しておけば」。……何のことだか、わかる？');
    }
    await say('ruka', '（1996年の秋。……夜光虫が、海で亡くなった年だ）', { label: '汐見ルカ（心の声）' });
    await n('桟橋の端で、千石船長が、ひとりで海を見ていた。何か言いたそうに、ルカを一度だけふり返って、船に戻っていった。');
    G.setScene('fogscape', { lit: true });
    await n('初日の出のなかで、灯台の光が、まだ小さく回っている。');
    await G.caption('第2話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n第3話「リクエストは死者から」へつづく。');
  }

  G.registerEpisode({
    id: 'ep2', rev: 2, title: '第2話　霧笛が三度鳴る夜', sub: '年越しの港に、割れた霧笛が三度鳴った', startTime: '23:20',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    forks: [{ id: 'mc2', name: '放送のあと、夜明けまで', ways: 2 }],
    chapters: [
      { id: 'open', title: '大みそかの桟橋', fn: chOpen },
      { id: 'onair1', title: '年越し中継', fn: chOnair1 },
      { id: 'found', title: '冷凍庫', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair2 },
      { id: 'wait', title: '夜明けまで', fn: chWait, fork: 'mc2' },
      { id: 'end', title: 'エピローグ', fn: chEnd2 }
    ]
  });
})();
