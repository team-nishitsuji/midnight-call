/* Midnight Call — Episode 5 (season finale) 「夜光虫」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    narumi: { name: '鳴海', face: 'narumi' }, mamiya: { name: '間宮先生', face: 'mamiya' }, yasu: { name: '漁協のヤスさん', face: 'yasu' },
    saginuma: { name: '鷺沼', face: 'saginuma' }, mio: { name: '浜野澪', face: 'mio' }, sengoku: { name: '千石船長', face: 'sengoku' }, chikage: { name: '有村千景', face: 'chikage' }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '1996年、新聞社の校閲記者だった。ある記事の時刻が、ずっと胸に引っかかっている。' },
    mio: { name: '浜野澪（享年17）', role: 'ペンネーム「夜光虫」', face: 'mio', desc: '1996年10月12日の夜、海で亡くなった。灯台FMに物語のハガキを送り続けていた。' },
    narumi: { name: '鳴海（41）', role: '鳴海不動産の社長', face: 'narumi', desc: '灯台と岬の土地を、まとめて買い取りたいと言っている。' },
    mamiya: { name: '間宮先生（68）', role: '今夜のゲスト', face: 'mamiya', desc: '澪の中学の担任。今夜、澪の物語を朗読する。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '元・船舶通信士。家で漁業無線を聴くのが、昔からの癖。' },
    haru: { name: '真壁ハル（20）', role: '電話受付', face: 'haru', desc: '玄関の横の受付にいる。' },
    sengoku: { name: '千石船長（66）', role: '第三海神丸の船長', face: 'sengoku', desc: '先週、峠で見つかった。病院で熱を出し、まだ話ができない。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師', face: 'yasu', desc: '今夜も港の道で番組を聴いている。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '病院で、船長の熱が下がるのを待っている。' }
  };
  var CLUES = {
    e5_offer: { name: '鳴海の申し出', cat: '証言', desc: '放送前、鳴海が「灯台を売ってほしい」と言いに来た。「古い記録も、まとめて引き取る」とも。なでつけた髪に、ぴかぴかの革靴。靴の底には、坂の赤土がついていた。', tl: false },
    e5_kogaplan: { name: '古賀のテープ', cat: '証言', desc: '古賀は1996年10月12日の夜の漁業無線を録っていた。そのテープを、放送中に資料室から取ってくると言った。', tl: [['24:18', '古賀が資料室へ向かう']] },
    e5_bell24: { name: '24時の鈴', cat: '証言', desc: '24:00、玄関の鈴が鳴った。ハルは「鳴海さんが帰った」と思った。姿は見ていない。', tl: [['24:00', '玄関の鈴が鳴る（鳴海が帰ったとされる）']] },
    e5_thud: { name: '資料室の物音', cat: '証言', desc: 'ワルツが流れているあいだに、受付のハルが、資料室のほうから「ゴトン」という音を聞いた。古賀が席を立って、少ししたころ。', tl: false },
    e5_koga: { name: '閉じこめられた古賀', cat: '証言', desc: '古賀は資料室に閉じこめられていた。灯りを消され、突きとばされ、鉄の扉のかんぬきを外からかけられた。棚からテープが1本、消えている。', tl: false },
    e5_bell: { name: '玄関の鈴', cat: '物', desc: '24:50にヤスさんが入ってきたとき、鈴が鳴らなかった。中に、白い布が詰めてあった。', tl: [['24:50', 'ヤスさんが来る。玄関の鈴が鳴らない']] },
    e5_car: { name: 'ヤスさんの見たもの', cat: '証言', desc: '番組で『霧笛のワルツ』が鳴りだしたとき、港の道の鳴海の車は空っぽだった。しばらくして、その車が走り去る音がした。\nルカが『霧笛のワルツ』をかけたのは、24時30分。', tl: [['24:30', '港の道の鳴海の車は空っぽ（ヤスさん）']] },
    e5_smell: { name: '甘いにおい', cat: '証言', desc: '突きとばされる直前、古賀は後ろから甘ったるいにおいをかいだ。何のにおいかは、わからない。', tl: false },
    e5_flower: { name: '水仙の花束', cat: '物', desc: '間宮先生が持ってきた水仙。控室に、甘いにおいがこもっている。', tl: false },
    e5_boots: { name: '間宮先生の長靴', cat: '物', desc: '控室の戸口に、ゴム長靴。赤土がついている。底は、ぎざぎざの滑り止め。', tl: false },
    e5_prints: { name: '床の靴跡', cat: '物', desc: '資料室の床に、底の平らな革靴の跡。赤土がついている。赤土の道は、港から灯台へ上る坂だけ。', tl: false },
    e5_haru: { name: 'ハルの証言', cat: '証言', desc: 'お茶を運んだ二度のほかは、ずっと受付にいた。二度目に行ったとき、控室は空っぽだった。資料室へは、手洗いの前の廊下から行ける。受付の前は通らない。', tl: false },
    e5_mamiya: { name: '間宮先生の話', cat: '証言', desc: '控室が空だったのは、灯室に花を供えに上がっていたから。澪のことを思い出して、しばらく下りられなかった、と間宮先生は言う。', tl: false },
    e5_lamp: { name: '灯室の水仙', cat: '物', desc: '灯室の窓辺に、牛乳びんに挿した水仙が一輪。階段には、ぎざぎざの靴底の、赤土の跡が上りと下り。資料室へ寄った跡はない。', tl: false },
    e5_hanky: { name: '鈴の中の布', cat: '物', desc: '鈴に詰めてあった、上等な麻のハンカチ。花のにおいではない。整髪料のにおいが、しみついている。', tl: false },
    e5_postcard: { name: '澪の最後のハガキ', cat: '物', desc: '千景さんの封筒の底に隠してあった。「10月12日。今夜、鳴海さんという人が借りた船に、こっそり乗りこむ。夜光虫を見に」。消印は1996年10月12日。', tl: false },
    e5_clipping: { name: '1996年の記事', cat: '記録', desc: '1996年10月13日の新聞。「22時40分、救難通報」。ルカが校閲した最初の原稿では、時刻は22時10分だった。', tl: [['22:10', '（1996年）ルカが見た最初の原稿の時刻'], ['22:40', '（1996年）記事に載った救難通報']] },
    e5_radiolog: { name: '古賀の手帳', cat: '記録', desc: '1996年10月12日の漁業無線のメモ。22:10「落ちた」。22:15〜22:35「荷を下ろせ」「急げ」。22:40 救難通報。', tl: [['22:10', '（1996年）無線「落ちた」'], ['22:15', '（1996年）無線「荷を下ろせ」「急げ」（22:35まで）'], ['22:40', '（1996年）救難通報']] },
    e5_drum: { name: '岬の沖のドラム缶', cat: '証言', desc: '漁師のあいだでは、岬の沖の網に、ときどきさびたドラム缶がかかる。中身は廃油だった（ヤスさんの話）。', tl: false }
  };

  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }
  function talk(who, text) { return say(who, text, { via: 'トークバック' }); }

  // =================================================================== 1. THE WALK & THE OFFER
  async function chOpen() {
    G.setTime('23:30'); G.setOnAir(false);
    G.setScene('fogscape', { lit: false });
    await G.caption('2000年1月29日（土）　23:30', 'FINAL EPISODE', 2400);
    await n('局長の千景さんが眠ったままになって、六週間。');
    await n('千景さんの封筒には「夜光虫の死は、事故ではない」とあった。その夜光虫──浜野澪さんは、1996年の秋、第三海神丸から海に落ちた。');
    await n('あの船には、もう一人乗っていた。船長は熱でまだ話せず、井関さんは、名前を言おうとしない。');
    await n('今夜は、澪さんの物語を読む特集だ。');
    G.person('ruka'); G.person('mio'); G.person('yasu'); G.person('sengoku');
    await G.walk({
      scene: 'walk', worldW: 480, start: 40,
      prompt: '港の道を、灯台まで歩こう（タップ、またはキーボードの ←→ と Enter）。',
      spots: [
        { id: 'yasu', x: 132, face: 1, r: [139, 78, 14, 26], mark: [146, 76], run: async function () {
          await say('yasu', 'よう、ルカちゃん。今夜の特集、澪ちゃんの話を読むんだってな。網を繕いながら聴くよ。');
    if (G.way('mc4') === 1) {
      await say('yasu', 'この前の朝の、ハルちゃんの声な。……沖で聴いて、みんな、泣いちまったよ。');
    }
    if (G.way('mc4') === 2) {
      await say('yasu', 'この前の朝、ラジオから寝息が聞こえたって、港で評判だぞ。ありゃ、ハルちゃんか？');
    }
          await drums();
        } },
        { id: 'car', x: 222, face: 1, r: [232, 80, 54, 20], mark: [258, 80], run: async function () {
          await n('黒いセダン。「鳴海不動産」の駐車証。……千景さんが襲われた夜にも、ここに停まっていた車だ。');
        } },
        { id: 'door', x: 438, face: 1, exit: true, r: [436, 72, 20, 28], mark: [446, 80], run: async function () {
          if (!G.hasClue('e5_drum')) {
            await say('yasu', 'おーい、ルカちゃん！ 今夜の特集、澪ちゃんの話なんだってな。', { label: '漁協のヤスさん（坂の下から）' });
            await drums();
          }
          G.patchScene({ bellRing: true }); SND.play('bell');
          await n('坂の赤土が、靴にねばりつく。マットで落としてから、灯台の扉を開ける。頭の上で、真鍮の鈴が鳴った。');
        } }
      ]
    });
    G.setTime('23:40');
    G.setScene('guest', { face: 'mamiya', flowers: true });
    G.person('mamiya');
    await say('mamiya', 'やあ、汐見さん。……早く着きすぎてしまってね。');
    await n('控室の机に、水仙の花束があった。部屋じゅうに、甘いにおいがこもっている。');
    await say('mamiya', '局長さんが目を覚ましたとき、ここに花があったらと思ってね。澪も、この花が好きだった。');
    await say('ruka', 'ありがとうございます。千景さん、きっと喜びます。');
    G.setTime('23:45');
    G.setScene('phone', { lineLit: -1 });
    G.person('narumi'); G.person('haru');
    await say('narumi', '汐見さん。お待ちしていました。');
    await n('受付の前に、鳴海が立っていた。なでつけた髪に、ぴかぴかの革靴。靴の底にだけ、坂の赤土がついている。');
    await say('narumi', '単刀直入に言いましょう。この灯台を売っていただきたい。局長があの状態では、続けるのは無理でしょう。');
    await say('narumi', '古い記録やテープも、まとめて引き取りますよ。処分にもお金がかかりますからね。');
    G.clue('e5_offer');
    await say('ruka', 'お断りします。千景さんが起きたとき、ここが駐車場になっていたら、叱られますから。');
    await say('narumi', '……そうですか。では、今夜の放送を聴いてから帰りますよ。24時には失礼します。');
    G.setScene('subcon', { tapeRolling: false, rukaInBooth: false, onAir: false });
    G.person('koga');
    await say('koga', 'ルカ。放送のあとで、聴かせたいものがある。');
    await say('koga', '1996年10月12日の夜、俺は家で漁業無線を聴いてて、録ってたんだ。第三海神丸の無線をな。');
    await say('koga', '……何が起きてるのか、そのときの俺には、わからなかった。わからねえまま、棚にしまった。');
    await say('koga', 'テープは資料室にある。曲の間に取ってくる。……局長には、去年聴かせた。');
    G.clue('e5_kogaplan');
    await n('半開きの扉の向こう、受付のほうで、誰かの靴音が止まった気がした。');
  }

  async function drums() {
    await say('yasu', '……岬の沖の網にな、ときどき、さびたドラム缶がかかるんだ。中身は廃油さ。昔から、誰かが捨ててる。');
    G.clue('e5_drum');
  }

  // =================================================================== 2. ON AIR
  async function chOnair1() {
    G.setTime('23:59');
    G.setScene('booth', { onAir: false, time: '23:59', lampLit: false });
    G.setTime('24:00'); SND.play('bell');
    await n('玄関のほうで、鈴が鳴った。');
    await say('haru', '鳴海さん、帰ったみたいです。', { via: 'トークバック' });
    G.clue('e5_bell24');
    G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '24:00', lampLit: false });
    await onair('こんばんは。霧ヶ浦灯台FM『ミッドナイト・コール』、汐見ルカです。');
    await onair('今夜は特集「夜光虫」。三年あまり前まで、この番組に物語のハガキを送ってくれていた女の子の話を、お届けします。');
    G.setTime('24:05');
    await n('間宮先生が、マイクの前に座った。原稿を持つ手が、少しふるえている。');
    await say('mamiya', '……澪の、最初のハガキを読みます。', { label: '間宮先生（ON AIR）' });
    G.setScene('sea1996', { drums: false, figure: false });
    await say('mio', '「夜の海で、波がひかるのを見たことがありますか。夜光虫といいます。海が、星を数えているみたいです」', { label: '浜野澪（ハガキ）' });
    await say('mio', '「わたしは、灯台の灯を数えながら、物語を書きます。いつか、ちゃんと本になりますように」', { label: '浜野澪（ハガキ）' });
    G.setScene('booth', { onAir: true, time: '24:12', lampLit: false });
    await n('読み終えると、先生は一礼して、控室へ戻っていった。');
    await think('（この物語は、一度、別の人の名前で本になった。……今夜、やっと本人の名前で読まれる）');
    G.setTime('24:13'); G.song('潮騒のワルツ', 194);
    await n('澪さんの好きだった曲を、一曲目に。そのあとも、古いワルツをつづけて流す。');
    G.setTime('24:18');
    await talk('koga', '資料室に行ってくる。曲が終わるまでには戻る。');
    await n('ガラスの向こうで、古賀さんが席を立った。');
    G.setScene('booth', { onAir: true, time: '24:18', lampLit: false, kogaThere: false });
    await n('ガラスの向こうには、空の椅子と、回りつづけるテープだけが残った。');
    G.setTime('24:26'); G.songOff(); G.patchScene({ time: '24:26' });
    await say('ruka', '古いワルツを、三曲お届けしました。……ここで、もう一枚、ハガキを読みます。', { label: '汐見ルカ（ON AIR）' });
    G.setTime('24:30'); G.patchScene({ time: '24:30' });
    await n('古賀さんの席は、まだ空のままだ。');
    await say('haru', 'ルカさん……古賀さんが戻りません。それに、ワルツが流れてたとき、資料室のほうで「ゴトン」って。棚の物でも落ちたのかなって、思ってたんですけど……。', { via: 'トークバック' });
    G.clue('e5_thud');
    G.song('霧笛のワルツ', 0);
    await say('ruka', 'ハルちゃん、曲をつないで。見てくる。');
    G.songOff();
  }

  // =================================================================== 3. THE ARCHIVE
  async function chFound() {
    G.setTime('24:35');
    G.setScene('cu_irondoor', { bolted: true });
    await n('廊下の奥の、資料室。鉄の扉が閉まっていた。');
    await n('……かんぬきが、かかっている。外側から。');
    await n('耳をつける。遠くで、何かを叩くような音がする。');
    SND.play('knock');
    await say('ruka', '古賀さん！？');
    await n('かんぬきを引き抜く。重い扉が開くと、暗がりから、ほこりと一緒に人影がよろめき出てきた。');
    G.setScene('archive', { kogaUp: true, gap: true, reelGone: true });
    G.person('koga');
    await say('koga', '……ああ、くそ。いくら叫んでも、聞こえやしねえんだ、この部屋は。');
    await say('koga', '棚に手をのばしたら、灯りが消えて、後ろから突きとばされた。起きあがったときには、扉が閉まってたよ。');
    await say('ruka', 'けがは？');
    await say('koga', '腰を打った。それだけだ。……それより、曲はつないであるか。無音は、いかんぞ。');
    await say('ruka', 'つないであります。……だから、座ってて。');
    await n('棚の一か所が、ぽっかり空いていた。');
    await say('koga', '……やられた。あのテープだ。');
    G.clue('e5_koga');
    G.setTime('24:50');
    G.setScene('phone', { lineLit: -1 });
    await n('古賀さんを椅子に座らせて、玄関へ戻る。ちょうど扉が開いて、ヤスさんが入ってきた。');
    await n('……鈴が、鳴らなかった。');
    G.setScene('cu_bell', { cloth: true });
    await n('見上げると、鈴の中に、白い布が詰めてある。');
    G.clue('e5_bell');
    G.setScene('phone', { lineLit: -1 });
    await say('yasu', 'ルカちゃん、放送、どうした？ 曲ばっかりつづくから、心配になってよ。');
    await say('yasu', '……古賀さんが？ そういや、変なもん見たぞ。番組で『霧笛のワルツ』が鳴りだしたとき、港の道に鳴海の車があった。中は空っぽでよ。');
    await say('yasu', 'それで、網をしまってたら、その車が走っていく音がした。……何時？ さあなあ。ワルツは終わってたと思うが。');
    G.clue('e5_car');
    await think('（『霧笛のワルツ』。……私がハルちゃんに「曲をつないで」と頼んだ、あのとき。24時30分だ）');
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('24:55');
    G.setScene('phone', { lineLit: 0 });
    await n('県警にかけると、病院に回された。鷺沼が出た。声をひそめている。');
    await say('saginuma', '船長の熱が下がってきた。いま、少しずつ話してる。……おれは、ここを動けん。', { via: '電話' });
    await say('saginuma', '古賀は無事なんだな。なら、扉に鍵をかけて、朝まで待て。盗まれたものの話は、それから聞く。', { via: '電話' });
    await say('ruka', '待っていたら、テープを捨てられるかもしれません。');
    await say('saginuma', '誰に。……名前を言うなら、証拠を並べてからにしろ。先に名前を決める奴は、たいてい間違える。', { via: '電話' });
    await n('電話は切れた。……悔しいけれど、そのとおりだった。');
    G.setScene('phone', { lineLit: -1 });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '霧の中の灯台', text: '鈴が鳴ったからといって、誰かが外に出たとは限りませんよね。' }; };
    await G.phase(async function () {
      await say('haru', 'でも、外の人なら、鳴海さんは24時に帰りましたよ。鈴が鳴ったの、わたし、聞きました。');
      await G.presentAsk('24時の鈴が「帰った証拠」にならない、と言える根拠は？', ['e5_bell'], 'それでは、鈴の音を疑う理由にならない。……ヤスさんが来たとき、鈴はどうだった？');
      await say('ruka', '鈴は、あとから布を詰められていた。鳴らすことも、黙らせることもできる。……鈴の音だけでは、誰が出て、誰が残ったのか、わからない。', { ref: ['e5_bell'] });
      G.hintFn = function () { return { from: '灯台下暗し', text: '鈴が最後に鳴ったのはいつで、鳴らなかったのはいつでしたっけ？' }; };
      await G.askChoice('では、鈴に布が詰められたのは、いつ？', ['24時より前', '24時から24時50分のあいだ', '24時50分よりあと'], 1, '……24時に、鈴は鳴った。ヤスさんが来たとき、鈴は鳴らなかった。');
      await say('ruka', 'その50分のあいだに、鈴を黙らせて、そっと出ていった人がいる。……古賀さんを閉じこめて、テープを持って。', { flash: true, ref: ['e5_bell24', 'e5_bell'] });
    });
    await say('ruka', '（でも、それが誰なのかは、まだ言えない。今夜この灯台にいた人、みんなに聞いてみないと）', { label: '汐見ルカ（心の声）' });
    await G.hunch('いま、いちばん気になるのは？（まちがいはありません）', [
      ['鳴海さん', ['think', '（「古い記録も、まとめて引き取る」。……いちばん、あのテープが欲しそうな人。でも、欲しそうなだけでは、証拠にならない）']],
      ['間宮先生', ['think', '（考えたくない。……でも、先生が控室にいるところを、私はずっと見ていたわけじゃない）']],
      ['ハルちゃん', ['think', '（受付にいたのは、ハルちゃんひとり。……ううん。でも、聞くだけは聞こう。みんなに、同じように）']],
      ['あの船の「もう一人」', ['think', '（1996年の船にいた、名前のわからない人。テープに声が残っていて困るのは、その人だ）']]
    ]);
  }

  // =================================================================== 5. INVESTIGATION
  var KEYS = ['e5_prints', 'e5_smell', 'e5_haru', 'e5_flower', 'e5_boots', 'e5_mamiya', 'e5_lamp', 'e5_hanky', 'e5_postcard', 'e5_clipping', 'e5_radiolog'];
  var ASK = {
    e5_prints: '資料室に、誰かの跡は残っていない？', e5_smell: '古賀さんは、閉じこめられる前に、何か気づかなかった？', e5_haru: 'ハルちゃんは、受付で何を見ていた？', e5_flower: '甘いにおいのするものは？', e5_boots: '間宮先生は、どんな靴で来た？',
    e5_mamiya: '間宮先生は、本当にずっと控室にいた？', e5_lamp: '間宮先生の話は、確かめられる？', e5_hanky: '鈴の中の布は、誰のもの？', e5_postcard: '千景さんの封筒に、見落としはない？', e5_clipping: '1996年の記事には、何と書いてあった？', e5_radiolog: 'テープの中身を、覚えている人は？'
  };
  var HINTS = {
    e5_prints: { from: '掃除当番', text: '資料室の床、ほこりっぽいですよね。足あと、残ってないかな。' },
    e5_smell: { from: '港の猫', text: '古賀さん、落ちついたら何か思い出すかも。目が見えなくても、鼻はききますよ。' },
    e5_radiolog: { from: '無線好き', text: '古賀さんって、大事なことは手帳に書く人ですよね。' },
    e5_haru: { from: '灯台下暗し', text: '受付からは、どこが見えて、どこが見えないんでしょう。' },
    e5_flower: { from: '花屋', text: '水仙って、部屋に置くと、すごく香りますよね。控室、もう一度のぞいてみては。' },
    e5_boots: { from: '掃除当番', text: '足あとを見つけたら、次は、みんなの靴の底ですよね。' },
    e5_mamiya: { from: '元・生徒', text: 'ハルさんの話を聞いたら、間宮先生に、もう一度たずねてみて。言いそびれていることが、あるのかも。' },
    e5_lamp: { from: '元・生徒', text: '先生の言うことが本当なら、灯室に花があるはずですよね。' },
    e5_hanky: { from: '灯台下暗し', text: '鈴の中の布、取り出して、よく見てみました？' },
    e5_postcard: { from: '霧の中の灯台', text: '千景さんは、大事なものほど上手に隠す人でした。封筒の底まで、見ましたか？' },
    e5_clipping: { from: '新聞配達', text: 'ルカさんって、昔は新聞社にいたんですよね。鞄に、何か入れっぱなしじゃないですか。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }
  function SUB() { return { tapeRolling: true, rukaInBooth: false, onAir: true }; }
  function GUEST() { return { face: 'mamiya', flowers: true, boots: true }; }

  function kogaTopics() {
    return [
      { t: '閉じこめられたときのこと', run: async function () {
        await say('koga', '顔は見てねえ。灯りが、先に消えたからな。');
        await say('koga', 'ただ……突きとばされる直前に、甘ったるいにおいがした。花みたいな、油みたいな。');
        G.clue('e5_smell');
        await say('koga', 'そのあとは、扉を叩いて、わめいてただけだ。……情けねえ話だよ。');
      } },
      { t: '1996年の無線', run: async function () {
        await say('koga', 'テープは取られたが……聴いたときのメモなら、ここにある。');
        G.setScene('cu_kogamemo', {});
        await n('古賀さんの手帳。「96.10.12」。');
        await n('22:10「落ちた」。22:15〜22:35「荷を下ろせ」「急げ」。22:40 救難通報。');
        G.clue('e5_radiolog');
        await think('（「落ちた」から救難通報まで、30分。……その間、船の上で何をしていた？）');
        G.setScene('subcon', SUB());
      } },
      { t: '今夜の放送', run: async function () {
        await say('koga', '曲は俺が回しとく。椅子に座ってりゃ、腰なんざ関係ねえ。……行ってこい。');
      } }
    ];
  }
  var kogaShow = {
    dflt: ['さあな。暗くて、何も見えなかったんだ。', '……わからん。俺は機械のことしかわからん。'],
    show: {
      e5_flower: async function () {
        await say('koga', '花、か。……似てる気もするが、もっと重たいにおいだった。床屋みたいな。');
      },
      e5_hanky: async function () {
        await n('古賀さんは布を鼻に近づけて、すぐに顔をそむけた。');
        await say('koga', '……これだ。このにおいだ。');
      }
    }
  };
  function haruTopics() {
    return [
      { t: '曲が流れていたあいだ', run: async function () {
        await say('haru', 'お茶を運んだ二度のほかは、ずっとここです。……時計なんて見てませんでした。ワルツ、きれいだなって聴いてて。');
        await say('haru', 'あ。でも、二度目に行ったとき、間宮先生、いなかったんです。控室、空っぽで。お茶だけ置いてきました。');
        await say('haru', '資料室へは、手洗いの前の廊下から行けるんです。ここの前は通りません。……だから、誰も見てなくて。');
        G.clue('e5_haru');
      } },
      { t: '記念灯のこと', run: async function () {
        await say('haru', 'さっき、わたしが灯してきました。半分、遅刻ですけど。');
        await say('haru', 'そしたら、灯室の窓のところに……ううん、暗かったし、見まちがいかも。なんだか、いいにおいがしました。');
      } },
      { t: '千景さんのこと', run: async function () {
        await say('haru', '今日も会ってきました。手を握ったら、握りかえしてくれた……気が、するんです。');
        await say('haru', 'お医者さんは、まだわからないって。でも、わたしにはわかります。');
      } }
    ];
  }
  var haruShow = {
    dflt: ['うーん……。ごめんなさい、わかりません。', 'これ、大事なものですか？'],
    show: {
      e5_hanky: async function () { 
        await say('haru', 'わ、上等なハンカチ。……局の人のじゃないです。古賀さんのは、いつも油だらけだし。');
      }
    }
  };
  function mamiyaTopics() {
    return [
      { t: '今夜、どこにいたか', run: async function () {
        await say('mamiya', '最初の一枚を読んだあとは、ここでずっと、次の練習だよ。');
        await n('先生は、原稿の角をそろえながら言った。目は、合わなかった。');
        if (G.hasClue('e5_haru')) { await mamiyaTells(); return; }
      } },
      { t: '水仙の花', run: async function () {
        await say('mamiya', 'いいにおいだろう。……少し、強すぎるかな。上着にまで移ってしまった。');
        G.clue('e5_flower');
      } },
      { t: '澪さんのこと', run: async function () {
        await say('mamiya', '夜の海で光る、夜光虫が好きな子だった。「海が星を数えてるみたい」と言ってね。');
        await say('mamiya', 'それと、秘密の好きな子でね。手紙をくれると、封筒の底が二重になっていて、もう一枚、隠してあるんだ。');
        await say('mamiya', '局長さんも、それを面白がって、まねをしていたそうだよ。');
        await say('mamiya', 'あの子の最後の物語の、最後の一行を、今夜読むつもりだ。');
      } }
    ];
  }
  async function mamiyaTells() {
    if (G.hasClue('e5_mamiya')) { 
      await say('mamiya', 'もう、隠していることはないよ。……本当だ。');
      return; }
    await say('ruka', '先生。ハルちゃんが二度目のお茶を運んだとき、控室は空だったそうです。', { ref: ['e5_haru'] });
    await n('間宮先生は、長いあいだ黙っていた。');
    await say('mamiya', '……灯室に、上がっていた。澪に、花を一輪あげたくてね。あの子は、あの灯を数えていたんだろう。');
    await say('mamiya', 'そうしたら、下りられなくなってしまった。……教え子の前では泣かないと、決めていたのに。');
    await say('mamiya', '古賀さんが、あんな目にあっていたのにな。言いだせなかったよ。すまない。');
    G.clue('e5_mamiya');
  }
  var mamiyaShow = {
    dflt: ['ふむ……。すまない、心当たりがないな。', 'それは、何か大事なものかね。'],
    show: {
      e5_haru: mamiyaTells,
      e5_postcard: async function () {
        await n('先生は、ハガキの字を指でなぞった。');
        await say('mamiya', '……澪の字だ。はねるところで、いつも紙をひっかくんだ。');
      }
    }
  };

  async function chSearch() {
    G.setTime('25:05'); G.setOnAir(true);
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n「移動」で場所を選び、気になる所を調べよう。光っていない所にも、何かあるかもしれない。\n人には【手がかりを見せる】こともできる。考えがまとまったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: '霧の中の灯台', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    var locs = {
      archive: { name: '資料室', scene: 'archive', desc: '古賀さんが閉じこめられていた。', state: function () { return { gap: true, reelGone: true, prints: true }; }, spots: function () {
        return [
          { id: 'floor', r: [24, 90, 80, 16], run: async function () {
            var ok = await G.look({ scene: 'cu_prints', lead: '〔資料室の床〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'sole', r: [30, 14, 34, 66], run: async function () {
                await n('ほこりの床に、靴の跡。底は平らで、模様がない。革靴だ。');
              } },
              { id: 'heel', r: [88, 60, 34, 44], run: async function () {
                await n('かかとの跡に、赤い土がこびりついている。');
                await think('（赤土の道は、港から灯台へ上る坂だけ。……今夜、外から来た人の靴だ）');
              } }
            ] });
            G.setScene('archive', locs.archive.state());
            if (!ok) return 'again';
            G.clue('e5_prints');
          } },
          { id: 'shelf', r: [4, 26, 98, 22], mark: [54, 30], run: async function () {
            await n('「漁業無線　1996」と書かれた箱だけが、抜き取られている。');
          } },
          { id: 'door', r: [0, 30, 6, 48], run: async function () {
            await n('鉄の扉のかんぬきは、外側にしかない。廊下は手洗いの前を通って、玄関へつながっている。');
          } },
          { id: 'reel', r: [110, 14, 44, 40], run: async function () {
            await n('オープンリールの機械。リールは外されていた。');
          } }
        ];
      } },
      phone: { name: '電話受付', scene: 'phone', desc: 'ハルの持ち場。玄関の横。', state: function () { return { lineLit: -1 }; }, spots: function () {
        return [
          { id: 'haru', r: [58, 44, 32, 32], mark: [74, 46], run: async function () { await G.talkMenu('haru', haruTopics, haruShow); } },
          { id: 'bell', r: [6, 4, 34, 68], mark: [23, 12], run: async function () {
            var ok = await G.look({ scene: 'cu_bell', state: { cloth: true }, lead: '〔玄関の鈴〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'cloth', r: [70, 48, 24, 32], run: async function () {
                await n('布を引き出す。上等な麻のハンカチだ。きっちりと、アイロンの折り目がついている。');
                await n('顔に近づける。……花のにおいじゃない。もっと重たくて、甘い。');
                await say('ruka', '（整髪料だ）', { label: '汐見ルカ（心の声）' });
              } }
            ] });
            G.setScene('phone', { lineLit: -1 });
            if (!ok) return 'again';
            G.clue('e5_hanky');
          } }
        ];
      } },
      guest: { name: 'ゲスト控室', scene: 'guest', desc: '間宮先生が待っている。', state: GUEST, spots: function () {
        return [
          { id: 'mamiya', r: [30, 38, 32, 32], mark: [46, 40], run: async function () { await G.talkMenu('mamiya', mamiyaTopics, mamiyaShow); } },
          { id: 'flower', r: [50, 62, 24, 22], mark: [62, 64], run: async function () {
            await n('水仙の花束。閉めきった部屋に、甘いにおいがこもっている。……一輪ぶんだけ、束がゆるい。');
            G.clue('e5_flower');
          } },
          { id: 'boots', r: [106, 96, 22, 20], run: async function () {
            await n('戸口に、ゴム長靴がそろえてある。赤土がついている。');
            await n('ひっくり返してみる。底は、ぎざぎざの滑り止めだった。');
            G.clue('e5_boots');
          } },
          { id: 'tea', r: [82, 78, 12, 10], run: async function () {
            await n('お茶が二杯。一杯は飲みほしてあり、もう一杯は、手をつけないまま冷えていた。');
          } }
        ];
      } },
      lamproom: { name: '灯室', scene: 'lamproom', desc: '灯台のてっぺん。記念灯がともっている。', state: function () { return { body: false, lit: true, memoTaken: true, flower: true }; }, spots: function () {
        return [
          { id: 'flower', r: [52, 40, 22, 26], run: async function () {
            await n('窓辺に、牛乳びんが置いてある。水仙が一輪、挿してあった。');
            await n('階段には、赤土の跡。ぎざぎざの靴底が、まっすぐ上って、まっすぐ下りている。途中で寄り道した跡はない。');
            G.clue('e5_lamp');
          } },
          { id: 'desk', r: [6, 54, 40, 14], run: async function () {
            await n('千景さんの机。ハルちゃんが、毎日ほこりを払っている。');
          } },
          { id: 'switch', r: [114, 40, 14, 16], run: async function () {
            await n('記念灯のスイッチ。……今夜は、ハルちゃんが灯してくれた。');
          } }
        ];
      } },
      booth: { name: '放送ブース', scene: 'booth', desc: 'ルカの持ち場。レコードの音楽が流れている。', state: function () { return { onAir: true, time: G.st.time, lampLit: true }; }, spots: function () {
        return [
          { id: 'envelope', r: [8, 88, 36, 28], mark: [24, 100], run: async function () {
            var ok = await G.look({ scene: 'cu_envelope', lead: '〔千景さんの封筒〕\n気になる所をタップして、近くで見よう。', spots: [
              { id: 'front', extra: true, r: [40, 20, 80, 44], run: async function () {
                await n('表には「夜光虫の死は、事故ではない」。中の記事の写しは、この六週間で何度も読んだ。');
              } },
              { id: 'bottom', r: [30, 78, 100, 24], run: async function () {
                await n('底の折り返しに、指先が引っかかる。……紙が、二重になっている。');
              } }
            ] });
            if (!ok) { G.setScene('booth', locs.booth.state()); return 'again'; }
            await n('糊をはがすと、古いハガキが一枚すべり出た。');
            await n('澪さんの、最後のハガキだった。');
            G.setScene('cu_postcard', { blood: false });
            await n('「10月12日。今夜、鳴海さんという人が借りた船に、こっそり乗りこむ。夜光虫を見に」');
            await n('消印は、1996年10月12日。……澪さんが亡くなった、その日だ。');
            await say('ruka', '（あの船にいた「もう一人」。……千景さんは、もう、知っていたんだ）', { label: '汐見ルカ（心の声）' });
            G.clue('e5_postcard');
            G.setScene('booth', locs.booth.state());
          } },
          { id: 'bag', r: [120, 80, 36, 30], mark: [138, 90], run: async function () {
            G.setScene('cu_clipping', { first: false });
            await n('鞄の底の、古い新聞の切り抜き。1996年10月13日。「少女、漁船から転落　22時40分に救難通報」。');
            G.setScene('cu_clipping', { first: true });
            await think('（あの夜、校閲していた私が見た最初の原稿には、22時10分とあった）');
            await think('（デスクは「警察発表に合わせた」と言った。……私は、それ以上聞かなかった）');
            G.clue('e5_clipping');
            G.setScene('booth', locs.booth.state());
          } }
        ];
      } },
      subcon: { name: '副調整室', scene: 'subcon', desc: '古賀さんが、椅子に座って曲をつないでいる。', state: SUB, spots: function () {
        return [
          { id: 'koga', r: [66, 30, 32, 32], mark: [82, 32], run: async function () { await G.talkMenu('koga', kogaTopics, kogaShow); } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'archive',
      beat: G.once('beat5', function () { return KEYS.length - missing().length >= 6; }, async function () {
        G.setScene('phone', { lineLit: -1 });
        await say('haru', 'ルカさん、これ……。局長が、別にしまってた箱です。');
        await n('輪ゴムでとめた、古いハガキの束。差出人は、どれも「夜光虫」。');
        await say('haru', '一枚だけ、読んでもいいですか。……事件のためじゃなくて。');
        await G.mood('どのハガキを読もう。', [
          ['「局長さんへ」', ['mio', '「局長さんへ。先週は、灯が三分おそかったですね。わたしの物語も、いつもおそいです。おそいものどうし、これからもよろしく」', { label: '浜野澪（ハガキ）' }], ['haru', '……これだけ、角がまるくなってます。何度も、読んだみたいに。']],
          ['「雨の日の港は」', ['mio', '「雨の日の港は、鉄のにおいがします。船たちが、ぬれた犬みたいにならんで、だまっています。わたしは、その静けさがすきです」', { label: '浜野澪（ハガキ）' }], ['haru', '……ほんとだ。雨の日って、そんなにおい。']],
          ['「眠れない夜は」', ['mio', '「眠れない土曜の夜は、灯台の灯を数えます。十まで数えると、だれかも起きて数えている気がして、すこし安心します」', { label: '浜野澪（ハガキ）' }], ['haru', '……起きてましたよ、きっと。局長が。']]
        ]);
        await n('ハルちゃんは輪ゴムをそっとかけなおして、箱のふたを閉めた。');
      }),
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

  // =================================================================== 6. NOISE
  async function chNoise() {
    G.setTime('25:30');
    G.setScene('phone', { lineLit: 0 });
    await G.caption('25:30', 'THE LAST CALLER', 1300);
    await n('受付の電話で、港の鳴海不動産にかけた。こんな時間なのに、二度目の呼び出しで、つながった。');
    await say('narumi', '……はい。', { via: '電話' });
    await say('ruka', '灯台FMの、汐見ルカです。今夜、うちの資料室に、人が閉じこめられました。');
    await say('narumi', 'それは、お気の毒に。ですが、私は24時に帰りましたよ。', { via: '電話' });
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: '霧の中の灯台', text: '鳴らない鈴、空っぽの車、赤土の靴。それに、甘いにおい。' }; };
    await G.phase(async function () {
      G.setScene('phone', { lineLit: 0 });
      await G.testimony({
        who: 'narumi', title: '鳴海の証言',
        lines: [
          { key: 'a', text: '24時に帰りました。鈴の音を聞いたでしょう。' },
          { key: 'b', text: 'そのまま車で、港の事務所に戻っていた。' },
          { key: 'c', text: '資料室なんて、どこにあるかも知りませんよ。' },
          { key: 'd', text: 'この灯台を買いたいのは、本当です。' }
        ],
        need: ['a', 'c'],
        wrong: function (k) { if (k === 'd') return '……それは本当だろう。ほかを当たろう。'; return 'その手がかりでは、この証言は崩れない。'; },
        pairs: {
          a: { ok: ['e5_bell', 'e5_car', 'e5_hanky'], soft: { e5_prints: 'その足跡は、放送の前にうかがったときのものでしょう。' }, run: async function (id) {
            if (id === 'e5_car') {
              await say('ruka', '24時に帰ったなら、なぜ『霧笛のワルツ』がかかった24時半に、あなたの車は空っぽだったんですか。', { ref: ['e5_car'] });
              await say('narumi', '……岬を散歩していたんですよ。鈴の音が、帰った証拠でしょう。', { via: '電話' });
            }
            await say('ruka', '24時の鈴のあと、誰かが鈴に布を詰めています。鳴らしてみせて、それから音を消した。……その布に、整髪料のにおいが残っていました。', { ref: ['e5_bell', 'e5_hanky'] });
            await say('narumi', '整髪料をつけている男なんて、いくらでもいるでしょう。', { via: '電話' });
          } },
          b: { ok: ['e5_car'], soft: { e5_bell: '鈴がどうあれ、私は車で帰ったんです。' }, run: async function () {
            await say('ruka', '『霧笛のワルツ』が鳴りだしたとき、港の道のあなたの車は空っぽでした。走り去ったのは、そのあとです。', { ref: ['e5_car'] });
          } },
          c: { ok: ['e5_prints', 'e5_smell'], soft: { e5_offer: '古い記録を引き取ると言っただけです。部屋の場所なんて知りませんよ。', e5_koga: 'お気の毒ですが、それが私と何の関係が？' }, run: async function () {
            await say('ruka', '資料室の床に、赤土のついた靴の跡。古賀さんは突きとばされる直前、甘いにおいをかいでいます。', { ref: ['e5_prints', 'e5_smell'] });
            await say('narumi', '甘いにおい？ それなら、花でしょう。今夜のゲストが、山ほど抱えていたじゃありませんか。', { via: '電話' });
            await say('narumi', 'あの先生も、坂を上ってきた。赤土の靴だ。……疑う相手を、間違えていませんか。', { via: '電話' });
            await G.presentAsk('資料室の靴跡は、間宮先生のものではない。そう言える手がかりは？', ['e5_boots', 'e5_lamp'], 'それでは、間宮先生を外せない。……先生は今夜、何をはいて来た？');
            await say('ruka', '間宮先生は、ゴム長靴で来ています。底はぎざぎざ。資料室に残っていたのは、底の平らな革靴の跡です。', { ref: ['e5_boots', 'e5_prints'] });
            await say('ruka', '先生の長靴の跡は、灯室へまっすぐ上って、まっすぐ下りていました。……鈴の布のにおいも、花じゃない。', { ref: ['e5_lamp', 'e5_hanky'] });
            await say('ruka', '今夜、坂の赤土を踏んで外から来て、革靴をはいて、整髪料をつけていた人は──あなただけです。', { shake: true, ref: ['e5_offer'] });
          } }
        }
      });
    });
    await n('受話器の向こうで、椅子のきしむ音がした。');
    await say('narumi', '……テープ一本で、大げさな。1996年の話なんて、私には関係ない。新聞にも書いてあったでしょう。あれは、ただの事故だ。', { via: '電話' });
    await say('ruka', '（……テープ。1996年。私は、今夜の電話で、まだ一度も言っていない）', { label: '汐見ルカ（心の声）' });
    await say('ruka', '鳴海さん。盗まれたのがテープだと、誰に聞きましたか。');
    await n('電話は、切れた。');
  }

  // =================================================================== a fork: wait for the morning, or not
  async function chWait() {
    G.hintFn = null; G.setTime('25:40'); G.setScene('phone', { lineLit: 0 });
    await say('haru', 'ルカさん、鷺沼さんに……！');
    await say('ruka', 'うん。電話して。……病院に、いるはず。');
    await n('鷺沼は、すぐに出た。ルカの話を、最後まで、だまって聴いた。');
    await say('saginuma', '話はわかった。だが、夜中に踏みこめるだけの物が、まだない。朝いちばんで、おれが行く。', { via: '電話' });
    await say('saginuma', '……それまでは、動くな。放送でも、名前を出すな。あんたの身が、あぶない。', { via: '電話' });
    await n('受話器を置く。窓の外は、霧と、暗い海。夜明けまで、あと五時間。');
    if (await G.fork('mcA', '時計は、25時40分。どうする？', ['鷺沼さんの言うとおり、朝まで待つ', 'いま、放送で話す']) === 0) return 'bad1';
    await say('ruka', '……でも、朝まで待っていたら、あのテープは海の底だ。');
    await say('koga', 'なら、電波だ。……捨てられる前に、町じゅうに聴かせちまえ。', { label: '古賀鉄郎（廊下から）' });
    await say('ruka', '（新聞。……三年前、私が校閲した、あの記事）', { label: '汐見ルカ（心の声）' });
    await say('ruka', '……はい。これが、千景さんの言っていた「大事な話」です。');
  }

  // =================================================================== the last song before going on the air: a look round. One thing can be passed by
  var LINE = ['放送を始める前に。', '受付の電話で待っていた人と、話す', 'ついたままの灯りに気づかず、放送を始める'];
  async function chLines() {
    var go = false; G.flag('e5_lines', true); G.setTime('25:45'); G.setOnAir(true);
    if (!G.resumed()) {
      G.setScene('subcon', SUB());
      await say('koga', '長い曲を一枚、かけといた。……終わったら、本番だ。');
      await n('曲が終わるまで、あと五分。始める前に、局の中を、もう一度だけ見ておこう。');
    }
    G.hintFn = function () { return G.flag('e5_line') ? { from: '霧の中の灯台', text: '準備は、できましたね。ルカさん、マイクの前へどうぞ！' } : { from: '眠れない郵便屋', text: '今夜は、電話がたくさん鳴っているでしょうね。……一本も、とりこぼしていませんか。' }; };
    var locs = {
      subcon: { name: '副調整室', scene: 'subcon', desc: '古賀さんが、曲をかけている。', state: SUB, spots: function () {
        return [
          { id: 'koga', r: [66, 30, 32, 32], mark: [82, 32], run: async function () { await say('koga', '卓のほうは、いつでもいい。……腰のほうは、聞くな。'); } }
        ];
      } },
      phone: { name: '電話受付', scene: 'phone', desc: 'ハルの持ち場。玄関の横。', state: function () { return { lineLit: 2 }; }, spots: function () {
        return [
          { id: 'haru2', r: [58, 44, 32, 32], mark: [74, 46], run: async function () {
            if (G.flag('e5_line')) { await say('haru', 'この線は、わたしが見てます。ぜったいに、切りません。'); return; }
            await say('haru', '「続きは、まだか」って、電話が鳴りっぱなしです。……みんな、起きてるんですね。');
          } },
          { id: 'line', r: [108, 90, 20, 14], mark: [117, 92], run: async function () {
            if (G.flag('e5_line')) { await n('三番目の灯りは、ついたままだ。……むこうで、船長が聴いている。'); return; }
            await n('外線の灯りが、ひとつだけ、ついたままになっている。鳴ってはいない。……誰かが、切らずに、待っている。');
            await say('haru', 'あ、それ。「もしもし」って言っても、息の音しかしなくて。……いたずらかなって。');
            await n('ルカは、受話器を取った。静かな息。そのうしろで、かすかに、館内放送の声がした。……病院だ。');
            await say('ruka', '灯台FMの、汐見ルカです。');
            await say('sengoku', '…………千石だ。', { via: '電話' });
            await say('sengoku', '話さにゃならんことが、ある。……だが、まだ、言葉にならん。', { via: '電話' });
            await say('ruka', '船長。このあと、あの夜の記事を、放送で直します。……この線は、切らないでおきます。話したくなったら、いつでも。');
            await say('sengoku', '……聴いとる。', { via: '電話' });
            await say('ruka', 'ハルちゃん。この灯りだけは、消さないで。');
            await say('haru', '……はい！');
            G.flag('e5_line', true); HIST.fork('mcB', LINE[0], 0, LINE.slice(1)); G.st.flags.w = Object.assign({}, G.st.flags.w); G.st.flags.w.mcB = 1;
          } }
        ];
      } },
      guest: { name: 'ゲスト控室', scene: 'guest', desc: '間宮先生が待っている。', state: GUEST, spots: function () {
        return [
          { id: 'mamiya2', r: [30, 38, 32, 32], mark: [46, 40], run: async function () {
            await say('mamiya', '澪は、待つのが上手な子だったよ。返事のこない電話も、切らずに、ずっと待っていた。');
            await say('mamiya', '……言いたいことのある人ほど、だまっているものだからね。');
          } }
        ];
      } },
      booth: { name: '放送ブース', scene: 'booth', desc: 'ルカの持ち場。レコードの音楽が流れている。', state: function () { return { onAir: true, time: '25:45', lampLit: true }; }, spots: function () {
        return [
          { id: 'paper', r: [120, 80, 36, 30], mark: [138, 90], run: async function () { await n('鞄から、新聞の切り抜きを出して、机にひろげる。……三年前に、直せなかった記事。'); } },
          { id: 'mic', r: [22, 46, 24, 38], mark: [34, 47], run: async function () {
            await n('マイクの前。この椅子にすわったら、もう、放送が終わるまで立てない。');
            go = (await G.choose(['放送を始める', 'もう少し、局の中を見る'])) === 0;
          } }
        ];
      } }
    };
    await G.explore({ locs: locs, start: 'subcon', done: function () { return go; } });
  }

  // =================================================================== 7. ON AIR
  async function chOnair() {
    G.setTime('25:50'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '25:50', lampLit: true });
    await G.caption('ON AIR推理', 'NIGHT LIGHT', 1800);
    await say('koga', '……腰は痛えが、卓は俺の仕事だ。いけ、ルカ。', { via: 'トークバック' });
    await onair('お待たせしました。特集「夜光虫」、最後のコーナーです。');
    G.setScene('cu_clipping', { first: false });
    await onair('1996年10月13日の新聞に、澪さんの記事が載りました。校閲をしたのは、当時の私です。');
    await onair('最初の原稿の「22時10分」が直されたとき、私は何も言いませんでした。……今夜、この記事を直します。三年あまり、遅れましたが。', { shake: true });
    await n('【記事を直す】\n事実とちがうところをタップして、手がかりで直そう。正しいところもまじっている。全部直したと思ったら「直し終えた」。');
    G.hintFn = function () { return { from: '新聞配達', text: '落ちた時刻、助けを呼ぶまでの時間、船にいた人、積んでいたもの。古賀さんの手帳と、澪さんの最後のハガキを、一行ずつ突き合わせてみて。' }; };
    await G.phase(async function () {
      G.setScene('cu_clipping', { first: true });
      await G.proof({
        title: '記事を直す', voice: { label: '汐見ルカ（ON AIR）' },
        lead: '【記事を直す】\n事実とちがうところを選び、手がかりで直そう。',
        parts: ['12日', { id: 'time', text: '22時40分ごろ' }, '、', { id: 'place', text: '霧ヶ浦の岬の沖' }, 'で、漁船「第三海神丸」から', { id: 'girl', text: '浜野澪さん（17）が海に落ちた' }, '。', { id: 'crew', text: '船にいた大人は、船長と船員の二人だけ' }, '。船は', { id: 'soon', text: 'ただちに救難通報をした' }, 'が、澪さんは助からなかった。', { id: 'cargo', text: '船に積み荷はなかった' }, '。', { id: 'police', text: '警察は事故とみている' }, '。'],
        fixes: {
          time: { ok: ['e5_radiolog', 'e5_clipping'], to: '22時10分', wrong: 'それでは、時刻は直せない。……「落ちた」という声は、何時に残っていた？', nudge: '……まだある。落ちた「時刻」を、無線のメモと比べよう。', line: ['澪さんが海に落ちたのは、22時40分ではなく、22時10分。漁業無線に「落ちた」という声が残っていました。最初の原稿の時刻が、正しかったんです。'] },
          crew: { ok: ['e5_postcard'], to: '三人。船を借りた鳴海氏も乗っていた', wrong: 'それでは、船に誰がいたかはわからない。……澪さんは、誰の借りた船に乗りこんだ？', nudge: '……まだある。船にいた「人」を、澪さんのハガキと比べよう。', soft: { e5_offer: '（……鳴海さんが古い記録を欲しがったわけは、これでわかる。でも、船に乗っていた証拠にはならない）' }, line: ['澪さんの最後のハガキです。「今夜、鳴海さんという人が借りた船に、こっそり乗りこむ」。消印は、亡くなった日。……船には、もう一人いました。'] },
          soon: { ok: ['e5_radiolog', 'e5_clipping'], to: '30分後に救難通報をした', wrong: 'それでは、通報のことはわからない。……「落ちた」のは何時で、通報は何時？', nudge: '……まだある。助けを呼ぶまでに、どれだけかかった？', line: ['落ちたのが22時10分。救難通報は22時40分。「ただちに」ではありません。30分ものあいだ、誰も助けを呼ばなかった。'] },
          cargo: { ok: ['e5_radiolog', 'e5_drum'], to: '廃油のドラム缶を積んでいた', wrong: 'それでは、積み荷のことはわからない。……岬の沖の網に、何がかかる？', nudge: '……まだある。船は本当に、何も積んでいなかった？', line: ['無線に残っていた声は「荷を下ろせ」「急げ」。岬の沖では今も、廃油のドラム缶が網にかかります。……積み荷は、あったんです。'] }
        },
        keep: {
          place: '……場所は合っている。ドラム缶がかかるのも、同じ岬の沖だ。',
          girl: '……悲しいけれど、これは本当のことだ。直すのは、ここじゃない。',
          police: '……警察がそう見たのは、本当だ。直すのは、そう見せた嘘のほう。'
        },
        missing: '……もう一度、最初から読もう。まだ、事実とちがうところが残っている。'
      });
    });
    await onair('直した記事を、読みます。「12日22時10分、浜野澪さんが海に落ちた。船には、船を借りた鳴海氏もいた。船は廃油のドラム缶を積んでおり、救難通報は、30分後だった」。', { flash: true });
    G.setScene('booth', { onAir: true, time: '26:00', lampLit: true });
    if (G.flag('e5_lines') && !G.flag('e5_line')) return 'bad2';
    if (!G.flag('e5_line')) SND.play('ring');
    await say('haru', 'ルカさん……！ 病院からです。……千石船長が、出たいって。', { via: 'トークバック' });
    await say('ruka', '……つないで。');
    G.setScene('sea1996', { drums: true, figure: true });
    await say('sengoku', '……千石だ。病院の、廊下の電話を借りとる。', { via: '電話' });
    await say('sengoku', 'いまの記事は、そのとおりだ。……ひとつも、違わん。', { via: '電話' });
    await say('sengoku', 'あの子は、夜光虫を見たくて、船に隠れておった。それで、わしらがドラム缶を捨てようとするところを、見てしまった。', { via: '電話' });
    await say('sengoku', '鳴海が、あの子の腕をつかんだ。……揉みあって、あの子が落ちた。わしは、すぐ船を回そうとした。', { via: '電話' });
    await say('sengoku', '鳴海が言ったんだ。「先に荷を捨てろ。見つかったら、全員終わりだ」とな。……わしは、それを聞いてしまった。', { via: '電話' });
    await say('sengoku', '30分だ。……あの30分を、わしは三年、黙っておった。すまん。……澪ちゃん、すまん。', { via: '電話' });
    await n('受話器の向こうで、鷺沼の声が「もういい、休め」と言うのが聞こえた。');
    G.setOnAir(false);
    G.setTime('26:03');
    G.setScene('walk', { camX: 186, rx: -40, yasuX: 218, npcs: [{ x: 296, look: 'isomura', dir: -1 }, { x: 316, look: 'nagi', dir: -1 }, { x: 206, look: 'fisher', dir: 1 }, { x: 260, look: 'narumi', dir: -1 }] });
    await n('──港の道。鳴海は、紙袋をひとつ抱えて、車に乗ろうとしていた。');
    await n('車のまわりに、人が立っていた。ヤスさん。組合長の磯村さん。食堂の凪さん。船着き場のほうから、またひとり。');
    await n('誰も、何も言わない。ただ、手に持ったラジオの音だけが、霧の中に流れていた。');
    await say('narumi', '……どいてください。私は、何も。');
    await say('yasu', 'どかねえよ。……さわりもしねえ。おれたちは、ここで聴いてるだけだ。');
    await n('鳴海は、紙袋を抱えなおした。それから、力が抜けたように、車にもたれた。');
    await say('narumi', '…………あの子が、「ラジオに書く」と言ったんだ。');
    await say('narumi', '腕をつかんだだけだ。そしたら、足をすべらせて……。助けるより先に、あれを捨てないと、全部終わりだった。');
    await say('narumi', '……あれから、土曜の夜はラジオをつけないことにしていた。あの子の声が、出てきそうでな。');
    await n('坂の下から、車の灯りが近づいてきた。鷺沼だった。');
    await say('saginuma', '船長の話は、病院で全部書き取ってきた。……鳴海。その紙袋を、見せてもらう。');
  }

  // =================================================================== a fork: whose voice reads the last line
  async function chLine() {
    G.hintFn = null; G.setOnAir(true); G.setScene('booth', { onAir: true, time: '26:20', lampLit: true });
    G.setTime('26:20');
    await n('特集「夜光虫」も、もうすぐ終わる。澪さんの物語は、あと一行を残すだけになった。');
    if (await G.fork('mc5', '最後の一行を、誰の声で届けよう。', ['間宮先生、ひとりの声で', '電話の向こうの、みんなの声で']) === 0) {
      await onair('最後に、間宮先生に、澪さんの物語の最後の一行を読んでいただきます。');
      await n('先生は、原稿を開かなかった。水仙を一輪、マイクのとなりに置いた。');
      await say('mamiya', '「灯は、数える人がいるかぎり、消えない」', { label: '間宮先生（ON AIR）' });
      await n('声は、最後まで、まっすぐだった。読み終えてから、先生は静かに目を閉じた。');
    } else {
      await say('ruka', '澪さんの物語の、最後の一行です。……今夜は、聴いているみなさんの声を、お貸しください。', { label: '汐見ルカ（ON AIR）' });
      await n('電話の灯りが、ひとつ、またひとつとともった。ハルが、順番に線をつないでいく。');
      await say('mamiya', '「灯は」', { label: '間宮先生（ON AIR）' });
      await say('yasu', '「……数える人が」', { via: '電話' });
      await n('「いるかぎり」', { label: '磯村凪（電話）' });
      await n('「いるかぎり」。……源さんも、いっしょに言ってるわよ、きっと。', { label: '千代さん（電話）' });
      await say('sengoku', '「……消えない」', { via: '電話' });
      await n('少しずつずれて、重なって、もう一度。');
      await n('「灯は、数える人がいるかぎり、消えない」', { label: '霧ヶ浦のみんな' });
      await n('間宮先生は、マイクの前で、何度もうなずいていた。');
    }
    G.song('潮騒のワルツ', 194);
    G.setScene('sea1996', { drums: false, figure: false, cabinLit: false });
    await n('ワルツが、霧の海へ流れていく。');
    await n('岬の下の波が、ひとつ、またひとつ、青白く光った。まるで、海が星を数えているみたいに。');
    G.songOff();
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd() {
    G.hintFn = null;
    G.setTime('24:25'); G.setOnAir(false);
    G.setScene('lamproom', { body: false, lit: false, memoTaken: true, flower: true });
    await G.caption('2000年2月5日（土）　24:25', 'ONE WEEK LATER', 2200);
    await n('一週間後の土曜の夜。曲の合間に、ルカは灯室に上った。');
    await n('テープは、無傷で戻ってきた。あの夜の30分は、ちゃんと残っている。');
    await n('船長は病院のベッドで、井関は取調室で、それぞれ最初から話しなおしているという。船長の枕もとには、欠けた湯のみが置いてあるそうだ。');
    if (G.way('mc5') === 1) {
      await n('間宮先生は、澪さんの物語を、ぜんぶ清書して局に届けてくれた。表紙には、「作・浜野澪」とあった。');
    }
    if (G.way('mc5') === 2) {
      await n('あの夜から、24時30分になると、窓を開けて灯を数える家がふえたそうだ。二分遅れても、誰も苦情は言わない。');
    }
    await say('koga', '腰をさすりながら針を落とす技術屋なんて、締まらねえな。', { label: '古賀鉄郎（階段の下から）' });
    await n('きのう、局に鷺沼からハガキが届いた。リクエスト曲の欄は、空白だった。');
    await n('「三年前の記事の時刻は、訂正された。あんたの責任じゃない。夜中におれの仕事を増やすな。鷺沼」');
    await n('ルカは、千景さんのいつもの場所で、記念灯のスイッチに指をかけた。');
    await n('心の中で、数える。ひとつ、ふたつ、みっつ。');
    await think('（千景さんが何を数えていたのか、今なら、わかる気がします。……帰ってこない人を、待つ時間だったんですね）');
    await think('（千景さん。……今夜も、少しだけ遅れて、ともします）');
    G.setTime('24:32'); G.patchScene({ lit: true }); G.flash(); SND.play('onair');
    await n('24時32分。灯台に、灯がともる。');
    SND.play('ring');
    await say('haru', 'ルカさん！ 電話です、病院から！ ……あの、あの、ルカさん！', { label: '真壁ハル（階段の下から）' });
    await n('階段を駆けおりて、受話器を取る。');
    G.setScene('phone', { lineLit: 0 });
    await say('ruka', '……もしもし。');
    await n('しばらく、息の音だけがしていた。それから、かすれた、でも、まちがえようのない声がした。');
    await say('chikage', '……二分、遅れてるわよ。', { via: '電話' });
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうで、灯台の光が回っている。');
    await G.caption('ミッドナイト・コール　シーズン1　完', 'THE END', 3000);
    await G.result('最後まで遊んでくれて、ありがとうございました。', 'good');
  }

  // =================================================================== バッドエンド1　二十二時四十分
  async function chBad1() {
    G.hintFn = null;
    await say('ruka', '……わかりました。朝まで、待ちます。');
    G.setTime('25:55'); G.setOnAir(true); G.setScene('booth', { onAir: true, time: '25:55', lampLit: true });
    await onair('特集「夜光虫」は、ここまでです。……今夜は、おつきあいくださって、ありがとうございました。');
    await n('言いかけた言葉を、ひとつ、のみこんだ。それから、マイクの灯りが消えた。');
    G.setOnAir(false); G.setTime('04:20'); G.setScene('fogscape', { lit: false });
    await n('夜明け前。港のはずれで、小さな水音がひとつした。聞いた人は、いなかった。');
    G.setTime('07:10'); G.setScene('phone', { lineLit: 0 }); SND.play('ring');
    await say('saginuma', '……遅かった。家にも、車にも、テープはない。', { via: '電話' });
    await say('saginuma', 'ハガキには「乗りこむ」と書いてあるだけだ。乗ったとは、書いてない。……鳴海は、笑っていたよ。', { via: '電話' });
    await say('ruka', '船長は。');
    await say('saginuma', '朝になって、熱がぶり返した。……ゆうべのうちなら、話せたかもしれん。すまない。', { via: '電話' });
    await n('受話器を置いた。机の上に、新聞の切り抜きがある。22時40分。……その数字は、そのままだった。');
    G.setTime('22:30'); G.setScene('lamproom', { body: false, lit: true, memoTaken: true, flower: false });
    await G.caption('2000年3月25日（土）　22:30', 'THE LAST NIGHT', 2200);
    await n('灯台と岬の土地は、鳴海不動産のものになった。今夜が、灯台FMの、最後の放送だ。');
    await n('窓辺に、リスナーのハガキが一枚。「あの夜、何か言いかけましたよね。……ずっと、続きを待っています」');
    SND.play('ring');
    await say('haru', 'ルカさん！ 電話です、病院から！ ……千景さんが、目を、覚ましたって……！', { label: '真壁ハル（階段の下から）' });
    G.setTime('22:40'); G.setScene('phone', { lineLit: 0 });
    await say('chikage', '……ルカ。いま、何時？', { via: '電話' });
    await n('受付の時計を、見上げた。');
    await say('ruka', '……22時40分です。');
    await say('chikage', '……あの記事は？', { via: '電話' });
    await say('ruka', '……直せませんでした。');
    await n('電話の向こうで、長い息がひとつ、聞こえた。');
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうで、灯台の光が回っている。数えられるのは、今夜までだ。');
    return await G.badEnd('bad1', 'mcA', '鳴海との電話のあと、「鷺沼さんの言うとおり、朝まで待つ」を選んだ。');
  }

  // =================================================================== バッドエンド2　つながらなかった電話
  async function chBad2() {
    G.hintFn = null; G.setOnAir(true); G.setScene('booth', { onAir: true, time: '26:00', lampLit: true });
    await n('直した記事を読み終えて、待った。……「見た」という電話は、一本もなかった。');
    await say('haru', 'ルカさん。ずっとついていた線が、ひとつ……いま、切れました。', { via: 'トークバック' });
    await say('ruka', '（ずっと、ついていた。……誰の線？）', { label: '汐見ルカ（心の声）' });
    G.setOnAir(false); G.setTime('26:03');
    G.setScene('walk', { camX: 186, rx: -40, yasuX: 218, npcs: [{ x: 296, look: 'isomura', dir: -1 }, { x: 316, look: 'nagi', dir: -1 }, { x: 206, look: 'fisher', dir: 1 }, { x: 260, look: 'narumi', dir: -1 }] });
    await n('──港の道。鳴海は、車のまわりの人たちを、ゆっくりと見まわした。');
    await say('narumi', 'よくできた、お話でした。……それで、私があの船に乗っていたのを、見た人は？ ひとりでも、いるんですか。');
    await say('yasu', '…………。');
    await n('誰も、答えられなかった。手の中のラジオから、静かな音楽だけが流れていた。');
    await n('車の扉が閉まった。鷺沼が坂の下に着いたとき、赤い尾灯は、もう霧の中だった。');
    G.setTime('24:25'); G.setScene('cu_clipping', { first: false });
    await G.caption('2000年2月5日（土）　24:25', 'ONE WEEK LATER', 2200);
    await n('一週間後。新聞に、小さな記事がのった。「深夜ラジオのDJ、事故を脚色か」。……1996年の記事は、一行も、直っていない。');
    G.setScene('phone', { lineLit: 0 }); SND.play('ring');
    await say('saginuma', '船長に会ってきた。……あの夜、病院の廊下から、あんたの局にかけていたそうだ。二十分も、切らずにな。', { via: '電話' });
    await say('saginuma', '「誰も、出なかった」。それだけ言って、また、だまっちまった。', { via: '電話' });
    G.setScene('phone', { lineLit: -1 });
    await say('ruka', '（……受付の、三番目の灯り。私は、その前を、通りすぎた）', { label: '汐見ルカ（心の声）' });
    G.setScene('lamproom', { body: false, lit: true, memoTaken: true, flower: true });
    await n('それからは、土曜の夜になると、灯をともす前に、受付の電話をぜんぶ見る。待っている人が、いないかどうか。');
    await n('三番目の灯りは、あれから、一度もつかない。');
    G.setScene('fogscape', { lit: true });
    return await G.badEnd('bad2', 'mcB', '放送を始める前に、受付の電話でずっと待っていた線に、気づかなかった。', LINE);
  }

  G.registerEpisode({
    id: 'ep5', rev: 2, title: '最終話　夜光虫', sub: '1996年の秋、あの船にいた「もう一人」', startTime: '23:30',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    forks: [{ id: 'mcA', name: '夜明けまで、あと五時間', ways: 2 }, { id: 'mcB', name: 'ON AIR推理の、曲が終わる前', ways: 2 }, { id: 'mc5', name: '最後の一行を、読む前', ways: 2 }],
    chapters: [
      { id: 'open', title: '申し出', fn: chOpen },
      { id: 'onair1', title: '特集「夜光虫」', fn: chOnair1 },
      { id: 'found', title: '資料室', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'wait', title: '夜明けまで', fn: chWait, fork: 'mcA' },
      { id: 'lines', title: '曲が終わるまで', fn: chLines, fork: 'mcB' },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'line', title: '最後の一行', fn: chLine, fork: 'mc5' },
      { id: 'end', title: 'エピローグ', fn: chEnd },
      // the two other endings: only reached by name
      { id: 'bad1', title: '朝', fn: chBad1 },
      { id: 'bad2', title: '鳴らない電話', fn: chBad2 }
    ]
  });
})();
