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
    sengoku: { name: '千石船長（66）', role: '第三海神丸の船長', face: 'sengoku', desc: '1996年の秋のことを、ルカに話すと約束していた。……約束の夜に、いなくなった。' },
    iseki: { name: '井関（52）', role: '霧見峠ドライブインの店主', face: 'iseki', desc: '1996年の冬に、峠で店を始めた。無口で、昔の話をしたがらない。' },
    mashiba: { name: '真柴（40）', role: '長距離トラックの運転手', face: 'mashiba', desc: '毎週土曜の深夜、霧見峠のドライブインで休む常連。ミッドナイト・コールのリスナー。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師', face: 'yasu', desc: '船長の小屋の灯が消えないのに気づき、灯台へ知らせに来た。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '船長は海に落ちたと見て、夜の海をさがしている。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '灯台FMの電波のことなら、誰よりくわしい。中継車でルカを峠へ送る。' },
    haru: { name: '真壁ハル（20）', role: '電話受付', face: 'haru', desc: 'ルカと古賀のいない局を、ひとりで守っている。' }
  };
  var CLUES = {
    e4_call: { name: '船長からの電話', cat: '証言', desc: '木曜、船長が局に電話してきた。「土曜の放送のあと、灯台に寄る。96年の秋のことを話す」（ハルの話）。', tl: false },
    e4_slip: { name: 'ルカの読み間違い', cat: '記録', desc: '24:22、ルカは放送でペンネーム「峠の狸」さんを「峠の猫」さんと読み間違え、すぐに言い直した。', tl: [['24:22', 'ルカがペンネームを読み間違える（放送）']] },
    e4_body: { name: '小屋の床', cat: '物', desc: '船長の姿はない。椅子が一つ倒れ、ストーブの角と床に、血が少し。ストーブには、まだ火が残っていた。', tl: false },
    e4_cups: { name: '二つの湯のみ', cat: '物', desc: '机に湯のみが二つ。船長は誰かを小屋に入れ、お茶を出していた。客のほうの湯のみは、ふちの欠けた古いもの。お茶は、減っていない。', tl: false },
    e4_tape: { name: '船長のカセット', cat: '記録', desc: '船長は毎週、番組をカセットに録っていた。24:26に戸を叩く音と、船長の「来たか。上がれ」。24:31に何かが倒れる音。そのあと、床を引きずる音と、車の走り去る音。', tl: function () { return G.st.clueText.e4_tape === TAPE0 ? [] : [['24:26', 'テープ：小屋の戸を叩く音'], ['24:31', 'テープ：何かが倒れる音。そのあと、車が走り去る']]; } },
    e4_chain: { name: 'チェーンのタイヤ跡', cat: '物', desc: '小屋の前の砂利に、雪道用のチェーンを巻いた車の跡。来たときの跡より、帰りの跡のほうが深い。', tl: false },
    e4_snow: { name: '雪の道', cat: '証言', desc: '今夜、雪が残っているのは霧見峠への山道だけ。港や岬の道に、チェーンはいらない（ヤスさんの話）。', tl: false },
    e4_truck: { name: '岬の小道', cat: '証言', desc: '岬の小道は狭くて、軽トラか、せいぜいワゴン車まで。大きな車は曲がりきれない（ヤスさんの話）。', tl: false },
    e4_note: { name: '船長の手帳', cat: '物', desc: '最後のページ。「1月22日。先に、あいつに話す。そのあとルカさんに。もう隠さない」。前のページが一枚、破り取られている。', tl: false },
    e4_sagi: { name: '鷺沼の見立て', cat: '証言', desc: '「酔ったか、よろけたかして頭を打ち、ふらついて外へ出て、海に落ちた」。鷺沼は船を集めて、岬の沖をさがしている。', tl: false },
    e4_map: { name: '受信エリア図', cat: '物', desc: '灯台FMの電波が届く範囲の図。霧見峠は山の陰で、電波が届かない（古賀の話）。上ってくる坂の途中で、カーラジオも雑音に変わった。', tl: false },
    e4_dial: { name: '店のラジオ', cat: '物', desc: 'ドライブインのラジオは、AM局の深夜の演歌番組に合わせてある。切り替えのつまみも、AMのまま。', tl: false },
    e4_register: { name: 'レジの記録', cat: '記録', desc: 'ドライブインのレジ。24:00から25:12まで、売り上げが一つもない。25:12に缶コーヒー1本。', tl: [['25:12', 'ドライブイン：今夜最初の売り上げ']] },
    e4_log: { name: '真柴の日報', cat: '記録', desc: 'トラックの運転日報。今夜の欄に「24:20　霧見峠着」。', tl: [['24:20', '真柴の日報「霧見峠着」']] },
    e4_mashiba: { name: '真柴の証言', cat: '証言', desc: '日報の24:20は嘘で、本当に着いたのは、缶コーヒーを買う少し前。店は真っ暗で、井関が下の道から車で上がってきた。車のボンネットは温かかった。', tl: [['25:10', '（ごろ）真柴が店に着く。井関が下の道から車で戻る']] },
    e4_vanchain: { name: '井関の車', cat: '物', desc: '店の前の井関のワゴン車。タイヤにチェーンが巻いてあり、すきまに、貝殻のまじった白い砂が詰まっている。', tl: false },
    e4_claim: { name: '井関の話', cat: '証言', desc: '「宵の口から、ずっと店にいた。ラジオでミッドナイト・コールを聴いてた。ルカさん、狸を猫って読み間違えたろう」', tl: false },
    e4_photo: { name: '第三海神丸の写真', cat: '物', desc: 'ドライブインの壁に、額を外したばかりの四角い跡。伝票の束の下に、その写真があった。第三海神丸の前に、千石船長と、若い井関。', tl: false },
    e4_shed: { name: '店の裏の物置', cat: '物', desc: '店の裏の、古い物置。太い南京錠がかかっていて、呼んでも返事はない。まわりは真っ白なのに、屋根にだけ雪がない。', tl: false },
    e4_blanket: { name: '消えた毛布', cat: '証言', desc: '店の奥の仮眠用の毛布が、今夜は一枚もない。いつも置いてある石油ストーブも、一つ足りない（真柴の話）。', tl: false }
  };

  var TAPE0 = '船長は毎週、番組をカセットに録っていた。ルカの読み間違いの4分後に、戸を叩く音と、船長の「来たか。上がれ」。それから5分後に、何かが倒れる音。そのあと、床を引きずる音と、車の走り去る音。';

  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }
  function talk(who, text) { return say(who, text, { via: 'トークバック' }); }

  // =================================================================== 1. THE SHOW
  async function chOpen() {
    G.setTime('23:50'); G.setOnAir(false);
    G.setScene('booth', { onAir: false, time: '23:50', lampLit: false });
    await G.caption('2000年1月22日（土）　23:50', 'A PROMISE', 2200);
    G.person('ruka'); G.person('haru'); G.person('koga'); G.person('sengoku');
    if (G.way('mc3') === 1) {
      await say('haru', 'たばこ屋の千代さんから、ハガキが来てますよ。「ラジオの声が変だったって、みんなに笑われたわ」ですって。');
    }
    if (G.way('mc3') === 2) {
      await say('haru', '……白石学さんから、短い手紙が来てました。「あの曲の名前を、言わせてくれて、ありがとう」って。');
    }
    await say('haru', '聞いてください。昨日、局長の指が動いたんです。わたしがハガキを読んでたら、ちょっとだけ。');
    await say('ruka', '……ほんとに？');
    await say('haru', 'ほんとです。……あ、それと、木曜に、千石船長から電話がありました。');
    await say('haru', '「土曜の放送のあと、灯台に寄る。96年の秋のことを話す」って。');
    if (G.way('mc2') === 2) {
      await say('ruka', '（「いつでも、聴いてます」。……桟橋で言ったことを、船長は覚えていてくれた）', { label: '汐見ルカ（心の声）' });
    }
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
    G.setScene('guest', { kuonThere: false, face: 'koga' });
    await n('放送が終わると、ルカは給湯室で湯をわかし、湯のみを二つ、机に並べた。');
    await say('koga', '……船長は、お茶は濃いめだ。覚えとけ。');
    await n('湯気が細くなり、やがて消えた。古賀さんが、三度目に窓の外を見た。');
    await say('koga', '海の男は、遅れるなら遅れると言ってくるもんだがな。');
    G.setTime('26:30');
    await n('放送が終わって30分。船長は、来ない。');
    SND.play('bell'); G.person('yasu');
    G.setScene('phone', { lineLit: -1 });
    await say('yasu', 'ルカちゃん！ 船長の小屋の灯が、ずっとついたままなんだ。戸を叩いても、返事がねえ。');
    await say('yasu', 'あの人が灯をつけたまま寝るなんて、ありえねえよ。……油がもったいねえって、いつも怒るくらいなんだから。');
    await say('ruka', '……行きましょう。');
    await say('koga', '俺は局に残る。何かあったら、すぐ電話をよこせ。');
  }

  // =================================================================== 2. THE CAPE (walk)
  async function chWalk() {
    G.setTime('26:45'); G.setOnAir(false);
    await G.caption('26:45　岬の小道', 'THE CAPE', 1600);
    await G.walk({
      scene: 'cape', worldW: 360, start: 60,
      state: { npcs: [{ x: 96, look: 'yasu' }] },
      prompt: '岬の小道を、船長の小屋まで歩こう（タップ、またはキーボードの ←→ と Enter）。',
      spots: [
        { id: 'yasu', x: 84, face: 1, r: [90, 78, 12, 26], mark: [96, 76], run: async function () {
          await say('yasu', '船長は毎週、あの小屋でルカちゃんの番組を録ってるんだ。「年寄りの楽しみだ」ってな。');
        } },
        { id: 'tracks', x: 262, face: 1, r: [248, 104, 54, 14], run: async function () { return await lookTracks(); } },
        { id: 'hut', x: 318, face: 1, exit: true, r: [326, 70, 12, 30], mark: [332, 74], run: async function () {
          SND.play('door');
          await n('戸に鍵はかかっていない。');
        } }
      ]
    });
  }
  async function lookTracks() {
    var ok = await G.look({ scene: 'cu_tracks', lead: '〔小屋の前の砂利〕\n気になる所をタップして、近くで見よう。', spots: [
      { id: 'chain', r: [36, 0, 30, 120], run: async function () {
        await n('左の跡。はしごのような模様が、等間隔についている。');
        await say('ruka', '（雪道用のチェーンの跡だ。……この辺りに、雪はないのに）', { label: '汐見ルカ（心の声）' });
      } },
      { id: 'deep', r: [96, 0, 30, 120], run: async function () {
        await n('右の跡も、同じ模様。こちらは戸口の前から、道のほうへ出ていく跡だ。');
        await n('指を入れてみる。……さっきの跡より、ずっと深い。');
      } }
    ] });
    if (!ok) return 'again';
    G.clue('e4_chain');
  }

  // =================================================================== 3. THE HUT
  var KEY0 = ['e4_body', 'e4_cups', 'e4_tape', 'e4_chain', 'e4_snow', 'e4_truck', 'e4_note'];
  var ASK = {
    e4_body: '船長は、どこへ行った？ 床に、何か残っていない？', e4_cups: '船長は、ひとりだった？', e4_tape: '今夜の番組も、録っていたはず。', e4_chain: '小屋の外に、誰かが来た跡は？',
    e4_snow: 'この辺りで、タイヤにチェーンを巻く人がいる？', e4_truck: '岬の小道は、どんな車でも通れる？', e4_note: '船長は、今夜のことを、どこかに書いていない？',
    e4_map: '峠で、灯台FMは聴こえる？', e4_dial: '店のラジオは、何を流している？', e4_register: '店は、今夜ずっと開いていた？', e4_log: '真柴さんは、何時に峠に着いた？', e4_mashiba: '真柴さんの日報は、本当のことが書いてある？',
    e4_vanchain: '店の前の車は、今夜どこかへ行った？', e4_claim: '井関さんは、今夜どこにいた？', e4_photo: '井関さんは、船長と知り合いだった？', e4_shed: '店の裏には、何がある？', e4_blanket: '店の中で、いつもとちがうことは？'
  };
  function askList(m) { return G.tf('【気になること】\n{0}', m.slice(0, 3).map(function (k) { return G.T('・') + G.T(ASK[k]); }).join('\n')); }

  function yasuTopics() {
    return [
      { t: '船長のこと', run: async function () {
        await say('yasu', '昨日の昼も会ったよ。機嫌がよくてな。「土曜がすんだら、肩の荷がおりる」って。');
        await say('yasu', '……そんな人が、灯もストーブもつけっぱなしで、どこへ行くってんだ。');
      } },
      { t: 'この辺りの道', run: async function () {
        await say('yasu', '岬の小道か？ 見てのとおりさ。おれの軽トラか、せいぜいワゴンだな。それより大きいのは、最初の曲がり角でつっかえる。');
        G.clue('e4_truck');
        await say('yasu', '雪？ ここらは潮風で、積もりゃしねえ。残ってるのは、霧見峠へ上る山道だけだ。チェーンなんて、港じゃ誰も巻いてねえよ。');
        G.clue('e4_snow');
      } },
      { t: '船長の録音', run: async function () {
        await say('yasu', '船長は毎週ここで番組を録って、日曜の朝に聴き直すんだ。「ルカちゃんの言い間違いを探すのが楽しみだ」ってな。');
      } }
    ];
  }
  var yasuShow = {
    dflt: ['なんだろうな。……おれには、わからねえ。', 'すまねえ、頭が回らねえや。'],
    show: {
      e4_cups: async function () {
        await say('yasu', 'その欠けたやつ……。船長、まだ持ってたのか。第三海神丸で使ってた湯のみだよ。ひとり一つ、決まっててな。');
        await say('ruka', 'じゃあ、これは誰の？');
        await say('yasu', 'さあ……。もう何年も前だ。船を下りたやつの、だろうな。');
      },
      e4_note: async function () {
        await say('yasu', '「あいつ」……。誰のことだ。船長がそう呼ぶのは、船のもんくらいだが。');
      }
    }
  };
  async function hearTape(first) {
    if (first) {
      await n('棚のラジカセ。電源が入ったまま、テープは最後まで回って止まっている。');
      await n('ルカはテープを巻き戻して、再生した。今夜の番組が流れ出した。');
    }
    G.setScene('cu_tape', { counter: '412', playing: true });
    await n('番組の中で、ルカがペンネームを読み間違える。……それから、ちょうど4分。');
    SND.play('knock');
    await n('──コン、コン。戸を叩く音。');
    await n('船長の声。「……来たか。上がれ」');
    G.setScene('cu_tape', { counter: '468', playing: true });
    SND.play('thud');
    await n('戸の音から、5分。曲が流れている途中で、ゴトン、と重い音。');
    await n('誰かの声が、短く何か言った。曲にかぶって、聞きとれない。');
    await n('……床を、何かを引きずるような音。戸の開く音。車のエンジンがかかり、遠ざかっていく。');
    await n('曲が終わると、ルカの声が流れはじめた。「さて、次のハガキです」。……何も知らない、明るい声だった。');
    G.setScene('hut', HUT());
  }
  function HUT() { return { radioOn: false, body: false, chair: true, blood: true }; }

  async function chFound() {
    G.setTime('26:55');
    G.setScene('hut', HUT());
    SND.play('heart');
    await n('ストーブの火が、まだ赤い。その前で、椅子が一つ倒れていた。');
    await n('……誰も、いない。');
    await say('yasu', '船長！ ……おい、船長！');
    await n('ヤスさんは裏口を開けて、暗い海に向かって叫んだ。答えたのは、波の音だけだった。');
    if (G.way('mc2') === 1) {
      await n('ヤスさんは、三回呼んで、三回待った。');
    }
    await n('小屋の電話で、ヤスさんは駐在を呼んだ。受話器を持つ手が、ふるえていた。');
    await n('【小屋を調べる】\n気になる所をタップして、調べよう。光っていない所にも、何かあるかもしれない。');
    function missing0() { return KEY0.filter(function (k) { return !G.hasClue(k); }); }
    G.hintFn = function () { var m = missing0(); return m.length ? { from: '港の猫', text: ASK[m[0]] } : { from: '港の猫', text: 'ここで見られるものは、もう見たと思います。' }; };
    var locs = {
      hut: { name: '船長の小屋', scene: 'hut', desc: '岬の先。船長の姿はない。', state: function () { return Object.assign(HUT(), { yasu: true }); }, spots: function () {
        return [
          { id: 'floor', r: [48, 86, 74, 26], run: async function () {
            var ok = await G.look({ scene: 'cu_hutfloor', lead: '〔ストーブの前の床〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'corner', r: [96, 20, 36, 40], run: async function () {
                await n('ストーブの角に、血がついている。……殴ったあとではない。ここに、頭をぶつけた？');
              } },
              { id: 'drag', r: [14, 72, 82, 34], run: async function () {
                await n('床の埃に、二本の筋。かかとを引きずったような跡が、戸口のほうへのびている。');
              } },
              { id: 'chair', extra: true, r: [20, 16, 50, 40], run: async function () {
                await n('倒れた椅子。船長がいつも座っていたほうの、座布団のついた椅子だ。');
              } }
            ] });
            G.setScene('hut', locs.hut.state());
            if (!ok) return 'again';
            G.clue('e4_body');
          } },
          { id: 'cups', r: [36, 50, 26, 12], mark: [48, 52], run: async function () {
            await n('湯のみが二つ。片方は、ほとんど飲まれていない。');
            await n('飲まれていないほうは、ふちの欠けた、古い湯のみだった。');
            await say('ruka', '（お客さんに、欠けた湯のみを？ ……船長が？）', { label: '汐見ルカ（心の声）' });
            G.clue('e4_cups');
          } },
          { id: 'note', r: [64, 50, 18, 12], run: async function () {
            G.setScene('cu_note4', { torn: true });
            await n('船長の手帳。最後のページに、太い字。');
            await n('「1月22日。先に、あいつに話す。そのあとルカさんに。もう隠さない」');
            await n('その前のページが一枚、破り取られている。');
            G.clue('e4_note');
            G.setScene('hut', locs.hut.state());
          } },
          { id: 'radio', r: [108, 10, 38, 16], mark: [127, 12], run: async function () {
            await hearTape(true);
            G.clue('e4_tape', TAPE0);
            while (await G.choose(['もう一度、聴く', 'テープを止める']) === 0) await hearTape(false);
          } },
          { id: 'window', r: [10, 10, 36, 26], run: async function () {
            await n('窓の外に、灯台の光が回っている。……船長は毎晩、ここからあの灯を見ていた。');
          } },
          { id: 'yasu', r: [0, 44, 30, 34], mark: [16, 46], run: async function () { await G.talkMenu('yasu', yasuTopics, yasuShow); } }
        ];
      } },
      front: { name: '小屋の前', scene: 'cape', desc: '砂利の小道と、暗い海。', state: function () { return { camX: 200, npcs: [], hutLit: true, rx: 236 }; }, spots: function () {
        return [
          { id: 'tracks', r: [48, 102, 54, 16], run: async function () {
            var r = G.hasClue('e4_chain') ? null : await lookTracks();
            if (G.hasClue('e4_chain') && r !== 'again') { G.setScene('cape', locs.front.state()); return; }
            G.setScene('cape', locs.front.state()); return 'again';
          } },
          { id: 'cliff', r: [0, 62, 100, 22], run: async function () {
            await n('道の先は、低い崖。柵のロープはぴんと張ったまま、霜がついている。');
            await say('ruka', '（誰かが越えたなら、霜は落ちているはず）', { label: '汐見ルカ（心の声）' });
          } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'hut',
      deduce: async function () {
        var m = missing0();
        if (!m.length) return true;
        await say('ruka', '（……まだだ。わからないことが、残っている）', { label: '汐見ルカ（心の声）' });
        await n(askList(m));
        return false;
      },
      deduceReady: function () { return missing0().length === 0; }
    });
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('27:10');
    G.setScene('hut', Object.assign(HUT(), { doorOpen: true }));
    G.person('saginuma');
    await n('車の音がして、鷺沼が入ってきた。部屋をひと目見て、裏口から海をのぞきこむ。');
    await say('saginuma', 'ストーブに頭をぶつけて、ふらついて外へ出て、落ちた。……裏はすぐ崖だ。');
    await say('ruka', '鷺沼さん、このテープを聴いてください。誰かが来て──');
    await say('saginuma', 'あとで聴く。この水の冷たさだと、人間は一時間もたない。いまは海だ。');
    await say('saginuma', 'ヤスさん、船を出せる奴を全員起こしてくれ。岬の沖から潮下へ、順にさがす。');
    await say('yasu', 'わかった！');
    await n('二人は、暗い坂を駆け下りていった。');
    G.clue('e4_sagi');
    await say('ruka', '（鷺沼さんは、まちがっていない。もし海なら、一分を争う。……でも、もし、海じゃなかったら？）', { label: '汐見ルカ（心の声）' });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '夜の釣り人', text: '番組と一緒に録れた音なら、番組の時刻から足し算できますよね。読み間違いは、何時何分でしたっけ？' }; };
    await G.phase(async function () {
      await G.askChoice('テープの音は、番組の時計で録れている。小屋で何かが倒れたのは、何時何分？', ['24時22分', '24時26分', '24時31分', '24時36分'], 2, '……もう一度、足してみよう。ルカが読み間違えた時刻と、4分と、5分。');
      G.clue('e4_tape', G.CLUES.e4_tape.desc);
      await say('ruka', '24時26分に誰かが訪ねてきて、24時31分に、船長が倒れた。テープは、番組の時計で全部を録っていたんだ。', { ref: ['e4_tape', 'e4_slip'] });
      G.hintFn = function () { return { from: '港の猫', text: 'テープの続きと、小屋の前の跡。来たときと帰るときで、何かちがいませんでした？' }; };
      await G.presentAsk('船長は、海に落ちたのではない。そう言える手がかりは？', ['e4_tape', 'e4_chain'], 'それだけでは、海に落ちていないとは言えない。……倒れる音のあと、小屋で何があった？ 戸口の先に、何が残っていた？');
      await say('ruka', '倒れる音のあと、何かを引きずって、車が走り去っている。小屋の前の跡は、帰りのほうが深かった。', { ref: ['e4_tape', 'e4_chain'] });
      await say('ruka', '来たときより、重くなって帰った。……船長は、その車に乗せられたんだ。');
      G.hintFn = function () { return { from: '雪国育ち', text: 'タイヤにチェーンを巻くのは、雪のある道を走る人だけですよ。' }; };
      await G.askChoice('その車は、どこから来て、どこへ帰った？', ['港の町', '霧見峠の山道', '灯台'], 1, '……小屋の前のタイヤ跡を、思い出して。');
      await say('ruka', 'タイヤにチェーン。雪があるのは、峠の山道だけ。……訪ねてきた人は、峠から来て、峠へ帰った。', { flash: true, ref: ['e4_chain', 'e4_snow'] });
    });
    await n('小屋の電話で、局にかけた。古賀さんは、最後まで黙って聞いていた。');
    await say('koga', '……鷺沼は海か。なら、峠は俺たちだ。中継車を出す。五分で行く。', { via: '電話' });
    await say('ruka', '局は、どうするんですか。');
    await say('haru', 'わたしが、います。', { via: '電話' });
    await say('haru', '……船長、どこかでラジオを聴いてるかもしれないでしょう。だから、放送、出してちゃだめですか。わたしひとりで、出せますか。', { via: '電話' });
    await say('koga', '赤いつまみだけ上げろ。ほかは触るな。……黙っちまってもいい。無音だけは、出すな。曲をかけろ。', { via: '電話' });
    await say('haru', '……はい！', { via: '電話' });
  }

  // =================================================================== 5. INVESTIGATION
  var KEYS = ['e4_map', 'e4_claim', 'e4_dial', 'e4_register', 'e4_log', 'e4_mashiba', 'e4_vanchain', 'e4_photo', 'e4_shed', 'e4_blanket'];
  var HINTS = {
    e4_map: { from: 'ラジオ少年', text: '灯台FMって、どこまで聴こえるんでしょう。山の向こうは、うちでは雑音だけです。古賀さんなら、くわしいはず。' },
    e4_dial: { from: '演歌好き', text: '峠のドライブインって、いつも演歌が流れてますよね。' },
    e4_register: { from: '常連の運転手', text: 'あの店のレジ、売れた時刻がレシートに出るんですよ。' },
    e4_log: { from: '常連の運転手', text: '長距離の運転手は、着いた時刻を日報に書くんです。見せてもらったら？' },
    e4_mashiba: { from: '常連の運転手', text: '日報の時刻と、レジの時刻。ならべてみて、変だと思ったら、本人に見せるのがいちばんです。' },
    e4_vanchain: { from: '雪国育ち', text: 'チェーンを巻いた車、峠の店の前に停まってませんでした？ タイヤを、よく見てみて。' },
    e4_claim: { from: '夜の釣り人', text: '店の主人に、今夜どこにいたか、聞いてみたらどうですか。' },
    e4_photo: { from: '元・船乗り', text: '船を下りた男ってのは、たいてい、店のどこかに船の写真を飾るもんです。' },
    e4_shed: { from: '港の猫', text: 'お店の裏って、見てみました？ 猫は、あったかい所を知ってます。' },
    e4_blanket: { from: '常連の運転手', text: 'あの店、奥で仮眠できるんですよ。常連に、今夜の寝心地を聞いてみて。' }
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
        if (G.hasClue('e4_photo')) {
          await say('iseki', '……昔の船長だ。もう何年も会ってない。それだけだよ。');
        } else {
          await say('iseki', '名前くらいは知ってるさ。港の年寄りだろう。……うちには、来たこともない客だ。');
        }
      } },
      { t: 'この店のこと', run: async function () {
        await say('iseki', '96年の冬から、ひとりでやってる。……港の灯が見えない所がよかったんだ。');
        await n('言ってから、井関は口をつぐんだ。');
      } }
    ];
  }
  var isekiShow = {
    dflt: ['……知らないね。', 'コーヒー、冷めるよ。'],
    show: {
      e4_photo: async function () {
        await n('井関は写真を見て、それから、壁の四角い跡を見た。');
        await say('iseki', '……額が、落ちて割れたんだよ。それだけだ。');
        await say('iseki', 'ああ、乗ってたさ。第三海神丸に。……言わなかったのは、悪かったよ。');
      },
      e4_shed: async function () {
        await say('iseki', '裏の物置？ 冬のあいだは使ってないよ。……戸が凍ってて、開きゃしない。近づかないほうがいい。');
      },
      e4_blanket: async function () {
        await say('iseki', '毛布は……洗いに出してる。');
        await say('mashiba', '洗い？ この雪の中で？', { label: '真柴（奥の席から）' });
        await say('iseki', '…………。');
      },
      e4_cups: async function () {
        await n('欠けた湯のみの話をすると、井関は布巾をもつ手を止めた。');
        await say('iseki', '……欠けた湯のみなんて、どこにでもある。');
      },
      e4_register: async function () {
        await say('iseki', '客が来なかっただけだ。雪の晩なんて、そんなもんだよ。');
      }
    }
  };
  function mashibaTopics() {
    return [
      { t: '今夜、通った道', run: async function () {
        await say('mashiba', '海沿いの国道だ。ラジオでルカちゃんの読み間違いを聴いてさ、ひとりで笑っちまったよ。狸だっての。');
        await say('mashiba', '峠の坂に入ったら、雑音になっちまったけどな。');
      } },
      { t: '今夜、何時に着いたか', run: async function () {
        await say('mashiba', '何時？ ええと……日報に書いたとおりだよ。運転手は、着いたら書く決まりでね。');
        G.setScene('cu_log', {});
        await n('差し出された運転日報。今夜の欄に「24:20　霧見峠着」。');
        await n('先週も、その前の週も、同じ「24:20」が並んでいる。');
        G.clue('e4_log');
        G.setScene('drivein', DRIVE());
        await n('真柴は、帽子のつばを引き下げた。');
      } },
      { t: '今夜の店の様子', run: async function () {
        await say('mashiba', '寒いんだよ、今夜は。いつもは奥で仮眠させてもらうんだがな、毛布が一枚もねえ。石油ストーブも、二つあるはずが一つだ。');
        await say('mashiba', 'おかげで、トラックの座席でふるえてたよ。');
        G.clue('e4_blanket');
      } },
      { t: '峠のラジオ', run: async function () {
        await say('mashiba', '灯台FM？ ここじゃ入らねえよ。山の陰だからな。下の海沿いまで降りれば、よく聴こえるがな。');
      } }
    ];
  }
  async function mashibaTells() {
    if (G.hasClue('e4_mashiba')) {
        await say('mashiba', 'もう、ぜんぶ話したよ。……会社には、内緒な。');
      return; }
    if (!G.hasClue('e4_log')) {
        await say('mashiba', 'それが、どうかしたのか？');
      return; }
    await say('ruka', '真柴さん。日報の時刻、本当じゃありませんね。');
    await n('真柴は、しばらく帽子をいじっていた。それから、大きく息を吐いた。');
    await say('mashiba', '……会社には言わねえでくれよ。休む時間が足りねえと、朝の荷を外されちまうんだ。だから、いつも少し早く書いてる。');
    await say('mashiba', '本当に着いたのは……缶コーヒーを買う、ちょっと前だ。');
    await say('mashiba', 'いつもなら灯りがついてるのに、今夜は店が真っ暗でさ。足踏みして待ってたら、下の道から、井関さんのワゴンが上がってきた。');
    await say('mashiba', '「買い出しに行ってた」だとよ。こんな夜中にさ。……ボンネットに手を当てたら、あったかかった。寒かったから、よく覚えてるよ。');
    await say('ruka', '真柴さん。それ、船長を見つけるのに、とても大事な話です。');
    await say('mashiba', '……ほんとかよ。なら、もっと早く言やよかったな。');
    G.clue('e4_mashiba');
  }
  var mashibaShow = {
    dflt: ['おれに見せられてもなあ。', 'さあな。運ぶのは専門だが、考えるのは苦手でね。'],
    show: {
      e4_register: mashibaTells, e4_slip: mashibaTells, e4_log: mashibaTells,
      e4_chain: async function () {
        await say('mashiba', 'チェーン？ そりゃ、おれのトラックにも巻いてあるよ。……おい、まさか、おれを疑ってんのか？');
      },
      e4_photo: async function () {
        await say('mashiba', 'ああ、それだ。いつもそこの壁にあったやつ。……先週までは、あったぜ。');
      }
    }
  };
  function kogaTopics() {
    return [
      { t: '電波の届く範囲', run: async function () {
        await say('koga', 'さっき、坂の途中でハルの声が消えたろう。……この図を見ろ。');
        G.setScene('cu_areamap', {});
        await say('koga', 'うちの電波は弱い。海沿いならよく届くが、霧見峠は山の陰だ。店の中だろうと車の中だろうと、ここじゃ雑音しか聴こえねえ。');
        G.clue('e4_map');
        G.setScene('van', VAN());
      } },
      { t: 'ここの店主のこと', run: async function () {
        await say('koga', '無口な男だ。前に中継で寄ったときも、灯台の名前を出したら、奥へ引っこんじまった。');
      } },
      { t: 'ハルちゃんのこと', run: async function () {
        await say('koga', 'あいつ、出だしの声がひっくり返ってたな。');
        await say('koga', '……いい出だしだ。俺は、ああいうのが好きだ。');
      } }
    ];
  }
  function VAN() { return { haruThere: false, face: 'koga', snow: true }; }
  function DRIVE() { return { mashiba: true, slip: G.hasClue('e4_register'), photoGone: true }; }

  async function arrivePass() {
    G.setTime('27:30');
    G.setScene('van', VAN());
    await G.caption('27:30　峠への道', 'THE CLIMB', 1500);
    await n('中継車が、海沿いの国道を走る。カーラジオから、ハルの声が流れてきた。');
    await say('haru', 'こ、こちら、霧ヶ浦灯台FMです。真壁ハルです。ええと……いつもは電話を受けてます。しゃべるのは、はじめてです。', { via: 'ラジオ' });
    await say('haru', '千石船長を、さがしています。今夜、見かけた人がいたら、灯台に電話をください。……船長。聴いてたら、もうすこし、がんばっててください。', { via: 'ラジオ' });
    await n('古賀さんが、だまって音量を上げた。');
    await n('車は山道に入る。岬では降っていなかった雪が、フロントガラスにはりつきはじめた。');
    SND.play('page');
    await say('haru', 'つぎの曲は、船長がいつも……ザ……リクエス……ザザ……', { via: 'ラジオ' });
    await n('坂を上るほど、声は雑音の中に沈んで、やがて、何も聞こえなくなった。');
    G.setTime('27:45');
    G.setScene('pass', {});
    await G.caption('27:45　霧見峠', 'KIRIMI PASS', 1500);
    await n('峠には、ドライブインが一軒だけ。ほかに灯りはない。');
    G.setScene('drivein', DRIVE());
    await say('iseki', 'いらっしゃい。……こんな夜中に、珍しいな。');
    await say('ruka', '灯台FMの、汐見ルカです。千石船長が、いなくなったんです。岬の小屋から。');
    await n('井関の手が、一瞬だけ止まった。');
    await say('iseki', '……そうか。海に落ちたんだろう。あの岬は、足もとが悪いから。');
    await say('mashiba', '船長って、港の？ そりゃ大変だ。おれのトラックで、さがしに下りようか。', { label: '真柴（奥の席から）' });
    await say('ruka', '今夜、ここから岬へ下りた車を見ませんでしたか。タイヤに、チェーンを巻いた車です。');
    await say('mashiba', 'チェーンなら、おれのトラックだって巻いてるよ。', { label: '真柴（奥の席から）' });
    await n('井関は何も言わず、カウンターの同じ所を、ずっと拭いていた。');
    await G.hunch('いま、いちばん気になるのは？（まちがいはありません）', [
      ['真柴さん', ['think', '（チェーンを巻いたトラック。今夜、この峠を通ってきた人。……よくしゃべる人ほど、だいじなことは言わないものだ）']],
      ['井関さん', ['think', '（海に落ちたんだろう、と言った。小屋が岬にあるなら、そう思うのは、おかしくない。……でも、手が止まった）']],
      ['まだ会っていない、誰か', ['think', '（この峠を越えていった車が、ほかにもあるかもしれない。……決めつけるには、早い）']],
      ['船長は、無事なのか', ['think', '（誰が、よりも先に、どこに。……船長、どこにいるんですか）']]
    ]);
  }

  async function chSearch() {
    G.person('iseki'); G.person('mashiba');
    if (!G.resumed()) await arrivePass();
    G.setTime('27:55');
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n「移動」で場所を選び、気になる所を調べよう。光っていない所にも、何かあるかもしれない。\n人には【手がかりを見せる】こともできる。考えがまとまったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? (HINTS[m[0]] || { from: '港の猫', text: 'まだ調べていない場所がありそうです。' }) : { from: '港の猫', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    var locs = {
      drivein: { name: '霧見峠ドライブイン', scene: 'drivein', desc: '井関の店。真柴が奥で休んでいる。', state: DRIVE, spots: function () {
        return [
          { id: 'iseki', r: [64, 32, 32, 32], mark: [80, 34], run: async function () { await G.talkMenu('iseki', isekiTopics, isekiShow); } },
          { id: 'mashiba', r: [118, 36, 32, 28], mark: [134, 38], run: async function () { await G.talkMenu('mashiba', mashibaTopics, mashibaShow); } },
          { id: 'radio', r: [122, 14, 30, 16], run: async function () {
            await n('棚のラジオ。目盛りはAMの局に合っている。演歌が、小さく流れている。');
            await n('切り替えのつまみは「AM」。FMには、なっていない。');
            G.clue('e4_dial');
          } },
          { id: 'wall', r: [98, 22, 20, 20], run: async function () {
            await n('壁に、四角い跡。煙草のやにで黄ばんだ壁の、そこだけが白い。');
            await say('ruka', '（額が掛かっていた跡だ。……外したのは、最近？）', { label: '汐見ルカ（心の声）' });
            G.flag('sawWall', true);
          } },
          { id: 'register', r: [6, 50, 24, 16], mark: [18, 54], run: async function () {
            var ok = await G.look({ scene: 'cu_register', lead: '〔レジのまわり〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'roll', r: [20, 14, 50, 50], run: async function () {
                await n('レジの記録。24時から25時12分まで、売り上げは一つもない。25時12分に、缶コーヒーが1本。');
                G.clue('e4_register');
              } },
              { id: 'photo', r: [84, 56, 58, 48], run: async function () {
                await n('伝票の束の下から、額に入った写真の角がのぞいている。');
                G.setScene('cu_photo4', {});
                await n('漁船の前で、男が二人、肩を組んで笑っている。船の名は「第三海神丸」。ひとりは千石船長。もうひとりは……。');
                await say('ruka', '（若いころの、井関さんだ）', { label: '汐見ルカ（心の声）' });
                G.clue('e4_photo');
              } }
            ] });
            G.setScene('drivein', DRIVE());
            if (!ok) return 'again';
          } }
        ];
      } },
      pass: { name: '霧見峠（店の外）', scene: 'pass', desc: '山の上のドライブイン。雪が降っている。', state: function () { return { relay: true, shed: true }; }, spots: function () {
        return [
          { id: 'van', r: [68, 76, 32, 18], mark: [84, 78], run: async function () {
            var ok = await G.look({ scene: 'cu_vanwheel', lead: '〔ワゴン車のタイヤ〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'chain', r: [44, 6, 60, 50], run: async function () {
                await n('太いチェーン。はしごのような形に、鎖が渡してある。');
              } },
              { id: 'sand', r: [44, 64, 66, 36], run: async function () {
                await n('鎖のすきまに、白い砂が詰まっている。……砂に、割れた貝殻がまじっている。');
                await say('ruka', '（山の上で、貝殻？）', { label: '汐見ルカ（心の声）' });
              } }
            ] });
            G.setScene('pass', locs.pass.state());
            if (!ok) return 'again';
            await n('店の名前の入った、井関のワゴン車だった。');
            G.clue('e4_vanchain');
          } },
          { id: 'truck', r: [100, 62, 58, 28], mark: [124, 66], run: async function () {
            await n('真柴の大型トラック。背の高いタイヤに、雪道用のチェーン。座席に、くしゃくしゃの上着が丸めてある。');
          } },
          { id: 'shed', r: [0, 56, 14, 28], run: async function () {
            await n('店の裏へ回る細い道の先に、古い物置が一つ、雪の中に立っていた。');
            var ok = await G.look({ scene: 'cu_shed', lead: '〔店の裏の物置〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'lock', r: [68, 62, 26, 26], run: async function () {
                await n('太い南京錠。引いても、びくともしない。');
                await say('ruka', '船長！ ……千石船長！');
                await n('返事はない。風の音だけがしている。');
              } },
              { id: 'roof', r: [30, 12, 100, 30], run: async function () {
                await n('物置の屋根。黒いトタンが、ぬれて光っている。');
                await n('となりの店の屋根には、雪が厚く積もっている。');
              } }
            ] });
            G.setScene('pass', locs.pass.state());
            if (!ok) return 'again';
            G.clue('e4_shed');
          } }
        ];
      } },
      van: { name: '中継車', scene: 'van', desc: '古賀さんが、無線の前にいる。', state: VAN, spots: function () {
        return [
          { id: 'koga', r: [62, 38, 32, 32], mark: [78, 40], run: async function () { await G.talkMenu('koga', kogaTopics); } },
          { id: 'radio', r: [6, 10, 46, 50], mark: [28, 14], run: async function () {
            await n('ラジオを灯台FMに合わせる。……雑音の奥に、何か聞こえる気がして、耳をすます。やっぱり、雑音だった。');
          } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'drivein',
      beat: G.once('beat4', function () { return KEYS.length - missing().length >= 6; }, async function () {
        G.setScene('van', VAN());
        await n('車の暖房に、かじかんだ手をかざす。古賀さんが、水筒の茶をひとつ、だまって差し出した。');
        await say('koga', '……お前、なんで新聞をやめた。');
        await G.mood('フロントガラスに、雪が落ちては溶けていく。', [
          ['「直せなかった数字が、ひとつあるんです」', ['ruka', '記事の時刻が、変わっていたんです。気づいたのに、最後まで聞かなかった。'], ['koga', '時刻ひとつで、仕事を変えたのか。'], ['ruka', '時刻ひとつで、変わってしまうものもあります。']],
          ['「夜型なので」', ['koga', '……ふん。嘘は下手だな。'], [null, '古賀さんは、それ以上聞かなかった。']],
          ['「古賀さんは、なんで船を下りたんですか」', ['koga', '質問に質問で返すな。……聞こえた声に、返事ができなかった夜が、あったんだよ。'], [null, 'それきり、古賀さんは窓の外を見ていた。']]
        ]);
        await n('しばらく、ワイパーの音だけがしていた。');
        await say('koga', '飲んだら行くぞ。……船長が、待ってる。');
      }),
      deduce: async function () {
        var m = missing();
        if (m.length) {
          await say('ruka', '（……まだだ。わからないことが、残っている）', { label: '汐見ルカ（心の声）' });
          await n(askList(m));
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
    G.setTime('28:50');
    var D = { mashiba: true, slip: true, photoGone: true };
    G.setScene('drivein', D);
    await G.caption('28:50', 'KIRIMI PASS', 1300);
    await say('iseki', 'なんだ、まだいたのか。おれはずっとここにいたって、言ったろう。');
    await say('koga', 'ルカ。チェーンの車なら、真柴のトラックもだ。ここには今夜、チェーンの車が二台ある。……決めつけるなよ。', { label: '古賀鉄郎（戸口から）' });
    await say('mashiba', 'おいおい、勘弁してくれよ。');
    G.hintFn = function () { return { from: '漁協のおかみ', text: '船長さんの小屋までの道、ずいぶん細かったですよね。' }; };
    await G.phase(async function () {
      G.setScene('drivein', D);
      await G.presentAsk('小屋の前の跡は、真柴のトラックのものではない。そう言える手がかりは？', ['e4_truck'], 'それでは、真柴さんのトラックを外せない。……小屋へ行く道は、どんな道だった？');
    });
    await say('ruka', '岬の小道は狭くて、大型トラックは入れません。小屋の前まで行けたのは、チェーンを巻いた、もっと小さな車です。', { ref: ['e4_truck'] });
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: 'ラジオ少年', text: '峠でラジオが入らないなら、読み間違いを聴けた人は、どこにいたんでしょう。' }; };
    await G.phase(async function () {
      G.setScene('drivein', D);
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
          a: { ok: ['e4_mashiba', 'e4_register'], soft: { e4_vanchain: 'その砂がいつ付いたかなんて、わからねえだろう。今夜とはかぎらねえ。', e4_log: '24時20分に着いた客がいるんだろう。なら、おれが店にいた証拠じゃないか。' }, run: async function () {
            await say('ruka', 'レジには、24時から25時12分まで、売り上げが一つもありません。', { ref: ['e4_register'] });
            await say('ruka', '真柴さんが着いたとき、店の灯りは消えていた。あなたは下の道から、車で上がってきたそうですね。ボンネットは、まだ温かかった。', { ref: ['e4_mashiba'] });
            await say('iseki', '……買い出しに行ってただけだ。');
          } },
          b: { ok: ['e4_map', 'e4_dial'], soft: { e4_slip: 'そうだ。あんたは確かに読み間違えた。聴いてなきゃ、知りようがねえだろう。', e4_mashiba: '真柴はあとから来た客だ。読み間違いのときのことなんて、知らねえだろう。' }, run: async function (id) {
            if (id === 'e4_dial') {
              await say('ruka', '店のラジオは、AMの演歌番組に合わせてあります。FMには切り替えていない。', { ref: ['e4_dial'] });
              await say('iseki', '……車のラジオで聴いてたんだよ。店の前でな。');
              await G.presentAsk('店の前の車のラジオでも、番組は聴けない。そう言える手がかりは？', ['e4_map'], 'それでは、聴けなかったとは言えない。……灯台の電波は、どこまで届く？');
              await say('ruka', '霧見峠は山の陰で、灯台FMの電波は届きません。さっき私たちの車のラジオも、坂の途中で雑音になりました。', { ref: ['e4_map'] });
            } else {
              await say('ruka', '霧見峠は山の陰で、灯台FMの電波は届きません。さっき私たちの車のラジオも、坂の途中で雑音になりました。', { ref: ['e4_map'] });
              await say('iseki', '……ふだんは入らねえよ。でも今夜は、たまたま店のラジオに入ったんだ。');
              await G.presentAsk('店のラジオで聴いたのではない。そう言える手がかりは？', ['e4_dial'], 'それでは、店のラジオのことはわからない。……あのラジオの目盛りは、どこに合っていた？');
              await say('ruka', '店のラジオは、AMの演歌番組に合わせてありました。切り替えのつまみも、AMのままです。', { ref: ['e4_dial'] });
            }
            await say('ruka', 'それでもあなたは、私の読み間違いを知っていた。言い直すところまで。……生で聴けたのは、電波の届く場所にいたからです。', { flash: true, ref: ['e4_claim'] });
            await say('ruka', '……あなたのアリバイが、あなたのいた場所を教えているんです。', { shake: true });
          } },
          c: { ok: ['e4_chain', 'e4_vanchain'], run: async function () {
            await say('ruka', '船長の小屋の前に、チェーンを巻いたタイヤの跡がありました。雪道を走る車の跡です。', { ref: ['e4_chain'] });
            await say('iseki', 'チェーンの車なんて、峠に来る車はみんなそうだ。');
            await say('ruka', 'あなたのワゴンのチェーンには、貝殻のまじった白い砂が詰まっていました。峠にはない、浜の砂です。', { shake: true, ref: ['e4_vanchain'] });
          } }
        }
      });
    });
    await say('iseki', '……船長は、海に落ちたんだろう。みんな、そう思ってるんだろう。');
    await say('iseki', 'なら、それでいいじゃないか。……もう、放っといてくれ。');
    SND.play('ring');
    await n('そのとき、カウンターの電話が鳴った。井関は動かない。ルカが、受話器を取った。');
    await say('haru', 'ルカさん！ よかった、つながって……。海が荒れてきたんです。でもヤスさんたち、まだ沖にいて。船長を見つけるまで帰らないって。', { via: '電話' });
    await say('haru', '無線で言っても、きかないんです。みんな、うちの放送を聴きながらさがしてるから……ルカさんの声なら。', { via: '電話' });
    await n('受話器から漏れる声を聞いて、井関の顔色が変わった。');
    await say('iseki', '……ヤスが、出てるのか。この波で。');
    await say('ruka', 'ハルちゃん。この電話を、放送につないで。');
  }

  // =================================================================== 7. ON AIR
  async function chOnair() {
    var D = { mashiba: true, slip: true, photoGone: true };
    G.setTime('29:10'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('drivein', D);
    await G.caption('ON AIR推理', 'ON THE LINE', 1600);
    await say('haru', '……つなぎました。ルカさん、どうぞ。', { via: '電話' });
    await say('ruka', '霧ヶ浦灯台FM、汐見ルカです。霧見峠のドライブインから、電話でお送りしています。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', '海の上のみなさん。どうか、港に戻ってください。……船長は、海にはいません。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', 'その理由を、これからお話しします。一台の車が今夜、どこを走っていたか。地図を思い浮かべながら、聴いてください。', { label: '汐見ルカ（ON AIR）' });
    await n('井関は、カウンターのふちを握ったまま、動かなかった。');
    await n('【車の道すじ】\n船長を乗せた車は、それぞれの時刻にどこにいた？ そして、船長はいま、どこにいる？\n時刻を選び、地図か下のボタンで場所を決めよう。');
    G.hintFn = function () { return { from: 'ラジオ少年', text: '24時22分の読み間違いを聴けるのは、電波の届く所だけ。しかも、その4分後には……。最後の場所は、雪と毛布を思い出して。' }; };
    await G.phase(async function () {
      await G.route({
        title: '車の道すじ', scene: 'cu_areamap', go: 'この道すじで話す',
        lead: '【車の道すじ】\n車と船長は、それぞれの時刻にどこにいた？',
        places: [
          { id: 'A', name: '霧見峠の店', short: '峠の店', x: 116, y: 62 }, { id: 'B', name: '海沿いの道', short: '海沿い', x: 64, y: 56 }, { id: 'C', name: '船長の小屋', short: '小屋', x: 76, y: 84 },
          { id: 'D', name: '岬の沖の海', short: '沖の海', x: 28, y: 84 }, { id: 'E', name: '港の町', short: '港', x: 60, y: 102 }, { id: 'F', name: '店の裏の物置', short: '物置', x: 134, y: 74 }
        ],
        slots: [
          { label: '24:22　車の中で、読み間違いを聴く', ok: ['B', 'C'], wrong: '……24時22分。番組が聴けて、4分後には小屋の戸を叩ける。そんな場所は、どこ？' },
          { label: '24:31　何かが倒れる音', ok: ['C'], wrong: '……24時31分の音は、船長のテープに残っていた。どこで録ったテープだった？' },
          { label: '25:10　真柴が見た車', ok: ['A'], wrong: '……25時10分ごろ、真柴さんはどこで、上がってくる車を見た？' },
          { label: 'いま　船長がいる所', ok: ['F'], wrong: '……車は、峠へ戻ってきた。消えた毛布と石油ストーブ。暖かい所には、雪は積もらない。' }
        ]
      });
      G.setScene('drivein', D);
    });
    G.setScene('cape', { camX: 200, rx: -40, npcs: [], hutLit: true });
    await say('ruka', '24時22分。その人は、岬へ向かう車の中で、この番組を聴いていました。私が名前を読み間違えた、あの瞬間を。', { label: '汐見ルカ（ON AIR）', ref: ['e4_slip'] });
    G.setScene('cu_tape', { counter: '412', playing: true });
    await say('ruka', '24時26分。船長の小屋の戸を叩く。船長はお茶を出して、話を始めた。……24時31分、船長は倒れて、ストーブの角で頭を打った。', { label: '汐見ルカ（ON AIR）', ref: ['e4_tape', 'e4_body'] });
    await say('ruka', 'その人は、船長を海へ落としたりはしていません。車に乗せて、連れて帰った。', { label: '汐見ルカ（ON AIR）', ref: ['e4_tape', 'e4_chain'] });
    G.setScene('cu_shed', {});
    await say('ruka', '店の裏の物置だけ、屋根に雪がありません。中が、暖かいからです。店からは、毛布とストーブが消えている。', { label: '汐見ルカ（ON AIR）', ref: ['e4_shed', 'e4_blanket'] });
    G.setScene('drivein', D);
    await say('ruka', '……誰かがそこで、船長を温めている。だから、船長は生きています。', { label: '汐見ルカ（ON AIR）' });
    await say('ruka', '井関さん。鍵を、ください。');
    await n('長い沈黙。電話の向こうで、ハルが息をつめているのがわかった。');
    await n('井関は、エプロンのポケットに手を入れた。鍵が、カウンターの上で、小さく鳴った。');
    await say('iseki', '……ヤスに、帰れって言ってやってくれ。もう誰も、海に出ることはねえ。');
    await say('ruka', 'みなさん。……戻ってください。船長は、見つかります。', { label: '汐見ルカ（ON AIR）' });
    G.setOnAir(false);
    G.setTime('29:25');
    SND.play('door');
    G.setScene('shed4', { lying: true });
    await n('物置の中は、むっとするほど暖かかった。毛布の山の下で、船長は目を閉じていた。');
    await say('ruka', '船長！');
    await n('頭に、ていねいに巻いた手ぬぐい。……胸が、ゆっくり上下している。');
    await say('sengoku', '……その声は……。');
    await say('sengoku', '……狸だ。……猫じゃ、ない。');
    await say('ruka', '……はい。狸です。狸でした。');
    await n('笑おうとして、うまくいかなかった。古賀さんが中継車へ走り、救急車を呼んだ。');
    await say('iseki', 'おれは、止めに行っただけだ。もう話さないでくれって。……そしたら船長が、「お前も、もう楽になれ」って言うんだ。');
    await say('iseki', '袖をつかんだら、よろけて、ストーブに……。血が出て、呼んでも起きなくて。');
    await say('iseki', '病院に連れていこうとしたんだ。ほんとだ。……でも、港の灯が見えたら、ハンドルが、勝手にこっちを向いた。');
    await say('iseki', '電話しようと思った。何度も受話器を取ったよ。……またなんだ。また、おれは、助けを呼べなかった。');
    await say('ruka', '……「また」？');
    await n('井関は答えず、船長の毛布のずれたところを、そっと直した。');
    await say('sengoku', '……井関。……茶、飲んでいかなかったな。');
    await say('iseki', '……あの湯のみ、まだ持ってたんだな、船長。欠けたやつを。');
    await say('sengoku', '……お前のだ。捨てられるか。');
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd() {
    G.hintFn = null;
    G.setTime('30:05'); G.setOnAir(false);
    G.setScene('pass', { relay: true, shed: true });
    await n('救急車の赤い灯が、雪の坂を上ってきた。そのうしろに、鷺沼の車。');
    await say('saginuma', '……海を、二時間さがした。');
    await say('saginuma', '沖の船が、いっせいに帰りはじめてな。おれの無線は、誰もきかなかったのに。……あんたの声で、だ。');
    await n('鷺沼は、担架の船長に自分の外套をかけた。それから井関に、低い声で「乗れ」とだけ言った。');
    await say('iseki', '……ルカさん。ひとつだけ。');
    await say('iseki', '1996年の秋、第三海神丸には、船長とおれと、澪ちゃんのほかに──');
    await say('iseki', 'もう一人、乗っていた。', { shake: true });
    await say('ruka', '……誰ですか。');
    await say('iseki', '言えねえ。……おれは、あの人の土地で商売してるんだ。この店も、あの物置も。');
    await say('iseki', '船長の手帳には、書いてあった。破れたページにな。……そのページは、おれが燃やした。悪い。');
    await say('sengoku', '……わしが、話す。……熱が、下がったらな。……今度は、わしの口で。', { label: '千石船長（担架の上から）' });
  }

  // =================================================================== a fork: whose voice tells the town
  async function chDawn() {
    G.hintFn = null;
    G.setTime('30:50'); G.setOnAir(true); SND.play('onair');
    G.setScene('booth', { onAir: true, time: '30:50', lampLit: true });
    await n('灯台に戻ると、ハルが放送席から、ふらふらと立ち上がった。声は、すっかりかれていた。');
    await say('haru', '……おかえりなさい。無音は、出してません。一秒も。');
    await say('koga', '……上出来だ。', { via: 'トークバック' });
    if (G.way('mc1') === 2) {
      await say('koga', '俺とルカは、一度、出したがな。30秒。', { via: 'トークバック' });
    }
    await n('朝の放送まで、あと1分。原稿は、一行もない。');
    if (await G.fork('mc4', '船長が見つかったことを、誰の声で伝えよう。', ['ひと晩しゃべり続けた、ハルの声で', '帰ってきた、自分の声で']) === 0) {
      await say('ruka', 'ハルちゃん。……このまま、あなたが伝えて。');
      await say('haru', 'え。……わ、わたしですか!? 声、がらがらですよ。');
      await say('ruka', 'ひと晩じゅう、みんなが聴いてた声だから。');
      await n('ハルは水をひと口飲んで、マイクの前にすわりなおした。');
      await say('haru', 'お、おはようございます。霧ヶ浦灯台FMです。……千石船長は、見つかりました。生きて、います！', { label: '真壁ハル（ON AIR）' });
      await n('最後のひとことで、声がひっくり返った。ガラスの向こうで、古賀さんが、下を向いて鼻をこすった。');
      await n('ハルが、マイクをこちらへ、そっと寄せた。続きは、ルカの番だ。');
    } else {
      await say('ruka', 'ありがとう。……代わるね。');
      await say('haru', 'はい。……どうやって終わればいいか、わからなくて。朝まで、しゃべっちゃいました。');
      await n('ハルは床にぺたんとすわって、そのまま、ひざをかかえた。');
      await say('ruka', 'おはようございます。霧ヶ浦灯台FMです。千石船長は、見つかりました。生きています。', { label: '汐見ルカ（ON AIR）' });
      await n('足もとで、小さな寝息が聞こえはじめた。ルカは、声を少しだけ落とした。');
    }
    await G.mood('船長を物置に隠していた人のことを、どう話そう。', [
      ['名前を言う', ['ruka', '船長を連れていったのは、峠の井関さんです。……助けを呼べなかった。でも、ひと晩じゅう船長を温めていたのも、井関さんでした。', { label: '汐見ルカ（ON AIR）' }], [null, '何本か、電話が鳴った。怒った声もあった。「井関に、店は見といてやると伝えて」という声もあった。']],
      ['名前は言わない', ['ruka', '船長は、ある人に連れていかれました。その人は助けを呼べなくて、でもひと晩じゅう、船長を温めていました。', { label: '汐見ルカ（ON AIR）' }], [null, '電話は鳴らなかった。……しばらくして、一枚だけ、ファックスが届いた。「その人にも、あったかいものを」。']]
    ]);
    await say('ruka', 'ゆうべ、海に出てくださったみなさん。……お茶、飲んで、寝てください。', { label: '汐見ルカ（ON AIR）' });
    G.setOnAir(false); SND.play('onair');
    G.setScene('cape', { camX: 200, rx: 280, npcs: [{ x: 300, look: 'yasu', dir: 1 }], hutLit: false, tracks: false });
    await say('yasu', 'ルカちゃん。船長が帰ってくるまで、小屋はおれが見とくよ。ラジカセも、来週の土曜、ちゃんと録っとく。');
    await say('ruka', 'ありがとう、ヤスさん。……言い間違い、気をつけます。');
    await say('yasu', '気をつけんでいい。船長の楽しみが減る。');
    G.setScene('fogscape', { lit: true });
    await n('夜が明けはじめた。霧の向こうで、灯台の光が回っている。');
    await G.caption('第4話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n最終話「夜光虫」へつづく。');
  }

  G.registerEpisode({
    id: 'ep4', rev: 2, title: '第4話　周波数のアリバイ', sub: '放送のあとに来るはずの船長が、来なかった', startTime: '23:50',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    forks: [{ id: 'mc4', name: '朝の放送を始める前', ways: 2 }],
    chapters: [
      { id: 'open', title: '約束', fn: chOpen },
      { id: 'walk', title: '岬の小道', fn: chWalk },
      { id: 'found', title: '船長の小屋', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'hill', title: '雪の坂', fn: chEnd },
      { id: 'end', title: 'エピローグ', fn: chDawn, fork: 'mc4' }   // 'end' is the one that counts as cleared
    ]
  });
})();
