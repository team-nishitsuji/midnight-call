/* Midnight Call — Episode 3 「リクエストは死者から」 */
(function () {
  'use strict';
  var say = G.say, n = G.n;

  var CHARS = {
    ruka: { name: '汐見ルカ', face: 'ruka' }, koga: { name: '古賀鉄郎', face: 'koga' }, haru: { name: '真壁ハル', face: 'haru' },
    manabu: { name: '白石学', face: 'manabu' }, chiyo: { name: '千代さん', face: 'chiyo' }, mamiya: { name: '間宮先生', face: 'mamiya' },
    master: { name: 'まるやのマスター', face: 'master' }, narumi: { name: '鳴海', face: 'narumi' }, saginuma: { name: '鷺沼', face: 'saginuma' }, anon: { name: '？？？', face: null }
  };
  var PEOPLE = {
    ruka: { name: '汐見ルカ（27）', role: 'DJ', face: 'ruka', desc: '『ミッドナイト・コール』のDJ。死んだはずの人から、リクエストが届いた。' },
    manabu: { name: '白石学（35）', role: '源造さんの甥', face: 'manabu', desc: '13日の朝、源造さんを見つけた。店の片づけをしている。' },
    chiyo: { name: '千代さん（74）', role: 'たばこ屋', face: 'chiyo', desc: 'レコード店のとなりのたばこ屋。源造さんとは五十年来のご近所。耳はいい。' },
    mamiya: { name: '間宮先生（68）', role: '元・中学の先生', face: 'mamiya', desc: '潮騒レコードの常連。12日の夜、最後の客だった。' },
    master: { name: 'マスター（50）', role: '居酒屋まるや', face: 'master', desc: '商店街の居酒屋の主人。伝票に時刻を書く几帳面な人。' },
    narumi: { name: '鳴海（41）', role: '鳴海不動産', face: 'narumi', desc: '商店街の土地をまとめて買い取り、駐車場にする計画を進めている。' },
    saginuma: { name: '鷺沼（38）', role: '県警の刑事', face: 'saginuma', desc: '源造さんの死を「脚立から落ちた事故」として片づけた。電話で話すだけ。' },
    haru: { name: '真壁ハル（20）', role: 'アシスタント', face: 'haru', desc: '局に届くハガキの仕分け係。' },
    koga: { name: '古賀鉄郎（63）', role: '技術', face: 'koga', desc: '源造さんとは古い付き合い。局のレコードの多くは潮騒レコードで買った。' }
  };
  var CLUES = {
    e3_card: { name: '源造さんのハガキ', cat: '物', desc: '「1月12日　夜8時。15日の放送で『潮騒のワルツ』を。澪ちゃんの好きだった曲だ。……今夜もまた、店を売れと言いに来るそうだ。店は売らん」', tl: [['20:00', '源造さんがハガキを書く（12日 夜8時）']] },
    e3_postmark: { name: 'ハガキの消印', cat: '物', desc: 'ハガキの消印は「1月13日」。源造さんが見つかった日の朝だ。', tl: false },
    e3_news: { name: '新聞の記事', cat: '記録', desc: '12日の夜10時ごろ、潮騒レコードの店主・白石源造さん（78）が店で脚立から落ち、頭を打って死亡。13日の朝、甥が見つけた。', tl: [['22:00', '新聞：源造さんが脚立から落ちたとされる時刻']] },
    e3_pickup: { name: 'ポストの集荷時刻', cat: '物', desc: '店の前のポスト。集荷は1日3回、最後は19時30分。そのあとに入れた郵便は、次の朝に集められる。', tl: [['19:30', 'ポストの最後の集荷']] },
    e3_sagi: { name: '警察の見立て', cat: '証言', desc: '「シャッターを下ろしたあと、脚立に上がって、落ちた。となりの人がその音を聞いている。事故だ」（電話での鷺沼の話）', tl: false },
    e3_crash: { name: '22時の物音', cat: '証言', desc: '12日の夜、ラジオが10時の時報を打つのと一緒に、レコード店のシャッターが下りる音。その途中で、ガシャーンと大きな音がした（千代さんの話）。', tl: [['22:00', 'シャッターの下りる音。その途中で、ガシャーン（千代さん）']] },
    e3_habit: { name: '源造さんの毎晩', cat: '証言', desc: '源造さんは機械が苦手。毎晩、9時の時報と一緒に、自分の手でシャッターを下ろしていた。この五十年、一日も欠かさず。12日の夜は、9時の時報が鳴ってもシャッターは開いたまま。いつのまにか、灯りだけが消えていた（千代さんの話）。', tl: [['21:00', 'いつも源造さんが、自分でシャッターを下ろす時刻']] },
    e3_post: { name: 'ポストへ行く源造さん', cat: '証言', desc: '12日の夜、間宮先生が帰ったあと、源造さんが店から出てきて、ポストにハガキを入れた。9時の時報よりは前だった（千代さんの話）。', tl: false },
    e3_sparekey: { name: '裏口の合い鍵', cat: '証言', desc: '裏口の南京錠は、帰るときに外からかける。かけるにも開けるにも鍵がいる。鍵は2本。1本は源造さん、もう1本は学が持っている（千代さんの話）。', tl: false },
    e3_mamiya: { name: '間宮先生の証言', cat: '証言', desc: '12日の夜、先生が帰るとき、源造さんはまだ机でハガキを書いていた。元気だった。「9時に客が来る。また店を売れと言うに決まってる」とこぼしていた。誰が来るのかは、聞いていない。帰った時刻は、はっきりしない。', tl: false },
    e3_master: { name: '学の伝票', cat: '物', desc: 'まるやの伝票。12日の夜、学の入店は「21:34」。7時半ではない。', tl: [['21:34', '学がまるやに入る（伝票）']] },
    e3_alibi: { name: '町内会の伝票', cat: '物', desc: 'まるやの伝票。12日の夜、町内会の新年会、七名さま。幹事は鳴海。「19:05」に入って、会計は「22:40」。途中で抜けた人はいない（マスターの話）。', tl: [['19:05', '鳴海たち町内会が、まるやに入る（伝票）'], ['22:40', '町内会の会計（伝票）']] },
    e3_calendar: { name: '店のカレンダー', cat: '物', desc: '奥の部屋のカレンダー。12日の欄に、源造さんの字で「9時　来客」。名前はない。', tl: [['21:00', 'カレンダーの予定「9時　来客」']] },
    e3_timer: { name: 'シャッターのタイマー', cat: '物', desc: '電動シャッターのタイマーは「22:00」。箱は埃だらけなのに、ダイヤルのまわりだけ拭いたようにきれい。', tl: [['22:00', 'シャッターのタイマーの目盛り']] },
    e3_rail: { name: 'レールのこすれ傷', cat: '物', desc: 'シャッターの右のレールと、倒れた脚立のてっぺんに、同じ新しいこすれ傷。脚立はレールに立てかけてあった。', tl: false },
    e3_body: { name: '床の花', cat: '物', desc: '源造さんが倒れていた所に、白い花が一輪。床には、拭いても落ちない染みが残っている。', tl: false },
    e3_backdoor: { name: '裏口の南京錠', cat: '物', desc: '裏口は外側の南京錠で閉める古い造り。中からは鍵をかけられない。13日の朝、閉まっていた南京錠を学が合い鍵であけた。', tl: false },
    e3_pocketkey: { name: '返ってきた持ち物', cat: '物', desc: '警察から返された紙袋。めがね、財布、南京錠の鍵が1本。預かり書に「鍵　ズボンの右ポケット」とある。源造さんの鍵は、源造さんが持ったままだった。', tl: false },
    e3_contract: { name: '仮契約書', cat: '物', desc: '鳴海不動産と潮騒レコードの土地の仮契約書。1月11日付。「代理人　白石学」の署名と、手付金300万円の受け取り。', tl: false },
    e3_narumi: { name: '鳴海の証言', cat: '証言', desc: '鳴海は、去年の11月から源造さん本人には会っていない。話は、ずっと「代理人」を通していた。', tl: false },
    e3_waltz: { name: '『潮騒のワルツ』', cat: '物', desc: '奥の机に出してあったレコード。メモに「15日、ラジオで聴く」。', tl: false }
  };

  function onair(text, opt) { opt = opt || {}; opt.label = '汐見ルカ（ON AIR）'; return say('ruka', text, opt); }
  function think(text) { return say('ruka', text, { label: '汐見ルカ（心の声）' }); }
  function card(text) { return n('{g|' + G.T(text) + '}'); }


  // =================================================================== 1. THE POSTCARD
  async function chOpen() {
    G.setTime('16:00'); G.setOnAir(false);
    G.setScene('booth', { onAir: false, time: '16:00', lampLit: false });
    await G.caption('2000年1月15日（土）　16:00', 'A REQUEST', 2400);
    await n('年が明けて二週間。千景さんは、まだ目を覚まさない。ハルちゃんは毎週日曜に、届いたハガキを持って病院へ通っている。');
    G.person('ruka'); G.person('haru'); G.person('koga');
    await say('haru', 'ルカさん、今夜のぶんのハガキです。……あの、一枚だけ、ちょっと変なのがあって。');
    G.setScene('cu_card', {});
    await n('白いハガキ。ふるえる、でも几帳面な字。');
    await card('「1月12日　夜8時。\n15日の放送で『潮騒のワルツ』を。澪ちゃんの好きだった曲だ」');
    await card('「……今夜もまた、店を売れと言いに来るそうだ。店は売らん」');
    await n('差出人は──白石源造。');
    G.clue('e3_card');
    G.setScene('booth', { onAir: false, time: '16:05', lampLit: false });
    await say('koga', '……源さんか。潮騒レコードの。');
    await say('koga', 'ルカ、新聞を見てないのか。源さんは死んだよ。12日の夜、店で脚立から落ちてな。13日の朝、甥っ子が見つけた。……警察は、事故だと言ってる。');
    G.clue('e3_news');
    await say('haru', 'えっ……じゃあこれ、死んだ人からのリクエスト……？');
    G.setScene('cu_card', { postmark: true });
    await n('消印は「1月13日」。源造さんが見つかった、その朝の日付だ。');
    G.clue('e3_postmark');
    await say('haru', '亡くなった次の日に出されてるんですよ！ ゆ、幽霊……？');
    G.setScene('booth', { onAir: false, time: '16:10', lampLit: false });
    await think('（幽霊はハガキを出さない。……出したのは、誰？）');
    await say('koga', '源さんのレコードは、この局の棚の半分だ。……『潮騒のワルツ』も、あの人が仕入れてくれた。');
    await say('ruka', '放送まで8時間。お店に行ってきます。お線香をあげて……リクエストのこと、聞いてきます。');
    await say('koga', 'いってこい。12時には、マイクの前にいろよ。');
    await n('古賀さんは棚から古いレコードを一枚抜いて、袖口で、ゆっくりほこりを拭いた。『潮騒のワルツ』だった。');
  }

  // =================================================================== 2. THE SHOPPING STREET (walk)
  async function chWalk() {
    G.setTime('17:30'); G.setOnAir(false);
    await G.caption('17:30　潮騒商店街', 'SHIOSAI STREET', 1800);
    await n('港へつづく、屋根つきの古い商店街。シャッターを閉めたままの店が、ずいぶん増えた。');
    G.person('chiyo');
    var talked = {};
    await G.walk({
      scene: 'shotengai', worldW: 520, start: 36,
      state: { npcs: [{ x: 228, look: 'chiyo' }] },
      prompt: '商店街を歩こう（タップ、またはキーボードの ←→ と Enter）。\n潮騒レコードは、たばこ屋のとなり。',
      spots: [
        { id: 'records', x: 176, face: 1, r: [184, 50, 12, 50], mark: [189, 46], exit: true, run: async function () {
          if (!talked.chiyo) {
            await say('chiyo', 'お姉さん、ラジオの人でしょう。……ちょっと、こっちへいらっしゃいな。', { label: '千代さん（となりの店先から）' });
            await chiyoTells(talked); return 'stay';
          }
          SND.play('door');
          await n('店の横の通用口が、少し開いていた。声をかけて、中に入れてもらった。');
        } },
        { id: 'chiyo', x: 216, face: 1, r: [222, 78, 12, 26], mark: [228, 76], run: async function () {
          if (!talked.chiyo) await chiyoTells(talked);
          else await say('chiyo', '源さんの店は、あたしが嫁に来たときから、ずっとここにあったのよ。');
        } },
        { id: 'post', x: 248, face: 1, r: [250, 64, 12, 36], mark: [256, 62], run: async function () {
          await n('店の前の、古い丸いポスト。口のところだけ、手ずれで光っている。');
          await lookPost();
        } },
        { id: 'maruya', x: 300, face: 1, r: [282, 50, 52, 50], mark: [308, 46], run: async function () {
          await n('居酒屋「まるや」。仕込みの湯気と、出汁のにおい。……あとで寄ってみよう。');
        } },
        { id: 'narumi', x: 440, face: 1, r: [414, 40, 34, 40], mark: [431, 38], run: async function () {
          await n('鳴海不動産。ガラス窓に「潮騒商店街　再開発計画」のチラシが貼ってある。');
        } },
        { id: 'back', x: 30, face: -1, r: [8, 32, 40, 68], run: async function () {
          await say('ruka', '（局に戻るのは、お店に寄ってから）', { label: '汐見ルカ（心の声）' });
          return 'stay';
        } }
      ]
    });
  }
  async function chiyoTells(talked) {
    await say('chiyo', '源さんにお線香？ ……ありがとうね。');
    SND.play('shutter'); setTimeout(function () { SND.play('crash'); }, 520);
    await say('chiyo', 'あの晩ね、ラジオが10時を打ったのと一緒に、ガラガラってシャッターの下りる音がしたの。その途中で、ガシャーン！　って大きな音。');
    await say('chiyo', 'まさか源さんが倒れてたなんて……。あたし、耳だけはいいのに。');
    G.clue('e3_crash');
    talked.chiyo = true;
  }
  // the plate on the post box: the player reads it, here or when the postmark has to be explained
  async function lookPost() {
    await G.look({ scene: 'cu_post', lead: '〔ポストの札〕\n気になる所をタップして読もう。', spots: [
      { id: 'times', r: [44, 44, 74, 44], run: async function () {
        await n('集荷時刻の札。「1便　9:30　／　2便　14:00　／　3便　19:30」。');
        await say('ruka', '（一日に三回。最後は、夜の7時半）', { label: '汐見ルカ（心の声）' });
        G.clue('e3_pickup');
      } },
      { id: 'mouth', extra: true, r: [40, 8, 80, 22], run: async function () {
        await n('差し出し口。中は暗くて、何も見えない。');
      } }
    ] });
  }
  // =================================================================== 3. THE SHOP
  async function chFound() {
    G.setTime('17:45');
    G.setScene('recshop', { manabu: true });
    G.person('manabu');
    await n('シャッターを下ろしたままの店内。レコードの棚の前で、男がひとり、段ボール箱に荷物を詰めていた。');
    await say('manabu', '……ラジオの人？ 甥の白石学です。叔父が、いつもお世話に。');
    await say('manabu', '13日の朝、ぼくが裏口から入って、叔父を見つけたんです。そこに倒れてて……。');
    await n('床に、白い花が一輪。そのまわりに、拭いても落ちない染みが残っている。ルカは手を合わせた。');
    G.clue('e3_body');
    await say('manabu', '叔父の店、できれば残したかったんですけどね。……ぼくひとりじゃ、とても。');
    await say('ruka', '学さん。今日、局にこんなハガキが届きました。');
    G.setScene('cu_card', { postmark: true });
    await n('学は、ハガキを何度も読み返した。');
    G.setScene('recshop', { manabu: true });
    await say('manabu', '「店を売れ」って……ああ、鳴海さんだ。不動産屋の。しつこくて、叔父も参ってました。');
    await say('manabu', 'でも、変だな。消印は13日でしょう。叔父が死んだあとに、出されてる。……誰かが、叔父の字をまねて書いたのかな。');
    await say('ruka', '（……本当に、そうだろうか）', { label: '汐見ルカ（心の声）' });
  }

  // =================================================================== 4. FIRST DEDUCTION
  async function chFirst() {
    G.setTime('18:00');
    G.setScene('recshop', { manabu: true });
    if (!G.hasClue('e3_pickup')) {
      await say('ruka', '（消印は、郵便が集められたときに押される。……そういえば、店のすぐ前に、ポストがあった）', { label: '汐見ルカ（心の声）' });
      await n('ルカは通用口から外に出て、ポストの前に立った。');
      while (!G.hasClue('e3_pickup')) await lookPost();
      G.setScene('recshop', { manabu: true });
    }
    await G.caption('推理', 'DEDUCTION', 1500);
    await n('【推理パート】\n間違えると【電波】が1本減る。');
    G.hintFn = function () { return { from: '郵便屋の娘', text: 'ポストの最後の集荷に間に合わなかった郵便って、いつの消印になるんでしたっけ？' }; };
    await G.phase(async function () {
      await G.askChoice('このハガキを書いたのは、誰だと思う？', ['源造さん本人', '源造さんの死を知っている誰か'], 0, '……『潮騒のワルツ』も、「澪ちゃん」も、源造さんでなければ書けない。日付と消印を、よく見よう。');
      await G.presentAsk('消印は13日。それでも、源造さんが12日に自分で出せたと言える手がかりは？', ['e3_pickup'], 'それでは、13日の消印の説明にならない。……ポストの札に、何が書いてあった？');
      await G.askChoice('では、ハガキがポストに入れられたのは、いつ？', ['12日の夕方、最後の集荷より前', '12日の夜、最後の集荷のあと', '13日の朝'], 1, '……ハガキには「夜8時」とある。最後の集荷の時刻と、消印の日付を合わせて考えて。');
      await say('ruka', '最後の集荷は19時30分。それより後にポストに入れた郵便は、次の朝の集荷で集められる。だから消印が13日になった。', { ref: ['e3_pickup'] });
      await say('ruka', '源造さんは12日の夜8時にこのハガキを書いて、自分でポストに入れたんです。', { ref: ['e3_card'] });
      await say('ruka', '幽霊でも、いたずらでもない。源造さんは、15日のこの放送を楽しみにしていたんです。', { flash: true });
    });
    await say('manabu', '……そうか。叔父さん、らしいや。');
    await say('ruka', '（でも、気になる。ハガキの最後の一行。「今夜もまた、店を売れと言いに来るそうだ」）', { label: '汐見ルカ（心の声）', ref: ['e3_card'] });
    await say('ruka', '（あの夜、誰かが店に来ることになっていた。……その人は、本当に来た？）', { label: '汐見ルカ（心の声）' });
    await n('店の黒電話を借りて、県警にかけた。長いこと待たされて、聞きおぼえのある声が出た。');
    G.person('saginuma');
    await say('saginuma', '潮騒レコードの件？ 事故だ。シャッターを下ろしたあと、脚立に上がって、落ちた。となりの婆さんが、その音を聞いてる。', { via: '電話' });
    await say('ruka', 'あの夜、誰かが店に来る約束だったんです。');
    await say('saginuma', '誰が。何時に。それを見た奴は。……ないんだろう。いいか、検視も済んで、書類も閉じた。あんたは、歌でも流してろ。', { via: '電話' });
    await n('電話は、切れた。');
    G.clue('e3_sagi');
    await say('manabu', '12日ですか？ ぼくも夕方に顔を出しましたよ。でも7時半には帰って、そのあとは、ずっと「まるや」で飲んでました。');
    await say('manabu', '……ぼくがもう少しいれば、って、今でも思います。');
    await G.hunch('いま、いちばん気になるのは？（まちがいはありません）', [
      ['鳴海さん', ['think', '（この商店街を、まるごと欲しがっている人。千景さんのいる灯台も。……「店を売れ」と言うなら、この人だ）']],
      ['学さん', ['think', '（店を残したかった、と言う。……その手は、ずっと荷物を箱に詰めている）']],
      ['本当に、事故だったのかも', ['think', '（そうなら、それでいい。……でも、「それでいい」と言うのは、確かめてからだ）']],
      ['まだ、わからない', ['think', '（あの夜、この店に来た人。……まず、それを知らなくちゃ）']]
    ]);
    await say('ruka', '学さん。放送まで、この商店街を歩いてもいいですか。源造さんの曲をかける前に、源造さんのことを、もう少し知りたいんです。');
    await say('manabu', '……ええ、どうぞ。店の中も、好きに見てください。');
  }
  // =================================================================== 5. INVESTIGATION
  var KEYS = ['e3_habit', 'e3_post', 'e3_mamiya', 'e3_calendar', 'e3_master', 'e3_alibi', 'e3_contract', 'e3_timer', 'e3_rail', 'e3_backdoor', 'e3_sparekey', 'e3_pocketkey'];
  var ASK = {
    e3_habit: '源造さんは、いつも何時にシャッターを下ろしていた？', e3_post: 'ハガキを出す源造さんを、誰か見ていない？', e3_mamiya: 'あの夜、最後の客は誰？ 何か聞いていない？', e3_calendar: '源造さんは、客が来る時刻をどこかに書いていない？',
    e3_master: '学さんは、本当に7時半からまるやにいた？', e3_alibi: '鳴海さんは、あの夜どこにいた？', e3_contract: '「店を売れ」と言っていたのは、誰？', e3_timer: 'シャッターは、誰が下ろした？ 箱に、何か残っていない？',
    e3_rail: '脚立は、なぜ倒れた？ 傷は残っていない？', e3_backdoor: '裏口の鍵は、どんな造り？', e3_sparekey: '裏口の鍵は、何本ある？', e3_pocketkey: '源造さんの鍵は、どこへ行った？'
  };
  var HINTS = {
    e3_habit: { from: '商店街の常連', text: '源造さんのお店、毎晩きっちり同じ時間に閉まってた気がします。となりの人なら知ってるかも。' },
    e3_post: { from: '郵便屋の娘', text: 'ハガキをポストに入れるところ、誰かに見られてないでしょうか。ポストのすぐそばの人とか。' },
    e3_sparekey: { from: '鍵屋', text: '裏口の鍵、何本あるんでしょう。ご近所さんは、そういうの知ってますよね。' },
    e3_mamiya: { from: '元・生徒', text: '最後のお客さんの話も、聞いてみたらどうですか？' },
    e3_master: { from: '酒屋の配達', text: 'まるやのマスター、伝票に時間まで書くんですよ。' },
    e3_alibi: { from: '酒屋の配達', text: '12日の晩、まるやは新年会でにぎやかでしたよ。伝票、ぜんぶ見せてもらいました？' },
    e3_calendar: { from: 'レコード好き', text: 'お店の奥の部屋、源造さんの予定がどこかに書いてないですか？' },
    e3_timer: { from: '電気屋', text: '電動シャッターって、タイマーがついてるのが多いですよ。' },
    e3_rail: { from: '大工', text: '倒れた脚立、どこに立てかけてあったんでしょうね。傷を見ればわかりますよ。' },
    e3_backdoor: { from: '鍵屋', text: '裏口の鍵の造り、よく見てみてください。中からかけられるタイプかな？' },
    e3_pocketkey: { from: '交番の近く', text: '亡くなった人の持ち物って、警察から家族に返されますよね。お店の奥に、紙袋が置いてありませんでした？' },
    e3_contract: { from: '商店街の常連', text: '不動産屋さんに、源造さんのハガキを見せてみたら？ 何か言うかもしれません。' }
  };
  function missing() { return KEYS.filter(function (k) { return !G.hasClue(k); }); }

  function chiyoTopics() {
    return [
      { t: '22時の音', run: async function () {
        await say('chiyo', 'ラジオの時報が鳴ったから、10時なのはまちがいないわ。ガラガラって下りてきて、まだ下りきらないうちに、ガシャーン。');
        await say('chiyo', 'でもね……おかしいのよ。源さんがシャッターを下ろすのは、いつも9時なの。あの晩は、9時の時報が鳴っても開いたまま。あら、と思って見たら、いつのまにか灯りだけ消えてて。');
        G.clue('e3_crash'); G.clue('e3_habit');
      } },
      { t: '源造さんの毎晩', run: async function () {
        await say('chiyo', '源さんは機械がからきしでね。レジも使わないで、ずっとそろばん。');
        await say('chiyo', '毎晩、9時の時報と一緒に、自分でボタンを押して下ろすの。この五十年、一日も欠かさず。うちの時計より正確だったわ。');
        G.clue('e3_habit');
        if (G.hasClue('e3_crash')) await think('（なのに12日の夜は、灯りだけが消えて、シャッターが下りたのは10時）');
      } },
      { t: '12日の夜に見たこと', run: async function () {
        await say('chiyo', '間宮先生が帰っていくのが見えてね。……何時ごろって言われると、困っちゃうわねえ。お風呂の火を見にいって、戻ってきて……。');
        await say('chiyo', 'そうそう、そのあとよ。源さんが出てきて、そこのポストにハガキを入れてた。「ラジオに出すんだ」って、うれしそうに。9時の時報は、まだ鳴ってなかったわ。');
        await say('chiyo', 'それが……あたしが見た、最後の源さん。');
        G.clue('e3_post');
      } },
      { t: '裏口の鍵', run: async function () {
        await say('chiyo', '裏口は古い南京錠でね。店を開けてるあいだは外してあって、帰るときに外からかけるの。鍵は2本。源さんと、学ちゃんが1本ずつ。');
        await say('chiyo', '古い型だから、かけるときにも鍵がいるのよ。めんどうだって、源さんよくこぼしてた。');
        G.clue('e3_sparekey');
      } }
    ];
  }
  var chiyoShow = {
    dflt: ['あらまあ。……何かしらねえ、これ。', 'ごめんなさいね、あたしじゃ、わからないわ。'],
    show: {
      e3_timer: async function () {
        await say('chiyo', '源さんが、タイマー？ ……あはは。ビデオの予約もできない人よ。「機械に起こされるくらいなら、死んだほうがましだ」って。');
        await say('chiyo', '……やだ、あたしったら。');
        G.clue('e3_habit');
      },
      e3_card: async function () {
        await say('chiyo', '「また、店を売れと」……。そうなの。月に一度は、夜に男の人が来てね。壁ごしに、大きな声が聞こえるの。誰だかまでは、わからないけど。');
        await say('chiyo', 'そのあと決まって、源さん、ワルツをかけるのよ。気持ちを落ちつけるみたいに。');
      },
      e3_calendar: async function () {
        await say('chiyo', '9時にお客さん？ ……ああ、だから。シャッターを下ろさないで、待ってたのかしらね。');
      }
    }
  };
  function mamiyaTopics() {
    return [
      { t: '12日の夜のこと', run: async function () {
        await say('mamiya', '新しく入ったレコードを聴かせてもらっていてね。帰ったのは……八時を、だいぶ過ぎていたかな。年を取ると、そのへんがあやふやでいけない。');
        await say('mamiya', '覚えているのは、源さんの背中だよ。机に向かって、ハガキを書いていた。「手が離せないから、見送らんぞ」と言ってね。');
        await say('mamiya', '元気だった。……ただ、「9時に客が来る。また店を売れと言うに決まってる」とこぼしていたな。');
        await say('ruka', '誰が来るのか、言っていましたか？');
        await say('mamiya', 'いや。聞いたんだが、苦い顔をして「身内の恥だ」とだけ。……立ち入ったことを聞いてしまった。');
        G.clue('e3_mamiya');
      } },
      { t: '「澪ちゃん」とは', run: async function () {
        await say('mamiya', '……ハガキに、その名前が？');
        await say('mamiya', '浜野澪。私の教え子だ。あの子はよく、潮騒レコードで『潮騒のワルツ』を聴いていた。');
        await say('mamiya', 'ラジオにハガキを出すのが好きでね。……ペンネームは、たしか「夜光虫」だった。');
        await say('ruka', '（夜光虫。……千景さんの封筒の、「夜光虫の死は、事故ではない」）', { label: '汐見ルカ（心の声）' });
        G.flag('mio', true);
      } },
      { t: '学さんのこと', run: async function () {
        await say('mamiya', 'あの子も昔は、この店に入りびたっていたんだがね。……大人になると、足が遠のくものだ。');
      } }
    ];
  }
  var mamiyaShow = {
    dflt: ['ふむ……。すまない、心当たりがないな。', '眼鏡を忘れてきてしまってね。……いや、見えても、わからんかな。'],
    show: {
      e3_waltz: async function () {
        await say('mamiya', '『潮騒のワルツ』だ。……源さんはね、澪が来ると、黙ってこれをかけてやっていた。代金をとったことは、一度もなかったよ。');
      },
      e3_card: async function () {
        await say('mamiya', 'ああ、このハガキだ。私が帰るとき、ちょうどこれを書いていた。……最後の一行だけ、字が乱れているね。');
      }
    }
  };
  function masterTopics() {
    return [
      { t: '12日の夜の伝票', run: async function () {
        await say('master', '12日？ 待ってな。うちは伝票に、入った時刻と出た時刻を書くんだ。几帳面なのだけが、取り柄でね。');
        await lookSlips();
      } },
      { t: 'その夜の学さん', hidden: function () { return !G.hasClue('e3_master'); }, run: async function () {
        await say('master', '最初の一杯を、ひと息で飲んじまってさ。やけに時計ばかり見てたな。');
        await say('master', '10時になったら「おれ、ずっとここにいたよな？」なんて、妙なことを聞いてきた。');
      } },
      { t: '源造さんのこと', run: async function () {
        await say('master', '源さんには、店を開くとき世話になってね。……あの人が脚立から落ちるなんて、まだ信じられないよ。');
      } }
    ];
  }
  async function lookSlips() {
    await G.look({ scene: 'cu_slips', lead: '〔12日の伝票〕\n壁に留めた三枚。気になるものをタップして読もう。', spots: [
      { id: 'town', r: [14, 22, 40, 76], run: async function () {
        await n('「町内会　新年会　七名さま　幹事・鳴海さん」。入り「19:05」、会計「22:40」。');
        await say('master', '鳴海さん？ ああ、ずっと仕切ってたよ。乾杯から三本締めまで。途中で抜けたやつは、いないね。');
        G.clue('e3_alibi');
      } },
      { id: 'manabu', r: [62, 22, 40, 76], run: async function () {
        await n('「学さん　生中」。入り「21:34」。');
        await say('ruka', '（7時半から、ずっとここにいた。……学さんは、そう言っていた）', { label: '汐見ルカ（心の声）' });
        await say('master', '7時半？ いやいや、9時半すぎだよ。新年会のいちばん騒がしいころだったからね。');
        G.clue('e3_master');
      } },
      { id: 'other', extra: true, r: [110, 22, 38, 76], run: async function () {
        await n('「郵便局のみなさん　熱燗」。日付が、11日だった。');
      } }
    ] });
    G.setScene('maruya', { slip: true });
  }
  var masterShow = {
    dflt: ['うーん、うちは酒と魚のことしかわからないねえ。', 'さあ……。見たことないな。'],
    show: {
      e3_card: async function () {
        await say('master', '源さんの字だ。……「店は売らん」か。言いそうだなあ。');
      }
    }
  };
  function narumiTopics() {
    return [
      { t: '潮騒レコードの土地', run: async function () {
        await say('narumi', '再開発の計画で、駐車場にする予定でして。……ご本人は、ずっと反対でしたがね。無理強いはしていませんよ。');
      } },
      { t: '12日の夜は？', run: async function () {
        await say('narumi', 'まるやさんで、町内会の新年会です。幹事でしてね、最初から最後まで。……お疑いですか？ どうぞ、お店で確かめてください。');
      } }
    ];
  }
  var narumiShow = {
    dflt: ['申し訳ありませんが、存じませんね。', '……で、それは不動産のお話ですか？'],
    show: {
      e3_card: async function () {
        await n('鳴海はハガキを読んで、眉を上げた。');
        await say('narumi', '「今夜もまた、店を売れと言いに来る」……。妙ですね。私は源造さんご本人には、去年の11月から一度もお会いしていないんです。');
        await say('narumi', 'お話は、ずっと「代理人」の方を通していましたから。……ええ、契約書もありますよ。');
        G.clue('e3_narumi');
        await lookContract();
      },
      e3_calendar: async function () {
        await say('narumi', '9時に来客？ 私なら、そのころは一本締めの練習をしていましたよ。');
      }
    }
  };
  async function lookContract() {
    var ok = await G.look({ scene: 'cu_contract', lead: '〔仮契約書〕\n気になる所をタップして読もう。', spots: [
      { id: 'sign', r: [66, 84, 62, 22], run: async function () {
        await n('売主の欄。「白石源造」の横に、「代理人」の署名と印。');
        await n('……「代理人　白石学」。');
      } },
      { id: 'date', r: [36, 76, 28, 14], run: async function () {
        await n('日付は1月11日。源造さんが亡くなる、前の日。');
        await n('その下に「手付金　300万円　受領」。受け取りの印も、学のものだ。');
      } }
    ] });
    G.setScene('narumi', {});
    if (ok) { G.clue('e3_contract'); await say('narumi', '「月末までに叔父を説得する。必ずだ」とおっしゃいましてね。……こうなってしまって、残念です。'); }
    else await say('narumi', '……よろしいんですか？ ご覧になりたければ、また、いつでも。');
  }
  function manabuTopics() {
    return [
      { t: '12日の夜のこと', run: async function () {
        await say('manabu', '夕方に寄って、ちょっと話して、7時半に帰りました。そのあとは、ずっとまるやです。');
      } },
      { t: 'この店のこと', run: async function () {
        await say('manabu', '子どものころは、毎日ここにいたんです。叔父が、売れ残りのレコードをくれてね。……今はもう、どこにいったか。');
      } },
      { t: '鳴海さんのこと', run: async function () {
        await say('manabu', '感じのいい人ですけどね。あの晩だって、叔父のところへ来たのは、あの人じゃないかな。');
      } }
    ];
  }
  var manabuShow = {
    dflt: ['……さあ。ぼくには、わかりません。', 'それが、何か？'],
    show: {
      e3_contract: async function () {
        await n('学は、契約書の写しから目をそらした。');
        await say('manabu', '……叔父に、頼まれたんですよ。代わりに話を聞いてきてくれって。それだけです。');
      },
      e3_calendar: async function () {
        await say('manabu', '9時に……来客？ 知らないな。ぼくは、もういませんでしたから。');
      },
      e3_timer: async function () {
        await say('manabu', 'ああ、それ。叔父が使ってたんじゃないですか。年だし、いちいち下ろすのも面倒でしょう。');
      }
    }
  };
  var shop = {
    floor: { name: '潮騒レコード（売り場）', scene: 'recshop', state: function () { return { manabu: true, scrape: G.hasClue('e3_rail'), ladderMark: G.hasClue('e3_rail'), timerClean: G.hasClue('e3_timer') }; }, spots: function () {
      return [
        { id: 'manabu', r: [2, 40, 32, 28], mark: [18, 42], run: async function () { await G.talkMenu('manabu', manabuTopics, manabuShow); } },
        { id: 'timer', r: [118, 50, 18, 18], mark: [127, 50], run: async function () {
          await n('電動シャッターの箱。タイマーのダイヤルがついている。');
          var ok = await G.look({ scene: 'cu_shuttertimer', lead: '〔シャッターのタイマー〕\n気になる所をタップして、近くで見よう。', spots: [
            { id: 'dial', r: [62, 38, 36, 36], run: async function () {
              await n('目盛りは「22:00」に合わせてある。');
            } },
            { id: 'dust', r: [34, 18, 24, 84], run: async function () {
              await n('箱は埃だらけだ。なのに、ダイヤルのまわりだけ、指でふいたようにきれいになっている。');
              await say('ruka', '（誰かが最近これを回した。……そして、跡を拭いた）', { label: '汐見ルカ（心の声）' });
            } }
          ] });
          G.setScene('recshop', shop.floor.state());
          if (!ok) return 'again';
          G.clue('e3_timer');
        } },
        { id: 'rail', r: [108, 18, 14, 26], mark: [115, 22], run: async function () {
          G.patchScene({ scrape: true });
          await n('シャッターの右のレール。床から1メートル半ほどの高さに、新しい金属のこすれ傷。');
          if (G.isSeen('recshop', 'ladder') || G.hasClue('e3_rail')) {
            await n('脚立のてっぺんの傷と、高さがぴったり合う。');
            G.clue('e3_rail');
          } else { await think('（何かが、ここに当たっていた？）'); }
        } },
        { id: 'ladder', r: [68, 72, 50, 14], mark: [92, 74], run: async function () {
          G.patchScene({ ladderMark: true });
          await n('倒れた脚立。てっぺんの金具に、新しいこすれ傷がある。');
          if (G.isSeen('recshop', 'rail')) {
            await n('シャッターのレールの傷と、高さがぴったり合う。');
            await think('（脚立は、レールに立てかけてあった。……下りてきたシャッターが、それをひっかけて倒した？）');
            G.clue('e3_rail');
          } else await think('（何かとこすれた跡。どこに立てかけてあったんだろう）');
        } },
        { id: 'body', r: [60, 86, 46, 22], run: async function () {
          await n('白い花。水が替えたばかりだ。……千代さんだろう。');
          await say('ruka', '（源造さんは、ここで頭を打った。……脚立から落ちて？）', { label: '汐見ルカ（心の声）' });
          G.clue('e3_body');
        } },
        { id: 'bins', r: [4, 70, 36, 28], run: async function () {
          await n('レコードの箱。手書きの見出しが、一枚ずつていねいについている。「港の歌」「ワルツ」「夜の歌」……。');
        } }
      ];
    } },
    back: { name: '潮騒レコード（奥の部屋）', scene: 'backroom', state: function () { return { playing: false, bag: true }; }, spots: function () {
      return [
        { id: 'door', r: [114, 10, 34, 64], mark: [131, 30], run: async function () {
          await n('裏口。内側には取っ手と、南京錠をかける金具だけ。鍵は、外側からしかかけられない造りだ。');
          await say('manabu', '13日の朝、ぼくがここの南京錠を、合い鍵であけたんです。ちゃんと閉まってましたよ。', { label: '白石学（売り場から）' });
          G.clue('e3_backdoor');
          await think('（中にいる人には、この南京錠はかけられない）');
        } },
        { id: 'calendar', r: [8, 6, 26, 30], mark: [21, 10], run: async function () {
          await n('1月のカレンダー。12日の欄に、源造さんの几帳面な字。');
          await n('「9時　来客」');
          G.clue('e3_calendar');
          await think('（名前は、書いていない。……書きたくなかった？）');
        } },
        { id: 'waltz', r: [50, 48, 32, 14], mark: [62, 50], run: async function () {
          await n('机の上に、レコードが一枚出してある。『潮騒のワルツ』。');
          await n('そばのメモ。「15日、ラジオで聴く」。');
          G.clue('e3_waltz');
        } },
        { id: 'bag', r: [100, 76, 26, 24], mark: [112, 78], run: async function () {
          await n('机のわきに、県警の名前が入った紙袋。「所持品　返却」とある。');
          var ok = await G.look({ scene: 'cu_bag', lead: '〔返ってきた持ち物〕\n気になる物をタップして、近くで見よう。', spots: [
            { id: 'key', r: [92, 62, 40, 26], run: async function () {
              await n('古い鍵が1本。小さな札に、源造さんの字で「裏口」。');
            } },
            { id: 'paper', r: [90, 14, 46, 40], run: async function () {
              await n('預かり書。「めがね　床／財布　上着／鍵　ズボンの右ポケット」。');
            } },
            { id: 'glasses', extra: true, r: [22, 22, 48, 24], run: async function () {
              await n('めがね。片方のレンズに、ひびが入っている。');
            } }
          ] });
          G.setScene('backroom', shop.back.state());
          if (!ok) return 'again';
          await say('ruka', '（裏口の鍵は、源造さんのポケットの中。……つまり、源造さんはこの鍵を、誰にも渡していない）', { label: '汐見ルカ（心の声）' });
          G.clue('e3_pocketkey');
        } },
        { id: 'turntable', r: [12, 48, 32, 14], mark: [26, 50], run: async function () {
          await n('古いプレーヤー。針は、レコードの最後の溝の上で止まっていた。');
        } }
      ];
    } }
  };

  async function chSearch() {
    G.setTime('18:30'); G.setOnAir(false);
    await G.caption('調査', 'INVESTIGATION', 1400);
    if (!G.resumed()) await n('【調査】\n商店街を歩いて、店や人をタップしよう。光っていない所にも、何かあるかもしれない。\n人には、手帳の【手がかりを見せる】こともできる。考えがまとまったら「推理する」。');
    G.person('mamiya'); G.person('master'); G.person('narumi');
    G.hintFn = function () { var m = missing(); return m.length ? HINTS[m[0]] : { from: 'レコード好き', text: '材料は揃ったみたいですね。ルカさん、推理を始めましょう！' }; };
    await G.walk({
      scene: 'shotengai', worldW: 520, start: 200, nav: true,
      state: { npcs: [{ x: 228, look: 'chiyo' }, { x: 378, look: 'mamiya' }] },
      prompt: '〔潮騒商店街〕\n行きたい所をタップしよう。店の扉や人を調べられる。',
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
      beat: G.once('beat3', function () { return KEYS.length - missing().length >= 6; }, async function () {
        G.setScene('shotengai', { camX: 150, rx: 214, npcs: [{ x: 228, look: 'chiyo' }] });
        await say('chiyo', 'お姉さん、ちょっと。……歩きっぱなしでしょう。座っていきなさい。');
        await n('たばこ屋の店先の、小さな丸椅子。湯のみから、ほうじ茶の湯気が上がっている。');
        await say('chiyo', 'あたしね、あの晩から眠れないのよ。');
        await say('chiyo', '五十年、源さんのシャッターの音で寝てたの。ガラガラッて鳴ったら、ああ、今日もおしまい、って。……鳴らないと、いつ寝たらいいのか、わからないの。');
        await G.mood('となりの店のシャッターは、下りたままだ。', [
          ['「今夜、ラジオをつけていてください」', ['chiyo', 'ラジオ？ ……そうね。何か鳴ってれば、少しはちがうかしらね。'], ['ruka', '源造さんのリクエストを、かけます。'], ['chiyo', '……まあ。じゃあ、起きてなくちゃ。']],
          ['「源造さんって、どんな人でした？」', ['chiyo', 'けちで、頑固で、音痴。レコード屋なのに、歌はひどいもんだったわ。'], ['chiyo', '……でもね、売れない曲ほど、大事にふいてた。誰かが探しに来るかもしれないから、って。']],
          ['黙って、お茶を飲む', [null, 'ほうじ茶は、少し濃かった。二人とも、しばらく何も言わなかった。'], ['chiyo', '……ありがとうね。だまっててくれる人って、あんがい、いないのよ。']]
        ]);
        await n('商店街の街灯が、ひとつ、またたいた。');
      }),
      spots: [
        { id: 'records', x: 176, face: 1, r: [184, 50, 12, 50], mark: [189, 46], run: async function () {
          SND.play('door');
          await G.explore({ locs: shop, start: 'floor', leave: true });
        } },

        { id: 'chiyo', x: 216, face: 1, r: [222, 78, 12, 26], mark: [228, 76], run: async function () { await G.talkMenu('chiyo', chiyoTopics, chiyoShow); } },
        { id: 'post', x: 248, face: 1, r: [250, 64, 12, 36], mark: [256, 62], run: async function () {
          await n('「集荷　9:30　14:00　19:30」。……源造さんのハガキは、この中で一晩を過ごした。');
          G.clue('e3_pickup');
        } },
        { id: 'maruya', x: 300, face: 1, r: [282, 50, 52, 50], mark: [308, 46], run: async function () {
          SND.play('door');
          G.setScene('maruya', {});
          await G.talkMenu('master', masterTopics, masterShow);
        } },
        { id: 'mamiya', x: 366, face: 1, r: [372, 78, 12, 26], mark: [378, 76], run: async function () { await G.talkMenu('mamiya', mamiyaTopics, mamiyaShow); } },
        { id: 'narumi', x: 440, face: 1, r: [414, 40, 34, 40], mark: [431, 38], run: async function () {
          SND.play('door');
          G.setScene('narumi', {});
          await G.talkMenu('narumi', narumiTopics, narumiShow);
        } }
      ]
    });
  }

  // =================================================================== 6. NOISE
  async function chNoise() {
    G.setTime('21:00'); G.setOnAir(false);
    G.setScene('recshop', { manabu: true, scrape: true, ladderMark: true });
    await G.caption('21:00', 'THE RECORD SHOP', 1300);
    await say('manabu', 'まだいたんですか。もう店を閉めたいんですけどね。');
    await say('ruka', '学さん。12日の夜のことを、もう一度聞かせてください。');
    await say('manabu', '……警察でもないのに？');
    await say('ruka', '今夜、源造さんのハガキを読みます。わからないままで、読みたくないんです。');
    await G.caption('ノイズを拾え', 'FIND THE NOISE', 1500);
    G.hintFn = function () { return { from: '商店街の常連', text: 'まるやの伝票には、時刻が書いてありますよね。それと、ポストのそばで源造さんを見た人がいるはず。' }; };
    await G.phase(async function () {
      G.setScene('recshop', { manabu: true, scrape: true, ladderMark: true });
      await G.testimony({
        who: 'manabu', title: '学の証言',
        lines: [
          { key: 'a', text: 'あの夜は7時半に店を出た。そのあとは、ずっとまるやで飲んでいた。' },
          { key: 'c', text: '最後に叔父と会ったのは間宮先生でしょう。ぼくじゃない。' },
          { key: 'f', text: '店を売れと言っていたのは鳴海さんだ。ぼくは、残したかった。' },
          { key: 'd', text: '叔父を見つけたのは、13日の朝だ。' }
        ],
        need: ['a', 'f'],
        wrong: function (k) { if (k === 'd') return '……それは本当らしい。ほかを当たろう。'; return 'その手がかりでは、この証言は崩れない。'; },
        pairs: {
          a: { ok: ['e3_master'], soft: { e3_calendar: '来客？ ぼくのことだなんて、どこにも書いてないでしょう。', e3_mamiya: '9時の客？ それがぼくだって、先生が言ったんですか。' }, run: async function () {
            await say('ruka', 'まるやの伝票では、あなたが店に入ったのは21時34分。7時半じゃありません。', { ref: ['e3_master'] });
            await say('manabu', '……どこかで時間をつぶしてたんですよ。散歩とか。');
            await say('ruka', '源造さんは、9時に客が来ると言っていました。', { ref: ['e3_mamiya', 'e3_calendar'] });
            await say('manabu', 'それこそ、鳴海さんでしょう。店を売れ、って。');
            await G.presentAsk('「9時の客」は、鳴海さんではない。そう言える手がかりは？', ['e3_alibi', 'e3_narumi'], 'それでは、鳴海さんではなかったとは言えない。……鳴海さんはあの夜、どこにいた？');
            await say('ruka', '鳴海さんはあの夜、7時すぎから10時半すぎまで、まるやで新年会の幹事をしていました。伝票に残っています。', { ref: ['e3_alibi'] });
            await say('manabu', '…………。');
          } },
          c: { ok: ['e3_post'], soft: { e3_mamiya: 'ほら、遅くまで店にいた。やっぱり最後の客じゃないですか。' }, run: async function () {
            await say('ruka', '間宮先生が帰るとき、源造さんはまだハガキを書いていました。そのハガキを自分でポストに入れるところを、千代さんが見ています。', { ref: ['e3_mamiya', 'e3_post'] });
            await say('ruka', '先生が帰ったあとも、源造さんは元気だった。最後に源造さんと会ったのは、間宮先生じゃありません。');
          } },
          f: { ok: ['e3_contract', 'e3_narumi'], soft: { e3_card: 'だから、それが鳴海さんのことでしょう。' }, run: async function (id) {
            if (id === 'e3_narumi') {
              await say('ruka', '鳴海さんは、去年の11月から源造さんに会っていません。話は、ずっと「代理人」を通していた。', { ref: ['e3_narumi'] });
              await say('manabu', '……代理人？ 誰のことです。');
            }
            await say('ruka', '1月11日、あなたは「代理人」として鳴海不動産と仮契約を結び、手付金300万円を受け取っています。源造さんは、反対していたのに。', { ref: ['e3_contract'] });
            await say('manabu', '…………。');
          } }
        }
      });
    });
    await say('manabu', '……9時に、ここへ来たとしましょう。叔父と少し話して、すぐ帰った。それだけです。');
    await say('manabu', '叔父が落ちたのは10時だ。千代さんが音を聞いてる。ぼくはその時、まるやで飲んでたんですよ。');
    await say('manabu', '店の裏口だって、ちゃんと外から鍵がかかってた。……警察だって、事故だと言ってるんだ。');
    await say('ruka', '（10時の音と、閉まった裏口。……ひとつずつ見ていては、だめだ。合わせれば、見えるものがある）', { label: '汐見ルカ（心の声）', ref: ['e3_crash', 'e3_backdoor'] });
    await say('ruka', '今夜の放送で、源造さんのリクエストをかけます。……学さん、聴いていてください。');
    await say('manabu', '……死んだ人間のリクエストなんて、かけて、どうするんです。');
    await say('ruka', '約束ですから。');
    await n('学は何か言いかけて、やめた。その目は、棚のレコードのほうを見ていた。');
  }
  // =================================================================== 7. ON AIR
  async function chOnair() {
    G.setTime('24:00'); G.setOnAir(true); SND.play('onair'); G.flash();
    G.setScene('booth', { onAir: true, time: '24:00', lampLit: false });
    await G.caption('ON AIR推理', 'MIDNIGHT CALL', 1600);
    await onair('こんばんは。『ミッドナイト・コール』、汐見ルカです。');
    await onair('今夜は、一枚のハガキから始めさせてください。差出人は、潮騒商店街の白石源造さん。……三日前に亡くなった方です。');
    G.setScene('cu_card', { postmark: true });
    await onair('1月12日の夜8時。源造さんはこのハガキを書き、店の前のポストに入れました。最後の集荷のあとだったので、消印は13日になった。……幽霊の便りでは、ありません。');
    G.setScene('booth', { onAir: true, time: '24:05', lampLit: false });
    await say('haru', 'ルカさん！ 放送を聴いた人から、電話が次々に……。みんな、源造さんのことで。', { via: 'トークバック' });
    await onair('……つないで。今夜は、ひとつずつお答えします。');
    await n('【二つを合わせる】\nひとつの手がかりだけでは、答えにならない。二つを選んで合わせ、リスナーの疑問に答えよう。');
    await G.phase(async function () {
      G.setScene('booth', { onAir: true, time: '24:06', lampLit: false });
      SND.play('ring');
      await say('mamiya', '間宮です。源さんは……いつまで元気だったんだろう。新聞には、夜の10時に落ちたとあったが。', { via: '電話' });
      G.hintFn = function () { return { from: '商店街の常連', text: '最後に元気な姿を見られたのは何時か。そして、毎晩かならずすることを、しなかったのは何時か。' }; };
      await G.pairAsk('源造さんは、いつからいつのあいだに倒れた？\n「まだ元気だった」とわかる最後の手がかりと、「もう動けなかった」とわかる最初の手がかりを合わせよう。', {
        a: ['e3_post'], b: ['e3_habit'],
        half: {
          e3_mamiya: '……間宮先生が帰ったあとにも、源造さんの姿を見た人がいる。もっとあとの手がかりがあるはず。',
          e3_card: '……ハガキを書いたあとも、源造さんは元気だった。もっとあとの手がかりがあるはず。',
          e3_crash: '……22時の音を待たなくても、もっと早くに、いつもとちがうことが起きていた。',
          e3_news: '……新聞の22時は、あの音から決めた時刻だ。もっと早くに、いつもとちがうことが起きていた。'
        },
        wrong: 'それでは、源造さんの様子はわからない。……最後に見られたのはいつ？ いつもの習慣が途切れたのは、いつ？'
      });
      await onair('間宮先生が帰ったあと、源造さんは書きあげたハガキを、うれしそうにポストに入れています。でも、9時の時報。五十年間、一日も欠かさず下ろしてきたシャッターが、下りなかった。');
      await onair('源造さんが倒れたのは、9時をまわったころ。……10時じゃ、ありません。');
      await say('mamiya', '……そうか。あと少し、私が店に残っていれば……。', { via: '電話' });
      SND.play('ring');
      await say('chiyo', 'たばこ屋の千代です。じゃあ、あたしが聞いた10時の「ガシャーン」は、いったい何だったの？', { via: '電話' });
      G.hintFn = function () { return { from: '大工', text: '時刻を決めておけば、勝手に動くものがありますよね。それが動いたとき、何にぶつかったんでしょう。' }; };
      await G.pairAsk('22時、源造さんはもう動けなかった。それなのに、店で「ガシャーン」と音がしたのはなぜ？\n音を起こしたしかけと、そのとき店で何が倒れたかを示す二つを合わせよう。', {
        a: ['e3_timer'], b: ['e3_rail'],
        half: {
          e3_crash: '……それは、千代さんが聞いた音そのものだ。知りたいのは、音を起こしたしかけのほう。',
          e3_habit: '……源造さんが動けなかったことは、もうわかった。知りたいのは、誰もいない店で音がしたわけ。',
          e3_body: '……源造さんが倒れたのは、もっと前だ。22時に倒れたのは、別のもの。'
        },
        wrong: 'それでは、22時の音の説明にならない。……シャッターのまわりに、何が残っていた？'
      });
      G.setScene('cu_shuttertimer', {});
      SND.play('shutter'); setTimeout(function () { SND.play('crash'); }, 520);
      await onair('シャッターのタイマーは、22時に合わせてありました。レールには、脚立が立てかけてあった。……下りてきたシャッターが、途中で脚立をひっかけて倒した。だから「ガラガラ」の途中で「ガシャーン」。', { shake: true });
      await say('chiyo', '……じゃあ、あの音がしたとき、源さんは、もう……。', { via: '電話' });
      await onair('はい。誰かが事故に見せるために、しかけた音です。源造さんは機械が苦手で、タイマーなんて使ったことがなかった。');
      G.setScene('booth', { onAir: true, time: '24:12', lampLit: false });
      SND.play('ring');
      await say('haru', 'ルカさん……。次の人、名前は言いたくないって。', { via: 'トークバック' });
      await say('anon', '……裏口には、外から鍵がかかってたんだろう。だったら、誰がかけたって言うんだ。', { via: '電話' });
      await think('（この声……）');
      G.hintFn = function () { return { from: '鍵屋', text: '鍵は、ぜんぶで何本でしたっけ。そのうちの1本は、どこにありました？' }; };
      await G.pairAsk('源造さんが倒れたあと、裏口に外から南京錠をかけられたのは、ただ一人。\nそう言える二つを合わせよう。', {
        a: ['e3_sparekey'], b: ['e3_pocketkey', 'e3_backdoor'],
        half: {
          e3_contract: '……それは、理由のほうだ。いま知りたいのは、鍵をかけられた人。',
          e3_master: '……店を出たあとの話だ。いま知りたいのは、鍵をかけられた人。',
          e3_calendar: '……客が来たことはわかる。でも、鍵のことはわからない。'
        },
        same: '……鍵のことなのは、合っている。でも、これだけではまだ「ただ一人」とは言えない。',
        wrong: 'それでは、誰が鍵をかけたのかわからない。……鍵は、ぜんぶで何本？'
      });
      await onair('あの南京錠は、かけるときにも鍵がいります。鍵は2本。1本は、亡くなった源造さんのポケットの中にありました。');
      await onair('もう1本を持っている人が、外からかけた。……その人は今、この放送を聴いて、電話をかけてきています。', { shake: true });
      await say('anon', '…………。', { via: '電話' });
    });
    G.setScene('backroom', { playing: false });
    await onair('12日の夜、9時。約束どおり、その人は店に来ました。店を売る話の、続きをするために。');
    await onair('源造さんは首を縦にふらなかった。……言い争いになり、源造さんは床に頭を打って、倒れた。');
    G.setScene('recshop', { scrape: true, ladderMark: true });
    await onair('その人は脚立をシャッターのレールに立てかけ、タイマーを22時に合わせて、ダイヤルを拭いた。裏口から出て、外から南京錠をかけ、9時半すぎに居酒屋へ入った。');
    await onair('22時。となりの人が「ガシャーン」を聞いたとき、犯人はもう、居酒屋で酒を飲んでいました。');
    G.setScene('booth', { onAir: true, time: '24:16', lampLit: false });
    await say('ruka', 'その人の名前は、言いません。……今、この放送を聴いているはずだから。', { label: '汐見ルカ（ON AIR）' });
    await n('電話の向こうで、誰かが息を吸った。');
    await say('anon', '……突き飛ばすつもりじゃ、なかった。', { via: '電話' });
    await say('anon', '叔父が「出ていけ」って、背中を向けたから……。肩を、つかんだだけなんだ。気がついたら、動かなくて。', { via: '電話' });
    G.setOnAir(false);
    G.setScene('recshop', { manabu: true, scrape: true, ladderMark: true });
    await n('──潮騒レコードの店内。学は受話器を握ったまま、床の白い花の前に座りこんでいた。');
    await say('manabu', '手付金は、もう使っちまってた。……だから、事故にするしかなかった。');
    await say('chiyo', '……学ちゃん。', { label: '千代さん（通用口から）' });
    await say('manabu', '……ばあちゃん。');
    await say('chiyo', '源さんね、あんたが来る日は、朝からお茶菓子を買いに行ってたのよ。どうせ喧嘩になるのにって言ったら、「それでも来るからな」って。');
    await n('学は、声を出さずに泣いた。千代さんは、その背中をゆっくりさすった。');
    await say('chiyo', '……行こう、学ちゃん。駐在さんのところまで、あたしがついてってあげる。源さんの曲が、終わったらね。');
  }

  // =================================================================== a fork: who says the name of the song
  async function chSong() {
    G.hintFn = null; G.setTime('24:20'); G.setOnAir(true); G.setScene('booth', { onAir: true, time: '24:20', lampLit: false });
    await say('ruka', '源造さん。リクエスト、たしかに受け取りました。……三日遅れの、約束の曲です。', { label: '汐見ルカ（ON AIR）' });
    await n('潮騒レコードとつながった受話器の灯りが、まだ消えていない。');
    if (await G.fork('mc3', '曲の名前を、誰に言ってもらおう。', ['となりで暮らしてきた、千代さんに', '甥の、学さんに']) === 0) {
      await say('ruka', '千代さん。……曲の名前を、言ってもらえますか。');
      await say('chiyo', 'あたしが？ ……いやだ、ラジオなんて。髪も、とかしてないのに。', { via: '電話' });
      await n('鼻をすする音がした。それから、しゃんとした声になった。');
      await say('chiyo', '源さん、となりの千代です。……呼んでも返事がないから、心配したじゃないの。', { via: '電話' });
      await say('chiyo', 'お茶、いれてあるからね。……じゃあ、かけるわよ。『潮騒のワルツ』。', { via: '電話' });
    } else {
      await say('ruka', '学さん。……曲の名前を、言ってもらえますか。');
      await say('manabu', '……ぼくが？ そんな資格、あるわけないだろう。', { via: '電話' });
      await say('ruka', '源造さんは、あなたが来る日に、お茶菓子を買いに行く人でした。');
      await n('長い沈黙があった。棚のほうで、何かがすれる音がした。');
      await say('manabu', '……あの店を出ると、いつも、うしろで鳴ってた曲です。', { via: '電話' });
      await say('manabu', '『潮騒のワルツ』。……ごめん。', { via: '電話' });
    }
    G.song('潮騒のワルツ', 194);
    await n('古いワルツが、霧の港に流れていく。');
    G.setScene('shotengai', { camX: 150, rx: -40, npcs: [{ x: 228, look: 'chiyo' }] });
    await n('たばこ屋の店先で、千代さんがラジオの音を大きくした。');
    G.setScene('fogscape', { lit: true });
    await think('（源造さん。……聴こえてますか）');
    G.songOff();
  }

  // =================================================================== 8. EPILOGUE
  async function chEnd() {
    G.hintFn = null;
    G.setTime('25:10'); G.setOnAir(false);
    G.setScene('booth', { onAir: false, time: '25:10', lampLit: false });
    await say('koga', '……源さん、最後までレコード屋だったな。');
    await say('haru', 'ルカさん、電話です。……県警の、鷺沼さんから。');
    await say('saginuma', '……白石学が、たばこ屋の婆さんに手を引かれて、駐在所に来た。', { via: '電話' });
    await say('saginuma', '事故で片づけたのは、おれの見落としだ。それは認める。……だがな、あんたが当たったのと、あんたのやり方が正しいのとは、別の話だぞ。', { via: '電話' });
    await say('ruka', 'わかっています。');
    await say('saginuma', '……ふん。', { via: '電話' });
    await say('haru', 'もう一本、つながってます。間宮先生から。');
    await say('mamiya', '放送、聴いたよ。……ありがとう。源さんも、澪も、喜んでいると思う。', { via: '電話' });
    if (!G.flag('mio')) {
      await say('mamiya', 'ハガキにあった「澪ちゃん」はね、浜野澪。私の教え子で、ラジオでは「夜光虫」と名乗っていた。', { via: '電話' });
    }
    await say('mamiya', 'ひとつ、話しておきたいことがある。……1996年の秋、澪が海で亡くなった日のことだ。', { via: '電話' });
    await say('mamiya', 'あの日、澪は港の船に乗っていた。……第三海神丸という船だ。', { via: '電話', shake: true });
    await think('（第三海神丸。……年越しの夜、汽笛を鳴らした、あの船）');
    G.setScene('fogscape', { lit: true });
    await n('霧の向こうで、灯台の光が回っている。');
    await G.caption('第3話　完', 'TO BE CONTINUED', 2600);
    await G.result('遊んでくれて、ありがとうございました。\n第4話「周波数のアリバイ」へつづく。');
  }

  G.registerEpisode({
    id: 'ep3', rev: 2, title: '第3話　リクエストは死者から', sub: '死んだはずの人から届いた一枚のハガキ', startTime: '16:00',
    chars: CHARS, people: PEOPLE, clues: CLUES,
    forks: [{ id: 'mc3', name: '源造さんの曲を、かける前', ways: 2 }],
    chapters: [
      { id: 'open', title: '一枚のハガキ', fn: chOpen },
      { id: 'walk', title: '潮騒商店街', fn: chWalk },
      { id: 'found', title: '潮騒レコード', fn: chFound },
      { id: 'first', title: '推理', fn: chFirst },
      { id: 'search', title: '調査', fn: chSearch },
      { id: 'noise', title: 'ノイズを拾え', fn: chNoise },
      { id: 'onair', title: 'ON AIR推理', fn: chOnair },
      { id: 'song', title: '三日遅れの曲', fn: chSong, fork: 'mc3' },
      { id: 'end', title: 'エピローグ', fn: chEnd }
    ]
  });
})();
