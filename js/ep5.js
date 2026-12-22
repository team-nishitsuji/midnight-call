/* Midnight Call — Episode 5 (season finale) 「夜光虫」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    narumi: { name: '鳴海', face: 'narumi' }, mamiya: { name: '間宮先生', face: 'mamiya' }, yasu: { name: '漁協のヤスさん', face: 'yasu' },
    saginuma: { name: '鷺沼', face: 'saginuma' }, mio: { name: '浜野澪', face: 'mio' }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '1996年、新聞社の校閲記者だった。ある記事の時刻が、ずっと胸に引っかかっている。' },
    mio: { name: '浜野澪（享年17）', role: 'ペンネーム「夜光虫」', face: 'mio', desc: '1996年10月12日の夜、海で亡くなった。灯台FMに物語のハガキを送り続けていた。' },
    narumi: { name: '鳴海（41）', role: '鳴海不動産の社長', face: 'narumi', desc: '灯台と岬の土地を、まとめて買い取りたいと言っている。' },
    mamiya: { name: '間宮先生（68）', role: '今夜のゲスト', face: 'mamiya', desc: '澪の中学の担任。今夜、澪の物語を朗読する。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '元・船舶通信士。家で漁業無線を聴くのが、昔からの癖。' },
    haru: { name: '真壁ハル（20）', role: '電話受付', face: 'haru', desc: '玄関の横の受付にいる。' },
    yasu: { name: 'ヤスさん（58）', role: '漁師', face: 'yasu', desc: '今夜も港の道で番組を聴いている。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: 'ヤスさんの知らせで、灯台に駆けつけた。' }
  };
  var CLUES = {
    e5_offer: { name: '鳴海の申し出', cat: '証言', desc: '放送前、鳴海が「灯台を売ってほしい」と言いに来た。「古い記録も、まとめて引き取る」とも。', tl: false },
    e5_kogaplan: { name: '古賀のテープ', cat: '証言', desc: '古賀は1996年10月12日の夜の漁業無線を録っていた。そのテープを、放送中に資料室から取ってくると言った。', tl: [['24:18', '古賀が資料室へ向かう']] },
    e5_bell24: { name: '24時の鈴', cat: '証言', desc: '24:00、玄関の鈴が鳴った。ハルは「鳴海さんが帰った」と思った。姿は見ていない。', tl: [['24:00', '玄関の鈴が鳴る（鳴海が帰ったとされる）']] },
    e5_thud: { name: '資料室の物音', cat: '証言', desc: 'ワルツが流れているあいだに、受付のハルが、資料室のほうから「ゴトン」という音を聞いた。古賀が席を立って、少ししたころ。', tl: false },
    e5_koga: { name: '古賀の怪我', cat: '物', desc: '古賀は資料室の床に倒れていた。後ろから頭を殴られている。命に別状はない。棚から1本のテープが消えていた。', tl: false },
    e5_bell: { name: '玄関の鈴', cat: '物', desc: '24:50に鷺沼が入ってきたとき、鈴が鳴らなかった。中に「N」の刺繍のハンカチが詰めてあった。', tl: [['24:50', '鷺沼が到着。玄関の鈴が鳴らない']] },
    e5_car: { name: 'ヤスさんの見たもの', cat: '証言', desc: '番組で『霧笛のワルツ』が鳴りだしたとき、港の道の鳴海の車は空っぽだった。しばらくして、その車が走り去る音がした。\nルカが『霧笛のワルツ』をかけたのは、24時30分。', tl: [['24:30', '港の道の鳴海の車は空っぽ（ヤスさん）']] },
    e5_smell: { name: '整髪料のにおい', cat: '証言', desc: '殴られる直前、後ろから整髪料のにおいがした（古賀の話）。', tl: false },
    e5_prints: { name: '床の靴跡', cat: '物', desc: '資料室の床に、底の平らな革靴の跡。赤土がついている。赤土の道は、港から灯台へ上る坂だけ。', tl: false },
    e5_haru: { name: 'ハルの証言', cat: '証言', desc: '古賀が席を立ってから、お茶を運んだ二度のほかは、ずっと受付にいた。資料室へは、手洗いの前の廊下から行ける。受付の前は通らない。', tl: false },
    e5_mamiya: { name: '間宮先生の話', cat: '証言', desc: '最初の朗読のあとは、ずっと控室で次の練習。ハルが二度、お茶を運んできた。一度目は緊張で味がしなかったという。', tl: false },
    e5_postcard: { name: '澪の最後のハガキ', cat: '物', desc: '千景さんの封筒の底に隠してあった。「10月12日。今夜、鳴海さんという人が借りた船に、こっそり乗りこむ。夜光虫を見に」。消印は1996年10月12日。', tl: false },
    e5_clipping: { name: '1996年の記事', cat: '記録', desc: '1996年10月13日の新聞。「22時40分、救難通報」。ルカが校閲した最初の原稿では、時刻は22時10分だった。', tl: [['22:10', '（1996年）ルカが見た最初の原稿の時刻'], ['22:40', '（1996年）記事に載った救難通報']] },
    e5_radiolog: { name: '古賀の手帳', cat: '記録', desc: '1996年10月12日の漁業無線のメモ。22:10「落ちた」。22:15〜22:35「荷を下ろせ」「急げ」。22:40 救難通報。', tl: [['22:10', '（1996年）無線「落ちた」'], ['22:15', '（1996年）無線「荷を下ろせ」「急げ」（22:35まで）'], ['22:40', '（1996年）救難通報']] },
    e5_drum: { name: '岬の沖のドラム缶', cat: '証言', desc: '漁師のあいだでは、岬の沖の網に、ときどきさびたドラム缶がかかる。中身は廃油だった（ヤスさんの話）。', tl: false }
  };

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

  // =================================================================== 1. THE WALK & THE OFFER
  async function chOpen() {
    G.setTime('23:30'); G.setOnAir(false);
    G.setScene('fogscape', { lit: false });
    await G.caption('2000年1月29日（土）　23:30', 'FINAL EPISODE', 2400);
    await n('局長の千景さんが亡くなって、六週間。');
    await n('千景さんの封筒には「夜光虫の死は、事故ではない」とあった。その夜光虫──浜野澪さんは、1996年の秋、第三海神丸から海に落ちた。');
    await n('あの船には、もう一人乗っていた。今夜は、澪さんの物語を読む特集だ。');
    G.person('ruka'); G.person('mio'); G.person('yasu');
    await G.walk({
      scene: 'walk', worldW: 480, start: 40,
      prompt: '港の道を、灯台まで歩こう（タップ、またはキーボードの ←→ と Enter）。',
      spots: [
        { id: 'yasu', x: 132, face: 1, r: [139, 78, 14, 26], mark: [146, 76], run: async function () {
          await say('yasu', 'よう、ルカちゃん。今夜の特集、澪ちゃんの話を読むんだってな。網を繕いながら聴くよ。');
          await say('yasu', '……岬の沖の網にな、ときどき、さびたドラム缶がかかるんだ。中身は廃油さ。昔から、誰かが捨ててる。');
          G.clue('e5_drum');
        } },
        { id: 'car', x: 222, face: 1, r: [232, 80, 54, 20], mark: [258, 80], run: async function () {
          await n('黒いセダン。「鳴海不動産」の駐車証。……千景さんが亡くなった夜にも、ここに停まっていた車だ。');
          G.flag('sawCar5', true);
        } },
        { id: 'door', x: 438, face: 1, exit: true, r: [436, 72, 20, 28], mark: [446, 80], run: async function () {
          G.patchScene({ bellRing: true }); SND.play('bell');
          await n('坂の赤土が、靴にねばりつく。マットで落としてから、灯台の扉を開ける。頭の上で、真鍮の鈴が鳴った。');
        } }
      ]
    });
    G.setTime('23:45');
    G.setScene('phone', { lineLit: -1 });
    G.person('narumi'); G.person('haru');
    await say('narumi', '汐見さん。お待ちしていました。');
    await n('きっちりとなでつけた髪から、整髪料の甘いにおいがした。');
    await say('narumi', '単刀直入に言いましょう。この灯台を売っていただきたい。局長が亡くなった今、続けるのは無理でしょう。');
    await say('narumi', '古い記録やテープも、まとめて引き取りますよ。処分にもお金がかかりますからね。');
    G.clue('e5_offer');
    await say('ruka', 'お断りします。この灯台は、毎週土曜の夜にともります。');
    await say('narumi', '……そうですか。では、今夜の放送を聴いてから帰りますよ。24時には失礼します。');
    G.setScene('subcon', { tapeRolling: false, rukaInBooth: false, onAir: false });
    G.person('koga');
    await say('koga', 'ルカ。放送のあとで、聴かせたいものがある。');
    await say('koga', '1996年10月12日の夜、俺は家で漁業無線を聴いてて、録ってたんだ。第三海神丸の無線をな。');
    await say('koga', 'テープは資料室にある。曲の間に取ってくる。……局長には、去年聴かせた。');
    G.clue('e5_kogaplan');
    await n('半開きの扉の向こう、受付のほうで、誰かの靴音が止まった気がした。');
  }

  // =================================================================== 2. ON AIR
  async function chOnair1() {
    G.setTime('23:59');
    G.setScene('booth', { onAir: false, time: '23:59', lampLit: false });
    G.person('mamiya');
    await say('haru', 'ルカさん、間宮先生は控室で朗読の練習中です！', { via: 'トークバック' });
    G.setTime('24:00'); SND.play('bell');
    await n('玄関のほうで、鈴が鳴った。');
    await say('haru', '鳴海さん、帰ったみたいです。', { via: 'トークバック' });
    G.clue('e5_bell24');
    G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '24:00', lampLit: false });
    await onair('こんばんは。霧ヶ浦灯台FM『ミッドナイト・コール』、汐見ルカです。');
    await onair('今夜は特集「夜光虫」。三年あまり前まで、この番組に物語のハガキを送ってくれていた女の子の話を、お届けします。');
    G.setTime('24:05');
    await say('mamiya', '……澪の、最初のハガキを読みます。', { label: '間宮先生（ON AIR）' });
    G.setScene('sea1996', { drums: false, figure: false });
    await say('mio', '「夜の海で、波がひかるのを見たことがありますか。夜光虫といいます。海が、星を数えているみたいです」', { label: '浜野澪（ハガキ）' });
    await say('mio', '「わたしは、灯台の灯を数えながら、物語を書きます。いつか、ちゃんと本になりますように」', { label: '浜野澪（ハガキ）' });
    G.setScene('booth', { onAir: true, time: '24:12', lampLit: false });
    await think('（この物語は、一度、別の人の名前で本になった。……今夜、やっと本人の名前で読まれる）');
    G.setTime('24:13'); G.song('潮騒のワルツ', 194);
    await n('澪さんの好きだった曲を、一曲目に。そのあとも、古いワルツをつづけて流す。');
    G.setTime('24:18');
    await talk('koga', '資料室に行ってくる。曲が終わるまでには戻る。');
    await n('ガラスの向こうで、古賀さんが席を立った。');
    G.setTime('24:26'); G.songOff();
    await onair('古いワルツを、三曲お届けしました。……では、ゲストの間宮先生をお呼びしましょう。');
    G.setTime('24:30');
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
    G.setScene('archive', { koga: true, gap: true, reelGone: true });
    G.flash('purple'); SND.play('heart'); G.shake();
    await n('資料室の床に、古賀さんが倒れていた。');
    await say('ruka', '古賀さん！', { shake: true });
    await n('頭から血が出ている。……でも、息はある。');
    await say('koga', '……う……ルカ、か。テープ……やられた……。');
    await say('ruka', 'しゃべらないで。……ハルちゃん、タオルと、救急箱！');
    await n('古賀さんの手が、ルカの袖をつかんだ。思ったより、ずっと強い力だった。');
    await say('koga', '……曲、つないであるか。……無音は、いかんぞ。');
    await say('ruka', 'つないであります。……だから、じっとしてて。');
    await n('棚の一か所が、ぽっかり空いていた。');
    G.clue('e5_koga');
    G.setTime('24:50');
    G.setScene('phone', { lineLit: -1 });
    G.person('saginuma');
    await n('ヤスさんの知らせで、鷺沼が駆けつけた。玄関の扉が開く。');
    await n('……鈴が、鳴らなかった。');
    G.setScene('cu_bell', { cloth: true });
    await n('鈴の中に、ハンカチが詰めてある。隅に「N」の刺繍。');
    G.clue('e5_bell');
    await say('saginuma', '……受付を離れられたのは、真壁ハル、お前だな。');
    await say('haru', 'お、お茶を控室に運んだだけです！ 資料室なんて行ってません！', { shake: true });
    await say('yasu', 'ルカちゃん、おれ、見たんだ。番組で『霧笛のワルツ』が鳴りだしたとき、港の道に鳴海の車があった。中は空っぽでよ。', { label: 'ヤスさん（玄関から）' });
    await say('yasu', 'それで、網をしまって帰ろうとしたら、その車が走っていく音がした。……何時？ さあなあ。ワルツは終わってたと思うが。', { label: 'ヤスさん（玄関から）' });
    G.clue('e5_car');
    await think('（『霧笛のワルツ』。……私がハルちゃんに「曲をつないで」と頼んだ、あのとき。24時30分だ）');
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('25:00');
    G.setScene('phone', { lineLit: -1 });
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '霧の中の灯台', text: '鈴が鳴ったからといって、誰かが外に出たとは限りませんよね。' }; };
    await G.phase(async function () {
      await say('saginuma', '鳴海なら、24時に帰ったんだろう。鈴が鳴ったと、皆が言ってる。');
      await G.presentAsk('24時の鈴が「帰った証拠」にならない、と言える根拠は？', ['e5_bell'], 'それでは、鈴の音を疑う理由にならない。……鷺沼さんが来たとき、鈴はどうだった？');
      await say('ruka', '鈴にはハンカチが詰めてあった。24時に扉を開け閉めして鈴を鳴らしてから、音を止めた。あとで静かに出ていくために。');
      await G.askChoice('では、『霧笛のワルツ』が鳴りだした24時半、鳴海はどこにいた？', ['港の道の車の中', '灯台の中', '港の事務所'], 1, '……ヤスさんは、港の道の車を見て、何と言っていた？');
      await say('ruka', 'ワルツが鳴りだしたとき、車は空っぽだった。鳴海さんは、まだ灯台の中にいたんです。みんなが資料室に駆けつけた隙に、鳴らない鈴の扉から出て、車で走り去った。', { flash: true });
    });
    await say('saginuma', '……鳴海を連れてくる。港の事務所にいるはずだ。');
    await say('ruka', 'その間に、確かめます。鳴海さんが、何のテープを奪ったのか。');
  }

  // =================================================================== 5. INVESTIGATION
  var KEYS = ['e5_prints', 'e5_smell', 'e5_haru', 'e5_mamiya', 'e5_postcard', 'e5_clipping', 'e5_radiolog'];
  var WHERE = { e5_prints: '資料室', e5_smell: '副調整室', e5_radiolog: '副調整室', e5_haru: '電話受付', e5_mamiya: 'ゲスト控室', e5_postcard: '放送ブース', e5_clipping: '放送ブース' };
  var HINTS = {
    e5_prints: { from: '掃除当番', text: '資料室の床、ほこりっぽいですよね。足あと、残ってないかな。' },
    e5_smell: { from: '港の猫', text: '古賀さん、目がさめたら何か覚えてるかも。' },
    e5_radiolog: { from: '無線好き', text: '古賀さんって、大事なことは手帳に書く人ですよね。' },
    e5_haru: { from: '灯台下暗し', text: '受付からは、どこが見えて、どこが見えないんでしょう。' },
    e5_mamiya: { from: '元・生徒', text: '間宮先生、ずっと控室で練習してたんですよね？' },
    e5_postcard: { from: '霧の中の灯台', text: '千景さんは、大事なものほど上手に隠す人でした。封筒の底まで、見ましたか？' },
    e5_clipping: { from: '新聞配達', text: 'ルカさんって、昔は新聞社にいたんですよね。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function kogaTopics() {
    return [
      { t: '殴られたときのこと', run: async function () {
        await say('koga', 'テープの棚に手をのばしたら、後ろから……。顔は見てねえ。');
        await say('koga', 'ただ、殴られる直前に、甘ったるい整髪料のにおいがした。');
        G.clue('e5_smell');
      } },
      { t: '1996年の無線', run: async function () {
        await say('koga', 'テープは取られたが……聴いたときのメモなら、ここにある。');
        G.setScene('cu_kogamemo', {});
        await n('古賀さんの手帳。「96.10.12」。');
        await n('22:10「落ちた」。22:15〜22:35「荷を下ろせ」「急げ」。22:40 救難通報。');
        G.clue('e5_radiolog');
        await think('（「落ちた」から救難通報まで、30分。……その間、船の上で何をしていた？）');
        G.setScene('subcon', { tapeRolling: true, rukaInBooth: false, onAir: true });
      } }
    ];
  }
  function mamiyaTopics() {
    return [
      { t: '今夜、どこにいたか', run: async function () {
        await say('mamiya', '最初の一枚を読んだあとは、ここで次の練習さ。真壁くんが二度、お茶を持ってきてくれた。一度目は緊張で、味もわからなかったがね。');
        G.clue('e5_mamiya');
      } },
      { t: '澪さんのこと', run: async function () {
        await say('mamiya', '夜の海で光る、夜光虫が好きな子だった。「海が星を数えてるみたい」と言ってね。');
        await say('mamiya', 'あの子の最後の物語の、最後の一行を、今夜読むつもりだ。');
      } }
    ];
  }

  async function chSearch() {
    G.setTime('25:05'); G.setOnAir(true);
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n「移動」で場所を選び、光っている所を調べよう。\n手がかりが揃ったら「推理する」。');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: '霧の中の灯台', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    var locs = {
      archive: { name: '資料室', scene: 'archive', desc: '古賀さんが倒れていた。', state: function () { return { gap: true, reelGone: true, prints: true }; }, spots: function () {
        return [
          { id: 'floor', r: [24, 90, 80, 16], mark: [50, 94], run: async function () {
            await n('ほこりの床に、底の平らな革靴の跡。かかとに、赤い土がこびりついている。');
            await think('（赤土の道は、港から灯台へ上る坂だけ。……今夜、外から来た人の靴だ）');
            G.clue('e5_prints');
          } },
          { id: 'shelf', r: [4, 26, 98, 22], mark: [54, 30], run: async function () {
            await n('「漁業無線　1996」と書かれた箱だけが、抜き取られている。');
          } },
          { id: 'door', r: [0, 30, 6, 48], mark: [3, 50], run: async function () {
            await n('資料室の戸口。廊下は手洗いの前を通って、玄関へつながっている。受付からは見えない。');
          } },
          { id: 'reel', r: [110, 14, 44, 40], mark: [132, 18], run: async function () {
            await n('オープンリールの機械。リールは外されていた。');
          } }
        ];
      } },
      phone: { name: '電話受付', scene: 'phone', desc: 'ハルの持ち場。玄関の横。', state: function () { return { lineLit: -1 }; }, spots: function () {
        return [
          { id: 'haru', r: [58, 44, 32, 32], mark: [74, 46], run: async function () {
            await say('haru', '古賀さんが出ていってからは、ずっとここです。お茶を運んだ二度のほかは。……時計なんて見てませんでした。ワルツ、きれいだなって聴いてて。');
            await say('haru', '資料室へは、手洗いの前の廊下から行けるんです。ここの前は通りません。……だから、誰も見てなくて。');
            G.clue('e5_haru');
          } },
          { id: 'bell', r: [6, 4, 34, 68], mark: [23, 12], run: async function () {
            G.setScene('cu_bell', { cloth: true });
            await n('鈴の中のハンカチ。上等な麻で、「N」の刺繍。かすかに、整髪料のにおいがする。');
            G.setScene('phone', { lineLit: -1 });
          } }
        ];
      } },
      guest: { name: 'ゲスト控室', scene: 'guest', desc: '間宮先生が待っている。', state: function () { return { face: 'mamiya' }; }, spots: function () {
        return [
          { id: 'mamiya', r: [30, 38, 32, 32], mark: [46, 40], run: async function () { await talkMenu('mamiya', mamiyaTopics); } },
          { id: 'cap', r: [92, 79, 13, 8], mark: [98, 80], run: async function () {
            await n('机の上に、間宮先生のベレー帽。白い髪は、いつも帽子の下だ。整髪料のにおいはしない。');
          } }
        ];
      } },
      booth: { name: '放送ブース', scene: 'booth', desc: 'ルカの持ち場。テープの音楽が流れている。', state: function () { return { onAir: true, time: G.st.time, lampLit: true }; }, spots: function () {
        return [
          { id: 'envelope', r: [8, 88, 36, 28], mark: [24, 100], run: async function () {
            await n('千景さんの封筒。表には「夜光虫の死は、事故ではない」。中の記事の写しは、この六週間で何度も読んだ。');
            await n('……底の折り返しに、指先が引っかかる。二重になっている。糊をはがすと、古いハガキが一枚すべり出た。');
            await n('澪さんの、最後のハガキだった。');
            G.setScene('cu_postcard', { blood: false });
            await n('「10月12日。今夜、鳴海さんという人が借りた船に、こっそり乗りこむ。夜光虫を見に」');
            await n('消印は、1996年10月12日。……澪さんが亡くなった、その日だ。');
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
      subcon: { name: '副調整室', scene: 'subcon', desc: '手当てを受けた古賀さんがいる。', state: function () { return { tapeRolling: true, rukaInBooth: false, onAir: true }; }, spots: function () {
        return [
          { id: 'koga', r: [66, 30, 32, 32], mark: [82, 32], run: async function () { await talkMenu('koga', kogaTopics); } }
        ];
      } }
    };
    await G.explore({
      locs: locs, start: 'archive',
      beat: G.once('beat5', function () { return KEYS.length - missing().length >= 4; }, async function () {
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
    G.setTime('25:30');
    G.setScene('phone', { lineLit: -1 });
    await G.caption('25:30', 'THE LAST CALLER', 1300);
    await say('saginuma', '連れてきたぞ。');
    await say('narumi', 'こんな夜中に、何の騒ぎですか。私は24時に帰りましたよ。');
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: '霧の中の灯台', text: '鳴らない鈴、空っぽの車、赤土の靴。それに、整髪料。' }; };
    await G.phase(async function () {
      G.setScene('phone', { lineLit: -1 });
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
          a: { ok: ['e5_bell', 'e5_car'], soft: { e5_prints: 'その足跡は、放送の前にうかがったときのものでしょう。' }, run: async function (id) {
            if (id === 'e5_car') {
              await say('ruka', '24時に帰ったなら、なぜ24時半に、あなたの車は空っぽだったんですか。');
              await say('narumi', '……岬を散歩していたんですよ。鈴の音が、帰った証拠でしょう。');
            }
            await say('ruka', '24時の鈴のあと、鈴にはハンカチが詰められました。「N」の刺繍入りの。……鳴らしてみせて、それから音を消した。');
            await say('narumi', '……私のものだという証拠でも？');
          } },
          b: { ok: ['e5_car'], soft: { e5_bell: 'ハンカチがどうあれ、私は車で帰ったんです。' }, run: async function () {
            await say('ruka', '『霧笛のワルツ』が鳴りだしたとき、港の道のあなたの車は空っぽでした。走り去ったのは、そのあとです。');
          } },
          c: { ok: ['e5_prints', 'e5_smell'], soft: { e5_offer: '古い記録を引き取ると言っただけです。部屋の場所なんて知りませんよ。', e5_koga: 'お気の毒ですが、それが私と何の関係が？' }, run: async function () {
            await say('ruka', '資料室の床に、赤土のついた革靴の跡。古賀さんは殴られる直前、整髪料のにおいをかいでいます。');
            await say('ruka', '今夜、坂の赤土を踏んで外から来た人で、整髪料をつけているのは──あなただけです。', { shake: true });
          } }
        }
      });
    });
    await say('narumi', '……テープ一本で、大げさな。1996年の話なんて、私には関係ない。新聞にも書いてあったでしょう。あれは、ただの事故だ。');
    await think('（新聞。……三年前、私が校閲した、あの記事）');
    await say('saginuma', '……汐見ルカ。続きは、あんたの番組で言え。おれも聴く。');
    await say('ruka', 'はい。……これが、千景さんの言っていた「大事な話」です。');
  }

  // =================================================================== 7. ON AIR
  async function chOnair() {
    G.setTime('25:50'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '25:50', lampLit: true });
    await G.caption('ON AIR推理', 'NIGHT LIGHT', 1800);
    await talk('koga', '……頭は痛えが、卓は俺の仕事だ。いけ、ルカ。');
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
    G.setScene('sea1996', { drums: true, figure: true });
    await onair('夜光虫を見たくて、こっそり乗りこんでいた澪さんは、ドラム缶を海に捨てるところを見てしまった。そして、海に落ちた。');
    await onair('船は、助けを呼ばなかった。先に、積み荷を全部捨てたんです。……その30分を、記事の時刻が消しました。');
    await onair('船長と井関さんは、それから口をつぐみました。船長は今月になって、やっと話そうとして……その夜、命を落としました。');
    G.setScene('booth', { onAir: true, time: '26:00', lampLit: true });
    await onair('今夜の放送の前、古賀さんは私に、あの夜の無線のテープがあると話してくれました。……扉の外で、それを聞いていた人がいます。');
    await onair('千景さんは、それを全部調べて、この電波で話すつもりでした。……鳴海さん。今夜、古賀さんを襲ってテープを奪ったのは、あなたです。', { flash: true });
    G.setOnAir(false);
    G.setScene('phone', { lineLit: -1 });
    await say('narumi', '…………あの子が、「ラジオに書く」と言ったんだ。');
    await say('narumi', '腕をつかんだだけだ。そしたら、足をすべらせて……。助けるより先に、あれを捨てないと、全部終わりだった。');
    await say('narumi', '……あれから、土曜の夜はラジオをつけないことにしていた。あの子の声が、出てきそうでな。');
    await say('saginuma', '……鳴海。話は、署で全部聞く。');
    G.setOnAir(true); G.setScene('booth', { onAir: true, time: '26:05', lampLit: true });
    await onair('最後に、間宮先生に、澪さんの物語の最後の一行を読んでいただきます。');
    await say('mamiya', '「灯は、数える人がいるかぎり、消えない」', { label: '間宮先生（ON AIR）' });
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
    G.setScene('lamproom', { body: false, lit: false, memoTaken: true });
    await G.caption('2000年2月5日（土）　24:25', 'ONE WEEK LATER', 2200);
    await n('一週間後の土曜の夜。曲の合間に、ルカは灯室に上った。');
    await say('koga', '……頭に包帯を巻いた技術屋なんて、締まらねえな。', { label: '古賀鉄郎（階段の下から）' });
    await say('haru', 'ルカさん、来週も、再来週も、放送ありますよね？', { label: '真壁ハル（階段の下から）' });
    await say('ruka', 'もちろん。……毎週土曜の夜、この灯台はともるよ。');
    await say('saginuma', 'テープは、鳴海の車のトランクから出てきた。無傷だ。……あの夜の30分は、ちゃんと残る。', { label: '鷺沼（階段の下から）' });
    await say('saginuma', '汐見ルカ。……三年前の記事の件、あんたの責任じゃない。', { label: '鷺沼（階段の下から）' });
    await say('ruka', 'ありがとうございます。でも、これからは、時刻ひとつ見逃しません。');
    await n('ルカは、千景さんのいつもの場所で、記念灯のスイッチに指をかけた。');
    await n('心の中で、数える。ひとつ、ふたつ、みっつ。');
    await think('（千景さんが何を数えていたのか、今なら、わかる気がします。……帰ってこない人を、待つ時間だったんですね）');
    await think('（千景さん。……今夜も、少しだけ遅れて、ともします）');
    G.setTime('24:32'); G.patchScene({ lit: true }); G.flash(); SND.play('onair');
    await n('24時32分。灯台に、灯がともる。');
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうで、灯台の光が回っている。');
    await G.caption('ミッドナイト・コール　シーズン1　完', 'THE END', 3000);
    await G.result('最後まで遊んでくれて、ありがとうございました。');
  }

  G.registerEpisode({
    id: 'ep5', title: '最終話　夜光虫', sub: '1996年の秋、あの船にいた「もう一人」', startTime: '23:30',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    chapters: [
      { id: 'open', title: '申し出', fn: chOpen },
      { id: 'onair1', title: '特集「夜光虫」', fn: chOnair1 },
      { id: 'found', title: '資料室', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'end', title: 'エピローグ', fn: chEnd }
    ]
  });
})();
