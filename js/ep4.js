/* Midnight Call — Episode 4 「周波数のアリバイ」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    yasu: { name: '漁協のヤスさん', face: 'yasu' }, saginuma: { name: '鷺沼', face: 'saginuma' }, sengoku: { name: '千石船長', face: 'sengoku' },
    iseki: { name: '井関', face: 'iseki' }, mashiba: { name: '真柴', face: 'mashiba' }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '放送のあと灯台に来るはずだった船長を、待っていた。' },
    sengoku: { name: '千石船長（66）', role: '第三海神丸の船長', face: 'sengoku', desc: '1996年の秋のことを、ルカに話すと約束していた。' },
    iseki: { name: '井関（52）', role: '霧見峠ドライブインの店主', face: 'iseki', desc: '元・第三海神丸の船員。1996年の冬に船を下り、峠で店を始めた。' },
    mashiba: { name: '真柴（40）', role: '長距離トラックの運転手', face: 'mashiba', desc: '毎週土曜の深夜、霧見峠のドライブインで休む常連。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師', face: 'yasu', desc: '船長の小屋の灯が消えないのに気づき、灯台へ知らせに来た。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: 'ヤスさんの知らせで小屋に駆けつけた。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '灯台FMの電波のことなら、誰よりくわしい。' },
    haru: { name: '真壁ハル（20）', role: '電話受付', face: 'haru', desc: '番組の進行表をつけている。' }
  };
  var CLUES = {
    e4_call: { name: '船長からの電話', cat: '証言', desc: '木曜、船長が局に電話してきた。「土曜の放送のあと、灯台に寄る。96年の秋のことを話す」（ハルの話）。', tl: false },
    e4_slip: { name: 'ルカの読み間違い', cat: '記録', desc: '24:22、ルカは放送でペンネーム「峠の狸」さんを「峠の猫」さんと読み間違え、すぐに言い直した。', tl: [['24:22', 'ルカがペンネームを読み間違える（放送）']] },
    e4_body: { name: '船長の遺体', cat: '物', desc: '小屋の床。頭を殴られている。小屋のストーブはまだ温かかった。', tl: false },
    e4_cups: { name: '二つの湯のみ', cat: '物', desc: '机に湯のみが二つ。船長は誰かを小屋に入れ、お茶を出していた。', tl: false },
    e4_tape: { name: '船長のカセット', cat: '記録', desc: '船長は毎週、番組をカセットに録っていた。24:26に戸を叩く音と、船長の「来たか。上がれ」。24:31に何かが倒れる音。テープは片面45分で、24:45に止まっていた。', tl: function () { return G.st.clueText.e4_tape === TAPE0 ? [] : [['24:26', 'テープ：小屋の戸を叩く音'], ['24:31', 'テープ：何かが倒れる音'], ['24:45', 'テープの片面が終わる']]; } },
    e4_chain: { name: 'チェーンのタイヤ跡', cat: '物', desc: '小屋の前の砂利に、タイヤ跡。雪道用のチェーンを巻いた車のものだ。', tl: false },
    e4_snow: { name: '雪の道', cat: '証言', desc: '今夜、雪が残っているのは霧見峠への山道だけ。港や岬の道に、チェーンはいらない（鷺沼の話）。', tl: false },
    e4_map: { name: '受信エリア図', cat: '物', desc: '灯台FMの電波が届く範囲の図。霧見峠は山の陰で、電波が届かない（古賀の話）。', tl: false },
    e4_dial: { name: '店のラジオ', cat: '物', desc: 'ドライブインのラジオは、AM局の深夜の演歌番組に合わせてある。FMには切り替わっていない。', tl: false },
    e4_register: { name: 'レジの記録', cat: '記録', desc: 'ドライブインのレジ。24:00から25:12まで、売り上げが一つもない。25:12に缶コーヒー1本。', tl: [['25:12', 'ドライブイン：今夜最初の売り上げ']] },
    e4_mashiba: { name: '真柴の証言', cat: '証言', desc: '真柴の運転日報に「25:10　霧見峠着」。着いたとき、店は真っ暗だった。井関が下の道から車で上がってきた。車のボンネットは温かかった。', tl: [['25:10', '真柴が店に着く。井関が下の道から車で戻る']] },
    e4_vanchain: { name: '井関の車', cat: '物', desc: '店の前の井関のワゴン車。タイヤにチェーンが巻いてあり、すきまに岬の白い貝殻の砂が詰まっている。', tl: false },
    e4_truck: { name: '真柴のトラック', cat: '証言', desc: '雪の峠を越える大型トラック。タイヤにはチェーン。岬の小道は狭くて、大型は入れない（ヤスさんの話）。', tl: false },
    e4_claim: { name: '井関の話', cat: '証言', desc: '「宵の口から、ずっと店にいた。ラジオでミッドナイト・コールを聴いてた。ルカさん、狸を猫って読み間違えたろう」', tl: false },
    e4_note: { name: '船長の手帳', cat: '物', desc: '最後のページ。「1月22日。土曜、井関に話す。そのあとルカさんに。もう隠さない」。前のページが一枚、破り取られている。', tl: false }
  };

  var TAPE0 = '船長は毎週、番組をカセットに録っていた。ルカの読み間違いの4分後に、戸を叩く音と、船長の「来たか。上がれ」。それから5分後に、何かが倒れる音。';

  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }
  function talk(who, text) { return say(who, text, { via: 'トークバック' }); }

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

  // =================================================================== 1. THE SHOW
  async function chOpen() {
    G.setTime('23:50'); G.setOnAir(false);
    G.setScene('booth', { onAir: false, time: '23:50', lampLit: false });
    await G.caption('2000年1月22日（土）　23:50', 'A PROMISE', 2200);
    G.person('ruka'); G.person('haru'); G.person('koga'); G.person('sengoku');
    await say('haru', 'ルカさん。木曜に、千石船長から電話がありました。');
    await say('haru', '「土曜の放送のあと、灯台に寄る。96年の秋のことを話す」って。');
    G.clue('e4_call');
    await talk('koga', '船長が局に来るなんて、何年ぶりだ。……海の話しかしねえ人が、何を話すつもりなんだか。');
    await think('（1996年の秋。夜光虫が……浜野澪さんが、海で亡くなった秋）');
    G.setOnAir(true); G.setTime('24:00'); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '24:00', lampLit: false });
    await onair('こんばんは。土曜の真夜中、霧ヶ浦灯台FM『ミッドナイト・コール』。お相手は汐見ルカです。');
    G.setTime('24:22'); G.patchScene({ time: '24:22' });
    await onair('ハガキを読みます。ペンネーム「峠の猫」さん──');
    await talk('koga', '……狸だ。');
    await onair('し、失礼しました。「峠の狸」さんです。狸さん、ごめんなさい。');
    await n('ガラスの向こうで、古賀さんが肩を揺らして笑っている。');
    G.clue('e4_slip');
    G.song('冬の港', 0);
    await n('曲が流れだす。放送は、いつもどおりに進んでいった。');
    G.setTime('25:40'); G.patchScene({ time: '25:40' });
    await onair('今夜は、放送のあとにお客さんが来ることになっています。海の人なので、時間には、私よりきっと正確です。');
    await n('ガラスの向こうで、古賀さんが、うなずいたように見えた。');
    G.setTime('26:00'); G.patchScene({ time: '26:00' });
    G.songOff();
    await onair('……今夜も、お相手は汐見ルカでした。おやすみなさい。');
    G.setOnAir(false); SND.play('onair');
    G.setScene('booth', { onAir: false, time: '26:05', lampLit: true });
    await n('放送が終わると、ルカは給湯室で湯をわかし、湯のみを二つ、机に並べた。');
    await say('koga', '……船長は、お茶は濃いめだ。覚えとけ。');
    await n('湯気が細くなり、やがて消えた。古賀さんが、三度目に窓の外を見た。');
    await say('koga', '海の男は、遅れるなら遅れると言ってくるもんだがな。');
    G.setTime('26:30'); G.setScene('booth', { onAir: false, time: '26:30', lampLit: true });
    await n('放送が終わって30分。船長は、来ない。');
    SND.play('bell'); G.person('yasu');
    await say('yasu', 'ルカちゃん！ 船長の小屋の灯が、ずっとついたままなんだ。電話にも出ねえ。心配で、警察にも電話しといた。');
    await say('ruka', '……行きましょう。');
  }

  // =================================================================== 2. THE CAPE (walk)
  async function chWalk() {
    G.setTime('26:45'); G.setOnAir(false);
    await G.caption('26:45　岬の小道', 'THE CAPE', 1600);
    var seen = {};
    await G.walk({
      scene: 'cape', worldW: 360, start: 60,
      state: { npcs: [{ x: 96, look: 'yasu' }] },
      prompt: '岬の小道を、船長の小屋まで歩こう（タップ、またはキーボードの ←→ と Enter）。',
      spots: [
        { id: 'yasu', x: 84, face: 1, r: [90, 78, 12, 26], mark: [96, 76], run: async function () {
          await say('yasu', '船長は毎週、あの小屋でルカちゃんの番組を録ってるんだ。「年寄りの楽しみだ」ってな。');
        } },
        { id: 'tracks', x: 262, face: 1, r: [248, 104, 54, 14], mark: [274, 104], run: async function () {
          G.setScene('cu_tracks', {});
          await n('小屋の前の砂利に、新しいタイヤ跡。はしご模様の跡が、等間隔についている。');
          await think('（雪道用のチェーンの跡だ。……この辺りに雪はないのに）');
          G.clue('e4_chain'); seen.tracks = true;
        } },
        { id: 'hut', x: 318, face: 1, exit: true, r: [326, 70, 12, 30], mark: [332, 74], run: async function () {
          SND.play('door');
          await n('戸に鍵はかかっていない。');
        } }
      ]
    });
  }

  // the tyre tracks can be walked past on the way in; they are needed later, so they are pointed out here if missed
  async function lookTracks() {
    if (G.hasClue('e4_chain')) return;
    await say('saginuma', '小屋の前の砂利を見ろ。妙な跡が残ってる。');
    G.setScene('cu_tracks', {});
    await n('小屋の前の砂利に、新しいタイヤ跡。はしご模様の跡が、等間隔についている。');
    await think('（雪道用のチェーンの跡だ。……この辺りに雪はないのに）');
    G.clue('e4_chain');
    G.setScene('hut', { radioOn: false });
  }

  // =================================================================== 3. THE HUT
  async function chFound() {
    G.setTime('26:55');
    G.setScene('hut', { radioOn: true });
    G.flash('purple'); SND.play('heart'); G.shake();
    await n('ストーブの火が、まだ赤い。その前の床に──');
    await n('千石船長が、倒れていた。');
    await say('yasu', '船長！ ……おい、船長！', { shake: true });
    await n('ヤスさんは床に膝をついて、船長の肩をゆすった。何度も、何度も。ルカがその手を止めるまで。');
    await n('頭を殴られている。床の血は、もう乾きかけていた。');
    G.clue('e4_body');
    await n('机の上には、湯のみが二つ。棚のラジカセは、電源が入ったまま止まっている。');
    G.clue('e4_cups');
    G.person('saginuma');
    await say('saginuma', '……ヤスさんから聞いて来た。汐見ルカ、またあんたか。');
    await say('saginuma', '誰かが訪ねてきて、船長を殴った。顔見知りだな。……問題は、いつ、誰がだ。');
    await say('saginuma', 'それと、表の道を見たか。雪が残ってるのは霧見峠への山道だけだ。この辺りでチェーンを巻く奴はいない。');
    G.clue('e4_snow');
    await lookTracks();
    await say('saginuma', '第一発見者は、ヤスさん、あんただ。今夜はどこにいた。');
    await say('yasu', '港で網を繕ってたよ！ おれが船長を殴るわけねえだろう！', { shake: true });
    await say('ruka', '鷺沼さん。ヤスさんの軽トラはチェーンを巻いていません。表の跡とは違います。');
    await say('saginuma', '……ふん。');
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('27:05');
    G.setScene('cu_tape', { counter: '0000' });
    await n('ラジカセのカセットを巻き戻して、再生する。今夜の番組が流れ出した。');
    G.setScene('cu_tape', { counter: '412', playing: true });
    await n('番組の中で、ルカがペンネームを読み間違える。……それから、ちょうど4分。');
    SND.play('knock');
    await n('──コン、コン。戸を叩く音。');
    await n('船長の声。「……来たか。上がれ」');
    G.setScene('cu_tape', { counter: '468', playing: true });
    SND.play('thud');
    await n('戸の音から、5分。曲が流れている途中で、ゴトン、と重い音。');
    await n('曲が終わると、ルカの声が流れはじめた。「さて、次のハガキです」。……何も知らない、明るい声だった。');
    await say('yasu', '……止めてくれねえか。');
    await n('ルカは、止めなかった。船長が毎週してくれたように、終わりまで聴いた。');
    G.setScene('cu_tape', { counter: '611' });
    await n('テープは片面45分。最後まで回って、かちり、と止まっていた。');
    G.clue('e4_tape', TAPE0);
    G.setScene('hut', { radioOn: false });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '夜の釣り人', text: '番組と一緒に録れた音なら、番組の時刻から足し算できますよね。読み間違いは、何時何分でしたっけ？' }; };
    await G.phase(async function () {
      await say('ruka', '船長は「来たか。上がれ」と言って、お茶まで出しています。約束していた相手です。');
      await G.askChoice('テープの音は、番組の時計で録れている。船長が倒れたのは、何時何分？', ['24時22分', '24時26分', '24時31分', '24時36分'], 2, '……もう一度、足してみよう。ルカが読み間違えた時刻と、4分と、5分。');
      G.clue('e4_tape', G.CLUES.e4_tape.desc);
      await say('ruka', '24時26分に誰かが訪ねてきて、24時31分に船長は倒れた。テープは、番組の時計で全部を録っていたんです。');
      await G.askChoice('その人は、どこから来て、どこへ帰った？', ['港の町', '霧見峠の山道', '灯台'], 1, '……小屋の前のタイヤ跡を、思い出して。');
      await say('ruka', 'タイヤにチェーン。雪があるのは、峠の山道だけ。……訪ねてきた人は、峠から来て、峠へ帰ったんです。', { flash: true });
    });
    await say('saginuma', '峠、か。この時間に峠にいる人間は、限られてるな。');
    await say('yasu', '霧見峠のドライブイン……。井関さんの店だ。井関さんは、昔、第三海神丸に乗ってた。');
    await think('（96年の秋の、第三海神丸。……船長は、その話をするはずだった）');
  }

  // =================================================================== 5. INVESTIGATION
  var KEYS = ['e4_tape', 'e4_chain', 'e4_snow', 'e4_map', 'e4_dial', 'e4_register', 'e4_mashiba', 'e4_truck', 'e4_vanchain', 'e4_claim', 'e4_note'];
  var WHERE = { e4_tape: '船長の小屋', e4_chain: '船長の小屋', e4_snow: '船長の小屋', e4_map: '灯台の局', e4_dial: 'ドライブイン', e4_register: 'ドライブイン', e4_mashiba: '霧見峠（店の外）', e4_truck: '船長の小屋', e4_vanchain: '霧見峠（店の外）', e4_claim: 'ドライブイン', e4_note: '船長の小屋' };
  var HINTS = {
    e4_map: { from: 'ラジオ少年', text: '灯台FMって、どこまで聴こえるんでしょう。山の向こうは、うちでは雑音だけです。' },
    e4_dial: { from: '演歌好き', text: '峠のドライブインって、いつも演歌が流れてますよね。' },
    e4_register: { from: '常連の運転手', text: 'あの店のレジ、売れた時刻がレシートに出るんですよ。' },
    e4_mashiba: { from: '常連の運転手', text: '土曜の夜中は、いつも同じトラックが停まってますよ。' },
    e4_truck: { from: '漁協のおかみ', text: '岬の小道って、大きな車も通れるんでしょうか。ヤスさんなら知ってるはず。' },
    e4_vanchain: { from: '雪国育ち', text: 'チェーンを巻いた車、峠の店の前に停まってませんでした？' },
    e4_claim: { from: '夜の釣り人', text: '店の主人に、今夜どこにいたか、聞いてみたらどうですか。' },
    e4_note: { from: '港の猫', text: '船長さん、何でも手帳に書く人でした。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function isekiTopics() {
    return [
      { t: '今夜、どこにいたか', run: async function () {
        await say('iseki', '宵の口から今まで、ずっとこの店だよ。客が来なくてね、ラジオでルカさんの番組を聴いてた。');
        await say('iseki', '嘘じゃない。ルカさん、名前を読み間違えたろう。狸を、猫って。古賀さんに直されてさ。');
        G.clue('e4_claim');
        await think('（……たしかに、生放送で読み間違えた。でも）');
      } },
      { t: '千石船長のこと', run: async function () {
        await say('iseki', '昔の船長だ。96年の冬に船を下りてから、ほとんど会ってない。……死んだのか。');
      } },
      { t: '1996年の秋のこと', run: async function () {
        await say('iseki', '……その話は、したくないね。');
      } }
    ];
  }
  function yasuTopics() {
    return [
      { t: '井関さんのこと', run: async function () {
        await say('yasu', '96年の冬に船を下りて、峠に店を出した。あの秋の事故のすぐあとだ。それきり、港には寄りつかねえ。');
      } },
      { t: '真柴さんのトラックのこと', run: async function () {
        await say('yasu', '長距離の運ちゃんか。海沿いの国道を通って、峠を越えていく。');
        await say('yasu', 'でもな、岬の小道は狭くて、大型トラックは入れねえよ。');
        G.clue('e4_truck');
      } },
      { t: '船長の録音', run: async function () {
        await say('yasu', '船長は毎週ここで番組を録って、日曜の朝に聴き直すんだ。「ルカちゃんの言い間違いを探すのが楽しみだ」ってな。');
      } }
    ];
  }
  function mashibaTopics() {
    return [
      { t: '今夜、通った道', run: async function () {
        await say('mashiba', '海沿いの国道だ。ラジオでルカちゃんの読み間違いを聴いてさ、ひとりで笑っちまったよ。狸だっての。');
        await say('mashiba', '峠の坂に入ったら、雑音になっちまったけどな。');
      } },
      { t: '今夜、何時に来たか', run: async function () {
        await say('mashiba', '毎週、だいたい同じころだよ。……細かい時刻？ なら日報だな。運転手は、着いたら書く決まりなんだ。ほら、「25:10　霧見峠着」。');
        await say('mashiba', 'いつもなら灯りがついてるのに、今夜は真っ暗でさ。寒いから足踏みして待ってたんだ。そしたら下の道から、井関さんのワゴンが上がってきた。');
        await say('mashiba', '「ちょっと買い出しに」だとよ。でも、こっちが触ったボンネットは温かかった。');
        G.clue('e4_mashiba');
      } },
      { t: '峠のラジオ', run: async function () {
        await say('mashiba', '灯台FM？ ここじゃ入らねえよ。山の陰だからな。下の海沿いまで降りれば、よく聴こえるがな。');
      } }
    ];
  }

  async function arrivePass() {
    G.setTime('27:45');
    G.setScene('pass', {});
    await G.caption('27:45　霧見峠', 'KIRIMI PASS', 1500);
    await n('鷺沼の車で40分。峠の山道を上る。岬では降っていなかった雪が、ここでは音もなく積もっていた。');
    await n('カーラジオは、坂の途中から雑音しか言わなくなった。');
    G.setScene('drivein', { mashiba: true });
    await say('iseki', 'いらっしゃい……って、警察か。こんな夜中に。');
    await say('saginuma', '千石船長が亡くなった。岬の小屋でな。');
    await n('井関の手が、一瞬だけ止まった。');
    await say('iseki', '……そうか。あの人も、もう年だったからな。');
    await say('mashiba', '船長って、第三海神丸の？ 井関さん、昔その船に乗ってたんだろ。', { label: '真柴（奥の席から）' });
    await say('iseki', '昔の話だ。');
    await think('（「年だったから」。……殴られたことは、まだ誰も言っていない）');
    await think('（でも、それだけじゃ足りない。確かめよう）');
  }

  async function chSearch() {
    G.person('iseki'); G.person('mashiba');
    if (!G.hasClue('e4_chain')) { G.setScene('hut', { radioOn: false }); await lookTracks(); }   // saves from older versions
    if (!G.resumed()) await arrivePass();
    G.setTime('27:55');
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n「移動」で場所を選び、光っている所を調べよう。\n手がかりが揃ったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? (HINTS[m[0]] || { from: '港の猫', text: 'まだ調べていない場所がありそうです。' }) : { from: '港の猫', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    var locs = {
      hut: { name: '船長の小屋', scene: 'hut', desc: '岬の先。船長が倒れていた。', state: function () { return { radioOn: false }; }, spots: function () {
        return [
          { id: 'note', r: [64, 52, 18, 10], mark: [72, 54], run: async function () {
            G.setScene('cu_note4', { torn: true });
            await n('船長の手帳。最後のページに、太い字。');
            await n('「1月22日。土曜、井関に話す。そのあとルカさんに。もう隠さない」');
            await n('その前のページが一枚、破り取られている。');
            G.clue('e4_note');
            G.setScene('hut', { radioOn: false });
          } },
          { id: 'radio', r: [108, 10, 38, 16], mark: [127, 12], run: async function () {
            await n('ラジカセ。テープは24時45分で止まっていた。');
            G.clue('e4_tape');
          } },
          { id: 'yasu', r: [0, 40, 26, 40], mark: [12, 44], run: async function () { await talkMenu('yasu', yasuTopics); } },
          { id: 'cups', r: [36, 52, 26, 10], mark: [48, 54], run: async function () {
            await n('湯のみが二つ。片方は、ほとんど飲まれていない。');
          } }
        ];
      } },
      pass: { name: '霧見峠（店の外）', scene: 'pass', desc: '山の上のドライブイン。雪が降っている。', state: function () { return {}; }, spots: function () {
        return [
          { id: 'van', r: [68, 76, 32, 18], mark: [84, 78], run: async function () {
            await n('店の前に、井関のワゴン車。タイヤにチェーンが巻いてある。');
            await n('チェーンのすきまに、白い砂が詰まっている。……岬の浜の、貝殻まじりの砂だ。');
            G.clue('e4_vanchain');
          } },
          { id: 'truck', r: [100, 62, 58, 28], mark: [124, 66], run: async function () {
            await n('真柴の大型トラック。太いタイヤに、雪道用のチェーンが巻いてある。');
            G.setScene('drivein', { mashiba: true, isekiThere: false });
            await talkMenu('mashiba', mashibaTopics);
            G.setScene('pass', {});
          } }
        ];
      } },
      drivein: { name: '霧見峠ドライブイン', scene: 'drivein', desc: '井関の店。', state: function () { return { slip: G.hasClue('e4_register') }; }, spots: function () {
        return [
          { id: 'iseki', r: [64, 32, 32, 32], mark: [80, 34], run: async function () { await talkMenu('iseki', isekiTopics); } },
          { id: 'radio', r: [122, 16, 30, 14], mark: [137, 18], run: async function () {
            await n('棚のラジオ。目盛りはAMの局に合っている。演歌が、小さく流れている。');
            await n('切り替えのつまみは「AM」。FMには、なっていない。');
            G.clue('e4_dial');
          } },
          { id: 'register', r: [8, 52, 20, 12], mark: [18, 54], run: async function () {
            G.patchScene({ slip: true });
            await n('レジの記録。24時から25時12分まで、売り上げは一つもない。25時12分に、缶コーヒーが1本。');
            G.clue('e4_register');
          } }
        ];
      } },
      station: { name: '灯台の局（副調整室）', scene: 'subcon', desc: '古賀さんが待っている。', state: function () { return { tapeRolling: false, rukaInBooth: false, onAir: false }; }, spots: function () {
        return [
          { id: 'koga', r: [66, 30, 32, 32], mark: [82, 32], run: async function () {
            await say('koga', '電波の届く範囲か。……この図を見ろ。');
            G.setScene('cu_areamap', {});
            await say('koga', 'うちの電波は弱い。海沿いならよく届くが、霧見峠は山の陰だ。あそこじゃ、うちの番組は雑音しか聴こえねえ。');
            G.clue('e4_map');
            G.setScene('subcon', locs.station.state());
          } },
          { id: 'haru', r: [0, 60, 30, 50], mark: [14, 70], run: async function () {
            await say('haru', '船長の電話、思い出しました。「先に井関に話す。あいつにも、もう楽になってほしい」って言ってたんです。');
          } },
          { id: 'log', r: [114, 66, 38, 44], mark: [132, 76], run: async function () {
            await n('ハルの進行表。「24:22　ハガキ（峠の狸さん）※読み間違い→訂正」');
            G.clue('e4_slip');
          } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'hut',
      beat: G.once('beat4', function () { return KEYS.length - missing().length >= 7; }, async function () {
        G.setScene('pass', {});
        await n('車の暖房に、かじかんだ手をかざす。鷺沼が、紙コップのコーヒーをひとつ、だまって差し出した。');
        await say('saginuma', '……あんた、なんで新聞をやめた。');
        await G.mood('フロントガラスに、雪が落ちては溶けていく。', [
          ['「直せなかった数字が、ひとつあるんです」', ['ruka', '記事の時刻が、変わっていたんです。気づいたのに、最後まで聞かなかった。'], ['saginuma', '時刻ひとつで、仕事を変えたのか。'], ['ruka', '時刻ひとつで、変わってしまうものもあります。']],
          ['「夜型なので」', ['saginuma', '……ふん。嘘は下手だな。'], [null, '鷺沼は、それ以上聞かなかった。']],
          ['「鷺沼さんは、なんで刑事に？」', ['saginuma', '質問に質問で返すな。……人の話を聞くのが、下手だったからだ。'], [null, '冗談なのか本気なのか、横顔からはわからなかった。']]
        ]);
        await n('しばらく、ワイパーの音だけがしていた。');
        await say('saginuma', '飲んだら行くぞ。……船長が、待ってる。');
      }),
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
      deduceReady: function () { return missing().length === 0; }
    });
  }

  // =================================================================== 6. NOISE
  async function chNoise() {
    G.setTime('29:10');
    G.setScene('drivein', { mashiba: false, slip: true });
    await G.caption('29:10', 'KIRIMI PASS', 1300);
    await say('iseki', 'なんだ、まだいたのか。おれはずっとここにいたって、言ったろう。');
    await say('saginuma', '汐見ルカ。チェーンの車なら、真柴のトラックもだ。しかも、あんたの番組を聴きながら、海沿いを走っていたと言ってる。……なぜ、井関なんだ。');
    if (!G.hasClue('e4_truck')) {
      await think('（ヤスさんが言っていた。……岬の小道は、狭い）');
      G.clue('e4_truck');
    }
    G.hintFn = function () { return { from: '漁協のおかみ', text: '船長さんの小屋までの道、ずいぶん細かったですよね。' }; };
    await G.phase(async function () {
      G.setScene('drivein', { mashiba: false, slip: true });
      await G.presentAsk('小屋の前の跡は、真柴のトラックのものではない。そう言える手がかりは？', ['e4_truck'], 'それでは、真柴さんのトラックを外せない。……小屋へ行く道は、どんな道だった？');
    });
    await say('ruka', '岬の小道は狭くて、大型トラックは入れません。小屋の前まで行けたのは、チェーンを巻いた、もっと小さな車です。');
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: 'ラジオ少年', text: '峠でラジオが入らないなら、読み間違いを聴けた人は、どこにいたんでしょう。' }; };
    await G.phase(async function () {
      G.setScene('drivein', { mashiba: false, slip: true });
      await G.testimony({
        who: 'iseki', title: '井関の証言',
        lines: [
          { key: 'a', text: '宵の口から今まで、この店から一歩も出ていない。' },
          { key: 'b', text: '店でミッドナイト・コールを聴いてた。狸と猫の読み間違いを知ってるのが、その証拠だ。' },
          { key: 'c', text: '船長の小屋になんて、もう何年も行っていない。' },
          { key: 'd', text: '船長とは、昔の船仲間だ。' }
        ],
        need: ['a', 'b', 'c'],
        wrong: function (k) { if (k === 'd') return '……それは本当だ。ほかを当たろう。'; return 'その手がかりでは、この証言は崩れない。'; },
        pairs: {
          a: { ok: ['e4_mashiba', 'e4_register'], soft: { e4_vanchain: 'その砂がいつ付いたかなんて、わからねえだろう。今夜とはかぎらねえ。' }, run: async function () {
            await say('ruka', '真柴さんの日報では、店に着いたのが25時10分。灯りは消えていて、あなたは下の道から車で上がってきた。ボンネットは、まだ温かかった。');
            await say('ruka', 'レジにも、24時から25時12分まで売り上げが一つもありません。');
            await say('iseki', '……買い出しに行ってただけだ。');
          } },
          b: { ok: ['e4_map', 'e4_dial'], soft: { e4_slip: 'そうだ。あんたは確かに読み間違えた。聴いてなきゃ、知りようがねえだろう。', e4_mashiba: '真柴は25時すぎに来た客だ。読み間違いのときのことなんて、知らねえだろう。' }, run: async function (id) {
            if (id === 'e4_dial') {
              await say('ruka', '店のラジオは、AMの演歌番組に合わせてあります。FMには切り替えていない。');
              await say('iseki', '……車のラジオで聴いてたんだよ。店の前でな。');
              await G.presentAsk('店の前の車のラジオでも、番組は聴けない。そう言える手がかりは？', ['e4_map'], 'それでは、聴けなかったとは言えない。……灯台の電波は、どこまで届く？');
              await say('ruka', '霧見峠は山の陰で、灯台FMの電波は届きません。さっき鷺沼さんの車のラジオも、坂の途中で雑音になりました。');
            } else {
              await say('ruka', '霧見峠は山の陰で、灯台FMの電波は届きません。さっき鷺沼さんの車のラジオも、坂の途中で雑音になりました。');
              await say('iseki', '……ふだんは入らねえよ。でも今夜は、たまたま店のラジオに入ったんだ。');
              await G.presentAsk('店のラジオで聴いたのではない。そう言える手がかりは？', ['e4_dial'], 'それでは、店のラジオのことはわからない。……あのラジオの目盛りは、どこに合っていた？');
              await say('ruka', '店のラジオは、AMの演歌番組に合わせてありました。切り替えのつまみも、AMのままです。');
            }
            await say('ruka', 'それでもあなたは、私の読み間違いを知っていた。言い直すところまで。……生で聴けたのは、電波の届く場所にいたからです。', { flash: true });
            await say('ruka', '……あなたのアリバイが、あなたのいた場所を教えているんです。', { shake: true });
          } },
          c: { ok: ['e4_chain', 'e4_vanchain'], run: async function (id) {
            await say('ruka', '船長の小屋の前に、チェーンを巻いたタイヤの跡がありました。雪道を走る車の跡です。');
            await say('iseki', 'チェーンの車なんて、峠に来る車はみんなそうだ。');
            await say('ruka', 'あなたのワゴンのチェーンには、岬の浜の白い貝殻の砂が詰まっていました。峠にはない砂です。', { shake: true });
          } }
        }
      });
    });
    await say('iseki', '……おれが船長を殺したって言うのか。証拠はあるのかよ。');
    await say('saginuma', '……井関は、おれが見てる。あんたは灯台へ戻れ。放送、するんだろう。');
    await say('ruka', '古賀さんに、もう一度電波を出してもらいます。……船長も、きっと聴いていてくれるから。');
  }

  // =================================================================== 7. ON AIR
  async function chOnair() {
    G.setTime('29:55'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '29:55', lampLit: true });
    await G.caption('ON AIR推理', 'DAWN BROADCAST', 1600);
    await talk('koga', '臨時放送だ。局長がいたら、何て言うかな。……いけ、ルカ。');
    await onair('おはようございます。霧ヶ浦灯台FM、臨時放送です。今夜、千石船長が亡くなりました。');
    await onair('聴いてほしいのは、一台の車の話です。その車が今夜、どこを走っていたか。……地図を思い浮かべながら、聴いてください。');
    await n('【車の道すじ】\n犯人の車は、それぞれの時刻にどこにいた？ 時刻を選び、地図か下のボタンで場所を決めよう。');
    G.hintFn = function () { return { from: 'ラジオ少年', text: '24時22分の読み間違いを聴けるのは、電波の届く所だけ。しかも、その4分後には……。' }; };
    await G.phase(async function () {
      await G.route({
        title: '車の道すじ', scene: 'cu_areamap', go: 'この道すじで話す',
        lead: '【車の道すじ】\n犯人の車は、それぞれの時刻にどこにいた？',
        places: [
          { id: 'A', name: '霧見峠', short: '峠', x: 121, y: 65 }, { id: 'B', name: '海沿いの道', short: '海沿い', x: 64, y: 58 }, { id: 'C', name: '船長の小屋', short: '小屋', x: 74, y: 84 },
          { id: 'D', name: '灯台', short: '灯台', x: 52, y: 70 }, { id: 'E', name: '港の町', short: '港', x: 60, y: 102 }
        ],
        slots: [
          { label: '24:22　読み間違いを聴く', ok: ['B', 'C'], wrong: '……24時22分。番組が聴けて、4分後には小屋の戸を叩ける。そんな場所は、どこ？' },
          { label: '24:26　戸を叩く音', ok: ['C'], wrong: '……24時26分の音は、船長のテープに残っていた。どこで録ったテープだった？' },
          { label: '24:31　何かが倒れる音', ok: ['C'], wrong: '……24時31分の音も、同じテープに残っていた。' },
          { label: '25:10　真柴が見た車', ok: ['A'], wrong: '……25時10分、真柴さんはどこで、上がってくる車を見た？' }
        ]
      });
      G.setScene('booth', { onAir: true, time: '30:00', lampLit: true });
    });
    await onair('船長の手帳には、こうありました。「土曜、井関に話す。そのあとルカさんに。もう隠さない」。……1996年の秋の、海の上のことです。');
    G.setScene('cape', { camX: 200, rx: 250, npcs: [], hutLit: true });
    await onair('24時22分。犯人は、岬へ向かう車の中で、この番組を聴いていました。私が名前を読み間違えた、あの瞬間を。');
    G.setScene('cu_tape', { counter: '412', playing: true });
    await onair('24時26分。船長の小屋の戸を叩く。船長はお茶を出して、話を始めた。そして24時31分。');
    G.setScene('pass', {});
    await onair('犯人は峠へ戻り、25時10分、何食わぬ顔で店に帰った。「ずっと店でラジオを聴いていた」と言うために。');
    G.setScene('cu_areamap', {});
    await onair('でも、霧見峠は山の陰。この番組は、あそこでは聴こえないんです。');
    await onair('あの読み間違いを生で聴けた人は、海沿いにいた。……井関さん。あなたです。', { shake: true, flash: true });
    G.setOnAir(false);
    G.setScene('drivein', { mashiba: false, dialAM: false });
    await n('──峠のドライブイン。井関は、ラジオのつまみをFMに回した。雑音しか聴こえなかった。');
    await say('iseki', '……船長は、全部しゃべるつもりだった。96年の秋のことを。');
    await say('iseki', 'おれは止めに行っただけだ。話をやめてくれって。そしたら船長が「お前も、もう楽になれ」って……。');
    await n('雑音の中で、井関は自分の手を見ていた。');
    await say('iseki', '……あの人、おれの湯のみを、まだ取ってあったんだ。船に乗ってたころの、欠けたやつを。');
    await say('iseki', '茶をついでくれたのに、ひと口も飲めなかった。……ひと口くらい、飲めばよかった。');
    await say('saginuma', '……井関。話は署で聞く。');
    G.setOnAir(true); G.setScene('booth', { onAir: true, time: '30:15', lampLit: true });
    await onair('千石船長。お話、聞けませんでした。……でも、必ず最後まで聞きにいきます。');
    G.setOnAir(false); SND.play('onair');
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd() {
    G.hintFn = null;
    G.setTime('30:40'); G.setOnAir(false);
    G.setScene('pass', { van: false });
    await say('iseki', '……ルカさん。ひとつだけ。');
    await say('iseki', '1996年の秋、第三海神丸には、船長とおれと、澪ちゃんのほかに──');
    await say('iseki', 'もう一人、乗っていた。', { shake: true });
    await say('ruka', '……誰ですか。');
    await n('井関は、雪の降る暗い山道を見た。');
    await say('iseki', '船長の手帳の、破れたページに書いてある。……ページは、おれが燃やした。悪いな。');
    G.setScene('cape', { camX: 200, rx: 280, npcs: [{ x: 300, look: 'yasu', dir: 1 }], hutLit: false, tracks: false });
    await say('yasu', 'ルカちゃん。船長の小屋、おれがしばらく見とくよ。ラジカセも、そのままにしとく。');
    await say('ruka', 'ありがとう、ヤスさん。……来週も、録っておいてください。');
    G.setScene('fogscape', { lit: true });
    await n('夜が明けはじめた。霧の向こうで、灯台の光が回っている。');
    await G.caption('第4話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n最終話「夜光虫」へつづく。');
  }

  G.registerEpisode({
    id: 'ep4', title: '第4話　周波数のアリバイ', sub: '放送のあとに来るはずの船長が、来なかった', startTime: '23:50',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    chapters: [
      { id: 'open', title: '約束', fn: chOpen },
      { id: 'walk', title: '岬の小道', fn: chWalk },
      { id: 'found', title: '船長の小屋', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'end', title: 'エピローグ', fn: chEnd }
    ]
  });
})();
