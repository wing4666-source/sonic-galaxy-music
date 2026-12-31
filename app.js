/* ==========================================================================
   SONIC GALAXY — All-Artist Emotion Galaxy & Live Venue Time Machine
   Pure Vanilla JS + Canvas 2D + Web Audio DSP (with safe <audio> fallback)
   ========================================================================== */

(() => {
  'use strict';

  // -----------------------------
  // Universe & Preset Definitions
  // -----------------------------
  const UNIVERSES = {
    allstar: {
      label: 'オールスター宇宙',
      queries: [
        'Mrs. GREEN APPLE',
        '米津玄師',
        'YOASOBI',
        'Ado',
        'Vaundy',
        '優里',
        '乃木坂46',
        'Novelbright',
        'Taylor Swift',
        'BTS'
      ],
      perQuery: 8
    },
    jpop: {
      label: '最新J-POP宇宙',
      queries: [
        'Mrs. GREEN APPLE',
        'Official髭男dism',
        'YOASOBI',
        'Vaundy',
        '藤井風',
        '優里',
        'あいみょん',
        'Creepy Nuts',
        'Ado'
      ],
      perQuery: 9
    },
    rock: {
      label: '邦ロック宇宙',
      queries: [
        'King Gnu',
        'ONE OK ROCK',
        'RADWIMPS',
        'BUMP OF CHICKEN',
        'back number',
        'Novelbright',
        'SUPER BEAVER',
        'サカナクション',
        'マカロニえんぴつ'
      ],
      perQuery: 9
    },
    anime: {
      label: 'アニソン宇宙',
      queries: [
        'LiSA',
        'Aimer',
        'YOASOBI',
        'Ado',
        'Eve',
        'SPYAIR',
        'FLOW',
        'UNISON SQUARE GARDEN',
        'MAN WITH A MISSION'
      ],
      perQuery: 9
    },
    western: {
      label: '洋楽ヒット宇宙',
      queries: [
        'Taylor Swift',
        'Billie Eilish',
        'The Weeknd',
        'Bruno Mars',
        'Coldplay',
        'Dua Lipa',
        'Ed Sheeran',
        'Olivia Rodrigo',
        'Queen'
      ],
      perQuery: 9
    },
    kpop: {
      label: 'K-POP宇宙',
      queries: [
        'BTS',
        'NewJeans',
        'TWICE',
        'BLACKPINK',
        'SEVENTEEN',
        'LE SSERAFIM',
        'aespa',
        'Stray Kids',
        'IVE'
      ],
      perQuery: 9
    },
    classic: {
      label: '90s-00s名曲宇宙',
      queries: [
        '宇多田ヒカル',
        'Mr.Children',
        'スピッツ',
        'サザンオールスターズ',
        'B\'z',
        'L\'Arc〜en〜Ciel',
        '嵐',
        '安室奈美恵',
        '椎名林檎'
      ],
      perQuery: 9
    }
  };

  const RANDOM_TAIBAN_POOL = [
    'Mrs. GREEN APPLE', '米津玄師', 'YOASOBI', 'Ado', 'Vaundy',
    '優里', '乃木坂46', 'Novelbright', 'Official髭男dism', 'King Gnu',
    'ONE OK ROCK', 'RADWIMPS', 'BUMP OF CHICKEN', 'back number', '藤井風',
    'あいみょん', '宇多田ヒカル', 'サカナクション', 'LiSA', 'Aimer',
    'Taylor Swift', 'Billie Eilish', 'Bruno Mars', 'Coldplay', 'BTS', 'NewJeans'
  ];

  const ACOUSTIC_PRINCIPLE_SOURCES = [
    {
      label: 'RT60原理 (Larson Davis)',
      url: 'https://www.larsondavis.com/learn/building-acoustics/Reverberation-Time-in-Room-Acoustics'
    },
    {
      label: '鏡像音源モデル (Wayverb)',
      url: 'https://reuk.github.io/wayverb/image_source.html'
    }
  ];

  const DEFAULT_VENUE_KEY = 'k_arena_yokohama';
  // 「音質 × LIVE感」世界最高峰の実在10会場（日本4・世界6）
  // 公開一次資料の事実（evidenceFacts）と、未公表部分のモデル仮定（modelNote）を分離して記載。
  // 迫力チューニング用の拡張フィールド: punchGain(64Hzキック帯ピーク) / makeup(マスター補正) /
  // limiterThresh・limiterRatio(透明リミッター) / hapticBoost(低域バイブ倍率) / crowdWet・crowdLp(歓声の残響と距離感)
  const VENUES = {
    k_arena_yokohama: {
      name: '🏟️ Kアリーナ横浜',
      shortName: 'Kアリーナ横浜',
      isRealVenue: true,
      seatLabels: { front: 'アリーナ最前列', center: 'アリーナ中央', back: 'スタンド上段' },
      desc: '音楽ライブ専用に設計された20,033席の世界最大級アリーナ。L-Acoustics K1/K2＋カーディオイドKS28、天井デッキの吸音材で低域を締め、20,000人の熱狂とクリアな音を両立する「音質×LIVE感」の基準点',
      evidenceFacts: 'ベステックオーディオ導入事例：2023年7月竣工、座席数20,033席の音楽特化型アリーナ。L-Acousticsを採用し、メインに片側K1 16台＋K2 4台、カーディオイドKS28サブウーファー12台を吊り、アウトサイドK2片側20台、センターKARA II、リップフィルKIVA II、ピンスポットギャラリーにK2/K3、ステージ下にKS28を配置。総数200台超、LA12Xアンプ84台、P1 4台（AVB/Milan）。天井メンテナンスデッキに大量の吸音材を吊って余分な低音を吸音し、後方席でも締まった低音に。空調で湿度を調整して高域の減衰を抑制。アリーナ床強度3t/m²。',
      modelNote: '客席数・PA構成・天井吸音は公開事例の事実。残響時間RT60・室容積・実測インパルス応答は未公表のため、20,033席規模と天井吸音に整合する仮定の直方体代理ジオメトリ（幅70×奥行80×平均高26m）とモデルRT60（低1.45s／中1.25s／高0.95s）で近似しています。',
      sources: [
        { label: 'ベステックオーディオ Kアリーナ横浜 導入事例', url: 'https://www.bestecaudio.com/case-k-arena/' },
        { label: 'Kアリーナ横浜 公式サイト', url: 'https://k-arena.com/' },
        { label: 'Kアリーナ横浜 Wikipedia（座席数・竣工）', url: 'https://ja.wikipedia.org/wiki/Kアリーナ横浜' }
      ],
      irProfile: 'k_arena_yokohama',
      rt60Model: { low: 1.45, mid: 1.25, high: 0.95 },
      proxyGeometry: {
        width: 70,
        depth: 80,
        height: 26,
        source: [0, 13, 6],
        seats: { front: [0, 14, 1.5], center: [0, 38, 2.2], back: [0, 68, 14] },
        wallRefl: 0.70,
        ceilRefl: 0.48,
        rearRefl: 0.60,
        floorRefl: 0.30,
        earlyGain: 0.55,
        lateBalance: [1.00, 1.00, 0.82]
      },
      wet: 0.20,
      dry: 0.94,
      wetLpFreq: 9800,
      subGain: 2.4,
      punchGain: 3.0,
      bodyGain: -0.8,
      vocalGain: 1.4,
      highGain: 0.6,
      airFreq: 19000,
      slapSec: 0.032,
      slapGain: 0.018,
      warmDrive: 0.30,
      warmMix: 0.16,
      makeup: 1.14,
      limiterThresh: -3.0,
      limiterRatio: 6.0,
      hapticBoost: 1.25,
      crowdWet: 0.28,
      crowdLp: 3600,
      ambience: 'k_arena_yokohama',
      stageStyle: 'arena',
      stageGlow: '56, 189, 248',
      stageGlow2: '244, 63, 94',
      stageColors: ['#050a18', '#0b1b3a', '#02040c']
    },
    elbphilharmonie: {
      name: '🌊 エルプフィルハーモニー・ハンブルク 大ホール',
      shortName: 'エルプフィルハーモニー',
      isRealVenue: true,
      seatLabels: { front: '1F前方席', center: 'ヴィンヤード中央', back: '最上段テラス' },
      desc: '2,100席のヴィンヤード（ぶどう畑）型。壁と天井を覆う1万枚超の貝殻モチーフパネルと15m径のサウンドキャノピーが、実測RT60 2.1〜2.3秒の豊かな響きと明瞭度を両立。クラシックもポップスも包み込む「世界最高の音響」',
      evidenceFacts: '永田音響設計の国際会議論文（IOA 2018）：2017年開館、設計 Herzog & de Meuron、音響設計 永田音響設計。大ホール2,100席、室容積23,000m³、表面積8,500m²、舞台270m²、ホール幅約40m×長さ約50m、指揮者から最遠30m、天井最高約25m。壁・天井の貝殻モチーフの凹凸パネルは1万枚超（厚み10〜30mm、エコー対策部50〜90mm、面密度125kg/m²）。直径15mのサウンドキャノピーが舞台高15mに吊られる。実測RT60（空席）125Hz 2.4／250Hz 2.6／500Hz 2.5／1kHz 2.3／2kHz 2.1／4kHz 1.9秒、満席推定 2.3／2.3／2.3／2.2／2.1／1.8秒、可動吸音バナー展開時（ポップス用）空席2.1秒。公式：2,100席のうち約300席が舞台背後。',
      modelNote: 'RT60・容積・形状は公表実測値。低/高音域の実測値は満席推定値とバナー展開値を用い、モデルRT60は低2.30s／中2.25s／高1.85s。各席の実測インパルス応答は未公表のため、容積23,000m³に整合する仮定の直方体代理ジオメトリ（幅42×奥行48×平均高20m）で近似しています。',
      sources: [
        { label: '永田音響設計 IOA 2018 論文（Elbphilharmonie Acoustic Design, PDF）', url: 'https://www.akutek.info/Mitt%20Bibliotek/IOA%20Auditorium%20Acoustics%20Hamburg%202018/Additional/papers/p11.pdf' },
        { label: 'Elbphilharmonie 公式（The acoustics）', url: 'https://www.elbphilharmonie.de/en/mediatheque/the-acoustics-at-the-elbphilharmonie/221' },
        { label: '永田音響設計 公式プロジェクト', url: 'https://www.nagata-i.com/wp-content/uploads/2019/06/Elbphilharmonie_NAGATA.pdf' }
      ],
      irProfile: 'elbphilharmonie',
      rt60Model: { low: 2.30, mid: 2.25, high: 1.85 },
      proxyGeometry: {
        width: 42,
        depth: 48,
        height: 20,
        source: [0, 13, 8],
        seats: { front: [0, 14, 4.5], center: [0, 26, 5.0], back: [0, 40, 9.5] },
        wallRefl: 0.68,
        ceilRefl: 0.62,
        rearRefl: 0.58,
        floorRefl: 0.38,
        earlyGain: 0.52,
        lateBalance: [1.12, 1.02, 0.80]
      },
      wet: 0.24,
      dry: 0.92,
      wetLpFreq: 11200,
      subGain: 1.8,
      punchGain: 2.4,
      bodyGain: -0.4,
      vocalGain: 0.9,
      highGain: 0.8,
      airFreq: 19500,
      slapSec: 0.028,
      slapGain: 0.012,
      warmDrive: 0.12,
      warmMix: 0.06,
      makeup: 1.10,
      limiterThresh: -3.2,
      limiterRatio: 4.5,
      hapticBoost: 1.1,
      crowdWet: 0.26,
      crowdLp: 5200,
      ambience: 'elbphilharmonie',
      stageStyle: 'vineyard',
      stageGlow: '245, 196, 108',
      stageGlow2: '59, 130, 246',
      stageColors: ['#0a0f1e', '#14213d', '#05070d']
    },
    sphere_vegas: {
      name: '🔮 MSG Sphere ラスベガス',
      shortName: 'Sphere ラスベガス',
      isRealVenue: true,
      seatLabels: { front: '1Fフロア前方', center: '2F中央', back: '最上段バルコニー' },
      desc: '総収容約20,000人。内壁16万平方フィートのLEDの裏に隠された約167,000ドライバーの「Sphere Immersive Sound」が、3Dオーディオビームフォーミングで全方位から音を届ける。低周波体感シート（infrasound haptic seating）と風・香りの4D演出を備えた、世界で最も先進的なライブ空間',
      evidenceFacts: 'Sphere Entertainment 公式リリース（2023年7月）：Sphere Immersive Sound は HOLOPLOT と共同開発。HOLOPLOT X1 Matrix Array モジュールを常設約1,600台＋移動式約300台、合計167,000個の個別増幅ドライバーを配置。3D Audio-Beamforming と Wave Field Synthesis により最大20,000人の観客へ均一でクリアなコンサート級音響を届ける。スピーカーは160,000平方フィートの内周LEDディスプレイの背後に完全に隠蔽。4D技術として infrasound haptic seating（体感振動シート）、風・香り・温度変化を備える。2023年9月開業（U2）。Wikipedia：高さ366ft（112m）×幅516ft（157m）、座席17,600人・総収容20,000人。',
      modelNote: 'PA方式・ドライバー数・4D演出は公式発表の事実。残響時間RT60・室容積・実測インパルス応答は未公表のため、球体ドームの吸音内装とビームフォーミング制御に整合する仮定の代理ジオメトリ（幅110×奥行110×高75m）とモデルRT60（低1.90s／中1.70s／高1.30s）で近似しています。',
      sources: [
        { label: 'Sphere Entertainment 公式リリース（Sphere Immersive Sound）', url: 'https://www.sphereentertainmentco.com/sphere-entertainment-unveils-the-most-advanced-concert-grade-audio-system-in-the-world-sphere-immersive-sound-powered-by-holoplot/' },
        { label: 'MSG Sphere Immersive Sound 公式', url: 'https://www.msg.com/sphere-immersive-sound' },
        { label: 'Sphere (Las Vegas) Wikipedia', url: 'https://en.wikipedia.org/wiki/Sphere_(Las_Vegas)' }
      ],
      irProfile: 'sphere_vegas',
      rt60Model: { low: 1.90, mid: 1.70, high: 1.30 },
      proxyGeometry: {
        width: 110,
        depth: 110,
        height: 75,
        source: [0, 55, 20],
        seats: { front: [0, 62, 6], center: [0, 85, 18], back: [0, 105, 40] },
        wallRefl: 0.62,
        ceilRefl: 0.58,
        rearRefl: 0.60,
        floorRefl: 0.30,
        earlyGain: 0.50,
        lateBalance: [1.00, 1.00, 0.85]
      },
      wet: 0.22,
      dry: 0.93,
      wetLpFreq: 10500,
      subGain: 3.2,
      punchGain: 3.4,
      bodyGain: -1.0,
      vocalGain: 1.6,
      highGain: 1.0,
      airFreq: 20000,
      slapSec: 0.040,
      slapGain: 0.020,
      warmDrive: 0.34,
      warmMix: 0.18,
      makeup: 1.16,
      limiterThresh: -2.8,
      limiterRatio: 6.5,
      hapticBoost: 1.45,
      crowdWet: 0.24,
      crowdLp: 4200,
      ambience: 'sphere_vegas',
      stageStyle: 'sphere',
      stageGlow: '139, 92, 246',
      stageGlow2: '34, 211, 238',
      stageColors: ['#0b0722', '#1e1145', '#03020a']
    },
    budokan: {
      name: '🥋 日本武道館',
      shortName: '日本武道館',
      isRealVenue: true,
      seatLabels: { front: 'アリーナ最前列', center: 'アリーナ中央', back: '2・3階スタンド' },
      desc: '法隆寺夢殿をモデルにした八角形と富士山をイメージした大屋根。最大14,501人を収容する「音楽の聖地」。板張りの大道場と八角形の壁が生む独特の反響に、1万人の熱狂とコールが重なる',
      evidenceFacts: 'Wikipedia：1964年開館、設計 山田守、施工 竹中工務店。法隆寺夢殿をモデルにした八角形、大屋根の稜線は富士山をイメージ。収容人員 最大14,501人（1階固定3,199席、2・3階固定7,876席、立見480席、アリーナ仮設最大2,946席）。k-eng コラム：収容約15,000人、最長40m以内の視線、内径80mの正八角形、板張りの大道場。',
      modelNote: '客席数・形状・構造は公開情報の事実。残響時間RT60・室容積・実測インパルス応答は未公表のため、内径80mの八角形と木床・低い屋根に整合する仮定の直方体代理ジオメトリ（幅64×奥行64×平均高24m）とモデルRT60（低2.05s／中1.85s／高1.25s）で近似しています。',
      sources: [
        { label: '日本武道館 Wikipedia（沿革・収容人員）', url: 'https://ja.wikipedia.org/wiki/日本武道館' },
        { label: 'k-eng コラム「日本武道館」（八角形・視線）', url: 'https://www.k-eng.co.jp/column/nippon-budokan' }
      ],
      irProfile: 'budokan',
      rt60Model: { low: 2.05, mid: 1.85, high: 1.25 },
      proxyGeometry: {
        width: 64,
        depth: 64,
        height: 24,
        source: [0, 6, 5],
        seats: { front: [0, 12, 1.6], center: [0, 30, 2.2], back: [0, 54, 13] },
        wallRefl: 0.74,
        ceilRefl: 0.56,
        rearRefl: 0.66,
        floorRefl: 0.48,
        earlyGain: 0.58,
        lateBalance: [1.05, 1.02, 0.86]
      },
      wet: 0.22,
      dry: 0.93,
      wetLpFreq: 10200,
      subGain: 2.4,
      punchGain: 2.8,
      bodyGain: -0.6,
      vocalGain: 1.2,
      highGain: 0.4,
      airFreq: 18500,
      slapSec: 0.048,
      slapGain: 0.024,
      warmDrive: 0.28,
      warmMix: 0.14,
      makeup: 1.13,
      limiterThresh: -3.0,
      limiterRatio: 5.5,
      hapticBoost: 1.25,
      crowdWet: 0.30,
      crowdLp: 3800,
      ambience: 'budokan',
      stageStyle: 'octagon',
      stageGlow: '248, 113, 113',
      stageGlow2: '251, 191, 36',
      stageColors: ['#1a0808', '#33110f', '#070303']
    },
    musikverein: {
      name: '🎻 ウィーン・ムジークフェライン 黄金のホール',
      shortName: 'ムジークフェライン',
      isRealVenue: true,
      seatLabels: { front: '1F前方席', center: '1F中央席', back: '2Fバルコニー' },
      desc: '1870年開館、1,744席＋約300立見のシューボックス型。「世界最高の音響」と称される黄金のホール。厚い漆喰壁・彫像・格天井が黄金色の豊かな残響（公表RT約2.0秒）を生み、ニューイヤーコンサートの舞台として知られる',
      evidenceFacts: 'Wikipedia：1870年開館、Theophil Hansen 設計の新古典主義。黄金のホールは48.8m×19.1m×高17.75m、1,744席＋約300立見のシューボックス型。厚い漆喰壁、バルコニー、彫像、格天井が音を拡散。1907年 Rieger Orgelbau 製オルガン（2011年再建）。ウィーン・フィル ニューイヤーコンサートの会場。acousplan の残響比較記事：RT約2秒（条件の記載なし）。',
      modelNote: '寸法・席数・開館年は公開情報の事実。低/高音域の実測RT60は未確認、公表値は中音域約2.0秒のみのため、モデルRT60を低2.15s／中2.00s／高1.55sと仮定し、寸法どおりの直方体代理ジオメトリ（幅19.1×奥行48.8×高17.75m）で近似しています。',
      sources: [
        { label: 'Musikverein Wikipedia（黄金のホール寸法・席数）', url: 'https://en.wikipedia.org/wiki/Musikverein' },
        { label: 'acousplan コンサートホール残響比較（10ホール）', url: 'https://acousplan.com/blog/concert-hall-reverb-comparison-10-halls' }
      ],
      irProfile: 'musikverein',
      rt60Model: { low: 2.15, mid: 2.00, high: 1.55 },
      proxyGeometry: {
        width: 19.1,
        depth: 48.8,
        height: 17.75,
        source: [0, 8, 6],
        seats: { front: [0, 14, 2.2], center: [0, 24, 3.2], back: [0, 42, 8.0] },
        wallRefl: 0.80,
        ceilRefl: 0.74,
        rearRefl: 0.72,
        floorRefl: 0.45,
        earlyGain: 0.68,
        lateBalance: [1.10, 1.04, 0.86]
      },
      wet: 0.27,
      dry: 0.90,
      wetLpFreq: 11800,
      subGain: 1.4,
      punchGain: 1.8,
      bodyGain: -0.2,
      vocalGain: 0.7,
      highGain: 0.6,
      airFreq: 19500,
      slapSec: 0.024,
      slapGain: 0.010,
      warmDrive: 0.08,
      warmMix: 0.04,
      makeup: 1.08,
      limiterThresh: -3.4,
      limiterRatio: 4.0,
      hapticBoost: 1.0,
      crowdWet: 0.28,
      crowdLp: 5600,
      ambience: 'musikverein',
      stageStyle: 'organ',
      stageGlow: '252, 211, 77',
      stageGlow2: '217, 119, 6',
      stageColors: ['#1c1206', '#3a2410', '#0a0603']
    },
    red_rocks: {
      name: '🏜️ レッドロックス・アンフィシアター',
      shortName: 'Red Rocks',
      isRealVenue: true,
      seatLabels: { front: '最前列（1〜10列）', center: '中段（60〜75列）', back: '最上段（113〜193列）' },
      desc: 'コロラドの赤い砂岩 Ship Rock と Creation Rock に挟まれた9,525席の天然アンフィシアター。標高6,450ft、舞台から最上段まで高低差100ft。岩壁の反射と屋外の開放感、夜空の下で奏でるライブの原風景',
      evidenceFacts: '公式沿革：1941年6月15日開館。9,525席。標高6,450ft。Ship Rock と Creation Rock の間に約50,000立方ftの土砂を発破除去して客席を造成し、800トン超の砂岩を使用。193段、舞台から最上段まで高低差100ft。天然の音響（natural acoustics）。2015年 National Historic Landmark、2021年に新ステージ屋根を設置。',
      modelNote: '席数・標高・歴史は公式の事実。屋外のため残響時間RT60・室容積・実測インパルス応答は未公表。砂岩の岩壁反射（主に左右）と開放された上空・後方に整合する仮定の代理ジオメトリ（幅60×奥行70×高30m）とモデルRT60（低1.15s／中0.95s／高0.62s）で近似しています。',
      sources: [
        { label: 'Red Rocks 公式 Our Story / History', url: 'https://www.redrocksonline.com/our-story/history/' }
      ],
      irProfile: 'red_rocks',
      rt60Model: { low: 1.15, mid: 0.95, high: 0.62 },
      proxyGeometry: {
        width: 60,
        depth: 70,
        height: 30,
        source: [0, 3, 8],
        seats: { front: [0, 14, 2], center: [0, 34, 8], back: [0, 60, 22] },
        wallRefl: 0.50,
        ceilRefl: 0.06,
        rearRefl: 0.28,
        floorRefl: 0.18,
        earlyGain: 0.50,
        lateBalance: [1.00, 0.90, 0.72]
      },
      wet: 0.12,
      dry: 0.96,
      wetLpFreq: 8200,
      subGain: 2.2,
      punchGain: 2.8,
      bodyGain: -0.5,
      vocalGain: 1.6,
      highGain: 0.2,
      airFreq: 17500,
      slapSec: 0.115,
      slapGain: 0.060,
      warmDrive: 0.26,
      warmMix: 0.12,
      makeup: 1.13,
      limiterThresh: -3.0,
      limiterRatio: 5.5,
      hapticBoost: 1.2,
      crowdWet: 0.16,
      crowdLp: 3200,
      ambience: 'red_rocks',
      stageStyle: 'redrocks',
      stageGlow: '251, 146, 60',
      stageGlow2: '239, 68, 68',
      stageColors: ['#1d0b07', '#3d170d', '#080403']
    },
    hollywood_bowl: {
      name: '🌴 ハリウッド・ボウル',
      shortName: 'ハリウッド・ボウル',
      isRealVenue: true,
      seatLabels: { front: 'プールサークル最前列', center: 'ガーデンボックス中央', back: 'ベンチ最上段' },
      desc: '1922年開設、17,500席。自然のすり鉢状地形（Daisy Dell）と巨大なアーチシェルが音を客席へ届ける、世界最大級の野外アンフィシアター。LA Phil の夏の本拠地で、2026年に L-Acoustics L Series＋AI による大規模サウンドアップグレードを実施',
      evidenceFacts: '公式：1922年開設、17,500席。ハリウッドの自然のすり鉢状地形（Daisy Dell）を選んだ理由の一つが天然の音響。現在のシェルは2004年完成（約25百万ドル改修、Hodgetts+Fung 設計、1929年シェルの形状を踏襲）。2026年7月に L-Acoustics L Series スピーカーとAIを用いた数十年ぶりの大規模サウンドアップグレードを実施（LA Times / KTLA 2026年7月報道）。',
      modelNote: '席数・歴史・シェル・2026年改修は公開情報の事実。屋外のため残響時間RT60・室容積・実測インパルス応答は未公表。すり鉢状客席とアーチシェルの反射（有限のキャノピー反射を含む鏡像モデル）に整合する仮定の代理ジオメトリ（幅70×奥行55×高22m、シェル高16m）とモデルRT60（低1.05s／中0.85s／高0.55s）で近似しています。',
      sources: [
        { label: 'Hollywood Bowl 公式 About', url: 'https://www.hollywoodbowl.com/about' },
        { label: 'Hollywood Bowl 公式 History', url: 'https://www.hollywoodbowl.com/about-the-hollywood-bowl/hollywood-bowl-history' },
        { label: 'Hollywood Bowl Shells（公式100周年サイト）', url: 'https://first100years.hollywoodbowl.com/hollywood-bowl-shells' },
        { label: 'Los Angeles Times（2026-07-06 サウンドアップグレード報道）', url: 'https://www.latimes.com/entertainment-arts/music/story/2026-07-06/hollywood-bowl-sound-upgrade-ai' }
      ],
      irProfile: 'hollywood_bowl',
      rt60Model: { low: 1.05, mid: 0.85, high: 0.55 },
      proxyGeometry: {
        width: 70,
        depth: 55,
        height: 22,
        source: [0, 4, 6],
        seats: { front: [0, 12, 2], center: [0, 28, 4], back: [0, 48, 18] },
        wallRefl: 0.38,
        ceilRefl: 0.10,
        rearRefl: 0.20,
        floorRefl: 0.16,
        earlyGain: 0.50,
        lateBalance: [1.00, 0.90, 0.75],
        canopyHeight: 16,
        canopyEndY: 26,
        canopyHalfWidth: 22,
        canopyRefl: 0.55
      },
      wet: 0.11,
      dry: 0.96,
      wetLpFreq: 8600,
      subGain: 2.2,
      punchGain: 2.8,
      bodyGain: -0.5,
      vocalGain: 1.8,
      highGain: 0.4,
      airFreq: 18000,
      slapSec: 0.085,
      slapGain: 0.045,
      warmDrive: 0.24,
      warmMix: 0.12,
      makeup: 1.13,
      limiterThresh: -3.0,
      limiterRatio: 5.5,
      hapticBoost: 1.15,
      crowdWet: 0.15,
      crowdLp: 3400,
      ambience: 'hollywood_bowl',
      stageStyle: 'shell',
      stageGlow: '253, 224, 71',
      stageGlow2: '244, 114, 182',
      stageColors: ['#0a1024', '#1b1f47', '#04050c']
    },
    royal_albert_hall: {
      name: '👑 ロイヤル・アルバート・ホール',
      shortName: 'ロイヤル・アルバート・ホール',
      isRealVenue: true,
      seatLabels: { front: 'アリーナ最前列', center: 'スタール中央', back: 'ギャラリー上層' },
      desc: '1871年開幕、5,272席、高さ41mのドーム天井。1969年に吊られた135基の音響拡散ディスク「マッシュルーム」と、2018年以降の d&b audiotechnik 分散システムが、長い残響と明瞭度を両立。BBC Proms の本拠地',
      evidenceFacts: 'Wikipedia：1871年開館、5,272席、高さ135ft（41m）。ドーム天井の強い反響が長年の課題で、1969年にガラス繊維の音響拡散ディスク「マッシュルーム（フライングソーサー）」135基を天井下に吊るして改善（公式サイト表記135基）。BBC Proms 会場（1941年〜）。d&b audiotechnik 公式：2018年に400台超の d&b 分散システムへ刷新し、2026年に KSL/XSL/CCL カーディオイドへ更新、Soundscape 対応（DS110×3）、SL-SUB/XSL-SUB を採用。',
      modelNote: '席数・高さ・マッシュルーム基数・PAは公開情報の事実。残響時間RT60の公式数値は未確認のため、ドーム＋拡散ディスクの構成に整合する仮定の代理ジオメトリ（幅60×奥行62×高41m）とモデルRT60（低3.10s／中2.60s／高1.75s）で近似しています。',
      sources: [
        { label: 'Royal Albert Hall Wikipedia（席数・高さ・マッシュルーム）', url: 'https://en.wikipedia.org/wiki/Royal_Albert_Hall' },
        { label: 'd&b audiotechnik 公式（Royal Albert Hall 最新カーディオイド導入）', url: 'https://www.dbaudio.com/global/en/applications/all/concert-halls/royal-albert-hall-continues-trust-in-db-audiotechnik-with-the-latest-cardioid-standard/' },
        { label: 'Royal Albert Hall 公式（The mushrooms）', url: 'https://www.royalalberthall.com/about-the-hall/building-and-history/our-history/mushrooms' }
      ],
      irProfile: 'royal_albert_hall',
      rt60Model: { low: 3.10, mid: 2.60, high: 1.75 },
      proxyGeometry: {
        width: 60,
        depth: 62,
        height: 41,
        source: [0, 8, 8],
        seats: { front: [0, 14, 2], center: [0, 32, 3], back: [0, 54, 20] },
        wallRefl: 0.78,
        ceilRefl: 0.72,
        rearRefl: 0.70,
        floorRefl: 0.38,
        earlyGain: 0.58,
        lateBalance: [1.08, 1.00, 0.78]
      },
      wet: 0.25,
      dry: 0.92,
      wetLpFreq: 9800,
      subGain: 2.4,
      punchGain: 2.8,
      bodyGain: -0.8,
      vocalGain: 1.5,
      highGain: 0.2,
      airFreq: 17500,
      slapSec: 0.055,
      slapGain: 0.028,
      warmDrive: 0.30,
      warmMix: 0.14,
      makeup: 1.13,
      limiterThresh: -3.0,
      limiterRatio: 6.0,
      hapticBoost: 1.2,
      crowdWet: 0.32,
      crowdLp: 3400,
      ambience: 'royal_albert_hall',
      stageStyle: 'dome',
      stageGlow: '251, 191, 36',
      stageGlow2: '168, 85, 247',
      stageColors: ['#150c1e', '#2b1638', '#07040a']
    },
    zepp_haneda: {
      name: '✈️ Zepp Haneda (TOKYO)',
      shortName: 'Zepp Haneda',
      isRealVenue: true,
      seatLabels: { front: '最前ブロック', center: '1F中央（PA前方）', back: '2Fスタンド' },
      desc: '羽田イノベーションシティ内のライブ専用ホール。スタンディング2,925人。DiGiCo Quantum 338（96kHz/32bit）とJBLラインアレイによる前方へ鋭く抜ける音、タイトで生々しい低音の塊感が持ち味',
      evidenceFacts: 'Zepp 公式：スタンディング時 計2,925人（1階2,410人、2階319人＋2階スタンディング196人）、椅子使用時 計1,207人。2020年開業、HANEDA INNOVATION CITY 内。音響設備はヒビノインターサウンド導入事例で DiGiCo Quantum 338（96kHz/32bit）FOH と JBL VTX ラインアレイを採用。',
      modelNote: '収容人数・FOH・PAは公開情報の事実。残響時間RT60・室容積・実測インパルス応答は未公表のため、ライブ専用ホール規模に整合する仮定の代理ジオメトリ（幅26×奥行34×高9m）とモデルRT60（低0.80s／中0.68s／高0.52s）で近似しています。',
      sources: [
        { label: 'Zepp Haneda (TOKYO) 公式', url: 'https://www.zepp.co.jp/hall/haneda/' },
        { label: 'ヒビノインターサウンド 導入事例（DiGiCo / JBL）', url: 'https://www.hibino-intersound.co.jp/' }
      ],
      irProfile: 'zepp_haneda',
      rt60Model: { low: 0.80, mid: 0.68, high: 0.52 },
      proxyGeometry: {
        width: 26,
        depth: 34,
        height: 9,
        source: [0, 3, 4],
        seats: { front: [0, 7, 1.6], center: [0, 16, 1.6], back: [0, 30, 4.5] },
        wallRefl: 0.68,
        ceilRefl: 0.58,
        rearRefl: 0.62,
        floorRefl: 0.45,
        earlyGain: 0.62,
        lateBalance: [1.10, 1.00, 0.80]
      },
      wet: 0.16,
      dry: 0.96,
      wetLpFreq: 9600,
      subGain: 3.0,
      punchGain: 3.4,
      bodyGain: -0.8,
      vocalGain: 1.6,
      highGain: 0.8,
      airFreq: 19000,
      slapSec: 0.022,
      slapGain: 0.020,
      warmDrive: 0.36,
      warmMix: 0.20,
      makeup: 1.15,
      limiterThresh: -2.8,
      limiterRatio: 6.5,
      hapticBoost: 1.35,
      crowdWet: 0.20,
      crowdLp: 4000,
      ambience: 'zepp_haneda',
      stageStyle: 'livehouse',
      stageGlow: '236, 72, 153',
      stageGlow2: '56, 189, 248',
      stageColors: ['#0b0b16', '#1e1033', '#030308']
    },
    blue_note_tokyo: {
      name: '🎷 Blue Note Tokyo',
      shortName: 'Blue Note Tokyo',
      isRealVenue: true,
      seatLabels: { front: 'ステージ前テーブル', center: '中央テーブル', back: '後方テーブル' },
      desc: '1988年開業、南青山の本格ジャズクラブ。NY Blue Note を本店に持ち、約280席の近距離で演奏者の息遣いとウッドベースの胴鳴りを味わう、世界に名だたるライブハウス',
      evidenceFacts: '公式：1988年11月、東京・南青山に開業。N.Y. Blue Note を本店に持つジャズ・クラブ。公式フロアページにテーブル／カウンター席の構成を掲載。席数は約280席（メディア情報、公式の数値表記は未確認）。',
      modelNote: '開業年・立地・業態は公式の事実。席数は約280席（公式未確認）。残響時間RT60・室容積・実測インパルス応答は未公表のため、小規模クラブ規模に整合する仮定の代理ジオメトリ（幅14×奥行20×高4.2m）とモデルRT60（低0.62s／中0.52s／高0.40s）で近似しています。',
      sources: [
        { label: 'Blue Note Tokyo 公式 About', url: 'https://www.bluenote.co.jp/jp/about/' },
        { label: 'Blue Note Tokyo 公式 Floor', url: 'https://www.bluenote.co.jp/jp/floor/' }
      ],
      irProfile: 'blue_note_tokyo',
      rt60Model: { low: 0.62, mid: 0.52, high: 0.40 },
      proxyGeometry: {
        width: 14,
        depth: 20,
        height: 4.2,
        source: [0, 2, 2.2],
        seats: { front: [0, 5, 1.2], center: [0, 10, 1.2], back: [0, 17, 1.4] },
        wallRefl: 0.60,
        ceilRefl: 0.48,
        rearRefl: 0.55,
        floorRefl: 0.30,
        earlyGain: 0.55,
        lateBalance: [1.15, 1.00, 0.75]
      },
      wet: 0.14,
      dry: 0.97,
      wetLpFreq: 8800,
      subGain: 1.8,
      punchGain: 2.2,
      bodyGain: 0.4,
      vocalGain: 1.2,
      highGain: 0.0,
      airFreq: 15000,
      slapSec: 0.016,
      slapGain: 0.012,
      warmDrive: 0.18,
      warmMix: 0.10,
      makeup: 1.08,
      limiterThresh: -3.4,
      limiterRatio: 4.0,
      hapticBoost: 1.0,
      crowdWet: 0.14,
      crowdLp: 3000,
      ambience: 'blue_note_tokyo',
      stageStyle: 'club',
      stageGlow: '245, 158, 11',
      stageGlow2: '217, 70, 239',
      stageColors: ['#140d08', '#2a1a10', '#060403']
    }
  };

  // =====================================================================
  // 🔊 PAシステム（スピーカー）レイヤー (2026-12-30)
  //  会場（残響・反射・客席）とは別に、ステージ左右に吊られる PA（スピーカーシステム）の性格を選ぶ。
  //  値は各社の公開仕様（周波数レンジ・指向性・カーディオイド・自己給電など）と、ライブ音響の一般的な
  //  設計知見（ハウスカーブ＝低域が持ち上がり高域はゆるやかに落ちる／低域の持ち上げは 100〜125Hz より
  //  上に及ぶと低中域の明瞭度を損なう、等）から設計した「モデル」で、実機の測定データではない。
  //  dsp の値は会場パラメータへの加算（Mul は掛け算）。原音A/B（dspBypass）では適用されない。
  // =====================================================================
  const PA_SYSTEMS = {
    venue: {
      key: 'venue', name: '会場標準PA', icon: '🏟️', brand: '会場プリセット内蔵',
      sub: '会場ごとの実PAモデル',
      desc: '会場プリセットに内蔵された PA モデルのまま（Kアリーナ横浜は L-Acoustics K1/K2＋カーディオイド KS28 など、実在会場の公開導入事例に合わせています）。PA を選ばない場合はこれ。',
      facts: '各会場カードの evidenceFacts を参照。Kアリーナ横浜＝L-Acoustics K1/K2＋KS28、Zepp Haneda＝JBL ラインアレイ＋DiGiCo Quantum 338 など、会場ごとに公表された導入事例に基づきます。',
      modelNote: '追加の色付けなし（会場プリセットの EQ・低域・残響のみ）。',
      sources: [],
      dsp: {}
    },
    la_k2: {
      key: 'la_k2', name: 'L-Acoustics K2 / K1', icon: '✨', brand: 'L-Acoustics (フランス)',
      sub: 'ハイファイ・開放的・シルキーな高域',
      desc: 'ハイファイで開放的な音。抜けの良いシルキーな高域と、PANFLEX（70°/90°/110° 可変）で整えられた水平指向性が持ち味。低中域の濁りを薄く削り、高域の空気感と声の抜けを足す。',
      facts: 'K2 公式仕様：3ウェイ・アクティブ、使用帯域 35Hz〜20kHz、最大音圧 147dB、水平指向性は PANFLEX で 70°/110° 対称または 90° 非対称、垂直 10°、2×12インチ LF＋4×6.5インチ MF＋2×2インチ HF。K1 は大型アリーナ用の上位モデル。',
      modelNote: '帯域・指向性・最大音圧は公開仕様。周波数バランス（高域 +1.2dB、低中域 −0.5dB、声 +0.5dB など）は「ハイファイで開放的に聴こえる」という定評を、この DSP チェーン上で再現するためのモデル値です。',
      sources: [
        { label: 'L-Acoustics K2 公式製品ページ', url: 'https://www.l-acoustics.com/products/k2/' },
        { label: 'L-Acoustics K シリーズ', url: 'https://www.l-acoustics.com/loudspeakers/k-series/' }
      ],
      dsp: { sub: 0.2, punch: 0.3, body: -0.5, vocal: 0.5, high: 1.2, airMul: 1.03, width: 0.03, warmMul: 0.9, wetMul: 0.97 }
    },
    dbsl: {
      key: 'dbsl', name: 'd&b audiotechnik KSL / SL', icon: '🎯', brand: 'd&b audiotechnik (ドイツ)',
      sub: 'カーディオイド低域・低中域クリーン・制御された力強さ',
      desc: 'カーディオイド（ハート型指向性）のサブとローで、ステージへの回り込みを抑え、低中域がクリーン。低域は量ではなく「締まりとコントロール」で押すタイプ。低中域（200〜300Hz の濁り）を削り、キックの芯と声の明瞭度を立てる。',
      facts: 'KSL-SUB：3×15インチ（前方2＋後方1）でカーディオイド指向、36Hz〜105Hz（INFRA モード 33〜75Hz）。KSL8：LF 2×10＋2×8インチ、MF 8インチ、HF 2×1.4インチ、80° 分散、最大 145dB SPL。KSL-GSUB もカーディオイド。',
      modelNote: 'カーディオイド低域・帯域・最大音圧は公開仕様。DSP では低域の量感をやや抑えつつ 64/78Hz の締まりと 122Hz の芯を足し、200〜300Hz の低中域を −1.4dB 削るモデルにしています（会場への回り込みが少ない＝残響の低域成分も控えめ）。',
      sources: [
        { label: 'd&b audiotechnik SL-Series 公式', url: 'https://www.dbaudio.com/global/en/products/all/series/sl-series/' },
        { label: 'd&b KSL-SUB データシート (PDF)', url: 'https://www.dbaudio.com/assets/products/downloads/manuals-documentation/sl-series/dbaudio-datasheet-ksl-sub-1.1-en.pdf' },
        { label: 'd&b SL-Series ブローシュア (PDF)', url: 'https://www.dbaudio.com/assets/products/downloads/brochures/dbaudio-system-brochure-sl-series-ksl-en.pdf' }
      ],
      dsp: { sub: 0.7, punch: 0.9, body: -1.4, vocal: 0.6, high: 0.3, limThresh: -0.3, wetMul: 0.94 }
    },
    meyer: {
      key: 'meyer', name: 'Meyer Sound LEOPARD / UPJ', icon: '🔬', brand: 'Meyer Sound (アメリカ)',
      sub: '自己給電・リニア・位相整合が良い自然な音',
      desc: 'アンプ内蔵（自己給電）で、位相整合が良く自然。色付けが少なく、定位と透明感で聴かせるタイプ。低域の持ち上げは最小限、サチュレーション（暖色の歪み）も控えめにして、原音のままの繊細さを残す。',
      facts: 'LEOPARD：コンパクトなリニア・ラインアレイ、110° カバレッジ、優れた位相整合（phase coherence）と均一なカバレッジ、内蔵 3,900W Class D アンプ、2×9インチ ウーファー＋3インチ ツイーター、55Hz〜18kHz。UPJ は同社の自己給電ポイントソース。',
      modelNote: '自己給電・位相整合・帯域は公開仕様。DSP では低域・低中域の追加を最小限にし、サチュレーションを 0.85 倍、高域と声をわずかに足すだけの「素直な」モデルです。',
      sources: [
        { label: 'Meyer Sound LEOPARD データシート (PDF)', url: 'https://docs.meyersound.com/pdf/leopard_ds_e2.pdf' },
        { label: 'Meyer Sound LEOPARD 製品情報', url: 'https://www.sweetwater.com/store/detail/LEOPARD--meyer-sound-leopard-powered-line-array-speaker' }
      ],
      dsp: { sub: 0.1, punch: 0.2, vocal: 0.4, high: 0.4, airMul: 1.02, width: 0.02, warmMul: 0.85, driveMul: 0.9 }
    },
    clair: {
      key: 'clair', name: 'Clair Global Cohesion', icon: '🌍', brand: 'Clair Global / Cohesion (アメリカ)',
      sub: 'ツアー定番・パワフルでまとまり感',
      desc: '世界の巨大ツアーを支える Clair Global の Cohesion シリーズ。低域の押し出しと音圧があり、全帯域がひとつにまとまる「塊感」が持ち味。低域・パンチをしっかり足し、暖色の密度も少し上げて、ライブの圧を出す。',
      facts: 'Cohesion は Clair Global の Product 部門が設計・製造するツアー用システム。CO12：3ウェイ、42Hz〜16kHz（±3dB）、35Hz〜19kHz（−10dB）、最大 150dB SPL、LF 2×12インチ、MF 2×3.5インチ、HF 2×1.75インチ、80°×10°。CO10 は最大 147dB SPL。COHESION 118 サブは 8,500W。',
      modelNote: '帯域・最大音圧・構成は公開仕様。「パワフルでまとまり感」という評価を、低域 +0.8dB／パンチ +0.8dB／サブ倍音わずかに追加／メイクアップ 1.02 倍のモデルで表しています。',
      sources: [
        { label: 'Cohesion Audio 公式（全製品）', url: 'https://www.cohesionaudio.com/all-products' },
        { label: 'Cohesion CO12 仕様', url: 'https://www.cohesionaudio.com/products/co12' },
        { label: 'Clair Global Product（Cohesion）', url: 'https://www.clairglobal.com/product' }
      ],
      dsp: { sub: 0.8, punch: 0.8, body: -0.6, vocal: 0.5, high: 0.2, width: 0.02, warmMul: 1.15, makeupMul: 1.02, limThresh: -0.2, subHarm: 0.012 }
    },
    hall: {
      key: 'hall', name: 'ホール系（クラシック向け）', icon: '🎻', brand: 'コンサートホール用 PA',
      sub: 'サブ控えめ・中高域の解像感重視',
      desc: 'コンサートホールで使う控えめな PA。サブウーファーは最小限に抑え、中高域の解像感と弦・声の繊細なニュアンスを優先。低域の持ち上げを引き、残響の豊かさをそのまま聴かせる。',
      facts: 'コンサートホールの音楽再生では、客席の自然な残響（例：エルプフィルハーモニー実測 RT60 2.1〜2.6秒、ムジークフェライン約2.0秒）を活かすため、PA の低域は控えめにして中高域の解像感を優先するのが一般的です。',
      modelNote: 'DSP モデル値：サブ −1.8dB、パンチ −1.2dB、低中域 −0.4dB、声 +0.7dB、高域 +0.9dB、サブ倍音 −0.03、サチュレーション 0.65 倍、空気感の帯域を 1.05 倍に広げます。',
      sources: [
        { label: 'House curves for live sound（低域の持ち上げと高域のロールオフ）', url: 'https://bskapps.com/articles/live-sound-house-curves/' },
        { label: 'Tuning & Optimizing Large-Scale Concert Sound Systems (ProSoundWeb)', url: 'https://www.prosoundweb.com/tuning-optimizing-large-scale-concert-sound-systems/3/' }
      ],
      dsp: { sub: -1.8, punch: -1.2, body: -0.4, vocal: 0.7, high: 0.9, airMul: 1.05, width: 0.02, warmMul: 0.65, driveMul: 0.8, subHarm: -0.03, wetMul: 1.02, limThresh: 0.3, makeupMul: 0.99 }
    }
  };
  const PA_SYSTEM_ORDER = ['venue', 'la_k2', 'dbsl', 'meyer', 'clair', 'hall'];
  const PA_SYSTEM_KEY = 'sonic_galaxy_pa_system_v1';
  // 旧会場キー（音楽専用ホール8会場＋それ以前のドーム/アリーナ等）→ 新会場キーへの安全な自動読替
  const LEGACY_VENUE_ALIASES = {
    // 旧・音楽専用8会場
    suntory_hall: 'musikverein',
    opera_city: 'elbphilharmonie',
    muza_kawasaki: 'elbphilharmonie',
    geigeki_hall: 'royal_albert_hall',
    festival_hall: 'k_arena_yokohama',
    kitara: 'elbphilharmonie',
    garden_theater: 'k_arena_yokohama',
    // さらに以前の汎用会場キー
    tokyo_dome: 'sphere_vegas',
    vantelin_dome: 'sphere_vegas',
    ariake_arena: 'k_arena_yokohama',
    k_arena: 'k_arena_yokohama',
    hibiya_yaon: 'hollywood_bowl',
    livehouse: 'zepp_haneda',
    fes: 'red_rocks',
    drive: 'musikverein'
  };

  function resolveVenueKey(venueKey) {
    const mapped = LEGACY_VENUE_ALIASES[venueKey] || venueKey;
    return VENUES[mapped] ? mapped : DEFAULT_VENUE_KEY;
  }

  const SEAT_ICONS = { front: '🔥', center: '🎛️', back: '🔭', foh: '🎚️' };

  const SEAT_POSITIONS = {
    front: {
      label: '最前列',
      dryMult: 1.10,
      wetMult: 0.58,
      airMult: 1.12,
      subAdd: 1.3,
      vocalAdd: 1.1
    },
    center: {
      label: 'アリーナ中央',
      dryMult: 1.0,
      wetMult: 1.0,
      airMult: 1.0,
      subAdd: 0,
      vocalAdd: 0
    },
    back: {
      label: 'スタンド後方',
      dryMult: 0.78,
      wetMult: 1.46,
      airMult: 0.74,
      subAdd: -0.8,
      vocalAdd: -1.2
    },
    // 🎚️ FOH（ミックス席 / 2026-12-31）: 音響エンジニアが聴く位置。直接音は締まってクリア、初期反射は控えめ、
    // 低域は足しすぎず、残響は「会場の空気」ではなく定位が崩れない範囲に抑える（歓声などの演出は増やさない）。
    foh: {
      label: 'FOH（ミックス席）',
      dryMult: 1.05,
      wetMult: 0.82,
      airMult: 1.04,
      subAdd: 0.4,
      vocalAdd: 0.8
    }
  };

  function getSeatLabel(venueKey, seatKey) {
    const v = VENUES[resolveVenueKey(venueKey)] || VENUES[DEFAULT_VENUE_KEY];
    if (v.seatLabels && v.seatLabels[seatKey]) return v.seatLabels[seatKey];
    return (SEAT_POSITIONS[seatKey] || SEAT_POSITIONS.center).label;
  }

  // Full-Concert (~20-song) LIVE Setlist Presets (Main Set 17 + ENCORE 3)
  const LIVE_SETLIST_PRESETS = {
    yuuri: {
      title: '優里 Kアリーナ横浜・イメージセトリ (20曲)',
      artist: '優里',
      venue: 'k_arena_yokohama',
      main: [
        'ピーターパン', 'インフィニティ', '飛行船', 'シャッター', '夏音',
        'かごめ', 'レオ', 'かくれんぼ', '桜晴', 'ミズキリ',
        'クリスマスイブ', 'メリーゴーランド', '恋人じゃなくなった日', 'アストロノーツ',
        'ドライフラワー', 'ベテルギウス', 'ヒーローの居ない街'
      ],
      encore: ['ビリミリオン', 'カーテンコール', 'うぉ']
    },
    nogizaka: {
      title: '乃木坂46 日本武道館・イメージセトリ (20曲)',
      artist: '乃木坂46',
      venue: 'budokan',
      main: [
        'ガールズルール', '太陽ノック', '夏のFree&Easy', '裸足でSummer', 'ジコチューで行こう!',
        'おいでシャンプー', '制服のマネキン', 'インフルエンサー', '逃げ水', 'いつかできるから今日できる',
        'きっかけ', '君の名は希望', 'サヨナラの意味', 'シンクロニシティ', '帰り道は遠回りしたくなる',
        'Sing Out!', 'おひとりさま天国'
      ],
      encore: ['Monopoly', 'チートデイ', '乃木坂の詩']
    },
    novelbright: {
      title: 'Novelbright Zepp Haneda (TOKYO)・イメージセトリ (20曲)',
      artist: 'Novelbright',
      venue: 'zepp_haneda',
      main: [
        '開幕宣言', 'Sunny drop', ' seeker', 'Count on me', 'フェアリーテール',
        '愛とか恋とか', '雪の音', '夢花火', 'また明日', 'ツキミソウ',
        'ふたつの影', '夜空に咲く花', 'ハミングバード', '青春旗',
        'Awesome Life', '拝啓、親愛なる君へ', 'Walking with you'
      ].map((s) => s.trim()),
      encore: ['アイビー', 'Cantabile', 'Morning Light']
    },
    mrs: {
      title: 'Mrs. GREEN APPLE Kアリーナ横浜・イメージセトリ (20曲)',
      artist: 'Mrs. GREEN APPLE',
      venue: 'k_arena_yokohama',
      main: [
        'ダンスホール', '青と夏', 'ロマンチシズム', 'WanteD! WanteD!', 'StaRt',
        'インフェルノ', 'ライラック', 'コロンブス', 'Magic', 'ANTENNA',
        '点描の唄', 'Soranji', '春愁', 'ナハトムジーク', 'Dear',
        'ビターバカンス', 'ケセラセラ'
      ],
      encore: ['私は最強', '僕のこと', 'familie']
    },
    yoasobi: {
      title: 'YOASOBI ハリウッド・ボウル・イメージセトリ (20曲)',
      artist: 'YOASOBI',
      venue: 'hollywood_bowl',
      main: [
        '祝福', '夜に駆ける', '三原色', 'セブンティーン', 'ハルジオン',
        'もう少しだけ', 'たぶん', 'ハルカ', '優しい彗星', 'アンコール',
        'ツバメ', 'ラブレター', '大正浪漫', '怪物', '勇者',
        'Biri-Biri', '群青'
      ],
      encore: ['アイドル', 'UNDEAD', 'アドベンチャー']
    },
    yonezu: {
      title: '米津玄師 MSG Sphere ラスベガス・イメージセトリ (20曲)',
      artist: '米津玄師',
      venue: 'sphere_vegas',
      main: [
        'RED OUT', '感電', 'LOSER', 'ピースサイン', '春雷',
        'アイネクライネ', 'メトロノーム', '灰色と青', 'Flamingo', '馬と鹿',
        'パプリカ', 'Pale Blue', 'M八七', '地球儀', 'LADY',
        'Lemon', 'KICK BACK'
      ],
      encore: ['さよーならまたいつか!', '毎日', 'がらくた']
    },
    oor: {
      title: 'ONE OK ROCK レッドロックス・アンフィシアター・イメージセトリ (20曲)',
      artist: 'ONE OK ROCK',
      venue: 'red_rocks',
      main: [
        'Save Yourself', 'Taking Off', 'Deeper Deeper', 'Clock Strikes', 'Mighty Long Fall',
        'Cry out', 'Renegades', 'Neon', 'Vandalize', 'Heartache',
        'Wherever you are', 'Be the light', 'C.h.a.o.s.m.y.t.h.', 'Make It Out Alive',
        'Stand Out Fit In', 'The Beginning', 'We are'
      ],
      encore: ['Delusion:All', 'Wasted Nights', '完全感覚Dreamer']
    },
    taylor: {
      title: 'Taylor Swift ロイヤル・アルバート・ホール ERAS・イメージセトリ (20曲)',
      artist: 'Taylor Swift',
      venue: 'royal_albert_hall',
      main: [
        'Cruel Summer', 'Lover', 'You Belong With Me', 'Love Story', 'Fearless',
        'Enchanted', '22', 'We Are Never Ever Getting Back Together', 'All Too Well',
        'Blank Space', 'Style', 'Wildest Dreams', 'Delicate', 'Look What You Made Me Do',
        'cardigan', 'august', 'Anti-Hero'
      ],
      encore: ['Fortnight', 'Shake It Off', 'Karma']
    }
  };

  // -----------------------------
  // Application State
  // -----------------------------
  const state = {
    activeTab: 'galaxy',
    tracks: [],
    cache: new Map(),
    universeKey: 'allstar',
    mode: 'trace', // 'trace' | 'draw'
    autoAudition: false,
    selectedTrack: null,
    hoveredTrack: null,
    lastAuditionId: null,
    auditionTimer: null,

    // Search artist full-catalog expansion candidate
    expandCandidate: null,

    // Constellation One-Stroke Medley
    constellation: [], // array of track objects
    relaySeconds: 12,
    isMedleyPlaying: false,
    medleyIndex: -1,
    cometProgress: 0,

    // Era Time-Warp
    eraActive: false,
    eraMin: 1990,
    eraMax: 2026,
    eraYear: 2026,
    eraWindow: 2,
    eraAutoTimer: null,

    // Two-Artist Collision / Taiban
    collisionMode: false,
    taibanA: { name: '', tracks: [] },
    taibanB: { name: '', tracks: [] },
    taibanBridges: [],
    taibanStyle: 'clash',
    taibanSetlist: [],

    // Live Venue & Queue
    venue: DEFAULT_VENUE_KEY,
    seatPosition: 'center', // 'front' | 'center' | 'back'
    dspBypass: false, // true = clean flat direct bypass (A/B comparison)
    // 💥 迫力ブースト（2026-12-29）: 「あからさまな迫力・LIVE感」— natural(従来) / strong(既定) / insane(爆音)
    impactBoostEnabled: true,
    impactTier: 'strong',
    bgSafeMode: false, // true = direct non-WebAudio <audio> for aggressive Android OEMs
    ambienceEnabled: true, // 🌊 会場の空気感・ざわめき（LIVE感ブーストの一部として既定ON）
    penlightColor: 'auto',
    autoRelay: true,
    liveQueue: [],
    liveQueueTitle: '銀河のおすすめセットリスト',
    liveQueueIndex: -1,
    // 🔀 Queue Shuffle Play (Fisher-Yates; keeps the current track, shuffles the rest, OFF restores the original order)
    shuffleEnabled: false,
    shuffleBase: null, // original order (array of track refs) while shuffle is ON
    shuffleSig: null,  // signature of the track set the shuffle belongs to (auto-resets on queue replacement)

    // ===== LIVE MAX 完成形 (2026-12-29) =====
    // 1) Crossfade / seamless joins
    crossfadeEnabled: true,
    crossfadeSec: 4,
    xfLastTrackId: null,       // last track that already triggered a crossfade (guards double triggers)
    xfTriggered: false,
    // 2) Personal EQ + hearing correction (5 bands: 90Hz / 250Hz / 1kHz / 4kHz / 10kHz)
    personalEqEnabled: true,
    personalEqPreset: 'auto',
    personalEqBands: [0, 0, 0, 0, 0],
    hearingEnabled: false,
    hearingComp: [0, 0, 0, 0, 0],
    hearingTest: null,
    // 3) Head-orientation spatial audio
    headTrackEnabled: false,
    headState: { active: false, permission: 'unknown', yawDeg: 0, pan: 0, events: 0, baseAlpha: null },
    // 4) Lyrics (LRC / embedded)
    lyricsEnabled: true,
    lyricsAutoFetch: true,    // auto-fetch lyrics from LRCLIB for local tracks without embedded lyrics
    lyricsMap: {},            // trackId -> { lrc, source }
    lyricsTrackId: null,
    lyricsLines: [],
    lyricsSynced: false,
    lyricsIndex: -1,
    lyricsSource: 'none',
    lyricsFetch: { status: 'idle', query: '', trackId: null, candidates: [], candIdx: -1 },
    // 5) BPM analysis + auto DJ
    bpmAutoDjEnabled: true,
    bpmCache: new Map(),
    bpmState: { trackId: null, status: 'idle', bpm: null, confidence: 0 },
    bpmLastJump: null,
    // 6) Call / encore practice
    callPractice: { active: false, mode: 'call', bpm: 128, running: false, score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, total: 16, beat: 0, startAt: 0, intervalMs: 600, lastJudge: '', lastJudgeAt: 0 },
    // 7) Venue exterior ambience (entrance / goods / exit)
    exteriorAmbience: 'off',
    exteriorState: { phase: 'off', active: false, volume: 0.5 },
    // Extras
    outputProfile: 'auto',     // 'auto' | 'phone' | 'speaker' | 'headphone'
    reverbTrim: 0,             // -40 .. +40 (%)
    soundMonitor: { peakDb: null, rmsDb: null, clips: 0, lowShare: null, updatedAt: 0 },
    // 🤖 曲別フルオート (2026-12-29): every song is analysed and its quality / live settings are set automatically
    fullAutoEnabled: true,
    fullAutoManual: {},        // manual overrides (key -> true) while full-auto is ON
    fullAutoSensors: { head: 'pending', motion: 'pending', mic: 'pending' },
    fullAutoStarted: false,
    outputAuto: { detected: 'auto', reason: '', manual: false, at: 0 },
    songAuto: { trackId: null, trackName: '', ready: false, eq: null, reverbTrim: 0, reverbWhy: '', crossfadeSec: 4, bpm: null, chorus: null, penlightColor: null, appliedAt: 0 },
    fullAutoLog: [],

    // LIVE Experience Upgrades (Opening Blackout, Applause/Encore, Bass Haptics, Dual Penlight, Ticket Stubs)
    liveStagingEnabled: true,
    bassHapticsEnabled: false,
    bassHapticsState: { avg: 0.36, lastVibeAt: 0, count: 0 },
    // 🆕 2026-12-30 後半: ボーカル優先度(0=控えめ 1=標準 2=強め 3=最強) / 会場A/B聴き比べ / 自作セットリスト / 体感バイブの強さ
    vocalPriority: 1,
    venueAB: { a: 'k_arena_yokohama', b: 'elbphilharmonie', active: 'a' },
    // 🔊 PAシステム（スピーカー）レイヤー (2026-12-30): 会場とは別に選ぶ PA の性格。既定は会場標準（追加の色付けなし）
    paSystem: 'venue',
    paPrev: 'venue',
    customSetlists: [],
    sbDraft: [],
    sbEncoreCount: 2,
    hapticStrength: 2,
    setlistModeActive: false,
    setlistModeName: '',
    blackoutActive: false,
    blackoutOpId: 0,
    lastStagingEvent: null,
    stagingEventsCount: 0,
    dualPenlightOpen: false,
    dualLeftColor: '#38bdf8',
    dualRightColor: '#f43f5e',
    dualHudHidden: false,
    ticketStubs: [],
    activeTicketStub: null,
    activeTicketDataUrl: '',
    pendingFinaleOffer: null,

    // LIVE MAX 2026-12: sound quality + live immersion engines (all individually switchable)
    spatialAudioEnabled: true,   // A1 binaural seat localisation (crossfeed + ITD + seat air)
    subHarmEnabled: true,        // A2 sub-harmonic bass enhancer (audible harmonics of 20-40Hz)
    earlyRefEnabled: true,       // A3 seat-dependent early reflections
    bassMonoEnabled: true,       // sound quality: bass-mono M/S coherence
    autoLevelEnabled: true,      // sound quality: slow auto level optimisation (boost-only, never turns music down)
    songAutoTuneEnabled: true,   // C: per-song automatic tonal matching (EQ / low-end / air / reverb / limiter)
    // 🌍 WORLD-CLASS ENGINE (2026-12-31): 9 world-standard engines (all default ON, individually switchable)
    hiResEnabled: true,            // 1) hi-res / lossless native-rate playback + format readout
    spatial3dEnabled: true,        // 2) 360° binaural spatial audio (HRTF-like true-stereo convolution)
    spatial3dStrength: 0.8,        //    wet strength 0..1.2
    deviceCorrectEnabled: true,    // 3) device-specific correction EQ
    deviceProfile: null,           //    { key, label, bands, note, source:'auto'|'generic'|'manual', deviceLabel }
    loudnessNormalizeEnabled: true,// 4) LUFS loudness auto-normalise + dynamic-range management
    outputLimitAutoEnabled: true,  // 5) output-limit auto-detection (learned headroom per output profile)
    outputLimitAuto: null,         //    { profile, headroomDb, peak, updates, updatedAt }
    bassExtEnabled: true,          // 6) distortion-free bass extension
    linearPhaseEnabled: true,      // 7) linear-phase EQ (+4x oversampled saturation already in the chain)
    genreAutoEnabled: true,        // 8) genre / tempo / dynamics / loudness aware per-song presets
    cleanMode: false,            // 🧼 素の音（クリーン）モード（手動・保険。歪み系を全バイパス）
    cleanModeAuto: false,        // 曲の解析が「歪みが避けられない」と判定して自動でクリーンモードを選択中
    cleanManualOff: false,       // この曲で手動OFFにした（自動選択を抑止）
    songProfile: null,
    songProfileState: 'idle',
    songAnalysisTrackId: null,
    songAnalysisToken: 0,
    songProfileCache: new Map(),
    realtimeSongTune: null,
    chorusDetectEnabled: true,   // B5 chorus / peak detection auto staging
    chorusState: { count: 0, lastAt: 0, energyEma: 0, hot: 0, lastDropAt: 0 },
    motionPenlightEnabled: false, // B4 accelerometer penlight
    motionState: { active: false, x: 0.5, y: 0.5, energy: 0, lastAt: 0, permission: 'unknown', shakeCount: 0 },
    micSingEnabled: false,       // B6 sing along through venue reverb
    micState: { active: false, error: '' },
    countdownTarget: 0,          // B7 show start countdown (epoch ms)
    countdownRunning: false,
    countdownTimer: null,
    afterglowEnabled: true,      // B8 post-show afterglow mode
    afterglowActive: false,
    sessionLog: { startedAt: Date.now(), tracksPlayed: [], chorusCount: 0, venueKey: DEFAULT_VENUE_KEY, maxHeat: 0, venueSwitches: 0 },
    // 🎙️ LIVE音源モード / オリジナル⇄LIVE切替 (2026-12-29)
    liveSourceMode: 'auto',      // 'auto' | 'on' (常にLIVE音源として扱う) | 'off' (常に通常音源)
    liveSourceFlags: {},         // per-track manual override: { [trackId]: 'live' | 'studio' }
    versionLinks: {},            // manual original ⇄ LIVE pairing: { [trackId]: otherTrackId }

    // Background & Rendering Lifecycle
    isDocumentHidden: Boolean(document.hidden),
    rafId: null,

    // Audio Playback
    currentTrack: null,
    isPlaying: false,
    audioFallbackMode: false,
    playSeq: 0,
    ytFavoritesTracks: null,
    ytItunesCache: {},

    // Local Audio Library (device files via IndexedDB)
    localLibrary: [],
    localBlobUrls: new Map(),
    localDb: null,
    localDbAvailable: true,
    localImportBusy: false,
    pendingLocalReselectId: null,
    localPersisted: null,
    localStorageUsage: 0,
    localStorageQuota: 0,
    localMemBlobs: new Map(),
    localLibraryFilter: '',

    // Last global search (includes local library hits)
    lastSearch: { query: '', localHits: 0, itunesHits: 0, total: 0, netError: false },

    // Saved Holographic Tickets
    tickets: [],

    // Canvas Interaction
    pointer: { active: false, x: 0, y: 0, vx: 0 },
    stagePointer: { active: false, x: 0.5, y: 0.5, trail: [] },
    moodPulse: null, // { x, y, color, born }
    stageEffects: {
      flash: 0,
      shockwaves: [],
      particles: [],
      confetti: []
    }
  };

  // -----------------------------
  // DOM References
  // -----------------------------
  const $ = (id) => document.getElementById(id);

  const dom = {
    starCountBadge: $('starCountBadge'),
    globalSearchForm: $('globalSearchForm'),
    globalSearchInput: $('globalSearchInput'),
    rouletteBtn: $('rouletteBtn'),
    universeChips: $('universeChips'),
    artistExpandBanner: $('artistExpandBanner'),
    artistExpandText: $('artistExpandText'),
    artistExpandBtn: $('artistExpandBtn'),
    artistAutoSetlistBtn: $('artistAutoSetlistBtn'),

    // Galaxy
    modeTraceBtn: $('modeTraceBtn'),
    modeDrawBtn: $('modeDrawBtn'),
    autoAuditionBtn: $('autoAuditionBtn'),
    galaxyCanvas: $('galaxyCanvas'),
    galaxyHud: $('galaxyHud'),
    galaxyLoader: $('galaxyLoader'),
    galaxyLoaderText: $('galaxyLoaderText'),

    // Constellation
    constellationPanel: $('constellationPanel'),
    constellationSubtitle: $('constellationSubtitle'),
    constellationTrail: $('constellationTrail'),
    playConstellationBtn: $('playConstellationBtn'),
    sendConstellationToLiveBtn: $('sendConstellationToLiveBtn'),
    saveConstellationBtn: $('saveConstellationBtn'),
    clearConstellationBtn: $('clearConstellationBtn'),

    // Era
    eraReadout: $('eraReadout'),
    eraAutoBtn: $('eraAutoBtn'),
    eraResetBtn: $('eraResetBtn'),
    eraMinLabel: $('eraMinLabel'),
    eraMaxLabel: $('eraMaxLabel'),
    eraSlider: $('eraSlider'),
    eraMatchCount: $('eraMatchCount'),

    // Spotlight
    spotArt: $('spotArt'),
    spotMoodBadge: $('spotMoodBadge'),
    spotYearBadge: $('spotYearBadge'),
    spotTeamBadge: $('spotTeamBadge'),
    spotTitle: $('spotTitle'),
    spotArtist: $('spotArtist'),
    spotAlbum: $('spotAlbum'),
    spotPlayBtn: $('spotPlayBtn'),
    spotAddStarBtn: $('spotAddStarBtn'),
    spotLiveBtn: $('spotLiveBtn'),
    spotYtMusicLink: $('spotYtMusicLink'),
    spotYtLink: $('spotYtLink'),
    spotYtLiveLink: $('spotYtLiveLink'),

    nearbyListTitle: $('nearbyListTitle'),
    nearbyListCount: $('nearbyListCount'),
    nearbyTrackList: $('nearbyTrackList'),

    // Taiban
    taibanForm: $('taibanForm'),
    taibanInputA: $('taibanInputA'),
    taibanInputB: $('taibanInputB'),
    taibanCollideBtn: $('taibanCollideBtn'),
    matchupChips: $('matchupChips'),
    taibanResultWrap: $('taibanResultWrap'),
    taibanNameA: $('taibanNameA'),
    taibanCountA: $('taibanCountA'),
    taibanNameB: $('taibanNameB'),
    taibanCountB: $('taibanCountB'),
    taibanSyncScore: $('taibanSyncScore'),
    viewCollisionOnMapBtn: $('viewCollisionOnMapBtn'),
    bridgeList: $('bridgeList'),
    taibanStylePills: $('taibanStylePills'),
    taibanSetlistList: $('taibanSetlistList'),
    launchTaibanLiveBtn: $('launchTaibanLiveBtn'),
    saveTaibanTicketBtn: $('saveTaibanTicketBtn'),
    copyTaibanBtn: $('copyTaibanBtn'),

    // Live Stage
    stageCanvas: $('stageCanvas'),
    stageVenueBadge: $('stageVenueBadge'),
    dspStatusBadge: $('dspStatusBadge'),
    stageArt: $('stageArt'),
    stageTrackTitle: $('stageTrackTitle'),
    stageTrackArtist: $('stageTrackArtist'),
    stageProgressFill: $('stageProgressFill'),
    stageTimeCur: $('stageTimeCur'),
    stageTimeDur: $('stageTimeDur'),
    stagePrevBtn: $('stagePrevBtn'),
    stagePlayBtn: $('stagePlayBtn'),
    stageNextBtn: $('stageNextBtn'),
    stageAutoRelayBtn: $('stageAutoRelayBtn'),
    stageYtMusicBtn: $('stageYtMusicBtn'),
    venuePresetGrid: $('venuePresetGrid'),
    venueAcousticDesc: $('venueAcousticDesc'),
    venueAcousticSpecBox: $('venueAcousticSpecBox'),
    dspBypassToggleBtn: $('dspBypassToggleBtn'),
    dspBypassToggleLabel: $('dspBypassToggleLabel'),
    dspMasterSub: $('dspMasterSub'),
    bgReadyBadge: $('bgReadyBadge'),
    bgSafeBar: $('bgSafeBar'),
    bgSafeToggleBtn: $('bgSafeToggleBtn'),
    bgSafeToggleLabel: $('bgSafeToggleLabel'),
    bgSafeSub: $('bgSafeSub'),
    stageEncoreBanner: $('stageEncoreBanner'),
    stageEncoreBannerText: $('stageEncoreBannerText'),
    blackoutStartBtn: $('blackoutStartBtn'),
    openDualPenlightBtn: $('openDualPenlightBtn'),
    openTicketCardBtn: $('openTicketCardBtn'),
    liveStagingToggleBtn: $('liveStagingToggleBtn'),
    liveStagingToggleLabel: $('liveStagingToggleLabel'),
    bassHapticsToggleBtn: $('bassHapticsToggleBtn'),
    bassHapticsToggleLabel: $('bassHapticsToggleLabel'),
    seatPositionGroup: $('seatPositionGroup'),
    acousticMetricsReadout: $('acousticMetricsReadout'),
    dspQualityReadout: $('dspQualityReadout'),
    impactToggleBtn: $('impactToggleBtn'),
    impactTierBadge: $('impactTierBadge'),
    impactReadout: $('impactReadout'),
    impactPills: $('impactPills'),
    impactABBtn: $('impactABBtn'),
    stageImpactToggleBtn: $('stageImpactToggleBtn'),
    stageABBtn: $('stageABBtn'),
    // 🚗 ドライブモード (2026-12-29)
    stageDriveBtn: $('stageDriveBtn'),
    driveOverlay: $('driveOverlay'),
    driveTitle: $('driveTitle'),
    driveArtist: $('driveArtist'),
    driveMeta: $('driveMeta'),
    drivePlayBtn: $('drivePlayBtn'),
    drivePrevBtn: $('drivePrevBtn'),
    driveNextBtn: $('driveNextBtn'),
    driveTierBtn: $('driveTierBtn'),
    driveABBtn: $('driveABBtn'),
    driveVenueBtn: $('driveVenueBtn'),
    driveSeatBtn: $('driveSeatBtn'),
    driveCloseBtn: $('driveCloseBtn'),
    driveNote: $('driveNote'),
    driveViz: $('driveViz'),
    ambienceToggleBtn: $('ambienceToggleBtn'),
    ambienceToggleLabel: $('ambienceToggleLabel'),
    ambienceDesc: $('ambienceDesc'),
    penlightSwatches: $('penlightSwatches'),
    // LIVE MAX (2026-12) controls & overlays
    lmSpatialBtn: $('lmSpatialBtn'),
    lmSubHarmBtn: $('lmSubHarmBtn'),
    lmEarlyRefBtn: $('lmEarlyRefBtn'),
    lmBassMonoBtn: $('lmBassMonoBtn'),
    lmAutoLevelBtn: $('lmAutoLevelBtn'),
    lmSongAutoBtn: $('lmSongAutoBtn'),
    lmSongProfile: $('lmSongProfile'),
    lmHiResBtn: $('lmHiResBtn'),
    lmSpatial3dBtn: $('lmSpatial3dBtn'),
    lmDeviceEqBtn: $('lmDeviceEqBtn'),
    lmLoudnessBtn: $('lmLoudnessBtn'),
    lmBassExtBtn: $('lmBassExtBtn'),
    lmLinearPhaseBtn: $('lmLinearPhaseBtn'),
    lmOutLimitBtn: $('lmOutLimitBtn'),
    deviceProfileSelect: $('deviceProfileSelect'),
    worldEngineReadout: $('worldEngineReadout'),
    lmChorusBtn: $('lmChorusBtn'),
    lmMotionBtn: $('lmMotionBtn'),
    lmMicBtn: $('lmMicBtn'),
    lmAfterglowBtn: $('lmAfterglowBtn'),
    lmCountdownInput: $('lmCountdownInput'),
    lmCountdownSetBtn: $('lmCountdownSetBtn'),
    lmCountdownClearBtn: $('lmCountdownClearBtn'),
    lmCountdownDisplay: $('lmCountdownDisplay'),
    lmAfterglowOverlay: $('lmAfterglowOverlay'),
    lmAfterglowTitle: $('lmAfterglowTitle'),
    lmAfterglowStats: $('lmAfterglowStats'),
    lmAfterglowCloseBtn: $('lmAfterglowCloseBtn'),
    lmAfterglowAgainBtn: $('lmAfterglowAgainBtn'),
    lmAfterglowTicketBtn: $('lmAfterglowTicketBtn'),
    liveQueueTitle: $('liveQueueTitle'),
    liveQueueSubtitle: $('liveQueueSubtitle'),
    liveQueueList: $('liveQueueList'),
    saveCurrentQueueBtn: $('saveCurrentQueueBtn'),
    queueShuffleBtn: $('queueShuffleBtn'),
    stageShuffleBtn: $('stageShuffleBtn'),
    stageShuffleBadge: $('stageShuffleBadge'),
    miniShuffleBtn: $('miniShuffleBtn'),
    liveSetlistPresets: $('liveSetlistPresets'),
    shuffleFavoritesSetlistBtn: $('shuffleFavoritesSetlistBtn'),
    setlistArtistInput: $('setlistArtistInput'),
    autoGenSetlistBtn: $('autoGenSetlistBtn'),
    liveFansSearchLink: $('liveFansSearchLink'),
    setlistFmSearchLink: $('setlistFmSearchLink'),
    xSetlistSearchLink: $('xSetlistSearchLink'),
    setlistPasteInput: $('setlistPasteInput'),
    importSetlistBtn: $('importSetlistBtn'),
    clearPasteBtn: $('clearPasteBtn'),
    importStatusText: $('importStatusText'),

    // Local Audio Library
    localLibraryCount: $('localLibraryCount'),
    localImportFilesBtn: $('localImportFilesBtn'),
    localImportFolderBtn: $('localImportFolderBtn'),
    localFileInput: $('localFileInput'),
    localFolderInput: $('localFolderInput'),
    localImportStatus: $('localImportStatus'),
    localLibraryToolbar: $('localLibraryToolbar'),
    localLibraryList: $('localLibraryList'),
    localLibraryFilterRow: $('localLibraryFilterRow'),
    localLibraryFilterInput: $('localLibraryFilterInput'),
    localLibraryFilterCount: $('localLibraryFilterCount'),
    localAddAllToQueueBtn: $('localAddAllToQueueBtn'),
    localPlayAllBtn: $('localPlayAllBtn'),
    localShuffleAllBtn: $('localShuffleAllBtn'),
    localShuffleFilteredBtn: $('localShuffleFilteredBtn'),
    localConstellationBtn: $('localConstellationBtn'),
    localGalaxyBtn: $('localGalaxyBtn'),
    localClearLibraryBtn: $('localClearLibraryBtn'),
    localStorageStatus: $('localStorageStatus'),
    localPersistBtn: $('localPersistBtn'),
    localExportBackupBtn: $('localExportBackupBtn'),
    localImportBackupBtn: $('localImportBackupBtn'),
    localBackupInput: $('localBackupInput'),
    localQuotaWarning: $('localQuotaWarning'),
    localQuotaWarningText: $('localQuotaWarningText'),
    localRetrySaveBtn: $('localRetrySaveBtn'),
    localDismissWarningBtn: $('localDismissWarningBtn'),
    stageProgressBar: document.querySelector('.stage-progress-bar'),
    miniProgressBar: document.querySelector('.mini-progress-bar'),
    stageProgressThumb: $('stageProgressThumb'),

    // Tickets
    mintNowTicketBtn: $('mintNowTicketBtn'),
    mintTicketCardFromTabBtn: $('mintTicketCardFromTabBtn'),
    stubCountBadge: $('stubCountBadge'),
    ticketStubsContainer: $('ticketStubsContainer'),
    ticketsContainer: $('ticketsContainer'),
    ticketCountBadge: $('ticketCountBadge'),

    // Mini Player
    miniPlayer: $('miniPlayer'),
    miniProgressFill: $('miniProgressFill'),
    miniArt: $('miniArt'),
    miniOpenLiveArea: $('miniOpenLiveArea'),
    miniTitle: $('miniTitle'),
    miniArtist: $('miniArtist'),
    miniPlayBtn: $('miniPlayBtn'),
    miniNextBtn: $('miniNextBtn'),
    miniStageBtn: $('miniStageBtn'),

    // Overlays & Modals
    liveBlackoutOverlay: $('liveBlackoutOverlay'),
    blackoutVenueLabel: $('blackoutVenueLabel'),
    blackoutPhaseTitle: $('blackoutPhaseTitle'),
    blackoutPhaseSub: $('blackoutPhaseSub'),
    blackoutTrackPreview: $('blackoutTrackPreview'),
    blackoutTrackName: $('blackoutTrackName'),
    blackoutTrackArtist: $('blackoutTrackArtist'),
    blackoutSkipBtn: $('blackoutSkipBtn'),

    dualPenlightOverlay: $('dualPenlightOverlay'),
    dualPenlightCanvas: $('dualPenlightCanvas'),
    dualPenlightTopHud: $('dualPenlightTopHud'),
    dualPenlightBottomHud: $('dualPenlightBottomHud'),
    dpVenueBadge: $('dpVenueBadge'),
    dpTrackTitle: $('dpTrackTitle'),
    dpTrackArtist: $('dpTrackArtist'),
    dpHideHudBtn: $('dpHideHudBtn'),
    dpCloseBtn: $('dpCloseBtn'),
    dpRestoreHudBtn: $('dpRestoreHudBtn'),
    dpPresetsRow: $('dpPresetsRow'),
    dpLeftSwatches: $('dpLeftSwatches'),
    dpRightSwatches: $('dpRightSwatches'),
    dualLeftColorPicker: $('dualLeftColorPicker'),
    dualRightColorPicker: $('dualRightColorPicker'),
    dpPrevBtn: $('dpPrevBtn'),
    dpPlayBtn: $('dpPlayBtn'),
    dpNextBtn: $('dpNextBtn'),
    dpCheerBtn: $('dpCheerBtn'),
    dpVibeBtn: $('dpVibeBtn'),

    ticketCardModal: $('ticketCardModal'),
    ticketModalBackdrop: $('ticketModalBackdrop'),
    ticketModalBadge: $('ticketModalBadge'),
    ticketModalHeading: $('ticketModalHeading'),
    closeTicketCardModalBtn: $('closeTicketCardModalBtn'),
    ticketCardPreviewImg: $('ticketCardPreviewImg'),
    ticketModalMeta: $('ticketModalMeta'),
    downloadTicketPngBtn: $('downloadTicketPngBtn'),
    saveTicketStubBtn: $('saveTicketStubBtn'),

    // LIVE MAX FINAL (2026-12-29)
    lmCrossfadeBtn: $('lmCrossfadeBtn'),
    lmCrossfadeSec: $('lmCrossfadeSec'),
    lmCrossfadeSecVal: $('lmCrossfadeSecVal'),
    lmBpmDjBtn: $('lmBpmDjBtn'),
    lmBpmReadout: $('lmBpmReadout'),
    lmPeqBtn: $('lmPeqBtn'),
    peqPresetPills: $('peqPresetPills'),
    peqSliders: [0, 1, 2, 3, 4].map((i) => $('peqSlider' + i)),
    peqValues: [0, 1, 2, 3, 4].map((i) => $('peqValue' + i)),
    peqResetBtn: $('peqResetBtn'),
    lmHearingBtn: $('lmHearingBtn'),
    hearingTestBtn: $('hearingTestBtn'),
    hearingTestStatus: $('hearingTestStatus'),
    hearingResetBtn: $('hearingResetBtn'),
    lmHeadTrackBtn: $('lmHeadTrackBtn'),
    lmHeadReadout: $('lmHeadReadout'),
    lmLyricsBtn: $('lmLyricsBtn'),
    lyricsCard: $('lyricsCard'),
    lyricsDisplay: $('lyricsDisplay'),
    lyricsEmpty: $('lyricsEmpty'),
    lyricsLoadBtn: $('lyricsLoadBtn'),
    lyricsFileInput: $('lyricsFileInput'),
    lyricsClearBtn: $('lyricsClearBtn'),
    lyricsNowPlaying: $('lyricsNowPlaying'),
    lyricsAutoBtn: $('lyricsAutoBtn'),
    lyricsRefetchBtn: $('lyricsRefetchBtn'),
    lyricsWrongBtn: $('lyricsWrongBtn'),
    lyricsFetchStatus: $('lyricsFetchStatus'),
    lyricsOffsetMinus: $('lyricsOffsetMinus'),
    lyricsOffsetPlus: $('lyricsOffsetPlus'),
    lyricsOffsetVal: $('lyricsOffsetVal'),
    lmExteriorBtn: $('lmExteriorBtn'),
    lmExtPhasePills: $('lmExtPhasePills'),
    lmExtVolume: $('lmExtVolume'),
    lmExtVolumeVal: $('lmExtVolumeVal'),
    lmExteriorReadout: $('lmExteriorReadout'),
    lmOutputProfilePills: $('lmOutputProfilePills'),
    lmOutputGuardNote: $('lmOutputGuardNote'),
    lmReverbTrim: $('lmReverbTrim'),
    lmReverbTrimVal: $('lmReverbTrimVal'),
    lmMonitorReadout: $('lmMonitorReadout'),
    lmMonitorBar: $('lmMonitorBar'),
    lmMonitorToggleBtn: $('lmMonitorToggleBtn'),
    // 🎙️ LIVE音源モード (2026-12-29)
    liveSourceCard: $('liveSourceCard'),
    liveSourceModePills: $('liveSourceModePills'),
    liveSourceReadout: $('liveSourceReadout'),
    liveSourceTrackBtn: $('liveSourceTrackBtn'),
    versionPairReadout: $('versionPairReadout'),
    versionSwitchBtn: $('versionSwitchBtn'),
    livePairSelect: $('livePairSelect'),
    livePairSetBtn: $('livePairSetBtn'),
    livePairClearBtn: $('livePairClearBtn'),
    // 🤖 曲別フルオート (2026-12-29)
    fullAutoCard: $('fullAutoCard'),
    faMasterBtn: $('faMasterBtn'),
    faResetManualBtn: $('faResetManualBtn'),
    faSensorBtn: $('faSensorBtn'),
    faMicBtn: $('faMicBtn'),
    faStatus: $('faStatus'),
    faNowTrack: $('faNowTrack'),
    faChips: $('faChips'),
    faManualNote: $('faManualNote'),
    lmCallPracticeBtn: $('lmCallPracticeBtn'),
    lmCallPracticeReadout: $('lmCallPracticeReadout'),
    callPracticeOverlay: $('callPracticeOverlay'),
    cpModeCall: $('cpModeCall'),
    cpModeEncore: $('cpModeEncore'),
    cpBpmRange: $('cpBpmRange'),
    cpBpmValue: $('cpBpmValue'),
    cpStartBtn: $('cpStartBtn'),
    cpHitBtn: $('cpHitBtn'),
    cpCloseBtn: $('cpCloseBtn'),
    cpScore: $('cpScore'),
    cpCombo: $('cpCombo'),
    cpJudge: $('cpJudge'),
    cpProgress: $('cpProgress'),
    cpProgressFill: $('cpProgressFill'),
    cpResult: $('cpResult'),
    toast: $('toast')
  };

  // -----------------------------
  // Utility Helpers
  // -----------------------------
  let toastTimer = null;
  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2500);
  }

  function vibrate(ms = 14) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function clamp(v, min, max) {
    // NaN/undefined must never leak into an audio parameter or a CSS value (NaN would poison every
    // downstream sum and could silence or glitch the DSP chain).
    if (v === null || v === undefined || Number.isNaN(Number(v))) return min;
    return Math.max(min, Math.min(max, v));
  }
  // Finite-number guard used for audio parameter math (NaN/Infinity → safe fallback)
  function fin(v, fallback = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function buildExternalLinks(track) {
    const q = encodeURIComponent(`${track.artistName} ${track.trackName}`);
    if (track && track.videoId) {
      const vid = encodeURIComponent(track.videoId);
      const listParam = track.playlistId ? `&list=${encodeURIComponent(track.playlistId)}` : '';
      const webYtm = `https://music.youtube.com/watch?v=${vid}${listParam}`;
      const isAndroid = /Android/i.test(navigator.userAgent || '');
      const androidIntent = `intent://music.youtube.com/watch?v=${vid}${listParam}#Intent;scheme=https;package=com.google.android.apps.youtube.music;S.browser_fallback_url=${encodeURIComponent(webYtm)};end`;
      return {
        isDirect: true,
        ytMusic: isAndroid ? androidIntent : webYtm,
        ytMusicWeb: webYtm,
        youtube: `https://www.youtube.com/watch?v=${vid}${listParam}`,
        ytLive: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${track.artistName} ${track.trackName} LIVE`)}`
      };
    }
    return {
      isDirect: false,
      ytMusic: `https://music.youtube.com/search?q=${q}`,
      ytMusicWeb: `https://music.youtube.com/search?q=${q}`,
      youtube: `https://www.youtube.com/results?search_query=${q}`,
      ytLive: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${track.artistName} ${track.trackName} LIVE`)}`
    };
  }

  // -----------------------------
  // Imported YouTube Music Favorites Playlist & Lazy iTunes Matching
  // -----------------------------
  const YT_ITUNES_CACHE_KEY = 'sonic_galaxy_yt_itunes_cache_v1';
  const BG_SAFE_MODE_KEY = 'sonic_galaxy_bg_safe_v1';
  const LIVE_STAGING_KEY = 'sonic_galaxy_live_staging_v1';
  const BASS_HAPTICS_KEY = 'sonic_galaxy_bass_haptics_v1';
  const VOCAL_PRIORITY_KEY = 'sonic_galaxy_vocal_priority_v1';
  const VENUE_AB_KEY = 'sonic_galaxy_venue_ab_v1';
  const CUSTOM_SETLISTS_KEY = 'sonic_galaxy_custom_setlists_v1';
  const HAPTIC_STRENGTH_KEY = 'sonic_galaxy_haptic_strength_v1';
  const DUAL_PENLIGHT_KEY = 'sonic_galaxy_dual_penlight_v1';
  const CLEAN_MODE_KEY = 'sonic_galaxy_clean_mode_v1';
  const TICKET_STUBS_KEY = 'sonic_galaxy_ticket_stubs_v1';
  const pendingYtMatchPromises = new Map();
  const prefetchQueueItems = [];
  const prefetchQueuedVids = new Set();
  let activePrefetchWorkers = 0;
  const MAX_PREFETCH_CONCURRENCY = 2;

  function loadPersistedPreferences() {
    try {
      state.bgSafeMode = localStorage.getItem(BG_SAFE_MODE_KEY) === '1';
    } catch (_) {}
    try {
      const st = localStorage.getItem(LIVE_STAGING_KEY);
      state.liveStagingEnabled = st === null ? true : st === '1';
    } catch (_) {}
    try {
      state.bassHapticsEnabled = localStorage.getItem(BASS_HAPTICS_KEY) === '1';
    } catch (_) {}
    try { const vp = localStorage.getItem(VOCAL_PRIORITY_KEY); if (vp !== null) state.vocalPriority = clamp(Math.round(Number(vp)) || 0, 0, 3); } catch (_) {}
    try {
      const ab = JSON.parse(localStorage.getItem(VENUE_AB_KEY) || 'null');
      if (ab && ab.a && ab.b) state.venueAB = { a: resolveVenueKey(ab.a), b: resolveVenueKey(ab.b), active: ab.active === 'b' ? 'b' : 'a' };
    } catch (_) {}
    try {
      const pa = localStorage.getItem(PA_SYSTEM_KEY);
      if (pa && PA_SYSTEMS[pa]) { state.paSystem = pa; state.paPrev = pa; }
    } catch (_) {}
    try { const cs = JSON.parse(localStorage.getItem(CUSTOM_SETLISTS_KEY) || 'null'); if (Array.isArray(cs)) state.customSetlists = cs; } catch (_) {}
    try { const hs = localStorage.getItem(HAPTIC_STRENGTH_KEY); if (hs !== null) state.hapticStrength = clamp(Math.round(Number(hs)) || 2, 1, 3); } catch (_) {}
    try { state.cleanMode = localStorage.getItem(CLEAN_MODE_KEY) === '1'; } catch (_) {}
    try {
      const dp = JSON.parse(localStorage.getItem(DUAL_PENLIGHT_KEY) || 'null');
      if (dp && typeof dp === 'object') {
        if (typeof dp.left === 'string' && /^#[0-9a-f]{6}$/i.test(dp.left)) state.dualLeftColor = dp.left;
        if (typeof dp.right === 'string' && /^#[0-9a-f]{6}$/i.test(dp.right)) state.dualRightColor = dp.right;
      }
    } catch (_) {}
  }
  loadPersistedPreferences();

  function loadYtItunesCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(YT_ITUNES_CACHE_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function saveYtItunesCache() {
    try {
      localStorage.setItem(YT_ITUNES_CACHE_KEY, JSON.stringify(state.ytItunesCache));
    } catch (_) {}
  }

  state.ytItunesCache = loadYtItunesCache();

  function hydrateTrackFromCache(track) {
    if (!track || track.source !== 'yt_favorites' || !track.videoId) return Boolean(track && track.previewUrl);
    if (track.previewUrl) {
      track.itunesMatchState = 'matched';
      return true;
    }
    const cached = state.ytItunesCache[track.videoId];
    if (!cached) return false;
    track.itunesMatchState = cached.status;
    if (cached.status === 'matched' && cached.previewUrl) {
      track.previewUrl = cached.previewUrl;
      if (cached.year) track.year = cached.year;
      if (cached.collectionName) track.collectionName = cached.collectionName;
      if (cached.artistId) track.artistId = cached.artistId;
      if (cached.genre) track.genre = cached.genre;
      return true;
    }
    return false;
  }

  function parseDurationToMs(durStr) {
    if (!durStr) return 225000;
    const parts = String(durStr).split(':').map((n) => parseInt(n, 10));
    if (parts.some((n) => !isFinite(n))) return 225000;
    if (parts.length === 2) return (parts[0] * 60 + parts[1]) * 1000;
    if (parts.length === 3) return (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
    return 225000;
  }

  function inferYearFromYtItem(item) {
    const txt = `${item.t || ''} ${item.al || ''}`;
    const m = txt.match(/\b(19[89]\d|20[0-2]\d)\b/);
    if (m) {
      const y = parseInt(m[1], 10);
      if (y >= 1980 && y <= 2026) return y;
    }
    // Stable year bucket for era slider distribution until iTunes match refines it
    return 2021 + Math.floor(hashStr(`yr:${item.v}`) * 6);
  }

  function getYtFavoritesTracks() {
    if (state.ytFavoritesTracks) return state.ytFavoritesTracks;
    const rawList = Array.isArray(window.SONIC_YT_FAVORITES) ? window.SONIC_YT_FAVORITES : [];
    const meta = window.SONIC_YT_FAVORITES_META || {};
    const playlistId = meta.playlistId || 'PLMFton6JKKIsIs-4am8x28Y1H3rShFBhg';

    const tracks = rawList.map((item, idx) => {
      const durMs = parseDurationToMs(item.d);
      const cached = state.ytItunesCache[item.v];
      const pseudoRaw = {
        trackId: `ytf_${item.v}`,
        trackName: item.t,
        artistName: item.a || 'YouTube Music',
        collectionName: item.al || 'YouTube Music お気に入り',
        primaryGenreName: 'J-Pop',
        trackTimeMillis: durMs
      };
      const mood = computeMoodCoords(pseudoRaw);
      const year = (cached && cached.year) ? cached.year : inferYearFromYtItem(item);
      return {
        id: `ytf_${item.v}`,
        source: 'yt_favorites',
        videoId: item.v,
        playlistId,
        playlistOrder: idx,
        artistId: (cached && cached.artistId) || null,
        artistName: item.a || 'YouTube Music',
        trackName: item.t,
        collectionName: (cached && cached.collectionName) || item.al || 'YouTube Music お気に入り',
        genre: (cached && cached.genre) || 'YT Music',
        year,
        previewUrl: (cached && cached.status === 'matched' && cached.previewUrl) ? cached.previewUrl : '',
        itunesMatchState: cached ? cached.status : 'idle', // 'idle' | 'matching' | 'matched' | 'none'
        artwork: `https://i.ytimg.com/vi/${item.v}/hqdefault.jpg`,
        durationMs: durMs,
        durationText: item.d || '',
        x: mood.x,
        y: mood.y,
        moodLabel: mood.moodLabel,
        moodKey: mood.moodKey,
        color: mood.color,
        baseColor: mood.color,
        team: null,
        twinkleOffset: hashStr(item.v) * Math.PI * 2,
        size: 4.5 + hashStr(`s:${item.v}`) * 2.8
      };
    });

    state.ytFavoritesTracks = tracks;
    return tracks;
  }

  function isLikelyYtExclusivePerformance(title, artist) {
    const combined = `${title || ''} ${artist || ''}`;
    return /covered by|\(cover\)|【.*カバー|歌ってみた|in session|歌詞付|弾き語り|zepp tour|live at|pop yours|한글자막|k\.?\s*bonita|avex youth|꼬르륵/i.test(combined);
  }

  function cleanYtTitleForItunes(title) {
    let s = String(title || '').trim();
    // Extract Japanese quoted title if wrapped like 『...』 or 「...」
    const quoted = s.match(/[『「]([^』」]{2,60})[』」]/);
    if (quoted && quoted[1]) {
      const inner = quoted[1].split('/')[0].trim();
      if (inner.length >= 2) s = inner;
    }
    return s
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/【[^】]*】/g, ' ')
      .replace(/[\(（][^\)）]*(official|music video|mv|lyric|lyrics|audio|live|short|ver\.?|re-recorded|from the first take|cover)[^\)）]*[\)）]/gi, ' ')
      .replace(/[-–—]\s*(official\s*music\s*video|mv|lyrics?|オーケストラアレンジver\.?|acoustic\s*ver\.?)\s*$/i, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function lazyResolveYtTrackPreview(track) {
    if (!track || track.source !== 'yt_favorites' || !track.videoId) {
      return Boolean(track && track.previewUrl);
    }
    if (track.previewUrl) {
      track.itunesMatchState = 'matched';
      return true;
    }
    const vid = track.videoId;
    const cached = state.ytItunesCache[vid];
    if (cached) {
      track.itunesMatchState = cached.status;
      if (cached.status === 'matched' && cached.previewUrl) {
        track.previewUrl = cached.previewUrl;
        if (cached.year) track.year = cached.year;
        if (cached.collectionName) track.collectionName = cached.collectionName;
        if (cached.artistId) track.artistId = cached.artistId;
        if (cached.genre) track.genre = cached.genre;
        return true;
      }
      return false;
    }

    if (pendingYtMatchPromises.has(vid)) {
      return pendingYtMatchPromises.get(vid);
    }

    const job = (async () => {
      track.itunesMatchState = 'matching';
      // Preserve YouTube-exclusive covers/live uploads honestly without matching someone else's studio recording
      if (isLikelyYtExclusivePerformance(track.trackName, track.artistName)) {
        state.ytItunesCache[vid] = { status: 'none', ts: Date.now() };
        track.itunesMatchState = 'none';
        saveYtItunesCache();
        return false;
      }

      const cleanTitle = cleanYtTitleForItunes(track.trackName);
      const cleanArtist = String(track.artistName || '')
        .replace(/\s*-\s*Topic$/i, '')
        .replace(/\s*Official(\s*Channel)?$/i, '')
        .trim();

      const norm = (str) => String(str || '')
        .toLowerCase()
        .replace(/[\s　「」『』()（）\[\]【】・'"’.,!！?？\-–—〜~]/g, '');

      const nTitle = norm(cleanTitle);
      const nArtist = norm(cleanArtist);

      const pickMatch = (rawList) => {
        const candidates = rawList.map((r) => normalizeTrack(r)).filter((t) => t && t.previewUrl);
        let best = null;
        let bestScore = -1;
        for (const c of candidates) {
          const ct = norm(c.trackName);
          const ca = norm(c.artistName);
          if (!ct || !ca) continue;
          const artistOk = nArtist && (ca === nArtist || ca.includes(nArtist) || nArtist.includes(ca));
          if (!artistOk) continue;
          let score = 0;
          if (ct === nTitle) score += 8;
          else if (nTitle.length >= 2 && (ct.includes(nTitle) || nTitle.includes(ct))) score += 4;
          if (score === 0) continue;
          score += 5;
          if (score > bestScore) {
            bestScore = score;
            best = c;
          }
        }
        return best;
      };

      try {
        const q1 = `${cleanArtist} ${cleanTitle}`.trim();
        let hit = pickMatch(await fetchItunesSearch(q1, 8));
        if (!hit && cleanTitle && cleanTitle !== track.trackName) {
          hit = pickMatch(await fetchItunesSearch(`${cleanArtist} ${track.trackName}`, 8));
        }
        if (hit && hit.previewUrl) {
          const entry = {
            status: 'matched',
            previewUrl: hit.previewUrl,
            year: hit.year,
            collectionName: hit.collectionName,
            artistId: hit.artistId,
            genre: hit.genre,
            ts: Date.now()
          };
          state.ytItunesCache[vid] = entry;
          saveYtItunesCache();
          // Update canonical track object and any clones sharing this videoId
          const applyTo = (t) => {
            if (t && t.videoId === vid) {
              t.previewUrl = hit.previewUrl;
              t.itunesMatchState = 'matched';
              if (hit.year) t.year = hit.year;
              if (hit.collectionName) t.collectionName = hit.collectionName;
              if (hit.artistId) t.artistId = hit.artistId;
              if (hit.genre) t.genre = hit.genre;
            }
          };
          applyTo(track);
          (state.ytFavoritesTracks || []).forEach(applyTo);
          state.tracks.forEach(applyTo);
          state.liveQueue.forEach(applyTo);
          state.constellation.forEach(applyTo);
          return true;
        }
      } catch (_) {
        // Transient network error or timeout: do NOT poison localStorage cache as 'none'
        const resetIdle = (t) => {
          if (t && t.videoId === vid && t.itunesMatchState === 'matching') t.itunesMatchState = 'idle';
        };
        resetIdle(track);
        (state.ytFavoritesTracks || []).forEach(resetIdle);
        state.tracks.forEach(resetIdle);
        state.liveQueue.forEach(resetIdle);
        state.constellation.forEach(resetIdle);
        return false;
      }

      state.ytItunesCache[vid] = { status: 'none', ts: Date.now() };
      saveYtItunesCache();
      const markNone = (t) => {
        if (t && t.videoId === vid) t.itunesMatchState = 'none';
      };
      markNone(track);
      (state.ytFavoritesTracks || []).forEach(markNone);
      state.tracks.forEach(markNone);
      state.liveQueue.forEach(markNone);
      state.constellation.forEach(markNone);
      return false;
    })().finally(() => {
      pendingYtMatchPromises.delete(vid);
    });

    pendingYtMatchPromises.set(vid, job);
    return job;
  }

  function pumpPrefetchWorkers() {
    while (activePrefetchWorkers < MAX_PREFETCH_CONCURRENCY && prefetchQueueItems.length > 0) {
      const track = prefetchQueueItems.shift();
      if (!track || !track.videoId) continue;
      if (hydrateTrackFromCache(track) || track.itunesMatchState === 'none') {
        prefetchQueuedVids.delete(track.videoId);
        continue;
      }
      activePrefetchWorkers += 1;
      lazyResolveYtTrackPreview(track)
        .then(() => {
          if (!state.isDocumentHidden && state.activeTab === 'live') renderLiveQueue();
          if (typeof audioEngine !== 'undefined' && audioEngine) audioEngine.publishDebugState();
        })
        .catch(() => {})
        .finally(() => {
          activePrefetchWorkers -= 1;
          prefetchQueuedVids.delete(track.videoId);
          pumpPrefetchWorkers();
        });
    }
  }

  function prefetchUpcomingYtTracks(list, startIndex, count = 4) {
    if (!Array.isArray(list) || !list.length) return;
    const safeStart = isFinite(startIndex) ? startIndex : -1;
    const targetLookahead = clamp(count, 3, 5);
    const scanLimit = Math.min(list.length, targetLookahead + 4);
    let scheduled = 0;
    for (let step = 1; step <= scanLimit && scheduled < targetLookahead; step++) {
      const idx = (safeStart + step + list.length) % list.length;
      const t = list[idx];
      if (!t || t.source !== 'yt_favorites' || !t.videoId) continue;
      if (hydrateTrackFromCache(t)) continue;
      if (t.itunesMatchState === 'none') continue;
      if (prefetchQueuedVids.has(t.videoId) || pendingYtMatchPromises.has(t.videoId)) {
        scheduled += 1;
        continue;
      }
      prefetchQueuedVids.add(t.videoId);
      prefetchQueueItems.push(t);
      scheduled += 1;
    }
    pumpPrefetchWorkers();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // -----------------------------
  // Smart Emotion Coordinate Mapper
  // -----------------------------
  function computeMoodCoords(raw) {
    const text = `${raw.trackName || ''} ${raw.collectionName || ''} ${raw.primaryGenreName || ''}`.toLowerCase();
    const genre = (raw.primaryGenreName || '').toLowerCase();
    const seed1 = hashStr(`${raw.trackId || raw.trackName}|x`);
    const seed2 = hashStr(`${raw.trackId || raw.trackName}|y`);

    // x: 0 (Deep/Emo) -> 1 (Bright/Happy)
    // y: 0 (Explosive/Hype/Live) -> 1 (Chill/Acoustic/Late-Night)
    let x = 0.25 + seed1 * 0.50;
    let y = 0.25 + seed2 * 0.50;

    // Genre biases
    if (/ロック|rock|punk|metal|ハード|オルタナティブ/.test(genre)) {
      y -= 0.16;
      x -= 0.05;
    } else if (/ダンス|dance|electronic|エレクトロ|hip-hop|ヒップホップ|k-pop/.test(genre)) {
      y -= 0.15;
      x += 0.14;
    } else if (/r&b|ソウル|ジャズ|jazz|クラシック|フォーク|acoustic|シンガー/.test(genre)) {
      y += 0.18;
      x -= 0.12;
    } else if (/アニメ|anime|j-pop|ポップ|pop/.test(genre)) {
      x += 0.08;
      y -= 0.04;
    }

    // Semantic mood lexicon (JP & EN)
    const brightWords = /夏|青|空|光|太陽|笑顔|夢|恋|ハッピー|春|花|風|きら|キラ|輝|dance|party|happy|sun|summer|shine|dream|magic|love|smile|good|shake|dynamite|butter|ライラック|アイドル|群青|ビリミリオン|walking/;
    const emoWords = /夜|涙|さよなら|サヨナラ|雨|冬|雪|眠|孤独|影|嘘|失恋|泣|月|星|記憶|傷|終わ|帰り道|ドライフラワー|レオ|ベテルギウス|lemon|cry|sad|night|rain|blue|dark|alone|goodbye|broken|midnight|ghost|soranji|pretender/;
    const hypeWords = /炎|走|叫|燃|雷|嵐|戦|革命|最強|限界|ビート|ライブ|live|fire|run|rock|thunder|wild|boom|bang|monster|anthem|hero|唱|新時代|怪獣|blinding|インフルエンサー|紅蓮華|kick back|idol/;
    const chillWords = /acoustic|piano|ballad|lullaby|slow|sleep|coffee|tea|chill|quiet|sea|ocean|海|静|朝|午後|バラード|アコースティック|ピアノ|子守唄|やわらか|星屑|栞|first love/;

    if (brightWords.test(text)) x += 0.20;
    if (emoWords.test(text)) { x -= 0.22; y += 0.10; }
    if (hypeWords.test(text)) { y -= 0.24; x += 0.05; }
    if (chillWords.test(text)) { y += 0.24; }

    // Duration hint (longer songs tend slightly more ballad/chill, shorter punchier)
    const ms = raw.trackTimeMillis || 230000;
    if (ms > 290000) y += 0.09;
    if (ms < 195000) y -= 0.08;

    x = clamp(x, 0.07, 0.93);
    y = clamp(y, 0.09, 0.90);

    let moodLabel, moodKey, color;
    if (x >= 0.5 && y < 0.5) {
      moodLabel = '⚡ 爆発アンセム';
      moodKey = 'hype';
      color = '#38bdf8';
    } else if (x < 0.5 && y < 0.5) {
      moodLabel = '🔥 情熱エモロック';
      moodKey = 'passion';
      color = '#f43f5e';
    } else if (x < 0.5 && y >= 0.5) {
      moodLabel = '💧 深夜・切ないチル';
      moodKey = 'emo';
      color = '#a855f7';
    } else {
      moodLabel = '🌤 爽快グルーヴ';
      moodKey = 'drive';
      color = '#34d399';
    }

    return { x, y, moodLabel, moodKey, color };
  }

  function normalizeTrack(raw, team = null) {
    if (!raw || !raw.trackName || !raw.artistName) return null;
    const titleLower = raw.trackName.toLowerCase();
    if (/instrumental|off vocal|karaoke|カラオケ|伴奏/.test(titleLower)) return null;

    const mood = computeMoodCoords(raw);
    const year = raw.releaseDate ? parseInt(raw.releaseDate.slice(0, 4), 10) : 2022;
    const art = raw.artworkUrl100
      ? raw.artworkUrl100.replace('100x100bb', '300x300bb')
      : '';

    return {
      id: String(raw.trackId || `${raw.artistName}-${raw.trackName}`),
      artistId: raw.artistId || null,
      artistName: raw.artistName,
      trackName: raw.trackName,
      collectionName: raw.collectionName || '',
      genre: raw.primaryGenreName || 'Music',
      year: isFinite(year) && year > 1950 ? year : 2022,
      previewUrl: raw.previewUrl || '',
      artwork: art,
      durationMs: raw.trackTimeMillis || 220000,
      x: mood.x,
      y: mood.y,
      moodLabel: mood.moodLabel,
      moodKey: mood.moodKey,
      color: team === 'A' ? '#38bdf8' : team === 'B' ? '#f43f5e' : mood.color,
      baseColor: mood.color,
      team, // null | 'A' | 'B'
      twinkleOffset: hashStr(String(raw.trackId || raw.trackName)) * Math.PI * 2,
      size: 4.5 + hashStr(`s:${raw.trackId}`) * 3.0
    };
  }

  function deduplicateTracks(list) {
    const seen = new Set();
    const out = [];
    for (const t of list) {
      if (!t || !t.previewUrl) continue;
      const key = `${t.artistName.toLowerCase().replace(/\s+/g, '')}::${t.trackName
        .toLowerCase()
        .replace(/\s*\(.*?\)\s*/g, '')
        .replace(/\s*-\s*single$/i, '')
        .trim()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(t);
    }
    return out;
  }

  // -----------------------------
  // iTunes Search / Lookup API
  // -----------------------------
  async function fetchItunesSearch(term, limit = 50) {
    const cacheKey = `search:${term}:${limit}`;
    if (state.cache.has(cacheKey)) return state.cache.get(cacheKey);

    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=JP&lang=ja_jp&media=music&entity=song&limit=${limit}`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 7500) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const results = Array.isArray(data.results) ? data.results : [];
      state.cache.set(cacheKey, results);
      return results;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchArtistCatalog(artistId, limit = 160) {
    const cacheKey = `lookup:${artistId}:${limit}`;
    if (state.cache.has(cacheKey)) return state.cache.get(cacheKey);

    const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(artistId)}&entity=song&country=JP&lang=ja_jp&limit=${limit}`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 8500) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const results = (Array.isArray(data.results) ? data.results : []).filter(
        (r) => r.wrapperType === 'track' && r.kind === 'song'
      );
      state.cache.set(cacheKey, results);
      return results;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchBestArtistSongs(query, team = null, maxSongs = 60) {
    const searchRes = await fetchItunesSearch(query, 50);
    if (!searchRes.length) return { artistName: query, artistId: null, tracks: [] };

    // Count dominant artistId from top search matches
    const counts = new Map();
    const names = new Map();
    for (const r of searchRes.slice(0, 15)) {
      if (!r.artistId) continue;
      counts.set(r.artistId, (counts.get(r.artistId) || 0) + 1);
      if (!names.has(r.artistId)) names.set(r.artistId, r.artistName);
    }

    let bestId = null;
    let bestCount = 0;
    for (const [id, c] of counts.entries()) {
      if (c > bestCount) {
        bestCount = c;
        bestId = id;
      }
    }

    let rawTracks = searchRes;
    let resolvedName = query;
    if (bestId && bestCount >= 2) {
      resolvedName = names.get(bestId) || query;
      try {
        const lookupRes = await fetchArtistCatalog(bestId, 180);
        if (lookupRes.length >= 5) {
          rawTracks = [...searchRes.filter((r) => r.artistId === bestId), ...lookupRes];
        }
      } catch (_) {}
    }

    const tracks = deduplicateTracks(rawTracks.map((r) => normalizeTrack(r, team))).slice(0, maxSongs);
    return { artistName: resolvedName, artistId: bestId, tracks };
  }

  // -----------------------------
  // Studio-Grade Venue Web Audio DSP + Background Audio Engine
  // -----------------------------
  class SonicAudioEngine {
    constructor() {
      this.audio = new Audio();
      this.audio.crossOrigin = 'anonymous';
      this.audio.preload = 'auto';
      this.audio.playsInline = true;
      this.audio.setAttribute('playsinline', '');

      this.fallbackAudio = new Audio();
      this.fallbackAudio.preload = 'auto';
      this.fallbackAudio.playsInline = true;
      this.fallbackAudio.setAttribute('playsinline', '');

      // Tiny in-memory looping silent WAV keep-alive bridge (standard non-DSP <audio>)
      // Keeps Android Chrome audio focus alive across brief buffering gaps between 30s previews
      this.silentWavUrl = this.createSilentWavUrl();
      this.keepAliveAudio = new Audio();
      this.keepAliveAudio.loop = true;
      this.keepAliveAudio.volume = 0.001;
      this.keepAliveAudio.preload = 'auto';
      this.keepAliveAudio.playsInline = true;
      this.keepAliveAudio.setAttribute('playsinline', '');
      if (this.silentWavUrl) {
        this.keepAliveAudio.src = this.silentWavUrl;
      }
      this.keepAliveActive = false;

      this.ctx = null;
      this.sfxCtx = null;
      this.sourceNode = null;
      this.inputGain = null;
      this.subEQ = null;
      this.bodyEQ = null;
      this.vocalEQ = null;
      this.highEQ = null;
      this.airFilter = null;
      this.cleanGain = null;
      this.shaper = null;
      this.warmGain = null;
      this.preBus = null;
      this.dryGain = null;
      this.preDelay = null;
      this.convolver = null;
      this.wetLP = null;
      this.wetGain = null;
      this.slapDelay = null;
      this.slapFilter = null;
      this.slapGain = null;
      this.masterBus = null;
      this.compressor = null;
      this.makeupGain = null;
      this.analyser = null;

      // Procedural Venue Ambience Bed
      this.ambSource = null;
      this.ambFilter1 = null;
      this.ambFilter2 = null;
      this.ambGain = null;
      this.ambNoiseBuffer = null;

      this.irCache = new Map();
      this.freqData = new Uint8Array(128);
      this.peakHold = new Float32Array(32);
      this.dspReady = false;
      this.corsFallback = false;
      this.isTransitioning = false;
      this.playOpId = 0;
      this.ctxResumeAttempts = 0;
      this.syncAdvanceCount = 0;
      this.lastSyncAdvance = false;
      this.boundCtxs = new WeakSet();
      this.liveFftConfirmed = false;
      this.lastRealFftPeak = 0;
      this.lastRealFftSum = 0;
      this.currentUrl = '';

      // ===== LIVE MAX 完成形: crossfade slot B, personal EQ, head-tracked panner =====
      this.audio2 = new Audio();
      this.audio2.crossOrigin = 'anonymous';
      this.audio2.preload = 'auto';
      this.audio2.playsInline = true;
      this.audio2.setAttribute('playsinline', '');
      this.primarySlot = 'A';       // which <audio> element is the live one ('A' = this.audio, 'B' = this.audio2)
      this.xfGainA = null;
      this.xfGainB = null;
      this.xfInProgress = false;
      this.xfSeq = 0;
      this.xfStartedCount = 0;
      this.xfCompletedCount = 0;
      this.xfLastFromSlot = null;
      this.headPanner = null;
      this.headPanValue = 0;
      this.personalEqNodes = null;

      this.bindEvents(this.audio, false);
      this.bindEvents(this.audio2, false, true);
      this.bindEvents(this.fallbackAudio, true);
      this.installMobileUnlock();
      this.publishDebugState();
    }

    get useFallback() {
      return Boolean(state.bgSafeMode || this.corsFallback);
    }

    set useFallback(val) {
      this.corsFallback = Boolean(val);
    }

    createSilentWavUrl() {
      try {
        const sampleRate = 8000;
        const numSamples = sampleRate; // 1.0s mono 16-bit PCM silence (~16 KB in memory)
        const dataSize = numSamples * 2;
        const buffer = new ArrayBuffer(44 + dataSize);
        const view = new DataView(buffer);
        const writeStr = (offset, str) => {
          for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
        };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + dataSize, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, dataSize, true);
        const blob = new Blob([buffer], { type: 'audio/wav' });
        return URL.createObjectURL(blob);
      } catch (_) {
        return '';
      }
    }

    startKeepAlive() {
      if (!this.keepAliveAudio || !this.silentWavUrl) return;
      this.keepAliveActive = true;
      try {
        this.keepAliveAudio.volume = 0.001;
        if (this.keepAliveAudio.paused) {
          const p = this.keepAliveAudio.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch (_) {}
    }

    stopKeepAlive() {
      this.keepAliveActive = false;
      try {
        if (this.keepAliveAudio && !this.keepAliveAudio.paused) {
          this.keepAliveAudio.pause();
        }
      } catch (_) {}
    }

    bindCtxStateChange(ctx) {
      if (!ctx || this.boundCtxs.has(ctx)) return;
      this.boundCtxs.add(ctx);
      const handleState = () => {
        if ((ctx.state === 'suspended' || ctx.state === 'interrupted') && (state.isPlaying || this.isTransitioning) && !this.useFallback) {
          this.ctxResumeAttempts += 1;
          ctx.resume().catch(() => {});
        }
        this.publishDebugState();
      };
      if (typeof ctx.addEventListener === 'function') {
        ctx.addEventListener('statechange', handleState);
      } else {
        ctx.onstatechange = handleState;
      }
    }

    installMobileUnlock() {
      const unlock = () => {
        const ctx = this.ctx || this.sfxCtx;
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      };
      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
        window.addEventListener(evt, unlock, { passive: true });
      });
    }

    // True when this <audio> element is the one currently audible (fallback vs DSP, slot A vs crossfade slot B)
    isLiveEl(el, isFallback, isSlotB) {
      if (isFallback) return !!this.useFallback;
      if (this.useFallback) return false;
      return isSlotB ? this.primarySlot === 'B' : this.primarySlot === 'A';
    }

    bindEvents(el, isFallback, isSlotB = false) {
      el.addEventListener('timeupdate', () => {
        if (!this.isLiveEl(el, isFallback, isSlotB)) return;
        if (!isFallback && state.isPlaying && this.ctx && this.ctx.state !== 'running') {
          this.ctxResumeAttempts += 1;
          this.ctx.resume().catch(() => {});
        }
        this.onTimeUpdate(el.currentTime, el.duration || 30);
      });
      el.addEventListener('ended', () => {
        if (!this.isLiveEl(el, isFallback, isSlotB)) return;
        if (this.xfInProgress) {
          const endedSlot = isFallback ? this.primarySlot : (isSlotB ? 'B' : 'A');
          // Old slot finishing during a crossfade: the new track is already playing — ignore it.
          if (this.primarySlot !== endedSlot) return;
          // The newly crossfaded-in track ended before the fade timer finished (very short track / seek to end):
          // complete the crossfade immediately (invalidate the pending timer) and advance normally.
          this.xfInProgress = false;
          this.xfSeq += 1;
          this.xfCompletedCount += 1;
          this.isTransitioning = false;
          this.resetSlotGains();
        }
        this.onEnded();
      });
      el.addEventListener('play', () => {
        if (!this.isLiveEl(el, isFallback, isSlotB)) return;
        state.isPlaying = true;
        if (!isFallback && this.ctx && this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
        }
        this.startKeepAlive();
        this.updateAmbienceState();
        updateMediaSession();
        syncPlayerUI();
        this.publishDebugState();
      });
      el.addEventListener('pause', () => {
        if (!this.isLiveEl(el, isFallback, isSlotB)) return;
        // Never drop playing state or MediaSession during an active automatic/seamless track swap
        if (this.isTransitioning) return;
        if (!el.ended) {
          state.isPlaying = false;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
          this.publishDebugState();
        }
      });
      el.addEventListener('error', () => {
        if (!this.isLiveEl(el, isFallback, isSlotB)) return;
        // Local track whose Blob URL became invalid (revoked / lost): rebuild it from IndexedDB and resume once
        const cur = state.currentTrack;
        if (cur && cur.source === 'local_file' && this.currentUrl && this.currentUrl.startsWith('blob:') && !this.localBlobRetryPending) {
          this.localBlobRetryPending = true;
          const resumeAt = (el && isFinite(el.currentTime)) ? el.currentTime : 0;
          state.localBlobUrls.delete(cur.id);
          cur.previewUrl = '';
          ensureLocalTrackUrl(cur).then((url) => {
            if (url) {
              const p = this.playUrl(url);
              if (p && p.then) p.then(() => { if (resumeAt > 0.5) this.seekTo(resumeAt); }).catch(() => {});
            }
          }).finally(() => { setTimeout(() => { this.localBlobRetryPending = false; }, 1500); });
          return;
        }
        if (!isFallback && !this.useFallback && this.currentUrl) {
          // Automatic safe CORS/Web Audio fallback to standard <audio>
          this.switchToFallback();
        }
      });
    }

    // 🌍 WORLD 1) hi-res: choose the AudioContext sample rate from the track being played.
    // A lossless local file at ≥ 88.2 kHz is played at its native rate (max 192 kHz) so Web Audio does not
    // resample it on the way in. Everything else keeps the device default (no CPU cost, no upsampling).
    buildContextOptions() {
      let rate = 0;
      try {
        if (state.hiResEnabled && state.currentTrack && state.currentTrack.source === 'local_file') {
          const fm = state.currentTrack.fileMeta;
          if (fm && fm.lossless && fm.sampleRate >= 88200) rate = Math.min(192000, Math.floor(fm.sampleRate));
        }
      } catch (_) {}
      return rate ? { latencyHint: 'playback', sampleRate: rate } : { latencyHint: 'playback' };
    }
    createAudioContextSafe() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const opt = this.buildContextOptions();
      if (opt.sampleRate) {
        try { return new AudioCtx(opt); } catch (_) { /* this device cannot run at that rate → default */ }
      }
      return new AudioCtx({ latencyHint: 'playback' });
    }
    ensureSfxContext() {
      if (!this.sfxCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.sfxCtx = this.createAudioContextSafe();
          this.bindCtxStateChange(this.sfxCtx);
        }
      }
      if (this.sfxCtx && this.sfxCtx.state === 'suspended') {
        this.sfxCtx.resume().catch(() => {});
      }
      return this.sfxCtx;
    }

    makeSaturationCurve(amount = 0.25) {
      // Smooth odd-harmonic tanh curve (normalised so ±1 maps to ±1) — far fewer aliasing products than hard clipping.
      const n = 4096;
      const curve = new Float32Array(n);
      const k = Math.max(0.001, amount * 16);
      const norm = Math.tanh(k);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(k * x) / norm;
      }
      return curve;
    }

    makeSubHarmCurve() {
      // 🧼 2026-12-30 低域クリーン化: 30-60Hz の基音を 2次/3次倍音（60-180Hz）に折り上げ、小型イヤホンでも
      // 重低音の「ドン」を感じられるようにするための非対称カーブ。以前は入力がフルレベルで入り ±1 の天井に
      // 張り付いていた（＝「がさがさ」「こもり」の主因）。入力は subHarmPre(0.40) で下げ、カーブも滑らかで
      // |出力| < 1 に収まる形へ変更。2次（オクターブ上）を主役にし、3次のうねりは控えめにしている。
      // DC 成分は下流の HP58 で除去。
      const n = 4096;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(1.6 * x) * 0.50 + 0.24 * x * x + 0.10 * x * Math.abs(x);
      }
      return curve;
    }

    makeImpactExcCurve() {
      // 💥 IMPACT BOOST exciter: asymmetric transfer for the 55-185 Hz band. The 2nd harmonic (x^2) folds a
      // 60-160 Hz bass note up into 120-320 Hz, where small earbuds (Liberty 4 Pro etc.) actually have output,
      // so the "don" of the kick / bass line is heard and felt even when 20-40 Hz is physically inaudible.
      // 🧼 2026-12-30: (1) 直前の版は curve[i] の代入行がコメントの中に取り込まれてしまい、カーブが全て 0
      // ＝エキサイターが無音になっていた（＝迫力の一部が消えていた）。ここで正しく実装し直す。
      // (2) 入力が大きいと tanh が潰れて波形が角くなり倍音が「がさつき」に変わるため、入力は impactExcPre(0.45)
      // で下げ、カーブは |出力| ≤ 0.81 の滑らかな非対称カーブに。x=0 → 0（DC なし）、DC は HP72 でも除去。
      const n = 4096;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(1.3 * x) * 0.52 + 0.30 * x * x + 0.06 * x * Math.abs(x);
      }
      return curve;
    }

    initDsp() {
      if (this.dspReady || this.useFallback) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) throw new Error('No WebAudio');
        // 🌍 WORLD 1) hi-res: if the SFX context was created before the first track was known (e.g. a tap on the
        // ambience button), swap it for a context at the hi-res track's native rate while the DSP graph has not
        // been built yet. Once the graph exists the rate is fixed for the session.
        if (this.sfxCtx && !this.dspReady) {
          const want = this.buildContextOptions();
          if (want.sampleRate && this.sfxCtx.sampleRate !== want.sampleRate) {
            try { const oldCtx = this.sfxCtx; this.sfxCtx = null; oldCtx.close().catch(() => {}); } catch (_) { this.sfxCtx = null; }
          }
        }
        this.ctx = this.sfxCtx || this.createAudioContextSafe();
        this.sfxCtx = this.ctx;
        this.bindCtxStateChange(this.ctx);

        this.sourceNode = this.ctx.createMediaElementSource(this.audio);
        // Crossfade slot B (second <audio> element feeds the same venue chain so both tracks get identical acoustics)
        this.sourceNode2 = this.ctx.createMediaElementSource(this.audio2);
        this.xfGainA = this.ctx.createGain(); this.xfGainA.gain.value = 1;
        this.xfGainB = this.ctx.createGain(); this.xfGainB.gain.value = 0;
        this.primarySlot = 'A';
        this.xfInProgress = false;
        this.inputGain = this.ctx.createGain();
        this.inputGain.gain.value = 0.82;

        // Subsonic / DC high-pass (24 Hz, Butterworth Q) — removes inaudible rumble so EQ/limiter keep full headroom
        this.subsonic = this.ctx.createBiquadFilter();
        this.subsonic.type = 'highpass';
        this.subsonic.frequency.value = 24;
        this.subsonic.Q.value = 0.7071;

        // 🎚️ PERSONAL EQ (5-band, sits right after the subsonic filter and BEFORE the venue EQ so it adds on
        // top of the venue curve and the per-song auto tune without fighting either of them; bypassed in A/B)
        this.peq = [
          { type: 'lowshelf', freq: 90, Q: 0.7, gain: 0 },
          { type: 'peaking', freq: 250, Q: 0.95, gain: 0 },
          { type: 'peaking', freq: 1000, Q: 0.9, gain: 0 },
          { type: 'peaking', freq: 4000, Q: 1.05, gain: 0 },
          { type: 'highshelf', freq: 10000, Q: 0.7, gain: 0 }
        ].map((cfg) => {
          const f = this.ctx.createBiquadFilter();
          f.type = cfg.type;
          f.frequency.value = cfg.freq;
          f.Q.value = cfg.Q;
          f.gain.value = 0;
          return f;
        });
        this.personalEqNodes = this.peq;
        // 🌍 WORLD 3) device-specific correction EQ (6 bands). Sits right after the personal EQ and BEFORE the
        // venue EQ, so the measured character of the connected earbuds / headphones is corrected first and the
        // venue curve + per-song offsets still stack on top. All gains stay 0 dB unless a device profile is active.
        this.devEQ = [
          { type: 'lowshelf', freq: 110, Q: 0.707, gain: 0 },
          { type: 'peaking', freq: 250, Q: 1.0, gain: 0 },
          { type: 'peaking', freq: 700, Q: 1.1, gain: 0 },
          { type: 'peaking', freq: 1800, Q: 1.1, gain: 0 },
          { type: 'peaking', freq: 5200, Q: 1.3, gain: 0 },
          { type: 'highshelf', freq: 10500, Q: 0.707, gain: 0 }
        ].map((cfg) => {
          const f = this.ctx.createBiquadFilter();
          f.type = cfg.type;
          f.frequency.value = cfg.freq;
          f.Q.value = cfg.Q;
          f.gain.value = 0;
          return f;
        });

        // 6-Band Studio Venue EQ: dedicated KICK/SUB-PUNCH band (64 Hz) for weight with tightness
        this.punchEQ = this.ctx.createBiquadFilter();
        this.punchEQ.type = 'peaking';
        this.punchEQ.frequency.value = 64;
        this.punchEQ.Q.value = 1.05;

        // 5-Band Studio Venue EQ + Distance Air Roll-off
        this.subEQ = this.ctx.createBiquadFilter();
        this.subEQ.type = 'lowshelf';
        this.subEQ.frequency.value = 78;
        // 🌍 WORLD 6) distortion-free bass extension: a clean low shelf at 42 Hz (a linear filter — it adds no
        // harmonics of its own; the harmonic side is already handled by the sub-harmonic + impact exciter stages).
        // Gain follows the low-end demand (subGain) and is gated by the per-song low-end guard and clean mode.
        this.bassExtEQ = this.ctx.createBiquadFilter();
        this.bassExtEQ.type = 'lowshelf';
        this.bassExtEQ.frequency.value = 42;
        this.bassExtEQ.gain.value = 0;

        this.bodyEQ = this.ctx.createBiquadFilter();
        this.bodyEQ.type = 'peaking';
        this.bodyEQ.frequency.value = 260;
        this.bodyEQ.Q.value = 0.95;

        this.vocalEQ = this.ctx.createBiquadFilter();
        this.vocalEQ.type = 'peaking';
        this.vocalEQ.frequency.value = 2450;
        this.vocalEQ.Q.value = 1.05;

        this.highEQ = this.ctx.createBiquadFilter();
        this.highEQ.type = 'highshelf';
        this.highEQ.frequency.value = 7200;

        this.airFilter = this.ctx.createBiquadFilter();
        this.airFilter.type = 'lowpass';
        this.airFilter.frequency.value = 16000;
        this.airFilter.Q.value = 0.55;

        // 🧼 2026-12-30 低域クリーン化: サチュレーション（PAの暖色）は 140Hz 以上だけに作用させる。
        // 以前は低域もフルで tanh を通り、ベース・キックの正弦波が奇数次歪み（がさがさ・バズ）に変わっていた。
        // 低域は clean パスを素通しし、中高域だけが暖色のサチュレーションを受ける。
        this.satHP = this.ctx.createBiquadFilter();
        this.satHP.type = 'highpass';
        this.satHP.frequency.value = 140;
        this.satHP.Q.value = 0.7071;

        // Parallel Analog PA Warmth Saturation
        this.cleanGain = this.ctx.createGain();
        this.cleanGain.gain.value = 1.0;
        this.shaper = this.ctx.createWaveShaper();
        this.shaper.oversample = '4x';
        this.shaper.curve = this.makeSaturationCurve(0.2);
        this._satDrive = 0.2;        // drive value currently loaded in the WaveShaper curve
        this._satPendingDrive = null; // drive waiting for its duck-then-swap
        this._satTimer = null;
        this._convPending = null;     // impulse response waiting for its duck-then-swap
        this._convTimer = null;
        this.warmGain = this.ctx.createGain();
        this.warmGain.gain.value = 0.0;

        this.preBus = this.ctx.createGain();
        this.preBus.gain.value = 1.0;

        // Dry / Pre-Delay + Stereo Convolver Reverb / Outdoor Slapback Delay
        this.dryGain = this.ctx.createGain();
        this.preDelay = this.ctx.createDelay(0.25);
        this.convolver = this.ctx.createConvolver();
        // Precise control of reverb level: IRs are energy-normalised by our own generator instead of the browser's
        // opaque normalisation, so wet gain maps directly to the wet/dry ratio (no hidden level jumps between venues).
        this.convolver.normalize = false;
        this.wetLP = this.ctx.createBiquadFilter();
        this.wetLP.type = 'lowpass';
        this.wetLP.frequency.value = 7000;
        this.wetLP.Q.value = 0.5;
        this.wetGain = this.ctx.createGain();

        this.slapDelay = this.ctx.createDelay(0.4);
        this.slapFilter = this.ctx.createBiquadFilter();
        this.slapFilter.type = 'bandpass';
        this.slapFilter.frequency.value = 1800;
        this.slapFilter.Q.value = 0.7;
        this.slapGain = this.ctx.createGain();
        this.slapGain.gain.value = 0;

        // Master Bus + Mastering Limiter Compressor + Analyser
        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = 1.0;

        // Transparent mastering limiter (only acts on peaks above -3.5 dBFS; no audible pumping)
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -3.5;
        this.compressor.knee.value = 6;
        this.compressor.ratio.value = 4.0;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.18;

        this.makeupGain = this.ctx.createGain();
        this.makeupGain.gain.value = 1.0;

        // Crossfade a truly direct path against the processed path for A/B.
        this.processedOutputGain = this.ctx.createGain();
        this.processedOutputGain.gain.value = state.dspBypass ? 0 : 1;
        this.directOutputGain = this.ctx.createGain();
        this.directOutputGain.gain.value = state.dspBypass ? 1 : 0;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.76;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

        // LIVE MAX: high-resolution measurement tap on the processed master (not connected to speakers).
        // Used for numeric verification of harmonics / low-band energy and the slow auto-level.
        this.masterAnalyser = this.ctx.createAnalyser();
        this.masterAnalyser.fftSize = 4096;
        this.masterAnalyser.smoothingTimeConstant = 0.55;
        this.masterFreqData = new Float32Array(this.masterAnalyser.frequencyBinCount);

        // 🎤 2026-12-30 (声が消える不具合の修正): 原音（入力）の帯域バランスを測るアナライザー。
        // 出力（マスター）と同じ 4096 点で「低域(40-150Hz) − 声の帯域(1.2-4kHz)」の傾きを測り、DSP が
        // 低域に傾けすぎた分だけをリミッター前で自動的に戻す（下の bassGovEQ / runLiveMaxAnalysis）。
        this.inAnalyser = this.ctx.createAnalyser();
        this.inAnalyser.fftSize = 4096;
        this.inAnalyser.smoothingTimeConstant = 0.5;
        this.inFreqData = new Float32Array(this.inAnalyser.frequencyBinCount);
        this.inputGain.connect(this.inAnalyser);

        // Signal Routing
        this.sourceNode.connect(this.xfGainA);
        this.xfGainA.connect(this.inputGain);
        this.sourceNode2.connect(this.xfGainB);
        this.xfGainB.connect(this.inputGain);
        this.inputGain.connect(this.subsonic);
        this.subsonic.connect(this.peq[0]);
        this.peq[0].connect(this.peq[1]);
        this.peq[1].connect(this.peq[2]);
        this.peq[2].connect(this.peq[3]);
        this.peq[3].connect(this.peq[4]);
        this.peq[4].connect(this.devEQ[0]);
        for (let i = 0; i < this.devEQ.length - 1; i++) this.devEQ[i].connect(this.devEQ[i + 1]);
        this.devEQ[this.devEQ.length - 1].connect(this.punchEQ);
        // 💥 IMPACT BOOST: dedicated 80-160 Hz "don" band EQ (the range small earbuds reproduce best).
        // Gain is tier-driven (0 in natural / A/B original), so 強い / 爆音 raise the audible kick body
        // without adding sub-60 Hz rumble that earbuds cannot play.
        this.impactPunchEQ = this.ctx.createBiquadFilter();
        this.impactPunchEQ.type = 'peaking';
        this.impactPunchEQ.frequency.value = 122;
        this.impactPunchEQ.Q.value = 0.9;
        this.impactPunchEQ.gain.value = 0;
        // 💥 2026-12-30 attack / presence band (kick click & snare snap ≈ 3 kHz): the bass bands carry the
        // weight, this band carries the "アタックの鋭さ" that makes a kick read as a hit rather than a swell.
        // Deliberately placed AFTER the limiter (see initDsp below): in front of it, the extra presence
        // made the limiter clamp harder and the bass energy actually DROPPED (measured −0.7 dB punch).
        // Post-limiter it cannot trigger gain reduction, so the attack gets sharper without pumping.
        this.impactAttackEQ = this.ctx.createBiquadFilter();
        this.impactAttackEQ.type = 'peaking';
        this.impactAttackEQ.frequency.value = 3200;
        // 2026-12-31: Q 0.8 → 1.2。ブロードすぎるピークは 1 kHz 付近まで +2.4 dB 持ち上げてしまい、
        // ポストリミッターのソフトクリッパーを余計に叩いて倍音（サイン波THD）を増やしていた。
        // 1.2 に絞ると 3.2 kHz のアタック感はそのまま、1 kHz の持ち上がりは約 +0.2 dB まで減る。
        this.impactAttackEQ.Q.value = 1.2;
        this.impactAttackEQ.gain.value = 0;
        // 🎤 2026-12-30 vocal presence band (≈1.8 kHz): the user reported the band burying the vocal.
        // Also post-limiter, so the vocal comes forward WITHOUT pushing the limiter harder (which would
        // duck the bass and re-create the pumping we just removed).
        this.impactVocalEQ = this.ctx.createBiquadFilter();
        this.impactVocalEQ.type = 'peaking';
        this.impactVocalEQ.frequency.value = 2000;
        // 2026-12-31: Q 0.9 → 1.1。2 kHz の声のピークはそのまま、1 kHz 付近への漏れ（+1.5dB）を
        // 約 1.2dB まで減らし、ポストリミッターのソフトクリッパーに入る 1kHz 成分を抑える。
        this.impactVocalEQ.Q.value = 1.1;
        this.impactVocalEQ.gain.value = 0;
        this.punchEQ.connect(this.impactPunchEQ);
        this.impactPunchEQ.connect(this.subEQ);
        this.subEQ.connect(this.bassExtEQ);
        this.bassExtEQ.connect(this.bodyEQ);
        this.bodyEQ.connect(this.vocalEQ);
        // 🚗 CAR MODE (2026-12-29): cabin boom cut (220 Hz) + presence lift (3.1 kHz) against road noise.
        // Both sit at 0 dB for every other output profile, so the studio / headphone / venue paths are untouched.
        this.carMudEQ = this.ctx.createBiquadFilter(); this.carMudEQ.type = 'peaking'; this.carMudEQ.frequency.value = 220; this.carMudEQ.Q.value = 0.9; this.carMudEQ.gain.value = 0;
        this.carPresEQ = this.ctx.createBiquadFilter(); this.carPresEQ.type = 'peaking'; this.carPresEQ.frequency.value = 3100; this.carPresEQ.Q.value = 0.8; this.carPresEQ.gain.value = 0;
        this.vocalEQ.connect(this.carMudEQ);
        this.carMudEQ.connect(this.carPresEQ);
        // 🎤 2026-12-30 (声が消える不具合の修正): 低域バランス・ガバナー（ダイナミック Low Shelf）。
        // 低域ブースト（迫力EQ・低域エンジン・倍音サブ）が重なると、マスターのコンプ/リミッターが低域の
        // ピークに反応して全体を押し下げ、声の帯域（1〜4kHz）まで 5〜10dB 下がる曲があった。
        // このシェルフは通常 0dB。原音と比べて低域が出すぎた分だけをリミッター前で自動的に削り、
        // 「原音より低域が前に出る量」を一定（+3dB 程度）に保つ。迫力は許容内で最大限残る。
        this.bassGovEQ = this.ctx.createBiquadFilter(); this.bassGovEQ.type = 'peaking'; this.bassGovEQ.frequency.value = 45; this.bassGovEQ.Q.value = 1.4; this.bassGovEQ.gain.value = 0;
        this.carPresEQ.connect(this.bassGovEQ);
        this.bassGovEQ.connect(this.highEQ);
        this.highEQ.connect(this.airFilter);

        // Parallel Warmth Blend
        this.airFilter.connect(this.cleanGain);
        this.airFilter.connect(this.satHP);
        this.satHP.connect(this.shaper);
        this.shaper.connect(this.warmGain);
        this.cleanGain.connect(this.preBus);
        this.warmGain.connect(this.preBus);

        // Dry Path
        // ---- LIVE MAX: Seat bus (dry + wet + slap + seat early reflections) ----
        this.spatialIn = this.ctx.createGain();
        this.spatialIn.gain.value = 1.0;

        // Dry Path
        this.preBus.connect(this.dryGain);
        this.dryGain.connect(this.spatialIn);

        // Stereo Reverb Path (Pre-Delay -> Convolver -> Wet LP -> Wet Gain)
        this.preBus.connect(this.preDelay);
        this.preDelay.connect(this.convolver);
        this.convolver.connect(this.wetLP);
        this.wetLP.connect(this.wetGain);
        this.wetGain.connect(this.spatialIn);

        // Outdoor / Wall Slapback Reflection Path
        this.preBus.connect(this.slapDelay);
        this.slapDelay.connect(this.slapFilter);
        this.slapFilter.connect(this.slapGain);
        this.slapGain.connect(this.spatialIn);

        // ---- Seat-dependent early reflections (front = direct, back = walls/ceiling) ----
        this.earlyDelay1 = this.ctx.createDelay(0.2);
        this.earlyLP1 = this.ctx.createBiquadFilter();
        this.earlyLP1.type = 'lowpass'; this.earlyLP1.frequency.value = 5200; this.earlyLP1.Q.value = 0.5;
        this.earlyGain1 = this.ctx.createGain(); this.earlyGain1.gain.value = 0;
        this.earlyDelay2 = this.ctx.createDelay(0.25);
        this.earlyLP2 = this.ctx.createBiquadFilter();
        this.earlyLP2.type = 'lowpass'; this.earlyLP2.frequency.value = 3200; this.earlyLP2.Q.value = 0.5;
        this.earlyGain2 = this.ctx.createGain(); this.earlyGain2.gain.value = 0;
        this.preBus.connect(this.earlyDelay1); this.earlyDelay1.connect(this.earlyLP1); this.earlyLP1.connect(this.earlyGain1); this.earlyGain1.connect(this.spatialIn);
        this.preBus.connect(this.earlyDelay2); this.earlyDelay2.connect(this.earlyLP2); this.earlyLP2.connect(this.earlyGain2); this.earlyGain2.connect(this.spatialIn);

        // ---- Sub-harmonic bass enhancer (20-40Hz fundamentals -> audible harmonics) ----
        // 🧼 2026-12-30: LP88 → フルレベルでシェイパーに突っ込んでいたため 60-80Hz のベースも丸ごと倍音化され、
        // 160Hz 付近の「こもり」と波形の角つき（がさつき）を生んでいた。LP を 62Hz に絞って本来の超低域
        // （20〜50Hz）だけを倍音化し、シェイパー前後でレベルを合わせる（Pre 0.40 → Post 1.80）。
        this.subHarmLP = this.ctx.createBiquadFilter();
        this.subHarmLP.type = 'lowpass'; this.subHarmLP.frequency.value = 62; this.subHarmLP.Q.value = 0.7071;
        this.subHarmPre = this.ctx.createGain(); this.subHarmPre.gain.value = 0.40;
        this.subHarmShaper = this.ctx.createWaveShaper();
        this.subHarmShaper.oversample = '4x';
        this.subHarmShaper.curve = this.makeSubHarmCurve();
        this.subHarmPost = this.ctx.createGain(); this.subHarmPost.gain.value = 1.80;
        this.subHarmHP = this.ctx.createBiquadFilter();
        this.subHarmHP.type = 'highpass'; this.subHarmHP.frequency.value = 58; this.subHarmHP.Q.value = 0.7071;
        this.subHarmLP2 = this.ctx.createBiquadFilter();
        this.subHarmLP2.type = 'lowpass'; this.subHarmLP2.frequency.value = 200; this.subHarmLP2.Q.value = 0.7071;
        this.subHarmGain = this.ctx.createGain(); this.subHarmGain.gain.value = 0;
        this.preBus.connect(this.subHarmLP); this.subHarmLP.connect(this.subHarmPre); this.subHarmPre.connect(this.subHarmShaper);
        this.subHarmShaper.connect(this.subHarmPost); this.subHarmPost.connect(this.subHarmHP);
        this.subHarmHP.connect(this.subHarmLP2); this.subHarmLP2.connect(this.subHarmGain); this.subHarmGain.connect(this.masterBus);

        // ---- 💥 IMPACT BOOST: parallel low-end engine (weight + punch + beat "pump") ----
        // A dedicated bass bus in parallel with the main chain: 40-170 Hz only, pushed through a punchy
        // compressor and a beat-following swell (impactLowPump, driven from runLiveMaxAnalysis), so the
        // low end gains density and an audible pumping motion without muddying the mids.
        this.impactLowHP = this.ctx.createBiquadFilter(); this.impactLowHP.type = 'highpass'; this.impactLowHP.frequency.value = 40; this.impactLowHP.Q.value = 0.7071;
        this.impactLowLP = this.ctx.createBiquadFilter(); this.impactLowLP.type = 'lowpass'; this.impactLowLP.frequency.value = 170; this.impactLowLP.Q.value = 0.7071;
        this.impactLowEQ = this.ctx.createBiquadFilter(); this.impactLowEQ.type = 'peaking'; this.impactLowEQ.frequency.value = 78; this.impactLowEQ.Q.value = 1.1; this.impactLowEQ.gain.value = 0;
        this.impactLowComp = this.ctx.createDynamicsCompressor();
        // 🧼 2026-12-30: thr -20 / ratio 4 / makeup 1.34〜1.54 は低域を押し潰しすぎ、コンプのポンピングと
        // メイクアップによる振幅変調が「がさがさ・うねり・プツプツ」を生んでいた（実測: 低域エンジンを
        // 切ると 80Hz の THD が 16%→7%）。しきい値を上げ比率を下げて「当たりを整えるだけ」の穏やかな動作に。
        this.impactLowComp.threshold.value = -13; this.impactLowComp.knee.value = 8; this.impactLowComp.ratio.value = 2.4; this.impactLowComp.attack.value = 0.012; this.impactLowComp.release.value = 0.22;
        this.impactLowMakeup = this.ctx.createGain(); this.impactLowMakeup.gain.value = 1;
        this.impactLowPump = this.ctx.createGain(); this.impactLowPump.gain.value = 1;
        this.impactLowGain = this.ctx.createGain(); this.impactLowGain.gain.value = 0;
        this.preBus.connect(this.impactLowHP); this.impactLowHP.connect(this.impactLowLP); this.impactLowLP.connect(this.impactLowEQ);
        this.impactLowEQ.connect(this.impactLowComp); this.impactLowComp.connect(this.impactLowMakeup); this.impactLowMakeup.connect(this.impactLowPump);
        this.impactLowPump.connect(this.impactLowGain); this.impactLowGain.connect(this.masterBus);

        // ---- 💥 IMPACT BOOST: 55-185 Hz harmonic exciter (audible 2nd harmonic = "don" on small earbuds) ----
        this.impactExcHP = this.ctx.createBiquadFilter(); this.impactExcHP.type = 'highpass'; this.impactExcHP.frequency.value = 55; this.impactExcHP.Q.value = 0.7071;
        this.impactExcLP = this.ctx.createBiquadFilter(); this.impactExcLP.type = 'lowpass'; this.impactExcLP.frequency.value = 185; this.impactExcLP.Q.value = 0.7071;
        this.impactExcPre = this.ctx.createGain(); this.impactExcPre.gain.value = 0.45;   // 🧼 シェイパーを潰さない入力レベル
        this.impactExcShaper = this.ctx.createWaveShaper(); this.impactExcShaper.oversample = '4x'; this.impactExcShaper.curve = this.makeImpactExcCurve();
        this.impactExcPost = this.ctx.createGain(); this.impactExcPost.gain.value = 1.80;  // 入力と同じレベルに戻す
        this.impactExcHP2 = this.ctx.createBiquadFilter(); this.impactExcHP2.type = 'highpass'; this.impactExcHP2.frequency.value = 72; this.impactExcHP2.Q.value = 0.7071;
        this.impactExcTone = this.ctx.createBiquadFilter(); this.impactExcTone.type = 'peaking'; this.impactExcTone.frequency.value = 128; this.impactExcTone.Q.value = 0.8; this.impactExcTone.gain.value = 6.5;
        this.impactExcGain = this.ctx.createGain(); this.impactExcGain.gain.value = 0;
        this.preBus.connect(this.impactExcHP); this.impactExcHP.connect(this.impactExcLP); this.impactExcLP.connect(this.impactExcPre); this.impactExcPre.connect(this.impactExcShaper);
        this.impactExcShaper.connect(this.impactExcPost); this.impactExcPost.connect(this.impactExcHP2); this.impactExcHP2.connect(this.impactExcTone); this.impactExcTone.connect(this.impactExcGain); this.impactExcGain.connect(this.masterBus);

        // ---- Binaural seat localisation (inter-aural crossfeed + ITD + seat air tone) ----
        this.spatialBypass = this.ctx.createGain(); this.spatialBypass.gain.value = 0;
        this.spatialSplit = this.ctx.createChannelSplitter(2);
        this.spatialMerge = this.ctx.createChannelMerger(2);
        this.spL = this.ctx.createGain(); this.spL.gain.value = 1.0;
        this.spR = this.ctx.createGain(); this.spR.gain.value = 1.0;
        this.spXLR_LP = this.ctx.createBiquadFilter(); this.spXLR_LP.type = 'lowpass'; this.spXLR_LP.frequency.value = 1100; this.spXLR_LP.Q.value = 0.5;
        this.spXRL_LP = this.ctx.createBiquadFilter(); this.spXRL_LP.type = 'lowpass'; this.spXRL_LP.frequency.value = 1100; this.spXRL_LP.Q.value = 0.5;
        this.spXLR_Delay = this.ctx.createDelay(0.01); this.spXLR_Delay.delayTime.value = 0.0002;
        this.spXRL_Delay = this.ctx.createDelay(0.01); this.spXRL_Delay.delayTime.value = 0.0002;
        this.spXLR = this.ctx.createGain(); this.spXLR.gain.value = 0;
        this.spXRL = this.ctx.createGain(); this.spXRL.gain.value = 0;
        this.spatialTone = this.ctx.createBiquadFilter(); this.spatialTone.type = 'lowpass'; this.spatialTone.frequency.value = 20000; this.spatialTone.Q.value = 0.55;
        this.spatialOut = this.ctx.createGain(); this.spatialOut.gain.value = 1;
        this.spatialIn.connect(this.spatialBypass); this.spatialBypass.connect(this.masterBus);
        this.spatialIn.connect(this.spatialSplit);
        this.spatialSplit.connect(this.spL, 0); this.spL.connect(this.spatialMerge, 0, 0);
        this.spatialSplit.connect(this.spR, 1); this.spR.connect(this.spatialMerge, 0, 1);
        this.spatialSplit.connect(this.spXLR_LP, 0); this.spXLR_LP.connect(this.spXLR_Delay); this.spXLR_Delay.connect(this.spXLR); this.spXLR.connect(this.spatialMerge, 0, 1);
        this.spatialSplit.connect(this.spXRL_LP, 1); this.spXRL_LP.connect(this.spXRL_Delay); this.spXRL_Delay.connect(this.spXRL); this.spXRL.connect(this.spatialMerge, 0, 0);
        this.spatialMerge.connect(this.spatialTone); this.spatialTone.connect(this.spatialOut); this.spatialOut.connect(this.masterBus);

        // ---- 🌍 WORLD 2) 360° spatial audio: true-stereo binaural convolution (HRTF-like ITD + head-shadow
        // crossfeed + side / ceiling / rear early cues — no diffuse tail, no crowd staging). Dry path is unity;
        // the wet path only opens when the engine is ON and the listener is on headphones / earbuds. ----
        this.sp3dIn = this.ctx.createGain(); this.sp3dIn.gain.value = 1;
        this.sp3dDry = this.ctx.createGain(); this.sp3dDry.gain.value = 1;
        this.sp3dWet = this.ctx.createGain(); this.sp3dWet.gain.value = 0;
        this.sp3dConv = this.ctx.createConvolver(); this.sp3dConv.normalize = false;
        this.sp3dOut = this.ctx.createGain(); this.sp3dOut.gain.value = 1;
        this._sp3dReady = false;

        // ---- Master: bass-mono maker (M/S) keeps sub centred & phase-coherent ----
        this.msIn = this.ctx.createGain(); this.msIn.gain.value = 1;
        this.msBypass = this.ctx.createGain(); this.msBypass.gain.value = 0;
        this.msSplit = this.ctx.createChannelSplitter(2);
        this.msMerge = this.ctx.createChannelMerger(2);
        this.msML = this.ctx.createGain(); this.msML.gain.value = 0.5;
        this.msMR = this.ctx.createGain(); this.msMR.gain.value = 0.5;
        this.msM = this.ctx.createGain(); this.msM.gain.value = 1.0;
        this.msSL = this.ctx.createGain(); this.msSL.gain.value = 0.5;
        this.msSR = this.ctx.createGain(); this.msSR.gain.value = -0.5;
        this.msS = this.ctx.createGain(); this.msS.gain.value = 1.0;
        this.msSHP = this.ctx.createBiquadFilter(); this.msSHP.type = 'highpass'; this.msSHP.frequency.value = 120; this.msSHP.Q.value = 0.7071;
        this.msWidth = this.ctx.createGain(); this.msWidth.gain.value = 1.0;
        this.msOutLM = this.ctx.createGain(); this.msOutLM.gain.value = 1.0;
        this.msOutRM = this.ctx.createGain(); this.msOutRM.gain.value = 1.0;
        this.msOutLS = this.ctx.createGain(); this.msOutLS.gain.value = 1.0;
        this.msOutRS = this.ctx.createGain(); this.msOutRS.gain.value = -1.0;
        this.masterBus.connect(this.sp3dIn); this.sp3dIn.connect(this.sp3dDry); this.sp3dDry.connect(this.sp3dOut);
        this.sp3dIn.connect(this.sp3dConv); this.sp3dConv.connect(this.sp3dWet); this.sp3dWet.connect(this.sp3dOut);
        this.sp3dOut.connect(this.msIn); this.msIn.connect(this.msSplit);
        this.msSplit.connect(this.msML, 0); this.msML.connect(this.msM);
        this.msSplit.connect(this.msMR, 1); this.msMR.connect(this.msM);
        this.msSplit.connect(this.msSL, 0); this.msSL.connect(this.msS);
        this.msSplit.connect(this.msSR, 1); this.msSR.connect(this.msS);
        this.msS.connect(this.msSHP); this.msSHP.connect(this.msWidth);
        this.msM.connect(this.msOutLM); this.msOutLM.connect(this.msMerge, 0, 0);
        this.msM.connect(this.msOutRM); this.msOutRM.connect(this.msMerge, 0, 1);
        this.msWidth.connect(this.msOutLS); this.msOutLS.connect(this.msMerge, 0, 0);
        this.msWidth.connect(this.msOutRS); this.msOutRS.connect(this.msMerge, 0, 1);
        this.msMerge.connect(this.compressor);
        this.sp3dOut.connect(this.msBypass); this.msBypass.connect(this.compressor);

        // Mastering Output
        this.autoLevelGain = this.ctx.createGain();
        this.autoLevelGain.gain.value = 1.0;
        this.compressor.connect(this.makeupGain);
        // ---- 🌍 WORLD 7) linear-phase EQ (FFT-designed zero-phase FIR): dry / wet crossfade, wet = 1 when ready.
        // The FIR is linear (adds no harmonics); its only cost is a constant latency of half the filter length. ----
        this.lpDryGain = this.ctx.createGain(); this.lpDryGain.gain.value = 1;
        this.lpConv = this.ctx.createConvolver(); this.lpConv.normalize = false;
        this.lpWetGain = this.ctx.createGain(); this.lpWetGain.gain.value = 0;
        this._lpReady = false;
        this.makeupGain.connect(this.lpDryGain); this.lpDryGain.connect(this.autoLevelGain);
        this.makeupGain.connect(this.lpConv); this.lpConv.connect(this.lpWetGain); this.lpWetGain.connect(this.autoLevelGain);
        // 2026-12 loudness fix: post-compressor loudness trim + transparent safety output limiter.
        // LIVE MAX engines (crossfeed / early reflections / sub-harm) add energy before the mastering
        // compressor, which pushed peaks past 0 dBFS and let the OS/output stage clip and pull level.
        this.loudnessTrim = this.ctx.createGain();
        this.loudnessTrim.gain.value = 1.0;
        this.outputLimiter = this.ctx.createDynamicsCompressor();
        this.outputLimiter.threshold.value = -1.5;
        this.outputLimiter.knee.value = 2;
        this.outputLimiter.ratio.value = 20;
        this.outputLimiter.attack.value = 0.001;
        this.outputLimiter.release.value = 0.06;
        // Transparent soft-knee safety clipper: bends only residual peaks above ~0.78 FS (−2.2 dBFS) and never
        // exceeds 0.89 FS (−1.0 dBFS). The hard −1 dBFS ceiling is what keeps Bluetooth codec overshoot
        // (AAC/SBC decode can add ~0.5-1 dB of intersample peak) from clipping inside wireless earbuds.
        this.outputSafetyIn = this.ctx.createGain();
        this.outputSafetyIn.gain.value = 0.5; // maps ±2.0 FS into the waveshaper's ±1 domain
        this.outputSafety = this.ctx.createWaveShaper();
        {
          const N = 4097, curve = new Float32Array(N), T0 = 0.78, L = 0.89;
          for (let i = 0; i < N; i++) {
            const x = ((i / (N - 1)) * 2 - 1) * 2; // actual sample value in [-2, 2]
            const a = Math.abs(x), sgn = x < 0 ? -1 : 1;
            const y = a <= T0 ? a : T0 + (L - T0) * Math.tanh((a - T0) / (L - T0));
            curve[i] = sgn * y;
          }
          this.outputSafety.curve = curve;
          this.outputSafety.oversample = '4x';
        }
        // 🛡️ 2026-12-31: 4x オーバーサンプリングの補間フィルタは、クリッパーの天井 0.89 FS を
        // 1 サンプルだけ ~1.02 FS まで持ち上げる（リンギング）。Bluetooth のデコーダは 1.0 FS 超で
        // 即ハードクリップするので、その“はみ出し”だけを潰す最終天井（リニア通過 + 0.95 以上を
        // 0.985 FS へなだらかに丸める）を後段に置く。通常のサンプルには一切触らない。
        this.outputSafetyCeil = this.ctx.createWaveShaper();
        {
          const N2 = 2049, c2 = new Float32Array(N2), K = 0.95, R = 0.035;
          for (let i = 0; i < N2; i++) {
            const x = (i / (N2 - 1)) * 2 - 1;           // -1..1 のサンプル値（これを超える入力は端に張り付く）
            const a = Math.abs(x), sgn = x < 0 ? -1 : 1;
            c2[i] = sgn * (a <= K ? a : K + R * Math.tanh((a - K) / R));
          }
          this.outputSafetyCeil.curve = c2;
          this.outputSafetyCeil.oversample = 'none';
        }
        // 🧼 2026-12-30 素の音（クリーン）モード用のリニア・バイパス。ソフトクリッパーと並列に置き、通常は
        // safetyWet=1 / safetyDry=0、クリーン時は safetyWet=0 / safetyDry=2.0 へクロスフェードする
        // （カーブを差し替えないので切替時のポップ音が出ない）。outputSafetyIn(0.5) の分を 2.0 で戻す。
        this.safetyWetGain = this.ctx.createGain(); this.safetyWetGain.gain.value = 1;
        this.safetyDryGain = this.ctx.createGain(); this.safetyDryGain.gain.value = 0;
        // 💥 IMPACT BOOST guard (2026-12-29): fast "catch" limiter between the loudness trim and the
        // transparent output limiter. The 爆音 tier drives the chain hard; this stage absorbs the big
        // swings with a sub-ms attack so the final limiter + safety clipper only see small residuals —
        // no crackle, no level swings when 爆音 is combined with a lush venue IR. Ratio 1 (transparent)
        // in 自然 / A/B original.
        this.impactGuard = this.ctx.createDynamicsCompressor();
        this.impactGuard.threshold.value = 0;
        this.impactGuard.knee.value = 2;
        this.impactGuard.ratio.value = 1;
        // 2026-12-30: 0.8 ms attack turned the guard into a brick wall (it sat at −16 dB for whole songs in
        // 爆音, which is the "ぐちゃぐちゃ" the user heard). 2 ms lets the kick transient through first and
        // 120 ms release recovers between beats — it now only catches peaks instead of holding the level down.
        this.impactGuard.attack.value = 0.004;
        this.impactGuard.release.value = 0.18;
        // 🎤 2026-12-30: 低域バランス・ガバナー用の計測点（リミッター前）。出力リミッターはピークを抑えるので、
        // リミッター後のスペクトルで測ると「低域を抑え込んだ＝バランスが取れた」と誤認してしまう。
        // リミッターに実際に入る信号（マスターコンプ＋ガード通過後）の傾きで判定する。
        this.preLimAnalyser = this.ctx.createAnalyser();
        this.preLimAnalyser.fftSize = 4096;
        this.preLimAnalyser.smoothingTimeConstant = 0.5;
        this.preLimFreqData = new Float32Array(this.preLimAnalyser.frequencyBinCount);
        this.impactGuard.connect(this.preLimAnalyser);
        this.autoLevelGain.connect(this.loudnessTrim);
        this.loudnessTrim.connect(this.impactGuard);
        this.impactGuard.connect(this.outputLimiter);
        this.outputLimiter.connect(this.impactAttackEQ);
        this.impactAttackEQ.connect(this.impactVocalEQ);
        this.impactVocalEQ.connect(this.outputSafetyIn);
        this.outputSafetyIn.connect(this.outputSafety);
        this.outputSafety.connect(this.outputSafetyCeil);
        this.outputSafetyCeil.connect(this.safetyWetGain);
        this.safetyWetGain.connect(this.processedOutputGain);
        this.outputSafetyIn.connect(this.safetyDryGain);
        this.safetyDryGain.connect(this.processedOutputGain);
        this.processedOutputGain.connect(this.analyser);
        this.processedOutputGain.connect(this.masterAnalyser);
        this.sourceNode.connect(this.directOutputGain);
        this.directOutputGain.connect(this.analyser);
        // 🎧 Head-orientation spatial audio: a stereo panner at the very end rotates the whole sound field
        // when the phone turns (driven by DeviceOrientation while "頭の向き連動" is ON; pan = 0 otherwise).
        this.headPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        if (this.headPanner) {
          this.headPanner.pan.value = 0;
          this.analyser.connect(this.headPanner);
          this.headPanner.connect(this.ctx.destination);
        } else {
          this.analyser.connect(this.ctx.destination);
        }

        // Procedural Venue Ambience Chain
        this.initAmbienceNodes();

        this.dspReady = true;
        this.applyAcousticSettings();
        this.updateDspBadge();
        this.publishDebugState();
      } catch (_) {
        this.useFallback = true;
        state.audioFallbackMode = true;
        this.updateDspBadge();
        this.publishDebugState();
      }
    }

    initAmbienceNodes() {
      if (!this.ctx || this.ambGain) return;
      try {
        const sr = this.ctx.sampleRate;
        const dur = 4.0;
        const len = Math.floor(sr * dur);
        const fadeLen = Math.min(Math.floor(sr * 0.35), Math.floor(len * 0.25));
        const buf = this.ctx.createBuffer(2, len, sr);
        // Smooth pink-ish stereo crowd bed. The material is generated `fadeLen` samples LONGER than the
        // loop and the HEAD is crossfaded (equal-power) with that continuation, so the last sample flows
        // into the first sample of the loop in the original signal: truly seamless, no click every 4 s.
        // (The old code crossfaded the TAIL with the head, which still left a value jump at the wrap.)
        for (let ch = 0; ch < 2; ch++) {
          const src = new Float32Array(len + fadeLen);
          let b0 = 0, b1 = 0, b2 = 0;
          for (let i = 0; i < len + fadeLen; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.997 * b0 + white * 0.029;
            b1 = 0.985 * b1 + white * 0.032;
            b2 = 0.950 * b2 + white * 0.048;
            // Slow organic crowd swell — integer cycles per loop, so the modulation is loop-periodic too
            const swell = 0.85 + 0.15 * Math.sin(((i % len) / len) * Math.PI * 2 * (ch === 0 ? 2 : 3));
            src[i] = (b0 + b1 + b2 + white * 0.015) * swell;
          }
          const d = buf.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = src[i];
          for (let i = 0; i < fadeLen; i++) {
            const x = i / fadeLen;
            d[i] = src[len + i] * Math.cos(x * Math.PI * 0.5) + src[i] * Math.sin(x * Math.PI * 0.5);
          }
        }
        this.ambNoiseBuffer = buf;

        this.ambFilter1 = this.ctx.createBiquadFilter();
        this.ambFilter1.type = 'bandpass';
        this.ambFilter1.frequency.value = 650;
        this.ambFilter1.Q.value = 0.7;

        this.ambFilter2 = this.ctx.createBiquadFilter();
        this.ambFilter2.type = 'lowpass';
        this.ambFilter2.frequency.value = 1800;

        this.ambGain = this.ctx.createGain();
        this.ambGain.gain.value = 0.0;

        this.ambFilter1.connect(this.ambFilter2);
        this.ambFilter2.connect(this.ambGain);
        // 2026-12-29: the crowd bed is added AFTER the mastering limiter (processedOutputGain). Feeding it
        // into masterBus made the compressor react to the applause/crowd noise itself, so the music
        // dipped and swelled (音量が暴れる) whenever the crowd got loud at 爆音.
        this.ambGain.connect(this.processedOutputGain);

        this.ambSource = this.ctx.createBufferSource();
        this.ambSource.buffer = this.ambNoiseBuffer;
        this.ambSource.loop = true;
        this.ambSource.connect(this.ambFilter1);
        this.ambSource.start();
      } catch (_) {}
    }

    computeImageSourceReflections(venueKey, seatKey) {
      const SPEED_OF_SOUND = 343.0;
      const preset = VENUES[venueKey] || VENUES[DEFAULT_VENUE_KEY];
      const g = preset.proxyGeometry || VENUES[DEFAULT_VENUE_KEY].proxyGeometry;
      const src = g.source;
      const lis = (g.seats && g.seats[seatKey]) || g.seats.center;

      const dx = lis[0] - src[0];
      const dy = lis[1] - src[1];
      const dz = lis[2] - src[2];
      const dDirect = Math.max(0.5, Math.hypot(dx, dy, dz));

      const halfW = g.width * 0.5;
      const D = g.depth;
      const H = g.height;
      const [sx, sy, sz] = src;
      const [lx, ly, lz] = lis;

      // Simplified 1st-order + key 2nd-order image sources in proxy shoebox geometry
      const images = [
        { pos: [-2 * halfW - sx, sy, sz], refl: g.wallRefl, label: 'left_wall' },
        { pos: [2 * halfW - sx, sy, sz], refl: g.wallRefl, label: 'right_wall' },
        { pos: [sx, sy, 2 * H - sz], refl: g.ceilRefl, label: 'ceiling' },
        { pos: [sx, 2 * D - sy, sz], refl: g.rearRefl, label: 'rear_wall' },
        { pos: [sx, -sy, sz], refl: g.wallRefl * 0.85, label: 'stage_back' },
        { pos: [sx, sy, -sz], refl: g.floorRefl, label: 'floor' },
        // 2nd-order corner reflections for spatial envelopment
        { pos: [-2 * halfW - sx, sy, 2 * H - sz], refl: g.wallRefl * g.ceilRefl, label: 'left_ceil' },
        { pos: [2 * halfW - sx, sy, 2 * H - sz], refl: g.wallRefl * g.ceilRefl, label: 'right_ceil' },
        { pos: [-2 * halfW - sx, 2 * D - sy, sz], refl: g.wallRefl * g.rearRefl, label: 'left_rear' },
        { pos: [2 * halfW - sx, 2 * D - sy, sz], refl: g.wallRefl * g.rearRefl, label: 'right_rear' }
      ];

      // A finite stage canopy is distinct from the open sky: include its image
      // only when the reflected path intersects the assumed roof footprint.
      if (g.canopyHeight && g.canopyEndY && g.canopyHalfWidth && g.canopyRefl) {
        const imageZ = 2 * g.canopyHeight - sz;
        const fraction = (g.canopyHeight - lz) / (imageZ - lz);
        const hitX = lx + fraction * (sx - lx);
        const hitY = ly + fraction * (sy - ly);
        if (fraction > 0 && fraction < 1 && Math.abs(hitX) <= g.canopyHalfWidth && hitY >= 0 && hitY <= g.canopyEndY) {
          images.push({ pos: [sx, sy, imageZ], refl: g.canopyRefl, label: 'stage_canopy' });
        }
      }

      const taps = [];
      let minRelSec = Infinity;
      let minStructRelSec = Infinity;
      for (const img of images) {
        const [ix, iy, iz] = img.pos;
        const dRefl = Math.hypot(lx - ix, ly - iy, lz - iz);
        const relSec = Math.max(0.002, (dRefl - dDirect) / SPEED_OF_SOUND);
        if (relSec > 0.45 || img.refl <= 0.01) continue;
        if (relSec < minRelSec) minRelSec = relSec;
        if (img.label !== 'floor' && relSec < minStructRelSec) minStructRelSec = relSec;

        const distRatio = clamp(dDirect / Math.max(dRefl, 0.5), 0.06, 1.0);
        const amp = distRatio * img.refl * (g.earlyGain || 0.45);
        // Azimuth relative to listener facing stage (-y direction): negative = left, positive = right
        const az = Math.atan2(ix - lx, Math.abs(iy - ly) + 1.5);
        const pan = clamp(Math.sin(az), -0.92, 0.92);
        const gainL = amp * Math.sqrt(0.5 * (1 - pan));
        const gainR = amp * Math.sqrt(0.5 * (1 + pan));
        const itdSec = pan * 0.00062; // up to ~0.62ms interaural time difference
        taps.push({ relSec, gainL, gainR, itdSec, label: img.label });
      }

      taps.sort((a, b) => a.relSec - b.relSec);
      const safeMinRel = isFinite(minStructRelSec)
        ? minStructRelSec
        : (isFinite(minRelSec) ? minRelSec : 0.012);
      return {
        directDistM: dDirect,
        minRelSec: safeMinRel,
        firstEarlyMs: Math.round(safeMinRel * 1000),
        taps
      };
    }

    createImpulseResponse(venueKey, seatKey = state.seatPosition) {
      if (!this.ctx) return null;
      const cacheKey = `${venueKey}:${seatKey}`;
      if (this.irCache.has(cacheKey)) return this.irCache.get(cacheKey);

      const preset = VENUES[venueKey] || VENUES[DEFAULT_VENUE_KEY];
      const rt = preset.rt60Model || { low: 2.2, mid: 1.8, high: 1.2 };
      const g = preset.proxyGeometry || VENUES[DEFAULT_VENUE_KEY].proxyGeometry;
      const bal = g.lateBalance || [1.05, 1.0, 0.72];
      const geom = this.computeImageSourceReflections(venueKey, seatKey);

      const rate = this.ctx.sampleRate;
      const maxRt = Math.max(rt.low, rt.mid, rt.high);
      // Buffer covers the full -60 dB decay plus 15% margin, capped for mobile memory (max ~5.2 s stereo)
      const durSec = clamp(maxRt * 1.15, 0.40, 5.2);
      const length = Math.max(64, Math.floor(rate * durSec));
      const impulse = this.ctx.createBuffer(2, length, rate);

      // True exponential RT60 decay: exp(-ln(1000) * t / RT60) -> -60 dB at t = RT60
      const LN1000 = Math.log(1000);
      const lateOnsetSec = clamp(geom.minRelSec * 0.85, 0.004, 0.055);
      const lateFadeSec = clamp(0.018 + geom.minRelSec * 0.5, 0.015, 0.065);

      // 2nd-order (biquad) 3-band crossover: low < 320 Hz < mid < 2.6 kHz < high.
      // Complementary split (low + mid + high === white) keeps the tail spectrally neutral.
      const makeBiquad = (type, f0, Q) => {
        const w0 = (2 * Math.PI * f0) / rate;
        const cw = Math.cos(w0);
        const alpha = Math.sin(w0) / (2 * Q);
        const a0 = 1 + alpha;
        if (type === 'lp') return { b0: ((1 - cw) / 2) / a0, b1: (1 - cw) / a0, b2: ((1 - cw) / 2) / a0, a1: (-2 * cw) / a0, a2: (1 - alpha) / a0 };
        return { b0: ((1 + cw) / 2) / a0, b1: (-(1 + cw)) / a0, b2: ((1 + cw) / 2) / a0, a1: (-2 * cw) / a0, a2: (1 - alpha) / a0 };
      };
      const bqLow = makeBiquad('lp', 320, 0.7071);
      const bqHigh = makeBiquad('hp', 2600, 0.7071);

      // Deterministic per-venue/seat PRNG so A/B switching is repeatable and stable
      let seed = Math.floor(hashStr(cacheKey) * 2147483647) || 1337;
      const nextRand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed / 4294967295) * 2 - 1;
      };

      const channelEnergy = [0, 0];
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lz1 = 0, lz2 = 0, hz1 = 0, hz2 = 0;

        // 3-band independent exponential RT60 late diffuse tail
        for (let i = 0; i < length; i++) {
          const tSec = i / rate;
          const white = nextRand();
          const low = bqLow.b0 * white + lz1;
          lz1 = bqLow.b1 * white - bqLow.a1 * low + lz2;
          lz2 = bqLow.b2 * white - bqLow.a2 * low;
          const high = bqHigh.b0 * white + hz1;
          hz1 = bqHigh.b1 * white - bqHigh.a1 * high + hz2;
          hz2 = bqHigh.b2 * white - bqHigh.a2 * high;
          const mid = white - low - high;

          const envLow = Math.exp((-LN1000 * tSec) / Math.max(0.12, rt.low));
          const envMid = Math.exp((-LN1000 * tSec) / Math.max(0.12, rt.mid));
          const envHigh = Math.exp((-LN1000 * tSec) / Math.max(0.10, rt.high));

          const lateEnv = tSec < lateOnsetSec
            ? 0
            : Math.min(1, (tSec - lateOnsetSec) / lateFadeSec);

          const v = (low * envLow * bal[0] + mid * envMid * bal[1] + high * envHigh * bal[2]) * lateEnv * 0.42;
          data[i] = Number.isFinite(v) ? v : 0;
        }

        // Stamp image-source early reflections with fractional-sample accuracy (linear interpolation)
        // so first-reflection timing is not quantised to whole samples at 44.1/48 kHz.
        for (const tap of geom.taps) {
          const delaySec = Math.max(0.001, tap.relSec + (ch === 0 ? -tap.itdSec * 0.5 : tap.itdSec * 0.5));
          const pos = delaySec * rate;
          const i0 = Math.floor(pos);
          const frac = pos - i0;
          if (i0 > 1 && i0 < length - 8) {
            const gain = (ch === 0 ? tap.gainL : tap.gainR) * 0.85;
            if (Number.isFinite(gain)) {
              data[i0] += gain * (1 - frac);
              data[i0 + 1] += gain * frac;
              data[i0 + 1] += gain * 0.42;
              data[i0 + 4] -= gain * 0.12;
            }
          }
        }

        // Gentle 3 ms fade-out at the very end of the tail to avoid truncation artefacts
        const fadeN = Math.min(Math.floor(rate * 0.003), Math.floor(length * 0.1));
        for (let i = 0; i < fadeN; i++) {
          const k = 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeN);
          data[length - 1 - i] *= k;
        }

        // Measure per-channel energy (sum of squares)
        let ss = 0;
        for (let i = 0; i < length; i++) {
          const v = data[i];
          ss += v * v;
        }
        channelEnergy[ch] = ss;
      }

      // Energy-normalise each channel to exactly 1.0 (sum of squares).
      // With convolver.normalize = false this makes the wet RMS equal to (input RMS x wetGain),
      // so the wet/dry balance is exact, predictable and identical across venues and seats.
      for (let ch = 0; ch < 2; ch++) {
        const ss = channelEnergy[ch];
        if (!(ss > 1e-12) || !Number.isFinite(ss)) continue;
        const scale = 1 / Math.sqrt(ss);
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const v = data[i] * scale;
          data[i] = Number.isFinite(v) ? clamp(v, -0.98, 0.98) : 0;
        }
      }

      this.irMeta = this.irMeta || {};
      this.irMeta[cacheKey] = {
        seconds: Number(durSec.toFixed(2)),
        samples: length,
        energyPerChannel: 1.0,
        normalized: false
      };
      this.irCache.set(cacheKey, impulse);
      return impulse;
    }

    computeEffectiveParams() {
      const preset = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
      const geom = this.computeImageSourceReflections(state.venue, state.seatPosition);
      const rt = preset.rt60Model || { low: 2.0, mid: 1.6, high: 1.1 };
      if (state.dspBypass) {
        return {
          bypass: true,
          dry: 1.0,
          wet: 0.0,
          preDelaySec: 0.0,
          directDistM: Math.round(geom.directDistM),
          firstEarlyMs: geom.firstEarlyMs,
          rt60Model: rt,
          subGain: 0,
          punchGain: 0,
          bodyGain: 0,
          vocalGain: 0,
          highGain: 0,
          airFreq: 20000,
          wetLpFreq: 20000,
          slapSec: 0.01,
          slapGain: 0,
          warmDrive: 0,
          warmMix: 0,
          makeup: 1.0,
          hapticBoost: 1.0,
          spatial: null,
          subHarmGain: 0,
          early: { d1: 0.01, g1: 0, d2: 0.02, g2: 0 },
          bassMono: false,
          sideWidth: 1.0,
          loudnessTrim: 1.0,
          outLimiterThreshold: -1.5,
          songTune: null,
          deviceEq: [0, 0, 0, 0, 0, 0],
          bassExtGain: 0,
          linearPhaseOn: false,
          spatial3dOn: false,
          spatial3dStrength: 0,
          loudnessGainDb: 0,
          outAutoHeadroomDb: 0,
          limiter: { threshold: -3.5, knee: 6, ratio: 4.0, attack: 0.004, release: 0.18 }
        };
      }

      // 🌍 WORLD: output profile + auto kind are needed by the 3D spatial / device EQ / headroom engines below
      const profNow = state.outputProfile || 'auto';
      const autoKind = (state.outputAuto && state.outputAuto.detected) || 'auto';
      // 🌍 WORLD 2) 360° spatial audio is for headphones / earbuds only — never on speakers, phone speaker or car
      const spatial3dOn = !!state.spatial3dEnabled && !(profNow === 'phone' || profNow === 'speaker' || profNow === 'car'
        || (profNow === 'auto' && (autoKind === 'phone' || autoKind === 'speaker' || autoKind === 'car')));
      const seat = SEAT_POSITIONS[state.seatPosition] || SEAT_POSITIONS.center;
      const dry = clamp(preset.dry * seat.dryMult, 0.55, 1.08);
      let wet = clamp(preset.wet * seat.wetMult, 0.04, 0.82);
      // Early-reflection relative delays live inside the image-source IR; keep preDelay node at 0 to avoid double-counting.
      const preDelaySec = 0.0;
      let airFreq = clamp(preset.airFreq * seat.airMult, 7200, 20000);
      let subGain = clamp(preset.subGain + seat.subAdd, -3, 8.5);
      // 迫力: 64Hzキック/サブパンチ帯は最前列でさらに押し出す
      let punchGain = clamp((preset.punchGain || 0) + (state.seatPosition === 'front' ? 0.5 : 0), 0, 8.0);
      let vocalGain = clamp(preset.vocalGain + seat.vocalAdd, -4, 5.5);
      let limThresh = preset.limiterThresh != null ? preset.limiterThresh : (preset.warmMix > 0.01 ? -4.0 : -3.5);
      let limRatio = preset.limiterRatio != null ? preset.limiterRatio : 4.0;
      // LIVE MAX: seat-dependent spatial & early-reflection model.
      // front  = close to the PA stacks: strong direct sound, minimal crossfeed (pinpoint, in-your-face).
      // center = reference seat: moderate crossfeed + ITD, balanced early energy.
      // back   = far from stage: more inter-aural blending (wider ITD, more crossfeed), darker air tone and stronger wall/ceiling early reflections.
      const spatialMap = {
        front: { cf: 0.10, itd: 0.00012, tone: 20000, erD: 0.62, erG: 0.52 },
        center: { cf: 0.20, itd: 0.00026, tone: 18000, erD: 1.0, erG: 1.0 },
        back: { cf: 0.32, itd: 0.00044, tone: 12500, erD: 1.45, erG: 1.75 },
        // 🎚️ FOH (mix position): what the engineer hears — tight direct sound, controlled early reflections, a touch of room
        foh: { cf: 0.16, itd: 0.00020, tone: 19000, erD: 0.86, erG: 0.80 }
      };
      const sp = spatialMap[state.seatPosition] || spatialMap.center;
      const baseEarlySec = clamp((geom.firstEarlyMs || 16) / 1000, 0.006, 0.045);
      const earlyD1 = clamp(baseEarlySec * sp.erD, 0.004, 0.085);
      const earlyD2 = clamp(earlyD1 * 1.72, 0.007, 0.14);
      const erMaster = preset.earlyRefGain != null ? preset.earlyRefGain : 1.0;
      // 🌍 WORLD 2) when the 360° binaural engine is on, halve the legacy crossfeed so the two never double up
      const spatial = state.spatialAudioEnabled ? { cf: sp.cf * (spatial3dOn ? 0.5 : 1), itd: sp.itd * (spatial3dOn ? 0.6 : 1), tone: sp.tone } : null;
      let subHarmGain = state.subHarmEnabled
        ? clamp(0.055 + Math.max(0, preset.subGain) * 0.027 + Math.max(0, preset.punchGain || 0) * 0.012, 0.06, 0.22)
        : 0;
      const early = state.earlyRefEnabled
        ? { d1: earlyD1, g1: 0.075 * sp.erG * erMaster, d2: earlyD2, g2: 0.046 * sp.erG * erMaster }
        : { d1: earlyD1, g1: 0, d2: earlyD2, g2: 0 };
      let sideWidth = preset.sideWidth != null ? clamp(preset.sideWidth, 0.9, 1.18) : 1.0;
      let bodyGain = preset.bodyGain;
      let highGain = preset.highGain;
      let makeup = clamp(preset.makeup || 1.0, 0.9, 1.22);
      let warmMix = preset.warmMix || 0;
      let warmDrive = preset.warmDrive || 0;

      // 🔊 PAシステム（スピーカー）レイヤー (2026-12-30): 会場の残響・反射とは別に、PA ブランドごとの
      // 性格（低域の締まり/量感・低中域のクリーンさ・高域の質感・ダイナミクス）を会場パラメータに上乗せする。
      // 原音A/B（dspBypass）はこの関数の先頭で早期リターンするので適用されない。
      const paPreset = (typeof PA_SYSTEMS !== 'undefined' && state.paSystem && PA_SYSTEMS[state.paSystem]) ? PA_SYSTEMS[state.paSystem] : null;
      if (paPreset && paPreset.dsp) {
        const pd = paPreset.dsp;
        subGain = clamp(subGain + (pd.sub || 0), -3, 8.5);
        punchGain = clamp(punchGain + (pd.punch || 0), 0, 8.0);
        bodyGain = clamp(bodyGain + (pd.body || 0), -8, 4);
        vocalGain = clamp(vocalGain + (pd.vocal || 0), -4, 5.5);
        highGain = clamp(highGain + (pd.high || 0), -8, 8);
        airFreq = clamp(airFreq * (pd.airMul || 1), 7200, 20000);
        sideWidth = clamp(sideWidth + (pd.width || 0), 0.9, 1.18);
        makeup = clamp(makeup * (pd.makeupMul || 1), 0.9, 1.22);
        warmMix = clamp(warmMix * (pd.warmMul || 1), 0, 0.42);
        warmDrive = clamp(warmDrive * (pd.driveMul || 1), 0, 1.5);
        wet = clamp(wet * (pd.wetMul || 1), 0.04, 0.82);
        limThresh = clamp(limThresh + (pd.limThresh || 0), -12, -1.5);
        limRatio = clamp(limRatio * (pd.limRatioMul || 1), 2.2, 14);
        if (subHarmGain > 0) subHarmGain = clamp(subHarmGain + (pd.subHarm || 0), 0, 0.30);
      }

      // 🎼 SONG MATCH: per-song automatic tuning offsets (additive on top of venue + seat + LIVE MAX, never in A/B bypass)
      // Every offset is passed through fin(): a single NaN/Infinity from analysis would otherwise poison
      // the whole parameter set and could throw inside setTargetAtTime (aborting applyAcousticSettings).
      const songOffRaw = getActiveSongOffsets();
      const songOff = songOffRaw ? {
        sub: fin(songOffRaw.sub, 0),
        punch: fin(songOffRaw.punch, 0),
        body: fin(songOffRaw.body, 0),
        vocal: fin(songOffRaw.vocal, 0),
        high: fin(songOffRaw.high, 0),
        airMul: fin(songOffRaw.airMul, 1),
        wetMul: fin(songOffRaw.wetMul, 1),
        makeupMul: fin(songOffRaw.makeupMul, 1),
        sideWidthMul: fin(songOffRaw.sideWidthMul, 1),
        subHarmMul: fin(songOffRaw.subHarmMul, 1),
        limiterThresh: fin(songOffRaw.limiterThresh, 0),
        limiterRatioMul: fin(songOffRaw.limiterRatioMul, 1),
        lowGuard: fin(songOffRaw.lowGuard, 1),
        loudnessGainDb: fin(songOffRaw.loudnessGainDb, 0),
        genre: songOffRaw.genre || null
      } : null;
      if (songOff) {
        subGain = clamp(subGain + (songOff.sub || 0), -4, 10);
        punchGain = clamp(punchGain + (songOff.punch || 0), 0, 10);
        bodyGain = clamp(bodyGain + (songOff.body || 0), -5.5, 4);
        vocalGain = clamp(vocalGain + (songOff.vocal || 0), -5, 6.5);
        highGain = clamp(highGain + (songOff.high || 0), -5, 5);
        airFreq = clamp(airFreq * (songOff.airMul || 1), 7200, 20000);
        wet = clamp(wet * (songOff.wetMul || 1), 0.04, 0.82);
        makeup = clamp(makeup * (songOff.makeupMul || 1), 0.88, 1.32);
        sideWidth = clamp(sideWidth * (songOff.sideWidthMul || 1), 0.86, 1.22);
        subHarmGain = clamp(subHarmGain * (songOff.subHarmMul || 1), 0, 0.28);
        limThresh = clamp(limThresh + (songOff.limiterThresh || 0), -6.5, -1.5);
        limRatio = clamp(limRatio * (songOff.limiterRatioMul || 1), 2.2, 9);
      }

      // 2026-12 loudness fix: a small loudness trim on the processed path restores the perceived level that
      // clipping / OS output limiting used to take away. A transparent safety limiter follows it so the
      // processed output never exceeds ~-1 dBFS (no clipping, no distortion, no system volume pull-down).
      // 2026-12 LIVE MAX FINAL: output profile compensation (earbuds / phone speaker / BT speaker / headphones)
      // and a venue reverb trim, applied AFTER the per-song offsets so they always stack additively.
      const prof = (typeof OUTPUT_PROFILES !== 'undefined' && OUTPUT_PROFILES[state.outputProfile]) || null;
      let profDisableSpatial = false;
      let carPresence = 0, carMud = 0;
      if (prof) {
        subGain = clamp(subGain + (prof.sub || 0), 0, 14);
        punchGain = clamp(punchGain + (prof.punch || 0), 0, 12);
        highGain = clamp(highGain + (prof.high || 0), 0, 12);
        bodyGain = clamp(bodyGain + (prof.body || 0), 0, 12);
        vocalGain = clamp(vocalGain + (prof.vocal || 0), -5, 7);
        subHarmGain = clamp(subHarmGain * (prof.subHarmMul || 1), 0, 0.3);
        sideWidth = clamp(sideWidth * (prof.widthMul || 1), 0.86, 1.25);
        wet = clamp(wet * (prof.wetMul || 1), 0.04, 0.82);
        if (prof.disableSpatial) profDisableSpatial = true;
        carPresence = clamp(prof.carPresence || 0, 0, 6);
        carMud = clamp(prof.carMud || 0, -5, 0);
      }
      const rvTrim = clamp(Number(state.reverbTrim) || 0, -40, 40) / 100;
      if (rvTrim !== 0) wet = clamp(wet * (1 + rvTrim), 0.04, 0.82);
      let loudnessTrim = 1.30;
      let wetLpFreq = preset.wetLpFreq;   // 残響リターンのローパス（空気感・透明感）
      let outLimiterThreshold = -2.0;
      let slapGain = preset.slapGain * (state.seatPosition === 'back' ? 1.25 : state.seatPosition === 'front' ? 0.65 : state.seatPosition === 'foh' ? 0.85 : 1.0);
      // 🎙️ LIVE音源モード: a real live recording already contains the hall's reverb, applause and crowd air.
      // Stacking the full venue IR on top doubles the reverb and muddies it → pull the wet path back hard,
      // soften the slap / early reflections, and keep the recording's own atmosphere intact.
      const liveSrc = isLiveSourceTrack(state.currentTrack);
      if (liveSrc) {
        wet = clamp(wet * 0.34, 0.02, 0.3);
        slapGain = slapGain * 0.45;
        early.g1 *= 0.55;
        early.g2 *= 0.55;
      }

      // 💥 IMPACT BOOST (2026-12-29): 「あからさまな迫力・LIVE感」
      // Everything below is multiplied on top of the venue + seat + per-song + output-profile values.
      // natural = exactly the previous tuning (no boost). strong / insane progressively push: bass weight &
      // kick punch, 80-160 Hz harmonics (felt on small earbuds), loudness (more drive into the mastering
      // limiter, never more peak), reverb / early reflections / stereo width, crowd & ambience.
      // A/B original (dspBypass) returns early above, so the original path stays 100% untouched.
      const impactOn = !!state.impactBoostEnabled;
      // NOTE: the engine constructor calls publishDebugState() before IMPACT_TIERS is assigned (var hoisting),
      // so the table lookup is guarded and falls back to natural (no boost) during that first call.
      const tierTable = (typeof IMPACT_TIERS !== 'undefined' && IMPACT_TIERS) ? IMPACT_TIERS : null;
      const imNatural = (tierTable && tierTable.natural) || { key: 'natural', label: '自然', icon: '🌿' };
      const impactTierObj = (tierTable && (tierTable[state.impactTier] || tierTable.strong)) || imNatural;
      const im = impactOn ? impactTierObj : imNatural;
      let impactLowGain = 0, impactLowDrive = 0, impactLowMakeup = 1, impactExcGain = 0, impactPunchBand = 0;
      let impactAttackBand = 0, impactHapticMul = 1, impactVocalBand = 0, impactMudCut = 0;
      let impactGuardThresh = 0, impactGuardRatio = 1, impactLowPumpMax = 1.0;
      if (impactOn) {
        // LIVE recordings already carry their own hall reverb: keep the reverb-side boost gentler there
        const liveAtten = liveSrc ? 0.35 : 1;
        const mulTo = (m) => 1 + (((m == null ? 1 : m) - 1) * liveAtten);
        // ---- 2026-12-29 stability governor (爆音×LIVE会場で音が乱れる対策) ----
        // A lush hall (wet 0.35–0.5) combined with 爆音's reverb ×2.4 used to push wet to 0.9 and the stereo
        // width to 2.2: the reverb summed as loud as the dry music, the master compressor pumped on every
        // bass beat and the limiter tore the waveform (crackle / mush / level swings). Now the extra
        // reverb / early / slapback is scaled by how wet the venue already is (dry venues get the full
        // lift, already-lush halls ~45%) and every path has a hard ceiling.
        const wetLoad = clamp((wet - 0.12) / 0.30, 0, 1);
        const wetHead = 1 - 0.55 * wetLoad;
        const wetBase = wet, earlyBase1 = early.g1, earlyBase2 = early.g2, slapBase = slapGain, widthBase = sideWidth;
        const earlyCap = im.earlyCap != null ? im.earlyCap : 0.22;
        const slapCap = im.slapCap != null ? im.slapCap : 0.24;
        subGain = clamp(subGain + (im.subAdd || 0), 0, 16);
        punchGain = clamp(punchGain + (im.punchAdd || 0), 0, 16);
        subHarmGain = clamp(subHarmGain * (im.harmMul || 1), 0, 0.42);
        // A venue that already runs hot PA saturation (Kアリーナ 0.20, 武道館 0.18…) must not be stacked to
        // 0.44+ — that was the biggest single source of the 爆音×LIVE会場 "音が割れる" (THD on a 1 kHz tone
        // jumped from 7.7% to 48%). The tier's added saturation fades out as the venue's own rises.
        warmMix = clamp(warmMix + (im.warmMixAdd || 0) * (1 - clamp(warmMix / 0.24, 0, 1) * 0.90), 0, 0.42);
        warmDrive = clamp(warmDrive * (im.warmDriveMul || 1), 0, 1.5);
        makeup = clamp(makeup * (im.makeupMul || 1), 0.9, 2.2);
        // ✨ 綺麗さ: 高域の繊細なエア感と、残響テールの明るさ（こもり感のない透明な余韻）
        highGain = clamp(highGain + (im.highAdd || 0), -8, 10);
        wetLpFreq = clamp(wetLpFreq * (im.wetLpMul || 1), 4000, 16000);
        loudnessTrim = clamp(loudnessTrim * (im.trimMul || 1), 1.0, 3.0);
        limThresh = clamp(limThresh + (im.limThreshAdd || 0), -16, -1.5);
        limRatio = clamp(limRatio * (im.limRatioMul || 1), 2.2, 14);
        outLimiterThreshold = clamp(im.outLim != null ? im.outLim : -2.0, -3, -0.4);
        wet = clamp(wetBase * (1 + (mulTo(im.wetMul) - 1) * wetHead), 0.04, im.wetCap != null ? im.wetCap : 0.6);
        early.g1 = clamp(earlyBase1 * (1 + (mulTo(im.earlyMul) - 1) * wetHead), 0, earlyCap);
        early.g2 = clamp(earlyBase2 * (1 + (mulTo(im.earlyMul) - 1) * wetHead), 0, earlyCap * 0.8);
        slapGain = clamp(slapBase * (1 + (mulTo(im.slapMul) - 1) * wetHead), 0, slapCap);
        sideWidth = clamp(widthBase * (im.widthMul || 1), 0.86, im.widthCap != null ? im.widthCap : 1.4);
        impactLowGain = clamp(im.lowGain || 0, 0, 0.95);
        impactLowDrive = clamp(im.lowDrive || 0, -12, 12);
        impactLowMakeup = clamp(im.lowMakeup || 1, 1, 2.0);
        impactExcGain = clamp(im.excGain || 0, 0, 0.62);
        impactPunchBand = clamp(im.punchBandAdd || 0, 0, 10.5);
        impactAttackBand = clamp(im.attackAdd || 0, 0, 6);
        impactHapticMul = clamp(im.hapticMul || 1, 1, 1.35);
        // 🎤 ボーカル優先度 (2026-12-30 後半): 0=控えめ / 1=標準 / 2=強め / 3=最強。声のEQと濁り取りを段階的に増減
        const vpLvl = clamp(Math.round(Number(state.vocalPriority) || 0), 0, 3);
        const vpVocalMul = [0.55, 1.0, 1.28, 1.55][vpLvl];
        const vpMudMul = [0.6, 1.0, 1.2, 1.4][vpLvl];
        impactVocalBand = clamp((im.vocalAdd || 0) * vpVocalMul, 0, 8.5);
        impactMudCut = clamp((im.mudCut || 0) * vpMudMul, 0, 6);
        if (impactMudCut) carMud = clamp(carMud - impactMudCut, -5, 0);   // 220 Hz の濁りを削って声の抜けを作る
        impactGuardThresh = clamp(im.guardThresh != null ? im.guardThresh : 0, -12, 0);
        impactGuardRatio = clamp(im.guardRatio || 1, 1, 20);
        impactLowPumpMax = clamp(im.lowPumpMax || 1, 1, 1.35);
      }

      // 🧼 2026-12-30 曲別・低域歪みガード: 曲の解析で「低域が重く・詰まっていて・割れやすい」と判定された曲は、
      // 歪みを生む押し込み（低域エンジンのコンプ/メイクアップ/ポンプ・倍音サブ・エキサイター・暖色サチュレーション）を
      // 自動で下げる。量感は歪みの出ない EQ（122Hz のドン・サブ）と会場残響の厚みで補う。ユーザー操作は不要。
      const lowGuard = songOff ? clamp(fin(songOff.lowGuard, 1), 0.3, 1) : 1;
      if (lowGuard < 0.999) {
        const gk = 1 - lowGuard;                        // 0〜0.7
        impactLowGain = clamp(impactLowGain * lowGuard, 0, 0.95);
        impactLowDrive = clamp(impactLowDrive * (1 - gk * 0.55), -12, 12);
        impactLowMakeup = 1 + (impactLowMakeup - 1) * lowGuard;
        impactExcGain = clamp(impactExcGain * (1 - gk * 0.50), 0, 0.62);
        impactLowPumpMax = 1 + (impactLowPumpMax - 1) * lowGuard;
        subHarmGain = clamp(subHarmGain * (1 - gk * 0.45), 0, 0.42);
        warmMix = clamp(warmMix * (1 - gk * 0.40), 0, 0.42);
        punchGain = clamp(punchGain + gk * 1.7, 0, 16);   // 122Hz の「ドン」で量感を補填
        subGain = clamp(subGain + gk * 0.7, 0, 16);
        wet = clamp(wet * (1 + gk * 0.20), 0.04, 0.82);   // 会場残響の厚みで迫力を補填
      }

      // 🎧 出力先別ガード (2026-12-30): Bluetooth イヤホン / ヘッドホンは小型ドライバーで許容入力が小さく、
      // A2DP のコーデック段でも 0 dBFS 付近の信号が歪みやすい（実機 Liberty 4 Pro で「割れる・ぐちゃぐちゃ」
      // と感じられた最大の要因）。ヘッドホン系の出力のときだけ（手動で「🎧 ヘッドホン/イヤホン」を選んだ、
      // または自動判定が headphone のとき）、ヘッドルームを 1 dB 深くとり、歪み系と押し込みを自動で抑える。
      // スマホスピーカー / Bluetoothスピーカー / 車載 / 会場標準は従来どおり。
      const hpLike = profNow === 'headphone' || (profNow === 'auto' && autoKind === 'headphone');
      const btLike = hpLike && (autoKind === 'headphone' || /bluetooth/i.test(String((state.outputAuto && state.outputAuto.reason) || '')));
      const outputGuard = { active: false, kind: 'none', headroomDb: 0, driveTrim: 1, excTrim: 1, satTrim: 1, guardRatioMul: 1 };
      if (impactOn && hpLike && im.key && im.key !== 'natural') {
        outLimiterThreshold = clamp(outLimiterThreshold - 1.0, -3, -0.4);   // more headroom before the DAC/codec
        impactExcGain = clamp(impactExcGain * 0.78, 0, 0.62);                // fewer harmonics → less edge
        warmMix = clamp(warmMix * 0.70, 0, 0.42);                             // less PA saturation
        impactGuardRatio = clamp(impactGuardRatio * 0.65, 1, 20);             // guard only catches peaks
        impactGuardThresh = clamp(impactGuardThresh + 0.8, -12, 0);           // …and engages later
        loudnessTrim = clamp(loudnessTrim * 0.94, 1.0, 3.0);                  // a hair less drive
        outputGuard.active = true;
        outputGuard.kind = btLike ? 'bluetooth-headphone' : 'headphone';
        outputGuard.headroomDb = 1.0;
        outputGuard.driveTrim = 0.94;
        outputGuard.excTrim = 0.78;
        outputGuard.satTrim = 0.70;
        outputGuard.guardRatioMul = 0.65;
      }
      // 🚗 車載スピーカー用ガード (2026-12-31): 車載プロファイルは 100〜160Hz +4dB / 3.1kHz +3.5dB /
      // 高域 +2.5dB を持ち上げるぶん、マスターが出力リミッターとソフトクリッパー（0.78 FS から曲げる）に
      // 常時ぶつかりやすい。実機の車内では連続的な歪み（ブチブチ・粒立ちの荒れ）として聞こえるため、
      // 音色（こもり補正・明瞭度）はそのままに、天井へ叩き込む“押し込み量”だけを自動で下げて余裕を作る。
      const carLike = profNow === 'car' || (profNow === 'auto' && autoKind === 'car');
      if (impactOn && carLike && im.key && im.key !== 'natural' && !outputGuard.active) {
        outLimiterThreshold = clamp(outLimiterThreshold - 0.9, -3, -0.4);   // クリッパー前の余裕を +0.9 dB
        impactExcGain = clamp(impactExcGain * 0.62, 0, 0.62);                // 高域の倍音（耳に刺さる成分）を抑制
        warmMix = clamp(warmMix * 0.65, 0, 0.42);                             // PA サチュレーションを抑制
        impactGuardRatio = clamp(impactGuardRatio * 0.68, 1, 20);             // ガードは大きなピークだけ拾う
        impactGuardThresh = clamp(impactGuardThresh + 0.7, -12, 0);
        loudnessTrim = clamp(loudnessTrim * 0.89, 1.0, 3.0);                  // 押し込みを少し戻す（音量は天井で保たれる）
        outputGuard.active = true;
        outputGuard.kind = 'car';
        outputGuard.headroomDb = 0.9;
        outputGuard.driveTrim = 0.89;
        outputGuard.excTrim = 0.62;
        outputGuard.satTrim = 0.70;
        outputGuard.guardRatioMul = 0.68;
      }

      // 📱 スピーカー系（スマホ / Bluetooth スピーカー / 自動判定のスピーカー）も同じ理屈で、
      // 内蔵アンプと小型ユニットは 0.9dB 近い余裕がないと歪む。車載より控えめ（-0.6dB）の余裕だけ足し、
      // 音色（こもり補正・明瞭度・声の押し出し）は触らない。
      const spkLike = !outputGuard.active && (profNow === 'phone' || profNow === 'speaker'
        || (profNow === 'auto' && autoKind !== 'headphone' && autoKind !== 'car'));
      if (impactOn && spkLike && im.key && im.key !== 'natural') {
        outLimiterThreshold = clamp(outLimiterThreshold - 0.35, -3, -0.4);  // 天井はわずかだけ下げる（音量優先）
        impactExcGain = clamp(impactExcGain * 0.82, 0, 0.62);
        warmMix = clamp(warmMix * 0.82, 0, 0.42);
        // ガード（impactGuard）の閾値・比率は触らない：爆音の押し込みと音量差を保つため
        // loudnessTrim は触らない（強度間の音量差・声の前に出る感じをそのまま保つ）
        outputGuard.active = true;
        outputGuard.kind = 'speaker';
        outputGuard.headroomDb = 0.35;
        outputGuard.driveTrim = 1.0;
        outputGuard.excTrim = 0.82;
        outputGuard.satTrim = 0.82;
        outputGuard.guardRatioMul = 1.0;
      }
      // 🧼 素の音（クリーン）モード: 歪み系（暖色サチュレーション・倍音サブ・低域エンジン・エキサイター・
      // ソフトクリッパー）を全バイパスする「保険」。会場のEQ・残響・定位・音量バランス・リミッターは残す。
      // 通常は手動OFF（state.cleanMode=false）で、曲の解析が「歪みが避けられない」と判定した時だけ
      // state.cleanModeAuto が立つ（cleanManualOff の間は自動選択を抑止）。
      const cleanAuto = !!state.cleanModeAuto && !state.cleanManualOff;
      const cleanOn = !!(state.cleanMode || cleanAuto);
      if (cleanOn) {
        warmMix = 0; warmDrive = 0;
        subHarmGain = 0;
        impactLowGain = 0; impactLowDrive = 0; impactLowMakeup = 1; impactExcGain = 0;
        impactLowPumpMax = 1.0;
      }

      // ================= 🌍 WORLD-CLASS ENGINE (2026-12-31) =================
      // 4) LUFS loudness normalisation: the per-song LUFS gain is multiplied into loudnessTrim (one place, one gain),
      //    and runLiveMaxAnalysis pins autoLevelGain to 1.0 while this gain is active → never double-counted.
      const lufsGainDb = (state.loudnessNormalizeEnabled && songOff) ? clamp(fin(songOff.loudnessGainDb, 0), -4.0, 1.5) : 0;  // profile already caps the lift by peak headroom
      if (Math.abs(lufsGainDb) >= 0.05) loudnessTrim = clamp(loudnessTrim * Math.pow(10, lufsGainDb / 20), 0.75, 3.6);
      // 5) output-limit auto-detection: extra headroom (dB) learned for this exact output profile
      let outAutoHeadroomDb = 0;
      if (state.outputLimitAutoEnabled && state.outputLimitAuto && state.outputLimitAuto.profile === `${profNow}|${autoKind}`) {
        outAutoHeadroomDb = clamp(fin(state.outputLimitAuto.headroomDb, 0), 0, 2.0);
      }
      if (outAutoHeadroomDb > 0) outLimiterThreshold = clamp(outLimiterThreshold - outAutoHeadroomDb, -5.5, -0.4);
      // 6) distortion-free bass extension (clean 42 Hz low shelf), gated by the per-song low-end guard + clean mode
      const bassExtGain = (!state.bassExtEnabled || cleanOn) ? 0 : clamp((0.75 + subGain * 0.035) * lowGuard, 0.35, 1.3);
      // 3) device-specific correction EQ (6 bands) — all zero when disabled or no profile
      const deviceEq = getDeviceEqBands();
      const spatial3dStrength = clamp(fin(state.spatial3dStrength, 0.8), 0, 1.2);
      const linearPhaseOn = !!state.linearPhaseEnabled;

      return {
        bypass: false,
        deviceEq,
        bassExtGain,
        linearPhaseOn,
        spatial3dOn,
        spatial3dStrength,
        loudnessGainDb: lufsGainDb,
        outAutoHeadroomDb,
        dry,
        wet,
        preDelaySec,
        directDistM: Math.round(geom.directDistM),
        firstEarlyMs: geom.firstEarlyMs,
        rt60Model: rt,
        subGain,
        punchGain,
        bodyGain,
        vocalGain,
        highGain,
        airFreq,
        wetLpFreq,
        slapSec: preset.slapSec,
        slapGain,
        warmDrive,
        warmMix,
        makeup,
        hapticBoost: clamp((preset.hapticBoost || 1.0) * (impactOn ? impactHapticMul : 1), 0.8, 1.6),
        spatial: profDisableSpatial ? null : spatial,
        subHarmGain,
        early,
        bassMono: state.bassMonoEnabled,
        sideWidth,
        loudnessTrim,
        outLimiterThreshold,
        carPresence,
        carMud,
        outputProfile: state.outputProfile,
        reverbTrim: Number(state.reverbTrim) || 0,
        liveSource: liveSrc,
        impact: {
          enabled: impactOn,
          tier: im.key,
          label: im.label,
          lowGain: impactLowGain,
          lowDrive: impactLowDrive,
          lowMakeup: impactLowMakeup,
          excGain: impactExcGain,
          punchBand: impactPunchBand,
          attackBand: impactAttackBand,
          vocalBand: impactVocalBand,
          guardThresh: impactGuardThresh,
          guardRatio: impactGuardRatio,
          lowPumpMax: impactLowPumpMax,
          lowGuard,
          cleanMode: cleanOn,
          outputGuard,
          crowdMul: impactOn ? (im.crowdMul || 1) : 1,
          ambMul: impactOn ? (im.ambMul || 1) : 1,
          flashMul: impactOn ? (im.flashMul || 1) : 1,
          chorusMul: impactOn ? (im.chorusMul || 1) : 1
        },
        cleanMode: cleanOn,
        cleanAuto: cleanAuto && !state.cleanMode,
        lowGuard,
        songTune: songOff && state.songProfile ? {
          trackId: state.songProfile.trackId,
          source: state.songProfile.source,
          tags: state.songProfile.tags,
          changes: state.songProfile.changes,
          offsets: songOff,
          summary: state.songProfile.summary
        } : null,
        limiter: {
          threshold: limThresh,
          knee: 5,
          ratio: limRatio,
          attack: 0.003,
          release: 0.14
        }
      };
    }

    // True while one of the DSP <audio> slots is actually producing sound.
    isAudioFlowing() {
      try {
        if (!this.ctx || this.ctx.state !== 'running') return false;
        return [this.audio, this.audio2].some((el) => el && !el.paused && !el.ended);
      } catch (_) { return false; }
    }

    // WaveShaperNode.curve hot-swap. Replacing the curve of a WaveShaper that is passing audio makes the
    // output jump to a new non-linear mapping mid-waveform → audible "pop". While audio is flowing the warm
    // branch is muted first (clean path to unity), the curve is swapped ~90 ms later, then the settings are
    // re-applied which fades the warm branch back in smoothly. Idempotent: no swap when the drive is unchanged.
    ensureSatCurve(drive) {
      if (!this.shaper) return;
      const d = Math.round(clamp(fin(drive, 0.2), 0, 1) * 1000) / 1000;
      if (this._satDrive != null && Math.abs(this._satDrive - d) < 0.012) return;
      if (this._satPendingDrive != null && Math.abs(this._satPendingDrive - d) < 0.012) return;
      if (!this.isAudioFlowing()) {
        try { this.shaper.curve = this.makeSaturationCurve(d); this._satDrive = d; } catch (_) {}
        this._satPendingDrive = null;
        return;
      }
      const t = this.ctx.currentTime;
      this._satPendingDrive = d;
      try {
        this.cleanGain.gain.cancelScheduledValues(t);
        this.cleanGain.gain.setTargetAtTime(1.0, t, 0.012);
        this.warmGain.gain.cancelScheduledValues(t);
        this.warmGain.gain.setTargetAtTime(0.0, t, 0.012);
      } catch (_) {}
      if (this._satTimer) clearTimeout(this._satTimer);
      this._satTimer = setTimeout(() => {
        this._satTimer = null;
        const nd = this._satPendingDrive;
        this._satPendingDrive = null;
        if (nd == null) return;
        try { this.shaper.curve = this.makeSaturationCurve(nd); this._satDrive = nd; } catch (_) {}
        try { this.applyAcousticSettings(); } catch (_) {}
      }, 90);
    }

    // ConvolverNode.buffer hot-swap (venue / seat change while playing). Assigning a new buffer while the
    // reverb tail is sounding truncates it abruptly → "tick". Duck the wet path to silence, swap, restore.
    swapConvolverBuffer(ir) {
      if (!this.convolver || !ir) return;
      if (this.convolver.buffer === ir) return;
      if (this._convPending === ir) return;
      if (!this.isAudioFlowing()) {
        try { this.convolver.buffer = ir; } catch (_) {}
        this._convPending = null;
        return;
      }
      const t = this.ctx.currentTime;
      this._convPending = ir;
      try {
        this.wetGain.gain.cancelScheduledValues(t);
        this.wetGain.gain.setTargetAtTime(0.0001, t, 0.015);
      } catch (_) {}
      if (this._convTimer) clearTimeout(this._convTimer);
      this._convTimer = setTimeout(() => {
        this._convTimer = null;
        const nir = this._convPending;
        this._convPending = null;
        if (nir) { try { this.convolver.buffer = nir; } catch (_) {} }
        try { this.applyAcousticSettings(); } catch (_) {}
      }, 110);
    }

    // 🌍 WORLD 7) build the linear-phase FIR (once per context rate)
    ensureLinearPhaseIR() {
      try {
        if (this._lpReady || !this.ctx || !this.lpConv) return;
        const rate = this.ctx.sampleRate;
        const ir = WORLD.designLinearPhaseIR(rate, 1.0);
        const buf = this.ctx.createBuffer(2, ir.length, rate);
        buf.getChannelData(0).set(ir);
        buf.getChannelData(1).set(ir);
        this.lpConv.buffer = buf;
        this._lpReady = true;
      } catch (_) { this._lpReady = false; }
    }
    // 🌍 WORLD 2) build the 4-channel true-stereo binaural IR (ch0 L→L, ch1 L→R, ch2 R→L, ch3 R→R)
    ensureSpatial3dIR() {
      try {
        if (this._sp3dReady || !this.ctx || !this.sp3dConv) return;
        const rate = this.ctx.sampleRate;
        const chs = WORLD.designBinauralIR(rate, clamp(state.spatial3dStrength == null ? 0.8 : state.spatial3dStrength, 0, 1.2));
        const buf = this.ctx.createBuffer(4, chs[0].length, rate);
        for (let c = 0; c < 4; c++) buf.getChannelData(c).set(chs[c]);
        this.sp3dConv.buffer = buf;
        this._sp3dReady = true;
      } catch (_) { this._sp3dReady = false; }
    }
    applyAcousticSettings() {
      const p = this.computeEffectiveParams();

      // Final safety net: a single NaN/Infinity reaching an AudioParam throws (and aborts the rest of this
      // update, leaving the chain half-configured), so every scalar is coerced to a finite value first.
      p.dry = clamp(fin(p.dry, 0.92), 0, 1);
      p.wet = clamp(fin(p.wet, 0.18), 0, 1);
      p.preDelaySec = clamp(fin(p.preDelaySec, 0.02), 0, 0.3);
      p.subGain = clamp(fin(p.subGain, 2), -24, 24);
      p.punchGain = clamp(fin(p.punchGain, 1.5), -24, 24);
      p.bodyGain = clamp(fin(p.bodyGain, 0), -24, 24);
      p.vocalGain = clamp(fin(p.vocalGain, 0), -24, 24);
      p.highGain = clamp(fin(p.highGain, 0), -24, 24);
      p.airFreq = clamp(fin(p.airFreq, 12000), 500, 20000);
      p.wetLpFreq = clamp(fin(p.wetLpFreq, 6000), 200, 20000);
      p.slapSec = clamp(fin(p.slapSec, 0.1), 0.005, 1.5);
      p.slapGain = clamp(fin(p.slapGain, 0), 0, 2);
      p.warmDrive = clamp(fin(p.warmDrive, 0), 0, 2);
      p.warmMix = clamp(fin(p.warmMix, 0), 0, 1);
      p.makeup = clamp(fin(p.makeup, 1), 0.2, 4);
      p.subHarmGain = clamp(fin(p.subHarmGain, 0), 0, 1);
      p.sideWidth = clamp(fin(p.sideWidth, 1), 0.2, 4);
      p.loudnessTrim = clamp(fin(p.loudnessTrim, 1), 0.1, 4);
      p.outLimiterThreshold = clamp(fin(p.outLimiterThreshold, -2), -40, 0);
      p.bassExtGain = clamp(fin(p.bassExtGain, 0), 0, 2.5);
      p.loudnessGainDb = clamp(fin(p.loudnessGainDb, 0), -6, 6);
      p.outAutoHeadroomDb = clamp(fin(p.outAutoHeadroomDb, 0), 0, 3);
      if (Array.isArray(p.deviceEq)) p.deviceEq = p.deviceEq.slice(0, 6).map((v) => clamp(fin(v, 0), -4, 4));
      if (p.spatial) {
        p.spatial.cf = clamp(fin(p.spatial.cf, 0.2), 0, 2);
        p.spatial.itd = clamp(fin(p.spatial.itd, 0.0004), 0, 0.005);
        p.spatial.tone = clamp(fin(p.spatial.tone, 12000), 200, 20000);
      }
      if (p.early) {
        p.early.d1 = clamp(fin(p.early.d1, 0.012), 0.0001, 0.5);
        p.early.d2 = clamp(fin(p.early.d2, 0.026), 0.0001, 0.5);
        p.early.g1 = clamp(fin(p.early.g1, 0), 0, 2);
        p.early.g2 = clamp(fin(p.early.g2, 0), 0, 2);
      }
      if (p.limiter) {
        p.limiter.threshold = clamp(fin(p.limiter.threshold, -3), -24, 0);
        p.limiter.knee = clamp(fin(p.limiter.knee, 5), 0, 40);
        p.limiter.ratio = clamp(fin(p.limiter.ratio, 3), 1, 20);
        p.limiter.attack = clamp(fin(p.limiter.attack, 0.003), 0.0001, 0.1);
        p.limiter.release = clamp(fin(p.limiter.release, 0.14), 0.01, 1);
      }

      // Update live acoustic metrics UI readout
      if (dom.acousticMetricsReadout) {
        if (state.bgSafeMode) {
          dom.acousticMetricsReadout.textContent = '🔋 画面オフ安定モード中（Web Audio無効・直接再生）';
        } else if (this.corsFallback) {
          dom.acousticMetricsReadout.textContent = '標準再生中（会場DSP・環境音は未適用）';
        } else if (p.bypass) {
          dom.acousticMetricsReadout.textContent = '原音バイパス中（会場処理・環境音なし）';
        } else {
          const dryPct = Math.round(p.dry * 100);
          const wetPct = Math.round(p.wet * 100);
          const rt = p.rt60Model;
          const srK = this.ctx ? Math.round(this.ctx.sampleRate / 100) / 10 : 0;
          dom.acousticMetricsReadout.textContent = `仮定距離 ${p.directDistM}m ・ 主要面反射 +${p.firstEarlyMs}ms ・ 合成IR減衰 ${rt.low}/${rt.mid}/${rt.high}s ・ Dry ${dryPct}%/Wet ${wetPct}% ・ DSP ${srK}kHz/32bit float`;
        }
      }

      if (this.dspReady && this.ctx) {
        try {
          const t = this.ctx.currentTime;
          const tau = 0.045;
          this.processedOutputGain.gain.setTargetAtTime(p.bypass ? 0 : 1, t, tau);
          this.directOutputGain.gain.setTargetAtTime(p.bypass ? 1 : 0, t, tau);
          if (!p.bypass) {
            const ir = this.createImpulseResponse(state.venue, state.seatPosition);
            if (ir && this.convolver.buffer !== ir) this.swapConvolverBuffer(ir);
          }
          this.subEQ.gain.setTargetAtTime(p.subGain, t, tau);
          if (this.punchEQ) this.punchEQ.gain.setTargetAtTime(p.punchGain, t, tau);
          this.bodyEQ.gain.setTargetAtTime(p.bodyGain, t, tau);
          this.vocalEQ.gain.setTargetAtTime(p.vocalGain, t, tau);
          this.highEQ.gain.setTargetAtTime(p.highGain, t, tau);
          this.airFilter.frequency.setTargetAtTime(p.airFreq, t, tau);

          // Transparent mastering limiter settings
          if (p.limiter) {
            this.compressor.threshold.setTargetAtTime(p.limiter.threshold, t, tau);
            this.compressor.knee.setTargetAtTime(p.limiter.knee, t, tau);
            this.compressor.ratio.setTargetAtTime(p.limiter.ratio, t, tau);
            this.compressor.attack.setTargetAtTime(p.limiter.attack, t, tau);
            this.compressor.release.setTargetAtTime(p.limiter.release, t, tau);
          }

          if (p.warmDrive > 0.01 && p.warmMix > 0.01) {
            // The curve is only rebuilt when the drive value really changes, and while audio is playing
            // the warm branch is ducked first (see ensureSatCurve) so the swap happens on silence.
            this.ensureSatCurve(p.warmDrive);
            const satDuck = this._satPendingDrive != null;
            // 🧼 2026-12-30: サチュレーションは satHP(140Hz) より上にしか掛からないので、clean パスの
            // 引き（duck）を 0.55 → 0.30 に緩め、低域が従来と同じレベルで素通しになるようにした。
            this.cleanGain.gain.setTargetAtTime(satDuck ? 1.0 : 1 - p.warmMix * 0.30, t, satDuck ? 0.012 : tau);
            this.warmGain.gain.setTargetAtTime(satDuck ? 0.0 : p.warmMix * 0.58, t, satDuck ? 0.012 : tau);
          } else {
            this.cleanGain.gain.setTargetAtTime(1.0, t, tau);
            this.warmGain.gain.setTargetAtTime(0.0, t, tau);
          }
          // 🧼 素の音（クリーン）モード: ソフトクリッパー → リニアへクロスフェード（カーブ差し替えなし＝ポップなし）
          if (this.safetyWetGain && this.safetyDryGain) {
            const cleanNow = !!p.cleanMode;
            this.safetyWetGain.gain.setTargetAtTime(cleanNow ? 0 : 1, t, 0.03);
            this.safetyDryGain.gain.setTargetAtTime(cleanNow ? 2.0 : 0, t, 0.03);
          }

          this.dryGain.gain.setTargetAtTime(p.dry, t, tau);
          this.preDelay.delayTime.setTargetAtTime(p.preDelaySec, t, tau);
          this.wetLP.frequency.setTargetAtTime(p.wetLpFreq, t, tau);
          // While the impulse response is being swapped the wet path is held silent (see swapConvolverBuffer)
          if (this._convPending) this.wetGain.gain.setTargetAtTime(0.0001, t, 0.02);
          else this.wetGain.gain.setTargetAtTime(p.wet, t, tau);

          this.slapDelay.delayTime.setTargetAtTime(p.slapSec, t, tau);
          this.slapGain.gain.setTargetAtTime(p.slapGain, t, tau);

          if (this.carMudEQ) this.carMudEQ.gain.setTargetAtTime(p.carMud || 0, t, tau);
          if (this.carPresEQ) this.carPresEQ.gain.setTargetAtTime(p.carPresence || 0, t, tau);
          // 🎤 2026-12-30 (声が消える不具合の修正): 低域バランス・ガバナーが曲中に自動で下げた分を反映
          if (this.bassGovEQ) this.bassGovEQ.gain.setTargetAtTime(-clamp(this._bassGovCut || 0, 0, 16), t, tau);
          this.makeupGain.gain.setTargetAtTime(p.makeup, t, tau);

          // 2026-12 loudness fix: loudness trim (restores perceived level) + safety output limiter (no >0dBFS clipping)
          if (this.loudnessTrim) this.loudnessTrim.gain.setTargetAtTime(p.loudnessTrim || 1.0, t, tau);
          if (this.outputLimiter) {
            // 🎤 2026-12-30: リミッター後段のボーカルEQ(2kHz)・アタックEQ(3.2kHz)は上限 +10.5/+3.3dB まで上がる。
            // 低域ガバナーでマスターコンプのリダクションが解けたぶん、その分のピークが後段の安全クリッパーに
            // 当たりやすくなったため、ポストEQの持ち上げ量に応じてリミッターのしきい値を下げ、ヘッドルームを
            // 先に確保する（クリップ＝歪みを増やさずに声の前に出る量はそのまま）。
            const postBoostDb = ((p.impact && p.impact.attackBand) || 0) + ((p.impact && p.impact.vocalBand) || 0);
            const postHeadroomDb = clamp((postBoostDb - 5) * 0.45, 0, 0.7);
            this.outputLimiter.threshold.setTargetAtTime((p.outLimiterThreshold != null ? p.outLimiterThreshold : -2.0) - postHeadroomDb, t, tau);
            // 2026-12-30: wider soft knee + slightly slower attack/release → the last stage rounds off
            // peaks instead of flat-topping them (0.4 ms / knee 1 was adding its own edge to 強い・爆音).
            this.outputLimiter.knee.setTargetAtTime(2, t, tau);
            this.outputLimiter.ratio.setTargetAtTime(20, t, tau);
            this.outputLimiter.attack.setTargetAtTime(0.0012, t, tau);
            this.outputLimiter.release.setTargetAtTime(0.12, t, tau);
          }
          if (this.impactGuard && p.impact) {
            this.impactGuard.threshold.setTargetAtTime(p.impact.guardThresh != null ? p.impact.guardThresh : 0, t, tau);
            this.impactGuard.ratio.setTargetAtTime(p.impact.guardRatio != null ? p.impact.guardRatio : 1, t, tau);
          }

          // ---- LIVE MAX: binaural seat localisation ----
          if (p.spatial && this.spatialSplit) {
            this.spatialBypass.gain.setTargetAtTime(0, t, tau);
            this.spatialOut.gain.setTargetAtTime(1, t, tau);
            this.spXLR.gain.setTargetAtTime(p.spatial.cf, t, tau);
            this.spXRL.gain.setTargetAtTime(p.spatial.cf, t, tau);
            this.spXLR_Delay.delayTime.setTargetAtTime(p.spatial.itd, t, tau);
            this.spXRL_Delay.delayTime.setTargetAtTime(p.spatial.itd, t, tau);
            this.spatialTone.frequency.setTargetAtTime(p.spatial.tone, t, tau);
            // Slight direct-path compensation so the crossfeed never feels like a level drop
            this.spL.gain.setTargetAtTime(1.0, t, tau);
            this.spR.gain.setTargetAtTime(1.0, t, tau);
          } else if (this.spatialBypass) {
            this.spatialBypass.gain.setTargetAtTime(1, t, tau);
            this.spatialOut.gain.setTargetAtTime(0, t, tau);
          }

          // ---- LIVE MAX: sub-harmonic bass enhancer ----
          if (this.subHarmGain) {
            this._subHarmBase = p.subHarmGain || 0;
            this.subHarmGain.gain.setTargetAtTime((p.subHarmGain || 0) * (this._bassGovTrim == null ? 1 : this._bassGovTrim), t, tau);
          }

          // ---- 💥 IMPACT BOOST: parallel low-end engine + 55-185Hz harmonic exciter ----
          if (p.impact && this.impactLowGain) {
            // 曲中の低域オートガード（runLiveMaxAnalysis）が下げた分を掛けて復元する
            const ltrim = clamp(this._lowAutoTrim == null ? 1 : this._lowAutoTrim, 0.5, 1);
            const gtrim = clamp(this._bassGovTrim == null ? 1 : this._bassGovTrim, 0.45, 1);
            const ltrimEff = ltrim * gtrim;
            this._lowBaseGain = p.impact.lowGain || 0;
            this._excBaseGain = p.impact.excGain || 0;
            this.impactLowGain.gain.setTargetAtTime((p.impact.lowGain || 0) * ltrimEff, t, tau);
            this.impactLowEQ.gain.setTargetAtTime(p.impact.lowDrive || 0, t, tau);
            this.impactLowMakeup.gain.setTargetAtTime(p.impact.lowMakeup || 1, t, tau);
            this.impactExcGain.gain.setTargetAtTime((p.impact.excGain || 0) * ltrimEff, t, tau);
            this._lastLowTrimGain = ltrimEff;
            if (this.impactPunchEQ) this.impactPunchEQ.gain.setTargetAtTime(p.impact.punchBand || 0, t, tau);
            if (this.impactAttackEQ) this.impactAttackEQ.gain.setTargetAtTime(p.impact.attackBand || 0, t, tau);
            this._vocalBandBase = p.impact.vocalBand || 0;
            if (this.impactVocalEQ) this.impactVocalEQ.gain.setTargetAtTime(p.impact.vocalBand || 0, t, tau);
            // 🐞 2026-12-30 修正（曲によって声が消える）: ここで実際のゲインを基準値に戻したのに、
            // ドラム連動ボーカルリフトの「前回入れた値」(_lastVocalGain) を古いまま残していた。
            // そのため次に計算した gV が古い値と一致して更新条件（差 > 0.1dB）を満たさず、リフトが
            // 一切掛からない曲・順番（曲替え／設定変更のあと）ができていた。基準値を必ず同期する。
            this._lastVocalGain = p.impact.vocalBand || 0;
            this._lastVocalAt = null;
          }

          // ---- LIVE MAX: seat early reflections ----
          if (this.earlyGain1) {
            this.earlyDelay1.delayTime.setTargetAtTime(p.early.d1, t, tau);
            this.earlyDelay2.delayTime.setTargetAtTime(p.early.d2, t, tau);
            this.earlyGain1.gain.setTargetAtTime(p.early.g1, t, tau);
            this.earlyGain2.gain.setTargetAtTime(p.early.g2, t, tau);
          }

          // ---- Sound quality: bass-mono M/S coherence + venue stereo width ----
          if (this.msIn && this.msBypass) {
            this.msIn.gain.setTargetAtTime(p.bassMono ? 1 : 0, t, tau);
            this.msBypass.gain.setTargetAtTime(p.bassMono ? 0 : 1, t, tau);
            this.msWidth.gain.setTargetAtTime(p.sideWidth || 1.0, t, tau);
          }

          // ---- LIVE MAX FINAL: personal EQ (5 bands) + hearing compensation ----
          // Always active on the processed path (additive with venue EQ / per-song offsets); bypassed in A/B original mode.
          if (this.peq) {
            for (let i = 0; i < this.peq.length; i++) {
              const g = getPersonalEqEffective(i);
              try { this.peq[i].gain.setTargetAtTime(g, t, tau); } catch (_) {}
            }
          }

          // ---- 🌍 WORLD-CLASS ENGINE: device correction EQ / bass extension / linear-phase EQ / 360° spatial ----
          if (this.devEQ) {
            const dg = Array.isArray(p.deviceEq) ? p.deviceEq : [0, 0, 0, 0, 0, 0];
            for (let i = 0; i < this.devEQ.length; i++) {
              try { this.devEQ[i].gain.setTargetAtTime(clamp(fin(dg[i], 0), -4, 4), t, tau); } catch (_) {}
            }
          }
          if (this.bassExtEQ) {
            const beG = clamp(fin(p.bassExtGain, 0), 0, 2.5);
            try { this.bassExtEQ.gain.setTargetAtTime(beG, t, tau); } catch (_) {}
            this._bassExtGainNow = beG;   // 🌍 6) 低域ガバナーの許容幅に「意図したサブ拡張分」を反映するため記録
          }
          if (this.lpConv && this.lpDryGain && this.lpWetGain) {
            this.ensureLinearPhaseIR();
            const lpOn = !!p.linearPhaseOn && !!this._lpReady;
            this.lpDryGain.gain.setTargetAtTime(lpOn ? 0 : 1, t, 0.03);
            this.lpWetGain.gain.setTargetAtTime(lpOn ? 1 : 0, t, 0.03);
          }
          if (this.sp3dConv && this.sp3dDry && this.sp3dWet) {
            this.ensureSpatial3dIR();
            const s3On = !!p.spatial3dOn && !!this._sp3dReady;
            this.sp3dDry.gain.setTargetAtTime(s3On ? 0 : 1, t, 0.03);
            this.sp3dWet.gain.setTargetAtTime(s3On ? 1 : 0, t, 0.03);
          }
        } catch (_) {}
      }

      // Dedicated sound-quality engine readout (honest specs of what is actually running)
      if (dom.dspQualityReadout) {
        if (state.bgSafeMode) {
          dom.dspQualityReadout.textContent = '🔋 画面オフ安定モード：Web Audioを通さない直接再生（原音そのまま）';
        } else if (this.corsFallback || this.useFallback) {
          dom.dspQualityReadout.textContent = '🎵 標準再生：会場DSPは未適用（原音そのまま）';
        } else if (p.bypass) {
          dom.dspQualityReadout.textContent = '🎧 原音フラット：入力→出力をゲイン1.0のまま直接接続（A/B比較用）';
        } else if (!this.ctx) {
          dom.dspQualityReadout.textContent = '🎚️ 音質エンジン：待機中（再生開始時に 32bit float / 4xOS / 透明リミッター を起動）';
        } else {
          const srK = Math.round(this.ctx.sampleRate / 100) / 10;
          const satTxt = p.warmMix > 0.01
            ? `サチュレーション ${Math.round(p.warmMix * 100)}%（4xオーバーサンプル）`
            : 'サチュレーション OFF（完全クリーン）';
          const irSec = this.irMeta && this.irMeta[`${state.venue}:${state.seatPosition}`]
            ? this.irMeta[`${state.venue}:${state.seatPosition}`].seconds
            : 0;
          const mkPct = Math.round((p.makeup - 1) * 100);
          const maxStage = [
            p.bassMono ? '低域モノラルM/S' : 'M/S OFF',
            p.spatial ? `客席定位 CF${Math.round(p.spatial.cf * 100)}%/ITD${(p.spatial.itd * 1000).toFixed(2)}ms` : '客席定位 OFF',
            p.subHarmGain > 0 ? '倍音サブ' : '倍音サブ OFF',
            p.early.g1 > 0 ? '座席別初期反射' : '初期反射 OFF'
          ].join(' ・ ');
          const songTxt = p.songTune && p.songTune.changes && p.songTune.changes.length ? ` ・ 🎼 曲別: ${p.songTune.changes.slice(0, 3).join(' / ')}` : '';
          const peqTxt = state.personalEqEnabled ? (state.personalEqPreset !== 'flat' || state.hearingEnabled ? ` ・ 🎛️ パーソナルEQ ${state.personalEqPreset}${state.hearingEnabled ? '＋ヒアリング補正' : ''}` : '') : '';
          const xfTxt = state.crossfadeEnabled ? ` ・ 🔗 クロスフェード ${state.crossfadeSec}s` : '';
          const impactTxt = (p.impact && p.impact.enabled && p.impact.tier !== 'natural')
            ? `💥 迫力ブースト[${p.impact.label}]（低域エンジン +${p.subGain.toFixed(1)}dB/キック+${p.punchGain.toFixed(1)}dB・倍音エキサイター ${Math.round((p.impact.excGain || 0) * 100)}%・パンチ帯(80-160Hz) +${(p.impact.punchBand || 0).toFixed(1)}dB・音圧×${(p.loudnessTrim || 1).toFixed(2)}） ・ `
            : '';
          const worldBits = [];
          if (p.spatial3dOn) worldBits.push(`360°空間 ${Math.round((p.spatial3dStrength || 0.8) * 100)}%`);
          if (p.linearPhaseOn) worldBits.push('リニアフェーズEQ');
          if (state.deviceProfile && p.deviceEq && p.deviceEq.some((v) => Math.abs(v) > 0.05)) worldBits.push(`機種補正 ${state.deviceProfile.label}`);
          if (p.bassExtGain > 0.05) worldBits.push(`低域クリーン拡張 +${p.bassExtGain.toFixed(1)}dB`);
          if (Math.abs(p.loudnessGainDb || 0) >= 0.3) worldBits.push(`LUFS ${p.loudnessGainDb > 0 ? '+' : ''}${p.loudnessGainDb.toFixed(1)}dB`);
          if (p.outAutoHeadroomDb > 0.05) worldBits.push(`出力余裕 −${p.outAutoHeadroomDb.toFixed(1)}dB`);
          const worldTxt = worldBits.length ? ` ・ 🌍 ${worldBits.join(' ・ ')}` : '';
          dom.dspQualityReadout.textContent = `🎚️ 音質エンジン：${impactTxt}${srK}kHz 32bit float ・ 24HzサブソニックHPF ・ IR ${irSec}s（エネルギー正規化） ・ 迫力EQ キック${p.punchGain.toFixed(1)}dB/サブ${p.subGain.toFixed(1)}dB ・ メイクアップ +${mkPct}% ・ 透明リミッター ${p.limiter.threshold}dB/${p.limiter.ratio}:1 ・ ${satTxt} ・ ${maxStage}${songTxt}${peqTxt}${xfTxt}${worldTxt}`;
        }
      }

      this.updateAmbienceState();
      this.updateDspBadge();
      this.publishDebugState();
      try { updateWorldUI(); } catch (_) {}
    }

    updateAmbienceState() {
      if (!this.dspReady || !this.ctx || !this.ambGain || !this.ambFilter1 || !this.ambFilter2) return;
      const t = this.ctx.currentTime;
      const preset = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
      const active = state.ambienceEnabled && !state.dspBypass && !this.useFallback && state.isPlaying;

      // 会場別「ざわめき・熱気」プロファイル（bp: ざわめき中心帯域, lp: 空気感の上限, gain: 音量）
      const ambProfiles = {
        k_arena_yokohama: { bp: 620, q: 0.72, lp: 2200, gain: 0.052 },
        elbphilharmonie: { bp: 380, q: 0.90, lp: 1100, gain: 0.020 },
        sphere_vegas: { bp: 560, q: 0.78, lp: 1900, gain: 0.046 },
        budokan: { bp: 680, q: 0.70, lp: 2300, gain: 0.056 },
        musikverein: { bp: 360, q: 0.92, lp: 1000, gain: 0.018 },
        red_rocks: { bp: 760, q: 0.62, lp: 2600, gain: 0.042 },
        hollywood_bowl: { bp: 720, q: 0.64, lp: 2400, gain: 0.040 },
        royal_albert_hall: { bp: 520, q: 0.80, lp: 1700, gain: 0.042 },
        zepp_haneda: { bp: 820, q: 0.66, lp: 2800, gain: 0.060 },
        blue_note_tokyo: { bp: 480, q: 0.80, lp: 1400, gain: 0.032 }
      };
      const prof = ambProfiles[preset.ambience] || ambProfiles[DEFAULT_VENUE_KEY];
      // 💥 IMPACT BOOST: the crowd bed under the music is pushed up so the venue is felt all the way through
      const imAmb = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : { ambMul: 1 };
      const ambLevel = clamp(prof.gain * (imAmb.ambMul || 1), 0, 0.34);
      try {
        this.ambFilter1.frequency.setTargetAtTime(prof.bp, t, 0.12);
        this.ambFilter1.Q.setTargetAtTime(prof.q, t, 0.12);
        this.ambFilter2.frequency.setTargetAtTime(prof.lp, t, 0.12);
        this.ambGain.gain.setTargetAtTime(active ? ambLevel : 0.0, t, 0.25);
      } catch (_) {}
    }

    updateDspBadge() {
      if (!dom.dspStatusBadge) return;
      if (state.bgSafeMode) {
        dom.dspStatusBadge.textContent = '🔋 画面オフ安定（直接再生）';
      } else if (this.corsFallback) {
        dom.dspStatusBadge.textContent = '🎵 標準再生（CORS回避）';
      } else if (!this.dspReady) {
        dom.dspStatusBadge.textContent = '🎛️ DSP 待機中';
      } else if (state.dspBypass) {
        dom.dspStatusBadge.textContent = '🎧 原音フラット（OFF）';
      } else {
        const imB = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
        const iTag = (imB && imB.key && imB.key !== 'natural') ? ` ・ ${imB.icon}${imB.label}` : '';
        if (this.liveFftConfirmed) dom.dspStatusBadge.textContent = '🎛️ REAL DSP LIVE' + iTag;
        else dom.dspStatusBadge.textContent = '🎛️ 音響DSP LIVE' + iTag;
      }
    }

    applyVenue(venueKey) {
      state.venue = resolveVenueKey(venueKey);
      this.applyAcousticSettings();
    }

    publishDebugState() {
      const eff = this.computeEffectiveParams();
      const prefetchedQueueReady = state.liveQueue.filter((t) => Boolean(t && t.previewUrl)).length;
      window.__SONIC_DSP_DEBUG__ = {
        dspReady: this.dspReady,
        useFallback: this.useFallback,
        bgSafeMode: state.bgSafeMode,
        corsFallback: this.corsFallback,
        ctxState: this.ctx ? this.ctx.state : 'uninitialized',
        ctxResumeAttempts: this.ctxResumeAttempts,
        keepAliveActive: this.keepAliveActive,
        keepAlivePaused: this.keepAliveAudio ? this.keepAliveAudio.paused : true,
        isTransitioning: this.isTransitioning,
        syncAdvanceCount: this.syncAdvanceCount,
        lastSyncAdvance: this.lastSyncAdvance,
        prefetchedQueueReady,
        liveFftConfirmed: this.liveFftConfirmed,
        lastRealFftPeak: this.lastRealFftPeak,
        lastRealFftSum: this.lastRealFftSum,
        venue: state.venue,
        seatPosition: state.seatPosition,
        outputProfile: state.outputProfile,
        irCacheKey: `${state.venue}:${state.seatPosition}`,
        irCacheSize: this.irCache.size,
        preDelayNodeSec: eff.preDelaySec,
        directDistM: eff.directDistM,
        firstEarlyMs: eff.firstEarlyMs,
        modelRt60: eff.rt60Model,
        dspQuality: this.dspReady && this.ctx ? {
          sampleRate: this.ctx.sampleRate,
          bitDepth: '32-bit float (Web Audio internal)',
          subsonicHz: this.subsonic ? this.subsonic.frequency.value : null,
          convolverNormalize: this.convolver ? this.convolver.normalize : null,
          irEnergyNormalized: true,
          irSeconds: this.irMeta && this.irMeta[`${state.venue}:${state.seatPosition}`] ? this.irMeta[`${state.venue}:${state.seatPosition}`].seconds : null,
          oversample: this.shaper ? this.shaper.oversample : null,
          saturationActive: eff.warmMix > 0.01,
          saturationMix: eff.warmMix,
          limiter: eff.limiter || null,
          wet: eff.wet,
          dry: eff.dry,
          punchGain: eff.punchGain,
          subGain: eff.subGain,
          bodyGain: eff.bodyGain,
          vocalGain: eff.vocalGain,
          highGain: eff.highGain,
          makeup: eff.makeup,
          hapticBoost: eff.hapticBoost,
          loudnessTrim: eff.loudnessTrim || 1.0,
          outLimiterThreshold: eff.outLimiterThreshold,
          songTune: eff.songTune || null,
          deviceEq: eff.deviceEq || null,
          deviceProfile: state.deviceProfile ? { key: state.deviceProfile.key, label: state.deviceProfile.label, source: state.deviceProfile.source } : null,
          bassExtGain: eff.bassExtGain || 0,
          linearPhase: !!eff.linearPhaseOn,
          spatial3d: !!eff.spatial3dOn,
          spatial3dStrength: eff.spatial3dStrength || 0,
          loudnessGainDb: eff.loudnessGainDb || 0,
          outputAutoHeadroomDb: eff.outAutoHeadroomDb || 0,
          ctxSampleRate: this.ctx.sampleRate,
          trackFormat: state.currentTrack && state.currentTrack.fileMeta ? state.currentTrack.fileMeta : null
        } : null,
        world: {
          hiResEnabled: !!state.hiResEnabled,
          spatial3dEnabled: !!state.spatial3dEnabled,
          spatial3dStrength: state.spatial3dStrength,
          deviceCorrectEnabled: !!state.deviceCorrectEnabled,
          deviceProfile: state.deviceProfile || null,
          loudnessNormalizeEnabled: !!state.loudnessNormalizeEnabled,
          outputLimitAutoEnabled: !!state.outputLimitAutoEnabled,
          outputLimitAuto: state.outputLimitAuto || null,
          bassExtEnabled: !!state.bassExtEnabled,
          linearPhaseEnabled: !!state.linearPhaseEnabled,
          genreAutoEnabled: !!state.genreAutoEnabled
        },
        dspBypass: state.dspBypass,
        ambienceEnabled: state.ambienceEnabled,
        isPlaying: state.isPlaying,
        queueLength: state.liveQueue.length,
        liveQueueIndex: state.liveQueueIndex,
        liveQueueTitle: state.liveQueueTitle,
        shuffleEnabled: !!state.shuffleEnabled,
        shuffleOrderIds: state.liveQueue.map((t) => (t && t.id != null ? t.id : null)),
        shuffleBaseIds: (state.shuffleEnabled && Array.isArray(state.shuffleBase))
          ? state.shuffleBase.map((t) => (t && t.id != null ? t.id : null))
          : null,
        ytFavoritesCount: Array.isArray(window.SONIC_YT_FAVORITES) ? window.SONIC_YT_FAVORITES.length : 0,
        mediaSessionSupported: 'mediaSession' in navigator,
        mediaSessionState: ('mediaSession' in navigator) ? navigator.mediaSession.playbackState : 'unsupported',
        isDocumentHidden: state.isDocumentHidden,
        liveStagingEnabled: state.liveStagingEnabled,
        lastStagingEvent: state.lastStagingEvent,
        stagingEventsCount: state.stagingEventsCount,
        blackoutActive: state.blackoutActive,
        bassHapticsEnabled: state.bassHapticsEnabled,
        bassVibeCount: state.bassHapticsState.count,
        dualPenlightOpen: state.dualPenlightOpen,
        dualLeftColor: state.dualLeftColor,
        dualRightColor: state.dualRightColor,
        ticketStubsCount: state.ticketStubs.length,
        localLibraryCount: state.localLibrary.length,
        localLibraryFilteredCount: String(state.localLibraryFilter || '').trim() ? searchLocalTracks(state.localLibraryFilter).length : state.localLibrary.length,
        lastSearch: Object.assign({}, state.lastSearch),
        localBlobUrlCount: state.localBlobUrls.size,
        localQueueCount: state.liveQueue.filter((t) => t && t.source === 'local_file').length,
        localDbAvailable: state.localDbAvailable,
        currentTrackSource: state.currentTrack ? (state.currentTrack.source || 'itunes') : null,
        currentTrackId: state.currentTrack ? state.currentTrack.id : null,
        currentTrackName: state.currentTrack ? state.currentTrack.trackName : null,
        currentDurationSec: (() => { const el = this.activeEl ? this.activeEl() : null; return el && isFinite(el.duration) ? el.duration : 0; })(),
        currentTimeSec: (() => { const el = this.activeEl ? this.activeEl() : null; return el && isFinite(el.currentTime) ? el.currentTime : 0; })(),
        // LIVE MAX (2026-12) engines & experience flags
        liveMax: {
          spatialAudioEnabled: state.spatialAudioEnabled,
          subHarmEnabled: state.subHarmEnabled,
          earlyRefEnabled: state.earlyRefEnabled,
          bassMonoEnabled: state.bassMonoEnabled,
          autoLevelEnabled: state.autoLevelEnabled,
          songAutoTuneEnabled: state.songAutoTuneEnabled,
          songProfileState: state.songProfileState,
          songProfileCacheSize: state.songProfileCache.size,
          songProfile: state.songProfile ? {
            trackId: state.songProfile.trackId,
            source: state.songProfile.source,
            tags: state.songProfile.tags,
            changes: state.songProfile.changes,
            offsets: state.songProfile.offsets,
            metrics: state.songProfile.metrics,
            loudness: state.songProfile.loudness || null,
            genre: state.songProfile.genre || null,
            summary: state.songProfile.summary
          } : null,
          outRmsDb: this.lastOutRms != null ? Number((20 * Math.log10(Math.max(1e-6, this.lastOutRms))).toFixed(2)) : null,
          outPeakDb: this.lastOutPeak != null ? Number((20 * Math.log10(Math.max(1e-6, this.lastOutPeak))).toFixed(2)) : null,
          outClipSamples: this.lastOutClipSamples || 0,
          loudnessTrim: this.loudnessTrim ? Number(this.loudnessTrim.gain.value.toFixed(3)) : null,
          chorusDetectEnabled: state.chorusDetectEnabled,
          motionPenlightEnabled: state.motionPenlightEnabled,
          motionActive: state.motionState.active,
          motionPermission: state.motionState.permission,
          motionShakeCount: state.motionState.shakeCount,
          motionEvents: state.motionState.eventCount || 0,
          motionX: Number((state.motionState.x || 0).toFixed(3)),
          motionY: Number((state.motionState.y || 0).toFixed(3)),
          motionEnergy: Number((state.motionState.energy || 0).toFixed(3)),
          micSingEnabled: state.micSingEnabled,
          micActive: state.micState.active,
          micError: state.micState.error,
          afterglowEnabled: state.afterglowEnabled,
          afterglowActive: state.afterglowActive,
          countdownTarget: state.countdownTarget,
          countdownRunning: state.countdownRunning,
          chorusCount: state.chorusState.count,
          chorusHot: state.chorusState.hot,
          chorusEnergyEma: Number((state.chorusState.energyEma || 0).toFixed(2)),
          chorusQuietMs: state.chorusState.quietSince ? Math.round(performance.now() - state.chorusState.quietSince) : -1,
          autoLevelGain: this.autoLevelGain ? Number(this.autoLevelGain.gain.value.toFixed(3)) : null,
          spatial: eff.spatial || null,
          subHarmGain: eff.subHarmGain || 0,
          early: eff.early || null,
          sideWidth: eff.sideWidth || 1.0,
          impact: eff.impact || null,
          cleanMode: !!state.cleanMode,
          cleanModeAuto: !!state.cleanModeAuto,
          cleanEffective: !!(eff.cleanMode),
          lowGuard: eff.lowGuard != null ? eff.lowGuard : 1,
          lowAutoTrim: this._lowAutoTrim != null ? Number(this._lowAutoTrim.toFixed(3)) : 1,
          bassGovCut: this._bassGovCut != null ? Number(this._bassGovCut.toFixed(2)) : 0,
          bassGovTrim: this._bassGovTrim != null ? Number(this._bassGovTrim.toFixed(3)) : 1,
          bassTilt: this.lastBassTilt != null ? this.lastBassTilt : null,
          impactPump: this.lastImpactPump != null ? this.lastImpactPump : null,
          impactSwellCount: this.impactSwellCount || 0,
          ambienceEnabled: !!state.ambienceEnabled,
          ambienceGain: this.ambGain ? Number(this.ambGain.gain.value.toFixed(4)) : null,
          sessionTracks: state.sessionLog.tracksPlayed.length,
          sessionMaxHeat: state.sessionLog.maxHeat,
          masterBands: this.lastMasterBands || null,
          nodeGains: this.dspReady ? {
            spatialBypass: this.spatialBypass ? Number(this.spatialBypass.gain.value.toFixed(3)) : null,
            spatialCrossfeed: this.spXLR ? Number(this.spXLR.gain.value.toFixed(3)) : null,
            spatialToneHz: this.spatialTone ? Math.round(this.spatialTone.frequency.value) : null,
            subHarmNode: this.subHarmGain ? Number(this.subHarmGain.gain.value.toFixed(3)) : null,
            earlyNode1: this.earlyGain1 ? Number(this.earlyGain1.gain.value.toFixed(3)) : null,
            msIn: this.msIn ? Number(this.msIn.gain.value.toFixed(3)) : null,
            msBypass: this.msBypass ? Number(this.msBypass.gain.value.toFixed(3)) : null,
            impactLowGain: this.impactLowGain ? Number(this.impactLowGain.gain.value.toFixed(3)) : null,
            impactLowEQ: this.impactLowEQ ? Number(this.impactLowEQ.gain.value.toFixed(2)) : null,
            impactLowMakeup: this.impactLowMakeup ? Number(this.impactLowMakeup.gain.value.toFixed(3)) : null,
            impactLowPump: this.impactLowPump ? Number(this.impactLowPump.gain.value.toFixed(3)) : null,
            impactExcGain: this.impactExcGain ? Number(this.impactExcGain.gain.value.toFixed(3)) : null,
            safetyWetGain: this.safetyWetGain ? Number(this.safetyWetGain.gain.value.toFixed(3)) : null,
            safetyDryGain: this.safetyDryGain ? Number(this.safetyDryGain.gain.value.toFixed(3)) : null,
            satHPHz: this.satHP ? Math.round(this.satHP.frequency.value) : null,
            warmGain: this.warmGain ? Number(this.warmGain.gain.value.toFixed(3)) : null,
            cleanGain: this.cleanGain ? Number(this.cleanGain.gain.value.toFixed(3)) : null,
            impactPunchEQ: this.impactPunchEQ ? Number(this.impactPunchEQ.gain.value.toFixed(2)) : null,
            impactAttackEQ: this.impactAttackEQ ? Number(this.impactAttackEQ.gain.value.toFixed(2)) : null,
            impactVocalEQ: this.impactVocalEQ ? Number(this.impactVocalEQ.gain.value.toFixed(2)) : null,
            carMudEQ: this.carMudEQ ? Number(this.carMudEQ.gain.value.toFixed(2)) : null,
            carPresEQ: this.carPresEQ ? Number(this.carPresEQ.gain.value.toFixed(2)) : null,
            bassGovEQ: this.bassGovEQ ? Number(this.bassGovEQ.gain.value.toFixed(2)) : null,
            ambGain: this.ambGain ? Number(this.ambGain.gain.value.toFixed(4)) : null,
            wetGain: this.wetGain ? Number(this.wetGain.gain.value.toFixed(3)) : null,
            sideWidth: this.msWidth ? Number(this.msWidth.gain.value.toFixed(3)) : null
          } : null
        },
        // ---- LIVE MAX FINAL (2026-12-29): crossfade / personal EQ / head tracking / lyrics / BPM DJ / call practice / exterior ambience ----
        liveMaxFinal: {
          crossfadeEnabled: !!state.crossfadeEnabled,
          crossfadeSec: state.crossfadeSec,
          primarySlot: this.primarySlot,
          xfInProgress: !!this.xfInProgress,
          xfStartedCount: this.xfStartedCount,
          xfCompletedCount: this.xfCompletedCount,
          xfTriggered: !!state.xfTriggered,
          audio2SrcSet: Boolean(this.audio2 && this.audio2.src),
          audio2Paused: this.audio2 ? this.audio2.paused : true,
          slotGainA: this.xfGainA ? Number(this.xfGainA.gain.value.toFixed(3)) : null,
          slotGainB: this.xfGainB ? Number(this.xfGainB.gain.value.toFixed(3)) : null,
          personalEqEnabled: !!state.personalEqEnabled,
          personalEqPreset: state.personalEqPreset,
          personalEqBands: state.personalEqBands.slice(),
          personalEqEffective: [0, 1, 2, 3, 4].map((i) => Number(getPersonalEqEffective(i).toFixed(2))),
          peqNodeGains: this.peq ? this.peq.map((n) => Number(n.gain.value.toFixed(2))) : null,
          hearingEnabled: !!state.hearingEnabled,
          hearingComp: state.hearingComp.slice(),
          headTrackEnabled: !!state.headTrackEnabled,
          headPan: Number((this.headPanValue || 0).toFixed(3)),
          headPannerNode: this.headPanner ? Number(this.headPanner.pan.value.toFixed(3)) : null,
          headState: {
            active: !!state.headState.active,
            permission: state.headState.permission,
            yawDeg: Number((state.headState.yawDeg || 0).toFixed(1)),
            pan: Number((state.headState.pan || 0).toFixed(3)),
            events: state.headState.events || 0
          },
          lyrics: {
            enabled: !!state.lyricsEnabled,
            autoFetch: !!state.lyricsAutoFetch,
            trackId: state.lyricsTrackId,
            lineCount: state.lyricsLines ? state.lyricsLines.length : 0,
            index: state.lyricsIndex,
            synced: !!state.lyricsSynced,
            source: state.lyricsSource,
            savedCount: Object.keys(state.lyricsMap || {}).length,
            fetchStatus: (state.lyricsFetch && state.lyricsFetch.status) || 'idle',
            fetchQuery: (state.lyricsFetch && state.lyricsFetch.query) || '',
            candidateCount: (state.lyricsFetch && state.lyricsFetch.candidateCount) || 0,
            candIdx: (state.lyricsFetch && state.lyricsFetch.candIdx) || 0,
            candidates: (state.lyricsFetch && state.lyricsFetch.candidates) || []
          },
          bpm: {
            autoDj: !!state.bpmAutoDjEnabled,
            current: state.bpmState.bpm,
            confidence: state.bpmState.confidence,
            status: state.bpmState.status,
            trackId: state.bpmState.trackId,
            cacheSize: state.bpmCache ? state.bpmCache.size : 0,
            lastJump: state.bpmLastJump
          },
          callPractice: {
            active: !!state.callPractice.active,
            mode: state.callPractice.mode,
            running: !!state.callPractice.running,
            score: state.callPractice.score,
            combo: state.callPractice.combo,
            maxCombo: state.callPractice.maxCombo,
            perfect: state.callPractice.perfect,
            good: state.callPractice.good,
            miss: state.callPractice.miss,
            total: state.callPractice.total,
            bpm: state.callPractice.bpm
          },
          exteriorAmbience: state.exteriorAmbience,
          exteriorPhase: state.exteriorState.phase,
          exteriorActive: !!state.exteriorState.active,
          outputProfile: state.outputProfile,
          paSystem: state.paSystem,
          paSystemLabel: (PA_SYSTEMS[state.paSystem] || PA_SYSTEMS.venue).name,
          paDsp: (PA_SYSTEMS[state.paSystem] || PA_SYSTEMS.venue).dsp || {},
          reverbTrim: Number(state.reverbTrim) || 0,
          outputGuard: (eff.impact && eff.impact.outputGuard) || null,
          effWet: eff.wet,
          effSubHarmGain: eff.subHarmGain || 0,
          effSideWidth: eff.sideWidth || 1.0,
          effSpatial: eff.spatial ? true : false,
          soundMonitor: Object.assign({}, state.soundMonitor),
          // 🤖 曲別フルオート (2026-12-29)
          fullAutoEnabled: !!state.fullAutoEnabled,
          fullAutoManual: Object.assign({}, state.fullAutoManual || {}),
          fullAutoSensors: Object.assign({}, state.fullAutoSensors || {}),
          outputAuto: Object.assign({}, state.outputAuto || {}),
          songAuto: Object.assign({}, state.songAuto || {}, { eq: state.songAuto && state.songAuto.eq ? state.songAuto.eq.slice() : null, chorus: state.songAuto && state.songAuto.chorus ? Object.assign({}, state.songAuto.chorus) : null }),
          fullAutoLog: (state.fullAutoLog || []).slice(0, 5).map((e) => e.msg),
          // 🎙️ LIVE音源モード / オリジナル⇄LIVE切替 (2026-12-29)
          liveSource: (() => {
            try {
              const cur = state.currentTrack;
              const alt = findVersionAlternate(cur);
              return {
                mode: state.liveSourceMode || 'auto',
                currentIsLive: isLiveSourceTrack(cur),
                currentReason: liveSourceAutoReason(cur),
                currentFlag: cur ? ((state.liveSourceFlags || {})[cur.id] || null) : null,
                effWet: eff.wet,
                effSlapGain: eff.slapGain,
                altTrackId: alt ? alt.id : null,
                altTrackName: alt ? alt.trackName : null,
                altIsLive: alt ? isLiveSourceTrack(alt) : null,
                flags: Object.assign({}, state.liveSourceFlags || {}),
                links: Object.assign({}, state.versionLinks || {})
              };
            } catch (_) { return null; }
          })(),
          autoEnabled: {
            spatial: !!state.spatialAudioEnabled, subHarm: !!state.subHarmEnabled, earlyRef: !!state.earlyRefEnabled,
            bassMono: !!state.bassMonoEnabled, autoLevel: !!state.autoLevelEnabled, songAuto: !!state.songAutoTuneEnabled,
            chorus: !!state.chorusDetectEnabled, motion: !!state.motionPenlightEnabled, mic: !!state.micSingEnabled,
            afterglow: !!state.afterglowEnabled, staging: !!state.liveStagingEnabled, autoRelay: !!state.autoRelay
          }
        }
      };
    }

    switchToFallback() {
      this.corsFallback = true;
      state.audioFallbackMode = true;
      this.applyAcousticSettings();
      syncAcousticControlUI();
      this.isTransitioning = true;
      const prevTime = isFinite(this.audio.currentTime) ? this.audio.currentTime : 0;
      try { this.audio.pause(); } catch (_) {}
      if (this.currentUrl) {
        this.fallbackAudio.src = this.currentUrl;
        try { if (prevTime > 0) this.fallbackAudio.currentTime = prevTime; } catch (_) {}
        const p = this.fallbackAudio.play();
        if (p && typeof p.finally === 'function') {
          p.catch(() => {}).finally(() => { this.isTransitioning = false; this.publishDebugState(); });
        } else {
          this.isTransitioning = false;
        }
      } else {
        this.isTransitioning = false;
      }
    }

    setBgSafeMode(enabled) {
      const nextVal = Boolean(enabled);
      if (state.bgSafeMode === nextVal) return;
      const prevEl = this.activeEl();
      const wasPlaying = state.isPlaying || (prevEl && !prevEl.paused && !prevEl.ended);
      const resumeTime = prevEl && isFinite(prevEl.currentTime) ? prevEl.currentTime : 0;
      const resumeUrl = this.currentUrl || (prevEl ? prevEl.src : '');

      state.bgSafeMode = nextVal;
      try { localStorage.setItem(BG_SAFE_MODE_KEY, nextVal ? '1' : '0'); } catch (_) {}
      state.audioFallbackMode = this.useFallback;

      this.isTransitioning = true;
      try { prevEl.pause(); } catch (_) {}

      if (!nextVal && !this.corsFallback) {
        this.initDsp();
        if (this.ctx && this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
        }
      }

      const nextEl = this.activeEl();
      if (resumeUrl) {
        this.currentUrl = resumeUrl;
        nextEl.src = resumeUrl;
        const seekIfValid = () => {
          if (resumeTime > 0.2 && isFinite(nextEl.duration) && resumeTime < nextEl.duration - 0.5) {
            try { nextEl.currentTime = resumeTime; } catch (_) {}
          }
        };
        if (nextEl.readyState >= 1) {
          seekIfValid();
        } else {
          nextEl.addEventListener('loadedmetadata', seekIfValid, { once: true });
        }
        if (wasPlaying) {
          this.startKeepAlive();
          const p = nextEl.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              state.isPlaying = true;
              this.isTransitioning = false;
              this.updateAmbienceState();
              updateMediaSession();
              syncPlayerUI();
              this.publishDebugState();
            }).catch(() => {
              this.isTransitioning = false;
              this.publishDebugState();
            });
          } else {
            this.isTransitioning = false;
          }
        } else {
          this.isTransitioning = false;
        }
      } else {
        this.isTransitioning = false;
      }

      syncAcousticControlUI();
      this.applyAcousticSettings();
      updateMediaSession();
      syncPlayerUI();
    }

    activeEl() {
      if (this.useFallback) return this.fallbackAudio;
      return this.primarySlot === 'B' ? this.audio2 : this.audio;
    }

    slotEl(slot) {
      return slot === 'B' ? this.audio2 : this.audio;
    }

    slotGain(slot) {
      return slot === 'B' ? this.xfGainB : this.xfGainA;
    }

    // Force the active slot to full volume and silence the other one (used on every normal track start)
    resetSlotGains() {
      if (!this.xfGainA || !this.xfGainB || !this.ctx) return;
      const t = this.ctx.currentTime;
      const cur = this.slotGain(this.primarySlot);
      const otherSlot = this.primarySlot === 'A' ? 'B' : 'A';
      const other = this.slotGain(otherSlot);
      const otherEl = this.slotEl(otherSlot);
      const seq = this.xfSeq;
      // Ramp instead of jumping: an instant gain step on a live signal is a click.
      try {
        cur.gain.cancelScheduledValues(t);
        cur.gain.setTargetAtTime(1, t, 0.02);
        other.gain.cancelScheduledValues(t);
        other.gain.setTargetAtTime(0.0001, t, 0.012);
      } catch (_) {}
      // Pause the other element only after its gain has faded to silence (~90 ms).
      if (this._slotPauseTimer) { clearTimeout(this._slotPauseTimer); this._slotPauseTimer = null; }
      if (otherEl && !otherEl.paused) {
        this._slotPauseTimer = setTimeout(() => {
          this._slotPauseTimer = null;
          if (seq !== this.xfSeq || this.primarySlot === otherSlot) return; // slot was reused meanwhile
          try { otherEl.pause(); } catch (_) {}
          try {
            const tt = this.ctx.currentTime;
            other.gain.cancelScheduledValues(tt);
            other.gain.setValueAtTime(0, tt);
          } catch (_) {}
        }, 90);
      }
    }

    // Hard stop of any crossfade (pause / explicit track change) so the old slot never lingers
    cancelCrossfade() {
      this.xfSeq += 1;
      this.xfInProgress = false;
      if (this.xfGainA && this.xfGainB && this.ctx) {
        try {
          const t = this.ctx.currentTime;
          const cur = this.slotGain(this.primarySlot);
          const other = this.slotGain(this.primarySlot === 'A' ? 'B' : 'A');
          cur.gain.cancelScheduledValues(t); cur.gain.setValueAtTime(1, t);
          other.gain.cancelScheduledValues(t); other.gain.setValueAtTime(0, t);
        } catch (_) {}
      }
      try { if (!this.audio.paused) this.audio.pause(); } catch (_) {}
      try { if (!this.audio2.paused) this.audio2.pause(); } catch (_) {}
    }

    // 🔗 Seamless crossfade: starts the next track on the other <audio> slot and equal-power fades
    // old → new over `sec` seconds. Both slots run through the same venue chain (same IR, EQ, limiter).
    crossfadePlayUrl(url, sec = 4) {
      if (!url) return Promise.resolve(false);
      if (this.useFallback || !this.dspReady || !this.ctx || !this.xfGainA || !this.xfGainB) {
        return this.playUrl(url, { seamless: true });
      }
      const dur = clamp(Number(sec) || 4, 0.8, 15);
      const opId = ++this.playOpId;
      const seq = ++this.xfSeq;
      this.currentUrl = url;
      this.isTransitioning = true;
      this.xfInProgress = true;
      this.xfStartedCount += 1;
      this.xfLastFromSlot = this.primarySlot;
      this.startKeepAlive();
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});

      const fromSlot = this.primarySlot;
      const toSlot = fromSlot === 'A' ? 'B' : 'A';
      const fromEl = this.slotEl(fromSlot);
      const toEl = this.slotEl(toSlot);
      const fromG = this.slotGain(fromSlot);
      const toG = this.slotGain(toSlot);
      const t = this.ctx.currentTime;

      // Switch the "live" slot immediately so UI, timeupdate, seek and Media Session follow the NEW track
      this.primarySlot = toSlot;
      state.isPlaying = true;
      updateMediaSession();

      let playPromise;
      try {
        toEl.src = url;
        try { toEl.currentTime = 0; } catch (_) {}
        playPromise = toEl.play();
      } catch (e) {
        playPromise = Promise.reject(e);
      }

      // Equal-power (cos / sin) curves: constant loudness across the join, no dip in the middle
      const N = 64;
      const cOut = new Float32Array(N);
      const cIn = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const x = i / (N - 1);
        cOut[i] = Math.cos(x * Math.PI * 0.5);
        cIn[i] = Math.sin(x * Math.PI * 0.5);
      }
      try {
        fromG.gain.cancelScheduledValues(t);
        fromG.gain.setValueAtTime(1, t);
        fromG.gain.setValueCurveAtTime(cOut, t, dur);
        toG.gain.cancelScheduledValues(t);
        toG.gain.setValueAtTime(0, t); // stays silent until the new track is really playing
      } catch (_) {
        try {
          fromG.gain.setTargetAtTime(0, t, dur / 3);
          toG.gain.setTargetAtTime(0, t, 0.01);
        } catch (__) {}
      }

      // Finish: stop the old slot, restore gains for the next reuse.
      // The incoming slot is only faded in once its play() promise resolves (see below), because starting
      // the fade curve at `t` while the new track is still buffering let it appear mid-curve at a random
      // gain — heard as a "pop"/"tick" on slow streams.
      let finished = false;
      let finishTimer = null;
      const finish = () => {
        if (finished || seq !== this.xfSeq) return;
        finished = true;
        if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }
        try { fromEl.pause(); } catch (_) {}
        try {
          const tt = this.ctx.currentTime;
          fromG.gain.cancelScheduledValues(tt);
          fromG.gain.setValueAtTime(1, tt);
          toG.gain.cancelScheduledValues(tt);
          toG.gain.setValueAtTime(1, tt);
        } catch (_) {}
        this.xfInProgress = false;
        this.xfCompletedCount += 1;
        if (opId === this.playOpId) {
          this.isTransitioning = false;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
        }
        this.publishDebugState();
      };
      finishTimer = setTimeout(finish, Math.round(dur * 1000) + 60);

      return Promise.resolve(playPromise).then(() => {
        if (opId !== this.playOpId || seq !== this.xfSeq) return false;
        state.isPlaying = true;
        if (!finished) {
          try {
            const tt = this.ctx.currentTime;
            const remaining = Math.max(0.12, dur - Math.max(0, tt - t));
            toG.gain.cancelScheduledValues(tt);
            toG.gain.setValueAtTime(0, tt);
            toG.gain.setValueCurveAtTime(cIn, tt, remaining);
            if (finishTimer) clearTimeout(finishTimer);
            finishTimer = setTimeout(finish, Math.round(remaining * 1000) + 60);
          } catch (_) {
            try { toG.gain.setTargetAtTime(1, this.ctx.currentTime, 0.05); } catch (__) {}
          }
        }
        this.updateAmbienceState();
        syncPlayerUI();
        this.publishDebugState();
        return true;
      }).catch(() => {
        if (opId !== this.playOpId) return false;
        // Crossfade target could not play: fall back to the normal single-slot path
        this.xfSeq += 1;
        this.xfInProgress = false;
        if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }
        this.primarySlot = fromSlot;
        try {
          const now = this.ctx.currentTime;
          fromG.gain.cancelScheduledValues(now);
          fromG.gain.setTargetAtTime(1, now, 0.04);
          toG.gain.cancelScheduledValues(now);
          toG.gain.setTargetAtTime(0, now, 0.01);
        } catch (_) {}
        return this.playUrl(url, { seamless: true });
      });
    }

    setHeadPan(pan) {
      const v = clamp(Number(pan) || 0, -0.92, 0.92);
      this.headPanValue = v;
      if (!this.headPanner || !this.ctx) return;
      try { this.headPanner.pan.setTargetAtTime(v, this.ctx.currentTime, 0.045); } catch (_) {}
    }

    playUrl(url, options = {}) {
      if (!url) {
        showToast('この曲の試聴音源が見つかりません（YT Musicでフル再生できます）');
        return Promise.resolve(false);
      }
      const { seamless = false } = options;
      const opId = ++this.playOpId;
      this.currentUrl = url;
      this.isTransitioning = true;
      this.startKeepAlive();

      if (!this.useFallback) {
        this.initDsp();
        if (this.ctx && this.ctx.state !== 'running') {
          // Kick resume synchronously without awaiting before el.play() so Android ended->play stays synchronous
          this.ctx.resume().catch(() => {});
        }
      }

      // Pause inactive element quietly without touching active element's playing state
      const inactiveEl = this.useFallback ? this.audio : this.fallbackAudio;
      try { if (!inactiveEl.paused) inactiveEl.pause(); } catch (_) {}

      const el = this.activeEl();
      // Cancel any in-flight crossfade and make sure the active slot is at full gain / other slot silent
      this.xfSeq += 1;
      this.xfInProgress = false;
      if (!this.useFallback) this.resetSlotGains();
      // Keep MediaSession 'playing' continuously across automatic track transitions
      state.isPlaying = true;
      updateMediaSession();

      let playPromise;
      try {
        // Swap src and call play() synchronously without calling el.pause() first
        el.src = url;
        try { el.currentTime = 0; } catch (_) {}
        playPromise = el.play();
        if (seamless) {
          this.syncAdvanceCount += 1;
          this.lastSyncAdvance = true;
        }
      } catch (syncErr) {
        playPromise = Promise.reject(syncErr);
      }

      return Promise.resolve(playPromise).then(() => {
        if (opId !== this.playOpId) return false;
        this.isTransitioning = false;
        state.isPlaying = true;
        this.updateAmbienceState();
        updateMediaSession();
        syncPlayerUI();
        this.publishDebugState();
        return true;
      }).catch(() => {
        if (opId !== this.playOpId) return false;
        if (!this.useFallback) {
          this.switchToFallback();
          state.isPlaying = true;
          updateMediaSession();
          this.publishDebugState();
          return true;
        }
        this.isTransitioning = false;
        state.isPlaying = false;
        this.stopKeepAlive();
        updateMediaSession();
        syncPlayerUI();
        this.publishDebugState();
        showToast('再生をタップで開始してください');
        return false;
      });
    }

    togglePlay() {
      const el = this.activeEl();
      if (!this.currentUrl) return;
      if (el.paused) {
        if (!this.useFallback && this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
        this.startKeepAlive();
        el.play().then(() => {
          state.isPlaying = true;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
          this.publishDebugState();
        }).catch(() => {
          this.stopKeepAlive();
        });
      } else {
        this.isTransitioning = false;
        el.pause();
        this.stopKeepAlive();
        state.isPlaying = false;
        this.updateAmbienceState();
        updateMediaSession();
        syncPlayerUI();
        this.publishDebugState();
      }
    }

    resumePlayback() {
      const el = this.activeEl();
      if (!this.currentUrl) return;
      if (!this.useFallback && this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this.startKeepAlive();
      if (el.paused) {
        el.play().then(() => {
          state.isPlaying = true;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
          this.publishDebugState();
        }).catch(() => {
          this.stopKeepAlive();
        });
      }
    }

    pause() {
      this.isTransitioning = false;
      this.stopKeepAlive();
      this.xfSeq += 1;
      this.xfInProgress = false;
      try { this.audio.pause(); } catch (_) {}
      try { this.audio2.pause(); } catch (_) {}
      try { this.fallbackAudio.pause(); } catch (_) {}
      try {
        if (this.xfGainA && this.xfGainB && this.ctx) {
          const t = this.ctx.currentTime;
          const cur = this.slotGain(this.primarySlot);
          const other = this.slotGain(this.primarySlot === 'A' ? 'B' : 'A');
          cur.gain.cancelScheduledValues(t); cur.gain.setValueAtTime(1, t);
          other.gain.cancelScheduledValues(t); other.gain.setValueAtTime(0, t);
        }
      } catch (_) {}
      state.isPlaying = false;
      this.updateAmbienceState();
      updateMediaSession();
      syncPlayerUI();
      this.publishDebugState();
    }

    seekTo(sec) {
      const el = this.activeEl();
      if (!el || !isFinite(sec)) return;
      const dur = isFinite(el.duration) && el.duration > 0 ? el.duration : 30;
      el.currentTime = clamp(sec, 0, Math.max(0, dur - 0.1));
      updateMediaSessionPosition(el.currentTime, dur);
    }

    getSpectrum() {
      if (this.dspReady && this.analyser && !this.useFallback && state.isPlaying) {
        this.analyser.getByteFrequencyData(this.freqData);
        // Check if non-zero real FFT data is flowing through Web Audio graph
        let sum = 0;
        let peak = 0;
        for (let i = 0; i < 48; i++) {
          sum += this.freqData[i];
          if (this.freqData[i] > peak) peak = this.freqData[i];
        }
        if (sum > 24) {
          const wasConfirmed = this.liveFftConfirmed;
          this.liveFftConfirmed = true;
          this.lastRealFftPeak = peak;
          this.lastRealFftSum = sum;
          if (!wasConfirmed) {
            this.updateDspBadge();
          }
          this.runLiveMaxAnalysis(sum, peak, this.freqData);
          this.publishDebugState();
          return this.freqData;
        }
        // Silent / breakdown passage while still playing: let the chorus baseline decay and remember when the quiet part began
        const qst = state.chorusState;
        if (qst) {
          if (state.chorusDetectEnabled && !qst.quietSince) qst.quietSince = performance.now();
          qst.energyEma = (qst.energyEma || 0) * 0.955;
        }
      }
      // Smooth reactive synthetic beat spectrum fallback
      const t = performance.now() * 0.005;
      for (let i = 0; i < this.freqData.length; i++) {
        if (!state.isPlaying) {
          this.freqData[i] = Math.max(8, this.freqData[i] * 0.9);
        } else {
          const wave = Math.sin(t * 2.1 + i * 0.35) * 0.5 + 0.5;
          const beat = Math.pow(Math.sin(t * 3.4) * 0.5 + 0.5, 3);
          const bassBoost = i < 10 ? 1.45 : 0.95;
          this.freqData[i] = clamp(Math.floor((45 + wave * 115 + beat * 85) * bassBoost), 15, 250);
        }
      }
      return this.freqData;
    }

    // LIVE MAX real-time analysis: slow auto-level optimisation + chorus / peak detection.
    // Runs on the real post-DSP spectrum (analyser is after the mastering chain).
    // 🎤 2026-12-31: 曲が変わったら声帯域ゲートの計測を持ち越さない（前の曲の比率・リフトで
    // 次の曲の頭が持ち上がってしまうのを防ぐ）。実曲は次の 200ms 計測でゲートが開き、
    // リフトは 0.3 秒ほどで元の量まで戻る。
    resetVocalGate() {
      this._inVocalRatio = -120;
      this._vocalLiftEma = 0;
      this._lastVocalGain = null;
    }

    runLiveMaxAnalysis(sum, peak, bins) {
      const now = performance.now();
      if (now - (this._lastLiveMaxAt || 0) < 70) return;
      this._lastLiveMaxAt = now;
      const st = state.chorusState;
      let lowSum = 0;
      for (let i = 0; i < 6; i++) lowSum += bins[i];
      const total = sum;
      // Fine-grained master spectrum snapshot (dB) for numeric verification of the low band / harmonics
      if (this.masterAnalyser && this.masterFreqData) {
        try {
          this.masterAnalyser.getFloatFrequencyData(this.masterFreqData);
          const sr = this.ctx.sampleRate;
          const binHz = sr / this.masterAnalyser.fftSize;
          const bandMaxDb = (f0, f1) => {
            const a = Math.max(1, Math.floor(f0 / binHz));
            const b = Math.min(this.masterFreqData.length - 1, Math.ceil(f1 / binHz));
            let m = -140;
            for (let i = a; i <= b; i++) if (this.masterFreqData[i] > m) m = this.masterFreqData[i];
            return Number(m.toFixed(1));
          };
          this.lastMasterBands = {
            f55: bandMaxDb(50, 60),
            f110: bandMaxDb(104, 116),
            f165: bandMaxDb(159, 171),
            f220: bandMaxDb(214, 226),
            f330: bandMaxDb(324, 336),
            f660: bandMaxDb(650, 670),
            low: bandMaxDb(40, 250)
          };
        } catch (_) {}
      }
      // ---- 🎤 2026-12-30 (声が消える不具合の修正): 低域バランス・ガバナー ----
      // 原音（入力）と出力の「低域(40-150Hz) − 声の帯域(1.2-4kHz)」の傾きを比べ、DSP が原音より低域へ
      // 傾けすぎた分だけを、リミッター前の Low Shelf（bassGovEQ）で自動的に戻す。
      // 低域ブースト（迫力EQ 64/78/122Hz + 低域エンジン + 倍音サブ）を重ねると、マスターのコンプ/リミッターが
      // 低域のピークに張り付き、ブロードバンドなので声の帯域まで 5〜10dB 押し下げてしまう（実曲『最&強』等で
      // 再現）。事後に声だけ持ち上げても歪みと引きつりが残るため、「原因側（低域の出しすぎ）」を抑える。
      // 原音より低域が前に出る許容分（強い/爆音は +3dB）は残すので、迫力は落ちない。
      if (this.inAnalyser && this.inFreqData && this.preLimAnalyser && this.preLimFreqData && this.ctx && this.dspReady && !state.dspBypass) {
        try {
          const nowG = performance.now();
          if (this._lastGovAt == null || nowG - this._lastGovAt > 200) {
            this._lastGovAt = nowG;
            this.inAnalyser.getFloatFrequencyData(this.inFreqData);
            this.preLimAnalyser.getFloatFrequencyData(this.preLimFreqData);
            const binG = this.ctx.sampleRate / 4096;
            const avgPowDb = (arr, f0, f1) => {
              const a = Math.max(1, Math.floor(f0 / binG)), b = Math.min(arr.length - 1, Math.ceil(f1 / binG));
              let s = 0, n = 0;
              for (let i = a; i <= b; i++) { const v = arr[i]; if (isFinite(v) && v > -125) { s += Math.pow(10, v / 10); n++; } }
              return n ? 10 * Math.log10(Math.max(1e-12, s / n)) : -120;
            };
            const inTilt = avgPowDb(this.inFreqData, 35, 75) - avgPowDb(this.inFreqData, 1200, 4000);
            const outTilt = avgPowDb(this.preLimFreqData, 35, 75) - avgPowDb(this.preLimFreqData, 1200, 4000);
            // 🎤 2026-12-31: 「原音に実際の声（1.2〜4kHz）がどれだけ入っているか」の比率。
            // リミッター後段のボーカルEQは“抑え込まれた声を持ち上げる”ためのものなので、
            // 声帯域に成分が無い音（1kHzサイン波・ベース単体など）では倍音歪みを増やすだけになる。
            // この比率でリフト量をゲートし、実曲の声はそのまま、歪み源だけ抑える。
            try {
              const inVocalP = avgPowDb(this.inFreqData, 1200, 4000);
              const inAllP = avgPowDb(this.inFreqData, 40, 8000);
              // 無音（inAllP が -80dB 未満）は「声なし」としてゲートを閉じる（前の値を残さない）。
              if (isFinite(inVocalP) && isFinite(inAllP)) this._inVocalRatio = (inAllP > -80) ? (inVocalP - inAllP) : -120;
            } catch (_) {}
            // 無音・極小音量のときは測らない（比が暴れる）
            const inLowP = avgPowDb(this.inFreqData, 40, 4000);
            if (isFinite(inTilt) && isFinite(outTilt) && inLowP > -75) {
              const imG = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
              const boostG = !!state.impactBoostEnabled && imG && imG.key !== 'natural';
              // 🔊 PAシステムの低域性格（サブ/パンチの加算）は許容幅に反映する：d&b/Cohesion のような
              // 「低域で押す PA」を選んだときは、その分だけ低域が前に出ることを許す（声は守ったまま）。
              const paNow = (typeof PA_SYSTEMS !== 'undefined' && PA_SYSTEMS[state.paSystem]) ? PA_SYSTEMS[state.paSystem].dsp || {} : {};
              const paBass = (paNow.sub || 0) + (paNow.punch || 0);
              // リミッター後段のボーカルEQ/アタックEQ（声の帯域を +5〜+10dB 持ち上げる）は、この計測点
              // （リミッター前）には含まれない。その分だけ「低域が前に出てよい幅」を広げておかないと、
              // ガバナーが声の持ち上げと二重に低域を削りすぎる（実測: 最&強の低域シェアが原音より 3dB 下がった）。
              const postVocalDb = ((this._vocalBandBase || 0) + (imG && imG.attackAdd ? imG.attackAdd : 0));
              // 🌍 6) 低域クリーン拡張（42Hz ローシェルフ）は「意図したサブ拡張」なので、その分だけ許容幅に足す。
              //     足さないとガバナーが拡張分をそのまま削り戻し、拡張が無い時より低域が減る（実測: ベース曲で −2dB）。
              //     拡張自体は最大 +1.9dB と小さく、歪みの最終防波堤は下の低域オートガード（grLoad）と出力リミッター。
              const bassExtAllow = clamp(fin(this._bassExtGainNow, 0), 0, 2.5) * 0.85;
              const allow = (boostG ? 4.8 : 1.5) + clamp(paBass * 0.45, -1.5, 1.5) + clamp(postVocalDb * 0.55, 0, 5.5) + bassExtAllow;   // 原音より低域が前に出てよい許容幅（dB）
              const tilt = outTilt - inTilt;
              const excess = clamp(tilt - allow, -6, 18);
              const prevCut = this._bassGovCut || 0;
              let nextCut = prevCut;
              if (excess > 0.4) nextCut = prevCut + Math.min(excess, 6) * 0.20;      // 攻め: 素早く下げる
              // 戻し: 低域が足りない分だけ速く戻す（比例制御）。固定 0.035/200ms だと、低域の強い曲のあとに
              // 低域の薄い曲へ移ったとき前の曲のカットが 1 分近く残り、その曲の低域まで削ってしまった（実測: ドライフラワー）。
              else if (excess < -0.6) nextCut = prevCut - Math.min(prevCut, 0.03 + (-excess - 0.6) * 0.30);
              nextCut = clamp(nextCut, 0, 16);
              this.lastBassTilt = Number(tilt.toFixed(2));
              this.lastBassGovIn = Number(inTilt.toFixed(2));
              this.lastBassGovOut = Number(outTilt.toFixed(2));
              const trimG = clamp(1 - nextCut / 26, 0.45, 1);
              this._bassGovCut = nextCut;
              this._bassGovTrim = trimG;
              if (Math.abs(nextCut - prevCut) > 0.004) {
                const ttG = this.ctx.currentTime;
                if (this.bassGovEQ) this.bassGovEQ.gain.setTargetAtTime(-nextCut, ttG, 0.22);
                // 低域エンジン・倍音サブも同じ割合で控える（歪み源も同時に減る。低域ゲインの書き込みは
                // 下の「曲中の低域オートガード」に一本化し、_bassGovTrim を掛け合わせる）
                if (this.subHarmGain) this.subHarmGain.gain.setTargetAtTime((this._subHarmBase || 0) * trimG, ttG, 0.2);
              }
            }
          }
        } catch (_) {}
      }
      // ---- Output level / clipping telemetry (post safety limiter, measured on the processed master tap) ----
      if (this.masterAnalyser) {
        try {
          if (!this._outTdBuf) this._outTdBuf = new Float32Array(this.masterAnalyser.fftSize);
          this.masterAnalyser.getFloatTimeDomainData(this._outTdBuf);
          const td = this._outTdBuf;
          let ss = 0, pk = 0, cl = 0;
          for (let i = 0; i < td.length; i++) {
            const v = td[i]; ss += v * v;
            const a = Math.abs(v);
            if (a > pk) pk = a;
            if (a >= 0.999) cl++;
          }
          this.lastOutRms = Math.sqrt(ss / td.length);
          this.lastOutPeak = pk;
          this.lastOutClipSamples = (this.lastOutClipSamples || 0) + cl;
        } catch (_) {}
      }
      // ---- 🌍 WORLD 5) output-limit auto-detection ----
      // Watches the pre-limiter tap + output limiter reduction + post safety clip counter for this output profile
      // and learns the extra headroom the device needs to stay clean: +0.12 dB (+0.25 dB on an actual clip) after
      // two consecutive hot windows, −0.08 dB per 9 clean seconds, capped at 2.0 dB. Stored per output profile.
      if (state.outputLimitAutoEnabled && this.ctx && this.dspReady && !state.dspBypass && this.preLimAnalyser) {
        try {
          const nowA = performance.now();
          if (this._lastOutAutoAt == null || nowA - this._lastOutAutoAt > 900) {
            const dtA = this._lastOutAutoAt == null ? 0.9 : (nowA - this._lastOutAutoAt) / 1000;
            this._lastOutAutoAt = nowA;
            if (!this._outAutoBuf) this._outAutoBuf = new Float32Array(this.preLimAnalyser.fftSize);
            this.preLimAnalyser.getFloatTimeDomainData(this._outAutoBuf);
            let prePeak = 0;
            const ob = this._outAutoBuf;
            for (let i = 0; i < ob.length; i++) { const a = Math.abs(ob[i]); if (a > prePeak) prePeak = a; }
            const red = (this.outputLimiter && typeof this.outputLimiter.reduction === 'number' && isFinite(this.outputLimiter.reduction)) ? this.outputLimiter.reduction : 0;
            const clipNow = (this.lastOutClipSamples || 0) > (this._outAutoClipMark || 0);
            this._outAutoClipMark = this.lastOutClipSamples || 0;
            const hot = clipNow || red < -6 || prePeak > 1.5;
            const profKey = `${state.outputProfile || 'auto'}|${(state.outputAuto && state.outputAuto.detected) || 'auto'}`;
            let oa = state.outputLimitAuto;
            if (!oa || oa.profile !== profKey) oa = { profile: profKey, headroomDb: 0, peak: 0, hotStreak: 0, cleanSec: 0, updates: 0, updatedAt: Date.now() };
            oa.peak = Number(prePeak.toFixed(2));
            let changed = false;
            if (hot) {
              oa.hotStreak = (oa.hotStreak || 0) + 1;
              oa.cleanSec = 0;
              if (oa.hotStreak >= 2) {
                const step = clipNow ? 0.25 : 0.12;
                const next = clamp((oa.headroomDb || 0) + step, 0, 2.0);
                if (next > oa.headroomDb + 0.001) { oa.headroomDb = Number(next.toFixed(2)); oa.updates = (oa.updates || 0) + 1; changed = true; }
                oa.hotStreak = 0;
              }
            } else {
              oa.hotStreak = 0;
              oa.cleanSec = (oa.cleanSec || 0) + dtA;
              if (oa.cleanSec > 9 && oa.headroomDb > 0) {
                const next = Math.max(0, oa.headroomDb - 0.08);
                if (next < oa.headroomDb - 0.001) { oa.headroomDb = Number(next.toFixed(2)); changed = true; }
                oa.cleanSec = 0;
              }
            }
            oa.updatedAt = Date.now();
            state.outputLimitAuto = oa;
            if (changed) { try { audioEngine.applyAcousticSettings(); } catch (_) {} }
          }
        } catch (_) {}
      }
      // ---- Slow auto-level (2026-12 loudness fix): boost-only. Quiet masters are lifted up to +1.4 dB,
      //      but the music is NEVER turned down (the old version could pull hot tracks down to -0.7 dB). ----
      if (state.autoLevelEnabled && this.autoLevelGain && this.ctx && !state.dspBypass && this.dspReady) {
        const norm = clamp(total / (48 * 150), 0, 1.5);
        st.levelEma = st.levelEma ? st.levelEma * 0.988 + norm * 0.012 : norm;
        let target = 1.0;
        const imAL = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
        // 2026-12-29: while 迫力ブースト is active it already owns loudness (trim + guard). Letting the slow
        // auto-level loop lift at the same time made the level breathe twice → "音量が暴れる".
        // 🌍 WORLD 4) while the LUFS-based per-song gain is applied, loudness is owned by loudnessTrim → no double lift
        const lufsOwned = state.loudnessNormalizeEnabled && state.songProfile && state.currentTrack
          && state.songProfile.trackId === state.currentTrack.id && state.songProfile.offsets
          && Math.abs(Number(state.songProfile.offsets.loudnessGainDb) || 0) >= 0.3;
        if ((imAL && imAL.key && imAL.key !== 'natural') || lufsOwned) {
          target = 1.0;
        } else if (st.levelEma > 0.03 && st.levelEma < 0.62) {
          target = clamp(Math.pow(0.62 / st.levelEma, 0.36), 1.0, 1.18);
        }
        st.autoTarget = st.autoTarget ? st.autoTarget * 0.96 + target * 0.04 : target;
        try { this.autoLevelGain.gain.setTargetAtTime(st.autoTarget, this.ctx.currentTime, 0.7); } catch (_) {}
        this.lastAutoLevel = Number(st.autoTarget.toFixed(3));
      }
      // ---- 💥 IMPACT BOOST: dynamic low-end pumping (低域エネルギーに応じた動的EQポンピング) ----
      // Follows the 50-115 Hz energy: the parallel bass bus swells on every kick / bass hit and relaxes
      // between them, so the bass line "breathes" (pumps) with the beat. No effect when the boost is OFF.
      if (this.impactLowPump && this.ctx && this.dspReady && !state.dspBypass) {
        try {
          const imP = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
          let pumpGain = 1.0;
          if (imP && imP.key !== 'natural' && (imP.lowGain || 0) > 0.01) {
            const lb = this.lastMasterBands ? Math.max(this.lastMasterBands.f55 || -140, this.lastMasterBands.f110 || -140) : -140;
            const lvl = clamp((lb + 46) / 34, 0, 1);
            const prevP = this._impactPumpEma || 0;
            this._impactPumpEma = lvl > prevP ? prevP + (lvl - prevP) * 0.55 : prevP + (lvl - prevP) * 0.16;
            // 🧼 2026-12-30: 揺らし幅を 0.72〜1.35 → 0.86〜1.16 前後に抑え、ベースラインの振幅変調
            // （＝うねり・がさつき・ポンピング歪み）を大幅に減らす。拍に合わせた「呼吸」は残す。
            const depth = clamp(0.40 + (imP.lowGain || 0) * 0.55, 0, 1.0);
            const pMax = clamp((imP.lowPumpMax || 1.15), 1.0, 1.25);
            pumpGain = clamp(0.86 + this._impactPumpEma * 0.30 * depth, 0.84, pMax);
          } else {
            this._impactPumpEma = 0;
          }
          // 2026-12-30 クリック対策: 60fps ごとに setTargetAtTime を積むと自動化タイムラインが
          // 膨らみ、Android 実機でプツプツ（オートメーションのグリッチ）の原因になる。
          // 90ms 間隔 + 変化幅 0.012 超のときだけ更新する（知覚上は同じ滑らかさ）。
          const nowP = performance.now();
          if (this._lastPumpAt == null || nowP - this._lastPumpAt > 140) {
            if (this._lastPumpGain == null || Math.abs(pumpGain - this._lastPumpGain) > 0.02) {
              this.impactLowPump.gain.setTargetAtTime(pumpGain, this.ctx.currentTime, 0.14);
              this._lastPumpGain = pumpGain;
            }
            this._lastPumpAt = nowP;
          }
          this.lastImpactPump = Number(pumpGain.toFixed(3));
        } catch (_) {}
      }
      // ---- 🧼 2026-12-30 曲中の低域オートガード ----
      // 低域（55/110Hz）が詰まって鳴り続け、かつリミッター群（マスターコンプ・ガード・出力リミッター）が深く
      // 抑え込んでいる区間では、低域エンジンとエキサイターの押し込みをゆっくり自動で下げる（歪み・ポンピングの
      // 発生源を止める）。収まればゆっくり戻す。220ms間隔・変化幅0.02超のみ・setTargetAtTime(tau 0.16) なので
      // ジッパーノイズやプツプツは出ない。クリーンモード中は何もしない。
      if (this.ctx && this.dspReady && !state.dspBypass && !state.cleanMode && !state.cleanModeAuto && this.impactLowGain) {
        try {
          const imL = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
          const boostL = !!state.impactBoostEnabled && imL && imL.key !== 'natural';
          let trimTarget = 1.0;
          if (boostL) {
            const lbNow = this.lastMasterBands ? Math.max(this.lastMasterBands.f55 || -140, this.lastMasterBands.f110 || -140) : -140;
            let grNow = 0;
            for (const nd of [this.compressor, this.impactGuard, this.outputLimiter]) {
              if (nd && typeof nd.reduction === 'number' && isFinite(nd.reduction) && nd.reduction < 0) grNow += nd.reduction;
            }
            const lowLoad = clamp((lbNow + 30) / 22, 0, 1);       // -30dB→0, -8dB→1
            const grLoad = clamp((-grNow - 2.5) / 7, 0, 1);       // 2.5dB→0, 9.5dB→1
            // 2026-12-30: 「低域が大きいだけ」で削らないよう、実際にリミッター群が苦しんでいる度合い
            // （grLoad）を主軸にする（通常曲の迫力を残し、歪みそうな瞬間だけ抑える）。
            const riskNow = clamp(lowLoad * 0.35 + grLoad * 0.85, 0, 1);
            trimTarget = clamp(1 - riskNow * 0.23, 0.84, 1);
          }
          const prevT = this._lowAutoTrim == null ? 1 : this._lowAutoTrim;
          this._lowAutoTrim = trimTarget < prevT ? prevT + (trimTarget - prevT) * 0.22 : prevT + (trimTarget - prevT) * 0.035;
          // 🎤 2026-12-30: 低域バランス・ガバナー（_bassGovTrim）と掛け合わせて1か所で書き込む
          //（2つのループが同じノードに別々の値を書くと取り合いになって段差・ポンピングの原因になる）
          const gTrimL = clamp(this._bassGovTrim == null ? 1 : this._bassGovTrim, 0.45, 1);
          const trimEff = this._lowAutoTrim * gTrimL;
          const nowL = performance.now();
          if ((this._lastLowTrimAt == null || nowL - this._lastLowTrimAt > 220) &&
              (this._lastLowTrimGain == null || Math.abs(trimEff - this._lastLowTrimGain) > 0.02)) {
            const tt = this.ctx.currentTime;
            this.impactLowGain.gain.setTargetAtTime((this._lowBaseGain || 0) * trimEff, tt, 0.16);
            if (this.impactExcGain) this.impactExcGain.gain.setTargetAtTime((this._excBaseGain || 0) * trimEff, tt, 0.16);
            this._lastLowTrimGain = trimEff;
            this._lastLowTrimAt = nowL;
          }
        } catch (_) {}
      }
      // ---- 🎤 VOCAL-FIRST (2026-12-30): drum-reactive dynamic vocal lift ----
      // ドラム（キック/スネア）が強く鳴った瞬間、広帯域のコンプ・ガード・リミッターが声の帯域まで
      // 一緒に抑え込む → 「ドラムが強いと声が埋もれる」。そこで“実際にどれだけ抑え込まれたか”
      // (reduction の合計) を毎フレーム読み、その分をリミッター後段のボーカルEQ(2 kHz)で即座に
      // 持ち上げて相殺する。音量は下げず、声の帯域だけを前に出す（原音は削らない）。
      if (this.impactVocalEQ && this.ctx && this.dspReady && !state.dspBypass) {
        try {
          const imV = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
          // base は applyAcousticSettings が実際に入れた値（曲別オートチューン/出力ガード込み）を使う。
          // 以前は vocalAdd だけを基準にしていたため、曲別オートチューンが声を足した直後に
          // このループが巻き戻してしまい、段差（プツッ）と声の後退を起こしていた。
          const boostOnV = !!state.impactBoostEnabled && !state.dspBypass;
          const baseV = boostOnV ? clamp(this._vocalBandBase != null ? this._vocalBandBase : ((imV && imV.vocalAdd) || 0), 0, 9.5) : 0;
          let grSum = 0;
          for (const nd of [this.compressor, this.impactGuard, this.outputLimiter]) {
            if (nd && typeof nd.reduction === 'number' && isFinite(nd.reduction) && nd.reduction < 0) grSum += nd.reduction;
          }
          const duck = Math.max(0, -grSum);                       // 0〜30 dB（ドラムが強いほど大きい）
          const isNat = !imV || imV.key === 'natural';
          const vpLiftMul = [0.5, 1.0, 1.25, 1.5][clamp(Math.round(Number(state.vocalPriority) || 0), 0, 3)];
          const kLift = (isNat ? 0.55 : 0.85) * vpLiftMul;
          const maxLift = isNat ? 2.5 : (imV && imV.key === 'insane' ? 5.5 : 3.5);   // 爆音は圧縮が深く相殺しきれないので上限を高めに
          // 2026-12-31: 原音に声の帯域(1.2〜4kHz)がほとんど無い音（1kHzサイン波・ベース単体）では、
          // リフトは“存在しない声”を持ち上げて倍音歪みを増やすだけなので止める。
          // 実曲（声あり）は比率 -5dB 前後、サイン波は -40dB 前後と明確に分かれる。
          const vRatioG = (typeof this._inVocalRatio === 'number' && isFinite(this._inVocalRatio)) ? this._inVocalRatio : -120;
          // 未計測（NaN など）はゲートを閉じる側に倒す（以前は 0 扱い＝全開で、曲の頭だけリフトが暴れた）。
          const contentGate = clamp((vRatioG + 36) / 12, 0, 1);   // -36dB以下→0、-24dB以上→1
          const targetLift = boostOnV ? clamp((duck - (isNat ? 0.8 : 1.5)) * kLift, 0, maxLift) * contentGate : 0;
          const prevL = this._vocalLiftEma || 0;
          this._vocalLiftEma = targetLift > prevL ? prevL + (targetLift - prevL) * 0.6 : prevL + (targetLift - prevL) * 0.10;
          const gV = Math.min(11.0, baseV + this._vocalLiftEma);
          // 90ms 間隔・0.10dB 以上の変化のときだけ更新（自動化イベントの氾濫＝実機のプツプツ対策）
          const nowV = performance.now();
          if ((this._lastVocalAt == null || nowV - this._lastVocalAt > 90) &&
              (this._lastVocalGain == null || Math.abs(gV - this._lastVocalGain) > 0.10)) {
            this.impactVocalEQ.gain.setTargetAtTime(gV, this.ctx.currentTime, 0.08);
            this._lastVocalGain = gV;
            this._lastVocalAt = nowV;
          }
          this.lastVocalLift = Number(this._vocalLiftEma.toFixed(2));
          this.lastVocalGain = Number(gV.toFixed(2));
        } catch (_) {}
      }
      // ---- Chorus / peak detection: energy surge over the recent baseline triggers live staging ----
      const e = total / 48;
      // Reset the chorus baseline when a new track begins (so the intro fade-in is not mistaken for a chorus)
      const curId = state.currentTrack ? state.currentTrack.id : null;
      if (st.trackId !== curId) {
        st.trackId = curId;
        st.trackStartAt = now;
        st.energyEma = 0;
        st.quietSince = 0;
        if (this._impactSwell) this._impactSwell.next = 0;
      }
      const prevEma = st.energyEma || e;
      st.energyEma = st.energyEma ? st.energyEma * 0.955 + e * 0.045 : e;
      const bassShare = lowSum / Math.max(1, total);
      const heatTarget = clamp((total / (48 * 135)) * (0.72 + bassShare * 0.75), 0, 1);
      st.hot = st.hot * 0.93 + heatTarget * 0.07;
      if (st.hot > state.sessionLog.maxHeat) state.sessionLog.maxHeat = Number(st.hot.toFixed(3));
      if (state.chorusDetectEnabled && state.liveStagingEnabled && state.isPlaying) {
        const rise = e / Math.max(1, prevEma);
        // 🤖 曲別フルオート: chorus sensitivity is tuned per song (dynamic songs → more sensitive)
        const sens = (state.fullAutoEnabled && state.songAuto && state.songAuto.chorus) || { rise: 1.30, minE: 22, cooldownMs: 9000 };
        if (e < prevEma * 0.8) {
          // quiet passage (verse / breakdown): remember when it started
          if (!st.quietSince) st.quietSince = now;
        } else if (rise > sens.rise && e > sens.minE) {
          // real surge (chorus entry): at least 5 s into the track and outside the per-song cooldown
          if (now - (st.trackStartAt || now) > 5000 && now - (st.lastAt || 0) > (sens.cooldownMs || 9000)) {
            st.lastAt = now;
            st.count += 1;
            state.sessionLog.chorusCount = st.count;
            if (typeof triggerChorusBurst === 'function') triggerChorusBurst(st.hot, bassShare);
          }
          st.quietSince = 0;
        }
      }
      // ---- 💥 IMPACT BOOST: mid-song crowd swell (曲中にも歓声・拍手の波を薄く敷く) ----
      // Every ~10-22 s a short cheer swell rises under the music (only when the song is energetic and
      // the source is not a LIVE recording that already carries its own crowd).
      if (state.impactBoostEnabled && state.ambienceEnabled && state.liveStagingEnabled && state.isPlaying && !state.dspBypass && !state.bgSafeMode && this.dspReady) {
        try {
          const imS = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : null;
          const cmS = (imS && imS.crowdMul) || 1;
          if (cmS > 1.05) {
            if (!this._impactSwell) this._impactSwell = { next: 0 };
            if (!this._impactSwell.next) this._impactSwell.next = now + 6000 + Math.random() * 4000;
            if (now >= this._impactSwell.next) {
              const hotNow = st.hot || 0;
              this._impactSwell.next = now + clamp(17000 - hotNow * 6000, 9000, 19000) + Math.random() * 6000;
              if (hotNow > 0.2 && !isLiveSourceTrack(state.currentTrack) && state.stageEffects) {
                this.playStageSfx('cheer', { level: clamp(0.42 + hotNow * 0.34 + (cmS - 1) * 0.10, 0.4, 1.05) });
                state.stageEffects.flash = Math.max(state.stageEffects.flash || 0, (0.08 + hotNow * 0.12) * ((imS && imS.flashMul) || 1));
                this.impactSwellCount = (this.impactSwellCount || 0) + 1;
              }
            }
          }
        } catch (_) {}
      }
      // 🎼 SONG MATCH realtime fallback: if the track could not be decoded offline (CORS etc.), learn its
      // balance from ~6 s of the live post-DSP spectrum and then apply the same automatic offsets.
      if (state.songAutoTuneEnabled && state.songProfileState === 'realtime' && state.realtimeSongTune && state.realtimeSongTune.trackId === curId) {
        const acc = state.realtimeSongTune;
        let lw = 0, md = 0, hi = 0, ar = 0;
        for (let i = 0; i <= 2; i++) lw += bins[i];
        for (let i = 3; i <= 9; i++) md += bins[i];
        for (let i = 10; i <= 23; i++) hi += bins[i];
        for (let i = 24; i <= 47; i++) ar += bins[i];
        acc.low += lw / 3; acc.mid += md / 7; acc.high += hi / 14; acc.air += ar / 24;
        acc.n += 1;
        acc.peak = Math.max(acc.peak || 0, peak || 0);
        if (acc.n >= 40 && now - acc.startAt > 6000) {
          const prof = SONG_TUNE.buildRealtimeProfile(acc, state.currentTrack);
          state.realtimeSongTune = null;
          if (state.currentTrack && state.currentTrack.id === curId) {
            state.songProfileCache.set(curId, prof);
            state.songProfile = prof;
            state.songProfileState = 'applied';
            applySongLowGuardAuto(prof);
            updateSongProfileUI();
            this.applyAcousticSettings();
            try { applySongFullAuto(state.currentTrack, { reason: 'profile' }); } catch (_) {}
            showSongTuneToast(prof);
          }
        }
      }
    }

    // Lightweight tick used from onTimeUpdate so auto-level / chorus detection also work while the LIVE tab is hidden.
    runLiveMaxTick() {
      if (!this.dspReady || !this.analyser || this.useFallback || !state.isPlaying) return;
      if (!state.autoLevelEnabled && !state.chorusDetectEnabled) return;
      const now = performance.now();
      if (now - (this._lastLiveMaxAt || 0) < 240) return;
      this.analyser.getByteFrequencyData(this.freqData);
      let sum = 0;
      for (let i = 0; i < 48; i++) sum += this.freqData[i];
      if (sum <= 24) return;
      this.runLiveMaxAnalysis(sum, this.freqData[0], this.freqData);
    }

    // Synthesized Musical Star Chime when drawing constellation
    playStarChime(stepIndex) {
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
      const freq = pentatonic[stepIndex % pentatonic.length];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    // Procedural Crowd / Stage SFX (Cheer, Clap, Spotlight, Silver Tape Cannon)
    // Venue-aware crowd bus: every cheer / clap / encore call / roar is sent through the venue's
    // own impulse response (real RT60 tail) with a seat-dependent distance low-pass and per-venue wet level.
    playCrowdOut(ctx, node) {
      try {
        const preset = VENUES[resolveVenueKey(state.venue)] || VENUES[DEFAULT_VENUE_KEY];
        const seatMul = state.seatPosition === 'front' ? 1.15 : state.seatPosition === 'back' ? 0.72 : 1.0;
        // 💥 IMPACT BOOST: cheers / claps / encore calls are pushed up so the crowd is unmistakable
        const imCrowd = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : { crowdMul: 1 };
        const crowdMul = clamp(imCrowd.crowdMul || 1, 1, 5.0);
        const lpHz = clamp((preset.crowdLp || (preset.wetLpFreq || 9000) * 0.6) * seatMul, 900, 14000);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = lpHz;
        lp.Q.value = 0.5;
        const dry = ctx.createGain();
        dry.gain.value = clamp(0.9 * crowdMul, 0, 3.2);
        node.connect(lp);
        lp.connect(dry);
        dry.connect(ctx.destination);
        // measurement tap (never connected to the speakers): lets us verify crowd levels numerically
        try {
          if (!this.sfxTap || this.sfxTap.context !== ctx) {
            this.sfxTap = ctx.createAnalyser();
            this.sfxTap.fftSize = 2048;
            this.sfxTap.smoothingTimeConstant = 0.2;
          }
          dry.connect(this.sfxTap);
        } catch (_) {}
        // One-shot crowd SFX: release the per-shot filter/gain chain once the tail has rung out, otherwise
        // every clap / cheer leaves nodes attached to the destination for the rest of the session.
        setTimeout(() => {
          try { node.disconnect(); } catch (_) {}
          try { lp.disconnect(); } catch (_) {}
          try { dry.disconnect(); } catch (_) {}
        }, 6000);
        if (this.convolver && this.convolver.buffer && this.convolver.context === ctx) {
          if (!this.crowdConv || this.crowdConv.context !== ctx) {
            this.crowdConv = ctx.createConvolver();
            this.crowdConv.normalize = false;
            this.crowdWetOut = ctx.createGain();
            this.crowdWetOut.gain.value = 0;
            this.crowdConv.connect(this.crowdWetOut);
            this.crowdWetOut.connect(ctx.destination);
          }
          if (this.crowdConv.buffer !== this.convolver.buffer) this.crowdConv.buffer = this.convolver.buffer;
          // 2026-12-31 クリック対策: 共有の歓声リバーブ戻しゲインを直接代入すると、残響が鳴っている最中に
          // 値が変わった瞬間サンプル段差（プツッ）になる。setTargetAtTime で滑らかに追従させる。
          const cwTarget = clamp((preset.crowdWet != null ? preset.crowdWet : preset.wet * 1.2 + 0.08) * crowdMul, 0.05, 2.9);
          try {
            const cwNow = ctx.currentTime;
            if (this._crowdWetTarget == null || Math.abs(cwTarget - this._crowdWetTarget) > 0.01) {
              this.crowdWetOut.gain.setTargetAtTime(cwTarget, cwNow, 0.06);
              this._crowdWetTarget = cwTarget;
            }
          } catch (_) { this.crowdWetOut.gain.value = cwTarget; }
          node.connect(this.crowdConv);
        }
      } catch (_) {
        try { node.connect(ctx.destination); } catch (__) {}
      }
    }

    playStageSfx(type, opts) {
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const lvl = clamp(Number(opts && opts.level) || 1, 0.1, 2.0);

      if (type === 'cheer') {
        // Swelling stadium crowd roar via filtered noise
        const dur = 1.7;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(750, now);
        bp.frequency.linearRampToValueAtTime(1450, now + 0.55);
        bp.frequency.linearRampToValueAtTime(900, now + dur);
        bp.Q.value = 1.4;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.34 * lvl, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(bp);
        bp.connect(g);
        this.playCrowdOut(ctx, g);
        src.start(now);
      } else if (type === 'clap') {
        // Rhythmic stadium double-clap
        [0, 0.14, 0.28].forEach((offset, idx) => {
          const dur = 0.09;
          const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.value = 1300 + idx * 140;
          hp.Q.value = 0.9;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.32 * lvl, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
          src.connect(hp);
          hp.connect(g);
          this.playCrowdOut(ctx, g);
          src.start(now + offset);
        });
      } else if (type === 'spotlight') {
        // Dramatic shimmering beam sweep synth
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
      } else if (type === 'cannon') {
        // Silver-tape air cannon BOOM + shimmer burst
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.24);
        og.gain.setValueAtTime(0.42, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);

        const dur = 0.45;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1800;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.24, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(hp);
        hp.connect(ng);
        this.playCrowdOut(ctx, ng);
        src.start(now);
      }
    }

    // Procedural SFX for Opening Blackout Sequence ('murmur' | 'blackout' | 'roar')
    playOpeningSequenceSfx(phase) {
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      try {
        if (phase === 'murmur') {
          const dur = 1.5;
          const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
          const d = buf.getChannelData(0);
          let lp = 0;
          for (let i = 0; i < d.length; i++) {
            const w = Math.random() * 2 - 1;
            lp = lp * 0.92 + w * 0.08;
            d[i] = lp * (0.8 + 0.2 * Math.sin(i / 900));
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 540;
          bp.Q.value = 0.85;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.24, now + 0.45);
          g.gain.exponentialRampToValueAtTime(0.002, now + dur);
          src.connect(bp);
          bp.connect(g);
          this.playCrowdOut(ctx, g);
          src.start(now);
        } else if (phase === 'blackout') {
          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(115, now);
          sub.frequency.exponentialRampToValueAtTime(34, now + 0.7);
          sg.gain.setValueAtTime(0.32, now);
          sg.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          sub.connect(sg);
          sg.connect(ctx.destination);
          sub.start(now);
          sub.stop(now + 0.9);

          const sweep = ctx.createOscillator();
          const wg = ctx.createGain();
          sweep.type = 'triangle';
          sweep.frequency.setValueAtTime(240, now + 0.15);
          sweep.frequency.exponentialRampToValueAtTime(960, now + 1.15);
          wg.gain.setValueAtTime(0.001, now + 0.15);
          wg.gain.linearRampToValueAtTime(0.11, now + 0.65);
          wg.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
          sweep.connect(wg);
          wg.connect(ctx.destination);
          sweep.start(now + 0.15);
          sweep.stop(now + 1.3);
        } else if (phase === 'roar') {
          const dur = 2.0;
          const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(680, now);
          bp.frequency.linearRampToValueAtTime(1650, now + 0.55);
          bp.frequency.linearRampToValueAtTime(920, now + dur);
          bp.Q.value = 1.15;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.32, now + 0.25);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          src.connect(bp);
          bp.connect(g);
          this.playCrowdOut(ctx, g);
          src.start(now);
        }
      } catch (_) {}
    }

    // Subtle non-blocking inter-track applause + venue reverb tail (layered on sfxCtx)
    playInterTrackApplause() {
      // 🎙️ LIVE音源: the recording already has its own applause / crowd — never add artificial claps on top
      try { if (isLiveSourceTrack(state.currentTrack)) return; } catch (_) {}
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      try {
        const dur = 1.15;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) {
          const burst = 0.65 + 0.35 * Math.sin(i / 280) * Math.cos(i / 170);
          d[i] = (Math.random() * 2 - 1) * burst;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 0.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(bp);
        bp.connect(g);
        this.playCrowdOut(ctx, g);
        src.start(now);
      } catch (_) {}
    }

    // Rhythmic ENCORE clap call + cheer burst (layered seamlessly on ENCORE #1 start)
    playEncoreCall() {
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      try {
        [0, 0.24, 0.48, 0.72].forEach((offset, idx) => {
          const dur = 0.11;
          const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < d.length; i++) {
            d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.028));
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1220 + idx * 110;
          bp.Q.value = 0.85;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.30, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
          src.connect(bp);
          bp.connect(g);
          this.playCrowdOut(ctx, g);
          src.start(now + offset);
        });
        const roarDur = 1.6;
        const rBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * roarDur), ctx.sampleRate);
        const rd = rBuf.getChannelData(0);
        for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
        const rSrc = ctx.createBufferSource();
        rSrc.buffer = rBuf;
        const rBp = ctx.createBiquadFilter();
        rBp.type = 'bandpass';
        rBp.frequency.setValueAtTime(760, now + 0.65);
        rBp.frequency.linearRampToValueAtTime(1550, now + 1.25);
        rBp.Q.value = 1.2;
        const rG = ctx.createGain();
        rG.gain.setValueAtTime(0.001, now + 0.65);
        rG.gain.linearRampToValueAtTime(0.34, now + 1.0);
        rG.gain.exponentialRampToValueAtTime(0.001, now + 0.65 + roarDur);
        rSrc.connect(rBp);
        rBp.connect(rG);
        this.playCrowdOut(ctx, rG);
        rSrc.start(now + 0.65);
      } catch (_) {}
    }

    onTimeUpdate(cur, dur) {
      const targetDur = dur || 30;
      const pct = clamp((cur / targetDur) * 100, 0, 100);
      if (!state.isDocumentHidden) {
        dom.stageProgressFill.style.width = `${pct}%`;
        if (dom.stageProgressThumb) dom.stageProgressThumb.style.left = `${pct}%`;
        dom.miniProgressFill.style.width = `${pct}%`;
        dom.stageTimeCur.textContent = formatTime(cur);
        dom.stageTimeDur.textContent = formatTime(targetDur);
      }
      updateMediaSessionPosition(cur, dur || 30);
      try { this.runLiveMaxTick(); } catch (_) {}
      try { updateLyricsAt(cur); } catch (_) {}
      try { maybeTriggerCrossfade(cur, dur); } catch (_) {}

      if (state.isMedleyPlaying) {
        state.cometProgress = clamp(cur / targetDur, 0, 1);
      }
    }

    onEnded() {
      // Background-safe continuous playback driven strictly by HTML5 <audio> 'ended' event
      if (!this.useFallback && this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
      if (state.isMedleyPlaying) {
        advanceConstellationMedley();
        return;
      }
      if (state.autoRelay && state.liveQueue.length > 1 && playNextInQueue({ auto: true })) return;
      this.isTransitioning = false;
      this.stopKeepAlive();
      state.isPlaying = false;
      this.updateAmbienceState();
      updateMediaSession();
      syncPlayerUI();
      this.publishDebugState();
    }
  }

  // -----------------------------
  // 🎼 SONG MATCH — per-song automatic tonal tuning (2026-12)
  // Decodes the playing track (local file / iTunes preview), measures tonal balance, dynamics and
  // stereo width, then derives gentle EQ / low-end / reverb / limiter offsets on top of the venue,
  // seat and LIVE MAX parameters. Offsets are clamped, additive and never applied in A/B bypass.
  // -----------------------------
  // =====================================================================
  // 🌍 WORLD-CLASS ENGINE (2026-12-31)
  //  世界一基準（Qobuz / Apple Music・Dolby Atmos / Sony 360 Reality Audio / Dirac / Sonarworks）
  //  のベストプラクティスを Web Audio で実装するための共通モジュール。
  //   1) ハイレゾ/ロスレス音源のヘッダ解析（WAV/FLAC/AIFF/ALAC/M4A/MP3/OGG/Opus）
  //   2) 360°空間オーディオ用バイノーラル IR（HRTF 近似：ITD・頭影・側方/天井/後方の初期反射のみ、残響テールは足さない）
  //   3) 機種別補正 EQ データベース（実測傾向に基づく控えめな補正）
  //   4) ITU-R BS.1770-4 準拠の LUFS / LRA 測定
  //   5) リニアフェーズ EQ（FFT 設計の FIR）
  // =====================================================================
  const WORLD = (() => {
    const rnd = (v, d) => { const m = Math.pow(10, d == null ? 1 : d); return Math.round(v * m) / m; };

    // ---------------- 1) format header parser ----------------
    function scanTag(dv, str, from, to) {
      const n = Math.min(to, dv.byteLength) - 4;
      const c0 = str.charCodeAt(0), c1 = str.charCodeAt(1), c2 = str.charCodeAt(2), c3 = str.charCodeAt(3);
      for (let i = Math.max(0, from); i <= n; i++) {
        if (dv.getUint8(i) === c0 && dv.getUint8(i + 1) === c1 && dv.getUint8(i + 2) === c2 && dv.getUint8(i + 3) === c3) return i;
      }
      return -1;
    }
    function parseFormat(ab, fileName, mime) {
      const out = { codec: 'unknown', codecLabel: '音声', lossless: false, bitDepth: null, sampleRate: null, channels: null, bitrateKbps: null, hiRes: false, label: '' };
      try {
        if (!ab || ab.byteLength < 16) return out;
        const dv = new DataView(ab);
        const len = ab.byteLength;
        const tag = (o) => (o + 4 <= len) ? String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3)) : '';
        const ext = String(fileName || '').toLowerCase().split('.').pop();
        if (len >= 44 && tag(0) === 'RIFF' && tag(8) === 'WAVE') {
          out.codec = 'pcm'; out.codecLabel = 'WAV';
          let p = 12;
          let guard = 0;
          while (p + 8 <= len && guard++ < 64) {
            const id = tag(p);
            const sz = dv.getUint32(p + 4, true);
            if (id === 'fmt ' && p + 24 <= len) {
              const fmt = dv.getUint16(p + 8, true);
              out.channels = dv.getUint16(p + 10, true);
              out.sampleRate = dv.getUint32(p + 12, true);
              out.bitDepth = dv.getUint16(p + 22, true);
              if (fmt === 1) out.lossless = true;
              else if (fmt === 3) { out.lossless = true; out.codecLabel = 'WAV (32bit float)'; }
              else if (fmt === 0xFFFE && p + 34 <= len) {
                const sub = dv.getUint16(p + 32, true);
                out.lossless = (sub === 1 || sub === 3);
              }
              break;
            }
            p += 8 + sz + (sz & 1);
          }
          out.bitrateKbps = out.sampleRate && out.bitDepth && out.channels ? Math.round(out.sampleRate * out.bitDepth * out.channels / 1000) : null;
        } else if (tag(0) === 'fLaC') {
          out.codec = 'flac'; out.codecLabel = 'FLAC'; out.lossless = true;
          let p = 4; let guard = 0;
          while (p + 4 <= len && guard++ < 64) {
            const h = dv.getUint8(p);
            const type = h & 0x7f;
            const blen = (dv.getUint8(p + 1) << 16) | (dv.getUint8(p + 2) << 8) | dv.getUint8(p + 3);
            if (type === 0 && blen >= 34 && p + 4 + 18 <= len) {
              const q = p + 4;
              const b10 = dv.getUint8(q + 10), b11 = dv.getUint8(q + 11), b12 = dv.getUint8(q + 12), b13 = dv.getUint8(q + 13);
              out.sampleRate = (b10 << 12) | (b11 << 4) | (b12 >> 4);
              out.channels = ((b12 >> 1) & 0x7) + 1;
              out.bitDepth = (((b12 & 0x1) << 4) | (b13 >> 4)) + 1;
              break;
            }
            if (h & 0x80) break;
            p += 4 + blen;
          }
        } else if (tag(0) === 'FORM' && (tag(8) === 'AIFF' || tag(8) === 'AIFC')) {
          out.codec = 'aiff'; out.codecLabel = 'AIFF'; out.lossless = true;
          const k = scanTag(dv, 'COMM', 12, Math.min(len, 4096));
          if (k >= 0 && k + 26 <= len) {
            out.channels = dv.getUint16(k + 6, false);
            out.bitDepth = dv.getUint16(k + 12, false);
            const exp = (dv.getUint16(k + 16, false) & 0x7fff) - 16383;
            const hi = dv.getUint32(k + 18, false);
            const lo = dv.getUint32(k + 22, false);
            const sr = hi * Math.pow(2, exp - 31) + lo * Math.pow(2, exp - 63);
            if (isFinite(sr) && sr > 1000 && sr < 1000000) out.sampleRate = Math.round(sr);
          }
        } else if (tag(0) === 'OggS') {
          const vk = scanTag(dv, 'vorbis', 0, Math.min(len, 8192));
          if (vk >= 0 && vk + 15 <= len) {
            out.codec = 'vorbis'; out.codecLabel = 'Ogg Vorbis';
            out.channels = dv.getUint8(vk + 10);
            out.sampleRate = dv.getUint32(vk + 11, true);
          } else {
            const ok = scanTag(dv, 'OpusHead', 0, Math.min(len, 8192));
            if (ok >= 0) { out.codec = 'opus'; out.codecLabel = 'Opus'; out.channels = dv.getUint8(ok + 9); out.sampleRate = 48000; }
          }
        } else if (ext === 'm4a' || ext === 'mp4' || ext === 'aac' || mimeStr.indexOf('mp4') >= 0 || tag(4) === 'ftyp') {
          // MP4 / M4A: AAC (lossy) or ALAC (lossless). moov may sit at the head or the tail.
          const headEnd = Math.min(len, 1024 * 1024);
          let alac = scanTag(dv, 'alac', 0, headEnd);
          if (alac < 0 && len > headEnd) alac = scanTag(dv, 'alac', Math.max(0, len - 1024 * 1024), len);
          if (alac >= 0 && alac + 28 <= len) {
            out.codec = 'alac'; out.codecLabel = 'ALAC'; out.lossless = true;
            out.bitDepth = dv.getUint8(alac + 9);
            out.channels = dv.getUint8(alac + 13);
            const br = dv.getUint32(alac + 20, false);
            const sr = dv.getUint32(alac + 24, false);
            if (sr > 1000 && sr < 1000000) out.sampleRate = sr;
            if (br > 0) out.bitrateKbps = Math.round(br / 1000);
          } else {
            out.codec = 'aac'; out.codecLabel = 'AAC (M4A)';
            let mdhd = scanTag(dv, 'mdhd', 0, headEnd);
            if (mdhd < 0 && len > headEnd) mdhd = scanTag(dv, 'mdhd', Math.max(0, len - 1024 * 1024), len);
            if (mdhd >= 0 && mdhd + 24 <= len) {
              const ver = dv.getUint8(mdhd + 4);
              const tsOff = ver === 1 ? mdhd + 24 : mdhd + 16;
              if (tsOff + 4 <= len) { const ts = dv.getUint32(tsOff, false); if (ts > 1000 && ts < 1000000) out.sampleRate = ts; }
            }
            if (!out.sampleRate) out.sampleRate = 44100;
          }
        } else if (tag(0) === 'ID3' || ext === 'mp3' || mimeStr.indexOf('mpeg') >= 0) {
          out.codec = 'mp3'; out.codecLabel = 'MP3';
          // locate the first MPEG frame sync
          let p = 0;
          if (tag(0) === 'ID3' && len > 10) {
            const sz = ((dv.getUint8(6) & 0x7f) << 21) | ((dv.getUint8(7) & 0x7f) << 14) | ((dv.getUint8(8) & 0x7f) << 7) | (dv.getUint8(9) & 0x7f);
            p = 10 + sz;
          }
          for (let i = p; i < Math.min(len - 4, p + 65536); i++) {
            if (dv.getUint8(i) === 0xff && (dv.getUint8(i + 1) & 0xe0) === 0xe0) {
              const ver = (dv.getUint8(i + 1) >> 3) & 3;
              const brIdx = (dv.getUint8(i + 2) >> 4) & 0xf;
              const srIdx = (dv.getUint8(i + 2) >> 2) & 3;
              const brTable = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
              const srTable = ver === 3 ? [44100, 48000, 32000] : (ver === 2 ? [22050, 24000, 16000] : [11025, 12000, 8000]);
              out.bitrateKbps = brTable[brIdx] || null;
              out.sampleRate = srTable[srIdx] || null;
              out.channels = ((dv.getUint8(i + 3) >> 6) & 3) === 3 ? 1 : 2;
              break;
            }
          }
        } else if (ext === 'webm' || ext === 'weba' || mimeStr.indexOf('webm') >= 0) {
          out.codec = 'webm'; out.codecLabel = 'WebM';
        }
        if (!out.sampleRate && !out.codecLabel) out.codecLabel = ext ? ext.toUpperCase() : '音声';
        out.hiRes = !!out.lossless && ((out.sampleRate || 0) >= 88200 || (out.bitDepth || 0) > 16);
        const srTxt = out.sampleRate ? `${rnd(out.sampleRate / 1000, out.sampleRate % 1000 === 0 ? 0 : 1)}kHz` : '';
        const bdTxt = out.bitDepth ? `${out.bitDepth}bit` : '';
        // ハイレゾはロスレスを含意するので表記は「コーデック 24bit/192kHz ハイレゾ」に短縮（行内で切れない幅に収める）
        out.label = [out.codecLabel, bdTxt ? `${bdTxt}/${srTxt}` : srTxt, out.hiRes ? 'ハイレゾ' : (out.lossless ? 'ロスレス' : '')].filter(Boolean).join(' ');
      } catch (_) {}
      return out;
    }

    // ---------------- 4) ITU-R BS.1770-4 LUFS / LRA ----------------
    function measureLufs(buffer, maxSeconds) {
      try {
        if (!buffer || buffer.length < 4000) return null;
        const sr = buffer.sampleRate;
        const nCh = Math.min(2, buffer.numberOfChannels);
        const cap = Math.min(buffer.length, Math.floor(sr * (maxSeconds || 150)));
        // K-weighting: stage 1 high shelf + stage 2 high-pass (ITU-R BS.1770-4 analog prototypes)
        let f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
        let K = Math.tan(Math.PI * f0 / sr);
        const Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416);
        let a0 = 1 + K / Q + K * K;
        const b1_0 = (Vh + Vb * K / Q + K * K) / a0, b1_1 = 2 * (K * K - Vh) / a0, b1_2 = (Vh - Vb * K / Q + K * K) / a0;
        const a1_1 = 2 * (K * K - 1) / a0, a1_2 = (1 - K / Q + K * K) / a0;
        f0 = 38.13547087602444; Q = 0.5003270373238773;
        K = Math.tan(Math.PI * f0 / sr);
        a0 = 1 + K / Q + K * K;
        const b2_0 = 1 / a0, b2_1 = -2 / a0, b2_2 = 1 / a0;
        const a2_1 = 2 * (K * K - 1) / a0, a2_2 = (1 - K / Q + K * K) / a0;
        const blockLen = Math.max(1, Math.round(sr * 0.1));
        const nBlocks = Math.floor(cap / blockLen);
        if (nBlocks < 4) return null;
        const zCh = [];
        for (let c = 0; c < nCh; c++) {
          const data = buffer.getChannelData(c);
          const z = new Float64Array(nBlocks);
          let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
          let u1 = 0, u2 = 0, v1 = 0, v2 = 0;
          let bi = 0, acc = 0;
          for (let i = 0; i < nBlocks * blockLen; i++) {
            const x = data[i];
            const y = b1_0 * x + b1_1 * x1 + b1_2 * x2 - a1_1 * y1 - a1_2 * y2;
            x2 = x1; x1 = x; y2 = y1; y1 = y;
            const v = b2_0 * y + b2_1 * u1 + b2_2 * u2 - a2_1 * v1 - a2_2 * v2;
            u2 = u1; u1 = y; v2 = v1; v1 = v;
            acc += v * v;
            if ((i + 1) % blockLen === 0) { z[bi++] = acc / blockLen; acc = 0; }
          }
          zCh.push(z);
        }
        // 400ms blocks (4 x 100ms), 75% overlap → every 100ms
        const msArr = new Float64Array(nBlocks - 3);
        for (let i = 0; i < nBlocks - 3; i++) {
          let s = 0;
          for (let c = 0; c < nCh; c++) {
            const z = zCh[c];
            s += (z[i] + z[i + 1] + z[i + 2] + z[i + 3]) * 0.25;
          }
          msArr[i] = s;
        }
        const loudOf = (ms) => -0.691 + 10 * Math.log10(Math.max(1e-12, ms));
        // absolute gate -70 LUFS
        let sum = 0, cnt = 0;
        for (let i = 0; i < msArr.length; i++) if (loudOf(msArr[i]) > -70) { sum += msArr[i]; cnt++; }
        if (!cnt) return null;
        const absMean = sum / cnt;
        const relGate = loudOf(absMean) - 10;
        let sum2 = 0, cnt2 = 0;
        for (let i = 0; i < msArr.length; i++) {
          const L = loudOf(msArr[i]);
          if (L > -70 && L > relGate) { sum2 += msArr[i]; cnt2++; }
        }
        if (!cnt2) return null;
        const integrated = loudOf(sum2 / cnt2);
        // Short-term (3s) loudness for LRA
        const stBlocks = 30;
        const st = [];
        if (nBlocks >= stBlocks) {
          for (let i = 0; i <= nBlocks - stBlocks; i += 10) {
            let s = 0;
            for (let c = 0; c < nCh; c++) {
              const z = zCh[c];
              for (let k = 0; k < stBlocks; k++) s += z[i + k];
            }
            const ms = s / stBlocks;
            const L = loudOf(ms);
            if (L > -70) st.push(L);
          }
        }
        let lra = null;
        if (st.length >= 4) {
          st.sort((a, b) => a - b);
          const meanPow = st.reduce((a, L) => a + Math.pow(10, (L + 0.691) / 10), 0) / st.length;
          const rel = 10 * Math.log10(meanPow + 1e-12) - 0.691 - 20;
          const g = st.filter((L) => L > rel);
          if (g.length >= 4) {
            const lo = g[Math.floor(g.length * 0.10)];
            const hi = g[Math.min(g.length - 1, Math.floor(g.length * 0.95))];
            lra = Math.max(0, hi - lo);
          }
        }
        return {
          integrated: rnd(integrated, 1),
          lra: lra != null ? rnd(lra, 1) : null,
          maxShortTerm: st.length ? rnd(st[st.length - 1], 1) : null
        };
      } catch (_) {
        return null;
      }
    }

    // ---------------- 5) FFT + linear-phase FIR ----------------
    function fftRadix2(re, im, inverse) {
      const n = re.length;
      // bit-reversal permutation
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
          let t = re[i]; re[i] = re[j]; re[j] = t;
          t = im[i]; im[i] = im[j]; im[j] = t;
        }
      }
      for (let size = 2; size <= n; size <<= 1) {
        const half = size >> 1;
        const ang = (2 * Math.PI / size) * (inverse ? 1 : -1);
        const wr = Math.cos(ang), wi = Math.sin(ang);
        for (let i = 0; i < n; i += size) {
          let cr = 1, ci = 0;
          for (let k = 0; k < half; k++) {
            const a = i + k, b = a + half;
            const tr = re[b] * cr - im[b] * ci;
            const ti = re[b] * ci + im[b] * cr;
            re[b] = re[a] - tr; im[b] = im[a] - ti;
            re[a] += tr; im[a] += ti;
            const ncr = cr * wr - ci * wi;
            ci = cr * wi + ci * wr;
            cr = ncr;
          }
        }
      }
      if (inverse) {
        for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
      }
    }
    // Master linear-phase polish curve (dB): low weight / de-mud / presence / air. 1 kHz is unity.
    function lpCurveDb(f, strength) {
      const s = strength == null ? 1 : strength;
      const low = 1.1 / (1 + Math.pow(f / 75, 2));                                   // +1.1 dB below ~75 Hz
      const mud = -0.8 / (1 + Math.pow((f / 280 - 280 / f) * 1.0, 2));                // −0.8 dB @ 280 Hz
      const pres = 1.0 / (1 + Math.pow((f / 3000 - 3000 / f) * 0.9, 2));              // +1.0 dB @ 3 kHz
      const air = 1.1 * (Math.pow(f / 10500, 2) / (1 + Math.pow(f / 10500, 2)));      // +1.1 dB shelf above 10.5 kHz
      return (low + mud + pres + air) * s;
    }
    function designLinearPhaseIR(rate, strength) {
      let N = 1024;
      while (N < rate * 0.085) N <<= 1;      // 48k→4096 (85ms), 96k→8192, 192k→16384
      const re = new Float64Array(N), im = new Float64Array(N);
      const db1k = lpCurveDb(1000, strength);
      for (let k = 0; k <= N / 2; k++) {
        const f = k * rate / N;
        const g = Math.pow(10, (lpCurveDb(f, strength) - db1k) / 20);
        re[k] = g; im[k] = 0;
        if (k > 0 && k < N / 2) { re[N - k] = g; im[N - k] = 0; }
      }
      fftRadix2(re, im, true);   // zero-phase circular impulse response, centre at index 0
      const out = new Float32Array(N);
      const half = N >> 1;
      for (let n = 0; n < N; n++) {
        const src = (n - half + N) % N;
        const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (N - 1));   // Hann, 1 at centre
        out[n] = re[src] * w;
      }
      // DC-normalise so the response at 1 kHz stays 0 dB (energy preserved)
      return out;
    }

    // ---------------- 2) binaural 360 IR (true stereo, 4ch) ----------------
    //   L→L (ch0), L→R (ch1), R→L (ch2), R→R (ch3)
    //   直接音 + ITD + 頭影ローパス(クロスフィード) + 側方/天井/後方の初期反射のみ（残響テールは足さない）
    function designBinauralIR(rate, strength) {
      const s = Math.max(0, Math.min(1.2, strength == null ? 0.8 : strength));
      const durSec = 0.032;
      const N = Math.max(64, Math.round(rate * durSec));
      const ch = [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)];
      const addTap = (buf, delaySec, gain, lpHz) => {
        if (gain === 0) return;
        const d = Math.max(0, delaySec * rate);
        const i0 = Math.floor(d), frac = d - i0;
        if (i0 >= buf.length) return;
        if (lpHz && lpHz < rate * 0.45) {
          const a = Math.exp(-2 * Math.PI * lpHz / rate);
          let amp = gain * (1 - a);
          for (let i = i0; i < buf.length; i++) {
            buf[i] += amp;
            amp *= a;
            if (Math.abs(amp) < 1e-7) break;
          }
        } else {
          buf[i0] += gain * (1 - frac);
          if (i0 + 1 < buf.length) buf[i0 + 1] += gain * frac;
        }
      };
      const itd = 0.00032 * s;              // inter-aural time difference (≈0.32 ms)
      const cfGain = 0.34 * s;              // crossfeed level
      // direct
      ch[0][0] = 1.0; ch[3][0] = 1.0;
      // crossfeed (contralateral, head-shadow low-pass)
      addTap(ch[1], itd, cfGain, 1700);
      addTap(ch[2], itd, cfGain, 1700);
      // out-of-head early cues (kept tight: no diffuse tail)
      addTap(ch[0], 0.0024, 0.10 * s, 6500);   // front bounce, same ear
      addTap(ch[3], 0.0024, 0.10 * s, 6500);
      addTap(ch[0], 0.0048, 0.14 * s, 4800);   // side wall, same ear (L)
      addTap(ch[3], 0.0052, 0.14 * s, 4800);   // side wall, same ear (R)
      addTap(ch[1], 0.0072, 0.09 * s, 3200);   // side wall, opposite ear
      addTap(ch[2], 0.0076, 0.09 * s, 3200);
      addTap(ch[0], 0.0094, 0.12 * s, 3600);   // ceiling (height cue, L)
      addTap(ch[3], 0.0098, 0.12 * s, 3600);   // ceiling (height cue, R)
      addTap(ch[1], 0.0106, 0.07 * s, 3000);
      addTap(ch[2], 0.0110, 0.07 * s, 3000);
      addTap(ch[0], 0.0138, 0.06 * s, 2600);   // rear
      addTap(ch[3], 0.0142, 0.06 * s, 2600);
      // energy-normalise each input pair (input L → outputs ch0 + ch1) to keep loudness constant
      let eL = 0, eR = 0;
      for (let i = 0; i < N; i++) { eL += ch[0][i] * ch[0][i] + ch[1][i] * ch[1][i]; eR += ch[2][i] * ch[2][i] + ch[3][i] * ch[3][i]; }
      const gL = eL > 0 ? 1 / Math.sqrt(eL) : 1;
      const gR = eR > 0 ? 1 / Math.sqrt(eR) : 1;
      for (let i = 0; i < N; i++) { ch[0][i] *= gL; ch[1][i] *= gL; ch[2][i] *= gR; ch[3][i] *= gR; }
      return ch;
    }

    // ---------------- 3) device correction EQ database ----------------
    // 6 bands: [lowshelf 110Hz, peaking 250, peaking 700, peaking 1800, peaking 5200, highshelf 10500]
    // Gains are deliberately gentle (±3 dB max): correct the measured character, never re-voice the music.
    const DEVICE_PROFILES = [
      { key: 'liberty4pro', label: 'Soundcore Liberty 4 Pro', re: /liberty\s*4\s*pro/i,
        note: '低域の膨らみと 6〜7kHz の強調を補正', bands: [-2.4, 0.8, 0.2, 0.8, -1.9, 0.4] },
      { key: 'liberty4nc', label: 'Soundcore Liberty 4 NC', re: /liberty\s*4\s*nc/i,
        note: '重めの低域と中高域の張り出しを補正', bands: [-2.8, 0.6, 0.4, 0.6, -1.4, 0.3] },
      { key: 'liberty4', label: 'Soundcore Liberty 4', re: /liberty\s*4(?!\s*(pro|nc))/i,
        note: '低域の厚みを整え高域の刺激を抑制', bands: [-2.0, 0.6, 0.2, 0.6, -1.6, 0.3] },
      { key: 'airpodspro2', label: 'AirPods Pro (第2世代)', re: /airpods\s*pro.*(2|第二|第2)/i,
        note: 'ほぼ目標特性。低域のわずかな膨らみのみ補正', bands: [-1.0, 0.3, 0.0, 0.4, -0.5, 0.2] },
      { key: 'airpodspro', label: 'AirPods Pro', re: /airpods\s*pro/i,
        note: '中高域のわずかな凹みと低域を補正', bands: [-1.2, 0.4, 0.2, 0.6, -0.4, 0.2] },
      { key: 'wf1000xm5', label: 'Sony WF-1000XM5', re: /wf-?1000xm5/i,
        note: '重低音の強調と 6kHz 付近のピークを補正', bands: [-2.6, 0.5, 0.3, 0.5, -1.8, 0.5] },
      { key: 'wf1000xm4', label: 'Sony WF-1000XM4', re: /wf-?1000xm4/i,
        note: '低域の押し出しと高域の硬さを補正', bands: [-2.4, 0.4, 0.4, 0.4, -1.5, 0.2] },
      { key: 'wh1000xm5', label: 'Sony WH-1000XM5', re: /wh-?1000xm5/i,
        note: '低域の厚みと中域の奥まりを補正', bands: [-1.8, 0.6, 0.2, 0.7, -0.9, 0.3] },
      { key: 'boseqc', label: 'Bose QuietComfort / QC Ultra', re: /(quietcomfort|qc\s*ultra|bose\s*qc)/i,
        note: '低域の膨らみと高域のロールオフを補正', bands: [-1.6, 0.5, 0.2, 0.6, 0.3, 0.8] },
      { key: 'beats', label: 'Beats Fit Pro / Studio Buds', re: /beats/i,
        note: '強い低域と 5kHz の張り出しを補正', bands: [-2.6, 0.4, 0.4, 0.5, -1.6, 0.2] },
      { key: 'pixelbuds', label: 'Pixel Buds Pro', re: /pixel\s*buds/i,
        note: '低域の膨らみと高域の穏やかさを補正', bands: [-1.8, 0.4, 0.2, 0.5, 0.4, 0.6] },
      { key: 'freebuds', label: 'HUAWEI FreeBuds Pro', re: /freebuds/i,
        note: '低域の厚みと中高域のピークを補正', bands: [-1.8, 0.4, 0.3, 0.5, -1.2, 0.3] },
      { key: 'buds3pro', label: 'Galaxy Buds3 Pro', re: /buds\s*3\s*pro|buds3/i,
        note: '高域の明るさと低域を補正', bands: [-1.6, 0.4, 0.2, 0.4, -0.9, 0.2] },
      { key: 'momentumtw4', label: 'Sennheiser Momentum True Wireless 4', re: /momentum\s*(true\s*wireless|tw)\s*4/i,
        note: '低域の厚みと高域の丸さを補正', bands: [-1.6, 0.5, 0.1, 0.5, 0.2, 0.6] },
      { key: 'az80', label: 'Technics EAH-AZ80', re: /az-?80/i,
        note: '低域の厚みと高域の落ち着きを補正', bands: [-1.4, 0.4, 0.1, 0.4, 0.2, 0.5] },
      { key: 'linkbudss', label: 'Sony LinkBuds S', re: /linkbuds\s*s/i,
        note: '低域の膨らみと中域の凹みを補正', bands: [-1.8, 0.5, 0.3, 0.6, -0.8, 0.3] },
      { key: 'generic-hp', label: '汎用ヘッドホン / イヤホン（簡易判定）', re: null,
        note: '小型ドライバーの傾向に合わせた簡易補正', bands: [-1.2, 0.4, 0.2, 0.4, -0.6, 0.3] },
      { key: 'generic-spk', label: '汎用スピーカー（簡易判定）', re: null,
        note: '小型スピーカーのこもりと低域不足を簡易補正', bands: [0.8, -0.6, 0.0, 0.5, 0.6, 0.4] }
    ];
    function matchDeviceProfile(deviceLabel) {
      const s = String(deviceLabel || '');
      if (!s) return null;
      for (let i = 0; i < DEVICE_PROFILES.length; i++) {
        const p = DEVICE_PROFILES[i];
        if (p.re && p.re.test(s)) return p;
      }
      return null;
    }
    function deviceProfileByKey(key) {
      for (let i = 0; i < DEVICE_PROFILES.length; i++) if (DEVICE_PROFILES[i].key === key) return DEVICE_PROFILES[i];
      return null;
    }

    // ---------------- 8) genre classification ----------------
    function classifyGenre(m) {
      if (!m) return 'ポップス';
      const low = Number(m.lowVsMid) || 0, pres = Number(m.presVsMid) || 0, air = Number(m.airVsMid) || 0;
      const crest = Number(m.crestDb) || 10, cent = Number(m.centroidHz) || 2000, lowMid = Number(m.lowMidVsMid) || 0;
      if (crest >= 12.5 && cent < 2100 && low < 7.5) return 'バラード';
      if (low >= 8 && crest <= 11 && cent < 2300) return 'ヒップホップ / R&B';
      if (low >= 6 && pres > -3.2 && crest <= 11.5 && cent > 2100) return 'EDM / ダンス';
      if (pres > -2.6 && cent > 2500 && low < 7) return 'ロック / バンド';
      if (air > -11.5 && pres > -4.8) return 'J-POP / アイドル';
      if (air < -15 && cent < 1900 && lowMid > 0) return 'アコースティック / バラード';
      return 'ポップス';
    }
    const GENRE_OFFSETS = {
      'バラード': { vocal: 0.3, high: 0.2, wetMul: 1.03, limiterThresh: 0.2 },
      'ロック / バンド': { punch: 0.3, vocal: 0.2, high: 0.2, limiterRatioMul: 1.04 },
      'EDM / ダンス': { sub: 0.3, punch: 0.4, sideWidthMul: 1.03 },
      'ヒップホップ / R&B': { sub: 0.4, punch: 0.3 },
      'J-POP / アイドル': { vocal: 0.3, high: 0.2 },
      'アコースティック / バラード': { vocal: 0.2, high: 0.1, wetMul: 1.02 },
      'ポップス': {}
    };

    return {
      parseFormat, measureLufs, designLinearPhaseIR, designBinauralIR,
      DEVICE_PROFILES, matchDeviceProfile, deviceProfileByKey,
      classifyGenre, GENRE_OFFSETS, lpCurveDb
    };
  })();
  window.__SONIC_WORLD__ = WORLD;

  const SONG_TUNE = (() => {
    const FFT_N = 2048;
    const fftRe = new Float32Array(FFT_N);
    const fftIm = new Float32Array(FFT_N);
    const hann = new Float32Array(FFT_N);
    for (let i = 0; i < FFT_N; i++) hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (FFT_N - 1));
    const bitRev = new Uint16Array(FFT_N);
    for (let i = 0; i < FFT_N; i++) {
      let x = i, r = 0;
      for (let b = 0; b < 11; b++) { r = (r << 1) | (x & 1); x >>= 1; }
      bitRev[i] = r;
    }
    function fft() {
      for (let i = 0; i < FFT_N; i++) {
        const j = bitRev[i];
        if (j > i) {
          let t = fftRe[i]; fftRe[i] = fftRe[j]; fftRe[j] = t;
          t = fftIm[i]; fftIm[i] = fftIm[j]; fftIm[j] = t;
        }
      }
      for (let size = 2; size <= FFT_N; size <<= 1) {
        const half = size >> 1;
        const step = (2 * Math.PI) / size;
        for (let i = 0; i < FFT_N; i += size) {
          for (let k = 0; k < half; k++) {
            const ang = -step * k;
            const wr = Math.cos(ang), wi = Math.sin(ang);
            const a = i + k, b = a + half;
            const tr = fftRe[b] * wr - fftIm[b] * wi;
            const ti = fftRe[b] * wi + fftIm[b] * wr;
            fftRe[b] = fftRe[a] - tr; fftIm[b] = fftIm[a] - ti;
            fftRe[a] += tr; fftIm[a] += ti;
          }
        }
      }
    }

    // Bands aligned with the DSP EQ nodes (sub shelf 78Hz, kick 64Hz, body 260Hz, vocal 2450Hz, high shelf 7200Hz)
    const BANDS = [
      ['sub', 25, 90],
      ['bass', 90, 250],
      ['lowmid', 250, 600],
      ['mid', 600, 1800],
      ['vocal', 1800, 4500],
      ['high', 4500, 9000],
      ['air', 9000, 16000]
    ];

    function analyzeAudioBuffer(buffer) {
      const sr = buffer.sampleRate;
      const chL = buffer.getChannelData(0);
      const chR = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : chL;
      const total = Math.min(buffer.length, Math.floor(sr * 90));
      if (total < FFT_N * 2) return null;
      const hop = Math.max(FFT_N, Math.floor((total - FFT_N) / 420) || FFT_N);
      const binHz = sr / FFT_N;
      const bandPower = new Float64Array(BANDS.length);
      let frames = 0, sumSq = 0, peak = 0, sideSq = 0, specSum = 0, centSum = 0;
      let clipCount = 0, dcSum = 0;
      const step = Math.max(1, Math.floor(total / 300000));
      let nS = 0;
      for (let i = 0; i < total; i += step) {
        const l = chL[i], r = chR[i];
        const m = (l + r) * 0.5, s = (l - r) * 0.5;
        sumSq += m * m; sideSq += s * s; nS++;
        const a = Math.abs(l), b = Math.abs(r);
        if (a > peak) peak = a;
        if (b > peak) peak = b;
        if (a > 0.98 || b > 0.98) clipCount++;
        dcSum += m;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, nS));
      const sideRatio = Math.sqrt(sideSq / Math.max(1e-12, sumSq));
      let pos = 0;
      const frameLevels = []; // per-frame mean-square, used for the "reverb / crowd density" estimate
      const frameFlat = [];   // per-frame spectral flatness (200 Hz–8 kHz): broadband crowd/room noise ≈ high, tonal tails ≈ 0
      const frameCount = Math.max(1, Math.floor((total - FFT_N) / hop) + 1);
      let lowBandP = 0, bassDenseFrames = 0;
      for (let f = 0; f < frameCount && pos + FFT_N <= total; f++, pos += hop) {
        let frSq = 0;
        for (let i = 0; i < FFT_N; i++) {
          const v = (chL[pos + i] + chR[pos + i]) * 0.5;
          frSq += v * v;
          fftRe[i] = v * hann[i];
          fftIm[i] = 0;
        }
        frameLevels.push(frSq / FFT_N);
        if (frSq / FFT_N < 1e-7) { frameFlat.push(0); continue; }
        fft();
        frames++;
        let flLog = 0, flSum = 0, flCnt = 0, frLow = 0, frAll = 0;
        for (let k = 1; k < FFT_N / 2; k++) {
          const p = fftRe[k] * fftRe[k] + fftIm[k] * fftIm[k];
          const hz = k * binHz;
          // 🧼 2026-12-30 低域歪みリスク用: 40-150Hz のエネルギーと「低域が支配的なフレーム」の割合
          frAll += p;
          if (hz >= 40 && hz < 150) { lowBandP += p; frLow += p; }
          for (let b = 0; b < BANDS.length; b++) {
            if (hz >= BANDS[b][1] && hz < BANDS[b][2]) { bandPower[b] += p; break; }
          }
          if (hz >= 60 && hz <= 12000) { specSum += p; centSum += p * hz; }
          if (hz >= 200 && hz <= 8000) { flLog += Math.log(p + 1e-20); flSum += p; flCnt++; }
        }
        frameFlat.push(flCnt > 4 && flSum > 0 ? Math.exp(flLog / flCnt) / (flSum / flCnt) : 0);
        if (frAll > 0 && frLow / frAll > 0.40) bassDenseFrames++;
      }
      if (!frames) return null;
      let sumBands = 0;
      for (let i = 0; i < bandPower.length; i++) sumBands += bandPower[i];
      if (sumBands <= 0) return null;
      const db = (x) => 10 * Math.log10(Math.max(1e-12, x));
      const share = {};
      BANDS.forEach((b, i) => { share[b[0]] = db(bandPower[i] / sumBands); });
      const lowShare = db((bandPower[0] + bandPower[1]) / sumBands);
      const midShare = db((bandPower[3] + bandPower[4] * 0.6) / sumBands);
      const presShare = db((bandPower[4] + bandPower[5]) / sumBands);
      const peakDb = 20 * Math.log10(Math.max(1e-6, peak));
      const rmsDb = 20 * Math.log10(Math.max(1e-6, rms));
      // Reverb / crowd density: how loud the quietest 10% of frames are compared with the loudest 10%.
      // A dry studio master drops to (near) digital silence between phrases, while a live recording keeps
      // a high floor from the hall reverb tail and the crowd, so p10 sits close to p90.
      let floorRelDb = -40;
      let quietFlatness = 0;
      if (frameLevels.length >= 8) {
        const sorted = frameLevels.slice().sort((a, b) => a - b);
        const p10 = sorted[Math.floor(sorted.length * 0.10)] || 0;
        const p90 = sorted[Math.floor(sorted.length * 0.90)] || 0;
        floorRelDb = Math.round(10 * Math.log10(Math.max(1e-12, p10) / Math.max(1e-12, p90)) * 10) / 10;
        // Spectral flatness of the quietest 20% of frames: a live hall keeps broadband crowd/room noise there,
        // while a dry studio master falls to (near) silence or a purely tonal reverb tail.
        const idx = frameLevels.map((v, i) => i).sort((a, b) => frameLevels[a] - frameLevels[b]);
        const qn = Math.max(3, Math.floor(idx.length * 0.20));
        let fs = 0;
        for (let i = 0; i < qn; i++) fs += frameFlat[idx[i]] || 0;
        quietFlatness = Math.round((fs / qn) * 1000) / 1000;
      }
      // 🧼 低域の「歪みやすさ」リスク（0〜1）: 低域が重い・低域が常に詰まっている・潰れている（クレスト小）・
      // 波形が天井に当たっている、の4つを合成。この値から曲別の低域ガード量を決める。
      const lowShareDb = Math.round(db(lowBandP / sumBands) * 10) / 10;
      const bassDense = Math.round((bassDenseFrames / Math.max(1, frames)) * 100) / 100;
      const clipFrac = Math.round((clipCount / Math.max(1, nS)) * 10000) / 10000;
      const crestNow = peakDb - rmsDb;
      const lowRisk = Math.round(clamp(
        0.42 * clamp((lowShareDb + 6) / 9, 0, 1) +
        0.28 * clamp((bassDense - 0.30) / 0.45, 0, 1) +
        0.18 * clamp((9.5 - crestNow) / 4.0, 0, 1) +
        0.12 * clamp(clipFrac * 25, 0, 1), 0, 1) * 1000) / 1000;
      // 🌍 WORLD 4) ITU-R BS.1770-4 loudness (LUFS) + loudness range (LRA) on the same decoded buffer
      let lufs = null, lra = null;
      try {
        const lm = (typeof WORLD !== 'undefined' && WORLD && WORLD.measureLufs) ? WORLD.measureLufs(buffer, 150) : null;
        if (lm) { lufs = lm.integrated; lra = lm.lra; }
      } catch (_) {}
      return {
        lufs, lra,
        lowShareDb, bassDense, clipFrac, lowRisk, dcAbs: Math.round(Math.abs(dcSum / Math.max(1, nS)) * 10000) / 10000,
        durationSec: Math.round(buffer.duration * 10) / 10,
        analyzedSec: Math.round((total / sr) * 10) / 10,
        rmsDb: Math.round(rmsDb * 100) / 100,
        peakDb: Math.round(peakDb * 100) / 100,
        crestDb: Math.round((peakDb - rmsDb) * 100) / 100,
        lowVsMid: Math.round((lowShare - midShare) * 100) / 100,
        lowMidVsMid: Math.round((share.lowmid - midShare) * 100) / 100,
        presVsMid: Math.round((presShare - midShare) * 100) / 100,
        airVsMid: Math.round((share.air - midShare) * 100) / 100,
        subShare: Math.round(share.sub * 100) / 100,
        bassShare: Math.round(share.bass * 100) / 100,
        sideRatio: Math.round(sideRatio * 1000) / 1000,
        centroidHz: Math.round(centSum / Math.max(1e-12, specSum)),
        floorRelDb,
        quietFlatness
      };
    }

    const r1 = (v) => Math.round(v * 10) / 10;
    const fmt = (v) => (v >= 0 ? '+' : '') + r1(v).toFixed(1);

    // Thresholds calibrated on real iTunes previews (J-pop / rock / vocal ballads / western pop)
    function buildProfile(m, track, source) {
      const lowVsMid = m.lowVsMid, lowMidVsMid = m.lowMidVsMid, presVsMid = m.presVsMid, airVsMid = m.airVsMid;
      const crest = m.crestDb, side = m.sideRatio;
      // 🧼 2026-12-30 曲別・低域歪みガード: 低域が重く詰まっていて割れやすい曲は、歪みを生む押し込みを自動で下げる
      // （lowGuard 1.0 = そのまま / 0.38 = 最大62%減）。極端な曲だけクリーンモードを提案する。
      const lowRisk = clamp(m.lowRisk != null ? m.lowRisk : 0, 0, 1);
      // 2026-12-30: 通常曲には効かせない（lowRisk 0.40 未満はガードなし）。極端に低域が濃く潰れた曲だけ最大 -35%。
      const lowGuard = Math.round(clamp(1 - Math.max(0, lowRisk - 0.40) * 0.50, 0.65, 1) * 100) / 100;
      const cleanSuggested = lowRisk >= 0.92 && (m.clipFrac || 0) > 0.002 && crest < 6.5;

      // 1) low-end balance: target ≈ +4.5 dB (25–250 Hz vs 600–4500 Hz)
      const lowDelta = clamp((4.5 - lowVsMid) * 0.32, -2.5, 2.6);
      const sub = r1(lowDelta * 0.62);
      const punch = r1(lowDelta * 0.38);

      // 2) low-mid mud / warmth (body EQ 260 Hz)
      const body = r1(clamp(-(lowMidVsMid + 1.0) * 0.35, -2.2, 0.6));

      // 3) presence / vocal (EQ 2450 Hz)
      const vocal = r1(presVsMid < -4.2
        ? clamp((-4.2 - presVsMid) * 0.32, 0, 2.0)
        : (presVsMid > -0.6 ? clamp(-(presVsMid + 0.6) * 0.4, -1.6, 0) : 0));

      // 4) air / brilliance (high shelf 7200 Hz + air LP)
      const high = r1(airVsMid < -13.5
        ? clamp((-13.5 - airVsMid) * 0.30, 0, 2.4)
        : (airVsMid > -10.5 ? clamp(-(airVsMid + 10.5) * 0.35, -2.0, 0) : 0));
      const airMul = airVsMid < -18 ? 1.06 : (airVsMid > -9 ? 0.94 : 1.0);

      // 5) dynamics (crest factor): loud/compressed masters get more control, dynamic ones breathe more
      let makeupMul = 1.0, limiterThresh = 0, limiterRatioMul = 1.0, wetMul = 1.0;
      if (crest >= 13) { makeupMul = 1.06; limiterThresh = 0.5; limiterRatioMul = 0.9; wetMul = 1.06; }
      else if (crest <= 9.2) { makeupMul = 0.97; limiterThresh = -0.8; limiterRatioMul = 1.18; wetMul = 0.92; }
      else if (crest <= 9.8) { limiterThresh = -0.4; limiterRatioMul = 1.08; wetMul = 0.96; }

      // 6) stereo width
      let sideWidthMul = 1.0;
      if (side < 0.14) sideWidthMul = 1.07;
      else if (side > 0.5) sideWidthMul = 0.95;

      // 7) sub-harmonic bass enhancer follows the low-end need
      const subHarmMul = Math.round(clamp(1 + lowDelta * 0.09, 0.78, 1.28) * 100) / 100;

      const offsets = {
        sub, punch, body, vocal, high,
        airMul: Math.round(airMul * 100) / 100,
        wetMul: Math.round(wetMul * 100) / 100,
        makeupMul: Math.round(makeupMul * 100) / 100,
        limiterThresh: Math.round(limiterThresh * 10) / 10,
        limiterRatioMul: Math.round(limiterRatioMul * 100) / 100,
        sideWidthMul: Math.round(sideWidthMul * 100) / 100,
        subHarmMul,
        lowGuard,
        loudnessGainDb: 0,
        genre: null
      };

      // ================= 🌍 WORLD-CLASS ENGINE (2026-12-31): LUFS / DR / genre =================
      // 4) LUFS loudness normalisation: target −13 LUFS (the loudnessTrim chain already carries the +2.3 dB base),
      //    loud masters eased back up to −4 dB, quiet ones lifted up to +1.5 dB — the positive side stays small so the
      //    迫力 tier ladder (natural→strong→insane) and the limiter headroom are not compressed (verified with test_impact).
      const lufs = (m.lufs != null && isFinite(m.lufs)) ? Number(m.lufs) : null;
      const lra = (m.lra != null && isFinite(m.lra)) ? Number(m.lra) : null;
      // Positive lift is capped by the track's own peak headroom (target peak ≤ −1.0 dBFS): a hot master whose peaks
      // already sit at the ceiling gets no lift (it would only drive the limiter and flatten the 迫力 tier ladder).
      const peakHeadroomDb = (m.peakDb != null && isFinite(m.peakDb)) ? clamp(-1.0 - Number(m.peakDb), 0, 1.5) : 0;
      const loudnessGainDb = lufs != null ? Math.round(clamp(clamp(-13.0 - lufs, -4.0, 4.5), -4.0, peakHeadroomDb) * 10) / 10 : 0;
      // 8) genre / tempo-aware micro offsets (classifyGenre uses the same band shares the analyser already measured)
      const genre = (typeof WORLD !== 'undefined' && WORLD && WORLD.classifyGenre) ? WORLD.classifyGenre(m) : null;
      const genreOn = state.genreAutoEnabled !== false;
      const gOff = (genreOn && genre && WORLD.GENRE_OFFSETS && WORLD.GENRE_OFFSETS[genre]) || null;
      if (gOff) {
        if (gOff.vocal) offsets.vocal = r1(clamp(offsets.vocal + gOff.vocal, -3, 3));
        if (gOff.punch) offsets.punch = r1(clamp(offsets.punch + gOff.punch, -3, 3));
        if (gOff.sub) offsets.sub = r1(clamp(offsets.sub + gOff.sub, -3, 3));
        if (gOff.high) offsets.high = r1(clamp(offsets.high + gOff.high, -3, 3));
        if (gOff.wetMul) offsets.wetMul = Math.round(clamp(offsets.wetMul * gOff.wetMul, 0.85, 1.15) * 100) / 100;
        if (gOff.limiterThresh) offsets.limiterThresh = r1(clamp(offsets.limiterThresh + gOff.limiterThresh, -1.5, 1.0));
        if (gOff.sideWidthMul) offsets.sideWidthMul = Math.round(clamp(offsets.sideWidthMul * gOff.sideWidthMul, 0.9, 1.1) * 100) / 100;
      }
      // 4) dynamic-range management from LRA: wide-range masters keep their breathing room (a hair more make-up,
      //    gentler limiter); flat, heavily limited masters get slightly more peak control.
      if (lra != null) {
        if (lra >= 12) { offsets.makeupMul = Math.round(clamp(offsets.makeupMul * 1.03, 0.9, 1.15) * 100) / 100; offsets.limiterThresh = r1(clamp(offsets.limiterThresh + 0.3, -1.5, 1.0)); }
        else if (lra <= 4.5) { offsets.makeupMul = Math.round(clamp(offsets.makeupMul * 0.98, 0.9, 1.15) * 100) / 100; offsets.limiterThresh = r1(clamp(offsets.limiterThresh - 0.3, -1.5, 1.0)); }
      }
      offsets.loudnessGainDb = loudnessGainDb;
      offsets.genre = genre;

      const changes = [];
      if (Math.abs(sub) >= 0.15) changes.push(`サブ ${fmt(sub)}dB`);
      if (Math.abs(punch) >= 0.15) changes.push(`キック ${fmt(punch)}dB`);
      if (Math.abs(body) >= 0.15) changes.push(body < 0 ? `こもり ${fmt(body)}dB` : `低中域 ${fmt(body)}dB`);
      if (Math.abs(vocal) >= 0.15) changes.push(`ボーカル ${fmt(vocal)}dB`);
      if (Math.abs(high) >= 0.15) changes.push(`空気感 ${fmt(high)}dB`);
      if (Math.abs(airMul - 1) >= 0.03) changes.push(`空気の抜け ${airMul > 1 ? '+' : ''}${Math.round((airMul - 1) * 100)}%`);
      if (Math.abs(wetMul - 1) >= 0.02) changes.push(`残響 ${wetMul > 1 ? '+' : ''}${Math.round((wetMul - 1) * 100)}%`);
      if (Math.abs(makeupMul - 1) >= 0.02) changes.push(`メイクアップ ${makeupMul > 1 ? '+' : ''}${Math.round((makeupMul - 1) * 100)}%`);
      if (Math.abs(limiterThresh) >= 0.2) changes.push(`リミッター ${fmt(limiterThresh)}dB`);
      if (Math.abs(sideWidthMul - 1) >= 0.02) changes.push(`広がり ${sideWidthMul > 1 ? '+' : ''}${Math.round((sideWidthMul - 1) * 100)}%`);
      if (Math.abs(subHarmMul - 1) >= 0.05) changes.push(`倍音サブ ${subHarmMul > 1 ? '+' : ''}${Math.round((subHarmMul - 1) * 100)}%`);
      if (lowGuard <= 0.97) changes.push(`低域ガード −${Math.round((1 - lowGuard) * 100)}%（歪み系を自動で抑制・EQと残響で補填）`);
      if (Math.abs(loudnessGainDb) >= 0.3) changes.push(`ラウドネス ${fmt(loudnessGainDb)}dB${lufs != null ? `（${lufs.toFixed(1)} LUFS）` : ''}`);

      const tags = [];
      if (lowVsMid < 1.5) tags.push('低域やや薄め');
      else if (lowVsMid > 10) tags.push('重低音型');
      else tags.push('低域バランス良好');
      if (lowMidVsMid > 3) tags.push('こもり気味');
      else if (lowMidVsMid < -4) tags.push('すっきり中域');
      if (airVsMid < -16) tags.push('高域おだやか');
      else if (airVsMid > -10.5) tags.push('高域きらびやか');
      if (presVsMid < -4.5) tags.push('ボーカル奥め');
      else if (presVsMid > -1.0) tags.push('ボーカル前め');
      if (crest >= 13) tags.push('ダイナミック');
      else if (crest <= 9.5) tags.push('ラウド');
      if (side < 0.14) tags.push('モノ寄り');
      else if (side > 0.5) tags.push('ステレオ広め');
      if (lowRisk > 0.6) tags.push('低域が濃く歪みやすい');
      if (genre) tags.push(`ジャンル: ${genre}`);
      if (lra != null) tags.push(`DR ${lra.toFixed(1)}`);

      const summary = tags.join('・') + (changes.length ? ' → ' + changes.join(' ・ ') : ' → 補正なし（会場標準）');
      // 🎙️ LIVE音源の自動判定（解析ベース）: 残響・歓声の多い録音は「静かな区間」が持ち上がり、かつ
      // そこに歓声・客席・ホールの広帯域ノイズ（スペクトル平坦度が高い）が残っている。
      // 密度の高いスタジオ音源（音が途切れず、静かな区間が楽音の余韻だけ）を誤判定しないための2条件。
      const flatOk = (m.quietFlatness != null) && m.quietFlatness > 0.06;
      const liveHint = flatOk && m.floorRelDb != null && (m.floorRelDb > -16 || (m.floorRelDb > -20 && side > 0.45));
      return {
        trackId: track ? track.id : null,
        trackName: track ? track.trackName : '',
        source: source || 'offline',
        metrics: m,
        tags,
        changes,
        offsets,
        loudness: { lufs, lra, gainDb: loudnessGainDb, applied: true },
        genre,
        summary,
        lowGuard,
        cleanSuggested,
        liveHint: !!liveHint,
        liveHintWhy: liveHint ? `残響・歓声の密度が高い（静かな区間 ${m.floorRelDb}dB・平坦度 ${m.quietFlatness}）` : ''
      };
    }

    // Fallback for sources whose audio cannot be fetched/decoded (CORS etc.): use the live post-DSP spectrum
    function buildRealtimeProfile(acc, track) {
      const n = Math.max(1, acc.n);
      const low = acc.low / n, mid = acc.mid / n, airAvg = acc.air / n;
      const lowRel = low - mid;
      const airRel = airAvg - mid;
      const crest = acc.peak > 0 && acc.rms > 0 ? 20 * Math.log10(acc.peak / acc.rms) : 10;
      // 🧼 リアルタイム解析でも低域が強く出ている曲は低域ガードを自動で下げる
      const lowGuardRt = Math.round(clamp(1 - Math.max(0, clamp((lowRel + 2) / 10, 0, 1) * 0.55 - 0.30) * 0.70, 0.65, 1) * 100) / 100;
      const lowDelta = clamp((-lowRel - 4) * 0.12, -1.4, 1.8);
      const sub = r1(lowDelta * 0.62);
      const punch = r1(lowDelta * 0.38);
      const high = r1(airRel < -18 ? clamp((-18 - airRel) * 0.15, 0, 1.6) : (airRel > -3 ? clamp(-(airRel + 3) * 0.2, -1.2, 0) : 0));
      let makeupMul = 1.0, limiterThresh = 0, limiterRatioMul = 1.0, wetMul = 1.0;
      if (crest >= 13) { makeupMul = 1.05; limiterThresh = 0.5; limiterRatioMul = 0.9; wetMul = 1.05; }
      else if (crest <= 9.2) { makeupMul = 0.97; limiterThresh = -0.8; limiterRatioMul = 1.15; wetMul = 0.93; }
      const offsets = {
        sub, punch, body: 0, vocal: 0, high,
        airMul: 1.0,
        wetMul: Math.round(wetMul * 100) / 100,
        makeupMul: Math.round(makeupMul * 100) / 100,
        limiterThresh: Math.round(limiterThresh * 10) / 10,
        limiterRatioMul: Math.round(limiterRatioMul * 100) / 100,
        sideWidthMul: 1.0,
        subHarmMul: Math.round(clamp(1 + lowDelta * 0.09, 0.8, 1.25) * 100) / 100,
        lowGuard: lowGuardRt,
        loudnessGainDb: 0,
        genre: null
      };
      const changes = [];
      if (Math.abs(sub) >= 0.15) changes.push(`サブ ${fmt(sub)}dB`);
      if (Math.abs(punch) >= 0.15) changes.push(`キック ${fmt(punch)}dB`);
      if (Math.abs(high) >= 0.15) changes.push(`空気感 ${fmt(high)}dB`);
      if (Math.abs(limiterThresh) >= 0.2) changes.push(`リミッター ${fmt(limiterThresh)}dB`);
      if (lowGuardRt <= 0.97) changes.push(`低域ガード −${Math.round((1 - lowGuardRt) * 100)}%`);
      const tags = [];
      if (lowRel < -8) tags.push('低域やや薄め');
      else if (lowRel > 2) tags.push('低域強め');
      else tags.push('低域バランス良好');
      if (airRel < -18) tags.push('高域おだやか');
      else if (airRel > -4) tags.push('高域きらびやか');
      if (crest >= 13) tags.push('ダイナミック');
      else if (crest <= 9.2) tags.push('ラウド');
      const summary = tags.join('・') + (changes.length ? ' → ' + changes.join(' ・ ') : ' → 補正なし（会場標準）');
      return {
        trackId: track ? track.id : null,
        trackName: track ? track.trackName : '',
        source: 'realtime',
        metrics: { realtime: true, crestDb: Math.round(crest * 10) / 10, lowRel: Math.round(lowRel * 10) / 10, airRel: Math.round(airRel * 10) / 10 },
        tags,
        changes,
        offsets,
        loudness: { lufs: null, lra: null, gainDb: 0, applied: false },
        genre: null,
        summary,
        lowGuard: lowGuardRt,
        cleanSuggested: false
      };
    }

    return { analyzeAudioBuffer, buildProfile, buildRealtimeProfile };
  })();

  window.__SONIC_SONG_TUNE__ = SONG_TUNE;

  function getActiveSongOffsets() {
    if (!state.songAutoTuneEnabled || !state.songProfile) return null;
    const cur = state.currentTrack;
    if (!cur || state.songProfile.trackId !== cur.id) return null;
    return state.songProfile.offsets || null;
  }

  function showSongTuneToast(profile) {
    if (!profile || state.isDocumentHidden) return;
    try {
      const head = (profile.tags && profile.tags.length) ? profile.tags.slice(0, 2).join('・') : '解析完了';
      const body = (profile.changes && profile.changes.length) ? profile.changes.slice(0, 3).join(' ・ ') : '会場標準のまま';
      showToast(`🎼 曲別オートチューン: ${head} → ${body}`);
    } catch (_) {}
  }

  function updateSongProfileUI() {
    const el = dom.lmSongProfile;
    if (!el) return;
    const cur = state.currentTrack;
    if (!state.songAutoTuneEnabled) {
      el.innerHTML = '<div class="lm-song-head">🎼 曲別オートチューン OFF</div><div class="lm-song-sub">会場の標準チューニングで再生します（曲ごとの自動補正なし）</div>';
      return;
    }
    if (!cur) {
      el.innerHTML = '<div class="lm-song-head">🎼 曲別オートチューン ON</div><div class="lm-song-sub">曲を再生すると、その曲の音を解析してEQ・低域・空気感・残響・リミッターを自動で合わせます</div>';
      return;
    }
    if (state.songProfileState === 'analyzing') {
      el.innerHTML = `<div class="lm-song-head">🎼 「${escapeHtml(cur.trackName)}」を解析中…</div><div class="lm-song-sub">音のクセ（低域・こもり・高域・迫力・広がり）を解析して自動調整します</div>`;
      return;
    }
    if (state.songProfileState === 'realtime') {
      el.innerHTML = `<div class="lm-song-head">🎼 「${escapeHtml(cur.trackName)}」をリアルタイム解析中…</div><div class="lm-song-sub">数秒間のスペクトルを測って自動調整します</div>`;
      return;
    }
    const p = state.songProfile;
    if (!p || p.trackId !== cur.id) {
      el.innerHTML = `<div class="lm-song-head">🎼 「${escapeHtml(cur.trackName)}」: 会場標準チューニング</div><div class="lm-song-sub">この曲の解析データがないため、会場標準の音響で再生します</div>`;
      return;
    }
    const ch = (p.changes && p.changes.length) ? p.changes.join(' ・ ') : '会場標準にぴったりのバランス（補正なし）';
    const fmtDb = (v) => (v >= 0 ? '+' : '') + (Math.round(v * 10) / 10).toFixed(1);
    let mline = '';
    if (p.source === 'realtime') {
      const mm = p.metrics || {};
      mline = `リアルタイム解析 ・ ダイナミクス ${mm.crestDb != null ? mm.crestDb : '-'}dB`;
    } else {
      const m = p.metrics || {};
      mline = `低域 ${fmtDb(m.lowVsMid)}dB ・ 空気感 ${fmtDb(m.airVsMid)}dB ・ ダイナミクス ${m.crestDb}dB ・ 広がり ${Math.round((m.sideRatio || 0) * 100)}% ・ 解析 ${m.analyzedSec || 0}秒`
        + (m.lowRisk != null ? ` ・ 低域リスク ${Math.round(m.lowRisk * 100)}%${(p.lowGuard != null && p.lowGuard <= 0.97) ? `（低域ガード −${Math.round((1 - p.lowGuard) * 100)}%）` : ''}` : '')
        + (m.lufs != null ? ` ・ ${Number(m.lufs).toFixed(1)} LUFS${m.lra != null ? ` / DR ${Number(m.lra).toFixed(1)}` : ''}` : '')
        + (p.genre ? ` ・ ${p.genre}` : '')
        + (p.loudness && Math.abs(p.loudness.gainDb) >= 0.3 ? ` ・ 音量補正 ${fmtDb(p.loudness.gainDb)}dB` : '');
    }
    el.innerHTML = `<div class="lm-song-head">🎼 曲別オートチューン適用中 — ${escapeHtml(cur.trackName)}</div>`
      + `<div class="lm-song-tags">${(p.tags || []).map((t) => `<span class="lm-song-tag">${escapeHtml(t)}</span>`).join('')}</div>`
      + `<div class="lm-song-changes">${escapeHtml(ch)}</div>`
      + `<div class="lm-song-metrics">${escapeHtml(mline)}</div>`;
  }

  // 🧼 2026-12-30 素の音（クリーン）モード（保険）＋ 曲別低域ガードの自動選択
  function isCleanModeEffective() { return !!(state.cleanMode || (state.cleanModeAuto && !state.cleanManualOff)); }
  function syncCleanModeUI() {
    const btn = document.getElementById('cleanModeToggleBtn');
    const note = document.getElementById('cleanModeNote');
    const block = document.getElementById('cleanModeBlock');
    const on = isCleanModeEffective();
    const auto = on && !state.cleanMode;
    if (btn) {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? (auto ? '🧼 クリーンモード ON（自動）' : '🧼 クリーンモード ON') : '🧼 クリーンモード OFF';
    }
    if (block) block.classList.toggle('cm-on', on);
    if (note) {
      note.textContent = on
        ? '素の音（クリーン）モード中：歪み系（暖色サチュレーション・倍音サブ・低域エンジン・エキサイター・ソフトクリッパー）をすべてバイパス。会場の残響・EQ・定位・音量バランス・リミッターはそのまま効きます。'
        : '通常モード：低域は歪ませずに EQ と会場残響で厚みを出し、迫力を保ったまま歪みだけを外しています。クリーンモードは「どうしても歪む曲」の保険で、ワンタップで切替できます。';
    }
  }
  function setCleanMode(on, opts) {
    const o = opts || {};
    state.cleanMode = !!on;
    if (on) { state.cleanModeAuto = false; state.cleanManualOff = false; }
    else { state.cleanModeAuto = false; state.cleanManualOff = true; }
    try { localStorage.setItem(CLEAN_MODE_KEY, state.cleanMode ? '1' : '0'); } catch (_) {}
    syncCleanModeUI();
    if (!o.silent) {
      showToast(state.cleanMode
        ? '🧼 素の音（クリーン）モード ON — 歪み系をすべてバイパス。会場の残響とEQだけ残します'
        : '🔥 通常モードに戻しました — 低域は歪ませずに EQ・残響・アタックで迫力を出します');
    }
    try { audioEngine.applyAcousticSettings(); audioEngine.publishDebugState(); } catch (_) {}
  }
  function applySongLowGuardAuto(prof) {
    try {
      if (!prof) return;
      if (prof.cleanSuggested && !state.cleanManualOff && !state.cleanMode) {
        if (!state.cleanModeAuto) {
          state.cleanModeAuto = true;
          showToast('🧼 この曲は低域が非常に濃く割れやすいため、自動で「素の音（クリーン）モード」にしました（ボタンで通常モードに戻せます）');
        }
      } else if (state.cleanModeAuto && (state.cleanMode || !prof.cleanSuggested)) {
        state.cleanModeAuto = false;
      }
      syncCleanModeUI();
    } catch (_) {}
  }
  function initCleanModeUI() {
    const btn = document.getElementById('cleanModeToggleBtn');
    if (btn) btn.addEventListener('click', () => setCleanMode(!isCleanModeEffective()));
    syncCleanModeUI();
  }

  function scheduleSongAnalysis(track) {
    if (!track) return;
    const tid = track.id;
    if (state.songAnalysisTrackId === tid && state.songProfileState !== 'none' && state.songProfileState !== 'disabled') return;
    state.songAnalysisTrackId = tid;
    // 曲が変わったら「この曲で手動OFFにした」フラグと自動クリーン選択をリセット（手動ONは維持）
    state.cleanManualOff = false;
    if (state.cleanModeAuto) { state.cleanModeAuto = false; try { syncCleanModeUI(); } catch (_) {} }
    const token = ++state.songAnalysisToken;
    state.realtimeSongTune = null;
    if (!state.songAutoTuneEnabled) {
      state.songProfile = null;
      state.songProfileState = 'disabled';
      updateSongProfileUI();
      audioEngine.applyAcousticSettings();
      return;
    }
    const cached = state.songProfileCache.get(tid);
    if (cached) {
      state.songProfile = Object.assign({}, cached, { trackId: tid, trackName: track.trackName });
      state.songProfileState = 'applied';
      applySongLowGuardAuto(state.songProfile);
      updateSongProfileUI();
      audioEngine.applyAcousticSettings();
      try { applySongFullAuto(state.currentTrack, { reason: 'profile' }); } catch (_) {}
      showSongTuneToast(state.songProfile);
      return;
    }
    state.songProfile = null;
    state.songProfileState = 'analyzing';
    updateSongProfileUI();
    audioEngine.applyAcousticSettings();
    analyzeTrackForSongTune(track, token);
  }

  async function analyzeTrackForSongTune(track, token) {
    try {
      let url = track.previewUrl;
      for (let i = 0; !url && i < 80; i++) {
        await new Promise((r) => setTimeout(r, 150));
        url = track.previewUrl;
        if (token !== state.songAnalysisToken) return;
      }
      if (!url) throw new Error('no audio url');
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('fetch ' + res.status);
      const arr = await res.arrayBuffer();
      if (token !== state.songAnalysisToken) return;
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const decCtx = new OAC(1, 1, 44100);
      const buf = await decCtx.decodeAudioData(arr);
      if (token !== state.songAnalysisToken) return;
      const metrics = SONG_TUNE.analyzeAudioBuffer(buf);
      if (!metrics) throw new Error('no metrics');
      const profile = SONG_TUNE.buildProfile(metrics, track, 'offline');
      state.songProfileCache.set(track.id, profile);
      if (state.songProfileCache.size > 80) {
        const firstKey = state.songProfileCache.keys().next().value;
        state.songProfileCache.delete(firstKey);
      }
      if (token !== state.songAnalysisToken) return;
      if (!state.currentTrack || state.currentTrack.id !== track.id) return;
      state.songProfile = profile;
      state.songProfileState = 'applied';
      applySongLowGuardAuto(profile);
      updateSongProfileUI();
      audioEngine.applyAcousticSettings();
      try { applySongFullAuto(state.currentTrack, { reason: 'profile' }); } catch (_) {}
      // 🎙️ 解析で「残響・歓声の密度が高い」と判定されたらLIVE音源モードへ自動で切替
      try { updateLiveSourceUI(true); } catch (_) {}
      try { syncPlayerUI(); } catch (_) {}
      showSongTuneToast(profile);
    } catch (_) {
      if (token !== state.songAnalysisToken) return;
      if (!state.currentTrack || state.currentTrack.id !== track.id) return;
      state.songProfileState = 'realtime';
      state.realtimeSongTune = { trackId: track.id, startAt: performance.now(), n: 0, low: 0, mid: 0, high: 0, air: 0, peak: 0, rms: 0 };
      updateSongProfileUI();
    }
  }

  const audioEngine = new SonicAudioEngine();
  // Diagnostics hook for the automated noise / click / NaN regression tests
  window.__SONIC_ENGINE__ = audioEngine;
  window.__SONIC_STATE__ = state;

  // -----------------------------
  // Android / Lock-Screen Media Session API
  // -----------------------------
  function buildMediaSessionArtwork(artworkUrl) {
    if (artworkUrl && (artworkUrl.startsWith('data:') || artworkUrl.startsWith('blob:'))) {
      const isSvg = artworkUrl.startsWith('data:image/svg');
      const isPng = artworkUrl.startsWith('data:image/png');
      return [{ src: artworkUrl, sizes: isSvg ? 'any' : '300x300', type: isSvg ? 'image/svg+xml' : (isPng ? 'image/png' : 'image/jpeg') }];
    }
    if (artworkUrl && artworkUrl.startsWith('http')) {
      const base = artworkUrl.replace(/\/\d+x\d+bb\./, '/SIZEbb.');
      if (base.includes('SIZEbb.')) {
        return [
          { src: base.replace('SIZE', '100x100'), sizes: '100x100', type: 'image/jpeg' },
          { src: base.replace('SIZE', '300x300'), sizes: '300x300', type: 'image/jpeg' },
          { src: base.replace('SIZE', '512x512'), sizes: '512x512', type: 'image/jpeg' }
        ];
      }
      return [{ src: artworkUrl, sizes: '300x300', type: 'image/jpeg' }];
    }
    return [{ src: new URL('favicon.svg', window.location.href).href, sizes: 'any', type: 'image/svg+xml' }];
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      const t = state.currentTrack;
      if (t) {
        const venueLabel = state.bgSafeMode
          ? '🔋 画面オフ安定（直接再生）'
          : state.dspBypass
            ? '🎧 原音フラット'
            : (state.outputProfile === 'car'
                ? `🚗 車載モード ・ ${(VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).name}`
                : `${(VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).name} (${getSeatLabel(state.venue, state.seatPosition)})`);
        const setlistLabel = state.liveQueueTitle ? ` ・ ${state.liveQueueTitle}` : '';
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.trackName,
          artist: t.artistName,
          album: `${venueLabel}${setlistLabel}`,
          artwork: buildMediaSessionArtwork(t.artwork)
        });
        // Never drop to 'paused' while an automatic track transition is in flight
        navigator.mediaSession.playbackState = (state.isPlaying || audioEngine.isTransitioning) ? 'playing' : 'paused';
      } else {
        navigator.mediaSession.playbackState = 'none';
      }
    } catch (_) {}
  }

  function updateMediaSessionPosition(cur, dur) {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
    if (!state.currentTrack || !isFinite(dur) || dur <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: dur,
        playbackRate: 1.0,
        position: clamp(cur || 0, 0, dur)
      });
    } catch (_) {}
  }

  function setupMediaSessionHandlers() {
    if (!('mediaSession' in navigator)) return;
    const safeBind = (action, handler) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
    };
    safeBind('play', () => {
      if (!state.currentTrack && state.liveQueue.length) {
        playTrack(state.liveQueue[0], { fromQueue: true });
      } else {
        audioEngine.resumePlayback();
      }
    });
    safeBind('pause', () => audioEngine.pause());
    safeBind('stop', () => audioEngine.pause());
    safeBind('previoustrack', () => {
      if (state.isMedleyPlaying && state.constellation.length > 1) {
        state.medleyIndex = Math.max(0, state.medleyIndex - 1);
        state.liveQueueIndex = state.medleyIndex;
        state.cometProgress = 0;
        renderConstellationPanel();
        playTrack(state.constellation[state.medleyIndex], { fromMedley: true, fromQueue: true });
      } else {
        playPrevInQueue();
      }
    });
    safeBind('nexttrack', () => {
      if (state.isMedleyPlaying) {
        advanceConstellationMedley();
      } else {
        playNextInQueue();
      }
    });
    safeBind('seekto', (details) => {
      if (details && typeof details.seekTime === 'number') {
        audioEngine.seekTo(details.seekTime);
      }
    });
    safeBind('seekbackward', (details) => {
      const el = audioEngine.activeEl();
      audioEngine.seekTo((el ? el.currentTime : 0) - (details?.seekOffset || 5));
    });
    safeBind('seekforward', (details) => {
      const el = audioEngine.activeEl();
      audioEngine.seekTo((el ? el.currentTime : 0) + (details?.seekOffset || 5));
    });
  }

  setupMediaSessionHandlers();

  // -----------------------------
  // Local Audio Library (Device Files: MP3 / M4A / Opus / WebM / FLAC)
  // -----------------------------
  const LOCAL_DB_NAME = 'sonic_galaxy_local_audio_v1';
  const LOCAL_DB_VERSION = 2;
  const LOCAL_AUDIO_EXT = /\.(mp3|m4a|mp4|aac|opus|ogg|oga|webm|weba|flac|wav|mka)$/i;

  function getSpotPlayLabel(track) {
    if (!track) return '▶ 30秒試聴';
    if (state.currentTrack && state.currentTrack.id === track.id && state.isPlaying) return '⏸ 一時停止';
    if (track.source === 'yt_favorites' && track.itunesMatchState === 'none') return '🎵 試聴未対応';
    if (track.source === 'local_file') return '▶ フル再生';
    return '▶ 30秒試聴';
  }

  function isAudioFile(file) {
    if (!file) return false;
    if (LOCAL_AUDIO_EXT.test(file.name || '')) return true;
    return typeof file.type === 'string' && file.type.startsWith('audio/');
  }

  function formatBytes(n) {
    if (!isFinite(n) || n <= 0) return '';
    if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))}KB`;
    return `${(n / (1024 * 1024)).toFixed(1)}MB`;
  }

  function openLocalDb() {
    if (state.localDb) return Promise.resolve(state.localDb);
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('IndexedDB unavailable')); return; }
      let req;
      try { req = indexedDB.open(LOCAL_DB_NAME, LOCAL_DB_VERSION); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('tracks')) db.createObjectStore('tracks', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('lyrics')) db.createObjectStore('lyrics', { keyPath: 'id' });
      };
      req.onsuccess = () => { state.localDb = req.result; resolve(req.result); };
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      req.onblocked = () => reject(new Error('IndexedDB blocked'));
    });
  }

  function idbTx(storeName, mode, work) {
    return openLocalDb().then((db) => new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(storeName, mode); } catch (e) { reject(e); return; }
      const store = tx.objectStore(storeName);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      try { result = work(store); } catch (e) { try { tx.abort(); } catch (_) {} reject(e); }
    }));
  }

  function idbPut(storeName, value) {
    return idbTx(storeName, 'readwrite', (store) => { store.put(value); });
  }

  function idbDelete(storeName, key) {
    return idbTx(storeName, 'readwrite', (store) => { store.delete(key); });
  }

  function idbClear(storeName) {
    return idbTx(storeName, 'readwrite', (store) => { store.clear(); });
  }

  function idbGet(storeName, key) {
    return openLocalDb().then((db) => new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(storeName, 'readonly'); } catch (e) { reject(e); return; }
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('IndexedDB get failed'));
    }));
  }

  function idbGetAll(storeName) {
    return openLocalDb().then((db) => new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(storeName, 'readonly'); } catch (e) { reject(e); return; }
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
    }));
  }

  function serializeLocalTrackForStorage(track) {
    const copy = {};
    Object.keys(track).forEach((k) => {
      if (k === 'previewUrl') return;
      copy[k] = track[k];
    });
    copy.previewUrl = '';
    return copy;
  }

  function decodeTagText(bytes, encoding) {
    try {
      if (encoding === 0) {
        // ID3v2.3 tags often store Japanese text in Shift_JIS despite the ISO-8859-1 spec
        try { return new TextDecoder('shift_jis').decode(bytes).replace(/\u0000+$/g, ''); } catch (_) {}
        return new TextDecoder('iso-8859-1').decode(bytes).replace(/\u0000+$/g, '');
      }
      if (encoding === 1) {
        if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) return new TextDecoder('utf-16le').decode(bytes.subarray(2)).replace(/\u0000+$/g, '');
        if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) return new TextDecoder('utf-16be').decode(bytes.subarray(2)).replace(/\u0000+$/g, '');
        return new TextDecoder('utf-16le').decode(bytes).replace(/\u0000+$/g, '');
      }
      if (encoding === 2) return new TextDecoder('utf-16be').decode(bytes).replace(/\u0000+$/g, '');
      return new TextDecoder('utf-8').decode(bytes).replace(/\u0000+$/g, '');
    } catch (_) {
      return '';
    }
  }

  function parseId3v2Tags(buffer) {
    const out = {};
    try {
      const view = new DataView(buffer);
      const bytes = new Uint8Array(buffer);
      if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return out; // 'ID3'
      const verMajor = bytes[3];
      const flags = bytes[5];
      const tagSize = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
      let offset = 10;
      if (flags & 0x40) {
        if (verMajor === 4) {
          const extSize = ((bytes[offset] & 0x7f) << 21) | ((bytes[offset + 1] & 0x7f) << 14) | ((bytes[offset + 2] & 0x7f) << 7) | (bytes[offset + 3] & 0x7f);
          offset += extSize;
        } else {
          offset += 4 + view.getUint32(offset, false);
        }
      }
      const end = Math.min(bytes.length, 10 + tagSize);
      const readText = (start, len) => {
        const enc = bytes[start];
        return decodeTagText(bytes.subarray(start + 1, start + len), enc).replace(/\u0000+$/g, '').trim();
      };
      while (offset + 6 <= end) {
        if (bytes[offset] === 0) break;
        let id = '';
        let frameSize = 0;
        if (verMajor === 2) {
          id = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2]);
          frameSize = (bytes[offset + 3] << 16) | (bytes[offset + 4] << 8) | bytes[offset + 5];
          offset += 6;
        } else {
          id = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
          frameSize = verMajor === 4
            ? ((bytes[offset + 4] & 0x7f) << 21) | ((bytes[offset + 5] & 0x7f) << 14) | ((bytes[offset + 6] & 0x7f) << 7) | (bytes[offset + 7] & 0x7f)
            : view.getUint32(offset + 4, false);
          offset += 10;
        }
        if (!/^[A-Z0-9]{2,4}$/.test(id) || frameSize <= 0 || offset + frameSize > end) break;
        if (id === 'TIT2' || id === 'TT2') out.title = out.title || readText(offset, frameSize);
        else if (id === 'TPE1' || id === 'TP1') out.artist = out.artist || readText(offset, frameSize);
        else if (id === 'TALB' || id === 'TAL') out.album = out.album || readText(offset, frameSize);
        else if ((id === 'USLT' || id === 'ULT') && !out.lyrics) {
          // Unsynchronised lyrics: encoding(1) + language(3) + content descriptor (terminated) + lyrics text
          const enc = bytes[offset];
          let p2 = offset + 4;
          const fEnd = offset + frameSize;
          if (enc === 1 || enc === 2) {
            while (p2 + 1 < fEnd && !(bytes[p2] === 0 && bytes[p2 + 1] === 0)) p2 += 2;
            p2 += 2;
          } else {
            while (p2 < fEnd && bytes[p2] !== 0) p2++;
            p2 += 1;
          }
          if (p2 < fEnd) {
            const txt = decodeTagText(bytes.subarray(p2, fEnd), enc).replace(/\u0000+$/g, '').trim();
            if (txt) out.lyrics = txt;
          }
        }
        else if ((id === 'APIC' || id === 'PIC') && !out.picture) {
          const enc = bytes[offset];
          let p = offset + 1;
          let mime = '';
          if (id === 'APIC') {
            const mStart = p;
            while (p < offset + frameSize && bytes[p] !== 0) p++;
            for (let k = mStart; k < p; k++) mime += String.fromCharCode(bytes[k]);
            mime = mime.toLowerCase();
            p++;
          } else {
            mime = 'image/' + String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2]).toLowerCase();
            p += 3;
          }
          p++; // picture type
          if (enc === 1 || enc === 2) {
            while (p + 1 < offset + frameSize && !(bytes[p] === 0 && bytes[p + 1] === 0)) p += 2;
            p += 2;
          } else {
            while (p < offset + frameSize && bytes[p] !== 0) p++;
            p++;
          }
          if (p < offset + frameSize) {
            out.picture = { mime, bytes: bytes.subarray(p, offset + frameSize) };
          }
        }
        offset += frameSize;
      }
    } catch (_) {}
    return out;
  }

  function parseM4aTags(buffer) {
    const out = {};
    try {
      const view = new DataView(buffer);
      const bytes = new Uint8Array(buffer);
      let ilstStart = -1;
      for (let i = 4; i + 8 < bytes.length; i++) {
        if (bytes[i] === 0x69 && bytes[i + 1] === 0x6c && bytes[i + 2] === 0x73 && bytes[i + 3] === 0x74) { ilstStart = i - 4; break; }
      }
      if (ilstStart < 0) return out;
      const ilstSize = view.getUint32(ilstStart, false);
      let p = ilstStart + 8;
      const end = Math.min(bytes.length, ilstStart + Math.max(8, ilstSize));
      while (p + 8 <= end) {
        const atomSize = view.getUint32(p, false);
        const atomType = String.fromCharCode(bytes[p + 4], bytes[p + 5], bytes[p + 6], bytes[p + 7]);
        if (atomSize < 8 || p + atomSize > end) break;
        let q = p + 8;
        while (q + 8 <= p + atomSize) {
          const subSize = view.getUint32(q, false);
          const subType = String.fromCharCode(bytes[q + 4], bytes[q + 5], bytes[q + 6], bytes[q + 7]);
          if (subSize < 8) break;
          if (subType === 'data' && q + 16 <= p + atomSize) {
            const dataType = view.getUint32(q + 8, false);
            const payload = bytes.subarray(q + 16, Math.min(q + subSize, p + atomSize));
            if (atomType === '\u00A9nam') out.title = out.title || new TextDecoder('utf-8').decode(payload).trim();
            else if (atomType === '\u00A9ART') out.artist = out.artist || new TextDecoder('utf-8').decode(payload).trim();
            else if (atomType === '\u00A9alb') out.album = out.album || new TextDecoder('utf-8').decode(payload).trim();
            else if (atomType === '\u00A9lyr' && !out.lyrics) out.lyrics = new TextDecoder('utf-8').decode(payload).trim();
            else if (atomType === 'covr' && !out.picture) out.picture = { mime: dataType === 14 ? 'image/png' : 'image/jpeg', bytes: payload };
            break;
          }
          q += subSize;
        }
        p += atomSize;
      }
    } catch (_) {}
    return out;
  }

  function parseFlacTags(buffer) {
    const out = {};
    try {
      const view = new DataView(buffer);
      const bytes = new Uint8Array(buffer);
      if (bytes.length < 4 || bytes[0] !== 0x66 || bytes[1] !== 0x4c || bytes[2] !== 0x61 || bytes[3] !== 0x43) return out; // 'fLaC'
      let p = 4;
      while (p + 4 <= bytes.length) {
        const header = bytes[p];
        const isLast = (header & 0x80) !== 0;
        const type = header & 0x7f;
        const len = (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3];
        p += 4;
        if (p + len > bytes.length) break;
        if (type === 4) {
          let q = p;
          const vLen = view.getUint32(q, true); q += 4 + vLen;
          if (q + 4 <= p + len) {
            const count = view.getUint32(q, true); q += 4;
            for (let i = 0; i < count && q + 4 <= p + len; i++) {
              const cLen = view.getUint32(q, true); q += 4;
              if (q + cLen > p + len) break;
              const entry = new TextDecoder('utf-8').decode(bytes.subarray(q, q + cLen));
              q += cLen;
              const eq = entry.indexOf('=');
              if (eq < 0) continue;
              const key = entry.slice(0, eq).toUpperCase();
              const val = entry.slice(eq + 1).trim();
              if (key === 'TITLE' && !out.title) out.title = val;
              else if (key === 'ARTIST' && !out.artist) out.artist = val;
              else if (key === 'ALBUM' && !out.album) out.album = val;
              else if ((key === 'LYRICS' || key === 'UNSYNCEDLYRICS' || key === 'UNSYNCED LYRICS') && !out.lyrics) out.lyrics = val;
            }
          }
        } else if (type === 6 && !out.picture) {
          let q = p + 4;
          const mimeLen = view.getUint32(q, false); q += 4;
          const mime = new TextDecoder('ascii').decode(bytes.subarray(q, q + mimeLen)); q += mimeLen;
          const descLen = view.getUint32(q, false); q += 4 + descLen;
          q += 16;
          const picLen = view.getUint32(q, false); q += 4;
          if (q + picLen <= p + len) out.picture = { mime: mime || 'image/jpeg', bytes: bytes.subarray(q, q + picLen) };
        }
        p += len;
        if (isLast) break;
      }
    } catch (_) {}
    return out;
  }

  async function pictureToDataUrl(picture) {
    if (!picture || !picture.bytes || picture.bytes.length < 100) return '';
    let url = '';
    try {
      const blob = new Blob([picture.bytes], { type: picture.mime || 'image/jpeg' });
      url = URL.createObjectURL(blob);
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        const timer = setTimeout(() => reject(new Error('timeout')), 2500);
        im.onload = () => { clearTimeout(timer); resolve(im); };
        im.onerror = () => { clearTimeout(timer); reject(new Error('img error')); };
        im.src = url;
      });
      const max = 320;
      const iw = img.naturalWidth || max;
      const ih = img.naturalHeight || max;
      const scale = Math.min(1, max / Math.max(iw, ih));
      const w = Math.max(1, Math.round(iw * scale));
      const h = Math.max(1, Math.round(ih * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL('image/jpeg', 0.82);
    } catch (_) {
      return '';
    } finally {
      if (url) { try { URL.revokeObjectURL(url); } catch (_) {} }
    }
  }

  function generateLocalArtwork(title, seed) {
    const palettes = [
      ['#0ea5e9', '#7c3aed'], ['#f43f5e', '#f59e0b'], ['#10b981', '#0ea5e9'],
      ['#a855f7', '#ec4899'], ['#f59e0b', '#ef4444'], ['#38bdf8', '#34d399']
    ];
    const h = hashStr(seed || title || 'local');
    const pal = palettes[Math.floor(h * palettes.length) % palettes.length];
    const ch = Array.from(String(title || '♪').trim())[0] || '♪';
    const safe = ch.replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs><rect width="300" height="300" rx="36" fill="url(#g)"/><circle cx="150" cy="150" r="108" fill="rgba(2,6,23,0.28)"/><text x="150" y="188" font-size="128" font-family="'Noto Sans JP',sans-serif" font-weight="900" fill="#ffffff" text-anchor="middle">${safe}</text><text x="150" y="272" font-size="20" font-family="sans-serif" font-weight="700" fill="rgba(255,255,255,0.85)" text-anchor="middle">LOCAL AUDIO</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function parseLocalFileName(fileName) {
    let base = String(fileName || '').replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
    base = base.replace(/^\s*\d{1,3}\s*[-._．、)\]]+\s*/, '').trim();
    let artist = '';
    let title = base;
    const sep = base.match(/\s+[-–—]\s+|\s*[–—]\s*/);
    if (sep && sep.index > 0) {
      const left = base.slice(0, sep.index).trim();
      const right = base.slice(sep.index + sep[0].length).trim();
      if (left && right) {
        artist = left;
        title = right;
      }
    }
    if (!title) title = base || '名称未設定トラック';
    return { trackName: title, artistName: artist || 'ローカル音源' };
  }

  // Search text normalization: case / full-width / half-width / katakana-hiragana / spaces / punctuation tolerant
  function normalizeSearchText(value) {
    let t = String(value == null ? '' : value);
    try { t = t.normalize('NFKC'); } catch (_) {}
    t = t.toLowerCase();
    // Katakana (ァ-ヶ) -> Hiragana so "ミスチル" matches "みすちる" and vice versa
    t = t.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    // Drop whitespace and common separators/punctuation for partial matching
    t = t.replace(/[\s\u3000]+/g, '');
    t = t.replace(/[・･\-–—_'"’“”!！?？.,、。()（）\[\]【】「」『』~〜:：;；/／\\|]/g, '');
    return t;
  }

  // Local library search: title / artist / album / file name, AND across multiple tokens
  function searchLocalTracks(query, sourceList = null) {
    const rawTokens = String(query || '').trim().split(/[\s\u3000]+/).filter(Boolean);
    if (!rawTokens.length) return [];
    const tokens = rawTokens.map(normalizeSearchText).filter(Boolean);
    if (!tokens.length) return [];
    const pool = Array.isArray(sourceList) ? sourceList : state.localLibrary;
    const scored = [];
    for (const t of pool) {
      if (!t) continue;
      const title = normalizeSearchText(t.trackName);
      const artist = normalizeSearchText(t.artistName);
      const albumRaw = t.collectionName && t.collectionName !== 'ローカルライブラリ' ? t.collectionName : '';
      const album = normalizeSearchText(albumRaw);
      const fileName = normalizeSearchText(t.fileName || '');
      const hay = `${title}|${artist}|${album}|${fileName}`;
      if (!tokens.every((tok) => hay.includes(tok))) continue;
      let score = 0;
      for (const tok of tokens) {
        if (title === tok) score += 120;
        else if (title.includes(tok)) score += 45;
        if (artist === tok) score += 60;
        else if (artist.includes(tok)) score += 25;
        if (album.includes(tok)) score += 12;
        if (fileName.includes(tok)) score += 5;
      }
      scored.push({ track: t, score });
    }
    scored.sort((a, b) => b.score - a.score || (a.track.addedAt || 0) - (b.track.addedAt || 0));
    return scored.map((s) => s.track);
  }

  function probeAudioDuration(url) {
    return new Promise((resolve) => {
      let done = false;
      const a = new Audio();
      const finish = (v) => {
        if (done) return;
        done = true;
        try { a.removeAttribute('src'); a.load(); } catch (_) {}
        resolve(v);
      };
      const timer = setTimeout(() => finish(0), 4000);
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => { clearTimeout(timer); finish(isFinite(a.duration) ? a.duration : 0); }, { once: true });
      a.addEventListener('error', () => { clearTimeout(timer); finish(0); }, { once: true });
      try { a.src = url; } catch (_) { clearTimeout(timer); finish(0); }
    });
  }

  function buildLocalTrack(file, meta, id, artwork, blobUrl) {
    const parsed = parseLocalFileName(file.name);
    const trackName = (meta && meta.title) || parsed.trackName;
    const artistName = (meta && meta.artist) || parsed.artistName;
    const collectionName = (meta && meta.album) || 'ローカルライブラリ';
    const mood = computeMoodCoords({ trackId: id, trackName, collectionName, primaryGenreName: 'Local Audio' });
    return {
      id,
      source: 'local_file',
      localAudioId: id,
      fileName: file.name || `${trackName}.audio`,
      fileSize: file.size || 0,
      blobStored: true,
      artistId: null,
      artistName,
      trackName,
      collectionName,
      genre: 'ローカル音源',
      year: null,
      previewUrl: blobUrl || '',
      artwork: artwork || generateLocalArtwork(trackName, id),
      durationMs: 0,
      x: mood.x,
      y: mood.y,
      moodLabel: mood.moodLabel,
      moodKey: mood.moodKey,
      color: mood.color,
      baseColor: mood.color,
      team: null,
      twinkleOffset: hashStr(id) * Math.PI * 2,
      size: 5.2,
      section: 'MAIN',
      addedAt: Date.now()
    };
  }

  function setLocalImportBusyUI(busy) {
    if (dom.localImportFilesBtn) {
      dom.localImportFilesBtn.disabled = busy;
      dom.localImportFilesBtn.textContent = busy ? '📥 読み込み中...' : '📁 音源ファイルを選ぶ（複数可）';
    }
    if (dom.localImportFolderBtn) dom.localImportFolderBtn.disabled = busy;
  }

  function mimeFromFileName(name) {
    const ext = String(name || '').toLowerCase().split('.').pop();
    const map = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', opus: 'audio/ogg', ogg: 'audio/ogg', oga: 'audio/ogg', webm: 'audio/webm', weba: 'audio/webm', flac: 'audio/flac', wav: 'audio/wav', mka: 'audio/x-matroska' };
    return map[ext] || 'application/octet-stream';
  }
  function isLegacyFileReference(blob) {
    // Older builds stored the browser's File object, which can be only a reference to the original device file.
    try { return typeof File !== 'undefined' && blob instanceof File; } catch (_) { return false; }
  }
  function showLocalQuotaWarning(names) {
    if (dom.localQuotaWarning) {
      dom.localQuotaWarning.classList.remove('hidden');
      if (dom.localQuotaWarningText) {
        dom.localQuotaWarningText.textContent = `⚠️ 端末のブラウザ保存領域に${names.length}曲の音源本体を保存できませんでした（空き容量不足、またはストレージが利用不可）: ${names.slice(0, 3).join('、')}${names.length > 3 ? ' ほか' : ''}。このままではアプリを閉じたあとに再生できなくなります。空き容量を確保してから「💾 再保存を試す」を押すか、不要な曲を削除してから再インポートしてください。`;
      }
    }
    showToast(`⚠️ ストレージ容量不足：${names.length}曲の本体を保存できませんでした`);
  }
  async function retryPendingLocalSaves() {
    if (!state.localMemBlobs || !state.localMemBlobs.size) {
      if (dom.localQuotaWarning) dom.localQuotaWarning.classList.add('hidden');
      showToast('再保存できる音源がありません。空き容量を確保してから、もう一度インポートしてください');
      return;
    }
    let ok = 0;
    let ng = 0;
    for (const [id, blob] of Array.from(state.localMemBlobs.entries())) {
      const track = state.localLibrary.find((t) => t.id === id);
      try {
        await idbPut('files', { id, blob, name: track ? track.fileName : `${id}.audio`, type: blob.type || '', size: blob.size || 0, savedAt: Date.now(), copyVersion: 2 });
        state.localMemBlobs.delete(id);
        if (track) {
          track.blobStored = true;
          try { await idbPut('tracks', serializeLocalTrackForStorage(track)); } catch (_) {}
        }
        ok += 1;
      } catch (_) {
        ng += 1;
      }
    }
    renderLocalLibrary();
    refreshStorageEstimate();
    if (!ng) {
      if (dom.localQuotaWarning) dom.localQuotaWarning.classList.add('hidden');
      showToast(`💾 ${ok}曲の音源本体を保存しました（元のファイルを消しても残ります）`);
    } else {
      showToast(`⚠️ ${ng}曲はまだ保存できません。空き容量を増やしてから再度お試しください`);
    }
  }
  async function refreshStorageEstimate() {
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        state.localStorageUsage = est.usage || 0;
        state.localStorageQuota = est.quota || 0;
      }
    } catch (_) {}
    renderStorageStatus();
  }
  async function requestStoragePersistence() {
    try {
      if (!navigator.storage || !navigator.storage.persist) { state.localPersisted = false; renderStorageStatus(); return false; }
      let already = false;
      if (navigator.storage.persisted) { try { already = await navigator.storage.persisted(); } catch (_) {} }
      if (already) { state.localPersisted = true; renderStorageStatus(); return true; }
      let granted = false;
      try { granted = await navigator.storage.persist(); } catch (_) { granted = false; }
      state.localPersisted = Boolean(granted);
      renderStorageStatus();
      return state.localPersisted;
    } catch (_) {
      state.localPersisted = false;
      renderStorageStatus();
      return false;
    }
  }
  function renderStorageStatus() {
    const el = dom.localStorageStatus;
    if (!el) return;
    const persisted = state.localPersisted;
    let lockText;
    if (persisted === true) lockText = '🔒 永続保存: 保護済み（容量が逼迫してもブラウザに自動削除されません）';
    else if (persisted === false) lockText = '🔓 永続保存: 未保護（端末の空き容量が少ないとブラウザに自動削除される可能性があります）';
    else lockText = '🔎 永続保存: 確認中…';
    let capText = '';
    if (state.localStorageQuota > 0) {
      const free = Math.max(0, state.localStorageQuota - state.localStorageUsage);
      capText = ` ・ このアプリの使用量 ${formatBytes(state.localStorageUsage) || '0KB'} / 空き ${formatBytes(free) || '0KB'}`;
    }
    el.textContent = `${lockText}${capText}`;
    el.classList.toggle('warn', persisted === false);
    if (dom.localPersistBtn) dom.localPersistBtn.classList.toggle('hidden', persisted === true);
  }

  async function exportLocalLibraryBackup() {
    if (!state.localLibrary.length) {
      showToast('書き出すローカル音源がありません');
      return;
    }
    showToast('📦 バックアップファイルを作成中…');
    const parts = [];
    const manifest = { format: 'SGLB1', version: 1, app: 'SONIC GALAXY', exportedAt: Date.now(), tracks: [], files: [] };
    let offset = 0;
    for (const t of state.localLibrary) {
      let blob = null;
      let storedName = t.fileName || `${t.trackName}.audio`;
      try {
        const rec = await idbGet('files', t.id);
        if (rec && rec.blob) { blob = rec.blob; storedName = rec.name || storedName; }
      } catch (_) {}
      if (!blob) blob = state.localMemBlobs.get(t.id) || null;
      const meta = serializeLocalTrackForStorage(t);
      if (blob) {
        const idx = manifest.files.length;
        manifest.files.push({ index: idx, name: storedName, type: blob.type || mimeFromFileName(storedName), size: blob.size || 0, offset });
        parts.push(blob);
        offset += blob.size || 0;
        meta.blobIndex = idx;
      } else {
        meta.blobIndex = -1;
      }
      manifest.tracks.push(meta);
    }
    const manifestBytes = new TextEncoder().encode(JSON.stringify(manifest));
    const header = new Uint8Array(9);
    header.set([0x53, 0x47, 0x4c, 0x42, 0x31], 0); // "SGLB1"
    new DataView(header.buffer).setUint32(5, manifestBytes.byteLength, true);
    const outBlob = new Blob([header, manifestBytes, ...parts], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(outBlob);
    const a = document.createElement('a');
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    a.href = url;
    a.download = `sonic-galaxy-local-library-${stamp}.sglb`;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 10 * 60 * 1000);
    showToast(`📦 ローカル音源 ${manifest.tracks.length}曲（${formatBytes(outBlob.size) || '0KB'}）をバックアップ書き出ししました`);
  }

  async function importLocalLibraryBackup(file) {
    if (!file) return;
    try {
      if (file.size < 9) { showToast('⚠️ バックアップファイルが壊れています'); return; }
      const head = new Uint8Array(await file.slice(0, 9).arrayBuffer());
      if (String.fromCharCode(head[0], head[1], head[2], head[3], head[4]) !== 'SGLB1') {
        showToast('⚠️ このファイルはSONIC GALAXYのローカル音源バックアップ（.sglb）ではありません');
        return;
      }
      const manifestLen = new DataView(head.buffer).getUint32(5, true);
      const manifest = JSON.parse(new TextDecoder().decode(await file.slice(9, 9 + manifestLen).arrayBuffer()));
      const tracks = Array.isArray(manifest.tracks) ? manifest.tracks : [];
      const filesMeta = Array.isArray(manifest.files) ? manifest.files : [];
      if (!tracks.length) { showToast('⚠️ バックアップに曲が入っていません'); return; }
      const payloadStart = 9 + manifestLen;
      try { await openLocalDb(); state.localDbAvailable = true; } catch (_) { state.localDbAvailable = false; }
      if (state.localPersisted !== true) { try { await requestStoragePersistence(); } catch (_) {} }
      let restored = 0;
      let updated = 0;
      let missing = 0;
      const quotaFailed = [];
      for (let i = 0; i < tracks.length; i++) {
        const rec = tracks[i];
        if (!rec || !rec.id) continue;
        if (dom.localImportStatus) {
          dom.localImportStatus.classList.remove('hidden');
          dom.localImportStatus.textContent = `📥 バックアップを復元中 (${i + 1}/${tracks.length}) ${rec.trackName || ''}`;
        }
        const id = rec.id;
        const existing = state.localLibrary.find((t) => t.id === id) || null;
        const meta = filesMeta.find((f) => f.index === rec.blobIndex);
        let blob = null;
        if (meta && meta.size > 0) {
          try {
            // Read this entry's bytes into a fresh ArrayBuffer → independent Blob copy (no link to the backup file)
            const ab = await file.slice(payloadStart + meta.offset, payloadStart + meta.offset + meta.size).arrayBuffer();
            blob = new Blob([ab], { type: meta.type || mimeFromFileName(meta.name) || 'application/octet-stream' });
          } catch (_) { blob = null; }
        }
        const blobUrl = blob ? URL.createObjectURL(blob) : '';
        const track = Object.assign({}, rec, {
          source: 'local_file',
          localAudioId: id,
          previewUrl: blobUrl,
          blobStored: false,
          fileName: (meta && meta.name) || rec.fileName || `${rec.trackName || 'track'}.audio`,
          fileSize: blob ? blob.size : (rec.fileSize || 0),
          artwork: rec.artwork || generateLocalArtwork(rec.trackName, id),
          addedAt: existing ? existing.addedAt : (rec.addedAt || Date.now())
        });
        delete track.blobIndex;
        let stored = false;
        if (state.localDbAvailable && blob) {
          try {
            await idbPut('files', { id, blob, name: track.fileName, type: blob.type, size: blob.size, savedAt: Date.now(), copyVersion: 2 });
            stored = true;
          } catch (_) { stored = false; }
        }
        track.blobStored = stored;
        if (!stored && blob) { state.localMemBlobs.set(id, blob); quotaFailed.push(track.fileName); }
        if (!blob) missing += 1;
        if (state.localDbAvailable) { try { await idbPut('tracks', serializeLocalTrackForStorage(track)); } catch (_) {} }
        if (existing) {
          const oldUrl = state.localBlobUrls.get(id);
          if (oldUrl && oldUrl !== blobUrl) { try { URL.revokeObjectURL(oldUrl); } catch (_) {} }
          if (blobUrl) state.localBlobUrls.set(id, blobUrl);
          Object.assign(existing, track);
          updated += 1;
        } else {
          if (blobUrl) state.localBlobUrls.set(id, blobUrl);
          state.localLibrary.push(track);
          restored += 1;
        }
      }
      state.localLibrary.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
      renderLocalLibrary();
      renderLiveQueue();
      refreshStorageEstimate();
      if (dom.localImportStatus) {
        dom.localImportStatus.classList.remove('hidden');
        dom.localImportStatus.textContent = `✅ バックアップから ${restored + updated}曲を復元しました${missing ? `（${missing}曲は本体なし）` : ''}`;
      }
      if (quotaFailed.length) showLocalQuotaWarning(quotaFailed);
      else showToast(`📥 バックアップから ${restored + updated}曲を復元しました`);
      audioEngine.publishDebugState();
    } catch (_) {
      showToast('⚠️ バックアップの読み込みに失敗しました');
    }
  }

  async function importLocalFiles(fileList) {
    if (state.localImportBusy) {
      showToast('インポート中です。少しお待ちください');
      return;
    }
    const files = Array.from(fileList || []).filter(isAudioFile);
    if (!files.length) {
      showToast('対応する音源ファイルが見つかりませんでした（mp3 / m4a / opus / webm / flac 等）');
      return;
    }
    files.sort((a, b) => String(a.webkitRelativePath || a.name).localeCompare(String(b.webkitRelativePath || b.name), 'ja', { numeric: true }));

    state.localImportBusy = true;
    if (dom.localImportStatus) {
      dom.localImportStatus.classList.remove('hidden');
      dom.localImportStatus.textContent = `📥 インポート中 (0/${files.length})...`;
    }
    setLocalImportBusyUI(true);
    // Ask the browser to protect our stored audio from automatic eviction (best effort, never blocks the import)
    if (state.localPersisted !== true) { try { await requestStoragePersistence(); } catch (_) {} }

    let added = 0;
    let updated = 0;
    let failed = 0;
    const quotaFailedNames = [];
    try {
      try {
        await openLocalDb();
        state.localDbAvailable = true;
      } catch (_) {
        state.localDbAvailable = false;
      }

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (dom.localImportStatus) dom.localImportStatus.textContent = `📥 インポート中 (${i + 1}/${files.length}) ${file.name}`;
        try {
          const id = `local_${hashStr(`${file.name}|${file.size}|${file.lastModified || 0}`).toString(36)}`;
          const existing = state.localLibrary.find((t) => t.id === id) || null;

          // Read the whole file ONCE and build an independent in-memory copy (plain Blob) of the bytes.
          // The library never keeps a handle/reference to the original device file, so deleting the
          // original MP3/M4A etc. later does not affect anything stored in the app.
          let fullBuf = null;
          let copyBlob = null;
          try {
            fullBuf = await file.arrayBuffer();
            copyBlob = new Blob([fullBuf], { type: file.type || mimeFromFileName(file.name) || 'application/octet-stream' });
          } catch (_) {
            fullBuf = null;
            copyBlob = null;
          }

          let meta = {};
          try {
            if (fullBuf && fullBuf.byteLength > 0) {
              const headLen = Math.min(fullBuf.byteLength, 2 * 1024 * 1024);
              const headBuf = fullBuf.slice(0, headLen);
              const hb = new Uint8Array(headBuf);
              if (hb[0] === 0x49 && hb[1] === 0x44 && hb[2] === 0x33) {
                meta = parseId3v2Tags(headBuf);
              } else if (hb[0] === 0x66 && hb[1] === 0x4c && hb[2] === 0x61 && hb[3] === 0x43) {
                meta = parseFlacTags(headBuf);
              } else {
                meta = parseM4aTags(headBuf);
                if ((!meta.title || !meta.artist) && fullBuf.byteLength > headLen) {
                  const tailLen = Math.min(fullBuf.byteLength, 1536 * 1024);
                  const tailMeta = parseM4aTags(fullBuf.slice(fullBuf.byteLength - tailLen));
                  meta = {
                    title: meta.title || tailMeta.title,
                    artist: meta.artist || tailMeta.artist,
                    album: meta.album || tailMeta.album,
                    picture: meta.picture || tailMeta.picture,
                    lyrics: meta.lyrics || tailMeta.lyrics || ''
                  };
                }
              }
            }
          } catch (_) {}

          const cover = meta.picture ? await pictureToDataUrl(meta.picture) : '';
          const blobUrl = copyBlob ? URL.createObjectURL(copyBlob) : '';
          const keepArt = cover || (existing && existing.artwork && existing.artwork.startsWith('data:') ? existing.artwork : '');
          const track = buildLocalTrack(file, meta, id, keepArt, blobUrl);
          // 🌍 WORLD 1) hi-res / lossless detection: bit depth, sample rate, codec, lossless / hi-res label
          try {
            track.fileMeta = (typeof WORLD !== 'undefined' && WORLD && fullBuf && fullBuf.byteLength)
              ? WORLD.parseFormat(fullBuf, file.name, file.type || mimeFromFileName(file.name))
              : null;
          } catch (_) { track.fileMeta = null; }
          // Embedded lyrics (ID3 USLT / M4A ©lyr / FLAC LYRICS) are saved with the track for the lyric view
          if (meta.lyrics && String(meta.lyrics).trim()) {
            state.lyricsMap[id] = { lrc: String(meta.lyrics).trim(), source: 'embedded', name: file.name };
            try { saveLyricsMap(); } catch (_) {}
          }
          track.addedAt = existing ? existing.addedAt : Date.now();
          track.fileSize = copyBlob ? copyBlob.size : (file.size || 0);

          let stored = false;
          if (state.localDbAvailable && copyBlob) {
            try {
              await idbPut('files', { id, blob: copyBlob, name: file.name, type: copyBlob.type, size: copyBlob.size, savedAt: Date.now(), copyVersion: 2 });
              stored = true;
            } catch (_) {
              stored = false;
            }
          }
          track.blobStored = stored;
          if (!stored && copyBlob) {
            // Keep the copy in memory for this session so it still plays, and warn the user explicitly
            state.localMemBlobs.set(id, copyBlob);
            quotaFailedNames.push(file.name);
          }
          if (state.localDbAvailable) { try { await idbPut('tracks', serializeLocalTrackForStorage(track)); } catch (_) {} }

          try {
            const durSec = blobUrl ? await probeAudioDuration(blobUrl) : 0;
            if (durSec > 0) track.durationMs = Math.round(durSec * 1000);
          } catch (_) {}

          if (existing) {
            const oldUrl = state.localBlobUrls.get(id);
            if (oldUrl && oldUrl !== blobUrl) { try { URL.revokeObjectURL(oldUrl); } catch (_) {} }
            if (blobUrl) state.localBlobUrls.set(id, blobUrl); else state.localBlobUrls.delete(id);
            Object.assign(existing, track);
            updated += 1;
          } else {
            if (blobUrl) state.localBlobUrls.set(id, blobUrl);
            state.localLibrary.push(track);
            added += 1;
          }
        } catch (_) {
          failed += 1;
        }
      }
    } finally {
      state.localImportBusy = false;
      setLocalImportBusyUI(false);
    }

    state.localLibrary.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    renderLocalLibrary();
    renderLiveQueue();
    refreshStorageEstimate();
    const total = added + updated;
    const msg = `✅ ローカル音源 ${total}曲を端末内に保存しました（元のファイルを削除しても再生できます）${updated ? `（更新${updated}曲）` : ''}${quotaFailedNames.length ? ` ・ ⚠ 容量不足で${quotaFailedNames.length}曲の本体を保存できませんでした` : ''}${failed ? ` ・ ${failed}曲は読み込み失敗` : ''}`;
    if (dom.localImportStatus) {
      dom.localImportStatus.textContent = msg;
      dom.localImportStatus.classList.remove('hidden');
    }
    if (quotaFailedNames.length) showLocalQuotaWarning(quotaFailedNames);
    else showToast(`📂 ローカル音源 ${total}曲を保存しました（元のファイルを消しても残ります）`);
    audioEngine.publishDebugState();
  }

  async function ensureLocalTrackUrl(track) {
    if (!track) return '';
    const cached = state.localBlobUrls.get(track.id);
    if (cached) {
      track.previewUrl = cached;
      return cached;
    }
    // In-memory copy kept for this session when the IndexedDB save hit the storage quota
    const memBlob = state.localMemBlobs.get(track.id);
    if (memBlob) {
      const url = URL.createObjectURL(memBlob);
      state.localBlobUrls.set(track.id, url);
      track.previewUrl = url;
      return url;
    }
    // Always rebuild the Blob URL from the independent copy stored in IndexedDB.
    // The original device file is never needed again (it may already be deleted).
    try {
      const fileRec = await idbGet('files', track.localAudioId || track.id);
      if (fileRec && fileRec.blob) {
        const url = URL.createObjectURL(fileRec.blob);
        state.localBlobUrls.set(track.id, url);
        track.previewUrl = url;
        track.blobStored = true;
        return url;
      }
    } catch (_) {}
    if (track.previewUrl && track.previewUrl.startsWith('blob:')) return track.previewUrl;
    return '';
  }

  async function initLocalLibrary() {
    renderLocalLibrary();
    renderStorageStatus();
    try {
      await openLocalDb();
      state.localDbAvailable = true;
    } catch (_) {
      state.localDbAvailable = false;
      renderLocalLibrary();
      return;
    }
    let records = [];
    try { records = await idbGetAll('tracks'); } catch (_) { records = []; }
    records.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    const legacyRefs = [];
    for (const rec of records) {
      if (!rec || !rec.id) continue;
      const track = Object.assign({}, rec, { source: 'local_file', previewUrl: '', blobStored: Boolean(rec.blobStored) });
      if (track.blobStored) {
        try {
          const fileRec = await idbGet('files', rec.id);
          if (fileRec && fileRec.blob) {
            if (isLegacyFileReference(fileRec.blob)) legacyRefs.push({ rec, fileRec });
            // Fresh Blob URL generated from IndexedDB on every page load
            const url = URL.createObjectURL(fileRec.blob);
            state.localBlobUrls.set(rec.id, url);
            track.previewUrl = url;
          } else {
            track.blobStored = false;
          }
        } catch (_) {
          track.blobStored = false;
        }
      }
      if (!track.artwork) track.artwork = generateLocalArtwork(track.trackName, track.id);
      state.localLibrary.push(track);
    }
    renderLocalLibrary();
    renderLiveQueue();
    audioEngine.publishDebugState();
    // Ask the browser to protect stored audio from eviction, then show persisted state + usage/quota
    if (state.localDbAvailable) { try { await requestStoragePersistence(); } catch (_) {} }
    refreshStorageEstimate();
    // Background migration: older builds stored the browser's File reference; replace it with an independent Blob copy
    if (legacyRefs.length) migrateLegacyFileRefs(legacyRefs);
  }

  async function migrateLegacyFileRefs(list) {
    let migrated = 0;
    for (const item of list) {
      const rec = item.rec;
      const fileRec = item.fileRec;
      try {
        const buf = await fileRec.blob.arrayBuffer();
        const copy = new Blob([buf], { type: fileRec.type || fileRec.blob.type || mimeFromFileName(fileRec.name) || 'application/octet-stream' });
        await idbPut('files', Object.assign({}, fileRec, { blob: copy, type: copy.type, size: copy.size, savedAt: Date.now(), copyVersion: 2 }));
        const track = state.localLibrary.find((t) => t.id === rec.id);
        if (track) {
          const oldUrl = state.localBlobUrls.get(rec.id);
          if (oldUrl) { try { URL.revokeObjectURL(oldUrl); } catch (_) {} }
          const url = URL.createObjectURL(copy);
          state.localBlobUrls.set(rec.id, url);
          track.previewUrl = url;
          track.blobStored = true;
        }
        migrated += 1;
      } catch (_) {}
    }
    if (migrated > 0) {
      renderLocalLibrary();
      renderLiveQueue();
      refreshStorageEstimate();
    }
  }

  function renderLocalLibrary() {
    const list = state.localLibrary;
    const filterQuery = String(state.localLibraryFilter || '').trim();
    const filtered = filterQuery ? searchLocalTracks(filterQuery, list) : list;
    if (dom.localLibraryCount) dom.localLibraryCount.textContent = filterQuery ? `${filtered.length} / ${list.length}曲` : `${list.length}曲`;
    if (dom.localLibraryFilterCount) dom.localLibraryFilterCount.textContent = filterQuery ? `${filtered.length}件ヒット` : '';
    if (dom.localLibraryFilterInput && dom.localLibraryFilterInput.value !== state.localLibraryFilter) {
      dom.localLibraryFilterInput.value = state.localLibraryFilter;
    }
    if (dom.localLibraryFilterRow) dom.localLibraryFilterRow.classList.toggle('hidden', !list.length);
    if (dom.localLibraryToolbar) {
      const has = list.length > 0;
      [dom.localAddAllToQueueBtn, dom.localPlayAllBtn, dom.localGalaxyBtn, dom.localClearLibraryBtn, dom.localExportBackupBtn].forEach((b) => {
        if (b) b.disabled = !has;
      });
      if (dom.localConstellationBtn) dom.localConstellationBtn.disabled = list.length < 2;
      if (dom.localShuffleAllBtn) dom.localShuffleAllBtn.disabled = list.length < 2;
      if (dom.localShuffleFilteredBtn) dom.localShuffleFilteredBtn.disabled = !(filterQuery && filtered.length >= 2);
    }
    if (!dom.localLibraryList) return;
    if (!list.length) {
      dom.localLibraryList.innerHTML = `<p class="local-empty-hint">まだローカル音源がありません。「音源ファイルを選ぶ」から端末の MP3 / M4A などを選択してください。読み込んだ曲はこの端末内（IndexedDB）に保存され、次回起動時もそのまま使えます。</p>`;
      audioEngine.publishDebugState();
      return;
    }
    if (!filtered.length) {
      dom.localLibraryList.innerHTML = `<p class="local-empty-hint">🔍 「${escapeHtml(filterQuery)}」に一致するローカル音源はありません（全${list.length}曲）。曲名・アーティスト名・アルバム名の一部でも検索できます。</p>`;
      audioEngine.publishDebugState();
      return;
    }
    dom.localLibraryList.innerHTML = filtered.map((t) => {
      const active = state.currentTrack && state.currentTrack.id === t.id ? 'active' : '';
      const dur = t.durationMs ? formatTime(t.durationMs / 1000) : '';
      const sizeLabel = formatBytes(t.fileSize || 0);
      let badge;
      if (t.blobStored) badge = '<span class="badge-local" title="音源本体をアプリ内（IndexedDB）に保存済み。元のファイルを消しても再生できます">本体保存済み</span>';
      else if (t.previewUrl) badge = '<span class="badge-local warn" title="容量不足で本体を保存できていません。このセッション中のみ再生できます">⚠ 本体未保存</span>';
      else badge = '<span class="badge-local missing">要再選択</span>';
      const subBits = [t.artistName, dur, sizeLabel, t.collectionName && t.collectionName !== 'ローカルライブラリ' ? t.collectionName : ''].filter(Boolean).join(' ・ ');
      // 🌍 WORLD 1) hi-res / lossless badge on the local library row (bit depth · sample rate · lossless)
      const fmtBadge = (t.fileMeta && t.fileMeta.label)
        ? `<span class="badge-format${t.fileMeta.hiRes ? ' hires' : ''}" title="音源フォーマット（ビット深度・サンプルレート・ロスレス）">${escapeHtml(t.fileMeta.label)}</span>` : '';
      return `
        <div class="track-row ${active}" data-local-id="${escapeHtml(t.id)}">
          <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(t.trackName)}</div>
            <div class="track-row-sub${fmtBadge ? ' has-fmt' : ''}">${badge}${fmtBadge}<span>${escapeHtml(subBits)}</span></div>
          </div>
          <div class="track-row-btns">
            <button type="button" class="row-icon-btn play" data-local-play="${escapeHtml(t.id)}" title="フル再生">▶</button>
            <button type="button" class="row-icon-btn" data-local-add="${escapeHtml(t.id)}" title="LIVEセトリに追加">＋</button>
            <button type="button" class="row-icon-btn danger" data-local-del="${escapeHtml(t.id)}" title="ライブラリから削除">✕</button>
          </div>
        </div>
      `;
    }).join('');
    audioEngine.publishDebugState();
  }

  async function deleteLocalTrack(id) {
    const idx = state.localLibrary.findIndex((t) => t.id === id);
    if (idx < 0) return;
    const [track] = state.localLibrary.splice(idx, 1);
    const url = state.localBlobUrls.get(id);
    if (url) {
      try { URL.revokeObjectURL(url); } catch (_) {}
      state.localBlobUrls.delete(id);
    }
    state.localMemBlobs.delete(id);
    const qIdx = state.liveQueue.findIndex((t) => t.id === id);
    if (qIdx >= 0) {
      state.liveQueue.splice(qIdx, 1);
      if (state.liveQueueIndex > qIdx) state.liveQueueIndex -= 1;
      else if (state.liveQueueIndex === qIdx) state.liveQueueIndex = Math.min(qIdx, state.liveQueue.length - 1);
    }
    if (state.shuffleEnabled && Array.isArray(state.shuffleBase)) {
      const bIdx = state.shuffleBase.findIndex((t) => t && t.id === id);
      if (bIdx >= 0) state.shuffleBase.splice(bIdx, 1);
      state.shuffleSig = shuffleSignature(state.liveQueue);
    }
    if (state.localDbAvailable) {
      try { await idbDelete('files', id); } catch (_) {}
      try { await idbDelete('tracks', id); } catch (_) {}
    }
    renderLocalLibrary();
    renderLiveQueue();
    refreshStorageEstimate();
    showToast(`🗑 「${track.trackName}」をローカルライブラリから削除しました`);
    audioEngine.publishDebugState();
  }

  async function clearLocalLibrary() {
    if (!state.localLibrary.length) return;
    const count = state.localLibrary.length;
    state.localBlobUrls.forEach((url) => { try { URL.revokeObjectURL(url); } catch (_) {} });
    state.localBlobUrls.clear();
    state.localMemBlobs.clear();
    if (dom.localQuotaWarning) dom.localQuotaWarning.classList.add('hidden');
    state.localLibrary = [];
    state.liveQueue = state.liveQueue.filter((t) => t.source !== 'local_file');
    state.liveQueueIndex = Math.min(state.liveQueueIndex, state.liveQueue.length - 1);
    if (state.shuffleEnabled && Array.isArray(state.shuffleBase)) {
      state.shuffleBase = state.shuffleBase.filter((t) => t && t.source !== 'local_file');
      state.shuffleSig = shuffleSignature(state.liveQueue);
    }
    if (state.localDbAvailable) {
      try { await idbClear('files'); } catch (_) {}
      try { await idbClear('tracks'); } catch (_) {}
    }
    renderLocalLibrary();
    renderLiveQueue();
    refreshStorageEstimate();
    showToast(`🗑 ローカル音源 ${count}曲を削除しました`);
    audioEngine.publishDebugState();
  }

  function addLocalTracksToQueue(tracks, options = {}) {
    const list = (tracks || []).filter(Boolean);
    if (!list.length) {
      showToast('追加するローカル音源がありません');
      return;
    }
    if (options.replace || state.liveQueue.length === 0) {
      state.liveQueue = list.map((t) => { t.section = 'MAIN'; return t; });
      state.liveQueueTitle = options.title || `📂 ローカル音源ライブセトリ (${list.length}曲)`;
      state.liveQueueIndex = 0;
      state.shuffleEnabled = false;
      state.shuffleBase = null;
      state.shuffleSig = null;
      renderLiveQueue();
      showToast(`📂 ローカル音源 ${list.length}曲をLIVEセトリにセットしました！`);
      return;
    }
    const existing = new Set(state.liveQueue.map((t) => t.id));
    const fresh = list.filter((t) => !existing.has(t.id));
    if (!fresh.length) {
      showToast('選んだ曲はすでにLIVEセトリに入っています');
      return;
    }
    fresh.forEach((t) => { if (!t.section) t.section = 'MAIN'; state.liveQueue.push(t); });
    if (state.shuffleEnabled && Array.isArray(state.shuffleBase)) {
      fresh.forEach((t) => state.shuffleBase.push(t));
      state.shuffleSig = shuffleSignature(state.liveQueue);
    }
    renderLiveQueue();
    showToast(`📂 ローカル音源 ${fresh.length}曲をLIVEセトリに追加しました（全${state.liveQueue.length}曲）`);
  }

  function moveQueueItem(idx, delta) {
    const q = state.liveQueue;
    const to = idx + delta;
    if (idx < 0 || idx >= q.length || to < 0 || to >= q.length) return;
    const tmp = q[idx];
    q[idx] = q[to];
    q[to] = tmp;
    if (state.shuffleEnabled && Array.isArray(state.shuffleBase)) {
      const a = state.shuffleBase.indexOf(tmp);
      const b = state.shuffleBase.indexOf(q[idx]);
      if (a >= 0 && b >= 0) {
        state.shuffleBase[a] = state.shuffleBase[b];
        state.shuffleBase[b] = tmp;
      }
    }
    if (state.liveQueueIndex === idx) state.liveQueueIndex = to;
    else if (state.liveQueueIndex === to) state.liveQueueIndex = idx;
    renderLiveQueue();
  }

  function removeQueueItem(idx) {
    const q = state.liveQueue;
    if (idx < 0 || idx >= q.length) return;
    const [removed] = q.splice(idx, 1);
    if (state.liveQueueIndex > idx) state.liveQueueIndex -= 1;
    else if (state.liveQueueIndex === idx) state.liveQueueIndex = Math.min(idx, q.length - 1);
    if (state.shuffleEnabled && Array.isArray(state.shuffleBase)) {
      const bIdx = state.shuffleBase.findIndex((t) => t && removed && t.id === removed.id);
      if (bIdx >= 0) state.shuffleBase.splice(bIdx, 1);
      state.shuffleSig = shuffleSignature(state.liveQueue);
    }
    if (!q.length) state.liveQueueTitle = '銀河のおすすめセットリスト';
    renderLiveQueue();
    showToast(`セトリから「${removed.trackName}」を外しました`);
  }

  function rehydrateLocalTracks(tracks) {
    return (tracks || []).map((t) => {
      if (!t || t.source !== 'local_file') return t;
      const live = state.localLibrary.find((l) => l.id === t.id || (t.localAudioId && l.localAudioId === t.localAudioId) || (t.fileName && l.fileName === t.fileName));
      if (live) return Object.assign({}, t, live, { section: t.section || live.section || 'MAIN' });
      return Object.assign({}, t, { previewUrl: '' });
    });
  }

  function requestLocalReselect(trackId) {
    state.pendingLocalReselectId = trackId;
    if (dom.localImportStatus) {
      dom.localImportStatus.classList.remove('hidden');
      dom.localImportStatus.textContent = '🔁 再選択する音源ファイルを選んでください（同じファイル名を推奨）';
    }
    if (dom.localFileInput) {
      dom.localFileInput.value = '';
      dom.localFileInput.click();
    }
  }

  async function handleLocalFileInputChange(input) {
    const files = Array.from(input.files || []);
    input.value = '';
    if (!files.length) {
      state.pendingLocalReselectId = null;
      return;
    }
    if (state.pendingLocalReselectId) {
      const pendingId = state.pendingLocalReselectId;
      state.pendingLocalReselectId = null;
      const pendingTrack = state.localLibrary.find((t) => t.id === pendingId);
      if (pendingTrack) {
        const match = files.find((f) => f.name === pendingTrack.fileName) || files[0];
        if (match && isAudioFile(match)) {
          try {
            await openLocalDb();
            // Store an independent Blob copy of the bytes (not the browser's File reference)
            const relinkBuf = await match.arrayBuffer();
            const relinkBlob = new Blob([relinkBuf], { type: match.type || mimeFromFileName(match.name) || 'application/octet-stream' });
            await idbPut('files', { id: pendingTrack.id, blob: relinkBlob, name: match.name, type: relinkBlob.type, size: relinkBlob.size, savedAt: Date.now(), copyVersion: 2 });
            const url = URL.createObjectURL(relinkBlob);
            const old = state.localBlobUrls.get(pendingTrack.id);
            if (old) { try { URL.revokeObjectURL(old); } catch (_) {} }
            state.localBlobUrls.set(pendingTrack.id, url);
            pendingTrack.previewUrl = url;
            pendingTrack.blobStored = true;
            pendingTrack.fileName = match.name;
            pendingTrack.fileSize = match.size || 0;
            try { await idbPut('tracks', serializeLocalTrackForStorage(pendingTrack)); } catch (_) {}
            const durSec = await probeAudioDuration(url);
            if (durSec > 0) pendingTrack.durationMs = Math.round(durSec * 1000);
            renderLocalLibrary();
            renderLiveQueue();
            refreshStorageEstimate();
            showToast(`🔁 「${pendingTrack.trackName}」の音源を再リンクして保存しました（元のファイルを消しても残ります）`);
            return;
          } catch (_) {}
        }
      }
    }
    await importLocalFiles(files);
  }

  function playLocalLibraryFromStart() {
    if (!state.localLibrary.length) return;
    addLocalTracksToQueue(state.localLibrary, { replace: true, title: `📂 ローカル音源ライブセトリ (${state.localLibrary.length}曲)` });
    switchTab('live');
    playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
  }

  function startLocalConstellationMedley() {
    if (state.localLibrary.length < 2) {
      showToast('星座メドレーには2曲以上必要です');
      return;
    }
    state.constellation = [...state.localLibrary];
    state.mode = 'draw';
    if (dom.modeDrawBtn) dom.modeDrawBtn.classList.add('active');
    if (dom.modeTraceBtn) dom.modeTraceBtn.classList.remove('active');
    renderConstellationPanel();
    startConstellationMedley();
    switchTab('live');
  }

  function showLocalLibraryOnGalaxy() {
    if (!state.localLibrary.length) return;
    dom.universeChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    state.universeKey = 'local_library';
    setGalaxyTracks([...state.localLibrary], `📂 ローカル音源ライブラリ（${state.localLibrary.length}曲）`, { replaceQueue: false });
    switchTab('galaxy');
    showToast('📂 ローカル音源を感情マップに展開しました');
  }

  function bindSeekBar(barEl) {
    if (!barEl) return;
    let dragging = false;
    const applySeek = (e) => {
      const rect = barEl.getBoundingClientRect();
      if (!rect.width) return;
      const pct = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const el = audioEngine.activeEl();
      const fallbackDur = state.currentTrack && state.currentTrack.durationMs ? state.currentTrack.durationMs / 1000 : 0;
      const dur = el && isFinite(el.duration) && el.duration > 0 ? el.duration : fallbackDur;
      if (!dur) return;
      dom.stageProgressFill.style.width = `${pct * 100}%`;
      if (dom.stageProgressThumb) dom.stageProgressThumb.style.left = `${pct * 100}%`;
      dom.stageTimeCur.textContent = formatTime(pct * dur);
      audioEngine.seekTo(pct * dur);
    };
    barEl.addEventListener('pointerdown', (e) => {
      if (!state.currentTrack) return;
      dragging = true;
      try { barEl.setPointerCapture(e.pointerId); } catch (_) {}
      applySeek(e);
      e.preventDefault();
    });
    barEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      applySeek(e);
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      applySeek(e);
    };
    barEl.addEventListener('pointerup', end);
    barEl.addEventListener('pointercancel', () => { dragging = false; });
  }

  // -----------------------------
  // Playback & Queue Management
  // -----------------------------
  async function playTrack(track, options = {}) {
    if (!track) return false;
    const {
      fromMedley = false,
      fromQueue = false,
      autoAdvanceOnMissing = false,
      skipAttempts = 0,
      seamless = false,
      crossfadeIn = false
    } = options;
    const seq = ++state.playSeq;
    if (!fromMedley) {
      state.isMedleyPlaying = false;
    }

    state.currentTrack = track;
    // 🎤 2026-12-31: 曲が変わったら声帯域ゲートをリセット（前の曲の比率・リフトを持ち越さない）。
    try { if (audioEngine && typeof audioEngine.resetVocalGate === 'function') audioEngine.resetVocalGate(); } catch (_) {}
    state.selectedTrack = track;
    state.xfTriggered = false;
    // LIVE MAX: today's show log (afterglow recap)
    try {
      state.sessionLog.tracksPlayed.push({ name: track.trackName, artist: track.artistName, at: Date.now() });
      if (state.sessionLog.tracksPlayed.length > 200) state.sessionLog.tracksPlayed.shift();
    } catch (_) {}
    hydrateTrackFromCache(track);

    // Local device track: resolve its Blob URL from IndexedDB if not yet attached (e.g. after reload or quota fallback)
    if (track.source === 'local_file' && !track.previewUrl) {
      const localUrl = await ensureLocalTrackUrl(track);
      if (seq !== state.playSeq) return false;
      if (!localUrl) {
        showToast(`「${track.trackName}」の音源ファイルが見つかりません。ローカルライブラリで再選択してください`);
        if (autoAdvanceOnMissing) {
          if (fromMedley && state.isMedleyPlaying && skipAttempts < state.constellation.length) {
            advanceConstellationMedley(skipAttempts + 1);
            return false;
          }
          if (fromQueue && state.autoRelay && state.liveQueue.length > 1 && skipAttempts + 1 < state.liveQueue.length) {
            playNextInQueue({ auto: true, skipAttempts: skipAttempts + 1 });
            return false;
          }
        }
        audioEngine.pause();
        return false;
      }
    }

    if (!fromQueue) {
      const idx = state.liveQueue.findIndex((t) => t.id === track.id);
      if (idx >= 0) {
        state.liveQueueIndex = idx;
      } else if (state.tracks.length > 0) {
        if (state.liveQueue.length === 0) {
          state.liveQueue = state.tracks.slice(0, 20);
          state.liveQueueTitle = '現在の銀河セットリスト';
        }
        const idx2 = state.liveQueue.findIndex((t) => t.id === track.id);
        state.liveQueueIndex = idx2 >= 0 ? idx2 : 0;
      }
    }

    // Kick off 4-track lookahead pre-resolver immediately so future 'ended' transitions stay synchronous
    if (fromMedley) {
      prefetchUpcomingYtTracks(state.constellation, state.medleyIndex, 4);
    } else if (state.liveQueue.length > 1) {
      prefetchUpcomingYtTracks(state.liveQueue, state.liveQueueIndex, 4);
    }

    // 🎼 SONG MATCH: kick off per-song tonal analysis (async; applies as soon as the decode finishes)
    scheduleSongAnalysis(track);
    // 🥁 BPM analysis for auto-DJ + tempo readout, and lyrics (LRC / embedded tags) for the lyric view
    try { scheduleBpmAnalysis(track); } catch (_) {}
    try { prepareLyricsForTrack(track); } catch (_) {}
    // 🤖 曲別フルオート: switch this song's own auto settings in immediately (re-tuned when analysis finishes)
    try { applySongFullAuto(track, { reason: 'track' }); } catch (_) {}
    try { fullAutoOnPlaybackStart(); } catch (_) {}

    // FAST SYNCHRONOUS PATH: when previewUrl is already known (iTunes track or prefetched/cached YT track),
    // invoke audio.src = url; audio.play() synchronously BEFORE any await so screen-off 'ended' never stalls.
    if (track.previewUrl) {
      const playPromise = (crossfadeIn && state.crossfadeEnabled)
        ? audioEngine.crossfadePlayUrl(track.previewUrl, state.crossfadeSec)
        : audioEngine.playUrl(track.previewUrl, { seamless });
      if (!state.isDocumentHidden) {
        updateSpotlight(track);
        syncPlayerUI();
        renderLiveQueue();
      } else {
        updateMediaSession();
      }
      const ok = await playPromise;
      if (seq !== state.playSeq) return false;
      if (!state.isDocumentHidden) syncPlayerUI();
      return ok;
    }

    // ASYNC FALLBACK PATH: previewUrl not yet resolved; keep silent keep-alive & MediaSession 'playing'
    audioEngine.isTransitioning = true;
    audioEngine.startKeepAlive();
    state.isPlaying = true;
    updateMediaSession();

    if (!state.isDocumentHidden) {
      updateSpotlight(track);
      syncPlayerUI();
      renderLiveQueue();
    }

    // Lazy iTunes preview matching for imported YouTube Music Favorites tracks
    if (!track.previewUrl && track.source === 'yt_favorites' && track.itunesMatchState !== 'none') {
      if (!state.isDocumentHidden) {
        dom.stageTrackArtist.textContent = `${track.artistName} ・ 🔍 試聴音源を確認中...`;
      }
      await lazyResolveYtTrackPreview(track);
      if (seq !== state.playSeq) return false;
      if (!state.isDocumentHidden) {
        updateSpotlight(track);
        syncPlayerUI();
        renderLiveQueue();
        if (state.activeTab === 'galaxy') renderNearbyList();
      }
    }

    if (!track.previewUrl) {
      const links = buildExternalLinks(track);
      if (autoAdvanceOnMissing) {
        if (fromMedley && state.isMedleyPlaying && skipAttempts < state.constellation.length) {
          showToast(`⏭️ 試聴未対応の「${track.trackName}」をスキップして次へ`);
          advanceConstellationMedley(skipAttempts + 1);
          return false;
        }
        if (fromQueue && state.autoRelay && state.liveQueue.length > 1 && skipAttempts + 1 < state.liveQueue.length) {
          showToast(`⏭️ 試聴未対応の「${track.trackName}」をスキップ（YT Musicで直接再生可）`);
          playNextInQueue({ auto: true, skipAttempts: skipAttempts + 1 });
          return false;
        }
      }
      audioEngine.pause();
      showToast(
        links.isDirect
          ? 'アプリ内試聴を利用できません。「YT Musicで直接再生」から聴けます'
          : 'この曲はアプリ内試聴音源がありません（YT Music等の検索リンクをご利用ください）'
      );
      return false;
    }

    const ok = await audioEngine.playUrl(track.previewUrl, { seamless: false });
    if (seq !== state.playSeq) return false;
    if (!state.isDocumentHidden) syncPlayerUI();
    return ok;
  }

  function playNextInQueue(options = {}) {
    const { auto = false, skipAttempts = 0, forcedIdx = null, crossfade = false } = options;
    if (!state.liveQueue.length) return false;
    if (skipAttempts >= state.liveQueue.length) {
      showToast('キュー内にアプリ内試聴できる曲がありません（各曲のYT Musicリンクから直接再生できます）');
      return false;
    }
    const len = state.liveQueue.length;
    const prevIdx = state.liveQueueIndex;
    const prevTrack = prevIdx >= 0 ? state.liveQueue[prevIdx] : null;
    // Candidate order: explicit jump -> BPM auto-DJ pick (auto only) -> plain sequential order
    const candIdxs = [];
    if (forcedIdx != null && forcedIdx >= 0 && forcedIdx < len && forcedIdx !== prevIdx) {
      candIdxs.push(forcedIdx);
    } else {
      let bpmPick = null;
      if (auto && state.bpmAutoDjEnabled) {
        try { bpmPick = chooseBpmNextIndex(prevIdx); } catch (_) { bpmPick = null; }
      }
      if (bpmPick != null && bpmPick >= 0 && bpmPick < len && bpmPick !== prevIdx) candIdxs.push(bpmPick);
      for (let step = 1; step <= len; step++) {
        const rawIdx = prevIdx + step;
        // When auto-relay finishes the final track of the setlist, trigger LIVE FINALE & offer memorial ticket PNG
        if (auto && prevIdx >= 0 && rawIdx >= len) break;
        const nextIdx = ((rawIdx % len) + len) % len;
        if (!candIdxs.includes(nextIdx)) candIdxs.push(nextIdx);
      }
    }
    let skipped = 0;
    for (const nextIdx of candIdxs) {
      const cand = state.liveQueue[nextIdx];
      if (!cand) { skipped += 1; continue; }
      hydrateTrackFromCache(cand);
      const canTry = Boolean(cand.previewUrl) || cand.source === 'local_file' || (cand.source === 'yt_favorites' && cand.itunesMatchState !== 'none');
      if (canTry) {
        state.liveQueueIndex = nextIdx;
        const enteringEncore = Boolean(prevTrack && prevTrack.section !== 'ENCORE' && cand.section === 'ENCORE');
        const doXf = Boolean((crossfade || auto) && state.crossfadeEnabled && len > 1 && !enteringEncore && !state.isMedleyPlaying);
        // Non-blocking LIVE inter-track applause / ENCORE call (never delays synchronous el.play())
        if (auto && state.liveStagingEnabled) {
          if (enteringEncore) {
            triggerEncoreStaging(cand);
          } else if (prevTrack && !doXf) {
            triggerInterTrackApplause();
          }
        }
        playTrack(cand, {
          fromQueue: true,
          autoAdvanceOnMissing: auto || state.autoRelay,
          skipAttempts: skipAttempts + skipped,
          seamless: auto,
          crossfadeIn: doXf
        });
        return true;
      }
      skipped += 1;
    }
    // When auto-relay finishes the final track of the setlist, trigger LIVE FINALE & offer memorial ticket PNG
    if (auto && prevIdx >= 0 && forcedIdx == null) {
      audioEngine.pause();
      handleLiveFinale(state.liveQueueTitle, state.liveQueue);
      return false;
    }
    showToast('次の曲にアプリ内試聴音源がありません（YT Musicリンクから直接再生できます）');
    return false;
  }

  // -----------------------------
  // 🔀 Queue Shuffle Play (Fisher-Yates)
  //   ON : keeps the current track in place, shuffles everything after it (already-played songs stay put,
  //        so a full pass plays every song exactly once), next/prev/Media Session follow the new order.
  //   OFF: restores the original queue order and jumps the pointer back to the current song.
  // -----------------------------
  function fisherYatesShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function shuffleSignature(queue) {
    return (queue || []).map((t) => (t && t.id != null ? String(t.id) : '')).sort().join('|');
  }

  function updateShuffleUI() {
    const on = !!state.shuffleEnabled;
    const setPill = (btn, onLabel, offLabel) => {
      if (!btn) return;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      if (onLabel && offLabel) btn.textContent = on ? onLabel : offLabel;
    };
    setPill(dom.queueShuffleBtn, '🔀 シャッフル ON', '🔀 シャッフル');
    setPill(dom.stageShuffleBtn, null, null);
    if (dom.stageShuffleBtn) {
      dom.stageShuffleBtn.title = on ? 'シャッフル再生中（タップで元の順番に戻す）' : 'シャッフル再生（残りの曲をランダムに並べ替え）';
    }
    setPill(dom.miniShuffleBtn, null, null);
    if (dom.miniShuffleBtn) {
      dom.miniShuffleBtn.title = on ? 'シャッフル再生中（タップで元の順番に戻す）' : 'シャッフル再生';
    }
    if (dom.stageShuffleBadge) dom.stageShuffleBadge.classList.toggle('hidden', !on);
  }

  // If the queue was replaced wholesale by another feature, shuffle quietly turns itself off.
  function syncShuffleWithQueue() {
    if (state.shuffleEnabled && state.shuffleSig !== shuffleSignature(state.liveQueue)) {
      state.shuffleEnabled = false;
      state.shuffleBase = null;
      state.shuffleSig = null;
    }
    updateShuffleUI();
  }

  function enableShuffle(options = {}) {
    const q = state.liveQueue;
    if (q.length < 2) {
      showToast('シャッフルするには曲が2曲以上必要です');
      return false;
    }
    // A constellation medley has its own fixed path: keep the drawing, but play the rest of the queue shuffled.
    if (state.isMedleyPlaying) {
      state.isMedleyPlaying = false;
      state.medleyIndex = -1;
      try { renderConstellationPanel(); } catch (_) {}
    }
    const cur = state.liveQueueIndex >= 0 && state.liveQueueIndex < q.length ? state.liveQueueIndex : -1;
    const curTrack = cur >= 0 ? q[cur] : (state.currentTrack || null);
    let played = cur >= 0 ? q.slice(0, cur + 1) : [];
    let remaining = cur >= 0 ? q.slice(cur + 1) : q.slice();
    // Already at the end of the queue: start a fresh shuffled pass with the current song first.
    if (cur >= 0 && remaining.length === 0 && q.length > 1) {
      played = [q[cur]];
      remaining = q.filter((_, i) => i !== cur);
    }
    fisherYatesShuffle(remaining);
    // Never let the song that just played be the very next one.
    const lastId = curTrack && curTrack.id;
    if (remaining.length > 1 && lastId != null && remaining[0] && remaining[0].id === lastId) {
      const j = remaining.findIndex((t, i) => i > 0 && t && t.id !== lastId);
      if (j > 0) {
        const tmp = remaining[0];
        remaining[0] = remaining[j];
        remaining[j] = tmp;
      }
    }
    state.shuffleBase = q.slice();
    state.shuffleSig = shuffleSignature(q);
    state.liveQueue = [...played, ...remaining];
    state.liveQueueIndex = cur;
    state.shuffleEnabled = true;
    if (state.liveQueue.length > 1) {
      try { prefetchUpcomingYtTracks(state.liveQueue, state.liveQueueIndex, 4); } catch (_) {}
    }
    renderLiveQueue();
    if (!options.silent) {
      const upcoming = state.liveQueueIndex + 1 < state.liveQueue.length ? `次は「${state.liveQueue[state.liveQueueIndex + 1].trackName}」` : '全曲一巡で終演';
      showToast(`🔀 シャッフルON：残り${Math.max(remaining.length, 0)}曲を並べ替えました（${upcoming}）`);
    }
    audioEngine.publishDebugState();
    return true;
  }

  function disableShuffle(options = {}) {
    if (!state.shuffleEnabled) return false;
    const base = state.shuffleBase;
    const curId = state.currentTrack ? state.currentTrack.id : null;
    state.shuffleEnabled = false;
    state.shuffleBase = null;
    state.shuffleSig = null;
    if (Array.isArray(base) && base.length) {
      state.liveQueue = base.slice();
      const idx = curId != null ? state.liveQueue.findIndex((t) => t && t.id === curId) : -1;
      state.liveQueueIndex = idx >= 0 ? idx : Math.min(Math.max(state.liveQueueIndex, 0), state.liveQueue.length - 1);
    }
    renderLiveQueue();
    if (!options.silent) showToast('🔀 シャッフルOFF：元の順番に戻しました');
    audioEngine.publishDebugState();
    return true;
  }

  function toggleShuffle(force) {
    const want = typeof force === 'boolean' ? force : !state.shuffleEnabled;
    if (want === !!state.shuffleEnabled) return state.shuffleEnabled;
    if (want) enableShuffle();
    else disableShuffle();
    return state.shuffleEnabled;
  }

  // Full random start for a given list (e.g. local library "shuffle all" / "shuffle filtered").
  function playListShuffled(list, title) {
    const tracks = (list || []).filter(Boolean);
    if (!tracks.length) {
      showToast('シャッフル再生できる曲がありません');
      return false;
    }
    if (tracks.length < 2) {
      // A single track: just play it normally (shuffle stays off).
      addLocalTracksToQueue(tracks, { replace: true, title });
      switchTab('live');
      playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
      return true;
    }
    const base = tracks.slice();
    const order = fisherYatesShuffle(tracks.slice());
    // Don't open with the song that is playing right now when we can avoid it.
    const curId = state.currentTrack ? state.currentTrack.id : null;
    if (curId != null && order.length > 1 && order[0] && order[0].id === curId) {
      const j = order.findIndex((t, i) => i > 0 && t && t.id !== curId);
      if (j > 0) {
        const tmp = order[0];
        order[0] = order[j];
        order[j] = tmp;
      }
    }
    state.isMedleyPlaying = false;
    state.medleyIndex = -1;
    state.liveQueue = order.map((t) => { if (!t.section) t.section = 'MAIN'; return t; });
    state.liveQueueTitle = title || `🔀 シャッフル (${order.length}曲)`;
    state.liveQueueIndex = 0;
    state.shuffleBase = base;
    state.shuffleSig = shuffleSignature(base);
    state.shuffleEnabled = true;
    renderLiveQueue();
    switchTab('live');
    playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
    showToast(`🔀 ${order.length}曲をシャッフルで開演！（全曲を一巡します）`);
    audioEngine.publishDebugState();
    return true;
  }

  function playPrevInQueue() {
    if (!state.liveQueue.length) return;
    for (let step = 1; step < state.liveQueue.length; step++) {
      const prevIdx = (state.liveQueueIndex - step + state.liveQueue.length) % state.liveQueue.length;
      const cand = state.liveQueue[prevIdx];
      const canTry = Boolean(cand.previewUrl) || cand.source === 'local_file' || (cand.source === 'yt_favorites' && cand.itunesMatchState !== 'none');
      if (canTry) {
        state.liveQueueIndex = prevIdx;
        playTrack(cand, { fromQueue: true, autoAdvanceOnMissing: false });
        return;
      }
    }
    showToast('前の曲にアプリ内試聴音源がありません（YT Musicリンクから直接再生できます）');
  }

  function startConstellationMedley() {
    if (state.constellation.length < 2) {
      showToast('星を2曲以上なぞって星座を作ってください ✨');
      return;
    }
    state.isMedleyPlaying = true;
    state.medleyIndex = 0;
    state.cometProgress = 0;
    state.liveQueue = [...state.constellation];
    state.liveQueueTitle = `✨ 星座メドレー (${state.constellation.length}曲)`;
    state.liveQueueIndex = 0;
    renderConstellationPanel();
    prefetchUpcomingYtTracks(state.constellation, -1, 4);
    playTrack(state.constellation[0], { fromMedley: true, fromQueue: true, autoAdvanceOnMissing: true, skipAttempts: 0 });
    showToast('✨ 星座メドレー開幕！（試聴音源の終了後に次の曲へ）');
  }

  function advanceConstellationMedley(skipAttempts = 0) {
    if (!state.isMedleyPlaying || !state.constellation.length) return;
    const next = state.medleyIndex + 1;
    if (next >= state.constellation.length || skipAttempts >= state.constellation.length) {
      state.isMedleyPlaying = false;
      state.medleyIndex = -1;
      audioEngine.pause();
      renderConstellationPanel();
      showToast('✨ 星座メドレー完結！ライブセトリに保存できます');
      handleLiveFinale(state.liveQueueTitle, state.constellation);
      return;
    }
    if (state.liveStagingEnabled) {
      triggerInterTrackApplause();
    }
    state.medleyIndex = next;
    state.liveQueueIndex = next;
    state.cometProgress = 0;
    renderConstellationPanel();
    playTrack(state.constellation[next], {
      fromMedley: true,
      fromQueue: true,
      autoAdvanceOnMissing: true,
      skipAttempts,
      seamless: true
    });
  }

  function syncPlayerUI() {
    const t = state.currentTrack;
    const playIcon = state.isPlaying ? '⏸' : '▶';

    dom.stagePlayBtn.textContent = playIcon;
    dom.miniPlayBtn.textContent = playIcon;

    if (t) {
      dom.stageArt.src = t.artwork || 'favicon.svg';
      dom.stageTrackTitle.textContent = t.trackName;
      const ytHint = t.source === 'yt_favorites'
        ? (t.itunesMatchState === 'none' ? ' ・ 試聴未対応（YT直接再生）' : t.itunesMatchState === 'matching' ? ' ・ 試聴確認中' : '')
        : '';
      const localHint = t.source === 'local_file' ? ' ・ フル尺' : '';
      // 🎙️ LIVE音源モード: show clearly that this track is treated as a live recording (reverb pulled back)
      const liveHint = isLiveSourceTrack(t) ? ' ・ 🎙️ LIVE音源' : '';
      dom.stageTrackArtist.textContent = `${t.artistName} ・ ${t.year ? `${t.year}年` : 'ローカル音源'} ・ ${t.moodLabel}${ytHint}${localHint}${liveHint}`;
      const links = buildExternalLinks(t);
      dom.stageYtMusicBtn.href = links.ytMusic;
      dom.stageYtMusicBtn.textContent = links.isDirect ? 'YT Musicで直接再生 ↗' : 'YT Musicで検索 ↗';

      dom.miniArt.src = t.artwork || 'favicon.svg';
      dom.miniTitle.textContent = t.trackName;
      const vLabel = state.dspBypass ? '🎧 原音フラット' : (VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).name;
      dom.miniArtist.textContent = `${t.artistName} ・ ${vLabel}${liveHint}`;

      if (state.activeTab !== 'live') {
        dom.miniPlayer.classList.remove('hidden');
      } else {
        dom.miniPlayer.classList.add('hidden');
      }

      dom.spotPlayBtn.textContent = getSpotPlayLabel(state.selectedTrack);
    } else {
      dom.miniPlayer.classList.add('hidden');
    }

    dom.playConstellationBtn.textContent = state.isMedleyPlaying
      ? `✨ リレー中 (${state.medleyIndex + 1}/${state.constellation.length})`
      : '▶ 星座メドレー再生';

    if (dom.dpPlayBtn) dom.dpPlayBtn.textContent = playIcon;
    if (dom.dpTrackTitle) dom.dpTrackTitle.textContent = t ? t.trackName : '曲を選んでライブ再生';
    if (dom.dpTrackArtist) dom.dpTrackArtist.textContent = t ? `${t.artistName} ・ ${t.year ? `${t.year}年` : 'ローカル音源'}` : 'SONIC GALAXY';
    if (dom.dpVenueBadge) {
      dom.dpVenueBadge.textContent = state.bgSafeMode
        ? '🔋 画面オフ安定'
        : (VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).name;
    }
    try { updateLiveSourceUI(); } catch (_) {}
  }

  // -----------------------------
  // Data Loading (Universes, Global Search, Artist Catalog)
  // -----------------------------
  let galaxyRequestSeq = 0;
  function setLoader(visible, text = '銀河の星々を召喚中...') {
    dom.galaxyLoaderText.textContent = text;
    dom.galaxyLoader.classList.toggle('hidden', !visible);
  }

  function setGalaxyTracks(tracks, labelText, options = {}) {
    state.tracks = tracks;
    state.collisionMode = Boolean(options.collisionMode);
    if (!options.keepConstellation) {
      state.constellation = [];
      state.isMedleyPlaying = false;
      state.medleyIndex = -1;
    }

    // Calibrate Era Time-Warp Slider to loaded tracks
    const years = tracks.map((t) => t.year).filter((y) => typeof y === 'number' && isFinite(y) && y >= 1900);
    const minY = years.length ? Math.min(...years) : 1995;
    const maxY = years.length ? Math.max(...years) : 2026;
    state.eraMin = minY;
    state.eraMax = Math.max(minY + 1, maxY);
    state.eraYear = state.eraMax;
    state.eraActive = false;
    stopEraAutoWarp();

    dom.eraSlider.min = state.eraMin;
    dom.eraSlider.max = state.eraMax;
    dom.eraSlider.value = state.eraYear;
    dom.eraMinLabel.textContent = state.eraMin;
    dom.eraMaxLabel.textContent = state.eraMax;
    updateEraUI();

    dom.starCountBadge.textContent = `${tracks.length}曲を星図に展開`;
    dom.galaxyHud.textContent = labelText || `✨ ${tracks.length}曲の銀河を展開中 — 指でなぞって発見`;

    if (tracks.length > 0) {
      state.selectedTrack = tracks[0];
      updateSpotlight(tracks[0]);
      if (!state.liveQueue.length || options.replaceQueue) {
        state.liveQueue = tracks.slice(0, 20);
        state.liveQueueTitle = options.queueTitle || `${labelText || '銀河'} セトリ`;
        state.liveQueueIndex = 0;
        renderLiveQueue();
        prefetchUpcomingYtTracks(state.liveQueue, -1, 4);
      }
    }

    renderConstellationPanel();
    renderNearbyList();
  }

  async function loadUniverse(key) {
    const requestSeq = ++galaxyRequestSeq;
    if (key === 'yt_favorites') {
      setLoader(false);
      state.universeKey = key;
      state.expandCandidate = null;
      dom.artistExpandBanner.classList.add('hidden');
      dom.universeChips.querySelectorAll('.chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.universe === key);
      });
      const favTracks = getYtFavoritesTracks();
      if (!favTracks.length) {
        showToast('お気に入りプレイリストデータが見つかりません');
        return;
      }
      const initial20 = buildFavorites20Setlist(false);
      setGalaxyTracks(favTracks, `💖 お気に入り (YT Music・全${favTracks.length}曲)`, {
        replaceQueue: false
      });
      if (!state.isPlaying) {
        state.liveQueue = initial20;
        state.liveQueueTitle = `💖 お気に入り20曲ライブセトリ（全${favTracks.length}曲から編成）`;
        state.liveQueueIndex = 0;
        renderLiveQueue();
        prefetchUpcomingYtTracks(state.liveQueue, -1, 5);
      }
      showToast(`💖 YT Music「お気に入り」全${favTracks.length}曲を感情マップに展開しました！`);
      return;
    }

    const uni = UNIVERSES[key] || UNIVERSES.allstar;
    state.universeKey = key;
    state.expandCandidate = null;
    dom.artistExpandBanner.classList.add('hidden');

    // Update chip UI
    dom.universeChips.querySelectorAll('.chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.universe === key);
    });

    setLoader(true, `${uni.label}をリアルタイム生成中...`);
    try {
      const results = await Promise.allSettled(
        uni.queries.map((q) => fetchItunesSearch(q, uni.perQuery))
      );
      if (requestSeq !== galaxyRequestSeq) return;
      const allRaw = [];
      for (const r of results) {
        if (r.status === 'fulfilled') allRaw.push(...r.value);
      }
      const normalized = deduplicateTracks(allRaw.map((raw) => normalizeTrack(raw)));
      setGalaxyTracks(normalized, `🌌 ${uni.label}（${normalized.length}曲）`, {
        replaceQueue: !state.isPlaying,
        queueTitle: `🌌 ${uni.label}`
      });
    } catch (_) {
      if (requestSeq === galaxyRequestSeq) showToast('曲の読み込みに失敗しました。もう一度お試しください');
    } finally {
      if (requestSeq === galaxyRequestSeq) setLoader(false);
    }
  }

  async function performGlobalSearch(query) {
    const q = query.trim();
    if (!q) return;
    const requestSeq = ++galaxyRequestSeq;

    switchTab('galaxy');
    dom.universeChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    // Local device library hits (instant, full-length playable)
    const localHits = searchLocalTracks(q);
    setLoader(true, localHits.length
      ? `「${q}」を検索中...（ローカル音源 ${localHits.length}曲ヒット）`
      : `「${q}」の星々を全曲検索中...`);

    let itunesTracks = [];
    let netError = false;
    try {
      const raw = await fetchItunesSearch(q, 80);
      itunesTracks = deduplicateTracks(raw.map((r) => normalizeTrack(r)));
    } catch (_) {
      netError = true;
    }
    if (requestSeq !== galaxyRequestSeq) return;

    const localIds = new Set(localHits.map((t) => t.id));
    const tracks = [...localHits, ...itunesTracks.filter((t) => !localIds.has(t.id))];
    state.lastSearch = { query: q, localHits: localHits.length, itunesHits: itunesTracks.length, total: tracks.length, netError };
    audioEngine.publishDebugState();

    if (!tracks.length) {
      showToast(netError
        ? `「${q}」はローカル音源にも一致せず、iTunes検索にも接続できませんでした`
        : `「${q}」に一致する曲が見つかりませんでした（ローカル0曲・iTunes0曲）`);
      setLoader(false);
      return;
    }

    // Detect if a single artist dominates so we offer 1-tap full catalog expansion
    const artistCounts = new Map();
    const artistNames = new Map();
    for (const t of itunesTracks.slice(0, 20)) {
      if (!t.artistId) continue;
      artistCounts.set(t.artistId, (artistCounts.get(t.artistId) || 0) + 1);
      artistNames.set(t.artistId, t.artistName);
    }
    let topId = null, topC = 0;
    for (const [id, c] of artistCounts.entries()) {
      if (c > topC) { topC = c; topId = id; }
    }

    if (topId && topC >= 2) {
      state.expandCandidate = { artistId: topId, artistName: artistNames.get(topId) };
      dom.artistExpandText.textContent = `★ ${state.expandCandidate.artistName} の全曲カタログを一気に星図化できます`;
      dom.artistExpandBanner.classList.remove('hidden');
    } else {
      state.expandCandidate = null;
      dom.artistExpandBanner.classList.add('hidden');
    }

    const localPart = localHits.length ? `・ローカル${localHits.length}曲` : '';
    setGalaxyTracks(tracks, `🔍 「${q}」の銀河（${tracks.length}曲${localPart}）`, {
      replaceQueue: true,
      queueTitle: `🔍 「${q}」ライブセトリ`
    });
    if (localHits.length) {
      showToast(`📂 ローカル音源 ${localHits.length}曲がヒットしました（全${tracks.length}曲・上からフル再生OK）`);
    } else if (netError) {
      showToast('iTunes検索に接続できませんでした（ローカル音源にも一致なし）');
    }
    setLoader(false);
  }

  async function expandArtistFullCatalog() {
    if (!state.expandCandidate) return;
    const requestSeq = ++galaxyRequestSeq;
    const { artistId, artistName } = state.expandCandidate;
    setLoader(true, `${artistName} の全曲カタログを展開中...`);
    try {
      const lookupRaw = await fetchArtistCatalog(artistId, 180);
      const searchRaw = await fetchItunesSearch(artistName, 50);
      if (requestSeq !== galaxyRequestSeq) return;
      const tracks = deduplicateTracks(
        [...searchRaw.filter((r) => r.artistId === artistId), ...lookupRaw].map((r) => normalizeTrack(r))
      ).slice(0, 140);

      dom.artistExpandBanner.classList.add('hidden');
      setGalaxyTracks(tracks, `★ ${artistName} 全曲カタログ銀河（${tracks.length}曲）`, {
        replaceQueue: true,
        queueTitle: `★ ${artistName} ワンマンライブ・セトリ`
      });
      showToast(`★ ${artistName} の ${tracks.length}曲 を星図に展開しました！`);
    } catch (_) {
      if (requestSeq === galaxyRequestSeq) showToast('全曲カタログの取得に失敗しました');
    } finally {
      if (requestSeq === galaxyRequestSeq) setLoader(false);
    }
  }

  // -----------------------------
  // Spotlight & Track List UI
  // -----------------------------
  function updateSpotlight(track) {
    if (!track) return;
    dom.spotArt.src = track.artwork || 'favicon.svg';
    dom.spotMoodBadge.textContent = track.moodLabel;
    dom.spotYearBadge.textContent = track.year ? `${track.year}年` : '📂 ローカル';

    if (track.team === 'A') {
      dom.spotTeamBadge.textContent = `A: ${state.taibanA.name}`;
      dom.spotTeamBadge.className = 'badge-team team-a';
    } else if (track.team === 'B') {
      dom.spotTeamBadge.textContent = `B: ${state.taibanB.name}`;
      dom.spotTeamBadge.className = 'badge-team team-b';
    } else {
      dom.spotTeamBadge.className = 'badge-team hidden';
    }

    dom.spotTitle.textContent = track.trackName;
    dom.spotArtist.textContent = track.artistName;
    dom.spotAlbum.textContent = track.collectionName ? `${track.collectionName} ・ ${track.genre}` : track.genre;

    dom.spotPlayBtn.textContent = getSpotPlayLabel(track);

    const links = buildExternalLinks(track);
    dom.spotYtMusicLink.href = links.ytMusic;
    dom.spotYtMusicLink.textContent = links.isDirect ? 'YT Music直接再生 ↗' : 'YT Musicで検索 ↗';
    dom.spotYtLink.href = links.youtube;
    dom.spotYtLink.textContent = links.isDirect ? 'YouTube動画 ↗' : 'YouTubeで検索 ↗';
    dom.spotYtLiveLink.href = links.ytLive;
  }

  function isTrackInEra(track) {
    if (!state.eraActive) return true;
    return Math.abs(track.year - state.eraYear) <= state.eraWindow;
  }

  function renderNearbyList(customList = null, title = null) {
    let list = customList;
    if (!list) {
      list = state.eraActive ? state.tracks.filter(isTrackInEra) : state.tracks;
    }
    const display = list.slice(0, 24);
    dom.nearbyListTitle.textContent = title || (state.eraActive ? `⏳ ${state.eraYear}年 (±${state.eraWindow}年) の点灯トラック` : '🌟 銀河のトラック一覧');
    dom.nearbyListCount.textContent = `${list.length}曲`;

    if (!display.length) {
      dom.nearbyTrackList.innerHTML = `<p class="card-desc">この年代範囲に一致する曲はありません。スライダーを動かしてみてください。</p>`;
      return;
    }

    dom.nearbyTrackList.innerHTML = display.map((t, i) => {
      const active = state.currentTrack && state.currentTrack.id === t.id ? 'active' : '';
      const dot = t.team === 'A' ? '<span class="team-pill-sm a"></span>' : t.team === 'B' ? '<span class="team-pill-sm b"></span>' : '';
      const links = buildExternalLinks(t);
      const isLocal = t.source === 'local_file';
      const ytTag = t.source === 'yt_favorites'
        ? (t.itunesMatchState === 'matched'
          ? '<span class="badge-yt-matched">試聴OK</span>'
          : t.itunesMatchState === 'none'
            ? '<span class="badge-yt-direct">試聴未対応</span>'
            : '<span class="badge-yt-direct">YT直接</span>')
        : (t.source === 'local_file' ? '<span class="badge-local">ローカル</span>' : '');
      const subMeta = isLocal
        ? `${escapeHtml(t.artistName)} ・ ${t.durationMs ? formatTime(t.durationMs / 1000) : 'フル尺'} ・ ${escapeHtml(t.moodLabel)}`
        : `${escapeHtml(t.artistName)} ・ ${t.year ? `${t.year}年` : 'ローカル'} ・ ${escapeHtml(t.moodLabel)}`;
      // 🌍 WORLD 1) hi-res / lossless badge (bit depth · sample rate · lossless)
      const fmtTag = (isLocal && t.fileMeta && t.fileMeta.label)
        ? `<span class="badge-format${t.fileMeta.hiRes ? ' hires' : ''}">${escapeHtml(t.fileMeta.label)}</span>` : '';
      return `
        <div class="track-row ${active}" data-id="${escapeHtml(t.id)}">
          <span class="track-row-idx">${i + 1}</span>
          <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(t.trackName)}</div>
            <div class="track-row-sub${fmtTag ? ' has-fmt' : ''}">${dot}${ytTag}${fmtTag}<span>${subMeta}</span></div>
          </div>
          <div class="track-row-btns">
            <button type="button" class="row-icon-btn play" data-action="play" title="${isLocal ? 'フル再生' : '試聴'}">▶</button>
            ${links.isDirect ? `<a class="row-icon-btn" href="${links.ytMusic}" target="_blank" rel="noopener noreferrer" title="YT Musicで直接再生">🎵</a>` : ''}
            ${isLocal ? '<button type="button" class="row-icon-btn" data-action="addlive" title="LIVEセトリに追加">🎤</button>' : ''}
            <button type="button" class="row-icon-btn" data-action="add" title="星座に追加">＋</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // -----------------------------
  // Constellation Path Panel
  // -----------------------------
  function addToConstellation(track) {
    if (!track) return;
    if (state.constellation.some((t) => t.id === track.id)) {
      return false;
    }
    if (state.constellation.length >= 16) {
      showToast('星座メドレーは最大16曲まで繋げられます');
      return false;
    }
    state.constellation.push(track);
    audioEngine.playStarChime(state.constellation.length - 1);
    vibrate(12);
    renderConstellationPanel();
    return true;
  }

  function renderConstellationPanel() {
    const show = state.mode === 'draw' || state.constellation.length > 0;
    dom.constellationPanel.classList.toggle('hidden', !show);

    if (!state.constellation.length) {
      dom.constellationSubtitle.textContent = '星図の上を指で一筆書きして、星と星を繋いでみよう！';
      dom.constellationTrail.innerHTML = `<span class="card-desc">まだ星が繋がっていません（タップやドラッグで接続）</span>`;
      return;
    }

    dom.constellationSubtitle.textContent = `${state.constellation.length}曲を接続中 ・ 試聴音源の終了後に次の曲へ`;
    dom.constellationTrail.innerHTML = state.constellation.map((t, idx) => {
      const playing = state.isMedleyPlaying && state.medleyIndex === idx ? 'playing' : '';
      return `
        <div class="star-node-chip ${playing}" data-idx="${idx}">
          <span class="star-node-num">${idx + 1}</span>
          <span>${escapeHtml(t.trackName)}</span>
          <button type="button" class="star-node-rm" data-rm="${idx}" aria-label="削除">×</button>
        </div>
      `;
    }).join('');
    syncPlayerUI();
  }

  // -----------------------------
  // Era Time-Warp Logic
  // -----------------------------
  function updateEraUI() {
    if (!state.eraActive) {
      dom.eraReadout.textContent = `全年代 (${state.eraMin}–${state.eraMax})`;
      dom.eraMatchCount.textContent = `全 ${state.tracks.length} 曲点灯`;
    } else {
      const matched = state.tracks.filter(isTrackInEra).length;
      const winLabel = state.eraWindow === 0 ? '単年' : `±${state.eraWindow}年`;
      dom.eraReadout.textContent = `${state.eraYear}年 (${winLabel})`;
      dom.eraMatchCount.textContent = `${matched} / ${state.tracks.length} 曲が点灯中`;
    }
    renderNearbyList();
  }

  function stopEraAutoWarp() {
    if (state.eraAutoTimer) {
      clearInterval(state.eraAutoTimer);
      state.eraAutoTimer = null;
    }
    dom.eraAutoBtn.classList.remove('active');
    dom.eraAutoBtn.textContent = '▶ 自動ワープ';
  }

  function toggleEraAutoWarp() {
    if (state.eraAutoTimer) {
      stopEraAutoWarp();
      return;
    }
    state.eraActive = true;
    state.eraYear = state.eraMin;
    dom.eraSlider.value = state.eraYear;
    updateEraUI();
    dom.eraAutoBtn.classList.add('active');
    dom.eraAutoBtn.textContent = '⏹ 停止';

    state.eraAutoTimer = setInterval(() => {
      if (state.eraYear >= state.eraMax) {
        state.eraYear = state.eraMin;
      } else {
        state.eraYear += 1;
      }
      dom.eraSlider.value = state.eraYear;
      updateEraUI();
    }, 650);
  }

  // -----------------------------
  // Two-Artist Dream Fes / Taiban Collision
  // -----------------------------
  async function collideTwoArtists(nameA, nameB) {
    const qA = nameA.trim();
    const qB = nameB.trim();
    if (!qA || !qB) {
      showToast('2組のアーティスト名を入力してください');
      return;
    }

    dom.taibanCollideBtn.disabled = true;
    dom.taibanCollideBtn.textContent = '⚡ 2組の銀河を召喚・衝突計算中...';

    try {
      const [resA, resB] = await Promise.all([
        fetchBestArtistSongs(qA, 'A', 42),
        fetchBestArtistSongs(qB, 'B', 42)
      ]);

      if (!resA.tracks.length || !resB.tracks.length) {
        showToast('片方または両方のアーティストが見つかりませんでした');
        return;
      }

      state.taibanA = { name: resA.artistName, tracks: resA.tracks };
      state.taibanB = { name: resB.artistName, tracks: resB.tracks };

      // Detect Emotional Bridge Pairs (closest A-B stars in emotion space)
      const pairs = [];
      for (const a of resA.tracks) {
        for (const b of resB.tracks) {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          pairs.push({ a, b, dist, sync: clamp(Math.round((1 - dist / 0.9) * 100), 62, 99) });
        }
      }
      pairs.sort((p1, p2) => p1.dist - p2.dist);

      const usedA = new Set();
      const usedB = new Set();
      const bridges = [];
      for (const p of pairs) {
        if (usedA.has(p.a.id) || usedB.has(p.b.id)) continue;
        usedA.add(p.a.id);
        usedB.add(p.b.id);
        bridges.push(p);
        if (bridges.length >= 10) break;
      }
      state.taibanBridges = bridges;

      const topBridges = bridges.slice(0, 5);
      const avgSync = topBridges.length
        ? Math.round(topBridges.reduce((s, p) => s + p.sync, 0) / topBridges.length)
        : 88;

      // Combine into Main Galaxy immediately so user can see both catalogs in cyan & magenta!
      const combined = [...resA.tracks, ...resB.tracks];
      setGalaxyTracks(
        combined,
        `⚡ 夢の対バン銀河: ${resA.artistName} × ${resB.artistName}（${combined.length}曲）`,
        { collisionMode: true, replaceQueue: false }
      );

      // Render Collision UI
      dom.taibanNameA.textContent = resA.artistName;
      dom.taibanCountA.textContent = `${resA.tracks.length}曲 (シアン)`;
      dom.taibanNameB.textContent = resB.artistName;
      dom.taibanCountB.textContent = `${resB.tracks.length}曲 (マゼンタ)`;
      dom.taibanSyncScore.textContent = `${avgSync}%`;

      dom.bridgeList.innerHTML = topBridges.map((p, idx) => `
        <div class="bridge-card">
          <div class="bridge-song a" data-bridge="${idx}" data-side="a">
            <div class="bridge-song-title">${escapeHtml(p.a.trackName)}</div>
            <div class="bridge-song-meta">▶ ${escapeHtml(p.a.artistName)} (${p.a.year})</div>
          </div>
          <span class="bridge-pct">相性 ${p.sync}%</span>
          <div class="bridge-song b" data-bridge="${idx}" data-side="b">
            <div class="bridge-song-title">${escapeHtml(p.b.trackName)}</div>
            <div class="bridge-song-meta">${escapeHtml(p.b.artistName)} (${p.b.year}) ▶</div>
          </div>
        </div>
      `).join('');

      generateTaibanSetlist(state.taibanStyle);
      dom.taibanResultWrap.classList.remove('hidden');
      vibrate(25);
      showToast(`⚡ ${resA.artistName} × ${resB.artistName} 銀河衝突完了！`);
    } catch (_) {
      showToast('対バン衝突中に通信エラーが発生しました');
    } finally {
      dom.taibanCollideBtn.disabled = false;
      dom.taibanCollideBtn.textContent = '⚡ 2組の銀河を衝突させる！';
    }
  }

  function generateTaibanSetlist(style = 'clash') {
    state.taibanStyle = style;
    const A = state.taibanA.tracks;
    const B = state.taibanB.tracks;
    if (!A.length || !B.length) return;

    const byHype = (arr) => [...arr].sort((x, y) => x.y - y.y);
    const byEmo = (arr) => [...arr].sort((x, y) => y.y - x.y);

    const hypeA = byHype(A);
    const hypeB = byHype(B);
    const emoA = byEmo(A);
    const emoB = byEmo(B);

    const pickUnique = (pool, used, count = 1) => {
      const picked = [];
      for (const t of pool) {
        if (used.has(t.id)) continue;
        used.add(t.id);
        picked.push(t);
        if (picked.length >= count) break;
      }
      return picked;
    };

    const used = new Set();
    const list = [];

    if (style === 'clash') {
      // Full 20-song Alternating High-Voltage Battle (17 MAIN + 3 ENCORE)
      const slots = [
        { pool: hypeA, act: 'OPENING A', section: 'MAIN' },
        { pool: hypeB, act: 'OPENING B', section: 'MAIN' },
        { pool: A, act: 'CLASH 1', section: 'MAIN' },
        { pool: B, act: 'CLASH 1', section: 'MAIN' },
        { pool: hypeA, act: 'CLASH 2', section: 'MAIN' },
        { pool: hypeB, act: 'CLASH 2', section: 'MAIN' },
        { pool: emoA, act: 'EMO BRIDGE', section: 'MAIN' },
        { pool: emoB, act: 'EMO BRIDGE', section: 'MAIN' },
        { pool: emoA, act: 'BALLAD', section: 'MAIN' },
        { pool: emoB, act: 'BALLAD', section: 'MAIN' },
        { pool: A, act: 'GROOVE A', section: 'MAIN' },
        { pool: B, act: 'GROOVE B', section: 'MAIN' },
        { pool: hypeA, act: 'BOOST A', section: 'MAIN' },
        { pool: hypeB, act: 'BOOST B', section: 'MAIN' },
        { pool: A, act: 'CLIMAX A', section: 'MAIN' },
        { pool: B, act: 'CLIMAX B', section: 'MAIN' },
        { pool: hypeA, act: 'MAIN FINALE', section: 'MAIN' },
        { pool: hypeB, act: 'ENCORE 1', section: 'ENCORE' },
        { pool: A, act: 'ENCORE 2', section: 'ENCORE' },
        { pool: B, act: 'GRAND FINALE', section: 'ENCORE' }
      ];
      for (const s of slots) {
        const t = pickUnique(s.pool, used, 1)[0] || pickUnique([...A, ...B], used, 1)[0];
        if (t) list.push({ track: { ...t, section: s.section }, act: s.act, section: s.section });
      }
    } else if (style === 'twoact') {
      // Full 20-song Two-Act Festival: Act 1 A (8) -> Act 2 B (9) -> Joint Encore (3)
      pickUnique(hypeA, used, 2).forEach((t, i) => list.push({ track: { ...t, section: 'MAIN' }, act: i === 0 ? 'ACT 1 OP' : 'ACT 1', section: 'MAIN' }));
      pickUnique(A, used, 2).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 1', section: 'MAIN' }));
      pickUnique(emoA, used, 2).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 1 EMO', section: 'MAIN' }));
      pickUnique([...hypeA, ...A], used, 2).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 1 PEAK', section: 'MAIN' }));

      pickUnique(hypeB, used, 2).forEach((t, i) => list.push({ track: { ...t, section: 'MAIN' }, act: i === 0 ? 'ACT 2 OP' : 'ACT 2', section: 'MAIN' }));
      pickUnique(B, used, 3).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 2', section: 'MAIN' }));
      pickUnique(emoB, used, 2).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 2 EMO', section: 'MAIN' }));
      pickUnique([...hypeB, ...B], used, 2).forEach((t) => list.push({ track: { ...t, section: 'MAIN' }, act: 'ACT 2 PEAK', section: 'MAIN' }));

      const enc1 = pickUnique(A, used, 1)[0];
      const enc2 = pickUnique(B, used, 1)[0];
      const enc3 = pickUnique([...hypeA, ...hypeB, ...A, ...B], used, 1)[0];
      if (enc1) list.push({ track: { ...enc1, section: 'ENCORE' }, act: 'ENCORE 1', section: 'ENCORE' });
      if (enc2) list.push({ track: { ...enc2, section: 'ENCORE' }, act: 'ENCORE 2', section: 'ENCORE' });
      if (enc3) list.push({ track: { ...enc3, section: 'ENCORE' }, act: 'FINAL ENCORE', section: 'ENCORE' });
    } else {
      // Full 20-song Harmony: up to 10 emotional bridges back-to-back (last pair + finale as ENCORE)
      const bridges = state.taibanBridges.slice(0, 10);
      bridges.forEach((br, idx) => {
        const secA = idx >= bridges.length - 1 ? 'ENCORE' : 'MAIN';
        const secB = idx >= bridges.length - 1 ? 'ENCORE' : 'MAIN';
        if (!used.has(br.a.id)) {
          used.add(br.a.id);
          list.push({ track: { ...br.a, section: secA }, act: secA === 'ENCORE' ? `EN SYNC (${br.sync}%)` : `SYNC #${idx + 1} (${br.sync}%)`, section: secA });
        }
        if (!used.has(br.b.id)) {
          used.add(br.b.id);
          list.push({ track: { ...br.b, section: secB }, act: secB === 'ENCORE' ? `EN SYNC (${br.sync}%)` : `SYNC #${idx + 1} (${br.sync}%)`, section: secB });
        }
      });
      // Top up to 20 tracks if fewer than 10 bridges
      while (list.length < 20) {
        const nextPool = list.length % 2 === 0 ? A : B;
        const t = pickUnique(nextPool, used, 1)[0] || pickUnique([...A, ...B], used, 1)[0];
        if (!t) break;
        const sec = list.length >= 17 ? 'ENCORE' : 'MAIN';
        list.push({ track: { ...t, section: sec }, act: sec === 'ENCORE' ? 'ENCORE' : 'HARMONY', section: sec });
      }
    }

    state.taibanSetlist = list;
    renderTaibanSetlist();
  }

  function renderTaibanSetlist() {
    dom.taibanSetlistList.innerHTML = state.taibanSetlist.map((item, idx) => {
      const t = item.track;
      const dot = t.team === 'A' ? '<span class="team-pill-sm a"></span>' : '<span class="team-pill-sm b"></span>';
      return `
        <div class="track-row" data-taiban-idx="${idx}">
          <span class="track-row-idx">${idx + 1}</span>
          <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(t.trackName)}</div>
            <div class="track-row-sub">
              ${dot}
              <span>${escapeHtml(t.artistName)}</span>
              <span class="setlist-act-badge">${escapeHtml(item.act)}</span>
            </div>
          </div>
          <div class="track-row-btns">
            <button type="button" class="row-icon-btn play" data-taiban-play="${idx}" title="試聴">▶</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // -----------------------------
  // Live Venue Queue & Tickets
  // -----------------------------
  function syncAcousticControlUI() {
    const v = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
    const seatLabel = getSeatLabel(state.venue, state.seatPosition);

    dom.venuePresetGrid.querySelectorAll('.venue-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.venue === state.venue);
    });
    dom.venuePresetGrid.classList.toggle('bypassed', state.dspBypass);

    dom.seatPositionGroup.querySelectorAll('.seat-btn').forEach((b) => {
      const sk = b.dataset.seat;
      b.classList.toggle('active', sk === state.seatPosition);
      if (sk && SEAT_POSITIONS[sk]) {
        b.textContent = `${SEAT_ICONS[sk] || '💺'} ${getSeatLabel(state.venue, sk)}`;
      }
    });
    dom.seatPositionGroup.classList.toggle('bypassed', state.dspBypass);

    const dspOn = !state.dspBypass;
    const masterBar = dom.dspBypassToggleBtn.closest('.dsp-master-bar');
    if (masterBar) masterBar.classList.toggle('bypassed', state.dspBypass);
    dom.dspBypassToggleBtn.classList.toggle('active', dspOn);
    dom.dspBypassToggleBtn.setAttribute('aria-pressed', String(dspOn));
    dom.dspBypassToggleLabel.textContent = dspOn ? '音響 ON' : '原音 OFF';
    dom.dspMasterSub.textContent = state.bgSafeMode
      ? '🔋 画面オフ安定モード中（Web Audio無効・直接再生）'
      : audioEngine.corsFallback
        ? '標準再生中：会場DSPは適用されません'
        : dspOn
          ? `現在: ${v.name}（${seatLabel}）音響設定中`
          : `現在: 原音フラット再生中（ワンタップで ${v.shortName} に復帰）`;

    dom.stageVenueBadge.textContent = state.bgSafeMode
      ? '🔋 画面オフ安定（直接再生）'
      : audioEngine.corsFallback
        ? '🎵 標準再生（会場DSP未適用）'
        : dspOn ? `${v.name} ・ ${seatLabel}${(state.impactBoostEnabled && state.impactTier !== 'natural') ? ` ・ ${getImpactTier().icon}迫力${getImpactTier().label}` : ''}` : '🎧 原音フラット（比較中）';
    dom.venueAcousticDesc.textContent = dspOn
      ? v.desc
      : '原音フラットバイパス中 — 右の「原音 OFF」をタップで即座に会場音響とA/B比較できます';

    if (dom.bgSafeBar) dom.bgSafeBar.classList.toggle('active', state.bgSafeMode);
    if (dom.bgSafeToggleBtn) {
      dom.bgSafeToggleBtn.classList.toggle('active', state.bgSafeMode);
      dom.bgSafeToggleBtn.setAttribute('aria-pressed', String(state.bgSafeMode));
    }
    if (dom.bgSafeToggleLabel) {
      dom.bgSafeToggleLabel.textContent = state.bgSafeMode ? '安定モード ON' : '標準 (DSP)';
    }
    if (dom.bgSafeSub) {
      dom.bgSafeSub.textContent = state.bgSafeMode
        ? '直接 <audio> 再生中（Web Audio無効・画面オフ耐性 最大）'
        : '現在: 強化DSP再生（先読み＋無音維持＋自動復帰）';
    }
    if (dom.bgReadyBadge) {
      dom.bgReadyBadge.textContent = state.bgSafeMode ? '🔋 画面オフ安定（直接再生）' : '🔒 画面オフ再生・強化済';
    }

    syncLiveExperienceUI();

    dom.ambienceToggleBtn.classList.toggle('active', state.ambienceEnabled);
    dom.ambienceToggleBtn.setAttribute('aria-pressed', String(state.ambienceEnabled));
    dom.ambienceToggleLabel.textContent = state.ambienceEnabled
      ? (state.dspBypass || audioEngine.useFallback ? 'ON（音響復帰時）' : 'ON')
      : 'OFF';

    try { updateImpactUI(); } catch (_) {}
    if (dom.venueAcousticSpecBox) {
      const rt = v.rt60Model || { low: 0, mid: 0, high: 0 };
      const tagHtml = v.isRealVenue
        ? '<span class="venue-spec-tag real">公開一次資料ベース + 仮定モデル</span>'
        : '<span class="venue-spec-tag virtual">仮想サウンドデザイン</span>';
      const srcLinks = [
        ...(v.sources || []).map((s) => `<a class="spec-src-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`),
        ...ACOUSTIC_PRINCIPLE_SOURCES.map((s) => `<a class="spec-src-link principle" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`)
      ].join('');
      dom.venueAcousticSpecBox.innerHTML = `
        <div class="venue-spec-head">
          <span class="venue-spec-title">${escapeHtml(v.name)} の建築・音響根拠</span>
          ${tagHtml}
        </div>
        <div class="venue-spec-row">
          <span class="venue-spec-label fact">■ 確認できる公開建築・音響事実</span>
          <p class="venue-spec-text">${escapeHtml(v.evidenceFacts || '')}</p>
        </div>
        <div class="venue-spec-row">
          <span class="venue-spec-label model">■ 未公表事項とモデル仮定（RT60 低${rt.low}s／中${rt.mid}s／高${rt.high}s）</span>
          <p class="venue-spec-text">${escapeHtml(v.modelNote || '')}</p>
        </div>
        <div class="venue-spec-sources">${srcLinks}</div>
      `;
    }
  }

  function setVenueMode(venueKey, silent = false) {
    const resolvedKey = resolveVenueKey(venueKey);
    if (!VENUES[resolvedKey]) return;
    state.venue = resolvedKey;
    // Selecting a venue automatically enables acoustics for instant hearing
    if (state.dspBypass && !silent) {
      state.dspBypass = false;
    }
    syncAcousticControlUI();
    audioEngine.applyAcousticSettings();
    updateMediaSession();
    syncPlayerUI();
    // 🤖 曲別フルオート: re-tune this song's reverb trim for the newly chosen hall
    try { if (state.fullAutoEnabled && state.currentTrack) applySongFullAuto(state.currentTrack, { reason: 'venue' }); } catch (_) {}
    if (!silent) {
      vibrate(14);
      showToast(`${VENUES[resolvedKey].name} 音響へ切替！`);
    }
  }

  function setSeatPosition(seatKey, silent = false) {
    if (!SEAT_POSITIONS[seatKey]) return;
    state.seatPosition = seatKey;
    if (state.dspBypass && !silent) {
      state.dspBypass = false;
    }
    syncAcousticControlUI();
    audioEngine.applyAcousticSettings();
    updateMediaSession();
    if (!silent) {
      vibrate(10);
      showToast(`💺 座席ポジション: ${getSeatLabel(state.venue, seatKey)}`);
    }
  }

  function toggleDspBypass() {
    state.dspBypass = !state.dspBypass;
    syncAcousticControlUI();
    audioEngine.applyAcousticSettings();
    updateMediaSession();
    syncPlayerUI();
    vibrate(12);
    showToast(
      state.dspBypass
        ? '🎧 音響 OFF（原音フラット比較モード）'
        : `🎛️ 音響 ON（${(VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).name}）`
    );
  }

  function toggleVenueAmbience() {
    state.ambienceEnabled = !state.ambienceEnabled;
    try { markFullAutoManual('ambience'); } catch (_) {}
    syncAcousticControlUI();
    audioEngine.updateAmbienceState();
    audioEngine.publishDebugState();
    vibrate(10);
    showToast(state.ambienceEnabled ? '🌊 会場の空気感・ざわめき ON' : '🔇 会場の空気感 OFF');
  }

  function updateSetlistSearchLinks(artistName) {
    const q = (artistName || '').trim();
    if (!q) {
      dom.liveFansSearchLink.href = 'https://www.livefans.jp/search';
      dom.setlistFmSearchLink.href = 'https://www.setlist.fm/search?query=live';
      dom.xSetlistSearchLink.href = 'https://x.com/search?q=%E3%82%BB%E3%83%88%E3%83%AA';
      return;
    }
    const enc = encodeURIComponent(q);
    dom.liveFansSearchLink.href = `https://www.livefans.jp/search/artist?keyword=${enc}`;
    dom.setlistFmSearchLink.href = `https://www.setlist.fm/search?query=${enc}`;
    dom.xSetlistSearchLink.href = `https://x.com/search?q=${encodeURIComponent(`${q} セトリ`)}`;
  }

  function parsePastedSetlist(rawText) {
    const lines = String(rawText || '').split(/\r?\n/);
    let section = 'MAIN';
    const entries = [];

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      if (/^[-=*━─【\[★☆\s]*(アンコール|encore|w\s*encore|en\b|ダブルアンコール)[-=\*━─】\]★☆\s0-9]*$/i.test(trimmed)) {
        section = 'ENCORE';
        continue;
      }

      if (/^(mc|se|overture|opening|interlude|映像|挨拶|メンバー紹介|幕間)(\s*[-–—:：0-9]*)?$/i.test(trimmed)) {
        continue;
      }

      let lineSection = section;
      if (/^(en|ec|アンコール)\s*[0-9０-９]*[\.\)\]:：\s-]/i.test(trimmed)) {
        lineSection = 'ENCORE';
      }

      const clean = trimmed
        .replace(/^(en|ec|アンコール)\s*[0-9０-９]*[\.\)\]:：\s-]+/i, '')
        .replace(/^(m|track|tr)?\s*[0-9０-９]+\s*[\.\)\]:：・\-\s]+/i, '')
        .replace(/^[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳•・●○◆◇★☆\-–—]+\s*/, '')
        .replace(/\s*[\(（](short|acoustic|medley|メドレー|弾き語り).*?[\)）]\s*$/i, '')
        .trim();

      if (clean.length >= 1) {
        entries.push({ title: clean, section: lineSection });
      }
    }
    return entries;
  }

  async function resolveTrackByTitle(artistName, songTitle, section = 'MAIN') {
    const artistQ = (artistName || '').trim();
    const query = artistQ ? `${artistQ} ${songTitle}` : songTitle;

    const pickBest = (rawList) => {
      const normalized = rawList
        .map((r) => normalizeTrack(r))
        .filter((t) => t && t.previewUrl);
      if (!normalized.length) return null;

      const normTitle = songTitle.toLowerCase().replace(/[\s「」『』()（）\[\]【】・]/g, '');
      const normArtist = artistQ.toLowerCase().replace(/[\s「」『』()（）\[\]【】・]/g, '');

      let best = null;
      let bestScore = -1;
      for (const t of normalized) {
        const tn = t.trackName.toLowerCase().replace(/[\s「」『』()（）\[\]【】・]/g, '');
        const an = t.artistName.toLowerCase().replace(/[\s「」『』()（）\[\]【】・]/g, '');
        // Never accept a title-only hit for an artist-specific setlist: broad
        // iTunes fallback searches otherwise silently import another artist's song.
        if (normArtist && !(an === normArtist || an.includes(normArtist) || normArtist.includes(an))) continue;
        let score = 0;
        if (tn === normTitle) score += 6;
        else if (tn.includes(normTitle) || normTitle.includes(tn)) score += 3;
        if (score === 0) continue;
        if (normArtist) score += 4;
        if (score < 3) continue;
        if (score > bestScore) {
          bestScore = score;
          best = t;
        }
      }
      return best ? { ...best, section } : null;
    };

    try {
      const primary = await fetchItunesSearch(query, 8);
      const found = pickBest(primary);
      if (found) return { track: found, matched: true };

      if (artistQ) {
        const fallback = await fetchItunesSearch(songTitle, 6);
        const found2 = pickBest(fallback);
        if (found2) return { track: found2, matched: true };
      }
    } catch (_) {}

    return {
      matched: false,
      track: {
        id: `yt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        artistId: null,
        artistName: artistQ || 'LIVE Artist',
        trackName: songTitle,
        collectionName: 'LIVE Setlist',
        genre: 'LIVE',
        year: 2026,
        previewUrl: '',
        artwork: 'favicon.svg',
        x: 0.5,
        y: 0.3,
        moodLabel: '🏟️ LIVE限定',
        moodKey: 'hype',
        color: '#fbbf24',
        baseColor: '#fbbf24',
        team: null,
        section,
        twinkleOffset: 0,
        size: 5.5
      }
    };
  }

  async function resolveSetlistBatch(artistName, entries, onProgress) {
    const resolved = [];
    let matchedCount = 0;
    const batchSize = 5;
    for (let i = 0; i < entries.length; i += batchSize) {
      const slice = entries.slice(i, i + batchSize);
      const res = await Promise.all(
        slice.map((e) => resolveTrackByTitle(artistName, e.title, e.section))
      );
      for (const r of res) {
        resolved.push(r.track);
        if (r.matched) matchedCount += 1;
      }
      if (onProgress) onProgress(Math.min(i + slice.length, entries.length), entries.length);
    }
    return { tracks: resolved, matchedCount };
  }

  async function loadLiveSetlistPreset(presetKey) {
    if (presetKey === 'yt_favorites') {
      await loadFavoritesLiveSetlist(false);
      return;
    }

    const preset = LIVE_SETLIST_PRESETS[presetKey];
    if (!preset) return;

    dom.liveSetlistPresets.querySelectorAll('.setlist-preset-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.preset === presetKey);
    });
    dom.setlistArtistInput.value = preset.artist;
    updateSetlistSearchLinks(preset.artist);

    dom.importStatusText.textContent = `🎤 「${preset.title}」を読み込み中...`;
    dom.importStatusText.classList.remove('hidden');

    const entries = [
      ...preset.main.map((title) => ({ title, section: 'MAIN' })),
      ...preset.encore.map((title) => ({ title, section: 'ENCORE' }))
    ];

    const { tracks, matchedCount } = await resolveSetlistBatch(preset.artist, entries, (done, total) => {
      dom.importStatusText.textContent = `🎤 「${preset.title}」マッチング中 (${done}/${total}曲)...`;
    });

    setVenueMode(preset.venue, true);
    state.liveQueue = tracks;
    state.liveQueueTitle = preset.title;
    state.liveQueueIndex = 0;
    renderLiveQueue();

    dom.importStatusText.textContent = `✅ ${matchedCount}/${tracks.length}曲をマッチング！本編＋ENCORE連続再生OK`;
    const firstPlayable = tracks.findIndex((t) => t.previewUrl);
    if (firstPlayable >= 0) {
      state.liveQueueIndex = firstPlayable;
      playTrack(tracks[firstPlayable], { fromQueue: true });
    }
    triggerStageSfx('cheer');
    showToast(`🏟️ 「${preset.title}」開演！`);
  }

  function buildFavorites20Setlist(shuffle = false) {
    const pool = getYtFavoritesTracks();
    if (!pool.length) return [];

    const targetTotal = Math.min(20, pool.length);
    const encoreCount = targetTotal >= 14 ? 3 : Math.max(0, targetTotal - 1);
    const mainTarget = targetTotal - encoreCount;

    let candidates = [...pool];
    if (shuffle) {
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
    } else {
      // Balanced deterministic order across artists & moods, prioritizing playable studio cuts while still keeping playlist variety
      candidates.sort((a, b) => {
        const exA = isLikelyYtExclusivePerformance(a.trackName, a.artistName) ? 1 : 0;
        const exB = isLikelyYtExclusivePerformance(b.trackName, b.artistName) ? 1 : 0;
        if (exA !== exB) return exA - exB;
        return hashStr(`fav20:${a.videoId}`) - hashStr(`fav20:${b.videoId}`);
      });
    }

    // Pick diverse artists (soft cap per artist so 20-song setlist feels like a festival of your favorites)
    const artistCounts = new Map();
    const selected = [];
    const usedIds = new Set();
    const maxPerArtist = 3;

    for (const t of candidates) {
      if (selected.length >= targetTotal) break;
      const ak = (t.artistName || '').toLowerCase();
      const cnt = artistCounts.get(ak) || 0;
      if (cnt >= maxPerArtist) continue;
      usedIds.add(t.id);
      artistCounts.set(ak, cnt + 1);
      selected.push(t);
    }
    for (const t of candidates) {
      if (selected.length >= targetTotal) break;
      if (usedIds.has(t.id)) continue;
      usedIds.add(t.id);
      selected.push(t);
    }

    // Arrange live emotional arc: Openers (hype) -> Mid (groove/emo) -> Climax -> Encore 3
    const hype = [...selected].sort((a, b) => a.y - b.y);
    const chill = [...selected].sort((a, b) => b.y - a.y);
    const placed = new Set();
    const take = (arr, n) => {
      const out = [];
      for (const t of arr) {
        if (placed.has(t.id)) continue;
        placed.add(t.id);
        out.push(t);
        if (out.length >= n) break;
      }
      return out;
    };

    const encore = take(hype, encoreCount).map((t) => ({ ...t, section: 'ENCORE' }));
    const opCount = Math.min(4, mainTarget);
    const midCount = Math.min(5, Math.max(0, mainTarget - opCount));
    const peakCount = Math.max(0, mainTarget - opCount - midCount);

    const openers = take(hype, opCount).map((t) => ({ ...t, section: 'MAIN' }));
    const middle = take(chill, midCount).map((t) => ({ ...t, section: 'MAIN' }));
    const climax = take(selected, peakCount).map((t) => ({ ...t, section: 'MAIN' }));

    return [...openers, ...middle, ...climax, ...encore];
  }

  async function loadFavoritesLiveSetlist(shuffle = false) {
    const allFavs = getYtFavoritesTracks();
    if (!allFavs.length) {
      showToast('お気に入りプレイリストデータが見つかりません');
      return;
    }

    dom.liveSetlistPresets.querySelectorAll('.setlist-preset-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.preset === 'yt_favorites');
    });

    const setlist = buildFavorites20Setlist(shuffle);
    state.liveQueue = setlist;
    state.liveQueueTitle = shuffle
      ? `🔀 お気に入り20曲シャッフルLIVE（全${allFavs.length}曲から抽選）`
      : `💖 お気に入り20曲ライブセトリ（全${allFavs.length}曲から編成）`;
    state.liveQueueIndex = 0;
    renderLiveQueue();
    prefetchUpcomingYtTracks(setlist, -1, 5);

    dom.importStatusText.textContent = `💖 「お気に入り」全${allFavs.length}曲から20曲（本編17曲＋ENCORE 3曲）を${shuffle ? 'シャッフル' : ''}編成！再生時に試聴音源を遅延マッチします（試聴未対応曲はYT直接再生＆自動スキップ対応）`;
    dom.importStatusText.classList.remove('hidden');

    triggerStageSfx('cheer');
    showToast(shuffle ? '🔀 お気に入り20曲を新しくシャッフル生成しました！' : '💖 お気に入り20曲ライブセトリ開演！');
    playTrack(setlist[0], { fromQueue: true, autoAdvanceOnMissing: true, skipAttempts: 0 });
  }

  async function generateArtistLiveSetlist(artistQuery) {
    const q = (artistQuery || '').trim();
    if (!q) {
      showToast('アーティスト名を入力してください');
      return;
    }
    dom.setlistArtistInput.value = q;
    updateSetlistSearchLinks(q);
    switchTab('live');

    dom.autoGenSetlistBtn.disabled = true;
    dom.importStatusText.textContent = `⚡ ${q} の定番LIVEセトリ（本編＋ENCORE）を自動編成中...`;
    dom.importStatusText.classList.remove('hidden');

    try {
      const { artistName, tracks } = await fetchBestArtistSongs(q, null, 60);
      if (!tracks.length) {
        dom.importStatusText.textContent = `⚠️ 「${q}」の曲が見つかりませんでした`;
        return;
      }

      const used = new Set();
      const take = (arr, n) => {
        const out = [];
        for (const t of arr) {
          if (used.has(t.id)) continue;
          used.add(t.id);
          out.push(t);
          if (out.length >= n) break;
        }
        return out;
      };

      const hype = [...tracks].sort((a, b) => a.y - b.y);
      const chill = [...tracks].sort((a, b) => b.y - a.y);
      const topHits = tracks.slice(0, 24);
      const targetTotal = Math.min(20, tracks.length);
      const encoreCount = targetTotal >= 14 ? 3 : targetTotal >= 6 ? 2 : Math.max(0, targetTotal - 1);
      const mainTarget = Math.max(1, targetTotal - encoreCount);

      // Reserve top anthem hits for ENCORE first so finale always hits hardest
      const encoreHits = take(topHits, encoreCount).map((t) => ({ ...t, section: 'ENCORE' }));
      const opCount = Math.min(3, mainTarget);
      const earlyCount = Math.min(4, Math.max(0, mainTarget - opCount));
      const midCount = Math.min(4, Math.max(0, mainTarget - opCount - earlyCount));
      const peakCount = Math.max(0, mainTarget - opCount - earlyCount - midCount);

      const openers = take(hype, opCount).map((t) => ({ ...t, section: 'MAIN' }));
      const early = take(topHits, earlyCount).map((t) => ({ ...t, section: 'MAIN' }));
      const mid = take(chill, midCount).map((t) => ({ ...t, section: 'MAIN' }));
      const peak = take([...hype, ...topHits, ...tracks], peakCount).map((t) => ({ ...t, section: 'MAIN' }));

      const setlist = [...openers, ...early, ...mid, ...peak, ...encoreHits];
      state.liveQueue = setlist;
      state.liveQueueTitle = `🎤 ${artistName} フルLIVEセトリ (${setlist.length}曲)`;
      state.liveQueueIndex = 0;
      renderLiveQueue();

      dom.importStatusText.textContent = `✅ ${artistName} の定番LIVEセトリ ${setlist.length}曲（本編${setlist.length - encoreHits.length}曲＋ENCORE${encoreHits.length}曲）を生成！`;
      playTrack(setlist[0], { fromQueue: true });
      triggerStageSfx('cheer');
      showToast(`⚡ ${artistName} 定番LIVE開演！`);
    } catch (_) {
      dom.importStatusText.textContent = '通信エラーが発生しました。もう一度お試しください';
    } finally {
      dom.autoGenSetlistBtn.disabled = false;
    }
  }

  async function importPastedSetlist() {
    const artist = dom.setlistArtistInput.value.trim();
    const entries = parsePastedSetlist(dom.setlistPasteInput.value);
    if (!entries.length) {
      showToast('セトリの曲名を1行1曲で貼り付けてください 📋');
      return;
    }

    dom.importSetlistBtn.disabled = true;
    dom.importStatusText.textContent = `🚀 ${entries.length}曲を自動マッチング中...`;
    dom.importStatusText.classList.remove('hidden');

    try {
      const { tracks, matchedCount } = await resolveSetlistBatch(artist, entries, (done, total) => {
        dom.importStatusText.textContent = `🚀 自動マッチング中 (${done}/${total}曲)...`;
      });

      const label = artist ? `📋 ${artist} コピペ再現LIVEセトリ` : '📋 カスタム再現LIVEセトリ';
      state.liveQueue = tracks;
      state.liveQueueTitle = label;
      state.liveQueueIndex = 0;
      renderLiveQueue();

      dom.importStatusText.textContent = `✅ ${matchedCount}/${tracks.length}曲を自動マッチング完了！連続再生スタート`;
      const firstPlayable = tracks.findIndex((t) => t.previewUrl);
      if (firstPlayable >= 0) {
        state.liveQueueIndex = firstPlayable;
        playTrack(tracks[firstPlayable], { fromQueue: true });
      }
      triggerStageSfx('spotlight');
      showToast(`🏟️ ${tracks.length}曲のLIVEセトリを再現しました！`);
    } catch (_) {
      dom.importStatusText.textContent = 'マッチング中に通信エラーが発生しました';
    } finally {
      dom.importSetlistBtn.disabled = false;
    }
  }

  function renderLiveQueue() {
    syncShuffleWithQueue();
    dom.liveQueueTitle.textContent = `🎵 ${state.liveQueueTitle}`;
    const encCount = state.liveQueue.filter((t) => t.section === 'ENCORE').length;
    const mainCount = state.liveQueue.length - encCount;
    const shuffleSuffix = state.shuffleEnabled ? ' ・ 🔀 シャッフル中（OFFで元の順番に戻せます）' : '';
    dom.liveQueueSubtitle.textContent = encCount > 0
      ? `全${state.liveQueue.length}曲（本編${mainCount}曲 ＋ ENCORE ${encCount}曲） ・ 連続リレー対応${shuffleSuffix}`
      : `${state.liveQueue.length}曲 ・ タップで即時ステージ切替${shuffleSuffix}`;
    if (!state.liveQueue.length) {
      dom.liveQueueList.innerHTML = `<p class="card-desc">プリセットやコピペ取り込み、ローカル音源ライブラリから曲を追加するとここに並びます。</p>`;
      audioEngine.publishDebugState();
      return;
    }
    let encoreDividerShown = false;
    const total = state.liveQueue.length;
    dom.liveQueueList.innerHTML = state.liveQueue.map((t, idx) => {
      let divider = '';
      if (t.section === 'ENCORE' && !encoreDividerShown) {
        encoreDividerShown = true;
        divider = `<div class="section-divider-row">✨ ENCORE ✨</div>`;
      }
      const active = state.currentTrack && state.currentTrack.id === t.id ? 'active' : '';
      const dot = t.team === 'A' ? '<span class="team-pill-sm a"></span>' : t.team === 'B' ? '<span class="team-pill-sm b"></span>' : '';
      const encTag = t.section === 'ENCORE' ? '<span class="badge-encore">EN</span>' : '';
      let ytOnlyTag = '';
      if (t.source === 'local_file') {
        ytOnlyTag = t.previewUrl
          ? '<span class="badge-local">ローカル</span>'
          : '<span class="badge-local missing">要再選択</span>';
      } else if (t.source === 'yt_favorites') {
        if (t.previewUrl) ytOnlyTag = '<span class="badge-yt-matched">試聴OK</span>';
        else if (t.itunesMatchState === 'none') ytOnlyTag = '<span class="badge-yt-direct">試聴未対応・YT直接</span>';
        else ytOnlyTag = '<span class="badge-yt-direct">YT直接</span>';
      } else if (!t.previewUrl) {
        ytOnlyTag = '<span class="badge-yt-only">YTフル再生</span>';
      }
      const links = buildExternalLinks(t);
      const yearLabel = t.year ? `${t.year}年` : 'ローカル';
      const durationLabel = t.source === 'local_file' && t.durationMs ? ` ・ ${formatTime(t.durationMs / 1000)}` : '';
      const formatLabel = t.source === 'local_file' && t.fileMeta && t.fileMeta.label ? ` ・ ${escapeHtml(t.fileMeta.label)}` : '';
      const externalLinksHtml = t.source === 'local_file'
        ? ''
        : `<a class="row-icon-btn" href="${links.ytMusic}" target="_blank" rel="noopener noreferrer" title="${links.isDirect ? 'YouTube Musicで直接再生' : 'YouTube Musicで検索'}">🎵</a>
              <a class="row-icon-btn" href="${links.youtube}" target="_blank" rel="noopener noreferrer" title="${links.isDirect ? 'YouTube動画を開く' : 'YouTubeで検索'}">▶︎</a>`;
      return `
        ${divider}
        <div class="queue-item ${active}">
          <div class="track-row ${active}" data-qidx="${idx}">
            <span class="track-row-idx">${idx + 1}</span>
            <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
            <div class="track-row-meta">
              <div class="track-row-title">${escapeHtml(t.trackName)}</div>
              <div class="track-row-sub">${dot}${encTag}${ytOnlyTag}<span>${escapeHtml(t.artistName)} ・ ${yearLabel}${durationLabel}${formatLabel}</span></div>
            </div>
            <div class="track-row-btns">
              <button type="button" class="row-icon-btn play" data-qplay="${idx}" title="ライブ再生">▶</button>
              ${externalLinksHtml}
            </div>
          </div>
          <div class="queue-item-actions">
            <button type="button" class="queue-action-btn" data-qmove="-1" data-qidx2="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="1つ上へ移動">↑ 上へ</button>
            <button type="button" class="queue-action-btn" data-qmove="1" data-qidx2="${idx}" ${idx === total - 1 ? 'disabled' : ''} aria-label="1つ下へ移動">↓ 下へ</button>
            <button type="button" class="queue-action-btn danger" data-qdel="${idx}" aria-label="セトリから削除">✕ 削除</button>
          </div>
        </div>
      `;
    }).join('');
    audioEngine.publishDebugState();
  }
  function loadTickets() {
    try {
      const saved = JSON.parse(localStorage.getItem('sonic_galaxy_tickets_v1') || '[]');
      state.tickets = Array.isArray(saved) ? saved : [];
    } catch (_) {
      state.tickets = [];
    }
    renderTickets();
  }

  function saveTicket(title, typeLabel, tracks) {
    if (!tracks || !tracks.length) {
      showToast('保存する曲がありません');
      return;
    }
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const ticket = {
      id: `tk_${Date.now()}`,
      title,
      typeLabel,
      venue: VENUES[state.venue].name,
      date: dateStr,
      tracks: tracks.map((t) => ({
        id: t.id,
        source: t.source || null,
        localAudioId: t.localAudioId || null,
        fileName: t.fileName || null,
        videoId: t.videoId || null,
        playlistId: t.playlistId || null,
        itunesMatchState: t.itunesMatchState || null,
        artistId: t.artistId,
        artistName: t.artistName,
        trackName: t.trackName,
        collectionName: t.collectionName,
        genre: t.genre,
        year: t.year,
        previewUrl: t.source === 'local_file' ? '' : t.previewUrl,
        artwork: t.artwork,
        x: t.x,
        y: t.y,
        moodLabel: t.moodLabel,
        moodKey: t.moodKey,
        color: t.color,
        baseColor: t.baseColor,
        team: t.team,
        section: t.section || 'MAIN',
        twinkleOffset: t.twinkleOffset || 0,
        size: t.size || 5.5
      }))
    };
    state.tickets.unshift(ticket);
    try {
      localStorage.setItem('sonic_galaxy_tickets_v1', JSON.stringify(state.tickets.slice(0, 20)));
    } catch (_) {}
    renderTickets();
    showToast(`🎫 「${title}」をチケット帳に保存しました！`);
  }

  function renderTickets() {
    if (state.tickets.length > 0) {
      dom.ticketCountBadge.textContent = String(state.tickets.length);
      dom.ticketCountBadge.classList.remove('hidden');
    } else {
      dom.ticketCountBadge.classList.add('hidden');
    }

    if (!state.tickets.length) {
      dom.ticketsContainer.innerHTML = `
        <div class="glass-card empty-tickets">
          <p>まだライブチケットが保存されていません。</p>
          <p>「🌌 感情マップ」で星座を描いたり、「⚡ 夢の対バン」で合同セトリを作って保存しよう！</p>
        </div>
      `;
      return;
    }

    dom.ticketsContainer.innerHTML = state.tickets.map((tk) => `
      <article class="holo-ticket" data-tid="${escapeHtml(tk.id)}">
        <div class="ticket-top">
          <div>
            <span class="ticket-type">${escapeHtml(tk.typeLabel)} ・ ${escapeHtml(tk.venue)}</span>
            <h3 class="ticket-title">${escapeHtml(tk.title)}</h3>
          </div>
          <span class="ticket-date">${escapeHtml(tk.date)}</span>
        </div>
        <div class="ticket-tracks">
          ${tk.tracks.slice(0, 6).map((t, i) => `<div>${i + 1}. <strong>${escapeHtml(t.trackName)}</strong> — ${escapeHtml(t.artistName)}</div>`).join('')}
          ${tk.tracks.length > 6 ? `<div class="muted-count">…ほか全 ${tk.tracks.length} 曲</div>` : ''}
        </div>
        <div class="ticket-actions">
          <button type="button" class="btn-primary-glow" data-tk-live="${escapeHtml(tk.id)}">🏟️ ライブ再演</button>
          <button type="button" class="btn-outline" data-tk-map="${escapeHtml(tk.id)}">🌌 星座復元</button>
          <button type="button" class="btn-ghost" data-tk-copy="${escapeHtml(tk.id)}">📋 コピー</button>
          <button type="button" class="btn-ghost" data-tk-del="${escapeHtml(tk.id)}">削除</button>
        </div>
      </article>
    `).join('');
  }

  function copySetlistText(title, tracks) {
    const lines = [
      `🌌 SONIC GALAXY SETLIST: ${title}`,
      ...tracks.map((t, i) => `${String(i + 1).padStart(2, '0')}. ${t.trackName} / ${t.artistName} (${t.year})`)
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines).then(() => showToast('📋 セトリをクリップボードにコピーしました！')).catch(() => showToast('コピーに失敗しました'));
    } else {
      showToast('このブラウザでは自動コピー非対応です');
    }
  }

  // -----------------------------
  // Canvas 1: Emotion Galaxy Renderer & Touch Controls
  // -----------------------------
  const gCanvas = dom.galaxyCanvas;
  const gCtx = gCanvas.getContext('2d');
  const bgDust = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2
  }));

  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w: rect.width, h: rect.height, dpr };
  }

  function drawGalaxy(now) {
    if (state.isDocumentHidden) {
      state.rafId = null;
      return;
    }
    if (state.activeTab === 'galaxy') {
      const { w, h, dpr } = resizeCanvas(gCanvas);
      gCtx.save();
      gCtx.scale(dpr, dpr);
      gCtx.clearRect(0, 0, w, h);

      // Subtle quadrant grid axes
      gCtx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
      gCtx.lineWidth = 1;
      gCtx.beginPath();
      gCtx.moveTo(w * 0.5, 16);
      gCtx.lineTo(w * 0.5, h - 16);
      gCtx.moveTo(16, h * 0.5);
      gCtx.lineTo(w - 16, h * 0.5);
      gCtx.stroke();

      // Concentric cosmic radar rings
      gCtx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      [0.2, 0.36, 0.52].forEach((rad) => {
        gCtx.beginPath();
        gCtx.arc(w * 0.5, h * 0.5, Math.min(w, h) * rad, 0, Math.PI * 2);
        gCtx.stroke();
      });

      // Ambient distant stardust
      const sec = now * 0.001;
      for (const d of bgDust) {
        const a = 0.18 + 0.25 * Math.sin(sec * 1.4 + d.phase);
        gCtx.fillStyle = `rgba(203, 213, 225, ${a.toFixed(2)})`;
        gCtx.beginPath();
        gCtx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Mood Warp Pulse Ring
      if (state.moodPulse) {
        const age = (now - state.moodPulse.born) / 1000;
        if (age < 1.5) {
          const pr = age * Math.min(w, h) * 0.42;
          gCtx.strokeStyle = state.moodPulse.color;
          gCtx.globalAlpha = Math.max(0, 1 - age / 1.5) * 0.7;
          gCtx.lineWidth = 2.5;
          gCtx.beginPath();
          gCtx.arc(state.moodPulse.x * w, state.moodPulse.y * h, pr, 0, Math.PI * 2);
          gCtx.stroke();
          gCtx.globalAlpha = 1;
        } else {
          state.moodPulse = null;
        }
      }

      // Two-Artist Emotional Bridge Arcs (when in collisionMode)
      if (state.collisionMode && state.taibanBridges.length) {
        for (const br of state.taibanBridges) {
          if (!isTrackInEra(br.a) && !isTrackInEra(br.b)) continue;
          const ax = br.a.x * w, ay = br.a.y * h;
          const bx = br.b.x * w, by = br.b.y * h;
          const mx = (ax + bx) / 2;
          const my = (ay + by) / 2 - 18;
          gCtx.save();
          gCtx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
          gCtx.lineWidth = 1.6;
          gCtx.setLineDash([4, 4]);
          gCtx.beginPath();
          gCtx.moveTo(ax, ay);
          gCtx.quadraticCurveTo(mx, my, bx, by);
          gCtx.stroke();
          gCtx.restore();
        }
      }

      // Constellation Path Lines & Shooting Comet
      if (state.constellation.length >= 2) {
        gCtx.save();
        gCtx.lineCap = 'round';
        gCtx.lineJoin = 'round';
        gCtx.shadowBlur = 14;
        gCtx.shadowColor = '#fbbf24';
        gCtx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
        gCtx.lineWidth = 2.6;
        gCtx.beginPath();
        state.constellation.forEach((st, idx) => {
          const sx = st.x * w, sy = st.y * h;
          if (idx === 0) gCtx.moveTo(sx, sy);
          else gCtx.lineTo(sx, sy);
        });
        gCtx.stroke();

        // Live Comet along active medley segment
        if (state.isMedleyPlaying && state.medleyIndex >= 0 && state.medleyIndex < state.constellation.length - 1) {
          const s1 = state.constellation[state.medleyIndex];
          const s2 = state.constellation[state.medleyIndex + 1];
          const cx = (s1.x + (s2.x - s1.x) * state.cometProgress) * w;
          const cy = (s1.y + (s2.y - s1.y) * state.cometProgress) * h;
          gCtx.fillStyle = '#ffffff';
          gCtx.shadowColor = '#38bdf8';
          gCtx.shadowBlur = 18;
          gCtx.beginPath();
          gCtx.arc(cx, cy, 4.8, 0, Math.PI * 2);
          gCtx.fill();
        }
        gCtx.restore();
      }

      // Trace Radar Tether Lines
      if (state.pointer.active && state.mode === 'trace') {
        const px = state.pointer.x;
        const py = state.pointer.y;
        const visible = state.tracks.filter(isTrackInEra);
        const nearest = visible
          .map((t) => ({ t, d: Math.hypot(t.x * w - px, t.y * h - py) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 3);

        for (const n of nearest) {
          if (n.d > 140) continue;
          gCtx.strokeStyle = `rgba(56, 189, 248, ${(1 - n.d / 140) * 0.55})`;
          gCtx.lineWidth = 1.3;
          gCtx.beginPath();
          gCtx.moveTo(px, py);
          gCtx.lineTo(n.t.x * w, n.t.y * h);
          gCtx.stroke();
        }

        // Glowing Finger Radar Circle
        const grad = gCtx.createRadialGradient(px, py, 2, px, py, 44);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        gCtx.fillStyle = grad;
        gCtx.beginPath();
        gCtx.arc(px, py, 44, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Draw Music Stars
      const constellationMap = new Map();
      state.constellation.forEach((st, i) => constellationMap.set(st.id, i + 1));

      for (const t of state.tracks) {
        const sx = t.x * w;
        const sy = t.y * h;
        const inEra = isTrackInEra(t);
        const isSelected = state.selectedTrack && state.selectedTrack.id === t.id;
        const isPlaying = state.currentTrack && state.currentTrack.id === t.id && state.isPlaying;
        const cNum = constellationMap.get(t.id);

        const twinkle = 0.85 + 0.25 * Math.sin(sec * 2.5 + t.twinkleOffset);
        const radius = (isSelected || isPlaying ? t.size + 2.6 : t.size) * (inEra ? twinkle : 0.72);
        const alpha = inEra ? 1 : 0.14;

        gCtx.save();
        gCtx.globalAlpha = alpha;

        // Outer Aura Glow
        const auraR = radius * (isPlaying ? 4.2 : isSelected || cNum ? 3.2 : 2.2);
        const glow = gCtx.createRadialGradient(sx, sy, 0.5, sx, sy, auraR);
        glow.addColorStop(0, t.color);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        gCtx.fillStyle = glow;
        gCtx.beginPath();
        gCtx.arc(sx, sy, auraR, 0, Math.PI * 2);
        gCtx.fill();

        // Star Core
        gCtx.fillStyle = isSelected || isPlaying ? '#ffffff' : t.color;
        gCtx.beginPath();
        gCtx.arc(sx, sy, radius * 0.72, 0, Math.PI * 2);
        gCtx.fill();

        // Playing / Selected / Era Highlight Ring
        if (isPlaying || isSelected) {
          gCtx.strokeStyle = isPlaying ? '#fbbf24' : '#ffffff';
          gCtx.lineWidth = 1.8;
          gCtx.beginPath();
          gCtx.arc(sx, sy, radius + 5 + Math.sin(sec * 6) * 1.5, 0, Math.PI * 2);
          gCtx.stroke();
        } else if (state.eraActive && inEra) {
          gCtx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
          gCtx.lineWidth = 1.2;
          gCtx.beginPath();
          gCtx.arc(sx, sy, radius + 3.5, 0, Math.PI * 2);
          gCtx.stroke();
        }

        // Constellation Number Tag
        if (cNum) {
          gCtx.fillStyle = '#fbbf24';
          gCtx.beginPath();
          gCtx.arc(sx + 8, sy - 8, 7.5, 0, Math.PI * 2);
          gCtx.fill();
          gCtx.fillStyle = '#050714';
          gCtx.font = 'bold 9px Outfit, sans-serif';
          gCtx.textAlign = 'center';
          gCtx.textBaseline = 'middle';
          gCtx.fillText(String(cNum), sx + 8, sy - 7.5);
        }

        // Title Label for Selected / Playing Star
        if (isSelected || isPlaying) {
          const label = t.trackName.length > 14 ? `${t.trackName.slice(0, 14)}…` : t.trackName;
          gCtx.font = '700 11px "Noto Sans JP", sans-serif';
          const tw = gCtx.measureText(label).width;
          const lx = clamp(sx, tw / 2 + 12, w - tw / 2 - 12);
          const ly = sy < 48 ? sy + 24 : sy - 18;
          gCtx.fillStyle = 'rgba(5, 7, 20, 0.82)';
          gCtx.beginPath();
          gCtx.roundRect(lx - tw / 2 - 7, ly - 9, tw + 14, 18, 9);
          gCtx.fill();
          gCtx.fillStyle = '#f8fafc';
          gCtx.textAlign = 'center';
          gCtx.textBaseline = 'middle';
          gCtx.fillText(label, lx, ly);
        }

        gCtx.restore();
      }

      gCtx.restore();
    }

    drawStage(now);
    if (state.dualPenlightOpen) {
      drawDualPenlight(now);
    }
    state.rafId = requestAnimationFrame(drawGalaxy);
  }

  function ensureRenderLoop() {
    if (!state.isDocumentHidden && state.rafId === null) {
      state.rafId = requestAnimationFrame(drawGalaxy);
    }
  }

  // Pause ONLY canvas animations when backgrounded; NEVER pause/suspend audio playback
  document.addEventListener('visibilitychange', () => {
    state.isDocumentHidden = Boolean(document.hidden);
    if (state.isDocumentHidden) {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    } else {
      if (state.isPlaying && !audioEngine.useFallback && audioEngine.ctx && audioEngine.ctx.state !== 'running') {
        audioEngine.ctxResumeAttempts += 1;
        audioEngine.ctx.resume().catch(() => {});
      }
      syncPlayerUI();
      updateMediaSession();
      ensureRenderLoop();
      if (state.pendingFinaleOffer) {
        const offer = state.pendingFinaleOffer;
        state.pendingFinaleOffer = null;
        const stub = buildTicketStubData(offer.title, offer.tracks, 'finale');
        openTicketCardModal(stub, { isFinale: true });
      }
    }
    audioEngine.publishDebugState();
  });

  function findNearestStar(px, py, maxDist = 42) {
    const rect = gCanvas.getBoundingClientRect();
    let best = null;
    let bestD = maxDist;
    for (const t of state.tracks) {
      if (!isTrackInEra(t)) continue;
      const d = Math.hypot(t.x * rect.width - px, t.y * rect.height - py);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    return best;
  }

  function handleGalaxyPointer(e, isDown = false) {
    const rect = gCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    state.pointer.x = px;
    state.pointer.y = py;

    const hit = findNearestStar(px, py, state.mode === 'draw' ? 30 : 48);
    if (!hit) return;

    if (state.mode === 'draw') {
      if (addToConstellation(hit)) {
        state.selectedTrack = hit;
        updateSpotlight(hit);
        dom.galaxyHud.textContent = `✨ 星座接続 #${state.constellation.length}: ${hit.trackName} (${hit.artistName})`;
      }
    } else {
      const changed = !state.selectedTrack || state.selectedTrack.id !== hit.id;
      state.selectedTrack = hit;
      updateSpotlight(hit);
      dom.galaxyHud.textContent = `${hit.moodLabel} | ${hit.trackName} — ${hit.artistName} (${hit.year})`;

      if (isDown) {
        clearTimeout(state.auditionTimer);
        state.auditionTimer = null;
        vibrate(8);
        playTrack(hit);
      } else if (state.autoAudition && changed && state.lastAuditionId !== hit.id) {
        state.lastAuditionId = hit.id;
        clearTimeout(state.auditionTimer);
        state.auditionTimer = setTimeout(() => {
          state.auditionTimer = null;
          playTrack(hit);
        }, 220);
      }
    }
  }

  gCanvas.addEventListener('pointerdown', (e) => {
    gCanvas.setPointerCapture(e.pointerId);
    state.pointer.active = true;
    handleGalaxyPointer(e, true);
  });

  gCanvas.addEventListener('pointermove', (e) => {
    if (!state.pointer.active) return;
    handleGalaxyPointer(e, false);
  });

  const endGalaxyPointer = () => { state.pointer.active = false; };
  gCanvas.addEventListener('pointerup', endGalaxyPointer);
  gCanvas.addEventListener('pointercancel', endGalaxyPointer);

  // -----------------------------
  // Canvas 2: Live Venue Time Machine Stage Renderer
  // -----------------------------
  const sCanvas = dom.stageCanvas;
  const sCtx = sCanvas.getContext('2d');
  const crowdLights = Array.from({ length: 84 }, (_, i) => ({
    x: (i + 0.5) / 84 + (Math.random() - 0.5) * 0.015,
    y: 0.64 + Math.random() * 0.22,
    phase: Math.random() * Math.PI * 2,
    row: Math.random()
  }));

  function resolvePenlightColor(idx = 0) {
    if (state.penlightColor === 'auto') {
      // 🤖 曲別フルオート: the penlight colour follows the song's character (tags) when available
      if (state.fullAutoEnabled && state.songAuto && state.songAuto.penlightColor && state.songAuto.trackId === (state.currentTrack && state.currentTrack.id)) {
        return state.songAuto.penlightColor;
      }
      return state.currentTrack ? state.currentTrack.color : '#38bdf8';
    }
    if (state.penlightColor === 'dual') {
      return idx % 2 === 0 ? '#38bdf8' : '#f43f5e';
    }
    return state.penlightColor;
  }

  function triggerStageSfx(type) {
    audioEngine.playStageSfx(type);
    const hapticPatterns = {
      cheer: [18, 45, 28, 45, 22],
      clap: [14, 70, 14, 70, 18],
      spotlight: [24],
      cannon: [45, 35, 65]
    };
    vibrate(hapticPatterns[type] || 18);

    const rect = sCanvas.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 320;

    if (type === 'cheer') {
      for (let i = 0; i < 28; i++) {
        state.stageEffects.particles.push({
          x: Math.random() * w,
          y: h * (0.65 + Math.random() * 0.25),
          vy: -(1.4 + Math.random() * 2.6),
          vx: (Math.random() - 0.5) * 1.2,
          r: 2.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? '#fbbf24' : resolvePenlightColor(i),
          life: 1
        });
      }
      showToast('🙌 会場から大歓声！！');
    } else if (type === 'clap') {
      state.stageEffects.shockwaves.push({
        x: w * 0.5,
        y: h * 0.45,
        r: 12,
        maxR: Math.max(w, h) * 0.65,
        color: '#38bdf8',
        life: 1
      });
    } else if (type === 'spotlight') {
      state.stageEffects.flash = 0.92;
    } else if (type === 'cannon') {
      const colors = ['#e2e8f0', '#fbbf24', '#38bdf8', '#f43f5e', '#a855f7'];
      for (let i = 0; i < 65; i++) {
        const fromLeft = i % 2 === 0;
        state.stageEffects.confetti.push({
          x: fromLeft ? w * 0.08 : w * 0.92,
          y: h * 0.62,
          vx: (fromLeft ? 1 : -1) * (2.5 + Math.random() * 5.2),
          vy: -(4.2 + Math.random() * 5.2),
          w: 4 + Math.random() * 5,
          h: 12 + Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: colors[i % colors.length],
          life: 1
        });
      }
      state.stageEffects.flash = 0.45;
      showToast('🎊 銀テープ発射！！');
    }
  }

  function drawStage(now) {
    if (state.activeTab !== 'live') return;
    const { w, h, dpr } = resizeCanvas(sCanvas);
    sCtx.save();
    sCtx.scale(dpr, dpr);

    const spec = audioEngine.getSpectrum();
    let bass = 0;
    for (let i = 0; i < 8; i++) bass += spec[i];
    bass = bass / (8 * 255); // 0..1
    processBassHaptics(spec, now);

    const t = now * 0.001;
    const mainColor = resolvePenlightColor(0);
    const altColor = state.penlightColor === 'dual' ? '#f43f5e' : '#a855f7';

    // Venue Backdrop & Visual Style (music-dedicated venues: organ halls / vineyard halls / jazz club / live theater)
    const venuePreset = VENUES[resolveVenueKey(state.venue)] || VENUES[DEFAULT_VENUE_KEY];
    const stageStyle = venuePreset.stageStyle || 'organ';
    const stageGlow = venuePreset.stageGlow || '251, 191, 36';
    const stageGlow2 = venuePreset.stageGlow2 || '225, 29, 72';
    const stageCols = venuePreset.stageColors || ['#1b0e08', '#3b1f12', '#0b0504'];
    const isClubStage = stageStyle === 'club';
    const isConcertHallStage = stageStyle === 'organ' || stageStyle === 'vineyard';

    const bg = sCtx.createLinearGradient(0, 0, 0, h);
    if (state.dspBypass) {
      bg.addColorStop(0, '#070b14');
      bg.addColorStop(0.55, '#0f172a');
      bg.addColorStop(1, '#04060d');
    } else {
      bg.addColorStop(0, stageCols[0]);
      bg.addColorStop(0.55, stageCols[1]);
      bg.addColorStop(1, stageCols[2]);
    }
    sCtx.fillStyle = bg;
    sCtx.fillRect(0, 0, w, h);

    // Venue-specific Visual Architecture
    if (state.dspBypass) {
      // Clean Studio Monitor Reference Grid
      sCtx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      sCtx.lineWidth = 1;
      for (let gy = 28; gy < h * 0.72; gy += 28) {
        sCtx.beginPath();
        sCtx.moveTo(16, gy);
        sCtx.lineTo(w - 16, gy);
        sCtx.stroke();
      }
    } else if (stageStyle === 'organ') {
      // Concert hall with pipe organ: curved acoustic canopy ribs + organ facade (Suntory / Opera City / Kitara)
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.18 + bass * 0.16).toFixed(2)})`;
      sCtx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) {
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.12, w * (0.28 + r * 0.14), h * (0.12 + r * 0.06), 0, 0, Math.PI);
        sCtx.stroke();
      }
      // Pipe organ silhouette at centre stage
      const organPipes = 15;
      const organW = Math.min(w * 0.36, 150);
      const organStartX = (w - organW) * 0.5;
      for (let p = 0; p < organPipes; p++) {
        const norm = Math.abs((p / (organPipes - 1)) - 0.5) * 2;
        const pipeH = (1 - norm * 0.45) * h * 0.28 + bass * 8;
        const px = organStartX + (p / (organPipes - 1)) * organW;
        const pGrad = sCtx.createLinearGradient(px, h * 0.42 - pipeH, px, h * 0.42);
        pGrad.addColorStop(0, `rgba(${stageGlow}, 0.50)`);
        pGrad.addColorStop(1, `rgba(${stageGlow}, 0.10)`);
        sCtx.fillStyle = pGrad;
        sCtx.fillRect(px - 2.2, h * 0.42 - pipeH, 4.4, pipeH);
      }
      // Warm acoustic glow from stage
      sCtx.globalCompositeOperation = 'lighter';
      const halo = sCtx.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.38, w * 0.48);
      halo.addColorStop(0, `rgba(${stageGlow}, ${(0.20 + bass * 0.20).toFixed(2)})`);
      halo.addColorStop(0.55, `rgba(${stageGlow2}, ${(0.08 + bass * 0.08).toFixed(2)})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = halo;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'vineyard') {
      // Vineyard-style hall: terraced audience blocks wrapped around the stage (Muza Kawasaki / Tokyo Geigeki / Festival Hall)
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.20 + bass * 0.16).toFixed(2)})`;
      sCtx.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) {
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.44, w * (0.20 + r * 0.13), h * (0.07 + r * 0.055), 0, Math.PI * 0.08, Math.PI * 0.92);
        sCtx.stroke();
      }
      // Stage reflector canopy arc above the stage
      sCtx.strokeStyle = `rgba(${stageGlow2}, ${(0.24 + bass * 0.20).toFixed(2)})`;
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(w * 0.22, h * 0.40);
      sCtx.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.78, h * 0.40);
      sCtx.stroke();
      // Soft stage glow
      sCtx.globalCompositeOperation = 'lighter';
      const vHalo = sCtx.createRadialGradient(w * 0.5, h * 0.40, 8, w * 0.5, h * 0.40, w * 0.44);
      vHalo.addColorStop(0, `rgba(${stageGlow}, ${(0.16 + bass * 0.18).toFixed(2)})`);
      vHalo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = vHalo;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'club') {
      // Intimate jazz club: low ceiling pendant lamps, small stage pool of light, candle-lit tables
      sCtx.save();
      for (let i = 0; i < 5; i++) {
        const lx = w * (0.16 + i * 0.17);
        const ly = h * 0.16 + (i % 2) * h * 0.03;
        const glow = sCtx.createRadialGradient(lx, ly, 1, lx, ly, 46 + bass * 20);
        glow.addColorStop(0, `rgba(${stageGlow}, ${(0.34 + bass * 0.22).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = glow;
        sCtx.beginPath();
        sCtx.arc(lx, ly, 46 + bass * 20, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
        sCtx.lineWidth = 1;
        sCtx.beginPath();
        sCtx.moveTo(lx, 0);
        sCtx.lineTo(lx, ly);
        sCtx.stroke();
      }
      // Small round stage with spotlight pool
      const spot = sCtx.createRadialGradient(w * 0.5, h * 0.44, 6, w * 0.5, h * 0.44, w * 0.30);
      spot.addColorStop(0, `rgba(${stageGlow2}, ${(0.26 + bass * 0.22).toFixed(2)})`);
      spot.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = spot;
      sCtx.beginPath();
      sCtx.ellipse(w * 0.5, h * 0.44, w * 0.30, h * 0.10, 0, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.26 + bass * 0.2).toFixed(2)})`;
      sCtx.lineWidth = 1.6;
      sCtx.beginPath();
      sCtx.ellipse(w * 0.5, h * 0.47, w * 0.24, h * 0.055, 0, 0, Math.PI * 2);
      sCtx.stroke();
      sCtx.restore();
    } else if (stageStyle === 'theater') {
      // Live theater: three tiers of wrap-around balconies around the stage (Tokyo Garden Theater)
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.22 + bass * 0.16).toFixed(2)})`;
      sCtx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) {
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.46, w * (0.26 + r * 0.11), h * (0.10 + r * 0.055), 0, Math.PI * 1.04, Math.PI * 1.96);
        sCtx.stroke();
      }
      // Stage truss line
      sCtx.strokeStyle = `rgba(${stageGlow2}, ${(0.28 + bass * 0.22).toFixed(2)})`;
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(w * 0.18, h * 0.40);
      sCtx.lineTo(w * 0.82, h * 0.40);
      sCtx.stroke();
      sCtx.restore();
    } else if (stageStyle === 'arena') {
      // Kアリーナ横浜: giant LED wall, left/right line-array hangs (K1/K2 + KS28), roof truss, floor light bar
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.20 + bass * 0.14).toFixed(2)})`;
      sCtx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const ty = h * (0.055 + i * 0.032);
        sCtx.beginPath(); sCtx.moveTo(w * 0.04, ty); sCtx.lineTo(w * 0.96, ty); sCtx.stroke();
      }
      const ledW = w * 0.66, ledH = h * 0.30, ledX = (w - ledW) / 2, ledY = h * 0.17;
      const ledGrad = sCtx.createLinearGradient(ledX, ledY, ledX + ledW, ledY + ledH);
      ledGrad.addColorStop(0, `rgba(${stageGlow}, ${(0.20 + bass * 0.30).toFixed(2)})`);
      ledGrad.addColorStop(0.5, `rgba(${stageGlow2}, ${(0.16 + bass * 0.26).toFixed(2)})`);
      ledGrad.addColorStop(1, `rgba(${stageGlow}, ${(0.10 + bass * 0.20).toFixed(2)})`);
      sCtx.fillStyle = ledGrad;
      sCtx.beginPath(); sCtx.roundRect(ledX, ledY, ledW, ledH, 6); sCtx.fill();
      sCtx.strokeStyle = `rgba(${stageGlow}, 0.55)`; sCtx.lineWidth = 1.4; sCtx.stroke();
      sCtx.globalAlpha = 0.20;
      for (let y = ledY + 6; y < ledY + ledH; y += 7) { sCtx.beginPath(); sCtx.moveTo(ledX + 3, y); sCtx.lineTo(ledX + ledW - 3, y); sCtx.stroke(); }
      sCtx.globalAlpha = 1;
      for (const side of [0, 1]) {
        const bx = side === 0 ? w * 0.065 : w * 0.935;
        for (let k = 0; k < 8; k++) {
          const bw = 9 + k * 1.1;
          const by = h * 0.07 + k * 9 + Math.sin(t * 1.4 + k * 0.4 + side) * 0.6;
          sCtx.fillStyle = `rgba(${side === 0 ? stageGlow : stageGlow2}, ${(0.34 + bass * 0.36).toFixed(2)})`;
          sCtx.fillRect(bx - bw / 2, by, bw, 7);
        }
        for (let s2 = 0; s2 < 3; s2++) {
          sCtx.fillStyle = `rgba(${stageGlow2}, ${(0.30 + bass * 0.40).toFixed(2)})`;
          sCtx.fillRect(side === 0 ? w * 0.15 : w * 0.77, h * 0.05 + s2 * 8, 20, 6);
        }
      }
      sCtx.fillStyle = `rgba(${stageGlow}, ${(0.24 + bass * 0.30).toFixed(2)})`;
      sCtx.fillRect(w * 0.14, h * 0.60, w * 0.72, 2);
      sCtx.globalCompositeOperation = 'lighter';
      const aHalo = sCtx.createRadialGradient(w * 0.5, h * 0.34, 10, w * 0.5, h * 0.34, w * 0.55);
      aHalo.addColorStop(0, `rgba(${stageGlow}, ${(0.18 + bass * 0.24).toFixed(2)})`);
      aHalo.addColorStop(0.6, `rgba(${stageGlow2}, ${(0.08 + bass * 0.12).toFixed(2)})`);
      aHalo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = aHalo; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'octagon') {
      // 日本武道館: octagonal roof ribs, rising-sun disc under the roof, wooden dojo floor lines
      sCtx.save();
      for (let r = 0; r < 3; r++) {
        const rx = w * (0.46 - r * 0.11), ry = h * (0.30 - r * 0.07);
        sCtx.strokeStyle = `rgba(${r === 0 ? stageGlow2 : stageGlow}, ${Math.max(0.06, 0.24 + bass * 0.18 - r * 0.03).toFixed(2)})`;
        sCtx.lineWidth = r === 0 ? 2 : 1.3;
        sCtx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = Math.PI / 8 + k * Math.PI / 4;
          const px = w * 0.5 + Math.cos(ang) * rx, py = h * 0.34 + Math.sin(ang) * ry;
          if (k === 0) sCtx.moveTo(px, py); else sCtx.lineTo(px, py);
        }
        sCtx.closePath(); sCtx.stroke();
      }
      sCtx.globalCompositeOperation = 'lighter';
      const sunR = w * 0.13 + bass * 12;
      const sun = sCtx.createRadialGradient(w * 0.5, h * 0.12, 2, w * 0.5, h * 0.12, sunR);
      sun.addColorStop(0, `rgba(248, 113, 113, ${(0.55 + bass * 0.30).toFixed(2)})`);
      sun.addColorStop(0.45, `rgba(239, 68, 68, ${(0.28 + bass * 0.22).toFixed(2)})`);
      sun.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = sun; sCtx.beginPath(); sCtx.arc(w * 0.5, h * 0.12, sunR, 0, Math.PI * 2); sCtx.fill();
      sCtx.globalCompositeOperation = 'source-over';
      sCtx.strokeStyle = `rgba(${stageGlow2}, ${(0.16 + bass * 0.12).toFixed(2)})`;
      sCtx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const fx = w * (0.10 + i * 0.10);
        sCtx.beginPath(); sCtx.moveTo(w * 0.5 + (fx - w * 0.5) * 0.45, h * 0.60); sCtx.lineTo(fx, h * 0.96); sCtx.stroke();
      }
      const oHalo = sCtx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.42, w * 0.46);
      oHalo.addColorStop(0, `rgba(${stageGlow}, ${(0.20 + bass * 0.24).toFixed(2)})`);
      oHalo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = oHalo; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'sphere') {
      // MSG Sphere: 360-degree immersive LED dome rings + wave-field synthesis beams + infrasound core pulse
      sCtx.save();
      sCtx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 6; r++) {
        const rr = w * (0.16 + r * 0.075);
        const hue = r % 2 === 0 ? stageGlow : stageGlow2;
        sCtx.strokeStyle = `rgba(${hue}, ${Math.max(0.05, 0.30 - r * 0.03 + bass * 0.22).toFixed(2)})`;
        sCtx.lineWidth = 1.6 + (r === 0 ? bass * 3 : 0);
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.42, rr, rr * 0.62, Math.sin(t * 0.3 + r) * 0.25, 0, Math.PI * 2);
        sCtx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + t * 0.35;
        const ox = w * 0.5 + Math.cos(ang) * w * 0.46, oy = h * 0.42 + Math.sin(ang) * h * 0.40;
        const ix = w * 0.5 + Math.cos(ang) * w * (0.14 + bass * 0.08), iy = h * 0.42 + Math.sin(ang) * h * (0.10 + bass * 0.05);
        const gr = sCtx.createLinearGradient(ox, oy, ix, iy);
        gr.addColorStop(0, i % 2 === 0 ? `rgba(${stageGlow}, ${(0.22 + bass * 0.25).toFixed(2)})` : `rgba(${stageGlow2}, ${(0.22 + bass * 0.25).toFixed(2)})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.strokeStyle = gr; sCtx.lineWidth = 2;
        sCtx.beginPath(); sCtx.moveTo(ox, oy); sCtx.lineTo(ix, iy); sCtx.stroke();
      }
      const coreR = w * 0.26 + bass * 22;
      const core = sCtx.createRadialGradient(w * 0.5, h * 0.42, 4, w * 0.5, h * 0.42, coreR);
      core.addColorStop(0, `rgba(${stageGlow2}, ${(0.42 + bass * 0.34).toFixed(2)})`);
      core.addColorStop(0.5, `rgba(${stageGlow}, ${(0.18 + bass * 0.16).toFixed(2)})`);
      core.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = core; sCtx.beginPath(); sCtx.arc(w * 0.5, h * 0.42, coreR, 0, Math.PI * 2); sCtx.fill();
      sCtx.restore();
    } else if (stageStyle === 'redrocks') {
      // Red Rocks: Ship Rock & Creation Rock sandstone monoliths, star field, open-air stage pool
      sCtx.save();
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 97) % 100) / 100 * w, sy = ((i * 53) % 42) / 100 * h;
        sCtx.fillStyle = `rgba(255,255,255,${(0.18 + ((i * 37) % 10) / 28).toFixed(2)})`;
        sCtx.fillRect(sx, sy, 1.2, 1.2);
      }
      sCtx.fillStyle = `rgba(${stageGlow2}, 0.16)`;
      sCtx.beginPath(); sCtx.moveTo(0, h * 0.74); sCtx.lineTo(0, h * 0.20); sCtx.lineTo(w * 0.10, h * 0.14); sCtx.lineTo(w * 0.20, h * 0.30); sCtx.lineTo(w * 0.27, h * 0.52); sCtx.lineTo(w * 0.22, h * 0.74); sCtx.closePath(); sCtx.fill();
      sCtx.beginPath(); sCtx.moveTo(w, h * 0.74); sCtx.lineTo(w, h * 0.16); sCtx.lineTo(w * 0.90, h * 0.12); sCtx.lineTo(w * 0.80, h * 0.28); sCtx.lineTo(w * 0.74, h * 0.50); sCtx.lineTo(w * 0.79, h * 0.74); sCtx.closePath(); sCtx.fill();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.26 + bass * 0.20).toFixed(2)})`;
      sCtx.lineWidth = 1.4;
      sCtx.beginPath(); sCtx.moveTo(0, h * 0.20); sCtx.lineTo(w * 0.10, h * 0.14); sCtx.lineTo(w * 0.20, h * 0.30); sCtx.lineTo(w * 0.27, h * 0.52); sCtx.stroke();
      sCtx.beginPath(); sCtx.moveTo(w, h * 0.16); sCtx.lineTo(w * 0.90, h * 0.12); sCtx.lineTo(w * 0.80, h * 0.28); sCtx.lineTo(w * 0.74, h * 0.50); sCtx.stroke();
      sCtx.globalCompositeOperation = 'lighter';
      const rr2 = sCtx.createRadialGradient(w * 0.5, h * 0.50, 6, w * 0.5, h * 0.50, w * 0.36);
      rr2.addColorStop(0, `rgba(${stageGlow}, ${(0.26 + bass * 0.26).toFixed(2)})`);
      rr2.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = rr2; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'shell') {
      // Hollywood Bowl: nested band-shell arches + ribs, stars, warm shell glow
      sCtx.save();
      for (let i = 0; i < 45; i++) {
        const sx = ((i * 71) % 100) / 100 * w, sy = ((i * 41) % 34) / 100 * h;
        sCtx.fillStyle = `rgba(255,255,255,${(0.14 + ((i * 29) % 10) / 30).toFixed(2)})`;
        sCtx.fillRect(sx, sy, 1.2, 1.2);
      }
      for (let r = 0; r < 4; r++) {
        sCtx.strokeStyle = `rgba(${r % 2 === 0 ? stageGlow : stageGlow2}, ${(0.30 - r * 0.04 + bass * 0.18).toFixed(2)})`;
        sCtx.lineWidth = r === 0 ? 2.4 : 1.4;
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.56, w * (0.20 + r * 0.085), h * (0.22 + r * 0.075), 0, Math.PI, Math.PI * 2);
        sCtx.stroke();
      }
      for (let k = -3; k <= 3; k++) {
        sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.12 + bass * 0.10).toFixed(2)})`;
        sCtx.lineWidth = 1;
        sCtx.beginPath(); sCtx.moveTo(w * 0.5, h * 0.56); sCtx.lineTo(w * 0.5 + k * w * 0.105, h * (0.20 + Math.abs(k) * 0.04)); sCtx.stroke();
      }
      sCtx.globalCompositeOperation = 'lighter';
      const sh = sCtx.createRadialGradient(w * 0.5, h * 0.48, 6, w * 0.5, h * 0.48, w * 0.40);
      sh.addColorStop(0, `rgba(${stageGlow}, ${(0.22 + bass * 0.24).toFixed(2)})`);
      sh.addColorStop(0.6, `rgba(${stageGlow2}, ${(0.08 + bass * 0.10).toFixed(2)})`);
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = sh; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'dome') {
      // Royal Albert Hall: dome ribs, hanging acoustic "mushroom" diffusers (1969), tiers of boxes
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.18 + bass * 0.14).toFixed(2)})`;
      sCtx.lineWidth = 1.2;
      for (let k = 0; k < 7; k++) {
        sCtx.beginPath();
        sCtx.ellipse(w * 0.5, h * 0.16, w * (0.10 + k * 0.055), h * 0.30, 0, 0, Math.PI);
        sCtx.stroke();
      }
      for (let i = 0; i < 18; i++) {
        const mx = w * (0.12 + (i % 9) * 0.095), my = h * (0.12 + Math.floor(i / 9) * 0.075);
        const disc = 9 + (i % 3) * 3;
        sCtx.fillStyle = `rgba(${stageGlow2}, ${(0.20 + bass * 0.22).toFixed(2)})`;
        sCtx.beginPath(); sCtx.ellipse(mx, my, disc, disc * 0.34, 0, 0, Math.PI * 2); sCtx.fill();
        sCtx.strokeStyle = `rgba(${stageGlow}, 0.30)`; sCtx.lineWidth = 0.8;
        sCtx.beginPath(); sCtx.moveTo(mx, 0); sCtx.lineTo(mx, my); sCtx.stroke();
      }
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.22 + bass * 0.16).toFixed(2)})`;
      sCtx.lineWidth = 1.6;
      for (let r = 0; r < 2; r++) {
        sCtx.beginPath(); sCtx.ellipse(w * 0.5, h * 0.50, w * (0.30 + r * 0.12), h * (0.11 + r * 0.06), 0, Math.PI * 1.05, Math.PI * 1.95); sCtx.stroke();
      }
      sCtx.globalCompositeOperation = 'lighter';
      const dHalo = sCtx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.42, w * 0.46);
      dHalo.addColorStop(0, `rgba(${stageGlow}, ${(0.20 + bass * 0.22).toFixed(2)})`);
      dHalo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = dHalo; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else if (stageStyle === 'livehouse') {
      // Zepp Haneda: low ceiling truss, mirror ball, flanking JBL line-array stacks, riser glow
      sCtx.save();
      sCtx.strokeStyle = `rgba(${stageGlow}, ${(0.26 + bass * 0.18).toFixed(2)})`;
      sCtx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const ty = h * (0.07 + i * 0.05);
        sCtx.beginPath(); sCtx.moveTo(w * 0.06, ty); sCtx.lineTo(w * 0.94, ty); sCtx.stroke();
      }
      const mbx = w * 0.5, mby = h * 0.12, mbr = Math.min(w * 0.055, 24);
      const mb = sCtx.createRadialGradient(mbx - mbr * 0.3, mby - mbr * 0.3, 1, mbx, mby, mbr);
      mb.addColorStop(0, `rgba(255,255,255,${(0.75 + bass * 0.2).toFixed(2)})`);
      mb.addColorStop(0.5, `rgba(${stageGlow}, 0.55)`);
      mb.addColorStop(1, `rgba(${stageGlow2}, 0.30)`);
      sCtx.fillStyle = mb; sCtx.beginPath(); sCtx.arc(mbx, mby, mbr, 0, Math.PI * 2); sCtx.fill();
      sCtx.strokeStyle = 'rgba(226,232,240,0.35)'; sCtx.lineWidth = 1;
      sCtx.beginPath(); sCtx.moveTo(mbx, 0); sCtx.lineTo(mbx, mby - mbr); sCtx.stroke();
      for (const side of [0, 1]) {
        const bx = side === 0 ? w * 0.10 : w * 0.90;
        for (let k = 0; k < 6; k++) {
          sCtx.fillStyle = `rgba(${side === 0 ? stageGlow : stageGlow2}, ${(0.30 + bass * 0.38).toFixed(2)})`;
          sCtx.fillRect(bx - 10 - k * 0.6, h * (0.16 + k * 0.045), 20 + k * 1.2, 9);
        }
      }
      const lh = sCtx.createRadialGradient(w * 0.5, h * 0.46, 6, w * 0.5, h * 0.46, w * 0.42);
      lh.addColorStop(0, `rgba(${stageGlow}, ${(0.28 + bass * 0.30).toFixed(2)})`);
      lh.addColorStop(0.5, `rgba(${stageGlow2}, ${(0.12 + bass * 0.16).toFixed(2)})`);
      lh.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = lh; sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    } else {
      // Fallback: soft stage glow
      sCtx.save();
      const fHalo = sCtx.createRadialGradient(w * 0.5, h * 0.40, 8, w * 0.5, h * 0.40, w * 0.44);
      fHalo.addColorStop(0, `rgba(${stageGlow}, ${(0.16 + bass * 0.18).toFixed(2)})`);
      fHalo.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = fHalo;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Sweeping Stage Spotlights tailored per venue style (not for direct bypass)
    if (!state.dspBypass) {
      const beamMap = { theater: 6, arena: 8, livehouse: 6, octagon: 5, dome: 6, redrocks: 6, shell: 5, club: 3 };
      const beamCount = stageStyle === 'sphere' ? 0 : (beamMap[stageStyle] || 4);
      const sweepMap = { theater: 1.9, arena: 2.3, livehouse: 2.2, club: 1.5, octagon: 1.6, sphere: 0.9, redrocks: 1.1, shell: 1.2, dome: 1.5 };
      const spreadMap = { theater: 40, arena: 48, livehouse: 34, club: 24, octagon: 38, redrocks: 44, shell: 40, dome: 38 };
      for (let i = 0; i < beamCount; i++) {
        const originX = (w / (beamCount + 1)) * (i + 1);
        const sweepSpeed = sweepMap[stageStyle] || 1.0;
        const angle = Math.sin(t * sweepSpeed + i * 1.3) * (stageStyle === 'club' ? 0.32 : 0.55);
        const spread = spreadMap[stageStyle] || 36;
        const beamColor = i % 2 === 0 ? `rgb(${stageGlow})` : `rgb(${stageGlow2})`;
        sCtx.save();
        sCtx.globalCompositeOperation = 'lighter';
        const grad = sCtx.createLinearGradient(originX, 0, originX + Math.sin(angle) * h, h * 0.78);
        grad.addColorStop(0, beamColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = grad;
        sCtx.globalAlpha = (isConcertHallStage ? 0.10 : 0.15) + bass * (isConcertHallStage ? 0.18 : 0.26) + state.stageEffects.flash * 0.30;
        sCtx.beginPath();
        sCtx.moveTo(originX - 4, 0);
        sCtx.lineTo(originX + 4, 0);
        sCtx.lineTo(originX + Math.sin(angle) * h + spread, h * 0.78);
        sCtx.lineTo(originX + Math.sin(angle) * h - spread, h * 0.78);
        sCtx.closePath();
        sCtx.fill();
        sCtx.restore();
      }
    }

    // Real-time FFT Audio Spectrum Bar on Main Stage Screen
    const barCount = 32;
    const specW = w * 0.78;
    const startX = (w - specW) / 2;
    const baseLine = h * 0.52;
    const barW = specW / barCount - 2;

    for (let i = 0; i < barCount; i++) {
      // Map 32 visual bars across lower-to-upper FFT bins for musical balance
      const binIdx = Math.min(spec.length - 1, Math.floor(i * 1.6));
      const val = spec[binIdx] / 255;
      if (val > audioEngine.peakHold[i]) {
        audioEngine.peakHold[i] = val;
      } else {
        audioEngine.peakHold[i] = Math.max(val, audioEngine.peakHold[i] - 0.014);
      }
      const bh = Math.max(4, val * h * 0.26);
      const bx = startX + i * (barW + 2);
      sCtx.fillStyle = i % 2 === 0 ? mainColor : altColor;
      sCtx.globalAlpha = 0.42 + val * 0.55;
      sCtx.beginPath();
      sCtx.roundRect(bx, baseLine - bh, barW, bh, 3);
      sCtx.fill();

      // Crisp Peak Hold Cap
      const peakY = baseLine - Math.max(6, audioEngine.peakHold[i] * h * 0.26) - 3;
      sCtx.fillStyle = '#f8fafc';
      sCtx.globalAlpha = 0.72;
      sCtx.fillRect(bx, peakY, barW, 2);
    }
    sCtx.globalAlpha = 1;

    // Crowd lights: calm warm glow in concert halls, candle-like in the jazz club, energetic penlights in the live theater
    if (!state.dspBypass) {
      const calmCrowd = isConcertHallStage;
      const isSphereCrowd = stageStyle === 'sphere';
      // LIVE MAX: accelerometer penlight wave (B4) + chorus burst glow (B5)
      const mo = state.motionState;
      const motionOn = state.motionPenlightEnabled && mo.active && (now - (mo.lastAt || 0) < 3000);
      const chorusKick = state.stageEffects.chorusBurst || 0;
      const swayAmp = (isClubStage ? (0.7 + bass * 1.4) : calmCrowd ? (1.2 + bass * 2.5) : (4 + bass * 10))
        * (motionOn ? (1.45 + mo.energy * 2.2) : 1) * (1 + chorusKick * 0.45);
      const swayRate = (isClubStage ? 0.9 : calmCrowd ? 1.4 : (3.6 + bass * 2.5))
        * (motionOn ? (1.12 + mo.energy * 0.9) : 1) * (1 + chorusKick * 0.22);
      for (let i = 0; i < crowdLights.length; i++) {
        const c = crowdLights[i];
        const wavePhase = motionOn ? ((c.x - 0.5) * (mo.x - 0.5) * 8 + (c.y - 0.65) * (mo.y - 0.5) * 5) : 0;
        const sway = Math.sin(t * swayRate + c.phase + wavePhase) * swayAmp;
        const cx = c.x * w + sway;
        const cy = c.y * h - bass * (isClubStage ? 1 : calmCrowd ? 2 : 6) * c.row - chorusKick * 9 * c.row;
        const col = isSphereCrowd
          ? `hsl(${Math.round((i * 37 + t * 40) % 360)}, 95%, 65%)`
          : isClubStage
          ? (i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#fb923c' : '#f9a8d4')
          : calmCrowd
            ? (i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#fbbf24' : '#f59e0b')
            : resolvePenlightColor(i);
        sCtx.fillStyle = col;
        sCtx.globalAlpha = Math.min(1, (isClubStage
          ? (0.20 + c.row * 0.20)
          : calmCrowd ? (0.24 + c.row * 0.28) : (0.45 + c.row * 0.45)) + chorusKick * 0.30 + (motionOn ? mo.energy * 0.28 : 0));
        sCtx.beginPath();
        sCtx.arc(cx, cy, (isClubStage ? 1.6 : 2.1) + c.row * 1.8 + chorusKick * 2.6 + (motionOn ? mo.energy * 1.9 : 0), 0, Math.PI * 2);
        sCtx.fill();
      }
      sCtx.globalAlpha = 1;
    }

    // User's Interactive Swipeable Penlight Beam
    if (state.stagePointer.trail.length > 1) {
      sCtx.save();
      sCtx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < state.stagePointer.trail.length; i++) {
        const p0 = state.stagePointer.trail[i - 1];
        const p1 = state.stagePointer.trail[i];
        const frac = i / state.stagePointer.trail.length;
        sCtx.strokeStyle = mainColor;
        sCtx.globalAlpha = frac * 0.78;
        sCtx.lineWidth = 4 + frac * 14;
        sCtx.lineCap = 'round';
        sCtx.beginPath();
        sCtx.moveTo(p0.x, p0.y);
        sCtx.lineTo(p1.x, p1.y);
        sCtx.stroke();
      }
      // Glowing penlight tip
      const head = state.stagePointer.trail[state.stagePointer.trail.length - 1];
      sCtx.fillStyle = '#ffffff';
      sCtx.shadowBlur = 22;
      sCtx.shadowColor = mainColor;
      sCtx.beginPath();
      sCtx.arc(head.x, head.y, 7, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.restore();

      if (!state.stagePointer.active) {
        state.stagePointer.trail.shift();
      }
    }

    // Shockwaves (Clap)
    for (let i = state.stageEffects.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.stageEffects.shockwaves[i];
      sw.r += 9;
      sw.life -= 0.045;
      if (sw.life <= 0) {
        state.stageEffects.shockwaves.splice(i, 1);
        continue;
      }
      sCtx.strokeStyle = sw.color;
      sCtx.globalAlpha = sw.life * 0.85;
      sCtx.lineWidth = 3;
      sCtx.beginPath();
      sCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      sCtx.stroke();
    }
    sCtx.globalAlpha = 1;

    // Cheer Energy Particles
    for (let i = state.stageEffects.particles.length - 1; i >= 0; i--) {
      const p = state.stageEffects.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      if (p.life <= 0) {
        state.stageEffects.particles.splice(i, 1);
        continue;
      }
      sCtx.fillStyle = p.color;
      sCtx.globalAlpha = p.life;
      sCtx.beginPath();
      sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Silver Tape / Confetti Cannon
    for (let i = state.stageEffects.confetti.length - 1; i >= 0; i--) {
      const cf = state.stageEffects.confetti[i];
      cf.x += cf.vx;
      cf.y += cf.vy;
      cf.vy += 0.16; // gravity
      cf.vx *= 0.985;
      cf.rot += cf.vrot;
      cf.life -= 0.011;
      if (cf.life <= 0 || cf.y > h + 30) {
        state.stageEffects.confetti.splice(i, 1);
        continue;
      }
      sCtx.save();
      sCtx.translate(cf.x, cf.y);
      sCtx.rotate(cf.rot);
      sCtx.globalAlpha = clamp(cf.life * 1.4, 0, 1);
      sCtx.fillStyle = cf.color;
      sCtx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      sCtx.restore();
    }

    // Spotlight Flash Overlay
    if (state.stageEffects.flash > 0.01) {
      sCtx.fillStyle = `rgba(255, 255, 255, ${state.stageEffects.flash * 0.48})`;
      sCtx.fillRect(0, 0, w, h);
      state.stageEffects.flash *= 0.88;
    }
    if (state.stageEffects.chorusBurst) {
      state.stageEffects.chorusBurst *= 0.90;
      if (state.stageEffects.chorusBurst < 0.01) state.stageEffects.chorusBurst = 0;
    }

    sCtx.restore();
  }

  // Stage Penlight Touch / Swipe
  function pushStageTrail(e) {
    const rect = sCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    state.stagePointer.trail.push({ x, y });
    if (state.stagePointer.trail.length > 18) {
      state.stagePointer.trail.shift();
    }
  }

  sCanvas.addEventListener('pointerdown', (e) => {
    sCanvas.setPointerCapture(e.pointerId);
    state.stagePointer.active = true;
    state.stagePointer.trail = [];
    pushStageTrail(e);
    vibrate(8);
  });
  sCanvas.addEventListener('pointermove', (e) => {
    if (!state.stagePointer.active) return;
    pushStageTrail(e);
  });
  const endStagePointer = () => { state.stagePointer.active = false; };
  sCanvas.addEventListener('pointerup', endStagePointer);
  sCanvas.addEventListener('pointercancel', endStagePointer);

  // -----------------------------
  // LIVE Experience Upgrades:
  // 1) Opening Blackout & Inter-track Applause / ENCORE Call
  // 2) Android Bass Haptics & Fullscreen Dual Penlight Mode
  // 3) Post-Show Memorial Digital Ticket & Setlist PNG Card + Stub Collection
  // -----------------------------
  function syncLiveExperienceUI() {
    if (dom.liveStagingToggleBtn) {
      dom.liveStagingToggleBtn.classList.toggle('active', state.liveStagingEnabled);
      dom.liveStagingToggleBtn.setAttribute('aria-pressed', String(state.liveStagingEnabled));
    }
    if (dom.liveStagingToggleLabel) {
      dom.liveStagingToggleLabel.textContent = state.liveStagingEnabled ? 'ON' : 'OFF';
    }
    if (dom.bassHapticsToggleBtn) {
      dom.bassHapticsToggleBtn.classList.toggle('active', state.bassHapticsEnabled);
      dom.bassHapticsToggleBtn.setAttribute('aria-pressed', String(state.bassHapticsEnabled));
    }
    if (dom.bassHapticsToggleLabel) {
      dom.bassHapticsToggleLabel.textContent = state.bassHapticsEnabled ? 'ON' : 'OFF';
    }
    if (dom.dpVibeBtn) {
      dom.dpVibeBtn.classList.toggle('active', state.bassHapticsEnabled);
      dom.dpVibeBtn.textContent = state.bassHapticsEnabled ? '📳 バイブ ON' : '📳 バイブ OFF';
    }
  }

  function toggleLiveStaging() {
    state.liveStagingEnabled = !state.liveStagingEnabled;
    try { markFullAutoManual('staging'); } catch (_) {}
    try { localStorage.setItem(LIVE_STAGING_KEY, state.liveStagingEnabled ? '1' : '0'); } catch (_) {}
    syncLiveExperienceUI();
    audioEngine.publishDebugState();
    vibrate(12);
    showToast(state.liveStagingEnabled ? '✨ LIVE演出（開演暗転・曲間拍手・アンコール）ON' : '🔇 LIVE演出 OFF');
  }

  function toggleBassHaptics() {
    state.bassHapticsEnabled = !state.bassHapticsEnabled;
    try { localStorage.setItem(BASS_HAPTICS_KEY, state.bassHapticsEnabled ? '1' : '0'); } catch (_) {}
    syncLiveExperienceUI();
    audioEngine.publishDebugState();
    if (state.bassHapticsEnabled) {
      vibrate([22, 55, 28]);
      const supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
      showToast(supported ? '📳 低音バイブ連動 ON（重低音ビートに連動振動）' : '📳 低音バイブ ON（対応Android端末で振動します）');
    } else {
      showToast('📳 低音バイブ OFF');
    }
  }

  function processBassHaptics(spec, now) {
    if (!state.bassHapticsEnabled || !state.isPlaying || state.isDocumentHidden) return;
    if (!spec || spec.length < 7) return;
    let sum = 0;
    for (let i = 0; i < 7; i++) sum += spec[i];
    const bass = sum / (7 * 255);
    const hs = state.bassHapticsState;
    const vp = VENUES[resolveVenueKey(state.venue)] || VENUES[DEFAULT_VENUE_KEY];
    const boost = clamp(vp.hapticBoost || 1.0, 0.8, 1.6) * (typeof hapticStrengthMul === 'function' ? hapticStrengthMul() : 1);
    hs.avg = hs.avg * 0.90 + bass * 0.10;
    // 会場別 boost: 大型アリーナ/ライブハウスはより深く長いパルス、間隔も短く（熱狂の体感を強化）
    const threshold = Math.max(0.36, hs.avg * 1.24) / boost;
    if (bass >= threshold && (now - hs.lastVibeAt) >= Math.round(240 / boost)) {
      hs.lastVibeAt = now;
      hs.count += 1;
      hs.lastBoost = boost;
      const pulseMs = clamp(Math.round((14 + (bass - 0.30) * 28) * boost), 16, 70);
      vibrate(pulseMs);
      audioEngine.publishDebugState();
    }
  }

  let encoreBannerTimer = null;
  function showEncoreBanner(text) {
    if (!dom.stageEncoreBanner || !dom.stageEncoreBannerText) return;
    dom.stageEncoreBannerText.textContent = text;
    dom.stageEncoreBanner.classList.remove('hidden');
    clearTimeout(encoreBannerTimer);
    encoreBannerTimer = setTimeout(() => {
      if (dom.stageEncoreBanner) dom.stageEncoreBanner.classList.add('hidden');
    }, 3800);
  }

  function triggerInterTrackApplause() {
    state.lastStagingEvent = 'applause';
    state.stagingEventsCount += 1;
    audioEngine.playInterTrackApplause();
    if (state.bassHapticsEnabled) vibrate([12, 40, 12]);
    // B7: every few tracks a PA-style announcement rolls through the venue PA ("まもなく開演です")
    if (state.liveStagingEnabled && state.stagingEventsCount % 4 === 0) {
      setTimeout(() => { try { playPaAnnouncement(); } catch (_) {} }, 260);
    }
    audioEngine.publishDebugState();
  }

  function triggerEncoreStaging(track) {
    state.lastStagingEvent = 'encore';
    state.stagingEventsCount += 1;
    audioEngine.playEncoreCall();
    vibrate([20, 90, 20, 90, 32]);
    showEncoreBanner(`✨ ENCORE CALL!! — ${track ? track.trackName : 'アンコール突入'} ✨`);
    const imEnc = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : { flashMul: 1 };
    const encMul = clamp(imEnc.flashMul || 1, 1, 1.5);
    state.stageEffects.flash = clamp(0.72 * encMul, 0, 1.1);
    const rect = sCanvas.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 320;
    for (let i = 0; i < Math.round(30 * encMul); i++) {
      state.stageEffects.particles.push({
        x: Math.random() * w,
        y: h * (0.62 + Math.random() * 0.25),
        vy: -(1.6 + Math.random() * 2.8),
        vx: (Math.random() - 0.5) * 1.4,
        r: 2.8 + Math.random() * 3.4,
        color: i % 2 === 0 ? '#fbbf24' : '#f43f5e',
        life: 1
      });
    }
    audioEngine.publishDebugState();
  }

  let blackoutTimers = [];
  function clearBlackoutTimers() {
    blackoutTimers.forEach((id) => clearTimeout(id));
    blackoutTimers = [];
  }

  function closeBlackoutOverlay() {
    clearBlackoutTimers();
    state.blackoutActive = false;
    if (dom.liveBlackoutOverlay) {
      dom.liveBlackoutOverlay.classList.add('hidden');
      dom.liveBlackoutOverlay.classList.remove('phase-murmur', 'phase-blackout', 'phase-roar');
    }
    audioEngine.publishDebugState();
  }

  function startOpeningBlackoutLive() {
    if (!state.liveQueue.length && state.tracks.length) {
      state.liveQueue = state.tracks.slice(0, 20);
      state.liveQueueTitle = '銀河ライブセットリスト';
      state.liveQueueIndex = 0;
      renderLiveQueue();
    }
    if (!state.liveQueue.length) {
      showToast('先に曲またはセットリストを読み込んでください');
      return;
    }

    let targetIdx = state.liveQueue.findIndex((t) => {
      hydrateTrackFromCache(t);
      return Boolean(t.previewUrl) || (t.source === 'yt_favorites' && t.itunesMatchState !== 'none');
    });
    if (targetIdx < 0) targetIdx = 0;
    const firstTrack = state.liveQueue[targetIdx];

    // Synchronously unlock mobile audio & pre-resolve upcoming tracks during the blackout sequence
    audioEngine.ensureSfxContext();
    if (!audioEngine.useFallback) audioEngine.initDsp();
    audioEngine.startKeepAlive();
    prefetchUpcomingYtTracks(state.liveQueue, -1, 5);
    if (firstTrack && !firstTrack.previewUrl && firstTrack.source === 'yt_favorites' && firstTrack.itunesMatchState !== 'none') {
      lazyResolveYtTrackPreview(firstTrack).catch(() => {});
    }

    switchTab('live');

    // If LIVE staging is turned OFF, jump straight into track #1 without blackout animation
    if (!state.liveStagingEnabled || !dom.liveBlackoutOverlay) {
      state.liveQueueIndex = targetIdx;
      playTrack(firstTrack, { fromQueue: true, autoAdvanceOnMissing: true, skipAttempts: 0 });
      return;
    }

    clearBlackoutTimers();
    const opId = ++state.blackoutOpId;
    state.blackoutActive = true;
    state.lastStagingEvent = 'opening_blackout';
    state.stagingEventsCount += 1;

    const venue = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
    const seatLabel = getSeatLabel(state.venue, state.seatPosition);
    dom.blackoutVenueLabel.textContent = `${venue.name} ・ ${seatLabel}`;
    dom.blackoutTrackName.textContent = firstTrack.trackName;
    dom.blackoutTrackArtist.textContent = firstTrack.artistName;
    dom.blackoutTrackPreview.classList.add('hidden');

    const launchFirstTrack = () => {
      if (opId !== state.blackoutOpId) return;
      state.blackoutOpId += 1;
      closeBlackoutOverlay();
      state.liveQueueIndex = targetIdx;
      state.stageEffects.flash = 0.85;
      playTrack(firstTrack, { fromQueue: true, autoAdvanceOnMissing: true, skipAttempts: 0 });
      showToast(`🏟️ ${venue.shortName} 開演！ M1「${firstTrack.trackName}」`);
    };

    dom.liveBlackoutOverlay.classList.remove('hidden', 'phase-blackout', 'phase-roar');
    dom.liveBlackoutOverlay.classList.add('phase-murmur');
    dom.blackoutPhaseTitle.textContent = '場内アナウンス・開演前のざわめき...';
    dom.blackoutPhaseSub.textContent = 'ペンライトを点灯して開演をお待ちください';
    audioEngine.playOpeningSequenceSfx('murmur');
    vibrate([12, 80, 12]);
    audioEngine.publishDebugState();

    blackoutTimers.push(setTimeout(() => {
      if (opId !== state.blackoutOpId) return;
      dom.liveBlackoutOverlay.classList.remove('phase-murmur');
      dom.liveBlackoutOverlay.classList.add('phase-blackout');
      dom.blackoutPhaseTitle.textContent = 'LIGHTS OUT — 客電暗転';
      dom.blackoutPhaseSub.textContent = 'スポットライト掃射... ステージに注目！';
      audioEngine.playOpeningSequenceSfx('blackout');
      vibrate([24, 60, 32]);
    }, 1150));

    blackoutTimers.push(setTimeout(() => {
      if (opId !== state.blackoutOpId) return;
      dom.liveBlackoutOverlay.classList.remove('phase-blackout');
      dom.liveBlackoutOverlay.classList.add('phase-roar');
      dom.blackoutPhaseTitle.textContent = '大歓声！！ SHOWTIME！';
      dom.blackoutPhaseSub.textContent = 'M01 開幕 — 会場のボルテージ最高潮！';
      dom.blackoutTrackPreview.classList.remove('hidden');
      audioEngine.playOpeningSequenceSfx('roar');
      vibrate([35, 45, 50]);
    }, 2350));

    blackoutTimers.push(setTimeout(launchFirstTrack, 3300));
    dom.liveBlackoutOverlay._skipLaunch = launchFirstTrack;
  }

  // ---- Upgrade 2: Fullscreen Dual Penlight Mode ----
  const DUAL_PENLIGHT_PRESETS = [
    { label: '紫×白（乃木坂風）', left: '#a855f7', right: '#f8fafc' },
    { label: '青×赤（対バン）', left: '#38bdf8', right: '#f43f5e' },
    { label: '緑×黄（フェス）', left: '#22c55e', right: '#facc15' },
    { label: '桃×水（エモ）', left: '#ec4899', right: '#22d3ee' },
    { label: '金×橙（アンコール）', left: '#fbbf24', right: '#fb923c' },
    { label: '赤×白（王道ロック）', left: '#ef4444', right: '#f8fafc' }
  ];

  const DUAL_COLOR_SWATCHES = [
    '#a855f7', '#38bdf8', '#f43f5e', '#22c55e',
    '#facc15', '#fb923c', '#ec4899', '#f8fafc'
  ];

  const dualSticks = {
    left: { angle: -0.18, targetAngle: -0.18, vel: 0, burst: 0, trail: [], pointerId: null },
    right: { angle: 0.18, targetAngle: 0.18, vel: 0, burst: 0, trail: [], pointerId: null },
    sparks: []
  };

  function persistDualPenlightColors() {
    try {
      localStorage.setItem(DUAL_PENLIGHT_KEY, JSON.stringify({
        left: state.dualLeftColor,
        right: state.dualRightColor
      }));
    } catch (_) {}
  }

  function setDualPenlightColors(leftHex, rightHex) {
    if (leftHex) state.dualLeftColor = leftHex;
    if (rightHex) state.dualRightColor = rightHex;
    persistDualPenlightColors();
    if (dom.dualLeftColorPicker) dom.dualLeftColorPicker.value = state.dualLeftColor;
    if (dom.dualRightColorPicker) dom.dualRightColorPicker.value = state.dualRightColor;
    if (dom.dpLeftSwatches) {
      dom.dpLeftSwatches.querySelectorAll('.dp-swatch').forEach((el) => {
        el.classList.toggle('active', el.dataset.hex.toLowerCase() === state.dualLeftColor.toLowerCase());
      });
    }
    if (dom.dpRightSwatches) {
      dom.dpRightSwatches.querySelectorAll('.dp-swatch').forEach((el) => {
        el.classList.toggle('active', el.dataset.hex.toLowerCase() === state.dualRightColor.toLowerCase());
      });
    }
    audioEngine.publishDebugState();
  }

  function initDualPenlightControls() {
    if (!dom.dpPresetsRow || !dom.dpLeftSwatches || !dom.dpRightSwatches) return;
    dom.dpPresetsRow.innerHTML = DUAL_PENLIGHT_PRESETS.map((p, idx) => `
      <button type="button" class="dp-preset-btn" data-dp-preset="${idx}">
        <span class="dp-preset-dots">
          <span class="dp-preset-dot" style="background:${p.left}"></span>
          <span class="dp-preset-dot" style="background:${p.right}"></span>
        </span>
        <span>${escapeHtml(p.label)}</span>
      </button>
    `).join('');

    const buildSwatches = (side) => DUAL_COLOR_SWATCHES.map((hex) => `
      <button type="button" class="dp-swatch" data-dp-side="${side}" data-hex="${hex}" style="background:${hex}" aria-label="${side} ${hex}"></button>
    `).join('');
    dom.dpLeftSwatches.innerHTML = buildSwatches('left');
    dom.dpRightSwatches.innerHTML = buildSwatches('right');
    setDualPenlightColors(state.dualLeftColor, state.dualRightColor);
  }

  function openDualPenlight() {
    if (!dom.dualPenlightOverlay) return;
    state.dualPenlightOpen = true;
    state.dualHudHidden = false;
    dom.dualPenlightOverlay.classList.remove('hidden', 'hud-hidden');
    if (dom.dpRestoreHudBtn) dom.dpRestoreHudBtn.classList.add('hidden');
    syncPlayerUI();
    syncLiveExperienceUI();
    ensureRenderLoop();
    if (typeof dom.dualPenlightOverlay.requestFullscreen === 'function') {
      dom.dualPenlightOverlay.requestFullscreen().catch(() => {});
    }
    vibrate(14);
    audioEngine.publishDebugState();
  }

  function closeDualPenlight() {
    state.dualPenlightOpen = false;
    if (dom.dualPenlightOverlay) {
      dom.dualPenlightOverlay.classList.add('hidden');
      dom.dualPenlightOverlay.classList.remove('hud-hidden');
    }
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
    audioEngine.publishDebugState();
  }

  function toggleDualHud(hide) {
    state.dualHudHidden = typeof hide === 'boolean' ? hide : !state.dualHudHidden;
    if (dom.dualPenlightOverlay) {
      dom.dualPenlightOverlay.classList.toggle('hud-hidden', state.dualHudHidden);
    }
    if (dom.dpRestoreHudBtn) {
      dom.dpRestoreHudBtn.classList.toggle('hidden', !state.dualHudHidden);
    }
  }

  function spawnDualSparks(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 2.0 + Math.random() * 5.2;
      dualSticks.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 3.4,
        color,
        life: 1
      });
    }
  }

  function drawDualPenlight(now) {
    if (!state.dualPenlightOpen || !dom.dualPenlightCanvas) return;
    const dpCanvas = dom.dualPenlightCanvas;
    const dpCtx = dpCanvas.getContext('2d');
    const { w, h, dpr } = resizeCanvas(dpCanvas);
    dpCtx.save();
    dpCtx.scale(dpr, dpr);

    const spec = audioEngine.getSpectrum();
    let bass = 0;
    for (let i = 0; i < 8; i++) bass += spec[i];
    bass = bass / (8 * 255);
    processBassHaptics(spec, now);

    const t = now * 0.001;
    dpCtx.fillStyle = '#02040a';
    dpCtx.fillRect(0, 0, w, h);

    const stickSpecs = [
      { key: 'left', pivotX: w * 0.29, pivotY: h * 0.80, color: state.dualLeftColor, baseRest: -0.16, phase: 0 },
      { key: 'right', pivotX: w * 0.71, pivotY: h * 0.80, color: state.dualRightColor, baseRest: 0.16, phase: 1.55 }
    ];

    const tubeLen = Math.min(h * 0.42, 290);
    const handleLen = Math.min(h * 0.12, 76);

    for (const st of stickSpecs) {
      const s = dualSticks[st.key];
      if (s.pointerId === null) {
        const autoSway = Math.sin(t * (state.isPlaying ? 3.8 : 1.9) + st.phase) * (state.isPlaying ? (0.20 + bass * 0.26) : 0.10);
        s.targetAngle = st.baseRest + autoSway;
      }
      s.angle += (s.targetAngle - s.angle) * 0.22;
      s.burst *= 0.88;

      const tipX = st.pivotX + Math.sin(s.angle) * tubeLen;
      const tipY = st.pivotY - Math.cos(s.angle) * tubeLen;
      s.trail.push({ x: tipX, y: tipY });
      if (s.trail.length > 14) s.trail.shift();

      // Ambient colored screen wash per side
      dpCtx.save();
      dpCtx.globalCompositeOperation = 'lighter';
      const auraR = Math.min(w, h) * (0.44 + bass * 0.16 + s.burst * 0.22);
      const aura = dpCtx.createRadialGradient(tipX, tipY + tubeLen * 0.28, 12, tipX, tipY + tubeLen * 0.28, auraR);
      aura.addColorStop(0, st.color);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      dpCtx.globalAlpha = 0.28 + bass * 0.26 + s.burst * 0.34;
      dpCtx.fillStyle = aura;
      dpCtx.beginPath();
      dpCtx.arc(tipX, tipY + tubeLen * 0.28, auraR, 0, Math.PI * 2);
      dpCtx.fill();

      // Motion light trail
      if (s.trail.length > 1) {
        for (let i = 1; i < s.trail.length; i++) {
          const p0 = s.trail[i - 1];
          const p1 = s.trail[i];
          const frac = i / s.trail.length;
          dpCtx.strokeStyle = st.color;
          dpCtx.globalAlpha = frac * (0.38 + s.burst * 0.35);
          dpCtx.lineWidth = 8 + frac * 24;
          dpCtx.lineCap = 'round';
          dpCtx.beginPath();
          dpCtx.moveTo(p0.x, p0.y);
          dpCtx.lineTo(p1.x, p1.y);
          dpCtx.stroke();
        }
      }
      dpCtx.restore();

      // Physical glowing penlight stick
      dpCtx.save();
      dpCtx.translate(st.pivotX, st.pivotY);
      dpCtx.rotate(s.angle);

      // Outer translucent glowing acrylic tube
      dpCtx.shadowBlur = 36 + bass * 26 + s.burst * 38;
      dpCtx.shadowColor = st.color;
      dpCtx.fillStyle = st.color;
      dpCtx.beginPath();
      dpCtx.roundRect(-17, -tubeLen, 34, tubeLen, 17);
      dpCtx.fill();

      // White-hot LED core
      dpCtx.shadowBlur = 16;
      dpCtx.shadowColor = '#ffffff';
      dpCtx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      dpCtx.beginPath();
      dpCtx.roundRect(-7, -tubeLen + 14, 14, tubeLen - 24, 7);
      dpCtx.fill();

      // Collar ring
      dpCtx.shadowBlur = 0;
      dpCtx.fillStyle = '#cbd5e1';
      dpCtx.fillRect(-19, -4, 38, 12);

      // Metallic grip handle
      const gripGrad = dpCtx.createLinearGradient(-15, 0, 15, 0);
      gripGrad.addColorStop(0, '#1e293b');
      gripGrad.addColorStop(0.5, '#475569');
      gripGrad.addColorStop(1, '#0f172a');
      dpCtx.fillStyle = gripGrad;
      dpCtx.beginPath();
      dpCtx.roundRect(-15, 8, 30, handleLen, 10);
      dpCtx.fill();

      // Grip indicator LED
      dpCtx.fillStyle = st.color;
      dpCtx.beginPath();
      dpCtx.arc(0, 26, 4.2, 0, Math.PI * 2);
      dpCtx.fill();

      dpCtx.restore();
    }

    // Spark particles on tap/flash
    for (let i = dualSticks.sparks.length - 1; i >= 0; i--) {
      const sp = dualSticks.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.life -= 0.03;
      if (sp.life <= 0) {
        dualSticks.sparks.splice(i, 1);
        continue;
      }
      dpCtx.fillStyle = sp.color;
      dpCtx.globalAlpha = sp.life;
      dpCtx.beginPath();
      dpCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      dpCtx.fill();
    }
    dpCtx.globalAlpha = 1;
    dpCtx.restore();
  }

  if (dom.dualPenlightCanvas) {
    const dpCanvas = dom.dualPenlightCanvas;
    const updateStickFromPointer = (e, isDown) => {
      const rect = dpCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      let side = null;
      if (dualSticks.left.pointerId === e.pointerId) side = 'left';
      else if (dualSticks.right.pointerId === e.pointerId) side = 'right';
      else if (isDown) {
        side = px < rect.width * 0.5 ? 'left' : 'right';
        dualSticks[side].pointerId = e.pointerId;
      }
      if (!side) return;
      const pivotX = side === 'left' ? rect.width * 0.29 : rect.width * 0.71;
      const pivotY = rect.height * 0.80;
      const ang = clamp(Math.atan2(px - pivotX, Math.max(40, pivotY - py)), -1.05, 1.05);
      dualSticks[side].targetAngle = ang;
      if (isDown) {
        dualSticks[side].burst = 1.0;
        spawnDualSparks(px, py, side === 'left' ? state.dualLeftColor : state.dualRightColor, 18);
        vibrate(14);
      }
    };
    dpCanvas.addEventListener('pointerdown', (e) => {
      dpCanvas.setPointerCapture(e.pointerId);
      updateStickFromPointer(e, true);
    });
    dpCanvas.addEventListener('pointermove', (e) => {
      updateStickFromPointer(e, false);
    });
    const releaseDualPointer = (e) => {
      if (dualSticks.left.pointerId === e.pointerId) dualSticks.left.pointerId = null;
      if (dualSticks.right.pointerId === e.pointerId) dualSticks.right.pointerId = null;
    };
    dpCanvas.addEventListener('pointerup', releaseDualPointer);
    dpCanvas.addEventListener('pointercancel', releaseDualPointer);
  }

  // ---- Upgrade 3: Memorial Digital Ticket & Setlist PNG Card + Stub Collection ----
  const VENUE_TICKET_PALETTES = {
    k_arena_yokohama:  { bg1: '#050a18', bg2: '#12306a', bg3: '#02040c', accent1: '#38bdf8', accent2: '#f43f5e', gold: '#fde68a' },
    elbphilharmonie:   { bg1: '#0a0f1e', bg2: '#1a2b52', bg3: '#05070d', accent1: '#f5c46c', accent2: '#3b82f6', gold: '#fef3c7' },
    sphere_vegas:      { bg1: '#0b0722', bg2: '#2a1763', bg3: '#03020a', accent1: '#8b5cf6', accent2: '#22d3ee', gold: '#e0e7ff' },
    budokan:           { bg1: '#1a0808', bg2: '#4a1512', bg3: '#070303', accent1: '#f87171', accent2: '#fbbf24', gold: '#fee2e2' },
    musikverein:       { bg1: '#1c1206', bg2: '#52300f', bg3: '#0a0603', accent1: '#fcd34d', accent2: '#d97706', gold: '#fef9c3' },
    red_rocks:         { bg1: '#1d0b07', bg2: '#5a1f10', bg3: '#080403', accent1: '#fb923c', accent2: '#ef4444', gold: '#fed7aa' },
    hollywood_bowl:    { bg1: '#0a1024', bg2: '#232a5e', bg3: '#04050c', accent1: '#fde047', accent2: '#f472b6', gold: '#fef9c3' },
    royal_albert_hall: { bg1: '#150c1e', bg2: '#3b1f52', bg3: '#07040a', accent1: '#fbbf24', accent2: '#a855f7', gold: '#fef3c7' },
    zepp_haneda:       { bg1: '#0b0b16', bg2: '#2a1450', bg3: '#030308', accent1: '#ec4899', accent2: '#38bdf8', gold: '#fce7f3' },
    blue_note_tokyo:   { bg1: '#0a0714', bg2: '#241344', bg3: '#04030a', accent1: '#818cf8', accent2: '#f472b6', gold: '#fde68a' }
  };

  function buildTicketStubData(customTitle, customTracks, reason = 'manual') {
    const srcTracks = (Array.isArray(customTracks) && customTracks.length)
      ? customTracks
      : (state.liveQueue.length ? state.liveQueue : state.tracks.slice(0, 20));
    const tracks = srcTracks.slice(0, 20).map((t) => ({
      id: t.id,
      trackName: t.trackName || 'Untitled',
      artistName: t.artistName || 'Artist',
      year: t.year || 2026,
      section: t.section === 'ENCORE' ? 'ENCORE' : 'MAIN',
      previewUrl: t.previewUrl || '',
      artwork: t.artwork || 'favicon.svg',
      source: t.source || null,
      videoId: t.videoId || null,
      playlistId: t.playlistId || null,
      color: t.color || '#38bdf8'
    }));
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const serialSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const venue = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
    const seatLabel = getSeatLabel(state.venue, state.seatPosition);
    return {
      id: `stub_${Date.now()}_${serialSuffix}`,
      serial: `SG-${yyyy}${mm}${dd}-${serialSuffix}`,
      date: `${yyyy}.${mm}.${dd}`,
      venueKey: state.venue,
      venueName: venue.name,
      venueShort: venue.shortName,
      seatKey: state.seatPosition,
      seatLabel,
      acousticLabel: state.bgSafeMode ? '画面オフ安定・直接再生' : state.dspBypass ? '原音フラット' : `RT60 ${venue.rt60Model.mid}s 会場音響`,
      title: (customTitle || state.liveQueueTitle || 'SONIC GALAXY LIVE').replace(/^[🎵🏟️⚡💖🔀📋✨]+\s*/, ''),
      reason,
      tracks
    };
  }

  function truncateCanvasText(ctx, text, maxWidth) {
    const str = String(text || '');
    if (ctx.measureText(str).width <= maxWidth) return str;
    let lo = 0;
    let hi = str.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(str.slice(0, mid) + '…').width <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    return str.slice(0, Math.max(1, lo)) + '…';
  }

  function renderTicketCardPng(stub) {
    const W = 1080;
    const H = 1760;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const pal = VENUE_TICKET_PALETTES[resolveVenueKey(stub.venueKey)] || VENUE_TICKET_PALETTES[DEFAULT_VENUE_KEY];

    // Outer dark cosmic frame
    ctx.fillStyle = '#03050e';
    ctx.fillRect(0, 0, W, H);

    // Ticket card body with rounded corners & side perforation cutouts
    const cardX = 48;
    const cardY = 48;
    const cardW = W - 96;
    const cardH = H - 96;
    const tearY = 448;
    const stubY = 1488;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 40);
    ctx.clip();

    // Rich venue lighting gradient background
    const bg = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    bg.addColorStop(0, pal.bg1);
    bg.addColorStop(0.45, pal.bg2);
    bg.addColorStop(1, pal.bg3);
    ctx.fillStyle = bg;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Sweeping venue spotlight beams
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [0.18, 0.42, 0.65, 0.86].forEach((pos, idx) => {
      const ox = cardX + cardW * pos;
      const beam = ctx.createLinearGradient(ox, cardY, ox + (idx % 2 === 0 ? 180 : -180), cardY + 760);
      beam.addColorStop(0, idx % 2 === 0 ? pal.accent1 : pal.accent2);
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(ox - 16, cardY);
      ctx.lineTo(ox + 16, cardY);
      ctx.lineTo(ox + (idx % 2 === 0 ? 270 : -110), cardY + 760);
      ctx.lineTo(ox + (idx % 2 === 0 ? 90 : -290), cardY + 760);
      ctx.closePath();
      ctx.fill();
    });

    // Subtle glowing crowd bokeh along bottom
    for (let i = 0; i < 36; i++) {
      const bx = cardX + ((hashStr(`bx:${stub.serial}:${i}`) * 0.92 + 0.04) * cardW);
      const by = stubY + 24 + hashStr(`by:${stub.serial}:${i}`) * 180;
      const br = 8 + hashStr(`br:${stub.serial}:${i}`) * 22;
      const glow = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      glow.addColorStop(0, i % 3 === 0 ? pal.gold : (i % 2 === 0 ? pal.accent1 : pal.accent2));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Top metallic holographic stripe
    const stripe = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
    stripe.addColorStop(0, pal.accent1);
    stripe.addColorStop(0.5, pal.gold);
    stripe.addColorStop(1, pal.accent2);
    ctx.fillStyle = stripe;
    ctx.fillRect(cardX, cardY, cardW, 14);

    // Header Kicker & Serial
    ctx.fillStyle = pal.gold;
    ctx.font = '800 24px Outfit, "Noto Sans JP", sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText('SONIC GALAXY  //  LIVE MEMORIAL TICKET', cardX + 52, cardY + 46);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.76)';
    ctx.font = '700 24px Outfit, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(stub.serial, cardX + cardW - 52, cardY + 46);

    // Venue & Seat Pill
    ctx.textAlign = 'left';
    const pillText = `${stub.venueName}  •  座席: ${stub.seatLabel}`;
    ctx.font = '700 28px "Noto Sans JP", sans-serif';
    const pillW = Math.min(cardW - 104, ctx.measureText(pillText).width + 52);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
    ctx.strokeStyle = pal.accent1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX + 52, cardY + 96, pillW, 56, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(truncateCanvasText(ctx, pillText, pillW - 44), cardX + 78, cardY + 111);

    // Date & Acoustic Badge
    ctx.fillStyle = 'rgba(226, 232, 240, 0.84)';
    ctx.font = '700 25px Outfit, "Noto Sans JP", sans-serif';
    ctx.fillText(`DATE: ${stub.date}   |   ${stub.acousticLabel}`, cardX + 52, cardY + 174);

    // Main Setlist Title (up to 2 lines)
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px "Noto Sans JP", Outfit, sans-serif';
    const maxTitleW = cardW - 104;
    const titleStr = String(stub.title || 'SONIC GALAXY LIVE');
    let line1 = titleStr;
    let line2 = '';
    if (ctx.measureText(titleStr).width > maxTitleW) {
      let split = Math.floor(titleStr.length * 0.55);
      while (split > 1 && ctx.measureText(titleStr.slice(0, split)).width > maxTitleW) split--;
      line1 = titleStr.slice(0, split);
      line2 = truncateCanvasText(ctx, titleStr.slice(split), maxTitleW);
    }
    ctx.fillText(line1, cardX + 52, cardY + 230);
    if (line2) {
      ctx.fillText(line2, cardX + 52, cardY + 290);
    }

    // Perforated dashed tear line (top)
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(cardX + 36, tearY);
    ctx.lineTo(cardX + cardW - 36, tearY);
    ctx.stroke();
    ctx.restore();

    // Setlist Header
    ctx.fillStyle = pal.accent1;
    ctx.font = '800 24px Outfit, "Noto Sans JP", sans-serif';
    ctx.fillText(`SETLIST  —  ALL ${stub.tracks.length} TRACKS`, cardX + 52, tearY + 28);

    // Render up to 20 tracks cleanly inside [tearY + 72 .. stubY - 24]
    const listTop = tearY + 74;
    const listAvailH = stubY - listTop - 22;
    const tracks = stub.tracks.slice(0, 20);
    const hasEncore = tracks.some((t) => t.section === 'ENCORE');
    const totalRows = tracks.length + (hasEncore ? 1 : 0);
    const rowH = clamp(Math.floor(listAvailH / Math.max(1, totalRows)), 42, 54);

    let curY = listTop;
    let encoreDrawn = false;
    tracks.forEach((tr, idx) => {
      if (tr.section === 'ENCORE' && !encoreDrawn) {
        encoreDrawn = true;
        // Golden ENCORE divider
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cardX + 52, curY + rowH * 0.48);
        ctx.lineTo(cardX + cardW * 0.34, curY + rowH * 0.48);
        ctx.moveTo(cardX + cardW * 0.66, curY + rowH * 0.48);
        ctx.lineTo(cardX + cardW - 52, curY + rowH * 0.48);
        ctx.stroke();
        ctx.fillStyle = pal.gold;
        ctx.font = '800 23px Outfit, "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ ENCORE ✨', cardX + cardW * 0.5, curY + 8);
        ctx.textAlign = 'left';
        ctx.restore();
        curY += rowH;
      }

      // Subtle alternating row plate
      if (idx % 2 === 0) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
        ctx.beginPath();
        ctx.roundRect(cardX + 44, curY - 3, cardW - 88, rowH - 4, 12);
        ctx.fill();
      }

      const numStr = String(idx + 1).padStart(2, '0');
      const isEn = tr.section === 'ENCORE';
      ctx.fillStyle = isEn ? pal.gold : pal.accent1;
      ctx.font = '800 24px Outfit, monospace';
      ctx.fillText(numStr, cardX + 60, curY + 7);

      let textX = cardX + 114;
      if (isEn) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(textX, curY + 5, 50, 28, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.gold;
        ctx.font = '800 17px Outfit, sans-serif';
        ctx.fillText('EN', textX + 12, curY + 10);
        textX += 64;
      }

      const songMaxW = (cardX + cardW - 60) - textX;
      ctx.font = '700 25px "Noto Sans JP", sans-serif';
      const artistPart = ` / ${tr.artistName}`;
      const artistW = Math.min(260, ctx.measureText(artistPart).width);
      const titleW = Math.max(220, songMaxW - artistW - 10);
      const cleanTitle = truncateCanvasText(ctx, tr.trackName, titleW);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(cleanTitle, textX, curY + 6);

      const drawnTitleW = ctx.measureText(cleanTitle).width;
      ctx.font = '500 21px "Noto Sans JP", sans-serif';
      ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
      const cleanArtist = truncateCanvasText(ctx, artistPart, Math.max(100, songMaxW - drawnTitleW - 6));
      ctx.fillText(cleanArtist, textX + drawnTitleW + 4, curY + 9);

      curY += rowH;
    });

    // Bottom tear line
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(cardX + 36, stubY);
    ctx.lineTo(cardX + cardW - 36, stubY);
    ctx.stroke();
    ctx.restore();

    // Bottom stub metadata + visual barcode
    const uniqueArtists = new Set(stub.tracks.map((t) => t.artistName)).size;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 28px Outfit, "Noto Sans JP", sans-serif';
    ctx.fillText(`ADMIT ONE  •  ${stub.venueShort}`, cardX + 52, stubY + 34);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.82)';
    ctx.font = '600 22px "Noto Sans JP", sans-serif';
    ctx.fillText(`全${stub.tracks.length}曲 / ${uniqueArtists}組アーティスト / ${stub.date}`, cardX + 52, stubY + 78);
    ctx.fillStyle = pal.gold;
    ctx.font = '700 21px Outfit, sans-serif';
    ctx.fillText('SONIC GALAXY LIVE ARCHIVE — MEMORIAL STUB', cardX + 52, stubY + 118);

    // Deterministic crisp barcode on bottom-right
    const bcX = cardX + cardW - 328;
    const bcY = stubY + 32;
    const bcH = 112;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
    let bx = bcX;
    for (let i = 0; i < 42 && bx < cardX + cardW - 52; i++) {
      const hVal = hashStr(`bc:${stub.serial}:${i}`);
      const barW = hVal > 0.65 ? 6 : hVal > 0.3 ? 4 : 2;
      const gap = hVal > 0.5 ? 4 : 3;
      if (i % 2 === 0 || hVal > 0.25) {
        ctx.fillRect(bx, bcY, barW, bcH);
      }
      bx += barW + gap;
    }
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = '600 18px Outfit, monospace';
    ctx.fillText(stub.serial, bcX + 26, bcY + bcH + 10);

    ctx.restore();

    // Ticket border outline + semicircular perforation notches on both edges
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 40);
    ctx.stroke();

    ctx.fillStyle = '#03050e';
    [tearY, stubY].forEach((ny) => {
      ctx.beginPath();
      ctx.arc(cardX, ny, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cardX + cardW, ny, 24, 0, Math.PI * 2);
      ctx.fill();
    });

    return canvas.toDataURL('image/png');
  }

  function openTicketCardModal(stub, options = {}) {
    if (!dom.ticketCardModal || !stub) return;
    const dataUrl = renderTicketCardPng(stub);
    state.activeTicketStub = stub;
    state.activeTicketDataUrl = dataUrl;

    if (dom.ticketModalBadge) {
      dom.ticketModalBadge.textContent = options.isFinale
        ? '🎉 LIVE FINALE — 終演記念チケット'
        : '🎫 MEMORIAL DIGITAL TICKET';
    }
    if (dom.ticketModalHeading) {
      dom.ticketModalHeading.textContent = options.isFinale
        ? '終演おめでとうございます！参戦記念カードを作成しました'
        : '参戦記念デジタルチケット＆セトリ画像';
    }
    if (dom.ticketCardPreviewImg) {
      dom.ticketCardPreviewImg.src = dataUrl;
    }
    if (dom.ticketModalMeta) {
      dom.ticketModalMeta.textContent = `${stub.venueName}（${stub.seatLabel}） ・ ${stub.date} ・ 全${stub.tracks.length}曲 ・ ${stub.serial}`;
    }
    dom.ticketCardModal.classList.remove('hidden');
    audioEngine.publishDebugState();
  }

  function closeTicketCardModal() {
    if (dom.ticketCardModal) dom.ticketCardModal.classList.add('hidden');
  }

  function downloadActiveTicketPng(stub = state.activeTicketStub, dataUrl = state.activeTicketDataUrl) {
    if (!stub) return;
    const url = dataUrl || renderTicketCardPng(stub);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sonic-galaxy-${stub.serial.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    vibrate(18);
    showToast(`⬇️ 参戦記念チケットPNGを保存しました (${stub.serial}.png)`);
  }

  function loadTicketStubs() {
    try {
      const raw = JSON.parse(localStorage.getItem(TICKET_STUBS_KEY) || '[]');
      state.ticketStubs = Array.isArray(raw) ? raw : [];
    } catch (_) {
      state.ticketStubs = [];
    }
    renderTicketStubs();
  }

  function saveTicketStubToCollection(stub = state.activeTicketStub) {
    if (!stub) return;
    const exists = state.ticketStubs.some((s) => s.id === stub.id || s.serial === stub.serial);
    if (!exists) {
      state.ticketStubs.unshift(stub);
      state.ticketStubs = state.ticketStubs.slice(0, 20);
      try {
        localStorage.setItem(TICKET_STUBS_KEY, JSON.stringify(state.ticketStubs));
      } catch (_) {}
      renderTicketStubs();
      audioEngine.publishDebugState();
      vibrate(16);
      showToast('🗂️ 半券コレクションに保存しました！');
    } else {
      showToast('すでに半券コレクションに保存済みです ✨');
    }
  }

  function renderTicketStubs() {
    if (dom.stubCountBadge) {
      dom.stubCountBadge.textContent = `${state.ticketStubs.length}枚`;
    }
    if (!dom.ticketStubsContainer) return;
    if (!state.ticketStubs.length) {
      dom.ticketStubsContainer.innerHTML = `
        <div class="glass-card empty-tickets">
          <p>まだ参戦記念の半券カードがありません。</p>
          <p>「🖼️ 今のライブでPNG作成」またはセトリ終演時に自動で発行・保存できます！</p>
        </div>
      `;
      return;
    }
    dom.ticketStubsContainer.innerHTML = state.ticketStubs.map((s) => {
      const pal = VENUE_TICKET_PALETTES[resolveVenueKey(s.venueKey)] || VENUE_TICKET_PALETTES[DEFAULT_VENUE_KEY];
      return `
        <article class="stub-card" data-stub-id="${escapeHtml(s.id)}" style="background: linear-gradient(135deg, ${pal.bg1}, ${pal.bg2}); border-color: ${pal.accent1}66;">
          <div class="stub-card-top">
            <span class="stub-serial">${escapeHtml(s.serial)}</span>
            <span class="stub-date">${escapeHtml(s.date)}</span>
          </div>
          <div class="stub-title">${escapeHtml(s.title)}</div>
          <div class="stub-meta">${escapeHtml(s.venueName)} ・ ${escapeHtml(s.seatLabel)} ・ 全${s.tracks.length}曲</div>
          <div class="stub-actions">
            <button type="button" class="btn-primary-glow" data-stub-view="${escapeHtml(s.id)}">🖼️ 画像を見る</button>
            <button type="button" class="btn-outline" data-stub-dl="${escapeHtml(s.id)}">⬇ PNG</button>
            <button type="button" class="btn-outline" data-stub-replay="${escapeHtml(s.id)}">🏟️ 再演</button>
            <button type="button" class="btn-ghost" data-stub-del="${escapeHtml(s.id)}">削除</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function handleLiveFinale(title, tracks) {
    if (!Array.isArray(tracks) || !tracks.length) return;
    state.lastStagingEvent = 'finale';
    state.stagingEventsCount += 1;
    if (state.liveStagingEnabled) {
      audioEngine.playOpeningSequenceSfx('roar');
    }
    if (state.isDocumentHidden) {
      state.pendingFinaleOffer = { title, tracks: [...tracks] };
      audioEngine.publishDebugState();
      return;
    }
    if (state.afterglowEnabled) {
      // B8: Afterglow mode — applause, lingering venue tail and a recap; the ticket is one tap away.
      showAfterglowOverlay(title, tracks);
      showToast('🌙 全曲終演 — 余韻モードで今日の参戦を振り返ろう');
      return;
    }
    const stub = buildTicketStubData(title, tracks, 'finale');
    openTicketCardModal(stub, { isFinale: true });
    showToast('🎉 全曲終演！参戦記念デジタルチケットを発行しました');
  }

  // -----------------------------
  // LIVE MAX (2026-12): Sound Quality + Live Immersion Engines
  // -----------------------------
  function playPaChime() {
    try {
      const ctx = audioEngine.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 880.0, 1318.51].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.22);
        g.gain.setValueAtTime(0.0001, now + i * 0.22);
        g.gain.exponentialRampToValueAtTime(0.16, now + i * 0.22 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 0.7);
        osc.connect(g);
        audioEngine.playCrowdOut(ctx, g);
        osc.start(now + i * 0.22);
        osc.stop(now + i * 0.22 + 0.75);
      });
    } catch (_) {}
  }

  // PA-style venue announcement between set blocks ("まもなく開演です") — chime + optional Japanese voice
  function playPaAnnouncement(text) {
    playPaChime();
    try {
      if (typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined' && !state.isDocumentHidden) {
        const u = new SpeechSynthesisUtterance(text || 'まもなく開演です。ごゆっくりお楽しみください。');
        u.lang = 'ja-JP';
        u.rate = 0.95;
        u.pitch = 0.92;
        u.volume = 0.75;
        const voices = window.speechSynthesis.getVoices() || [];
        const ja = voices.find((v) => /^ja/i.test(v.lang));
        if (ja) u.voice = ja;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
    if (dom.stageEncoreBanner && dom.stageEncoreBannerText) showEncoreBanner('🔔 場内アナウンス — まもなく開演です');
  }

  // B5: Chorus / peak detection auto staging — fires cheer, penlight burst, heat rise & flash
  function triggerChorusBurst(heat = 0.6, bassShare = 0.3) {
    if (!state.liveStagingEnabled) return;
    state.lastStagingEvent = 'chorus';
    state.stagingEventsCount += 1;
    // 💥 IMPACT BOOST: the chorus explosion is scaled by the boost tier (bigger flash, bigger roar, more particles)
    const imBurst = (typeof getImpactTierEffective === 'function') ? getImpactTierEffective() : { flashMul: 1, chorusMul: 1 };
    const fMul = clamp(imBurst.flashMul || 1, 1, 1.6);
    const cMul = clamp(imBurst.chorusMul || 1, 1, 1.5);
    state.stageEffects.chorusBurst = clamp((0.55 + heat * 0.55 + bassShare * 0.25) * cMul, 0.45, 1.45);
    state.stageEffects.flash = Math.max(state.stageEffects.flash || 0, clamp((0.42 + heat * 0.35) * fMul, 0, 1.15));
    // 🎙️ LIVE音源: the crowd is already in the recording, so only the light / penlight show fires
    if (!isLiveSourceTrack(state.currentTrack)) {
      audioEngine.playStageSfx('cheer', { level: 1.0 });
      // second roar wave 380 ms later: bigger, wider, more obvious
      setTimeout(() => { try { audioEngine.playStageSfx('cheer', { level: 0.8 }); } catch (_) {} }, 380);
    }
    if (state.bassHapticsEnabled) vibrate([22, 26, 30, 22, 40]);
    const rect = sCanvas.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 320;
    const nParticles = Math.round(40 * cMul * cMul);
    for (let i = 0; i < nParticles; i++) {
      state.stageEffects.particles.push({
        x: Math.random() * w,
        y: h * (0.56 + Math.random() * 0.36),
        vy: -(1.8 + Math.random() * 3.6),
        vx: (Math.random() - 0.5) * 1.8,
        r: 2.4 + Math.random() * 3.8,
        color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f43f5e' : resolvePenlightColor(i),
        life: 1
      });
    }
    showEncoreBanner('🔥 サビ突入!! 客席のボルテージ MAX!!');
    showToast('🔥 サビ検知 — ペンライト＆歓声が爆発！');
    audioEngine.publishDebugState();
  }

  // B4: Accelerometer-driven penlight wave (iOS permission aware; drag fallback already works on canvas)
  function handleDeviceMotion(e) {
    const m = state.motionState;
    if (!state.motionPenlightEnabled) return;
    const a = e.accelerationIncludingGravity || e.acceleration;
    if (!a) return;
    const now = performance.now();
    const ax = a.x || 0;
    const ay = a.y || 0;
    const az = a.z || 0;
    m.x = clamp(m.x * 0.82 + clamp(0.5 + ax / 14, 0, 1) * 0.18, 0, 1);
    m.y = clamp(m.y * 0.82 + clamp(0.5 + ay / 14, 0, 1) * 0.18, 0, 1);
    const mag = Math.hypot(ax, ay, az);
    const shake = clamp(Math.abs(mag - 9.81) / 13, 0, 1);
    m.energy = m.energy * 0.86 + shake * 0.14;
    if (shake > 0.55 && now - (m.lastShakeAt || 0) > 170) {
      m.lastShakeAt = now;
      m.shakeCount += 1;
      if (state.bassHapticsEnabled) vibrate(10);
    }
    m.lastAt = now;
    m.active = true;
    m.eventCount = (m.eventCount || 0) + 1;
  }

  async function toggleMotionPenlight(opts = {}) {
    const auto = !!(opts && opts.auto);
    if (state.motionPenlightEnabled) {
      state.motionPenlightEnabled = false;
      state.motionState.active = false;
      window.removeEventListener('devicemotion', handleDeviceMotion);
      if (!auto) showToast('📱 センサー連動ペンライト OFF');
      updateLiveMaxUI();
      try { updateFullAutoUI(); } catch (_) {}
      audioEngine.publishDebugState();
      return;
    }
    if (typeof window.DeviceMotionEvent === 'undefined') {
      if (auto) state.fullAutoSensors.motion = 'unsupported';
      else showToast('📱 この端末は加速度センサー非対応：ステージを指でドラッグするとペンライトを振れます');
      try { updateFullAutoUI(); } catch (_) {}
      return;
    }
    if (typeof window.DeviceMotionEvent.requestPermission === 'function') {
      try {
        const res = await window.DeviceMotionEvent.requestPermission();
        state.motionState.permission = res;
        if (res !== 'granted') {
          if (auto) state.fullAutoSensors.motion = 'denied';
          showToast(auto
            ? '🤖 ペンライト操作のセンサーは許可されなかったためOFFのまま（画面ドラッグで代用できます）'
            : '📱 モーションセンサーの許可が必要です（ブラウザ設定から許可してください）');
          try { updateFullAutoUI(); } catch (_) {}
          audioEngine.publishDebugState();
          return;
        }
      } catch (err) {
        state.motionState.permission = 'denied';
        if (auto) state.fullAutoSensors.motion = 'denied';
        showToast(auto
          ? '🤖 ペンライト操作のセンサー許可を取得できなかったためOFFのまま（画面ドラッグで代用できます）'
          : '📱 モーション許可を取得できませんでした。画面ドラッグで代用できます');
        try { updateFullAutoUI(); } catch (_) {}
        audioEngine.publishDebugState();
        return;
      }
    } else {
      state.motionState.permission = 'granted';
    }
    window.addEventListener('devicemotion', handleDeviceMotion);
    state.motionPenlightEnabled = true;
    state.motionState.active = true;
    state.motionState.lastAt = performance.now();
    showToast(auto
      ? '🤖 フルオート：センサー連動ペンライトを自動ON（スマホを振ると客席の光の波が流れます）'
      : '📱 センサー連動ペンライト ON — スマホを振ると客席の光の波が流れます');
    updateLiveMaxUI();
    try { updateFullAutoUI(); } catch (_) {}
    audioEngine.publishDebugState();
  }

  // B6: Sing along through the venue's own impulse response
  async function toggleMicSing(opts = {}) {
    const auto = !!(opts && opts.auto);
    if (state.micSingEnabled) { stopMicSing(auto); return; }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      state.micState.error = 'unsupported';
      if (auto) state.fullAutoSensors.mic = 'unsupported';
      else showToast('🎤 このブラウザはマイク入力に対応していません');
      try { updateFullAutoUI(); } catch (_) {}
      audioEngine.publishDebugState();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
        video: false
      });
      if (!audioEngine.ctx) audioEngine.initDsp();
      const ctx = audioEngine.ctx || audioEngine.ensureSfxContext();
      if (!ctx) throw new Error('noctx');
      if (ctx.state !== 'running') { try { await ctx.resume(); } catch (_) {} }
      const src = ctx.createMediaStreamSource(stream);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 110; hp.Q.value = 0.7071;
      const dry = ctx.createGain(); dry.gain.value = 0.22;
      const wet = ctx.createGain(); wet.gain.value = 0.62;
      src.connect(hp);
      hp.connect(dry);
      dry.connect(audioEngine.analyser || ctx.destination);
      if (audioEngine.dspReady && audioEngine.convolver) {
        hp.connect(wet);
        wet.connect(audioEngine.convolver);
      }
      state.micNodes = { stream, src, hp, dry, wet };
      state.micSingEnabled = true;
      state.micState.active = true;
      state.micState.error = '';
      if (auto) state.fullAutoSensors.mic = 'done';
      showToast(auto
        ? '🤖 フルオート：マイク合唱を自動ON（許可済みのマイクで、あなたの声が会場の残響を通って返ります）'
        : '🎤 マイク合唱 ON — あなたの声が会場の残響を通って返ります（ヘッドホン推奨）');
      updateLiveMaxUI();
      try { updateFullAutoUI(); } catch (_) {}
      audioEngine.publishDebugState();
    } catch (err) {
      state.micState.error = (err && err.name) ? err.name : 'error';
      state.micSingEnabled = false;
      state.micState.active = false;
      if (auto) state.fullAutoSensors.mic = (state.micState.error === 'NotAllowedError') ? 'denied' : 'prompt';
      showToast(auto
        ? (state.micState.error === 'NotAllowedError'
          ? '🤖 マイク権限が拒否されているためマイク合唱はOFFのまま（サイト設定で許可すると自動でONになります）'
          : '🤖 マイクを開始できなかったためマイク合唱はOFFのまま（マイクを確認してください）')
        : (state.micState.error === 'NotAllowedError'
          ? '🎤 マイク権限が拒否されました（ブラウザのサイト設定からマイクを許可してください）'
          : '🎤 マイクを開始できませんでした（マイクが未接続か使用中です）'));
      updateLiveMaxUI();
      try { updateFullAutoUI(); } catch (_) {}
      audioEngine.publishDebugState();
    }
  }

  function stopMicSing(opts = {}) {
    const auto = !!(opts && opts.auto);
    try {
      const n = state.micNodes;
      if (n) {
        try { n.src.disconnect(); } catch (_) {}
        try { n.hp.disconnect(); } catch (_) {}
        try { n.dry.disconnect(); } catch (_) {}
        try { n.wet.disconnect(); } catch (_) {}
        if (n.stream && n.stream.getTracks) n.stream.getTracks().forEach((t) => t.stop());
      }
    } catch (_) {}
    state.micNodes = null;
    state.micSingEnabled = false;
    state.micState.active = false;
    if (!auto) showToast('🎤 マイク合唱 OFF');
    updateLiveMaxUI();
    try { updateFullAutoUI(); } catch (_) {}
    audioEngine.publishDebugState();
  }

  // B7: Show-start countdown (from a clock time entered in the LIVE tab)
  function setShowCountdownFromInput() {
    const raw = dom.lmCountdownInput ? dom.lmCountdownInput.value : '';
    if (!/^\d{2}:\d{2}$/.test(raw)) {
      showToast('⏱ 開演時刻を入力してください（例 18:30）');
      return;
    }
    const [hh, mm] = raw.split(':').map(Number);
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if (target.getTime() <= now.getTime() + 1000) target.setDate(target.getDate() + 1);
    state.countdownTarget = target.getTime();
    state.countdownRunning = true;
    try { localStorage.setItem('sonic_galaxy_countdown_v1', JSON.stringify({ target: state.countdownTarget, hhmm: raw })); } catch (_) {}
    startCountdownTicker();
    updateCountdownDisplay();
    showToast(`⏱ 開演カウントダウン開始 — ${hh}:${mm} 開演`);
    audioEngine.publishDebugState();
  }

  function clearShowCountdown() {
    state.countdownRunning = false;
    state.countdownTarget = 0;
    if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; }
    try { localStorage.removeItem('sonic_galaxy_countdown_v1'); } catch (_) {}
    updateCountdownDisplay();
    showToast('⏱ 開演カウントダウンを解除しました');
    audioEngine.publishDebugState();
  }

  function startCountdownTicker() {
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    state.countdownTimer = setInterval(updateCountdownDisplay, 1000);
  }

  function updateCountdownDisplay() {
    if (!dom.lmCountdownDisplay) return;
    if (!state.countdownTarget) {
      dom.lmCountdownDisplay.textContent = '開演時刻をセットするとカウントダウン開始';
      return;
    }
    const diff = state.countdownTarget - Date.now();
    if (diff <= 0) {
      dom.lmCountdownDisplay.textContent = '🎉 開演時刻です！ SHOWTIME!!';
      if (state.countdownRunning) {
        state.countdownRunning = false;
        if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; }
        // 🤖 開演時刻 → 会場の外の環境音（エントランス等）を止めて会場内へ
        try { fullAutoExteriorForPhase('off'); } catch (_) {}
        playPaAnnouncement('まもなく開演です。ごゆっくりお楽しみください。');
        if (state.liveStagingEnabled && typeof startOpeningBlackoutLive === 'function') {
          setTimeout(() => startOpeningBlackoutLive(), 1800);
        }
        audioEngine.publishDebugState();
      }
      return;
    }
    const total = Math.floor(diff / 1000);
    const hh = String(Math.floor(total / 3600)).padStart(2, '0');
    const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const ss = String(total % 60).padStart(2, '0');
    dom.lmCountdownDisplay.textContent = `🔥 開演まで ${hh}:${mm}:${ss}`;
  }

  // B8: Afterglow mode — applause, lingering reverb and a recap of today's show
  function showAfterglowOverlay(title, tracks) {
    state.afterglowActive = true;
    state.afterglowData = { title, tracks: [...tracks] };
    const venue = VENUES[resolveVenueKey(state.venue)] || VENUES[DEFAULT_VENUE_KEY];
    const log = state.sessionLog;
    const mins = Math.max(1, Math.round((Date.now() - log.startedAt) / 60000));
    const heatPct = Math.round(clamp(log.maxHeat || 0, 0, 1) * 100);
    if (dom.lmAfterglowTitle) dom.lmAfterglowTitle.textContent = `🌙 終演 — ${title}`;
    if (dom.lmAfterglowStats) {
      dom.lmAfterglowStats.innerHTML = `
        <div class="afterglow-row"><span>会場</span><b>${escapeHtml(venue.name)} ・ ${escapeHtml(getSeatLabel(state.venue, state.seatPosition))}</b></div>
        <div class="afterglow-row"><span>セトリ</span><b>全${tracks.length}曲</b></div>
        <div class="afterglow-row"><span>再生した曲</span><b>${log.tracksPlayed.length}曲</b></div>
        <div class="afterglow-row"><span>サビ検知</span><b>${log.chorusCount}回</b></div>
        <div class="afterglow-row"><span>最高熱狂</span><b>${heatPct}%</b></div>
        <div class="afterglow-row"><span>参戦時間</span><b>約${mins}分</b></div>
        <div class="afterglow-row"><span>ペンライト振り</span><b>${state.motionState.shakeCount}回</b></div>
      `;
    }
    if (dom.lmAfterglowOverlay) dom.lmAfterglowOverlay.classList.remove('hidden');
    audioEngine.playInterTrackApplause();
    // 🤖 終演 → 退場後の街の音へ自動で切り替え
    try { fullAutoExteriorForPhase('exit'); } catch (_) {}
    if (state.bassHapticsEnabled) vibrate([14, 50, 14, 50, 20]);
    audioEngine.publishDebugState();
  }

  function closeAfterglowOverlay() {
    state.afterglowActive = false;
    if (dom.lmAfterglowOverlay) dom.lmAfterglowOverlay.classList.add('hidden');
    try {
      if (state.fullAutoEnabled && !(state.fullAutoManual || {}).exterior && state.exteriorAmbience === 'exit') fullAutoExteriorForPhase('off');
    } catch (_) {}
    audioEngine.publishDebugState();
  }

  function replayFromAfterglow() {
    const data = state.afterglowData;
    closeAfterglowOverlay();
    if (data && data.tracks && data.tracks.length) {
      const keepShuffle = !!state.shuffleEnabled;
      const prevBase = Array.isArray(state.shuffleBase) ? state.shuffleBase : null;
      const tracks = data.tracks.map((t) => Object.assign({}, t));
      if (keepShuffle) fisherYatesShuffle(tracks);
      state.liveQueue = tracks;
      state.liveQueueTitle = data.title;
      state.liveQueueIndex = 0;
      if (keepShuffle) {
        // keep the ORIGINAL (pre-shuffle) order for OFF, so turning shuffle off still restores the real setlist order
        state.shuffleBase = (prevBase && prevBase.length === data.tracks.length ? prevBase : data.tracks).map((t) => Object.assign({}, t));
        state.shuffleSig = shuffleSignature(state.liveQueue);
      }
      renderLiveQueue();
      switchTab('live');
      playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true, skipAttempts: 0 });
      showToast(keepShuffle ? '🎬 アンコール再演スタート！（🔀 新しくシャッフル）' : '🎬 アンコール再演スタート！');
    }
  }

  // 🌍 WORLD 3) device-specific correction EQ helpers
  function getDeviceEqBands() {
    if (!state.deviceCorrectEnabled) return [0, 0, 0, 0, 0, 0];
    const p = state.deviceProfile;
    if (!p || !Array.isArray(p.bands) || p.bands.length !== 6) return [0, 0, 0, 0, 0, 0];
    return p.bands.map((v) => clamp(Number(v) || 0, -4, 4));
  }
  // 🌍 WORLD 3) auto-detect the connected device model (Soundcore Liberty 4 Pro …) from the audio-output labels.
  // Unknown models fall back to a simple class-based profile (headphone / speaker); an unidentified 'auto' output
  // gets no correction at all (we never guess EQ for a device we cannot see).
  async function detectDeviceProfile(joinedHint, pickHint) {
    try {
      if (state.deviceProfile && state.deviceProfile.source === 'manual') return state.deviceProfile;
      let joined = joinedHint;
      if (joined == null) {
        joined = '';
        try {
          const md = navigator.mediaDevices;
          if (md && typeof md.enumerateDevices === 'function') {
            const devs = await md.enumerateDevices();
            joined = (devs || []).filter((d) => d.kind === 'audiooutput').map((d) => String(d.label || '').trim()).filter(Boolean).join(' | ').toLowerCase();
          }
        } catch (_) {}
      }
      const pick = pickHint || (state.outputAuto && state.outputAuto.detected) || state.outputProfile || 'auto';
      let m = (typeof WORLD !== 'undefined' && WORLD) ? WORLD.matchDeviceProfile(joined) : null;
      let source = 'auto';
      if (!m && typeof WORLD !== 'undefined' && WORLD) {
        if (pick === 'headphone') { m = WORLD.deviceProfileByKey('generic-hp'); source = 'generic'; }
        else if (pick === 'speaker' || pick === 'phone' || pick === 'car') { m = WORLD.deviceProfileByKey('generic-spk'); source = 'generic'; }
      }
      const prevKey = state.deviceProfile ? state.deviceProfile.key : null;
      const prevLabel = state.deviceProfile ? state.deviceProfile.deviceLabel : null;
      const nextKey = m ? m.key : null;
      if (prevKey !== nextKey || prevLabel !== joined) {
        state.deviceProfile = m ? { key: m.key, label: m.label, bands: m.bands.slice(), note: m.note, source, deviceLabel: joined } : null;
        try { updateWorldUI(); } catch (_) {}
        try { audioEngine.applyAcousticSettings(); } catch (_) {}
        try { audioEngine.publishDebugState(); } catch (_) {}
      }
      return state.deviceProfile;
    } catch (_) { return state.deviceProfile; }
  }
  // 🌍 WORLD engine readout (honest: what is actually running right now)
  function updateWorldUI() {
    try {
      const sel = dom.deviceProfileSelect;
      if (sel) {
        if (!sel.options.length && typeof WORLD !== 'undefined' && WORLD) {
          let html = '<option value="auto">自動判定（接続機器名から）</option>';
          WORLD.DEVICE_PROFILES.forEach((p) => { html += `<option value="${escapeHtml(p.key)}">${escapeHtml(p.label)}</option>`; });
          sel.innerHTML = html;
        }
        const cur = state.deviceProfile;
        sel.value = cur ? cur.key : 'auto';
        sel.disabled = !state.deviceCorrectEnabled;
      }
      const el = dom.worldEngineReadout;
      if (el) {
        const fm = state.currentTrack && state.currentTrack.fileMeta;
        const ctx = audioEngine && audioEngine.ctx;
        const srTxt = ctx ? `${Math.round(ctx.sampleRate / 100) / 10}kHz` : '未起動';
        const bits = [];
        bits.push(fm && fm.label ? `音源 ${fm.label}` : '音源 標準音質');
        bits.push(`出力 ${srTxt}`);
        if (state.deviceProfile) bits.push(`機種補正 ${state.deviceProfile.label}${state.deviceProfile.source === 'manual' ? '（手動）' : ''}`);
        else bits.push(state.deviceCorrectEnabled ? '機種補正 未判定（補正なし）' : '機種補正 OFF');
        bits.push(state.spatial3dEnabled ? `360°空間 ${Math.round((state.spatial3dStrength || 0.8) * 100)}%` : '360°空間 OFF');
        bits.push(state.linearPhaseEnabled ? 'リニアフェーズEQ' : 'リニアフェーズEQ OFF');
        if (state.loudnessNormalizeEnabled && state.songProfile && state.songProfile.loudness) {
          const ld = state.songProfile.loudness;
          bits.push(ld.lufs != null ? `${ld.lufs.toFixed(1)} LUFS → ${ld.gainDb >= 0 ? '+' : ''}${ld.gainDb.toFixed(1)}dB` : 'LUFS 未測定');
        } else if (state.loudnessNormalizeEnabled) bits.push('LUFS 測定待ち');
        if (state.outputLimitAutoEnabled && state.outputLimitAuto && (state.outputLimitAuto.headroomDb || 0) > 0.05) bits.push(`出力余裕 −${state.outputLimitAuto.headroomDb.toFixed(1)}dB`);
        el.textContent = `🌍 世界一基準エンジン：${bits.join(' ・ ')}`;
      }
    } catch (_) {}
  }

  function updateLiveMaxUI() {
    const bind = (btn, on, label) => {
      if (!btn) return;
      btn.classList.toggle('active', !!on);
      btn.setAttribute('aria-pressed', String(!!on));
      if (label) btn.textContent = label;
    };
    bind(dom.lmSpatialBtn, state.spatialAudioEnabled, `🎧 客席バイノーラル定位 ${state.spatialAudioEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmSubHarmBtn, state.subHarmEnabled, `🔊 超低域 倍音サブ ${state.subHarmEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmEarlyRefBtn, state.earlyRefEnabled, `🪞 座席別 初期反射 ${state.earlyRefEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmBassMonoBtn, state.bassMonoEnabled, `🧲 低域モノラルM/S ${state.bassMonoEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmAutoLevelBtn, state.autoLevelEnabled, `📈 自動音量最適化 ${state.autoLevelEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmSongAutoBtn, state.songAutoTuneEnabled, `🎼 曲別オートチューン ${state.songAutoTuneEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmHiResBtn, state.hiResEnabled, `💿 ハイレゾ/ロスレス ${state.hiResEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmSpatial3dBtn, state.spatial3dEnabled, `🌌 360°空間オーディオ ${state.spatial3dEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmDeviceEqBtn, state.deviceCorrectEnabled, `🎯 機種別補正EQ ${state.deviceCorrectEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmLoudnessBtn, state.loudnessNormalizeEnabled, `📊 ラウドネス自動ノーマライズ ${state.loudnessNormalizeEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmBassExtBtn, state.bassExtEnabled, `🔊 低域クリーン拡張 ${state.bassExtEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmLinearPhaseBtn, state.linearPhaseEnabled, `📐 リニアフェーズEQ ${state.linearPhaseEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmOutLimitBtn, state.outputLimitAutoEnabled, `🛡️ 出力限界の自動検出 ${state.outputLimitAutoEnabled ? 'ON' : 'OFF'}`);
    updateWorldUI();
    updateSongProfileUI();
    bind(dom.lmChorusBtn, state.chorusDetectEnabled, `🔥 サビ検知オート演出 ${state.chorusDetectEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmMotionBtn, state.motionPenlightEnabled, `📱 センサー連動ペンライト ${state.motionPenlightEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmMicBtn, state.micSingEnabled, `🎤 マイクで合唱 ${state.micSingEnabled ? 'ON' : 'OFF'}`);
    bind(dom.lmAfterglowBtn, state.afterglowEnabled, `🌙 終演後の余韻モード ${state.afterglowEnabled ? 'ON' : 'OFF'}`);
    updateCountdownDisplay();
  }

  function setupLiveMaxControls() {
    // 🤖 曲別フルオート: state key → full-auto manual pin key (a hand toggle pins only that item)
    const FA_STATE_KEY = {
      spatialAudioEnabled: 'spatial', subHarmEnabled: 'subHarm', earlyRefEnabled: 'earlyRef', bassMonoEnabled: 'bassMono',
      autoLevelEnabled: 'autoLevel', songAutoTuneEnabled: 'songAuto', chorusDetectEnabled: 'chorus', afterglowEnabled: 'afterglow',
      liveStagingEnabled: 'staging', autoRelay: 'autoRelay', crossfadeEnabled: 'crossfade', lyricsEnabled: 'lyrics', monitorEnabled: 'monitor',
      personalEqEnabled: 'personalEq', bpmAutoDjEnabled: 'bpmDj', motionPenlightEnabled: 'motion', micSingEnabled: 'mic',
      hiResEnabled: 'hiRes', spatial3dEnabled: 'spatial3d', deviceCorrectEnabled: 'deviceEq', loudnessNormalizeEnabled: 'loudness',
      outputLimitAutoEnabled: 'outLimit', bassExtEnabled: 'bassExt', linearPhaseEnabled: 'linearPhase', genreAutoEnabled: 'genre'
    };
    const toggle = (btn, key, msgOn, msgOff) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        state[key] = !state[key];
        try { markFullAutoManual(FA_STATE_KEY[key] || key); } catch (_) {}
        showToast(state[key] ? msgOn : msgOff);
        updateLiveMaxUI();
        audioEngine.applyAcousticSettings();
        audioEngine.publishDebugState();
      });
    };
    toggle(dom.lmSpatialBtn, 'spatialAudioEnabled', '🎧 客席バイノーラル定位 ON — イヤホンで前後・頭外感が広がります', '🎧 客席バイノーラル定位 OFF（通常ステレオ）');
    toggle(dom.lmSubHarmBtn, 'subHarmEnabled', '🔊 超低域 倍音サブ ON — 小型イヤホンでも重低音の「ドン」を体感', '🔊 超低域 倍音サブ OFF');
    toggle(dom.lmEarlyRefBtn, 'earlyRefEnabled', '🪞 座席別 初期反射 ON — 後方席ほど壁・天井の反射が増えます', '🪞 座席別 初期反射 OFF');
    toggle(dom.lmBassMonoBtn, 'bassMonoEnabled', '🧲 低域モノラルM/S ON — 低音がセンターに集まりタイトで濁りにくくなります', '🧲 低域モノラルM/S OFF（原音のまま）');
    toggle(dom.lmAutoLevelBtn, 'autoLevelEnabled', '📈 自動音量最適化 ON — 小さい曲を中心に音量をそろえます（大きい曲は下げません）', '📈 自動音量最適化 OFF');
    if (dom.lmSongAutoBtn) dom.lmSongAutoBtn.addEventListener('click', () => {
      state.songAutoTuneEnabled = !state.songAutoTuneEnabled;
      markFullAutoManual('songAuto');
      showToast(state.songAutoTuneEnabled
        ? '🎼 曲別オートチューン ON — 曲ごとに音を解析してEQ・低域・空気感・残響を自動調整'
        : '🎼 曲別オートチューン OFF — 会場標準の音響に戻します');
      state.songAnalysisToken++;
      state.songAnalysisTrackId = null;
      state.realtimeSongTune = null;
      if (state.songAutoTuneEnabled && state.currentTrack) {
        state.songProfileState = 'idle';
        scheduleSongAnalysis(state.currentTrack);
      } else {
        state.songProfile = null;
        state.songProfileState = state.songAutoTuneEnabled ? 'idle' : 'disabled';
      }
      updateLiveMaxUI();
      audioEngine.applyAcousticSettings();
      audioEngine.publishDebugState();
    });
    // 🌍 WORLD-CLASS ENGINE toggles (2026-12-31)
    toggle(dom.lmHiResBtn, 'hiResEnabled', '💿 ハイレゾ/ロスレス ON — 24bit/192kHz 音源をリサンプリングせずそのまま鳴らします', '💿 ハイレゾ/ロスレス OFF');
    toggle(dom.lmSpatial3dBtn, 'spatial3dEnabled', '🌌 360°空間オーディオ ON — HRTF・頭外定位・高さ反射で360度に広がります（イヤホン/ヘッドホン向け）', '🌌 360°空間オーディオ OFF（通常ステレオ）');
    toggle(dom.lmDeviceEqBtn, 'deviceCorrectEnabled', '🎯 機種別補正EQ ON — 接続機器に合わせた補正EQを適用します', '🎯 機種別補正EQ OFF（補正なし）');
    toggle(dom.lmLoudnessBtn, 'loudnessNormalizeEnabled', '📊 ラウドネス自動ノーマライズ ON — LUFS 準拠で曲ごとに音量を自動調整', '📊 ラウドネス自動ノーマライズ OFF');
    toggle(dom.lmBassExtBtn, 'bassExtEnabled', '🔊 低域クリーン拡張 ON — 倍音＋サブ帯域のクリーンな拡張', '🔊 低域クリーン拡張 OFF');
    toggle(dom.lmLinearPhaseBtn, 'linearPhaseEnabled', '📐 リニアフェーズEQ ON — FFT 設計のリニアフェーズ補正', '📐 リニアフェーズEQ OFF');
    toggle(dom.lmOutLimitBtn, 'outputLimitAutoEnabled', '🛡️ 出力限界の自動検出 ON — 歪まないヘッドルームを自動学習', '🛡️ 出力限界の自動検出 OFF');
    if (dom.deviceProfileSelect) {
      dom.deviceProfileSelect.addEventListener('change', () => {
        const key = dom.deviceProfileSelect.value;
        if (key === 'auto') {
          state.deviceProfile = null;
          try { detectDeviceProfile(); } catch (_) {}
        } else {
          const dp = WORLD.deviceProfileByKey(key);
          if (dp) state.deviceProfile = { key: dp.key, label: dp.label, bands: dp.bands.slice(), note: dp.note, source: 'manual', deviceLabel: '' };
        }
        try { markFullAutoManual('deviceEq'); } catch (_) {}
        try { updateWorldUI(); } catch (_) {}
        try { audioEngine.applyAcousticSettings(); } catch (_) {}
        try { saveLiveMaxFinalPrefs(); } catch (_) {}
      });
    }
    toggle(dom.lmChorusBtn, 'chorusDetectEnabled', '🔥 サビ検知オート演出 ON — 盛り上がりを検知して歓声・ペンライトが爆発', '🔥 サビ検知オート演出 OFF');
    toggle(dom.lmAfterglowBtn, 'afterglowEnabled', '🌙 終演後の余韻モード ON', '🌙 終演後の余韻モード OFF');
    if (dom.lmMotionBtn) dom.lmMotionBtn.addEventListener('click', () => { markFullAutoManual('motion'); toggleMotionPenlight(); });
    if (dom.lmMicBtn) dom.lmMicBtn.addEventListener('click', () => { markFullAutoManual('mic'); toggleMicSing(); });
    if (dom.lmCountdownSetBtn) dom.lmCountdownSetBtn.addEventListener('click', setShowCountdownFromInput);
    if (dom.lmCountdownClearBtn) dom.lmCountdownClearBtn.addEventListener('click', clearShowCountdown);
    if (dom.lmAfterglowCloseBtn) dom.lmAfterglowCloseBtn.addEventListener('click', () => {
      const data = state.afterglowData;
      closeAfterglowOverlay();
      if (data) {
        const stub = buildTicketStubData(data.title, data.tracks, 'finale');
        openTicketCardModal(stub, { isFinale: true });
      }
    });
    if (dom.lmAfterglowAgainBtn) dom.lmAfterglowAgainBtn.addEventListener('click', replayFromAfterglow);
    if (dom.lmAfterglowTicketBtn) dom.lmAfterglowTicketBtn.addEventListener('click', () => {
      const data = state.afterglowData;
      closeAfterglowOverlay();
      if (data) {
        const stub = buildTicketStubData(data.title, data.tracks, 'finale');
        openTicketCardModal(stub, { isFinale: true });
      }
    });
    // Restore saved countdown
    try {
      const saved = JSON.parse(localStorage.getItem('sonic_galaxy_countdown_v1') || 'null');
      if (saved && saved.target && saved.target > Date.now() - 3600000) {
        state.countdownTarget = saved.target;
        state.countdownRunning = saved.target > Date.now();
        if (dom.lmCountdownInput && saved.hhmm) dom.lmCountdownInput.value = saved.hhmm;
        startCountdownTicker();
      }
    } catch (_) {}
    updateLiveMaxUI();
  }

  // -----------------------------
  // Tab Navigation
  // -----------------------------
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.tab-view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${tabName}`);
    });
    document.querySelectorAll('.nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    // 🤖 フルオート: opening the LIVE tab before the show → pre-show entrance ambience (starts on the first tap)
    try {
      if (tabName === 'live' && state.fullAutoEnabled && !state.isPlaying && (state.exteriorAmbience || 'off') === 'off' && !(state.fullAutoManual || {}).exterior) {
        fullAutoExteriorForPhase('entrance');
      }
      if (tabName === 'live') updateFullAutoUI();
    } catch (_) {}
    syncPlayerUI();
  }

  // -----------------------------
  // Event Bindings
  // -----------------------------
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Search & Roulette
  dom.globalSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    performGlobalSearch(dom.globalSearchInput.value);
  });

  dom.rouletteBtn.addEventListener('click', () => {
    const visible = state.tracks.filter(isTrackInEra);
    const pool = visible.length ? visible : state.tracks;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    state.moodPulse = { x: pick.x, y: pick.y, color: '#fbbf24', born: performance.now() };
    switchTab('galaxy');
    playTrack(pick);
    vibrate(20);
    showToast(`🎲 運命の1曲ワープ: ${pick.trackName} / ${pick.artistName}`);
  });

  dom.universeChips.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    dom.globalSearchInput.value = '';
    loadUniverse(btn.dataset.universe);
  });

  dom.artistExpandBtn.addEventListener('click', expandArtistFullCatalog);
  dom.artistAutoSetlistBtn.addEventListener('click', () => {
    if (state.expandCandidate) {
      generateArtistLiveSetlist(state.expandCandidate.artistName);
    }
  });

  // Galaxy Mode Switch
  dom.modeTraceBtn.addEventListener('click', () => {
    state.mode = 'trace';
    dom.modeTraceBtn.classList.add('active');
    dom.modeDrawBtn.classList.remove('active');
    dom.galaxyHud.textContent = '👆 指で星図をなぞって曲を発見';
    renderConstellationPanel();
  });

  dom.modeDrawBtn.addEventListener('click', () => {
    state.mode = 'draw';
    dom.modeDrawBtn.classList.add('active');
    dom.modeTraceBtn.classList.remove('active');
    dom.galaxyHud.textContent = '✨ 星と星を一筆書きでなぞって星座メドレーを描こう！';
    renderConstellationPanel();
  });

  dom.autoAuditionBtn.addEventListener('click', () => {
    state.autoAudition = !state.autoAudition;
    dom.autoAuditionBtn.classList.toggle('active', state.autoAudition);
    dom.autoAuditionBtn.setAttribute('aria-pressed', String(state.autoAudition));
    showToast(state.autoAudition ? '🔊 なぞり自動試聴 ON' : '🔇 なぞり自動試聴 OFF');
  });

  // Mood Warp Quick Pills
  document.querySelectorAll('.mood-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.dataset.mood;
      const targets = {
        hype: { x: 0.78, y: 0.22, color: '#38bdf8', label: '⚡ ブチ上げアンセム' },
        emo: { x: 0.22, y: 0.76, color: '#a855f7', label: '💧 深夜エモチル' },
        drive: { x: 0.78, y: 0.74, color: '#34d399', label: '🌤 爽快ドライブ' },
        passion: { x: 0.22, y: 0.24, color: '#f43f5e', label: '🔥 魂の情熱ロック' }
      };
      const t = targets[mood];
      if (!t || !state.tracks.length) return;
      state.moodPulse = { x: t.x, y: t.y, color: t.color, born: performance.now() };
      const ranked = [...state.tracks.filter(isTrackInEra)]
        .sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y));
      if (ranked.length) {
        // Also auto-connect top 4 stars if in draw mode!
        if (state.mode === 'draw') {
          state.constellation = ranked.slice(0, 4);
          renderConstellationPanel();
          showToast(`✨ ${t.label}の4曲で星座を自動生成！`);
        } else {
          playTrack(ranked[0]);
          renderNearbyList(ranked.slice(0, 12), `${t.label} に近い星々`);
          showToast(`${t.label} ゾーンへワープ！`);
        }
      }
    });
  });

  // Constellation Controls
  dom.constellationTrail.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const idx = parseInt(rm.dataset.rm, 10);
      state.constellation.splice(idx, 1);
      renderConstellationPanel();
      return;
    }
    const chip = e.target.closest('.star-node-chip');
    if (chip) {
      const idx = parseInt(chip.dataset.idx, 10);
      const tr = state.constellation[idx];
      if (tr) playTrack(tr);
    }
  });

  dom.playConstellationBtn.addEventListener('click', () => {
    if (state.isMedleyPlaying) {
      state.isMedleyPlaying = false;
      audioEngine.pause();
      renderConstellationPanel();
    } else {
      startConstellationMedley();
    }
  });

  dom.sendConstellationToLiveBtn.addEventListener('click', () => {
    if (!state.constellation.length) {
      showToast('まず星座に星を繋いでください ✨');
      return;
    }
    state.liveQueue = [...state.constellation];
    state.liveQueueTitle = `✨ 星座メドレー (${state.constellation.length}曲)`;
    state.liveQueueIndex = 0;
    renderLiveQueue();
    switchTab('live');
    playTrack(state.liveQueue[0], { fromQueue: true });
    showToast('🏟️ 星座メドレーをライブ会場へ転送しました！');
  });

  dom.saveConstellationBtn.addEventListener('click', () => {
    if (!state.constellation.length) return;
    const first = state.constellation[0];
    const title = `星座メドレー「${first.trackName}」ほか${state.constellation.length}曲`;
    saveTicket(title, '✨ CONSTELLATION', state.constellation);
  });

  dom.clearConstellationBtn.addEventListener('click', () => {
    state.constellation = [];
    state.isMedleyPlaying = false;
    state.medleyIndex = -1;
    renderConstellationPanel();
  });

  // Era Time-Warp Controls
  dom.eraSlider.addEventListener('input', () => {
    stopEraAutoWarp();
    state.eraActive = true;
    state.eraYear = parseInt(dom.eraSlider.value, 10);
    updateEraUI();
  });

  dom.eraResetBtn.addEventListener('click', () => {
    stopEraAutoWarp();
    state.eraActive = false;
    updateEraUI();
  });

  dom.eraAutoBtn.addEventListener('click', toggleEraAutoWarp);

  document.querySelectorAll('.win-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.eraWindow = parseInt(btn.dataset.win, 10);
      document.querySelectorAll('.win-btn').forEach((b) => b.classList.toggle('active', b === btn));
      if (!state.eraActive) state.eraActive = true;
      updateEraUI();
    });
  });

  // Spotlight Controls
  dom.spotPlayBtn.addEventListener('click', () => {
    if (!state.selectedTrack) return;
    if (state.currentTrack && state.currentTrack.id === state.selectedTrack.id) {
      audioEngine.togglePlay();
    } else {
      playTrack(state.selectedTrack);
    }
  });

  dom.spotAddStarBtn.addEventListener('click', () => {
    if (!state.selectedTrack) return;
    if (addToConstellation(state.selectedTrack)) {
      showToast(`✨ 「${state.selectedTrack.trackName}」を星座に追加しました`);
    } else {
      showToast('すでに星座に含まれています');
    }
  });

  dom.spotLiveBtn.addEventListener('click', () => {
    if (!state.selectedTrack) return;
    if (!state.liveQueue.some((t) => t.id === state.selectedTrack.id)) {
      state.liveQueue = [state.selectedTrack, ...state.tracks.filter((t) => t.id !== state.selectedTrack.id).slice(0, 12)];
      state.liveQueueTitle = `🏟️ ${state.selectedTrack.artistName} ほかライブ`;
    }
    state.liveQueueIndex = Math.max(0, state.liveQueue.findIndex((t) => t.id === state.selectedTrack.id));
    renderLiveQueue();
    switchTab('live');
    playTrack(state.selectedTrack, { fromQueue: true });
  });

  // Nearby Track List clicks
  dom.nearbyTrackList.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const row = e.target.closest('.track-row');
    if (!row) return;
    const track = state.tracks.find((t) => t.id === row.dataset.id);
    if (!track) return;

    const btn = e.target.closest('button');
    if (btn && btn.dataset.action === 'addlive') {
      addLocalTracksToQueue([track]);
      return;
    }
    if (btn && btn.dataset.action === 'add') {
      if (addToConstellation(track)) {
        showToast(`✨ 「${track.trackName}」を星座に追加`);
      }
      return;
    }
    playTrack(track);
  });

  // Taiban Controls
  dom.taibanForm.addEventListener('submit', (e) => {
    e.preventDefault();
    collideTwoArtists(dom.taibanInputA.value, dom.taibanInputB.value);
  });

  dom.matchupChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.matchup-chip');
    if (!chip) return;
    let a, b;
    if (chip.dataset.random === 'true') {
      const shuffled = [...RANDOM_TAIBAN_POOL].sort(() => Math.random() - 0.5);
      a = shuffled[0];
      b = shuffled[1];
    } else {
      a = chip.dataset.a;
      b = chip.dataset.b;
    }
    dom.taibanInputA.value = a;
    dom.taibanInputB.value = b;
    collideTwoArtists(a, b);
  });

  dom.viewCollisionOnMapBtn.addEventListener('click', () => {
    switchTab('galaxy');
    showToast('🌌 シアン×マゼンタの衝突銀河＆金色ブリッジを表示中！');
  });

  dom.bridgeList.addEventListener('click', (e) => {
    const songEl = e.target.closest('.bridge-song');
    if (!songEl) return;
    const br = state.taibanBridges[parseInt(songEl.dataset.bridge, 10)];
    if (!br) return;
    playTrack(songEl.dataset.side === 'a' ? br.a : br.b);
  });

  dom.taibanStylePills.addEventListener('click', (e) => {
    const pill = e.target.closest('.style-pill');
    if (!pill) return;
    dom.taibanStylePills.querySelectorAll('.style-pill').forEach((p) => p.classList.toggle('active', p === pill));
    generateTaibanSetlist(pill.dataset.style);
  });

  dom.taibanSetlistList.addEventListener('click', (e) => {
    const row = e.target.closest('[data-taiban-idx]');
    if (!row) return;
    const item = state.taibanSetlist[parseInt(row.dataset.taibanIdx, 10)];
    if (item) playTrack(item.track);
  });

  dom.launchTaibanLiveBtn.addEventListener('click', () => {
    if (!state.taibanSetlist.length) return;
    state.liveQueue = state.taibanSetlist.map((i) => ({ ...i.track, section: i.section || i.track.section || 'MAIN' }));
    state.liveQueueTitle = `⚡ 夢の対バン: ${state.taibanA.name} × ${state.taibanB.name} (${state.taibanSetlist.length}曲)`;
    state.liveQueueIndex = 0;
    // Automatically enable Dual-Color Taiban Penlights!
    state.penlightColor = 'dual';
    dom.penlightSwatches.querySelectorAll('.swatch').forEach((s) => {
      s.classList.toggle('active', s.dataset.color === 'dual');
    });
    renderLiveQueue();
    switchTab('live');
    playTrack(state.liveQueue[0], { fromQueue: true });
    triggerStageSfx('cheer');
  });

  dom.saveTaibanTicketBtn.addEventListener('click', () => {
    if (!state.taibanSetlist.length) return;
    saveTicket(
      `${state.taibanA.name} × ${state.taibanB.name} DREAM FES`,
      '⚡ DREAM TAIBAN',
      state.taibanSetlist.map((i) => i.track)
    );
  });

  dom.copyTaibanBtn.addEventListener('click', () => {
    if (!state.taibanSetlist.length) return;
    copySetlistText(`${state.taibanA.name} × ${state.taibanB.name} DREAM FES`, state.taibanSetlist.map((i) => i.track));
  });

  // Live Venue Controls
  dom.venuePresetGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.venue-btn');
    if (!btn) return;
    setVenueMode(btn.dataset.venue, false);
  });

  dom.dspBypassToggleBtn.addEventListener('click', toggleDspBypass);

  if (dom.bgSafeToggleBtn) {
    dom.bgSafeToggleBtn.addEventListener('click', () => {
      audioEngine.setBgSafeMode(!state.bgSafeMode);
      vibrate(14);
      showToast(
        state.bgSafeMode
          ? '🔋 画面オフ安定モード ON（直接再生・Web Audio無効）'
          : '🎛️ 強化DSPモードに復帰しました（先読み＋無音維持ON）'
      );
    });
  }

  // LIVE Experience 3 Upgrades Bindings
  if (dom.blackoutStartBtn) {
    dom.blackoutStartBtn.addEventListener('click', startOpeningBlackoutLive);
  }
  if (dom.blackoutSkipBtn) {
    dom.blackoutSkipBtn.addEventListener('click', () => {
      if (dom.liveBlackoutOverlay && typeof dom.liveBlackoutOverlay._skipLaunch === 'function') {
        dom.liveBlackoutOverlay._skipLaunch();
      } else {
        closeBlackoutOverlay();
      }
    });
  }
  if (dom.liveStagingToggleBtn) {
    dom.liveStagingToggleBtn.addEventListener('click', toggleLiveStaging);
  }
  if (dom.bassHapticsToggleBtn) {
    dom.bassHapticsToggleBtn.addEventListener('click', toggleBassHaptics);
  }

  if (dom.openDualPenlightBtn) {
    dom.openDualPenlightBtn.addEventListener('click', openDualPenlight);
  }
  if (dom.dpCloseBtn) {
    dom.dpCloseBtn.addEventListener('click', closeDualPenlight);
  }
  if (dom.dpHideHudBtn) {
    dom.dpHideHudBtn.addEventListener('click', () => toggleDualHud(true));
  }
  if (dom.dpRestoreHudBtn) {
    dom.dpRestoreHudBtn.addEventListener('click', () => toggleDualHud(false));
  }
  if (dom.dpPresetsRow) {
    dom.dpPresetsRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dp-preset]');
      if (!btn) return;
      const p = DUAL_PENLIGHT_PRESETS[parseInt(btn.dataset.dpPreset, 10)];
      if (!p) return;
      setDualPenlightColors(p.left, p.right);
      dualSticks.left.burst = 0.7;
      dualSticks.right.burst = 0.7;
      vibrate(14);
      showToast(`🎇 ペンライト配色: ${p.label}`);
    });
  }
  if (dom.dpLeftSwatches) {
    dom.dpLeftSwatches.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-hex]');
      if (!sw) return;
      setDualPenlightColors(sw.dataset.hex, null);
      dualSticks.left.burst = 0.65;
      vibrate(10);
    });
  }
  if (dom.dpRightSwatches) {
    dom.dpRightSwatches.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-hex]');
      if (!sw) return;
      setDualPenlightColors(null, sw.dataset.hex);
      dualSticks.right.burst = 0.65;
      vibrate(10);
    });
  }
  if (dom.dualLeftColorPicker) {
    dom.dualLeftColorPicker.addEventListener('input', (e) => {
      setDualPenlightColors(e.target.value, null);
    });
  }
  if (dom.dualRightColorPicker) {
    dom.dualRightColorPicker.addEventListener('input', (e) => {
      setDualPenlightColors(null, e.target.value);
    });
  }
  if (dom.dpPrevBtn) dom.dpPrevBtn.addEventListener('click', playPrevInQueue);
  if (dom.dpNextBtn) dom.dpNextBtn.addEventListener('click', () => playNextInQueue({ auto: false }));
  if (dom.dpPlayBtn) {
    dom.dpPlayBtn.addEventListener('click', () => {
      if (!state.currentTrack && state.liveQueue.length) {
        playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
      } else {
        audioEngine.togglePlay();
      }
    });
  }
  if (dom.dpCheerBtn) {
    dom.dpCheerBtn.addEventListener('click', () => {
      triggerStageSfx('cheer');
      dualSticks.left.burst = 1.0;
      dualSticks.right.burst = 1.0;
    });
  }
  if (dom.dpVibeBtn) {
    dom.dpVibeBtn.addEventListener('click', toggleBassHaptics);
  }

  const openCurrentTicketCard = () => {
    const src = state.liveQueue.length ? state.liveQueue : state.tracks.slice(0, 20);
    if (!src.length) {
      showToast('先に曲またはセットリストを読み込んでください');
      return;
    }
    const stub = buildTicketStubData(state.liveQueueTitle, src, 'manual');
    openTicketCardModal(stub, { isFinale: false });
  };
  if (dom.openTicketCardBtn) dom.openTicketCardBtn.addEventListener('click', openCurrentTicketCard);
  if (dom.mintTicketCardFromTabBtn) dom.mintTicketCardFromTabBtn.addEventListener('click', openCurrentTicketCard);
  if (dom.closeTicketCardModalBtn) dom.closeTicketCardModalBtn.addEventListener('click', closeTicketCardModal);
  if (dom.ticketModalBackdrop) dom.ticketModalBackdrop.addEventListener('click', closeTicketCardModal);
  if (dom.downloadTicketPngBtn) dom.downloadTicketPngBtn.addEventListener('click', () => downloadActiveTicketPng());
  if (dom.saveTicketStubBtn) dom.saveTicketStubBtn.addEventListener('click', () => saveTicketStubToCollection());

  if (dom.ticketStubsContainer) {
    dom.ticketStubsContainer.addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-stub-view]');
      const dlBtn = e.target.closest('[data-stub-dl]');
      const replayBtn = e.target.closest('[data-stub-replay]');
      const delBtn = e.target.closest('[data-stub-del]');
      if (viewBtn) {
        const s = state.ticketStubs.find((x) => x.id === viewBtn.dataset.stubView);
        if (s) openTicketCardModal(s, { isFinale: s.reason === 'finale' });
        return;
      }
      if (dlBtn) {
        const s = state.ticketStubs.find((x) => x.id === dlBtn.dataset.stubDl);
        if (s) downloadActiveTicketPng(s, renderTicketCardPng(s));
        return;
      }
      if (replayBtn) {
        const s = state.ticketStubs.find((x) => x.id === replayBtn.dataset.stubReplay);
        if (s && s.tracks.length) {
          setVenueMode(s.venueKey || DEFAULT_VENUE_KEY, true);
          setSeatPosition(s.seatKey || 'center', true);
          state.liveQueue = [...s.tracks];
          state.liveQueueTitle = s.title;
          state.liveQueueIndex = 0;
          renderLiveQueue();
          switchTab('live');
          playTrack(s.tracks[0], { fromQueue: true, autoAdvanceOnMissing: true });
        }
        return;
      }
      if (delBtn) {
        state.ticketStubs = state.ticketStubs.filter((x) => x.id !== delBtn.dataset.stubDel);
        try { localStorage.setItem(TICKET_STUBS_KEY, JSON.stringify(state.ticketStubs)); } catch (_) {}
        renderTicketStubs();
        audioEngine.publishDebugState();
        showToast('半券を削除しました');
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.dualPenlightOpen) closeDualPenlight();
      if (dom.ticketCardModal && !dom.ticketCardModal.classList.contains('hidden')) closeTicketCardModal();
      if (state.blackoutActive && dom.liveBlackoutOverlay && typeof dom.liveBlackoutOverlay._skipLaunch === 'function') {
        dom.liveBlackoutOverlay._skipLaunch();
      }
    }
  });

  dom.seatPositionGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.seat-btn');
    if (!btn) return;
    setSeatPosition(btn.dataset.seat, false);
  });

  dom.ambienceToggleBtn.addEventListener('click', toggleVenueAmbience);

  // Live Setlist Presets & Importer Controls
  dom.liveSetlistPresets.addEventListener('click', (e) => {
    const chip = e.target.closest('.setlist-preset-chip');
    if (!chip) return;
    if (chip.id === 'shuffleFavoritesSetlistBtn') {
      loadFavoritesLiveSetlist(true);
      return;
    }
    loadLiveSetlistPreset(chip.dataset.preset);
  });

  dom.setlistArtistInput.addEventListener('input', () => {
    updateSetlistSearchLinks(dom.setlistArtistInput.value);
  });

  dom.autoGenSetlistBtn.addEventListener('click', () => {
    generateArtistLiveSetlist(dom.setlistArtistInput.value);
  });

  dom.importSetlistBtn.addEventListener('click', importPastedSetlist);

  dom.clearPasteBtn.addEventListener('click', () => {
    dom.setlistPasteInput.value = '';
    dom.importStatusText.classList.add('hidden');
  });

  document.querySelectorAll('.sfx-pad').forEach((pad) => {
    pad.addEventListener('click', () => {
      pad.classList.add('fired');
      setTimeout(() => pad.classList.remove('fired'), 160);
      triggerStageSfx(pad.dataset.sfx);
    });
  });

  dom.penlightSwatches.addEventListener('click', (e) => {
    const sw = e.target.closest('.swatch');
    if (!sw) return;
    state.penlightColor = sw.dataset.color;
    dom.penlightSwatches.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('active', s === sw));
    // 🤖 'auto' = follow the per-song colour again (releases the manual pin); any fixed colour is a manual choice
    try {
      if (state.penlightColor === 'auto') {
        state.fullAutoManual = state.fullAutoManual || {};
        delete state.fullAutoManual.penlight;
        updateFullAutoUI();
      } else {
        markFullAutoManual('penlight');
      }
    } catch (_) {}
    vibrate(10);
  });

  dom.stagePlayBtn.addEventListener('click', () => {
    if (!state.currentTrack && state.liveQueue.length) {
      playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
    } else if (state.currentTrack && !state.currentTrack.previewUrl && (state.currentTrack.source === 'yt_favorites' || state.currentTrack.source === 'local_file')) {
      playTrack(state.currentTrack, { fromQueue: true, autoAdvanceOnMissing: false });
    } else {
      audioEngine.togglePlay();
    }
  });
  dom.stageNextBtn.addEventListener('click', () => playNextInQueue({ auto: false }));
  dom.stagePrevBtn.addEventListener('click', playPrevInQueue);
  if (dom.stageShuffleBtn) dom.stageShuffleBtn.addEventListener('click', () => toggleShuffle());
  if (dom.miniShuffleBtn) dom.miniShuffleBtn.addEventListener('click', () => toggleShuffle());
  if (dom.queueShuffleBtn) dom.queueShuffleBtn.addEventListener('click', () => toggleShuffle());

  dom.stageAutoRelayBtn.addEventListener('click', () => {
    state.autoRelay = !state.autoRelay;
    try { markFullAutoManual('autoRelay'); } catch (_) {}
    dom.stageAutoRelayBtn.classList.toggle('active', state.autoRelay);
    dom.stageAutoRelayBtn.setAttribute('aria-pressed', String(state.autoRelay));
    dom.stageAutoRelayBtn.textContent = state.autoRelay ? '連続リレー ON' : '連続リレー OFF';
  });

  dom.liveQueueList.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const moveBtn = e.target.closest('[data-qmove]');
    if (moveBtn) {
      const mIdx = parseInt(moveBtn.dataset.qidx2, 10);
      moveQueueItem(mIdx, parseInt(moveBtn.dataset.qmove, 10));
      return;
    }
    const delBtn = e.target.closest('[data-qdel]');
    if (delBtn) {
      removeQueueItem(parseInt(delBtn.dataset.qdel, 10));
      return;
    }
    const row = e.target.closest('[data-qidx]');
    if (!row) return;
    const idx = parseInt(row.dataset.qidx, 10);
    if (state.liveQueue[idx]) {
      state.liveQueueIndex = idx;
      playTrack(state.liveQueue[idx], { fromQueue: true });
    }
  });

  dom.saveCurrentQueueBtn.addEventListener('click', () => {
    saveTicket(state.liveQueueTitle, '🏟️ LIVE SETLIST', state.liveQueue);
  });

  // Mini Player Controls
  dom.miniPlayBtn.addEventListener('click', () => audioEngine.togglePlay());
  dom.miniNextBtn.addEventListener('click', () => playNextInQueue({ auto: false }));
  dom.miniOpenLiveArea.addEventListener('click', () => switchTab('live'));
  dom.miniStageBtn.addEventListener('click', () => switchTab('live'));
  updateShuffleUI();

  // Tickets Controls
  dom.mintNowTicketBtn.addEventListener('click', () => {
    const src = state.constellation.length >= 2 ? state.constellation : state.liveQueue;
    const title = state.constellation.length >= 2
      ? `星座メドレー (${state.constellation.length}曲)`
      : state.liveQueueTitle;
    saveTicket(title, '🎫 CUSTOM LIVE', src);
  });

  dom.ticketsContainer.addEventListener('click', (e) => {
    const liveBtn = e.target.closest('[data-tk-live]');
    const mapBtn = e.target.closest('[data-tk-map]');
    const copyBtn = e.target.closest('[data-tk-copy]');
    const delBtn = e.target.closest('[data-tk-del]');

    if (liveBtn) {
      const tk = state.tickets.find((x) => x.id === liveBtn.dataset.tkLive);
      if (!tk) return;
      const restoredTracks = rehydrateLocalTracks(tk.tracks);
      state.liveQueue = [...restoredTracks];
      state.liveQueueTitle = tk.title;
      state.liveQueueIndex = 0;
      renderLiveQueue();
      switchTab('live');
      playTrack(state.liveQueue[0], { fromQueue: true });
      return;
    }

    if (mapBtn) {
      const tk = state.tickets.find((x) => x.id === mapBtn.dataset.tkMap);
      if (!tk) return;
      const restoredTracks = rehydrateLocalTracks(tk.tracks);
      setGalaxyTracks([...restoredTracks], `🎫 チケット復元: ${tk.title}`, { keepConstellation: true });
      state.constellation = [...restoredTracks];
      state.mode = 'draw';
      dom.modeDrawBtn.classList.add('active');
      dom.modeTraceBtn.classList.remove('active');
      renderConstellationPanel();
      switchTab('galaxy');
      showToast('✨ 星座パスをマップに復元しました！');
      return;
    }

    if (copyBtn) {
      const tk = state.tickets.find((x) => x.id === copyBtn.dataset.tkCopy);
      if (tk) copySetlistText(tk.title, tk.tracks);
      return;
    }

    if (delBtn) {
      state.tickets = state.tickets.filter((x) => x.id !== delBtn.dataset.tkDel);
      try { localStorage.setItem('sonic_galaxy_tickets_v1', JSON.stringify(state.tickets)); } catch (_) {}
      renderTickets();
      showToast('チケットを削除しました');
    }
  });

  // -----------------------------
  // Boot Sequence
  // -----------------------------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
  // =====================================================================
  // 🚀 LIVE MAX FINAL (2026-12-29)
  //  1) crossfade / seamless track join      2) personal EQ + hearing check
  //  3) head-orientation spatial audio        4) real-time lyrics (LRC / embedded)
  //  5) BPM analysis + auto-DJ                6) call / encore practice game
  //  7) venue exterior ambience               + output profile / reverb trim / sound monitor
  // =====================================================================
  // NOTE: declared with var so the engine constructed earlier in the file can read it before this block runs.
  var OUTPUT_PROFILES = {
    auto: null,
    phone: { label: 'スマホ内蔵スピーカー', sub: -2.0, punch: 0.5, high: 1.0, body: 0.5, subHarmMul: 1.5, widthMul: 1.0, wetMul: 1.0, disableSpatial: true },
    speaker: { label: 'Bluetoothスピーカー', sub: 1.0, punch: 0.5, high: 0.5, body: 0.5, subHarmMul: 1.0, widthMul: 1.05, wetMul: 0.96 },
    headphone: { label: 'ヘッドホン / イヤホン', sub: 0, punch: 0, high: 0, body: 0, subHarmMul: 0.9, widthMul: 1.02, wetMul: 1.0 },
    // 🚗 車載スピーカー (2026-12-29): a car cabin is a small, dead room with speakers down by the doors and
    // knees, plus road/wind noise that masks 1–4 kHz. So: pull back sub (<80 Hz only rattles the doors),
    // push the 100–200 Hz kick/door body, lift presence +2.5 dB and vocal +1.5 dB against the road noise,
    // tame the 220 Hz boom, dry the reverb (a cabin has almost none) and collapse the binaural crossfeed
    // (the speakers are already 1.4 m apart — extra crossfeed just makes it hollow).
    car: { label: '🚗 車載スピーカー', sub: -1.0, punch: 4.0, high: 2.5, body: 1.5, vocal: 1.5, subHarmMul: 1.15, widthMul: 0.92, wetMul: 0.72, disableSpatial: true, carPresence: 3.5, carMud: -1.5 }
  };
  // =====================================================================
  // 💥 迫力ブースト (2026-12-29) — 「あからさまな迫力・LIVE感」
  //   natural : 従来の音（ブーストなし）
  //   strong  : 既定。低音・音圧・残響・歓声・視覚演出を明確に押し上げる
  //   insane  : 爆音。限界まで押し込む（クリップ0は出力リミッター＋安全段で保証）
  //   原音A/B（dspBypass）は常に無補正のまま。
  // =====================================================================
  // 💥 2026-12-30 爆音チューニング刷新: 実機（Bluetooth イヤホン）で「強い／爆音」が割れる・ぐちゃぐちゃになる
  // 原因は「マスターを +7.5 dBFS まで押し込み、マスターコンプ(−4〜−11 dB) → impactGuard(−8〜−16 dB)
  // → リミッター → ソフトクリッパー の多段が常時張り付く」設計だったこと。数値は「押し込み量」ではなく
  // 「低域の密度・パンチ帯・アタック・残響・歓声」に配分し直し、ゲインリダクションはピークだけを拾う量に抑えた。
  // （計測: 修正前 爆音 guard −16.3 dB / comp −10.9 dB / 低域コンプ −21 dB → 修正後 guard −5.8 / comp −7.3 / low −21）
  //  - trimMul を下げ（強い 1.45→1.10, 爆音 2.50→1.70）、マスターコンプとガードは「軽く・浅く」
  //  - 歪みの主因だった warm サチュレーション（warmMixAdd 0.18→0.02）とエキサイター（excGain 0.62→0.34）を削減
  //  - その分を punchAdd / punchBandAdd（100〜160Hz の「ドン」）と post-limiter の attackAdd（3.2 kHz の
  //    アタックの鋭さ）へ再配分。attackAdd はリミッター後段なのでゲインリダクションを増やさずに効く。
  //  - hapticMul は低域バイブ（体に響く感じ）の倍率。
  // 🎤 2026-12-30 (声が消える不具合の修正): 64Hz punchEQ / 78Hz subEQ / 122Hz impactPunchEQ の加算を重ねた合計が
  // +20〜+26dB 相当になり、マスターコンプが常時 −14dB 張り付いて声の帯域まで押し下げていた（実曲『最&強』で再現）。
  // 加算を約25%減らし、残りは曲中ガバナー（bassGovEQ）が原音との傾きで自動調整する。低域の量感は許容内で最大限残す。
  var IMPACT_TIERS = {
    natural: {
      key: 'natural', label: '自然', icon: '🌿', desc: '従来の音（ブーストなし）',
      subAdd: 0, punchAdd: 0, punchBandAdd: 0, attackAdd: 0.8, vocalAdd: 2.0, mudCut: 1.4, hapticMul: 1, harmMul: 1, excGain: 0, lowGain: 0, lowDrive: 0, lowMakeup: 1,
      warmMixAdd: 0, warmDriveMul: 1, wetMul: 1, earlyMul: 1, slapMul: 1, widthMul: 1,
      makeupMul: 1, trimMul: 1, limThreshAdd: 0, limRatioMul: 1, outLim: -2.0,
      wetCap: 0.82, earlyCap: 0.42, slapCap: 0.42, widthCap: 1.25, guardThresh: 0, guardRatio: 1, lowPumpMax: 1.0,
      ambMul: 1, crowdMul: 1, flashMul: 1, chorusMul: 1
    },
    strong: {
      key: 'strong', label: '強い', icon: '🔥', desc: '低音・音圧・アタック・残響・歓声を明確に強化（おすすめ・既定）。歪みは抑えて割れない',
      subAdd: 2.9, punchAdd: 4.4, punchBandAdd: 7.0, attackAdd: 2.5, vocalAdd: 4.2, mudCut: 2.7, hapticMul: 1.15, harmMul: 1.3, excGain: 0.18, lowGain: 0.68, lowDrive: 2.2, lowMakeup: 1.22,
      warmMixAdd: 0.0, warmDriveMul: 0.55, wetMul: 1.55, earlyMul: 1.7, slapMul: 1.7, widthMul: 1.32, highAdd: 0.5, wetLpMul: 1.12,
      makeupMul: 1.20, trimMul: 1.1, limThreshAdd: -0.3, limRatioMul: 0.7, outLim: -1.15,
      wetCap: 0.56, earlyCap: 0.20, slapCap: 0.22, widthCap: 1.33, guardThresh: -2.2, guardRatio: 4.5, lowPumpMax: 1.16,
      ambMul: 2.0, crowdMul: 1.9, flashMul: 1.25, chorusMul: 1.2
    },
    insane: {
      key: 'insane', label: '爆音', icon: '💥', desc: '限界まで押し込む爆音モード。低域の密度とアタックで迫力を出し、LIVE会場と重ねても割れない設計',
      subAdd: 3.6, punchAdd: 7.2, punchBandAdd: 9.2, attackAdd: 3.3, vocalAdd: 4.8, mudCut: 3.4, hapticMul: 1.25, harmMul: 1.6, excGain: 0.22, lowGain: 0.80, lowDrive: 3.0, lowMakeup: 1.32,
      warmMixAdd: 0.0, warmDriveMul: 0.45, wetMul: 2.0, earlyMul: 2.4, slapMul: 2.4, widthMul: 1.62, highAdd: 0.8, wetLpMul: 1.2,
      makeupMul: 1.50, trimMul: 1.75, limThreshAdd: -0.9, limRatioMul: 0.65, outLim: -0.3,
      wetCap: 0.60, earlyCap: 0.24, slapCap: 0.26, widthCap: 1.40, guardThresh: -2.6, guardRatio: 5, lowPumpMax: 1.20,
      ambMul: 4.4, crowdMul: 4.8, flashMul: 1.55, chorusMul: 1.45
    },
    car: {
      key: 'car', label: '車載', icon: '🚗', desc: '車内スピーカー向け：こもる低域を補正し、走行ノイズに負けない中高域と100〜160Hzの「ドン」を強調',
      subAdd: 1.2, punchAdd: 3.8, punchBandAdd: 6.6, attackAdd: 2.2, vocalAdd: 3.4, mudCut: 1.8, hapticMul: 1.1, harmMul: 1.0, excGain: 0.22, lowGain: 0.50, lowDrive: 2.4, lowMakeup: 1.14,
      warmMixAdd: 0.02, warmDriveMul: 0.95, wetMul: 0.9, earlyMul: 0.9, slapMul: 0.8, widthMul: 0.92, highAdd: 0.3, wetLpMul: 1.08,
      makeupMul: 1.20, trimMul: 1.0, limThreshAdd: -0.8, limRatioMul: 0.8, outLim: -1.6,
      wetCap: 0.46, earlyCap: 0.18, slapCap: 0.18, widthCap: 1.05, guardThresh: -2.4, guardRatio: 4.5, lowPumpMax: 1.12,
      ambMul: 2.2, crowdMul: 2.0, flashMul: 1.15, chorusMul: 1.1
    }
  };
  var IMPACT_TIER_ORDER = ['natural', 'strong', 'insane', 'car'];
  function getImpactTierKey() {
    const k = state.impactTier;
    return (IMPACT_TIERS && IMPACT_TIERS[k]) ? k : 'strong';
  }
  function getImpactTier() {
    return (IMPACT_TIERS && IMPACT_TIERS[getImpactTierKey()]) || { key: 'natural', label: '自然', icon: '🌿' };
  }
  // The tier actually applied to the sound: natural when the boost is OFF or in original A/B bypass.
  function getImpactTierEffective() {
    if (!IMPACT_TIERS) return { key: 'natural', label: '自然', icon: '🌿' };
    if (!state.impactBoostEnabled || state.dspBypass) return IMPACT_TIERS.natural;
    return getImpactTier();
  }
  const PEQ_PRESETS = {
    auto: { label: '🤖 曲別自動', bands: [0, 0, 0, 0, 0] },
    flat: { label: 'フラット', bands: [0, 0, 0, 0, 0] },
    bass: { label: '低音強化', bands: [4.5, 2.5, 0, -0.5, 1.0] },
    vocal: { label: 'ボーカル', bands: [-1.0, 1.5, 3.5, 2.5, 1.0] },
    live: { label: 'ライブ向け', bands: [2.5, 0.5, 0.5, 2.0, 3.0] },
    clear: { label: 'クリア', bands: [-1.0, -0.5, 0.5, 2.5, 3.5] },
    warm: { label: 'ウォーム', bands: [2.5, 1.5, 0, -1.0, -2.0] },
    night: { label: '夜間・小音量', bands: [2.0, 1.0, 1.5, 0, -1.0] }
  };
  const PEQ_LABELS = ['低域 90Hz', '中低域 250Hz', '中域 1kHz', '中高域 4kHz', '高域 10kHz'];
  const HEARING_BANDS = [
    { hz: 110, label: '低域 110Hz' },
    { hz: 250, label: '中低域 250Hz' },
    { hz: 1000, label: '中域 1kHz' },
    { hz: 4000, label: '中高域 4kHz' },
    { hz: 10000, label: '高域 10kHz' }
  ];
  const HEARING_START_DB = -12;
  const HEARING_STEP_DB = 6;
  const HEARING_STEPS = 6;
  const HEARING_STEP_MS = 1300;
  const EXTERIOR_PROFILES = {
    entrance: { label: '開場前のエントランス', gain: 0.11, bp: 520, q: 0.7, lp: 1800, lfo: 0.13, lfoDepth: 0.35, tickRate: 0.2 },
    goods: { label: '物販コーナー', gain: 0.13, bp: 760, q: 0.9, lp: 2400, lfo: 0.21, lfoDepth: 0.45, tickRate: 0.9 },
    exit: { label: '退場後の街の音', gain: 0.08, bp: 240, q: 0.5, lp: 900, lfo: 0.08, lfoDepth: 0.5, tickRate: 0.12 }
  };
  const LIVEMAX_FINAL_LS_KEY = 'sonic_galaxy_livemax_final_v1';
  const LYRICS_LS_KEY = 'sonic_galaxy_lyrics_v1';

  // ============================================================================================
  // 🎙️ LIVE音源モード & オリジナル⇄LIVEバージョン切替 (2026-12-29)
  // --------------------------------------------------------------------------------------------
  // 本物のLIVE録音は会場の残響・歓声・空気感がすでに音源に入っている。そこへ会場IRの残響を丸ごと重ねると
  // 残響が二重になって濁るため、LIVE音源と判定した曲は残響(wet)・スラップ・初期反射を絞り、自動の歓声/
  // 拍手挿入を止めて原音の空気感を活かす。判定は「曲名・ファイル名・アルバム名・会場名」＋「解析（静かな
  // 区間の持ち上がり＝残響・歓声密度）」の自動判定、または1曲ごとの手動フラグ（自動判定より優先）。
  // ============================================================================================
  // NOTE: 「ライブ(?!ラリ)」— 既定のアルバム名「ローカルライブラリ」をLIVEと誤判定しないための先読み
  const LIVE_SOURCE_NAME_RE = /(^|[^a-z])(live|acoustic|unplugged|concert|arena|hall|zepp|fes|festival|tour)([^a-z]|$)|ライブ(?!ラリ)|弾き語り|アコースティック|生演奏|コンサート|ホール|アリーナ|ドーム|スタジアム|武道館|フェス|会場|ツアー|zepp|billboard|blue\s*note|hollywood\s*bowl|red\s*rocks|sphere|musikverein|carnegie|albert\s*hall|concertgebouw|opera\s*house|elbphilharmonie|walt\s*disney|garden\s*theater/i;
  const LIVE_SOURCE_ARTIST_RE = /(ライブ|弾き語り|アコースティック|live\s*(映像|音源|version|ver\.?|at|tour)|[\(\[（【]live[\)\]）】])/i;

  function liveSourceAutoReason(track) {
    if (!track) return null;
    const collName = (track.collectionName && track.collectionName !== 'ローカルライブラリ') ? track.collectionName : '';
    const nameText = [track.trackName, track.fileName, collName].filter(Boolean).join(' ');
    if (LIVE_SOURCE_NAME_RE.test(nameText)) return 'name';
    if (LIVE_SOURCE_ARTIST_RE.test(String(track.artistName || ''))) return 'name';
    const prof = (state.songProfile && state.songProfile.trackId === track.id)
      ? state.songProfile
      : (state.songProfileCache && state.songProfileCache.get ? state.songProfileCache.get(track.id) : null);
    if (prof && prof.liveHint) return 'analysis';
    return null;
  }

  function isLiveSourceTrack(track) {
    if (!track) return false;
    const flag = (state.liveSourceFlags || {})[track.id];
    if (flag === 'live') return true;
    if (flag === 'studio') return false;
    if (state.liveSourceMode === 'on') return true;
    if (state.liveSourceMode === 'off') return false;
    return !!liveSourceAutoReason(track);
  }

  // Normalised base title so "曲名 (Live at 東京ドーム)" and "曲名" are recognised as the same song
  function versionBaseTitle(name) {
    let s = String(name || '');
    try { s = s.normalize('NFKC'); } catch (_) {}
    s = s.toLowerCase();
    s = s.replace(/[\(\[【（〈<「『][^\)\]】）〉>」』]*[\)\]】）〉>」』]/g, (m) => (
      /(live|ライブ|弾き語り|acoustic|アコースティック|unplugged|remix|instrumental|off\s*vocal|karaoke|カラオケ|inst\b|ver\b|version|edit|short|tv|映像|音源)/i.test(m) ? ' ' : m
    ));
    s = s.replace(/\s*[-–—~〜]\s*(live|ライブ).*$/i, ' ');
    s = s.replace(/(ライブ|live)\s*(映像|音源|version|ver\.?|at\b).*$/i, ' ');
    s = s.replace(/\b(live|acoustic|unplugged|remix|instrumental|off\s*vocal|karaoke|inst\.?|ver\.?|version|edit)\b/gi, ' ');
    s = s.replace(/(ライブ|弾き語り|アコースティック|生演奏|リミックス|インスト|カラオケ)(版|ver\.?|バージョン)?/g, ' ');
    s = s.replace(/\s+/g, ' ').replace(/^[\s\-–—~・:：]+|[\s\-–—~・:：]+$/g, '');
    return s;
  }

  function findVersionAlternate(track) {
    if (!track) return null;
    const lib = state.localLibrary || [];
    const all = lib.length ? lib.concat(state.tracks || []) : (state.tracks || []);
    const linkedId = (state.versionLinks || {})[track.id];
    if (linkedId) {
      const m = all.find((t) => t && t.id === linkedId);
      if (m && m.id !== track.id) return m;
    }
    const key = versionBaseTitle(track.trackName);
    if (!key || key.length < 2) return null;
    const curLive = isLiveSourceTrack(track);
    let best = null;
    for (let i = 0; i < all.length; i++) {
      const t = all[i];
      if (!t || t.id === track.id) continue;
      if (versionBaseTitle(t.trackName) !== key) continue;
      if (isLiveSourceTrack(t) !== curLive) return t; // prefer the opposite type (original ⇄ LIVE)
      if (!best) best = t;
    }
    return best;
  }

  async function switchTrackVersion(track) {
    if (!track) return false;
    const alt = findVersionAlternate(track);
    if (!alt) { showToast('同じ曲の別バージョン（オリジナル/LIVE）は見つかりませんでした'); return false; }
    try {
      const idx = state.liveQueue.findIndex((t) => t && t.id === track.id);
      if (idx >= 0) state.liveQueue[idx] = alt;
      const cidx = state.constellation.findIndex((t) => t && t.id === track.id);
      if (cidx >= 0) state.constellation[cidx] = alt;
    } catch (_) {}
    const isLive = isLiveSourceTrack(alt);
    showToast(`${isLive ? '🎙️ LIVE音源' : '💿 オリジナル'}「${alt.trackName}」に切替`);
    try { state.sessionLog.lastVersionSwitch = { from: track.trackName, to: alt.trackName, at: Date.now() }; } catch (_) {}
    const ok = await playTrack(alt, { fromQueue: state.liveQueue.some((t) => t && t.id === alt.id) });
    try { updateLiveSourceUI(true); } catch (_) {}
    return ok;
  }

  function saveLiveSourcePrefs() {
    try { saveLiveMaxFinalPrefs(); } catch (_) {}
  }

  function updateLiveSourceUI(force) {
    try {
      const t = state.currentTrack;
      const tid = t ? t.id : '';
      const isLive = isLiveSourceTrack(t);
      const why = liveSourceAutoReason(t);
      const flag = t ? (state.liveSourceFlags || {})[t.id] : null;
      if (dom.liveSourceModePills) {
        dom.liveSourceModePills.querySelectorAll('[data-live-source-mode]').forEach((b) => {
          const on = (b.dataset.liveSourceMode || 'auto') === (state.liveSourceMode || 'auto');
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      if (dom.liveSourceReadout) {
        if (!t) {
          dom.liveSourceReadout.textContent = '🎙️ 曲を再生すると、LIVE録音かどうかを自動判定します（曲名・ファイル名・会場名＋音の残響密度）';
        } else {
          const srcTxt = isLive
            ? (flag === 'live' ? '🎙️ LIVE音源（手動ON）' : (state.liveSourceMode === 'on' ? '🎙️ LIVE音源（全体設定：常にLIVE）' : (why === 'analysis' ? '🎙️ LIVE音源と判定（解析：残響・歓声が多め）' : '🎙️ LIVE音源と判定（曲名・会場名）')))
            : (flag === 'studio' ? '💿 通常音源（手動）' : (state.liveSourceMode === 'off' ? '💿 通常音源（全体設定）' : '💿 通常音源'));
          dom.liveSourceReadout.textContent = isLive
            ? `${srcTxt}「${t.trackName}」— 会場IRの残響を約1/3に抑え、スラップ・初期反射も控えめ、自動の歓声/拍手は挿入しません（録音に含まれる会場の空気感をそのまま活かす）`
            : `${srcTxt}「${t.trackName}」— 会場IRの残響・LIVE演出を通常どおり適用します`;
        }
      }
      if (dom.liveSourceTrackBtn) {
        dom.liveSourceTrackBtn.disabled = !t;
        let lbl = '🎙️ この曲をLIVE音源として扱う（手動ON）';
        if (!t) lbl = '🎙️ この曲をLIVE音源にする/解除（曲を再生すると使えます）';
        else if (flag === 'live') lbl = '↩️ この曲のLIVE音源フラグを解除（自動判定に戻す）';
        else if (flag === 'studio') lbl = '🎙️ この曲をLIVE音源として扱う（手動ON）';
        else if (isLive) lbl = '💿 この曲を通常音源として扱う（手動OFF）';
        dom.liveSourceTrackBtn.textContent = lbl;
        dom.liveSourceTrackBtn.classList.toggle('active', isLive);
        dom.liveSourceTrackBtn.setAttribute('aria-pressed', isLive ? 'true' : 'false');
      }
      const alt = findVersionAlternate(t);
      if (dom.versionPairReadout) {
        if (!t) dom.versionPairReadout.textContent = '🔄 曲を再生すると、同じ曲の別バージョン（オリジナル/LIVE）を探します';
        else if (alt) dom.versionPairReadout.textContent = `🔄 別バージョンあり：「${alt.trackName}」${isLiveSourceTrack(alt) ? '（🎙️ LIVE音源）' : '（💿 オリジナル）'}${state.versionLinks[t.id] ? ' ・ 手動ペア' : ' ・ 自動ペア'} — ボタン1つで再生中の曲を入れ替えます`;
        else dom.versionPairReadout.textContent = '🔄 同じ曲の別バージョンは見つかりませんでした（下のリストから手動でペア設定できます）';
      }
      if (dom.versionSwitchBtn) {
        dom.versionSwitchBtn.disabled = !alt;
        dom.versionSwitchBtn.textContent = alt ? `🔄 ${isLiveSourceTrack(alt) ? '🎙️ LIVE音源' : '💿 オリジナル'}に切替` : '🔄 別バージョンに切替';
      }
      if (dom.livePairSelect && (force || tid !== state._livePairUiTid)) {
        state._livePairUiTid = tid;
        const opts = ['<option value="">— ペアにする曲を選択 —</option>'];
        const seen = {};
        const addOpt = (x, tag) => {
          if (!x || seen[x.id]) return;
          seen[x.id] = 1;
          opts.push(`<option value="${escapeHtml(x.id)}">${escapeHtml(tag)}${escapeHtml(x.trackName)}${x.artistName ? ' / ' + escapeHtml(x.artistName) : ''}</option>`);
        };
        if (t) {
          const key = versionBaseTitle(t.trackName);
          (state.localLibrary || []).forEach((x) => { if (x && x.id !== t.id && versionBaseTitle(x.trackName) === key) addOpt(x, '🎵 '); });
          (state.localLibrary || []).forEach((x) => { if (x && x.id !== t.id) addOpt(x, ''); });
        }
        dom.livePairSelect.innerHTML = opts.join('');
        if (t && (state.versionLinks || {})[t.id]) dom.livePairSelect.value = state.versionLinks[t.id];
      }
    } catch (_) {}
  }

  // ---------------------------------------------------------------------
  // Personal EQ helpers
  // ---------------------------------------------------------------------
  function getPersonalEqEffective(i) {
    if (!state.personalEqEnabled) return 0;
    const band = Number(state.personalEqBands[i]) || 0;
    const hc = state.hearingEnabled ? (Number(state.hearingComp[i]) || 0) : 0;
    return clamp(Math.round((band + hc) * 10) / 10, -12, 12);
  }

  function saveLiveMaxFinalPrefs() {
    try {
      localStorage.setItem(LIVEMAX_FINAL_LS_KEY, JSON.stringify({
        crossfadeEnabled: !!state.crossfadeEnabled,
        crossfadeSec: state.crossfadeSec,
        personalEqEnabled: !!state.personalEqEnabled,
        personalEqPreset: state.personalEqPreset,
        personalEqBands: state.personalEqBands,
        hearingEnabled: !!state.hearingEnabled,
        hearingComp: state.hearingComp,
        lyricsEnabled: !!state.lyricsEnabled,
        lyricsAutoFetch: !!state.lyricsAutoFetch,
        bpmAutoDjEnabled: !!state.bpmAutoDjEnabled,
        outputProfile: state.outputProfile,
        reverbTrim: state.reverbTrim,
        exteriorAmbience: state.exteriorAmbience === 'off' ? 'off' : state.exteriorAmbience,
        exteriorVolume: state.exteriorState.volume,
        fullAutoEnabled: !!state.fullAutoEnabled,
        fullAutoManual: Object.assign({}, state.fullAutoManual || {}),
        liveSourceMode: state.liveSourceMode || 'auto',
        liveSourceFlags: Object.assign({}, state.liveSourceFlags || {}),
        versionLinks: Object.assign({}, state.versionLinks || {}),
        impactBoostEnabled: !!state.impactBoostEnabled,
        impactTier: getImpactTierKey(),
        hiResEnabled: !!state.hiResEnabled,
        spatial3dEnabled: !!state.spatial3dEnabled,
        spatial3dStrength: state.spatial3dStrength,
        deviceCorrectEnabled: !!state.deviceCorrectEnabled,
        deviceProfileManual: (state.deviceProfile && state.deviceProfile.source === 'manual') ? state.deviceProfile.key : '',
        loudnessNormalizeEnabled: !!state.loudnessNormalizeEnabled,
        outputLimitAutoEnabled: !!state.outputLimitAutoEnabled,
        bassExtEnabled: !!state.bassExtEnabled,
        linearPhaseEnabled: !!state.linearPhaseEnabled,
        genreAutoEnabled: !!state.genreAutoEnabled
      }));
    } catch (_) {}
  }
  function loadLiveMaxFinalPrefs() {
    try {
      const raw = localStorage.getItem(LIVEMAX_FINAL_LS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw) || {};
      if (typeof p.crossfadeEnabled === 'boolean') state.crossfadeEnabled = p.crossfadeEnabled;
      if (isFinite(p.crossfadeSec)) state.crossfadeSec = clamp(Number(p.crossfadeSec), 1, 12);
      if (typeof p.personalEqEnabled === 'boolean') state.personalEqEnabled = p.personalEqEnabled;
      if (p.personalEqPreset && PEQ_PRESETS[p.personalEqPreset]) state.personalEqPreset = p.personalEqPreset;
      if (Array.isArray(p.personalEqBands) && p.personalEqBands.length === 5) state.personalEqBands = p.personalEqBands.map((v) => clamp(Number(v) || 0, -10, 10));
      if (typeof p.hearingEnabled === 'boolean') state.hearingEnabled = p.hearingEnabled;
      if (Array.isArray(p.hearingComp) && p.hearingComp.length === 5) state.hearingComp = p.hearingComp.map((v) => clamp(Number(v) || 0, 0, 9));
      if (typeof p.lyricsEnabled === 'boolean') state.lyricsEnabled = p.lyricsEnabled;
      if (typeof p.lyricsAutoFetch === 'boolean') state.lyricsAutoFetch = p.lyricsAutoFetch;
      if (typeof p.bpmAutoDjEnabled === 'boolean') state.bpmAutoDjEnabled = p.bpmAutoDjEnabled;
      if (typeof p.outputProfile === 'string') state.outputProfile = p.outputProfile;
      if (isFinite(p.reverbTrim)) state.reverbTrim = clamp(Number(p.reverbTrim), -40, 40);
      if (typeof p.exteriorVolume === 'number') state.exteriorState.volume = clamp(p.exteriorVolume, 0, 1);
      if (typeof p.fullAutoEnabled === 'boolean') state.fullAutoEnabled = p.fullAutoEnabled;
      if (p.liveSourceMode === 'auto' || p.liveSourceMode === 'on' || p.liveSourceMode === 'off') state.liveSourceMode = p.liveSourceMode;
      if (p.liveSourceFlags && typeof p.liveSourceFlags === 'object') {
        const f = {};
        Object.keys(p.liveSourceFlags).forEach((k) => { const v = p.liveSourceFlags[k]; if (v === 'live' || v === 'studio') f[k] = v; });
        state.liveSourceFlags = f;
      }
      if (p.versionLinks && typeof p.versionLinks === 'object') {
        const l = {};
        Object.keys(p.versionLinks).forEach((k) => { if (typeof p.versionLinks[k] === 'string' && p.versionLinks[k]) l[k] = p.versionLinks[k]; });
        state.versionLinks = l;
      }
      if (p.fullAutoManual && typeof p.fullAutoManual === 'object') {
        const man = {};
        Object.keys(p.fullAutoManual).forEach((k) => { if (p.fullAutoManual[k]) man[k] = true; });
        state.fullAutoManual = man;
      }
      // 💥 迫力ブースト設定
      if (typeof p.impactBoostEnabled === 'boolean') state.impactBoostEnabled = p.impactBoostEnabled;
      if (typeof p.impactTier === 'string' && IMPACT_TIERS && IMPACT_TIERS[p.impactTier]) state.impactTier = p.impactTier;
      // 🌍 WORLD-CLASS ENGINE prefs
      if (typeof p.hiResEnabled === 'boolean') state.hiResEnabled = p.hiResEnabled;
      if (typeof p.spatial3dEnabled === 'boolean') state.spatial3dEnabled = p.spatial3dEnabled;
      if (isFinite(p.spatial3dStrength)) state.spatial3dStrength = clamp(Number(p.spatial3dStrength), 0, 1.2);
      if (typeof p.deviceCorrectEnabled === 'boolean') state.deviceCorrectEnabled = p.deviceCorrectEnabled;
      if (typeof p.loudnessNormalizeEnabled === 'boolean') state.loudnessNormalizeEnabled = p.loudnessNormalizeEnabled;
      if (typeof p.outputLimitAutoEnabled === 'boolean') state.outputLimitAutoEnabled = p.outputLimitAutoEnabled;
      if (typeof p.bassExtEnabled === 'boolean') state.bassExtEnabled = p.bassExtEnabled;
      if (typeof p.linearPhaseEnabled === 'boolean') state.linearPhaseEnabled = p.linearPhaseEnabled;
      if (typeof p.genreAutoEnabled === 'boolean') state.genreAutoEnabled = p.genreAutoEnabled;
      if (typeof p.deviceProfileManual === 'string' && p.deviceProfileManual && typeof WORLD !== 'undefined' && WORLD) {
        const dp = WORLD.deviceProfileByKey(p.deviceProfileManual);
        if (dp) state.deviceProfile = { key: dp.key, label: dp.label, bands: dp.bands.slice(), note: dp.note, source: 'manual', deviceLabel: '' };
      }
      // Exterior ambience needs a user gesture to start audio, so it always begins OFF after reload
      state.exteriorAmbience = 'off';
    } catch (_) {}
  }

  // ---------------------------------------------------------------------
  // 4) Lyrics — LRC parser + display
  // ---------------------------------------------------------------------
  function saveLyricsMap() {
    try {
      const obj = {};
      Object.keys(state.lyricsMap || {}).forEach((k) => {
        const v = state.lyricsMap[k];
        if (v && v.lrc) obj[k] = { lrc: String(v.lrc).slice(0, 20000), source: v.source || 'lrc', name: v.name || '', lrclibId: v.lrclibId || null, fetchedAt: v.fetchedAt || 0 };
      });
      localStorage.setItem(LYRICS_LS_KEY, JSON.stringify(obj));
    } catch (_) {}
  }
  function loadLyricsMap() {
    try {
      const raw = localStorage.getItem(LYRICS_LS_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') {
        const merged = {};
        Object.keys(obj).forEach((k) => {
          const v = obj[k];
          if (v && v.lrc) merged[k] = { lrc: String(v.lrc), source: v.source || 'lrc', name: v.name || '', lrclibId: v.lrclibId || null, fetchedAt: v.fetchedAt || 0 };
        });
        state.lyricsMap = Object.assign(merged, state.lyricsMap || {});
      }
    } catch (_) {}
  }
  function parseLrc(text) {
    const lines = [];
    let offset = 0;
    const src = String(text || '');
    const offMatch = src.match(/\[offset:\s*([+-]?\d+)\s*\]/i);
    if (offMatch) offset = Number(offMatch[1]) / 1000;
    const rows = src.split(/\r?\n/);
    for (const row of rows) {
      const times = [];
      const re = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
      let m;
      let lastIndex = 0;
      while ((m = re.exec(row))) {
        const frac = m[3] ? Number('0.' + m[3]) : 0;
        times.push(Number(m[1]) * 60 + Number(m[2]) + frac);
        lastIndex = re.lastIndex;
      }
      if (!times.length) continue;
      const txt = row.slice(lastIndex).replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').trim();
      if (!txt) continue;
      for (const t of times) lines.push({ t: Math.max(0, t + offset), text: txt });
    }
    lines.sort((a, b) => a.t - b.t);
    return lines;
  }
  function applyLyricsText(text, source, name) {
    const parsed = parseLrc(text);
    if (parsed.length) {
      state.lyricsLines = parsed;
      state.lyricsSynced = true;
    } else {
      const rows = String(text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      state.lyricsLines = rows.map((s) => ({ t: null, text: s }));
      state.lyricsSynced = false;
    }
    state.lyricsTrackId = state.currentTrack ? state.currentTrack.id : null;
    state.lyricsSource = source || 'lrc';
    state.lyricsIndex = -1;
    renderLyrics();
    updateLyricsNowPlaying();
    audioEngine.publishDebugState();
  }
  function prepareLyricsForTrack(track) {
    if (!track) return;
    state.lyricsOffsetSec = state.lyricsOffsetSec || 0;
    const entry = state.lyricsMap[track.id] || state.lyricsMap['__default__'];
    const isCurrent = !!(state.currentTrack && state.currentTrack.id === track.id);
    const fs = state.lyricsFetch || (state.lyricsFetch = { status: 'idle', query: '', trackId: null, candidates: [], candIdx: -1 });
    if (entry && entry.lrc) {
      applyLyricsText(entry.lrc, entry.source || 'lrc', entry.name || track.trackName);
      if (entry.source === 'lrclib' || entry.source === 'lrclib-plain') {
        fs.trackId = track.id; fs.status = 'cached'; fs.query = entry.name || ''; fs.candidates = []; fs.candIdx = 0; fs.candidateCount = 0;
        state._lyricsCandItems = [];
      } else {
        fs.trackId = track.id; fs.status = 'idle'; fs.query = ''; fs.candidates = []; fs.candIdx = -1; fs.candidateCount = 0;
        state._lyricsCandItems = [];
      }
    } else {
      state.lyricsTrackId = track.id;
      state.lyricsLines = [];
      state.lyricsSynced = false;
      state.lyricsIndex = -1;
      state.lyricsSource = 'none';
      renderLyrics();
      updateLyricsNowPlaying();
      state._lyricsCandItems = [];
      fs.trackId = track.id; fs.candidates = []; fs.candIdx = -1; fs.candidateCount = 0;
      const q = `${(track.artistName && track.artistName !== 'ローカル音源' ? track.artistName + ' - ' : '')}${track.trackName || ''}`;
      fs.query = q;
      if (!state.lyricsAutoFetch) {
        fs.status = 'off';
      } else if (isCurrent && shouldAutoFetchLyrics(track)) {
        fs.status = 'searching';
        try {
          Promise.resolve(tryAutoFetchLyrics(track)).then((ok) => {
            if (!ok && lyricsFetchInFlight === 0 && state.lyricsFetch && state.lyricsFetch.status === 'searching') {
              state.lyricsFetch.status = 'idle';
              updateLyricsFetchUI();
            }
          }).catch(() => {});
        } catch (_) {}
      } else {
        fs.status = 'idle';
      }
    }
    updateLyricsFetchUI();
    audioEngine.publishDebugState();
  }
  function renderLyrics() {
    const box = dom.lyricsDisplay;
    if (!box) return;
    if (!state.lyricsLines || !state.lyricsLines.length) {
      box.innerHTML = '';
      if (dom.lyricsEmpty) dom.lyricsEmpty.classList.remove('hidden');
      return;
    }
    if (dom.lyricsEmpty) dom.lyricsEmpty.classList.add('hidden');
    const html = state.lyricsLines.map((ln, i) => {
      const tAttr = state.lyricsSynced && ln.t != null ? ` data-lyric-time="${ln.t.toFixed(2)}"` : '';
      return `<div class="lyric-line" data-lyric-idx="${i}"${tAttr}>${escapeHtml(ln.text)}</div>`;
    }).join('');
    box.innerHTML = html;
    state.lyricsIndex = -1;
  }
  function highlightLyricLine(idx) {
    const box = dom.lyricsDisplay;
    if (!box) return;
    const nodes = box.querySelectorAll('.lyric-line');
    if (!nodes.length) return;
    nodes.forEach((n, i) => {
      n.classList.toggle('active', i === idx);
      n.classList.toggle('past', i < idx);
    });
    const cur = nodes[Math.max(0, idx)];
    if (cur) {
      const target = cur.offsetTop - box.clientHeight / 2 + cur.clientHeight / 2;
      try { box.scrollTo({ top: Math.max(0, target), behavior: 'smooth' }); } catch (_) { box.scrollTop = Math.max(0, target); }
    }
  }
  function updateLyricsAt(cur) {
    if (!state.lyricsEnabled || !state.lyricsLines || !state.lyricsLines.length) return;
    if (!state.isPlaying) return;
    const t = (Number(cur) || 0) + (Number(state.lyricsOffsetSec) || 0);
    let idx = -1;
    if (state.lyricsSynced) {
      for (let i = 0; i < state.lyricsLines.length; i++) {
        if (state.lyricsLines[i].t <= t) idx = i; else break;
      }
    } else {
      const dur = (state.currentTrack && state.currentTrack.durationMs ? state.currentTrack.durationMs / 1000 : 0) || 30;
      idx = clamp(Math.floor((t / dur) * state.lyricsLines.length), 0, state.lyricsLines.length - 1);
    }
    if (idx !== state.lyricsIndex) {
      state.lyricsIndex = idx;
      highlightLyricLine(idx);
    }
  }
  function updateLyricsNowPlaying() {
    if (!dom.lyricsNowPlaying) return;
    const t = state.currentTrack;
    if (!t) {
      dom.lyricsNowPlaying.textContent = '曲を再生すると、その曲の歌詞を表示します';
      return;
    }
    const srcTxt = state.lyricsSource === 'embedded' ? '埋め込み歌詞'
      : state.lyricsSource === 'lrc' ? 'LRC'
      : state.lyricsSource === 'lrclib' ? '🌐 LRCLIB（自動取得・同期）'
      : state.lyricsSource === 'lrclib-plain' ? '🌐 LRCLIB（自動取得・同期なし）'
      : state.lyricsSource === 'default' ? '共通LRC' : '歌詞なし';
    const n = state.lyricsLines ? state.lyricsLines.length : 0;
    dom.lyricsNowPlaying.textContent = `♪ ${t.trackName} — ${srcTxt}${n ? `（${n}行${state.lyricsSynced ? '・同期' : '・自動送り'}）` : ''}`;
  }
  function loadLyricsFromFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseLrc(text);
      const key = state.currentTrack ? state.currentTrack.id : '__default__';
      state.lyricsMap[key] = { lrc: text, source: 'lrc', name: file.name };
      saveLyricsMap();
      state.lyricsEnabled = true;
      state.lyricsOffsetSec = state.lyricsOffsetSec || 0;
      applyLyricsText(text, 'lrc', file.name);
      if (state.currentTrack && key === state.currentTrack.id) state.lyricsSource = 'lrc';
      updateLiveMaxFinalUI();
      showToast(parsed.length
        ? `🎤 歌詞を読み込みました（${file.name} ・ ${parsed.length}行・同期あり）`
        : `🎤 歌詞を読み込みました（${file.name} ・ 時刻なし：曲の長さに合わせて自動で送ります）`);
    };
    reader.readAsText(file, 'utf-8');
  }
  function clearLyricsForCurrent() {
    const key = state.currentTrack ? state.currentTrack.id : null;
    if (key && state.lyricsMap[key]) { delete state.lyricsMap[key]; saveLyricsMap(); }
    if (state.lyricsMap['__default__']) { delete state.lyricsMap['__default__']; saveLyricsMap(); }
    if (key) {
      // Remember the explicit "clear" so auto-fetch does not immediately bring the same lyrics back
      try { (state.lyricsNoAuto || (state.lyricsNoAuto = new Set())).add(key); } catch (_) {}
      if (state.localDbAvailable) { try { idbDelete('lyrics', key).catch(() => {}); } catch (_) {} }
    }
    state.lyricsLines = [];
    state.lyricsSynced = false;
    state.lyricsIndex = -1;
    state.lyricsSource = 'none';
    state._lyricsCandItems = [];
    if (state.lyricsFetch) { state.lyricsFetch.status = 'idle'; state.lyricsFetch.candidates = []; state.lyricsFetch.candIdx = -1; state.lyricsFetch.candidateCount = 0; }
    renderLyrics();
    updateLyricsNowPlaying();
    updateLyricsFetchUI();
    audioEngine.publishDebugState();
    showToast('🎤 この曲の歌詞表示をクリアしました');
  }

  // ---------------------------------------------------------------------
  // 4b) Online lyrics auto-fetch — LRCLIB (free, keyless, CORS-enabled) + iTunes English alias
  // ---------------------------------------------------------------------
  const LYRICS_FETCH_TIMEOUT_MS = 9000;
  const LYRICS_MIN_CHARS = 12;
  const lyricsAutoTried = new Map(); // trackId -> last auto attempt timestamp (session)
  let lyricsFetchSeq = 0;
  let lyricsFetchInFlight = 0;

  function lyricsIsGenericArtist(name) {
    const a = String(name || '').trim();
    if (!a) return true;
    return /^(ローカル音源|ローカルライブラリ|不明|未知|unknown|unknown artist|various artists|va|no artist|none|null)$/i.test(a);
  }
  function lyricsIsGenericAlbum(name) {
    const a = String(name || '').trim();
    if (!a) return true;
    return /^(ローカルライブラリ|不明|unknown|unknown album)$/i.test(a);
  }
  // Guess { title, artist, album, durationSec } from tags → filename "アーティスト - 曲名"
  function lyricsTrackMeta(track) {
    if (!track) return null;
    let title = String(track.trackName || '').trim();
    let artist = String(track.artistName || '').trim();
    let album = String(track.collectionName || '').trim();
    if (lyricsIsGenericArtist(artist)) artist = '';
    if (lyricsIsGenericAlbum(album)) album = '';
    if (!title) return null;
    // "Artist - Title" style name with no usable artist tag
    if (!artist) {
      const m = title.match(/^(.{1,60}?)\s*[-–—]\s*(.{1,80})$/);
      if (m && m[1] && m[2]) { artist = m[1].trim(); title = m[2].trim(); }
    }
    // Strip leading track numbers "01. / 01 - "
    title = title.replace(/^\d{1,3}\s*[\.\-–—]\s*/, '').trim() || title;
    const dms = Number(track.durationMs) || 0;
    const durationSec = dms > 1000 ? Math.round(dms / 1000) : null;
    return { title, artist, album, durationSec };
  }
  function lyricsQueryVariants(meta) {
    const out = [];
    const push = (t, a) => {
      const tt = String(t || '').replace(/\s+/g, ' ').trim();
      const aa = String(a || '').replace(/\s+/g, ' ').trim();
      if (!tt) return;
      const key = `${tt}|${aa}`.toLowerCase();
      if (out.some((v) => `${v.track}|${v.artist}`.toLowerCase() === key)) return;
      out.push({ track: tt, artist: aa });
    };
    const cleaned = cleanYtTitleForItunes(meta.title) || meta.title;
    push(cleaned, meta.artist);
    if (meta.title !== cleaned) push(meta.title, meta.artist);
    const base = versionBaseTitle(cleaned);
    if (base && base.length >= 2) push(base, meta.artist);
    return out;
  }
  async function lrclibRequest(path, params) {
    const qs = Object.keys(params || {})
      .filter((k) => params[k] !== '' && params[k] != null)
      .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join('&');
    const url = `https://lrclib.net/api/${path}${qs ? '?' + qs : ''}`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), LYRICS_FETCH_TIMEOUT_MS) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (res.status === 404) return { notFound: true };
      if (!res.ok) throw new Error(`LRCLIB HTTP ${res.status}`);
      const data = await res.json();
      return { data, url };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  // Ask iTunes (US store, Latin script) for the English/romaji alias of a Japanese-titled song
  async function lyricsEnglishAlias(meta) {
    if (!meta || !meta.title) return null;
    const term = `${meta.title} ${meta.artist || ''}`.trim();
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=8&country=US`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), LYRICS_FETCH_TIMEOUT_MS) : null;
    let data;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) return null;
      data = await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
    const results = Array.isArray(data && data.results) ? data.results : [];
    const bad = /(karaoke|instrumental|off\s*vocal|cover|tribute|orgel|music box|オルゴール|カラオケ|伴奏|インスト|ヒーリング)/i;
    let best = null;
    let bestScore = -1e9;
    for (const r of results) {
      const tn = String(r.trackName || '').trim();
      const an = String(r.artistName || '').trim();
      if (!tn || !an) continue;
      if (bad.test(tn) || bad.test(an) || bad.test(String(r.collectionName || ''))) continue;
      // Only Latin-script aliases count as an alias
      if (/[^\x00-\x7F]/.test(tn)) continue;
      if (!/[A-Za-z]{2,}/.test(tn)) continue;
      let score = 0;
      if (r.trackTimeMillis && meta.durationSec) {
        score -= Math.min(60, Math.abs(Math.round(r.trackTimeMillis / 1000) - meta.durationSec));
      }
      if (/J-Pop|Pop|Anime|Rock/i.test(String(r.primaryGenreName || ''))) score += 3;
      if (score > bestScore) {
        bestScore = score;
        best = {
          track: tn,
          artist: an,
          album: String(r.collectionName || ''),
          durationSec: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : null
        };
      }
    }
    return best;
  }
  function scoreLyricsCandidate(item, meta) {
    if (!item || !meta) return -1e9;
    let score = 0;
    const itTitle = normalizeSearchText(item.trackName || '');
    const itArtist = normalizeSearchText(item.artistName || '');
    const mTitle = normalizeSearchText(meta.title);
    const mBase = normalizeSearchText(versionBaseTitle(meta.title) || meta.title);
    const mArtist = normalizeSearchText(meta.artist || '');
    if (itTitle) {
      if (itTitle === mTitle || itTitle === mBase) score += 40;
      else if (mTitle.length >= 3 && (itTitle.includes(mTitle) || mTitle.includes(itTitle))) score += 24;
      else if (mBase.length >= 3 && (itTitle.includes(mBase) || mBase.includes(itTitle))) score += 22;
    }
    if (itArtist && mArtist) {
      if (itArtist === mArtist) score += 30;
      else if (itArtist.includes(mArtist) || mArtist.includes(itArtist)) score += 18;
    }
    const lrc = String(item.syncedLyrics || '').trim();
    const plain = String(item.plainLyrics || '').trim();
    if (lrc) score += 25; else if (plain) score += 5;
    if (item.instrumental) score -= 100;
    if (typeof item.duration === 'number' && meta.durationSec) {
      const diff = Math.abs(item.duration - meta.durationSec);
      if (diff <= 3) score += 30;
      else if (diff <= 8) score += 12;
      else if (diff > 25) score -= 25;
    }
    const liveRe = /(live|ライブ|acoustic|弾き語り|unplugged)/i;
    const tLive = liveRe.test(meta.title);
    const cLive = liveRe.test(item.trackName || '') || liveRe.test(item.albumName || '');
    if (tLive !== cLive) score -= 6;
    // Prefer the original studio album over compilations / chart playlists when everything else ties
    if (/(hits|chart|compilation|playlist|best of|best\b|collection|anthology|top \d+|mix|karaoke|オムニバス|ベスト)/i.test(String(item.albumName || ''))) score -= 4;
    return score;
  }
  function lrclibAcceptCandidate(item) {
    if (!item || item.id == null) return false;
    if (item.instrumental) return false;
    const lrc = String(item.syncedLyrics || '').trim();
    const plain = String(item.plainLyrics || '').trim();
    if (!lrc && !plain) return false;
    if ((lrc || plain).length < LYRICS_MIN_CHARS) return false;
    return true;
  }
  async function lrclibCollectCandidates(track, meta, opts = {}) {
    const out = [];
    const seen = new Set();
    const add = (item) => {
      if (!lrclibAcceptCandidate(item)) return;
      if (seen.has(item.id)) return;
      seen.add(item.id);
      out.push(item);
    };
    const variants = lyricsQueryVariants(meta);
    // NOTE: LRCLIB /api/get returns HTTP 404 whenever a song is not registered (which browsers log as a
    // console error), so candidates are collected with /api/search only — it returns full records
    // including syncedLyrics / plainLyrics / duration, and scoring picks the best exact match.
    // 1) /api/search by track_name + artist_name
    for (const v of variants) {
      if (out.length >= 8) break;
      try {
        const r = v.artist
          ? await lrclibRequest('search', { track_name: v.track, artist_name: v.artist })
          : await lrclibRequest('search', { q: v.track });
        if (r && Array.isArray(r.data)) r.data.slice(0, 15).forEach(add);
      } catch (_) {}
    }
    // 2) free-text search
    if (out.length < 3) {
      for (const v of variants.slice(0, 2)) {
        try {
          const r = await lrclibRequest('search', { q: `${v.track} ${v.artist}`.trim() });
          if (r && Array.isArray(r.data)) r.data.slice(0, 12).forEach(add);
        } catch (_) {}
      }
    }
    // 3) English alias fallback (e.g. ベテルギウス → BETELGEUSE / Yuuri)
    if (out.length < 3 && !opts.skipAlias) {
      let alias = null;
      try { alias = await lyricsEnglishAlias(meta); } catch (_) { alias = null; }
      if (alias && alias.track && alias.artist) {
        try {
          const r = await lrclibRequest('search', { track_name: alias.track, artist_name: alias.artist });
          if (r && Array.isArray(r.data)) r.data.slice(0, 15).forEach(add);
        } catch (_) {}
        if (out.length < 2) {
          try {
            const r = await lrclibRequest('search', { q: `${alias.track} ${alias.artist}`.trim() });
            if (r && Array.isArray(r.data)) r.data.slice(0, 12).forEach(add);
          } catch (_) {}
        }
      }
    }
    return out;
  }
  function shouldAutoFetchLyrics(track) {
    if (!track) return false;
    if (track.source === 'local_file') return true;
    const dur = Number(track.durationMs) || 0;
    return dur >= 60000;
  }
  function updateLyricsFetchUI() {
    if (dom.lyricsAutoBtn) {
      dom.lyricsAutoBtn.classList.toggle('active', !!state.lyricsAutoFetch);
      dom.lyricsAutoBtn.setAttribute('aria-pressed', String(!!state.lyricsAutoFetch));
      dom.lyricsAutoBtn.textContent = `🌐 歌詞を自動取得 ${state.lyricsAutoFetch ? 'ON' : 'OFF'}`;
    }
    const fs = state.lyricsFetch || { status: 'idle' };
    const st = dom.lyricsFetchStatus;
    if (st) {
      let txt = '';
      if (fs.status === 'searching') {
        txt = `🔎 オンライン歌詞DB（LRCLIB）を検索中… ${fs.query || ''}`.trim();
      } else if (fs.status === 'found') {
        const c = Number(fs.candidateCount) || 0;
        txt = `🌐 LRCLIBで発見：${fs.query || ''}${c > 1 ? `（候補 ${(fs.candIdx | 0) + 1}/${c}）` : ''}`;
      } else if (fs.status === 'cached') {
        txt = `📦 保存済みの歌詞を使用中（オフラインOK）：${fs.query || ''}`;
      } else if (fs.status === 'notfound') {
        txt = `🔍 LRCLIBに一致する歌詞が見つかりませんでした${fs.query ? `：${fs.query}` : ''}`;
      } else if (fs.status === 'error') {
        txt = '⚠ 歌詞DB（LRCLIB）に接続できませんでした — オフラインか通信が遮断されています';
      } else if (!state.lyricsAutoFetch || fs.status === 'off') {
        txt = '🌐 歌詞の自動取得はOFFです — 「🔄 歌詞を再取得」で手動検索できます';
      } else if (fs.status === 'idle' && state.lyricsAutoFetch) {
        txt = '🌐 再生すると、埋め込み歌詞が無い曲はオンライン歌詞DB（LRCLIB）から自動で取得します';
      }
      if (!state.lyricsAutoFetch && txt && !/^🌐 歌詞の自動取得はOFF/.test(txt)) txt = `🌐 自動取得OFF／${txt}`;
      st.textContent = txt;
      st.classList.toggle('hidden', !txt);
    }
    if (dom.lyricsWrongBtn) {
      const hasOnline = state.lyricsSource === 'lrclib' || state.lyricsSource === 'lrclib-plain';
      dom.lyricsWrongBtn.disabled = !hasOnline;
      dom.lyricsWrongBtn.classList.toggle('disabled', !hasOnline);
    }
  }
  function applyOnlineLyrics(track, item, meta, list, opts = {}) {
    const lrc = String(item.syncedLyrics || '').trim();
    const plain = String(item.plainLyrics || '').trim();
    const text = lrc || plain;
    if (!text) return false;
    const source = lrc ? 'lrclib' : 'lrclib-plain';
    const name = `LRCLIB: ${item.artistName || meta.artist || ''} - ${item.trackName || meta.title || ''}`.replace(/\s+-\s+$/, '').trim();
    const entry = { lrc: text, source, name, lrclibId: item.id || null, fetchedAt: Date.now() };
    state.lyricsMap[track.id] = entry;
    saveLyricsMap();
    if (state.localDbAvailable !== false) {
      try {
        idbPut('lyrics', {
          id: track.id, lrc: text, source, name, lrclibId: entry.lrclibId, fetchedAt: entry.fetchedAt,
          trackName: track.trackName || '', artistName: track.artistName || ''
        }).catch(() => {});
      } catch (_) {}
    }
    const isCurrent = !!(state.currentTrack && state.currentTrack.id === track.id);
    if (isCurrent) {
      applyLyricsText(text, source, name);
      state.lyricsTrackId = track.id;
      updateLyricsFetchUI();
    }
    const lines = state.lyricsLines ? state.lyricsLines.length : 0;
    const who = `${item.artistName || meta.artist || ''} - ${item.trackName || meta.title || ''}`;
    if (opts.silent) { /* no toast (e.g. candidate switch already toasts) */ }
    else if (opts.manual) showToast(`🌐 歌詞を取得しました（LRCLIB：${who}${lrc ? '・同期あり' : '・同期なし'}${isCurrent ? `・${lines}行` : ''}）`);
    else showToast(`🌐 歌詞を自動取得しました（LRCLIB：${who}${isCurrent && lines ? `・${lines}行` : ''}）`);
    return true;
  }
  async function fetchLyricsOnline(track, opts = {}) {
    lyricsFetchInFlight += 1;
    try {
      return await fetchLyricsOnlineInner(track, opts);
    } finally {
      lyricsFetchInFlight = Math.max(0, lyricsFetchInFlight - 1);
    }
  }
  async function fetchLyricsOnlineInner(track, opts = {}) {
    if (!track) return false;
    const meta = lyricsTrackMeta(track);
    const fs = state.lyricsFetch || (state.lyricsFetch = { status: 'idle', query: '', trackId: null, candidates: [], candIdx: -1 });
    if (!meta) return false;
    const seq = ++lyricsFetchSeq;
    const isCurrent = () => !!(state.currentTrack && state.currentTrack.id === track.id);
    const label = `${meta.artist ? meta.artist + ' - ' : ''}${meta.title}`;
    if (isCurrent()) {
      fs.trackId = track.id; fs.status = 'searching'; fs.query = label; fs.candidates = []; fs.candIdx = -1; fs.candidateCount = 0;
      updateLyricsFetchUI();
    }
    let items = [];
    let failed = false;
    try {
      items = await lrclibCollectCandidates(track, meta, opts);
    } catch (_) { failed = true; items = []; }
    if (seq !== lyricsFetchSeq) return false; // superseded by a newer lookup
    if (opts.excludeId) items = items.filter((it) => it.id !== opts.excludeId);
    if (!items.length) {
      if (isCurrent()) {
        fs.trackId = track.id; fs.status = failed ? 'error' : 'notfound'; fs.query = label; fs.candidates = []; fs.candIdx = -1; fs.candidateCount = 0;
        updateLyricsFetchUI();
      }
      if (opts.manual) showToast(failed ? '⚠ 歌詞DB（LRCLIB）に接続できませんでした' : `🔍 歌詞が見つかりませんでした${opts.excludeId ? '（他の候補もなし）' : ''}`);
      return false;
    }
    const scored = items.map((it) => ({ it, s: scoreLyricsCandidate(it, meta) }));
    scored.sort((a, b) => b.s - a.s);
    const list = scored.map((x) => x.it);
    const best = list[0];
    if (isCurrent()) {
      state._lyricsCandItems = list;
      state._lyricsMeta = meta;
      fs.trackId = track.id; fs.status = 'found'; fs.candIdx = 0; fs.candidateCount = list.length;
      fs.candidates = scored.slice(0, 8).map((x) => ({
        id: x.it.id, trackName: x.it.trackName || '', artistName: x.it.artistName || '', albumName: x.it.albumName || '',
        duration: x.it.duration || null, synced: !!x.it.syncedLyrics, score: Math.round(x.s)
      }));
      fs.query = `${best.artistName || ''} - ${best.trackName || ''}`.replace(/^\s+-\s+|\s+-\s+$/g, '').trim() + (best.duration ? ` (${best.duration}s)` : '');
    }
    const ok = applyOnlineLyrics(track, best, meta, list, opts);
    if (isCurrent()) updateLyricsFetchUI();
    audioEngine.publishDebugState();
    return ok;
  }
  async function tryAutoFetchLyrics(track, opts = {}) {
    if (!track || !track.id) return false;
    if (!state.lyricsAutoFetch && !opts.force) return false;
    const id = track.id;
    const cur = state.lyricsMap[id];
    if (cur && cur.lrc) return false; // embedded / manual / cached already applied
    if (!opts.force && state.lyricsNoAuto && state.lyricsNoAuto.has(id)) return false;
    if (!opts.force && !opts.manual && !shouldAutoFetchLyrics(track)) return false;
    const now = Date.now();
    const last = lyricsAutoTried.get(id);
    if (!opts.force && last && now - last < 15000) return false;
    lyricsAutoTried.set(id, now);
    // 1) IndexedDB cache (survives localStorage quota / truncation and works offline)
    if (state.localDbAvailable !== false) {
      let cached = null;
      try { cached = await idbGet('lyrics', id); } catch (_) { cached = null; }
      if (cached && cached.lrc) {
        const entry = { lrc: cached.lrc, source: cached.source || 'lrclib', name: cached.name || '', lrclibId: cached.lrclibId || null, fetchedAt: cached.fetchedAt || 0 };
        state.lyricsMap[id] = entry;
        saveLyricsMap();
        if (state.currentTrack && state.currentTrack.id === id) {
          const fs = state.lyricsFetch;
          fs.trackId = id; fs.status = 'cached'; fs.query = entry.name || ''; fs.candidates = []; fs.candIdx = 0; fs.candidateCount = 0;
          state._lyricsCandItems = [];
          applyLyricsText(entry.lrc, entry.source, entry.name || track.trackName);
          updateLyricsFetchUI();
        }
        return true;
      }
    }
    return fetchLyricsOnline(track, opts);
  }
  async function cycleLyricsCandidate() {
    const track = state.currentTrack;
    if (!track) return false;
    const fs = state.lyricsFetch;
    const list = state._lyricsCandItems || [];
    if (list.length > 1) {
      const next = (((fs.candIdx | 0) + 1) % list.length + list.length) % list.length;
      fs.candIdx = next;
      fs.status = 'found';
      fs.candidateCount = list.length;
      const item = list[next];
      fs.query = `${item.artistName || ''} - ${item.trackName || ''}`.replace(/^\s+-\s+|\s+-\s+$/g, '').trim() + (item.duration ? ` (${item.duration}s)` : '');
      const meta = state._lyricsMeta || lyricsTrackMeta(track) || {};
      applyOnlineLyrics(track, item, meta, list, { manual: true, silent: true });
      updateLyricsFetchUI();
      audioEngine.publishDebugState();
      showToast(`🙅 別の候補に切り替えました（${next + 1}/${list.length}）：${item.trackName || ''} — ${item.artistName || ''}`);
      return true;
    }
    // Only one (or no) candidate: search again excluding the current LRCLIB id
    const cur = state.lyricsMap[track.id];
    const excludeId = cur && cur.lrclibId ? cur.lrclibId : null;
    const ok = await fetchLyricsOnline(track, { manual: true, force: true, excludeId });
    if (!ok) showToast('🙅 別の歌詞候補は見つかりませんでした — この歌詞のままにします');
    return ok;
  }
  // Debug/test hooks (read-only helpers for verification)
  try {
    window.__SONIC_LYRICS__ = {
      fetch: fetchLyricsOnline,
      autoFetch: tryAutoFetchLyrics,
      cycle: cycleLyricsCandidate,
      englishAlias: lyricsEnglishAlias,
      meta: lyricsTrackMeta,
      candidates: () => (state._lyricsCandItems || []).length,
      state: () => JSON.parse(JSON.stringify(state.lyricsFetch || {}))
    };
  } catch (_) {}

  // ---------------------------------------------------------------------
  // 1) Crossfade trigger (called from onTimeUpdate)
  // ---------------------------------------------------------------------
  function maybeTriggerCrossfade(cur, dur) {
    if (!state.crossfadeEnabled) return;
    if (!state.autoRelay || state.isMedleyPlaying) return;
    if (state.xfTriggered) return;
    const eng = audioEngine;
    if (eng.xfInProgress || eng.useFallback || !eng.dspReady || !eng.xfGainA) return;
    const q = state.liveQueue;
    if (!q || q.length < 2) return;
    const idx = state.liveQueueIndex;
    if (idx < 0 || idx >= q.length - 1) return;
    if (!isFinite(dur) || dur < 3 || cur < 0.4) return;
    const remaining = dur - cur;
    const xf = clamp(Number(state.crossfadeSec) || 4, 1, 12);
    if (remaining > xf || remaining < 0.12) return;
    // Which track comes next (BPM auto-DJ pick or plain next)
    let nextIdx = idx + 1;
    if (state.bpmAutoDjEnabled) {
      try { const pick = chooseBpmNextIndex(idx); if (pick != null) nextIdx = pick; } catch (_) {}
    }
    const prev = q[idx];
    const cand = q[nextIdx];
    if (!cand) return;
    hydrateTrackFromCache(cand);
    const canTry = Boolean(cand.previewUrl) || cand.source === 'local_file' || (cand.source === 'yt_favorites' && cand.itunesMatchState !== 'none');
    if (!canTry) return;
    // Keep the ENCORE transition staged (applause / announcement) instead of blending into it
    if (prev && prev.section !== 'ENCORE' && cand.section === 'ENCORE') return;
    state.xfTriggered = true;
    state.xfLastTrackId = state.currentTrack ? state.currentTrack.id : null;
    playNextInQueue({ auto: true, crossfade: true });
  }

  // ---------------------------------------------------------------------
  // 5) BPM analysis + auto DJ
  // ---------------------------------------------------------------------
  function estimateBpmFromBuffer(buf) {
    try {
      const sr = buf.sampleRate;
      const ch0 = buf.getChannelData(0);
      const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
      const hop = 512;
      const maxFrames = Math.min(Math.floor(ch0.length / hop), Math.floor((sr * 45) / hop));
      if (maxFrames < 400) return null;
      const env = new Float32Array(maxFrames);
      for (let f = 0; f < maxFrames; f++) {
        let s = 0;
        const start = f * hop;
        for (let i = 0; i < hop; i += 2) {
          const v = ch0[start + i] || 0;
          s += v * v;
          if (ch1) { const w = ch1[start + i] || 0; s += w * w; }
        }
        env[f] = Math.sqrt(s / hop);
      }
      const onset = new Float32Array(maxFrames);
      let mean = 0;
      for (let f = 1; f < maxFrames; f++) {
        onset[f] = Math.max(0, env[f] - env[f - 1]);
        mean += onset[f];
      }
      mean /= maxFrames;
      const fps = sr / hop;
      const minLag = Math.floor((fps * 60) / 200);
      const maxLag = Math.min(maxFrames - 10, Math.ceil((fps * 60) / 55));
      let bestLag = 0;
      let bestScore = -Infinity;
      const scores = new Float32Array(maxLag + 2);
      let scoreSum = 0;
      let scoreN = 0;
      for (let lag = minLag; lag <= maxLag; lag++) {
        let s = 0;
        for (let i = lag; i < maxFrames; i++) s += (onset[i] - mean) * (onset[i - lag] - mean);
        s /= (maxFrames - lag);
        scores[lag] = s;
        scoreSum += s;
        scoreN += 1;
        if (s > bestScore) { bestScore = s; bestLag = lag; }
      }
      if (!bestLag || bestScore <= 0) return null;
      // Parabolic interpolation around the peak for sub-frame precision
      let refined = bestLag;
      if (bestLag > minLag && bestLag < maxLag) {
        const a = scores[bestLag - 1];
        const b = scores[bestLag];
        const c = scores[bestLag + 1];
        const denom = (a - 2 * b + c);
        if (Math.abs(denom) > 1e-12) refined = bestLag + 0.5 * (a - c) / denom;
      }
      let bpm = 60 / (refined / fps);
      while (bpm < 70) bpm *= 2;
      while (bpm > 180) bpm /= 2;
      const avg = scoreN ? scoreSum / scoreN : 0;
      const confidence = clamp((bestScore - avg) / (Math.abs(bestScore) + 1e-9), 0, 1);
      return { bpm: Math.round(bpm * 10) / 10, confidence: Math.round(confidence * 100) / 100 };
    } catch (_) {
      return null;
    }
  }
  function scheduleBpmAnalysis(track) {
    if (!track) return;
    const id = track.id;
    const cached = state.bpmCache.get(id);
    if (cached) {
      state.bpmState = { trackId: id, status: 'done', bpm: cached.bpm, confidence: cached.confidence };
      updateBpmReadout();
      if (state.bpmAutoDjEnabled) prefetchBpmForQueue();
      return;
    }
    const token = (state.bpmState && state.bpmState.token ? state.bpmState.token : 0) + 1;
    state.bpmState = { trackId: id, status: 'analyzing', bpm: null, confidence: 0, token };
    updateBpmReadout();
    analyzeBpmForTrack(track, token).then(() => { if (state.bpmAutoDjEnabled) prefetchBpmForQueue(); });
  }
  async function analyzeBpmForTrack(track, token) {
    try {
      let url = track.previewUrl;
      for (let i = 0; !url && i < 60; i++) {
        await new Promise((r) => setTimeout(r, 150));
        if (!state.bpmState || state.bpmState.token !== token) return;
        url = track.previewUrl;
      }
      if (!url) throw new Error('no audio url');
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('fetch ' + res.status);
      const arr = await res.arrayBuffer();
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const dec = new OAC(1, 1, 44100);
      const buf = await dec.decodeAudioData(arr);
      const est = estimateBpmFromBuffer(buf);
      if (!est || !est.bpm) throw new Error('no bpm');
      state.bpmCache.set(track.id, est);
      if (state.bpmCache.size > 200) {
        const firstKey = state.bpmCache.keys().next().value;
        state.bpmCache.delete(firstKey);
      }
      // Prefetch (token === -1): cache only, never touches the UI state
      if (token === -1) return;
      if (!state.bpmState || state.bpmState.token !== token) return;
      if (!state.currentTrack || state.currentTrack.id !== track.id) return;
      state.bpmState = { trackId: track.id, status: 'done', bpm: est.bpm, confidence: est.confidence, token };
      updateBpmReadout();
      try { applySongFullAuto(state.currentTrack, { reason: 'bpm' }); } catch (_) {}
      audioEngine.publishDebugState();
    } catch (_) {
      if (token === -1) return;
      if (!state.bpmState || state.bpmState.token !== token) return;
      if (!state.currentTrack || state.currentTrack.id !== track.id) return;
      state.bpmState = { trackId: track.id, status: 'failed', bpm: null, confidence: 0, token };
      updateBpmReadout();
    }
  }
  function prefetchBpmForQueue() {
    if (!state.bpmAutoDjEnabled) return;
    const q = state.liveQueue;
    if (!q || !q.length) return;
    const start = Math.max(0, state.liveQueueIndex);
    let n = 0;
    for (let i = start + 1; i < q.length && n < 4; i++) {
      const t = q[i];
      if (!t || state.bpmCache.has(t.id)) continue;
      hydrateTrackFromCache(t);
      if (!t.previewUrl) continue;
      n += 1;
      const token = -1;
      analyzeBpmForTrack(t, token);
    }
  }
  function chooseBpmNextIndex(prevIdx) {
    const q = state.liveQueue;
    if (!q || q.length < 3 || prevIdx < 0) return null;
    const cur = state.currentTrack;
    let curBpm = (state.bpmState && state.bpmState.bpm) || (cur && state.bpmCache.get(cur.id) ? state.bpmCache.get(cur.id).bpm : null);
    if (!curBpm) return null;
    let best = null;
    let bestDiff = Infinity;
    for (let i = prevIdx + 1; i < q.length; i++) {
      const t = q[i];
      if (!t) continue;
      const c = state.bpmCache.get(t.id);
      if (!c || !c.bpm) continue;
      if (!(t.previewUrl || t.source === 'local_file' || (t.source === 'yt_favorites' && t.itunesMatchState !== 'none'))) continue;
      let diff = Infinity;
      for (const r of [1, 2, 0.5]) {
        const d = Math.abs(Math.log2((c.bpm * r) / curBpm));
        if (d < diff) diff = d;
      }
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    }
    if (best != null && best !== prevIdx + 1 && bestDiff <= 0.16) return best;
    return null;
  }
  function updateBpmReadout() {
    if (!dom.lmBpmReadout) return;
    const st = state.bpmState || {};
    let txt = '🥁 テンポ解析：曲を再生すると自動でBPMを解析します';
    if (st.status === 'analyzing') txt = '⏳ テンポ解析中…';
    else if (st.status === 'done' && st.bpm) {
      const conf = Math.round((st.confidence || 0) * 100);
      txt = `🥁 ${Math.round(st.bpm)} BPM（確信度 ${conf}%）${state.bpmAutoDjEnabled ? ' ・ 自動DJ ON：近いテンポの曲へ繋ぎます' : ''}`;
    } else if (st.status === 'failed') txt = '🥁 テンポを解析できませんでした（曲調が複雑か、短い音源です）';
    if (state.bpmAutoDjEnabled && state.bpmLastJump) {
      txt += ` ・ 前回ジャンプ：${state.bpmLastJump.fromBpm || '?'}→${state.bpmLastJump.toBpm || '?'} BPM`;
    }
    dom.lmBpmReadout.textContent = txt;
  }

  // ---------------------------------------------------------------------
  // 3) Head-orientation spatial audio (DeviceOrientation)
  // ---------------------------------------------------------------------
  function onDeviceOrientation(e) {
    const hs = state.headState;
    if (!state.headTrackEnabled) return;
    if (e.alpha == null && e.beta == null && e.gamma == null) return;
    hs.events = (hs.events || 0) + 1;
    hs.active = true;
    const alpha = e.alpha != null ? e.alpha : 0;
    if (hs.baseAlpha == null) hs.baseAlpha = alpha;
    let yaw = alpha - hs.baseAlpha;
    yaw = ((yaw + 540) % 360) - 180;
    hs.yawDeg = yaw;
    const rad = (yaw * Math.PI) / 180;
    const pan = clamp(-Math.sin(rad) * 0.9, -0.92, 0.92);
    if (Math.abs(pan - (hs.pan || 0)) > 0.004) {
      hs.pan = pan;
      audioEngine.setHeadPan(pan);
    }
    if (hs.events % 6 === 1) updateHeadTrackReadout();
  }
  async function enableHeadTrack(opts = {}) {
    const auto = !!(opts && opts.auto);
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) {
      state.headState.permission = 'unsupported';
      state.headState.active = false;
      if (auto) state.fullAutoSensors.head = 'unsupported';
      else showToast('🧭 この端末は頭の向きセンサー（DeviceOrientation）に対応していません');
      updateHeadTrackReadout();
      updateFullAutoUI();
      return;
    }
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          state.headState.permission = 'denied';
          if (auto) state.fullAutoSensors.head = 'denied';
          showToast(auto
            ? '🤖 頭の向き連動は許可されなかったためOFFのまま（通常の定位で再生します）'
            : '🧭 センサーの許可が必要です（ブラウザの設定からモーションと向きを許可してください）');
          updateHeadTrackReadout();
          updateLiveMaxFinalUI();
          return;
        }
      } catch (_) {
        state.headState.permission = 'denied';
        if (auto) state.fullAutoSensors.head = 'denied';
        showToast(auto ? '🤖 頭の向き連動の許可を取得できなかったためOFFのまま' : '🧭 センサーの許可を取得できませんでした');
        updateHeadTrackReadout();
        updateLiveMaxFinalUI();
        return;
      }
    }
    state.headTrackEnabled = true;
    state.headState.permission = 'granted';
    state.headState.baseAlpha = null;
    state.headState.events = 0;
    state.headState.yawDeg = 0;
    state.headState.pan = 0;
    window.addEventListener('deviceorientation', onDeviceOrientation, true);
    showToast(auto
      ? '🤖 フルオート：頭の向き連動 空間オーディオを自動ON（イヤホンで頭を動かすと音場が追従）'
      : '🧭 頭の向き連動 空間オーディオ ON — イヤホンで頭を動かすと音場が追従します');
    // If the device never delivers a single orientation event, tell the user honestly
    setTimeout(() => {
      if (!state.headTrackEnabled) return;
      if (!state.headState.events) {
        state.headState.active = false;
        state.headState.permission = 'no-events';
        showToast(auto
          ? '🤖 この端末からは向きのセンサー値が届かないため、頭の向き連動はOFFのままにしました（通常の定位で再生）'
          : '🧭 この端末からは向きのセンサー値が届きませんでした（対応端末・許可が必要です）');
        updateHeadTrackReadout();
        updateLiveMaxFinalUI();
      }
    }, 3000);
    updateLiveMaxFinalUI();
    audioEngine.publishDebugState();
  }
  function disableHeadTrack(opts = {}) {
    const auto = !!(opts && opts.auto);
    state.headTrackEnabled = false;
    window.removeEventListener('deviceorientation', onDeviceOrientation, true);
    state.headState.active = false;
    state.headState.pan = 0;
    state.headState.yawDeg = 0;
    state.headState.baseAlpha = null;
    audioEngine.setHeadPan(0);
    if (!auto) showToast('🧭 頭の向き連動 空間オーディオ OFF（通常の定位に戻しました）');
    updateLiveMaxFinalUI();
    audioEngine.publishDebugState();
  }
  function updateHeadTrackReadout() {
    if (!dom.lmHeadReadout) return;
    const hs = state.headState;
    if (!state.headTrackEnabled) {
      dom.lmHeadReadout.textContent = '🧭 頭の向き連動 OFF（ONにすると、スマホの向きに合わせて音場が回転します）';
    } else if (hs.permission === 'denied') {
      dom.lmHeadReadout.textContent = '🧭 センサーの許可が必要です';
    } else if (hs.permission === 'unsupported') {
      dom.lmHeadReadout.textContent = '🧭 この端末は向きセンサーに非対応です';
    } else if (hs.permission === 'no-events') {
      dom.lmHeadReadout.textContent = '🧭 センサー値が届きませんでした（対応端末でお試しください）';
    } else {
      dom.lmHeadReadout.textContent = `🧭 追従中：向き ${Math.round(hs.yawDeg || 0)}° ・ 音場パン ${(hs.pan || 0).toFixed(2)} ・ 受信 ${hs.events || 0}回`;
    }
  }

  // ---------------------------------------------------------------------
  // 2) Personal EQ UI + hearing check
  // ---------------------------------------------------------------------
  function applyPersonalEqPreset(name) {
    const p = PEQ_PRESETS[name];
    if (!p) return;
    if (name === 'auto') {
      // 🤖 曲別自動: hand the EQ back to the per-song full-auto (releases any manual EQ pin)
      state.fullAutoManual = state.fullAutoManual || {};
      delete state.fullAutoManual.personalEq;
      state.personalEqPreset = 'auto';
      state.personalEqEnabled = true;
      const tr = state.currentTrack;
      if (state.fullAutoEnabled && tr) {
        applySongFullAuto(tr, { reason: 'peqAuto' });
      } else {
        state.personalEqBands = [0, 0, 0, 0, 0];
      }
      updatePeqUI();
      audioEngine.applyAcousticSettings();
      saveLiveMaxFinalPrefs();
      audioEngine.publishDebugState();
      showToast(state.fullAutoEnabled
        ? '🎛️ パーソナルEQ：🤖 曲別自動 — 曲ごとに最適なカーブへ自動で切り替わります'
        : '🎛️ パーソナルEQ：🤖 曲別自動（フルオートONで曲ごとに自動調整されます）');
      return;
    }
    markFullAutoManual('personalEq');
    state.personalEqPreset = name;
    state.personalEqBands = p.bands.slice();
    state.personalEqEnabled = true;
    updatePeqUI();
    audioEngine.applyAcousticSettings();
    saveLiveMaxFinalPrefs();
    showToast(`🎛️ パーソナルEQ：${p.label}（会場音響・曲別チューニングに加算で重なります）`);
  }
  function updatePeqUI() {
    if (dom.peqPresetPills) {
      dom.peqPresetPills.querySelectorAll('[data-peq-preset]').forEach((b) => {
        const on = b.dataset.peqPreset === state.personalEqPreset;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    for (let i = 0; i < 5; i++) {
      const s = dom.peqSliders && dom.peqSliders[i];
      const v = dom.peqValues && dom.peqValues[i];
      const band = Number(state.personalEqBands[i]) || 0;
      if (s && Number(s.value) !== band) s.value = String(band);
      if (v) {
        const eff = getPersonalEqEffective(i);
        v.textContent = `${eff >= 0 ? '+' : ''}${eff.toFixed(1)} dB${state.hearingEnabled && state.hearingComp[i] ? `（耳補正 ${state.hearingComp[i] >= 0 ? '+' : ''}${state.hearingComp[i]}）` : ''}`;
      }
    }
    if (dom.lmPeqBtn) {
      dom.lmPeqBtn.classList.toggle('active', !!state.personalEqEnabled);
      dom.lmPeqBtn.setAttribute('aria-pressed', String(!!state.personalEqEnabled));
      dom.lmPeqBtn.textContent = `🎛️ パーソナルEQ ${state.personalEqEnabled ? 'ON' : 'OFF'}`;
    }
    if (dom.lmHearingBtn) {
      dom.lmHearingBtn.classList.toggle('active', !!state.hearingEnabled);
      dom.lmHearingBtn.setAttribute('aria-pressed', String(!!state.hearingEnabled));
      dom.lmHearingBtn.textContent = `👂 ヒアリング補正 ${state.hearingEnabled ? 'ON' : 'OFF'}`;
    }
    if (dom.hearingTestStatus) {
      const ht = state.hearingTest;
      if (ht && ht.running) {
        const b = HEARING_BANDS[ht.band] || HEARING_BANDS[0];
        const db = HEARING_START_DB - ht.step * HEARING_STEP_DB;
        dom.hearingTestStatus.textContent = `👂 テスト中：${b.label} を ${db} dB で再生中… 聞こえたら下のボタンをタップ`;
      } else if (ht && ht.done && Array.isArray(ht.thresholds) && ht.thresholds.length === 5) {
        dom.hearingTestStatus.textContent = `👂 テスト結果 → 補正 ${state.hearingComp.map((v, i) => `${PEQ_LABELS[i].split(' ')[0]} +${v}dB`).join(' / ')}`;
      } else if (state.hearingEnabled) {
        dom.hearingTestStatus.textContent = `👂 ヒアリング補正 適用中：${state.hearingComp.map((v, i) => `${PEQ_LABELS[i].split(' ')[0]} +${v}dB`).join(' / ')}`;
      } else {
        dom.hearingTestStatus.textContent = '👂 簡易ヒアリングチェック：5つの音を順番に小さくしていきます。聞こえ始めた瞬間にボタンを押してください（静かな場所・イヤホン推奨）';
      }
    }
    if (dom.hearingTestBtn) {
      dom.hearingTestBtn.textContent = (state.hearingTest && state.hearingTest.running) ? '👂 聞こえた！' : '👂 ヒアリングチェック開始';
      dom.hearingTestBtn.classList.toggle('active', !!(state.hearingTest && state.hearingTest.running));
    }
  }
  function stopHearingTone() {
    const ht = state.hearingTest;
    if (!ht) return;
    try { if (ht.timer) clearTimeout(ht.timer); } catch (_) {}
    ht.timer = null;
    try {
      if (ht.gain && ht.ctx) {
        ht.gain.gain.cancelScheduledValues(ht.ctx.currentTime);
        ht.gain.gain.setTargetAtTime(0.0001, ht.ctx.currentTime, 0.02);
      }
    } catch (_) {}
    try { if (ht.osc) ht.osc.stop(ht.ctx.currentTime + 0.05); } catch (_) {}
    ht.osc = null;
  }
  function startHearingTest() {
    const ht = state.hearingTest;
    if (ht && ht.running) { hearingHeard(); return; }
    const ctx = audioEngine.ensureSfxContext();
    if (!ctx) { showToast('音声を開始できませんでした'); return; }
    state.hearingTest = { running: true, done: false, band: 0, step: 0, thresholds: [], timer: null, osc: null, gain: null, ctx };
    updatePeqUI();
    runHearingStep();
  }
  function runHearingStep() {
    const ht = state.hearingTest;
    if (!ht || !ht.running) return;
    if (ht.band >= HEARING_BANDS.length) { finishHearingTest(); return; }
    const ctx = ht.ctx;
    const band = HEARING_BANDS[ht.band];
    const db = HEARING_START_DB - ht.step * HEARING_STEP_DB;
    const amp = 0.5 * Math.pow(10, db / 20);
    try {
      if (ht.osc) { try { ht.osc.stop(); } catch (_) {} ht.osc = null; }
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = band.hz;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      g.gain.setTargetAtTime(amp, ctx.currentTime, 0.03);
      ht.osc = osc;
      ht.gain = g;
    } catch (_) {}
    updatePeqUI();
    ht.timer = setTimeout(() => {
      const cur = state.hearingTest;
      if (!cur || !cur.running || cur.band !== ht.band || cur.step !== ht.step) return;
      cur.step += 1;
      if (cur.step >= HEARING_STEPS) {
        // Never heard this band at any level → weakest threshold
        cur.thresholds[cur.band] = HEARING_START_DB - HEARING_STEPS * HEARING_STEP_DB;
        stopHearingTone();
        cur.band += 1;
        cur.step = 0;
        runHearingStep();
      } else {
        runHearingStep();
      }
    }, HEARING_STEP_MS);
  }
  function hearingHeard() {
    const ht = state.hearingTest;
    if (!ht || !ht.running) return;
    ht.thresholds[ht.band] = HEARING_START_DB - ht.step * HEARING_STEP_DB;
    stopHearingTone();
    ht.band += 1;
    ht.step = 0;
    runHearingStep();
  }
  function finishHearingTest() {
    const ht = state.hearingTest;
    stopHearingTone();
    const thr = (ht && ht.thresholds ? ht.thresholds : []).slice(0, 5);
    while (thr.length < 5) thr.push(HEARING_START_DB - HEARING_STEPS * HEARING_STEP_DB);
    const best = Math.max.apply(null, thr); // highest dB that was still heard = best ear band
    const comp = thr.map((t) => clamp(Math.round((best - t) * 0.5 * 2) / 2, 0, 9));
    state.hearingComp = comp;
    state.hearingEnabled = true;
    state.hearingTest = { running: false, done: true, thresholds: thr, band: 5, step: 0, timer: null, osc: null, gain: null, ctx: null };
    updatePeqUI();
    audioEngine.applyAcousticSettings();
    saveLiveMaxFinalPrefs();
    showToast(`👂 ヒアリングチェック完了：${PEQ_LABELS.map((l, i) => `${l.split(' ')[0]} +${comp[i]}dB`).join(' / ')} を自動補正`);
  }
  function resetHearing() {
    stopHearingTone();
    state.hearingTest = null;
    state.hearingComp = [0, 0, 0, 0, 0];
    state.hearingEnabled = false;
    updatePeqUI();
    audioEngine.applyAcousticSettings();
    saveLiveMaxFinalPrefs();
    showToast('👂 ヒアリング補正をリセットしました');
  }

  // ---------------------------------------------------------------------
  // 6) Call / encore practice game
  // ---------------------------------------------------------------------
  function playCallGuide(kind) {
    try {
      const ctx = audioEngine.ensureSfxContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      if (kind === 'encore') {
        // hand-clap like noise burst
        const len = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass'; hp.frequency.value = 1500; hp.Q.value = 0.8;
        const g = ctx.createGain(); g.gain.value = 0.28;
        src.connect(hp); hp.connect(g); g.connect(ctx.destination);
        src.start(t);
      } else {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = 1175;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.1);
      }
    } catch (_) {}
  }
  function updateCallPracticeUI() {
    const cp = state.callPractice;
    const setTxt = (el, v) => { if (el) el.textContent = v; };
    setTxt(dom.cpScore, String(cp.score));
    setTxt(dom.cpCombo, `${cp.combo}`);
    setTxt(dom.cpProgress, `${Math.min(cp.beat, cp.total)} / ${cp.total} 拍`);
    if (dom.cpProgressFill) dom.cpProgressFill.style.width = `${clamp((cp.beat / cp.total) * 100, 0, 100)}%`;
    if (dom.cpBpmValue) dom.cpBpmValue.textContent = `${cp.bpm} BPM`;
    if (dom.cpBpmRange && Number(dom.cpBpmRange.value) !== cp.bpm) dom.cpBpmRange.value = String(cp.bpm);
    if (dom.cpModeCall) dom.cpModeCall.classList.toggle('active', cp.mode === 'call');
    if (dom.cpModeEncore) dom.cpModeEncore.classList.toggle('active', cp.mode === 'encore');
    if (dom.cpStartBtn) dom.cpStartBtn.textContent = cp.running ? '⏹ ストップ' : '▶ スタート';
    if (dom.cpHitBtn) {
      dom.cpHitBtn.disabled = !cp.running;
      dom.cpHitBtn.textContent = cp.mode === 'encore' ? '👏 拍手！（Space）' : '📣 コール！（Space）';
    }
    if (dom.cpJudge) {
      const j = cp.lastJudge;
      dom.cpJudge.textContent = j === 'perfect' ? 'PERFECT!!' : j === 'good' ? 'GOOD!' : j === 'miss' ? 'MISS…' : 'ビートに合わせてタップ！';
      dom.cpJudge.className = `cp-judge${j ? ' ' + j : ''}`;
    }
    if (dom.lmCallPracticeReadout) {
      const best = cp.best || null;
      dom.lmCallPracticeReadout.textContent = best
        ? `🏆 ベスト：ランク ${best.rank} ・ スコア ${best.score} ・ 最大コンボ ${best.maxCombo}（${best.mode === 'encore' ? 'アンコール拍手' : 'コール'} ${best.bpm}BPM）`
        : '👏 客席のコールや手拍子をビートに合わせる練習モード。スマホを振らずにタップだけでOK';
    }
  }
  function openCallPractice() {
    const cp = state.callPractice;
    cp.active = true;
    if (dom.callPracticeOverlay) dom.callPracticeOverlay.classList.remove('hidden');
    if (!cp.running) {
      cp.score = 0; cp.combo = 0; cp.maxCombo = 0; cp.perfect = 0; cp.good = 0; cp.miss = 0; cp.beat = 0; cp.lastJudge = ''; cp.judged = {};
      if (state.bpmState && state.bpmState.bpm) cp.bpm = Math.round(state.bpmState.bpm);
      if (dom.cpResult) dom.cpResult.textContent = '';
    }
    updateCallPracticeUI();
    audioEngine.publishDebugState();
  }
  function stopCallPracticeTicker() {
    if (state.callPractice.timer) { clearInterval(state.callPractice.timer); state.callPractice.timer = null; }
  }
  function closeCallPractice() {
    stopCallPracticeTicker();
    const cp = state.callPractice;
    cp.running = false;
    cp.active = false;
    if (dom.callPracticeOverlay) dom.callPracticeOverlay.classList.add('hidden');
    updateCallPracticeUI();
    audioEngine.publishDebugState();
  }
  function startCallPractice() {
    const cp = state.callPractice;
    if (cp.running) { stopCallPractice(); return; }
    cp.score = 0; cp.combo = 0; cp.maxCombo = 0; cp.perfect = 0; cp.good = 0; cp.miss = 0; cp.beat = 0;
    cp.lastJudge = ''; cp.lastJudgeAt = 0; cp.judged = {}; cp.nextBeat = 0;
    cp.intervalMs = Math.round(60000 / clamp(cp.bpm, 60, 200));
    cp.startAt = performance.now() + 1400;
    cp.running = true;
    if (dom.cpResult) dom.cpResult.textContent = '3秒後にスタート… ビートに合わせてタップ！';
    stopCallPracticeTicker();
    cp.timer = setInterval(callPracticeTick, 16);
    updateCallPracticeUI();
    audioEngine.publishDebugState();
  }
  function stopCallPractice() {
    const cp = state.callPractice;
    stopCallPracticeTicker();
    cp.running = false;
    if (dom.cpResult) dom.cpResult.textContent = 'ストップしました';
    updateCallPracticeUI();
    audioEngine.publishDebugState();
  }
  function registerCallJudge(idx, kind) {
    const cp = state.callPractice;
    if (!cp.judged) cp.judged = {};
    if (cp.judged[idx]) return;
    cp.judged[idx] = kind;
    if (kind === 'perfect') { cp.perfect += 1; cp.score += 100 + Math.min(50, cp.combo * 5); cp.combo += 1; }
    else if (kind === 'good') { cp.good += 1; cp.score += 60 + Math.min(30, cp.combo * 3); cp.combo += 1; }
    else { cp.miss += 1; cp.combo = 0; }
    cp.maxCombo = Math.max(cp.maxCombo, cp.combo);
    cp.lastJudge = kind;
    cp.lastJudgeAt = performance.now();
    if (kind === 'perfect') { try { vibrate([12, 30, 12]); } catch (_) {} }
    updateCallPracticeUI();
  }
  function callPracticeTick() {
    const cp = state.callPractice;
    if (!cp.running) return;
    const now = performance.now();
    if (now < cp.startAt) return;
    const beatIdx = Math.floor((now - cp.startAt) / cp.intervalMs);
    // announce beats that have arrived + auto-miss beats the player skipped
    while (cp.nextBeat <= beatIdx && cp.nextBeat < cp.total) {
      const nb = cp.nextBeat;
      if (nb > 0 && !(cp.judged && cp.judged[nb - 1])) registerCallJudge(nb - 1, 'miss');
      cp.beat = nb + 1;
      playCallGuide(cp.mode);
      cp.nextBeat += 1;
      updateCallPracticeUI();
    }
    // any still-unjudged beat that is more than 260ms in the past counts as a miss
    for (let i = 0; i < cp.total; i++) {
      if (cp.judged && cp.judged[i]) continue;
      const bt = cp.startAt + i * cp.intervalMs;
      if (now - bt > 260) registerCallJudge(i, 'miss');
    }
    if (now > cp.startAt + cp.total * cp.intervalMs + 450) finishCallPractice();
  }
  function callPracticeHit() {
    const cp = state.callPractice;
    if (!cp.running) return;
    const now = performance.now();
    if (now < cp.startAt - 300) return;
    let bestIdx = -1;
    let bestDelta = Infinity;
    for (let i = 0; i < cp.total; i++) {
      if (cp.judged && cp.judged[i]) continue;
      const bt = cp.startAt + i * cp.intervalMs;
      const d = Math.abs(now - bt);
      if (d < bestDelta) { bestDelta = d; bestIdx = i; }
    }
    if (bestIdx < 0) return;
    if (bestDelta <= 90) registerCallJudge(bestIdx, 'perfect');
    else if (bestDelta <= 180) registerCallJudge(bestIdx, 'good');
    else if (now > cp.startAt + bestIdx * cp.intervalMs) registerCallJudge(bestIdx, 'miss');
    else { cp.lastJudge = ''; cp.lastJudgeAt = now; updateCallPracticeUI(); }
  }
  function finishCallPractice() {
    const cp = state.callPractice;
    stopCallPracticeTicker();
    cp.running = false;
    const acc = cp.score / (cp.total * 100);
    const rank = acc >= 0.9 ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.55 ? 'B' : acc >= 0.3 ? 'C' : 'D';
    const res = { rank, score: cp.score, maxCombo: cp.maxCombo, perfect: cp.perfect, good: cp.good, miss: cp.miss, mode: cp.mode, bpm: cp.bpm, at: Date.now() };
    const prevBest = cp.best || null;
    if (!prevBest || res.score > prevBest.score) cp.best = res;
    try { localStorage.setItem('sonic_galaxy_call_practice_v1', JSON.stringify(cp.best)); } catch (_) {}
    if (dom.cpResult) {
      dom.cpResult.textContent = `🏆 ランク ${rank} ・ スコア ${cp.score} ・ 最大コンボ ${cp.maxCombo} ・ PERFECT ${cp.perfect} / GOOD ${cp.good} / MISS ${cp.miss}${prevBest && res.score <= prevBest.score ? `（ベスト ${prevBest.score}）` : ' 🎉 自己ベスト更新！'}`;
    }
    showToast(`👏 コール練習 完了：ランク ${rank}（${cp.score}点）`);
    updateCallPracticeUI();
    audioEngine.publishDebugState();
  }

  // ---------------------------------------------------------------------
  // 7) Venue exterior ambience (entrance / goods / exit)
  // ---------------------------------------------------------------------
  function stopExteriorAmbience(silent) {
    const es = state.exteriorState;
    if (es.tickTimer) { clearTimeout(es.tickTimer); es.tickTimer = null; }
    const nodes = es.nodes;
    es.nodes = null;
    if (nodes) {
      // Fade the bed out over ~180 ms before stopping the source: cutting a running noise loop with
      // src.stop() is a hard step from a non-zero sample to silence, which is heard as a "pop".
      try {
        const ctx = nodes.ctx || (audioEngine.sfxCtx || audioEngine.ctx);
        const t = ctx.currentTime;
        try {
          nodes.gain.gain.cancelScheduledValues(t);
          nodes.gain.gain.setValueAtTime(Math.max(0.0001, nodes.gain.gain.value), t);
          nodes.gain.gain.linearRampToValueAtTime(0.0001, t + 0.18);
        } catch (_) {}
        try {
          nodes.lfoGain.gain.cancelScheduledValues(t);
          nodes.lfoGain.gain.setValueAtTime(Math.max(0.0001, nodes.lfoGain.gain.value), t);
          nodes.lfoGain.gain.linearRampToValueAtTime(0.0001, t + 0.18);
        } catch (_) {}
        try { nodes.src.stop(t + 0.24); } catch (_) { try { nodes.src.stop(); } catch (__) {} }
        try { nodes.lfo.stop(t + 0.24); } catch (_) { try { nodes.lfo.stop(); } catch (__) {} }
        setTimeout(() => {
          ['src', 'bp', 'lp', 'gain', 'lfo', 'lfoGain'].forEach((k) => { try { nodes[k] && nodes[k].disconnect(); } catch (_) {} });
        }, 420);
      } catch (_) {
        try { nodes.src.stop(); nodes.lfo.stop(); } catch (__) {}
        ['src', 'bp', 'lp', 'gain', 'lfo', 'lfoGain'].forEach((k) => { try { nodes[k] && nodes[k].disconnect(); } catch (_) {} });
      }
    }
    es.active = false;
    es.phase = 'off';
    if (!silent) { state.exteriorAmbience = 'off'; updateExteriorUI(); audioEngine.publishDebugState(); }
  }
  function playExteriorTick(phase, ctx, level) {
    try {
      const t = ctx.currentTime;
      if (phase === 'goods') {
        // POS register beep-beep
        [0, 0.14].forEach((dt) => {
          const osc = ctx.createOscillator();
          osc.type = 'square';
          osc.frequency.value = 2093;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t + dt);
          g.gain.linearRampToValueAtTime(0.02 * level, t + dt + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.07);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(t + dt); osc.stop(t + dt + 0.09);
        });
      } else if (phase === 'entrance') {
        // soft chime announcement
        [880, 1320].forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          const dt = i * 0.22;
          g.gain.setValueAtTime(0.0001, t + dt);
          g.gain.linearRampToValueAtTime(0.03 * level, t + dt + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.6);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(t + dt); osc.stop(t + dt + 0.65);
        });
      } else {
        // distant train / city rumble
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(62, t);
        osc.frequency.linearRampToValueAtTime(42, t + 2.4);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.06 * level, t + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 2.7);
      }
    } catch (_) {}
  }
  function scheduleExteriorTick(phase, ctx, level) {
    const prof = EXTERIOR_PROFILES[phase];
    if (!prof) return;
    const delay = Math.max(400, (1000 / prof.tickRate) * (0.6 + Math.random() * 0.8));
    state.exteriorState.tickTimer = setTimeout(() => {
      if (state.exteriorState.phase !== phase || !state.exteriorState.active) return;
      playExteriorTick(phase, ctx, level);
      scheduleExteriorTick(phase, ctx, level);
    }, delay);
  }
  function startExteriorAmbience(phase) {
    stopExteriorAmbience(true);
    const es = state.exteriorState;
    if (!phase || phase === 'off') {
      state.exteriorAmbience = 'off';
      updateExteriorUI();
      audioEngine.publishDebugState();
      return;
    }
    const prof = EXTERIOR_PROFILES[phase];
    if (!prof) return;
    const ctx = audioEngine.ensureSfxContext();
    if (!ctx) { showToast('環境音を開始できませんでした'); return; }
    try {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      // Venue-specific flavour: a stable hash of the venue key shifts the filter centre & level
      const vh = (hashStr(state.venue || 'venue') % 100) / 100;
      const bpHz = prof.bp * (0.8 + vh * 0.5);
      const lpHz = prof.lp * (0.85 + vh * 0.3);
      const level = prof.gain * (0.8 + vh * 0.5) * clamp(es.volume, 0, 1) * (state.isPlaying ? 0.6 : 1);
      const dur = 3;
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * dur);
      const fadeLen = Math.min(Math.floor(sr * 0.4), Math.floor(len * 0.25));
      const buf = ctx.createBuffer(2, len, sr);
      // Seamless loop: the noise bed is generated `fadeLen` samples longer than the loop and the HEAD is
      // crossfaded (equal-power) with that continuation. The old 3 s buffer restarted with a value jump at
      // the wrap point, which the band-pass rang out as a periodic "pop" every 3 seconds.
      for (let ch = 0; ch < 2; ch++) {
        const src = new Float32Array(len + fadeLen);
        let last = 0;
        for (let i = 0; i < len + fadeLen; i++) {
          const white = Math.random() * 2 - 1;
          last = 0.97 * last + 0.03 * white; // slight low-pass for a softer "air" noise
          src[i] = (white * 0.6 + last * 6) * 0.5;
        }
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = src[i];
        for (let i = 0; i < fadeLen; i++) {
          const x = i / fadeLen;
          d[i] = src[len + i] * Math.cos(x * Math.PI * 0.5) + src[i] * Math.sin(x * Math.PI * 0.5);
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = bpHz; bp.Q.value = prof.q;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = lpHz;
      const gain = ctx.createGain();
      const t0 = ctx.currentTime;
      // Fade in (no click when the ambience starts)
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, level * (1 - prof.lfoDepth)), t0 + 0.5);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = prof.lfo;
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.0001, t0);
      lfoGain.gain.linearRampToValueAtTime(Math.max(0.0002, level * prof.lfoDepth), t0 + 0.9);
      lfo.connect(lfoGain); lfoGain.connect(gain.gain);
      src.connect(bp); bp.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
      src.start(t0);
      lfo.start(t0);
      es.nodes = { src, bp, lp, gain, lfo, lfoGain, ctx };
      es.active = true;
      es.phase = phase;
      state.exteriorAmbience = phase;
      scheduleExteriorTick(phase, ctx, level);
      updateExteriorUI();
      audioEngine.publishDebugState();
    } catch (_) {
      showToast('環境音を開始できませんでした');
    }
  }
  function updateExteriorUI() {
    const phase = state.exteriorAmbience || 'off';
    if (dom.lmExtPhasePills) {
      dom.lmExtPhasePills.querySelectorAll('[data-ext-phase]').forEach((b) => {
        const on = b.dataset.extPhase === phase;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (dom.lmExteriorBtn) {
      const on = phase !== 'off';
      dom.lmExteriorBtn.classList.toggle('active', on);
      dom.lmExteriorBtn.setAttribute('aria-pressed', String(on));
      dom.lmExteriorBtn.textContent = `🏟️ 会場の外の環境音 ${on ? 'ON' : 'OFF'}`;
    }
    if (dom.lmExteriorReadout) {
      const prof = EXTERIOR_PROFILES[phase];
      dom.lmExteriorReadout.textContent = prof
        ? `🏟️ ${prof.label} を再生中（${(VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY]).shortName || ''}の外の空気）`
        : '🏟️ 開場前のエントランス・物販・退場後の街の音を会場ごとに再現します';
    }
    if (dom.lmExtVolume) dom.lmExtVolume.value = String(Math.round((state.exteriorState.volume || 0.5) * 100));
    if (dom.lmExtVolumeVal) dom.lmExtVolumeVal.textContent = `${Math.round((state.exteriorState.volume || 0.5) * 100)}%`;
  }

  // ---------------------------------------------------------------------
  // Extras: output profile / reverb trim / sound monitor
  // ---------------------------------------------------------------------
  function updateOutputProfileUI() {
    if (dom.lmOutputProfilePills) {
      dom.lmOutputProfilePills.querySelectorAll('[data-output-profile]').forEach((b) => {
        const on = b.dataset.outputProfile === state.outputProfile;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (dom.lmOutputGuardNote) {
      const _dbg = window.__SONIC_DSP_DEBUG__ || null;
      const og = (_dbg && _dbg.liveMaxFinal && _dbg.liveMaxFinal.outputGuard) || null;
      if (og && og.active) {
        const _gLabel = og.kind === 'bluetooth-headphone' ? '🛡️ Bluetooth イヤホン/ヘッドホン用ガード ON'
          : og.kind === 'car' ? '🛡️ 車載スピーカー用ガード ON（車内で歪まないよう押し込みを自動調整）'
          : og.kind === 'speaker' ? '🛡️ スピーカー用ガード ON（スマホ内蔵・Bluetooth スピーカーの歪みを自動調整）'
          : '🛡️ ヘッドホン/イヤホン用ガード ON';
        dom.lmOutputGuardNote.textContent = _gLabel
          + `：ヘッドルーム +${og.headroomDb} dB・歪み系 ×${og.satTrim}・押し込み ×${og.driveTrim} で自動調整中`;
      } else {
        dom.lmOutputGuardNote.textContent = '🛡️ 出力先ガード：ヘッドホン／Bluetooth イヤホンを選ぶと、歪みと飛び出しを自動で抑えて割れにくくします';
      }
    }
  }
  function updateReverbTrimUI() {
    const v = Number(state.reverbTrim) || 0;
    if (dom.lmReverbTrim) dom.lmReverbTrim.value = String(v);
    if (dom.lmReverbTrimVal) dom.lmReverbTrimVal.textContent = `${v > 0 ? '+' : ''}${v}%`;
  }
  function updateCrossfadeUI() {
    if (dom.lmCrossfadeBtn) {
      dom.lmCrossfadeBtn.classList.toggle('active', !!state.crossfadeEnabled);
      dom.lmCrossfadeBtn.setAttribute('aria-pressed', String(!!state.crossfadeEnabled));
      dom.lmCrossfadeBtn.textContent = `🔗 クロスフェード ${state.crossfadeEnabled ? 'ON' : 'OFF'}`;
    }
    if (dom.lmCrossfadeSec && Number(dom.lmCrossfadeSec.value) !== Number(state.crossfadeSec)) dom.lmCrossfadeSec.value = String(state.crossfadeSec);
    if (dom.lmCrossfadeSecVal) dom.lmCrossfadeSecVal.textContent = `${state.crossfadeSec}秒`;
    if (dom.lmBpmDjBtn) {
      dom.lmBpmDjBtn.classList.toggle('active', !!state.bpmAutoDjEnabled);
      dom.lmBpmDjBtn.setAttribute('aria-pressed', String(!!state.bpmAutoDjEnabled));
      dom.lmBpmDjBtn.textContent = `🥁 BPM自動DJ ${state.bpmAutoDjEnabled ? 'ON' : 'OFF'}`;
    }
    if (dom.lmLyricsBtn) {
      dom.lmLyricsBtn.classList.toggle('active', !!state.lyricsEnabled);
      dom.lmLyricsBtn.setAttribute('aria-pressed', String(!!state.lyricsEnabled));
      dom.lmLyricsBtn.textContent = `🎤 歌詞リアルタイム表示 ${state.lyricsEnabled ? 'ON' : 'OFF'}`;
    }
    if (dom.lmMonitorToggleBtn) {
      const on = state.monitorEnabled !== false;
      dom.lmMonitorToggleBtn.classList.toggle('active', on);
      dom.lmMonitorToggleBtn.setAttribute('aria-pressed', String(on));
      dom.lmMonitorToggleBtn.textContent = `📊 サウンドモニター ${on ? 'ON' : 'OFF'}`;
    }
  }
  function updateSoundMonitorUI() {
    if (state.monitorEnabled === false) return;
    const rms = audioEngine.lastOutRms;
    const peak = audioEngine.lastOutPeak;
    const clips = audioEngine.lastOutClipSamples || 0;
    const rmsDb = rms != null ? 20 * Math.log10(Math.max(1e-6, rms)) : null;
    const peakDb = peak != null ? 20 * Math.log10(Math.max(1e-6, peak)) : null;
    state.soundMonitor = {
      peakDb: peakDb != null ? Math.round(peakDb * 10) / 10 : null,
      rmsDb: rmsDb != null ? Math.round(rmsDb * 10) / 10 : null,
      clips,
      lowShare: null,
      updatedAt: Date.now()
    };
    if (dom.lmMonitorReadout) {
      if (rmsDb == null) {
        dom.lmMonitorReadout.textContent = '📊 サウンドモニター：再生を開始すると出力レベルを表示します';
      } else {
        const headroom = peakDb != null ? Math.max(0, -peakDb) : null;
        dom.lmMonitorReadout.textContent = `📊 出力：RMS ${rmsDb.toFixed(1)} dB ・ ピーク ${peakDb.toFixed(1)} dB ・ ヘッドルーム ${headroom != null ? headroom.toFixed(1) : '-'} dB ・ クリップ ${clips}`;
      }
    }
    if (dom.lmMonitorBar) {
      const w = rmsDb == null ? 0 : clamp(((rmsDb + 45) / 45) * 100, 0, 100);
      dom.lmMonitorBar.style.width = `${w}%`;
      dom.lmMonitorBar.classList.toggle('hot', peakDb != null && peakDb > -1);
    }
  }
  // =====================================================================
  // 💥 迫力ブースト UI + 数値検証API (2026-12-29)
  // =====================================================================
  function updateImpactUI() {
    const on = !!state.impactBoostEnabled;
    const tier = getImpactTier();
    const bypass = !!state.dspBypass;
    if (dom.impactToggleBtn) {
      dom.impactToggleBtn.classList.toggle('active', on);
      dom.impactToggleBtn.setAttribute('aria-pressed', String(on));
      dom.impactToggleBtn.textContent = on ? '🔥 迫力ブースト ON' : '🌿 迫力ブースト OFF';
    }
    if (dom.impactTierBadge) {
      dom.impactTierBadge.textContent = bypass ? '🎧 原音（A/B中）' : (on ? `${tier.icon} ${tier.label}` : '🌿 自然');
      dom.impactTierBadge.className = 'impact-tier-badge' + (bypass ? ' bypass' : (on ? ' tier-' + tier.key : ' tier-off'));
    }
    if (dom.impactPills) {
      dom.impactPills.querySelectorAll('[data-impact-tier]').forEach((b) => {
        const k = b.dataset.impactTier;
        const active = on && k === tier.key;
        b.classList.toggle('active', active);
        b.classList.toggle('off', !on);
        b.setAttribute('aria-pressed', String(active));
      });
    }
    if (dom.impactReadout) {
      const t = (IMPACT_TIERS && (IMPACT_TIERS[tier.key] || IMPACT_TIERS.strong)) || { key: 'natural', label: '自然', icon: '🌿' };
      if (bypass) {
        dom.impactReadout.textContent = `🎧 原音A/B中 — 無補正の原音を再生しています。もう一度「原音と聞き比べ」をタップで ${t.icon}${t.label} に戻ります`;
      } else if (!on) {
        dom.impactReadout.textContent = '🌿 迫力ブースト OFF — 従来の音（自然）で再生中。「強い」「爆音」をタップですぐ戻せます';
      } else if (tier.key === 'car') {
        dom.impactReadout.textContent = `🚗 車載：キック帯(100〜160Hz) +${(t.punchBandAdd || 0).toFixed(1)}dB ・ サブ +${(t.subAdd || 0).toFixed(1)}dB ・ 明瞭度 +3.5dB(3.1kHz) ・ こもり補正 −1.5dB(220Hz) ・ 残響 ×${(t.wetMul || 1).toFixed(2)} ・ 歓声 ×${(t.crowdMul || 1).toFixed(1)} ・ 音圧 ×${(t.trimMul || 1).toFixed(2)}`;
      } else {
        dom.impactReadout.textContent = `${t.icon} ${t.label}：サブ +${(t.subAdd || 0).toFixed(1)}dB ・ キック +${(t.punchAdd || 0).toFixed(1)}dB ・ パンチ帯(122Hz) +${(t.punchBandAdd || 0).toFixed(1)}dB ・ アタック(3.2kHz) +${(t.attackAdd || 0).toFixed(1)}dB ・ ボーカル(2.0kHz) +${(t.vocalAdd || 0).toFixed(1)}dB ・ 低域エンジン ×${(1 + (t.lowGain || 0)).toFixed(2)} ・ 音圧 ×${(t.trimMul || 1).toFixed(2)} ・ 残響 ×${(t.wetMul || 1).toFixed(2)} ・ ステレオ幅 ×${(t.widthMul || 1).toFixed(2)} ・ 歓声 ×${(t.crowdMul || 1).toFixed(1)} ・ 体感バイブ ×${(t.hapticMul || 1).toFixed(2)}`;
      }
    }
    if (dom.impactABBtn) {
      dom.impactABBtn.classList.toggle('active', bypass);
      dom.impactABBtn.setAttribute('aria-pressed', String(bypass));
      dom.impactABBtn.textContent = bypass ? '🎧 原音を再生中 — タップで迫力ブーストに戻る' : '🎧 原音と聞き比べ（A/B）';
    }
    if (dom.stageImpactToggleBtn) {
      dom.stageImpactToggleBtn.classList.toggle('active', on && !bypass);
      dom.stageImpactToggleBtn.setAttribute('aria-pressed', String(on));
      dom.stageImpactToggleBtn.textContent = bypass ? '🎧 原音中' : (on ? `${tier.icon} 迫力 ${tier.label}` : '🌿 迫力 OFF');
    }
    if (dom.stageABBtn) {
      dom.stageABBtn.classList.toggle('active', bypass);
      dom.stageABBtn.setAttribute('aria-pressed', String(bypass));
      dom.stageABBtn.textContent = bypass ? '🎧 原音 → 戻す' : '🎧 原音A/B';
    }
    try { updateDriveUI(); } catch (_) {}
  }
  function setImpactBoostEnabled(on, opts = {}) {
    state.impactBoostEnabled = !!on;
    if (!(opts && opts.auto)) { try { markFullAutoManual('impact'); } catch (_) {} }
    try { syncAcousticControlUI(); } catch (_) {}
    try { audioEngine.applyAcousticSettings(); } catch (_) {}
    try { updateFullAutoUI(); } catch (_) {}
    if (!(opts && opts.silent)) {
      vibrate(14);
      const t = getImpactTier();
      showToast(state.impactBoostEnabled
        ? `💥 迫力ブースト ON — ${t.icon}${t.label}：低音・音圧・残響・歓声を押し上げます`
        : '🌿 迫力ブースト OFF — 従来の音（自然）に戻しました');
    }
    try { saveLiveMaxFinalPrefs(); } catch (_) {}
  }
  function setImpactTier(key, opts = {}) {
    if (!IMPACT_TIERS[key]) return;
    state.impactTier = key;
    if (key !== 'natural' && !state.impactBoostEnabled) state.impactBoostEnabled = true;
    if (!(opts && opts.auto)) { try { markFullAutoManual('impact'); } catch (_) {} }
    try { syncAcousticControlUI(); } catch (_) {}
    try { audioEngine.applyAcousticSettings(); } catch (_) {}
    try { updateFullAutoUI(); } catch (_) {}
    if (!(opts && opts.silent)) {
      vibrate(16);
      const t = IMPACT_TIERS[key];
      showToast(`${t.icon} 迫力ブースト「${t.label}」— ${t.desc}`);
    }
    try { saveLiveMaxFinalPrefs(); } catch (_) {}
  }
  function cycleImpactTier() {
    const cur = getImpactTierKey();
    const next = IMPACT_TIER_ORDER[(IMPACT_TIER_ORDER.indexOf(cur) + 1) % IMPACT_TIER_ORDER.length];
    if (!state.impactBoostEnabled) state.impactBoostEnabled = true;
    setImpactTier(next);
  }
  // Numeric verification helper: polls the post-DSP master tap (or the crowd/clap SFX tap) and returns
  // RMS / peak / clipped samples / band maxima (dB) over the requested window.
  function measureImpactTap(kind, ms) {
    return new Promise((resolve) => {
      const dur = clamp(Number(ms) || 1200, 200, 8000);
      const isSfx = kind === 'sfx';
      // master = post-DSP processed master tap / direct = pre-headPanner output tap (carries the untouched
      // original in A/B bypass, so original vs boosted can be measured on the very same tap) / sfx = crowd tap
      const an = isSfx ? (audioEngine.sfxTap || null) : (kind === 'direct' ? (audioEngine.analyser || null) : (audioEngine.masterAnalyser || null));
      if (!an) { resolve({ ok: false, error: isSfx ? 'no-sfx-tap (再生して歓声/拍手を鳴らしてください)' : 'no-master-analyser (DSP起動前に呼ばれました)' }); return; }
      const td = new Float32Array(an.fftSize);
      const fd = new Float32Array(an.frequencyBinCount);
      const sr = an.context ? an.context.sampleRate : 48000;
      const binHz = sr / an.fftSize;
      const bandMaxDb = (f0, f1) => {
        const a = Math.max(1, Math.floor(f0 / binHz));
        const b = Math.min(fd.length - 1, Math.ceil(f1 / binHz));
        let m = -160;
        for (let i = a; i <= b; i++) if (fd[i] > m) m = fd[i];
        return Number(m.toFixed(1));
      };
      const bands = { f55: -160, f110: -160, f165: -160, f220: -160, f330: -160, f660: -160, f1320: -160, f2000: -160, f3200: -160, low: -160, mid: -160, high: -160 };
      // energy-averaged bands (mean power per bin, dB): a stabler loudness-per-band readout than the max-bin bands
      const eDef = { sub: [40, 80], punch: [80, 160], low: [40, 250], mid: [250, 4000], high: [4000, 16000] };
      const eSum = { sub: 0, punch: 0, low: 0, mid: 0, high: 0 };
      const bandMeanDb = (f0, f1) => {
        const a = Math.max(1, Math.floor(f0 / binHz));
        const b = Math.min(fd.length - 1, Math.ceil(f1 / binHz));
        let sp = 0, c = 0;
        for (let i = a; i <= b; i++) { sp += Math.pow(10, fd[i] / 10); c += 1; }
        return 10 * Math.log10(Math.max(1e-16, sp / Math.max(1, c)));
      };
      let n = 0, sumRmsDb = 0, peak = 0, clips = 0, sumRmsSq = 0;
      const rmsSeq = [];
      let thdPct = 0, thdFundDb = -160, thdCount = 0;
      const t0 = performance.now();
      const tick = () => {
        try {
          an.getFloatTimeDomainData(td);
          let ss = 0, pk = 0, cl = 0;
          for (let i = 0; i < td.length; i++) {
            const v = td[i]; ss += v * v;
            const a = Math.abs(v);
            if (a > pk) pk = a;
            if (a >= 0.999) cl++;
          }
          const rms = Math.sqrt(ss / td.length);
          sumRmsSq += rms * rms; n += 1;
          sumRmsDb += 20 * Math.log10(Math.max(1e-7, rms));
          if (pk > peak) peak = pk;
          clips += cl;
          rmsSeq.push(20 * Math.log10(Math.max(1e-7, rms)));
          an.getFloatFrequencyData(fd);
          const upd = (k, f0, f1) => { const v = bandMaxDb(f0, f1); if (v > bands[k]) bands[k] = v; };
          upd('f55', 50, 60); upd('f110', 104, 116); upd('f165', 159, 171); upd('f220', 214, 226);
          upd('f330', 324, 336); upd('f660', 650, 670); upd('f1320', 1290, 1350); upd('f2000', 1900, 2100); upd('f3200', 3100, 3300);
          upd('low', 40, 250); upd('mid', 250, 4000); upd('high', 4000, 16000);
          eSum.sub += bandMeanDb(eDef.sub[0], eDef.sub[1]); eSum.punch += bandMeanDb(eDef.punch[0], eDef.punch[1]);
          eSum.low += bandMeanDb(eDef.low[0], eDef.low[1]); eSum.mid += bandMeanDb(eDef.mid[0], eDef.mid[1]); eSum.high += bandMeanDb(eDef.high[0], eDef.high[1]);
          // THD estimate (harmonics 2..8 of the strongest partial between 80 Hz and 2.5 kHz)
          if (!isSfx) {
            let fb = -1, fa = -160;
            const a0 = Math.max(1, Math.floor(80 / binHz)), b0 = Math.min(fd.length - 1, Math.ceil(2500 / binHz));
            for (let i = a0; i <= b0; i++) if (fd[i] > fa) { fa = fd[i]; fb = i; }
            if (fb > 0 && fa > -90) {
              const fund = Math.pow(10, fa / 20);
              let hs = 0;
              for (let h = 2; h <= 8; h++) {
                const idx = fb * h;
                if (idx >= fd.length) break;
                let hm = -160;
                for (let k = idx - 1; k <= idx + 1; k++) if (k >= 0 && k < fd.length && fd[k] > hm) hm = fd[k];
                if (hm > -120) hs += Math.pow(10, hm / 20) * Math.pow(10, hm / 20);
              }
              thdPct += (Math.sqrt(hs) / Math.max(1e-9, fund)) * 100;
              thdFundDb += (fa - thdFundDb) / (thdCount + 1);
              thdCount += 1;
            }
          }
        } catch (_) {}
        if (performance.now() - t0 < dur) setTimeout(tick, 25);
        else resolve({
          ok: true, kind: isSfx ? 'sfx' : (kind === 'direct' ? 'direct' : 'master'), ms: dur, frames: n,
          thdPct: thdCount ? Number((thdPct / thdCount).toFixed(2)) : null,
          thdFundDb: Number(thdFundDb.toFixed(1)),
          rmsDb: Number((10 * Math.log10(Math.max(1e-12, sumRmsSq / Math.max(1, n)))).toFixed(2)),
          avgRmsDb: Number((sumRmsDb / Math.max(1, n)).toFixed(2)),
          peakDb: Number((20 * Math.log10(Math.max(1e-7, peak))).toFixed(2)),
          peak: Number(peak.toFixed(4)),
          clips,
          // level stability (2026-12-29): frame-to-frame RMS swing. Large values = the level is
          // pumping / breathing (the "音量が暴れる" symptom); healthy music stays around 2-4 dB std.
          swingDb: (() => { if (rmsSeq.length < 4) return null; let m = 0; for (const v of rmsSeq) m += v; m /= rmsSeq.length; let vv = 0, mx = 0; for (let i = 0; i < rmsSeq.length; i++) { const d = rmsSeq[i] - m; vv += d * d; if (i > 0) mx = Math.max(mx, Math.abs(rmsSeq[i] - rmsSeq[i - 1])); } return { std: Number(Math.sqrt(vv / rmsSeq.length).toFixed(2)), maxStep: Number(mx.toFixed(2)) }; })(),
          bands,
          energy: {
            sub: Number((eSum.sub / Math.max(1, n)).toFixed(1)), punch: Number((eSum.punch / Math.max(1, n)).toFixed(1)),
            low: Number((eSum.low / Math.max(1, n)).toFixed(1)), mid: Number((eSum.mid / Math.max(1, n)).toFixed(1)), high: Number((eSum.high / Math.max(1, n)).toFixed(1))
          }
        });
      };
      tick();
    });
  }
  // =====================================================================
  // 🚗 ドライブモード (2026-12-29) — 運転中でもワンタップで操作できる大きなボタン画面
  //   開くと出力プロファイルを「車載スピーカー」、迫力ブーストを「🚗 車載」に切り替える
  //   （車内のこもり補正・走行ノイズに負けない中高域・100〜160Hzのドン・残響は控えめ）。
  //   閉じても設定はそのまま。元のイヤホン設定に戻すのは「🎧 ヘッドホン/イヤホン」をタップ。
  // =====================================================================
  function openDriveMode() {
    try {
      state.outputProfile = 'car';
      state.outputAuto = Object.assign({}, state.outputAuto || {}, { manual: true, at: Date.now() });
      try { markFullAutoManual('outputProfile'); } catch (_) {}
      if (getImpactTierKey() !== 'car') {
        state._tierBeforeCar = getImpactTierKey();
        setImpactTier('car', { auto: true, silent: true });
      }
      if (!state.impactBoostEnabled) setImpactBoostEnabled(true, { auto: true, silent: true });
      try { updateOutputProfileUI(); } catch (_) {}
      audioEngine.applyAcousticSettings();
      if (dom.driveOverlay) { dom.driveOverlay.classList.remove('hidden'); document.body.classList.add('drive-open'); }
      if (dom.stageDriveBtn) dom.stageDriveBtn.setAttribute('aria-pressed', 'true');
      updateDriveUI();
      vibrate(18);
      showToast('🚗 ドライブモード ON — 車載スピーカーに最適化（こもり補正・明瞭な中高域・100〜160Hzのドン）');
    } catch (_) {}
  }
  function closeDriveMode() {
    try {
      if (dom.driveOverlay) dom.driveOverlay.classList.add('hidden');
      document.body.classList.remove('drive-open');
      if (dom.stageDriveBtn) dom.stageDriveBtn.setAttribute('aria-pressed', 'false');
    } catch (_) {}
  }
  function updateDriveUI() {
    try {
      if (!dom.driveOverlay || dom.driveOverlay.classList.contains('hidden')) return;
      const t = state.currentTrack;
      const tier = getImpactTier();
      const on = !!state.impactBoostEnabled;
      const bypass = !!state.dspBypass;
      const venue = VENUES[state.venue] || VENUES[DEFAULT_VENUE_KEY];
      if (dom.driveTitle) dom.driveTitle.textContent = t ? (t.trackName || '再生中') : 'SONIC GALAXY';
      if (dom.driveArtist) dom.driveArtist.textContent = t ? (t.artistName || '') : '曲を再生してください';
      if (dom.driveMeta) dom.driveMeta.textContent = `${bypass ? '🎧 原音A/B中' : (on ? tier.icon + ' 迫力 ' + tier.label : '🌿 迫力 OFF')} ・ 🎪 ${venue.name} ・ 💺 ${getSeatLabel(state.venue, state.seatPosition)}`;
      if (dom.drivePlayBtn) dom.drivePlayBtn.textContent = state.isPlaying ? '⏸' : '▶';
      if (dom.driveTierBtn) {
        dom.driveTierBtn.textContent = bypass ? '🎧 原音中' : (on ? `${tier.icon} 迫力 ${tier.label}` : '🌿 迫力 OFF');
        dom.driveTierBtn.classList.toggle('active', on && !bypass);
      }
      if (dom.driveABBtn) {
        dom.driveABBtn.textContent = bypass ? '🎧 原音 → 戻す' : '🎧 原音A/B';
        dom.driveABBtn.classList.toggle('active', bypass);
      }
      if (dom.driveVenueBtn) {
        const vName = String(venue.name || '').replace(/^[^\p{L}\p{N}]+/u, '');
        dom.driveVenueBtn.textContent = `🎪 ${vName.length > 9 ? vName.slice(0, 8) + '…' : vName}`;
      }
      if (dom.driveViz) dom.driveViz.classList.toggle('paused', !state.isPlaying);
      if (dom.driveSeatBtn) dom.driveSeatBtn.textContent = `💺 ${getSeatLabel(state.venue, state.seatPosition)}`;
    } catch (_) {}
  }
  function initDriveMode() {
    try {
      if (dom.stageDriveBtn) dom.stageDriveBtn.addEventListener('click', () => {
        if (dom.driveOverlay && dom.driveOverlay.classList.contains('hidden')) openDriveMode(); else closeDriveMode();
      });
      if (dom.driveCloseBtn) dom.driveCloseBtn.addEventListener('click', closeDriveMode);
      if (dom.drivePlayBtn) dom.drivePlayBtn.addEventListener('click', () => {
        if (!state.currentTrack && state.liveQueue.length) playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
        else if (state.currentTrack && !state.currentTrack.previewUrl && (state.currentTrack.source === 'yt_favorites' || state.currentTrack.source === 'local_file')) playTrack(state.currentTrack, { fromQueue: true, autoAdvanceOnMissing: false });
        else audioEngine.togglePlay();
        setTimeout(updateDriveUI, 250);
      });
      if (dom.driveNextBtn) dom.driveNextBtn.addEventListener('click', () => { playNextInQueue({ auto: false }); setTimeout(updateDriveUI, 300); });
      if (dom.drivePrevBtn) dom.drivePrevBtn.addEventListener('click', () => { playPrevInQueue(); setTimeout(updateDriveUI, 300); });
      if (dom.driveTierBtn) dom.driveTierBtn.addEventListener('click', () => { cycleImpactTier(); updateDriveUI(); });
      if (dom.driveABBtn) dom.driveABBtn.addEventListener('click', () => { toggleDspBypass(); try { updateImpactUI(); } catch (_) {} updateDriveUI(); });
      if (dom.driveVenueBtn) dom.driveVenueBtn.addEventListener('click', () => {
        const keys = Object.keys(VENUES);
        const i = keys.indexOf(resolveVenueKey(state.venue));
        setVenueMode(keys[(i + 1) % keys.length], true);
        updateDriveUI();
      });
      if (dom.driveSeatBtn) dom.driveSeatBtn.addEventListener('click', () => {
        const keys = Object.keys(SEAT_POSITIONS);
        const i = keys.indexOf(state.seatPosition);
        setSeatPosition(keys[(i + 1) % keys.length], true);
        updateDriveUI();
      });
      // keep the big readout in sync while the overlay is open
      setInterval(() => { try { if (dom.driveOverlay && !dom.driveOverlay.classList.contains('hidden')) updateDriveUI(); } catch (_) {} }, 700);
    } catch (_) {}
  }
  function initImpactBoost() {
    try {
      if (dom.impactToggleBtn) dom.impactToggleBtn.addEventListener('click', () => setImpactBoostEnabled(!state.impactBoostEnabled));
      if (dom.impactPills) dom.impactPills.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-impact-tier]') : null;
        if (!b) return;
        setImpactTier(b.dataset.impactTier);
      });
      if (dom.impactABBtn) dom.impactABBtn.addEventListener('click', () => { toggleDspBypass(); try { updateImpactUI(); } catch (_) {} });
      if (dom.stageABBtn) dom.stageABBtn.addEventListener('click', () => { toggleDspBypass(); try { updateImpactUI(); } catch (_) {} });
      if (dom.stageImpactToggleBtn) {
        let lpTimer = null, longFired = false;
        const cancel = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
        dom.stageImpactToggleBtn.addEventListener('pointerdown', () => {
          longFired = false;
          lpTimer = setTimeout(() => { lpTimer = null; longFired = true; cycleImpactTier(); }, 550);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((evName) => dom.stageImpactToggleBtn.addEventListener(evName, cancel));
        dom.stageImpactToggleBtn.addEventListener('click', () => {
          if (longFired) { longFired = false; return; }
          setImpactBoostEnabled(!state.impactBoostEnabled);
        });
      }
    } catch (_) {}
    try { initDriveMode(); } catch (_) {}
    try { updateImpactUI(); } catch (_) {}
    // numeric verification API (used by automated tests / QA)
    window.__SONIC_IMPACT__ = {
      tiers: IMPACT_TIERS,
      order: IMPACT_TIER_ORDER.slice(),
      get: () => ({ enabled: !!state.impactBoostEnabled, tier: getImpactTierKey(), bypass: !!state.dspBypass, effective: getImpactTierEffective().key }),
      setTier: (k) => setImpactTier(k, { silent: true }),
      setEnabled: (v) => setImpactBoostEnabled(!!v, { silent: true }),
      cycle: () => cycleImpactTier(),
      measureMaster: (ms) => measureImpactTap('master', ms),
      measureDirect: (ms) => measureImpactTap('direct', ms),
      measureSfx: (ms) => measureImpactTap('sfx', ms),
      // 2026-12-30: live gain-reduction meter (dB, 0 = untouched, negative = compressing) for the four
      // dynamics stages: master compressor, 爆音 guard, output limiter and the low-band compressor.
      // The stability test polls this while playing to prove the boost is not leaning on the limiter.
      measureDynamics: (ms) => new Promise((resolve) => {
        const dur = clamp(Number(ms) || 1500, 200, 8000);
        const nodes = {
          comp: audioEngine.compressor,
          guard: audioEngine.impactGuard,
          lim: audioEngine.outputLimiter,
          low: audioEngine.impactLowComp
        };
        const acc = { comp: { min: 0, sum: 0 }, guard: { min: 0, sum: 0 }, lim: { min: 0, sum: 0 }, low: { min: 0, sum: 0 } };
        let n = 0;
        const t0 = performance.now();
        const tick = () => {
          for (const k in nodes) {
            const nd = nodes[k];
            if (nd && typeof nd.reduction === 'number' && isFinite(nd.reduction)) {
              const r = nd.reduction;
              if (r < acc[k].min) acc[k].min = r;
              acc[k].sum += r;
            }
          }
          n += 1;
          if (performance.now() - t0 < dur) setTimeout(tick, 25);
          else {
            const out = { ok: true, frames: n };
            for (const k in acc) {
              out[k] = { avg: Number((acc[k].sum / Math.max(1, n)).toFixed(2)), min: Number(acc[k].min.toFixed(2)) };
            }
            resolve(out);
          }
        };
        tick();
      }),
      fireCheer: (level) => { try { audioEngine.playStageSfx('cheer', { level: level || 1 }); return true; } catch (e) { return String(e); } },
      fireApplause: () => { try { audioEngine.playInterTrackApplause(); return true; } catch (e) { return String(e); } }
    };
  }
  function updateLiveMaxFinalUI() {
    try { updateImpactUI(); } catch (_) {}
    updateCrossfadeUI();
    updatePeqUI();
    updateHeadTrackReadout();
    updateBpmReadout();
    updateExteriorUI();
    updateOutputProfileUI();
    updateReverbTrimUI();
    updateCallPracticeUI();
    updateLyricsNowPlaying();
    updateFullAutoUI();
    audioEngine.publishDebugState();
  }

  // =====================================================================
  // 🤖 曲別フルオート (2026-12-29)
  //   「全部おまかせ」: every time a song starts, it is analysed and its own settings are tuned
  //   automatically — personal EQ curve, venue reverb trim, crossfade length, BPM auto-DJ,
  //   chorus sensitivity, penlight colour, lyrics — plus device output profile and the
  //   outside-venue ambience before / after the show.
  //   Every knob can still be overridden by hand (fullAutoManual[key] = true) and reset with
  //   the「自動に戻す」button.
  // =====================================================================
  function fullAutoLog(msg) {
    try {
      state.fullAutoLog = state.fullAutoLog || [];
      state.fullAutoLog.unshift({ t: Date.now(), msg: String(msg) });
      if (state.fullAutoLog.length > 10) state.fullAutoLog.length = 10;
    } catch (_) {}
  }
  function markFullAutoManual(key) {
    if (!key) return;
    if (!state.fullAutoEnabled) return;
    state.fullAutoManual = state.fullAutoManual || {};
    if (state.fullAutoManual[key]) return;
    state.fullAutoManual[key] = true;
    saveLiveMaxFinalPrefs();
    try { updateFullAutoUI(); } catch (_) {}
  }
  function fmtAutoDb(v) {
    const n = Math.round((Number(v) || 0) * 2) / 2;
    return `${n >= 0 ? '+' : ''}${n.toFixed(1)}`;
  }
  // 1) Personal EQ: a gentle per-song 5-band curve that sits on top of the venue EQ + song auto tune
  function computeAutoPeqBands(track, prof) {
    const off = (prof && track && prof.trackId === track.id && prof.offsets) ? prof.offsets : null;
    const r = (v) => Math.round(clamp(v, -2.5, 2.5) * 2) / 2;
    const bands = [0, 0, 0, 0, 0];
    if (!off) return bands;
    bands[0] = r((Number(off.sub) || 0) * 0.55);     // 90 Hz  — follows the song's low-end need
    bands[1] = r((Number(off.body) || 0) * 0.7);     // 250 Hz — cut mud / lift thin low-mids
    bands[2] = 0;                                     // 1 kHz  — left neutral
    bands[3] = r((Number(off.vocal) || 0) * 0.5);    // 4 kHz  — vocal presence
    bands[4] = r((Number(off.high) || 0) * 0.55);    // 10 kHz — air
    if (state.outputProfile === 'phone') {
      if (bands[0] > 0) bands[0] = 0;                 // a phone speaker cannot reproduce sub-bass
      bands[3] = r(bands[3] + 0.5);
    } else if (state.outputProfile === 'headphone' && bands[4] > 0) {
      bands[4] = r(bands[4] + 0.5);
    }
    return bands;
  }
  // 2) Venue reverb trim: long reverberant halls are pulled back, dry clubs get a little more tail,
  //    then the song's own dynamics nudge it by ±5 %.
  function computeAutoReverbTrim(track, prof) {
    const v = VENUES[resolveVenueKey(state.venue)] || VENUES[DEFAULT_VENUE_KEY];
    const rt = (v && v.rt60Model) ? Number(v.rt60Model.mid) || 0 : 0;
    let trim = 0;
    let why = '会場標準';
    if (rt >= 1.9) { trim = -12; why = `残響の長いホール（RT60 ${rt}s）→ 濁り防止に控えめ`; }
    else if (rt >= 1.5) { trim = -8; why = `残響長め（RT60 ${rt}s）→ 少し控えめ`; }
    else if (rt > 0 && rt <= 0.7) { trim = 10; why = `残響短め（RT60 ${rt}s）→ 余韻を少し追加`; }
    else if (rt > 0 && rt <= 0.95) { trim = 5; why = `残響やや短め（RT60 ${rt}s）→ 余韻を少し追加`; }
    else if (rt > 0) { why = `RT60 ${rt}s → 会場標準`; }
    const off = (prof && track && prof.trackId === track.id && prof.offsets) ? prof.offsets : null;
    if (off) {
      if ((Number(off.wetMul) || 1) >= 1.04) { trim += 5; why += ' ／ ダイナミックな曲 → +5%'; }
      else if ((Number(off.wetMul) || 1) <= 0.96) { trim -= 5; why += ' ／ 密度の高い曲 → −5%'; }
    }
    if (state.outputProfile === 'phone') trim -= 5;   // small speakers smear with reverb
    trim = clamp(Math.round(trim / 5) * 5, -25, 25);
    return { trim, why };
  }
  // 3) Crossfade length: slower songs overlap longer, fast songs snap together
  function computeAutoCrossfadeSec(bpm, prof) {
    let s = 4;
    if (bpm) {
      if (bpm <= 82) s = 6;
      else if (bpm <= 100) s = 5;
      else if (bpm <= 122) s = 4;
      else if (bpm <= 142) s = 3;
      else s = 2;
    }
    const off = (prof && prof.offsets) ? prof.offsets : null;
    if (off) {
      if ((Number(off.wetMul) || 1) >= 1.04) s += 1;        // dynamic ballad → longer overlap
      if ((Number(off.limiterThresh) || 0) <= -0.5) s -= 1; // dense loud master → tighter cut
    }
    return clamp(s, 2, 8);
  }
  // 4) Chorus detection sensitivity: dynamic songs trigger more easily, loud compressed ones need a bigger surge
  function computeAutoChorusSensitivity(prof) {
    const m = (prof && prof.metrics) ? prof.metrics : null;
    const crest = m ? Number(m.crestDb) : NaN;
    if (isFinite(crest)) {
      if (crest >= 13) return { rise: 1.22, minE: 18, cooldownMs: 8000, label: '高感度' };
      if (crest <= 9.5) return { rise: 1.38, minE: 26, cooldownMs: 10000, label: 'じっくり' };
    }
    return { rise: 1.30, minE: 22, cooldownMs: 9000, label: '標準' };
  }
  // 5) Penlight colour: follows the song's character (tags) — heavy bass = red, bright = cyan, warm = amber
  function computeAutoPenlightColor(prof, track) {
    const tags = (prof && prof.tags) ? prof.tags : [];
    if (tags.includes('重低音型') || tags.includes('ラウド')) return '#f43f5e';
    if (tags.includes('高域きらびやか') || tags.includes('ダイナミック')) return '#38bdf8';
    if (tags.includes('高域おだやか') || tags.includes('こもり気味')) return '#fbbf24';
    return (track && track.color) || '#38bdf8';
  }
  function fullAutoProfileFor(track) {
    if (!track) return null;
    if (state.songProfile && state.songProfile.trackId === track.id) return state.songProfile;
    if (state.songProfileCache && state.songProfileCache.get) {
      const c = state.songProfileCache.get(track.id);
      if (c) return c;
    }
    return null;
  }
  // Apply the per-song auto settings. Called on every track start, again when the song analysis finishes,
  // when the BPM finishes, and when the venue changes.
  function applySongFullAuto(track, opts = {}) {
    if (!state.fullAutoEnabled || !track) return;
    const tid = track.id;
    const prof = fullAutoProfileFor(track);
    const bpmEntry = (state.bpmCache && state.bpmCache.get(tid)) || (state.bpmState && state.bpmState.trackId === tid && state.bpmState.bpm ? state.bpmState : null);
    const bpm = bpmEntry && bpmEntry.bpm ? Number(bpmEntry.bpm) : null;
    const sa = state.songAuto || (state.songAuto = {});
    const man = state.fullAutoManual || {};
    sa.trackId = tid;
    sa.trackName = track.trackName || '';
    sa.ready = !!prof;
    sa.bpm = bpm;
    let changed = false;
    if (!man.personalEq) {
      const bands = computeAutoPeqBands(track, prof);
      const same = state.personalEqPreset === 'auto' && bands.every((v, i) => v === state.personalEqBands[i]);
      sa.eq = bands.slice();
      if (!same) { state.personalEqBands = bands; state.personalEqPreset = 'auto'; changed = true; }
      if (!state.personalEqEnabled) { state.personalEqEnabled = true; changed = true; }
    }
    if (!man.reverbTrim) {
      const r = computeAutoReverbTrim(track, prof);
      // 🎙️ LIVE音源: the hall reverb is already in the recording, so never add more — pull it back a little
      const trim = isLiveSourceTrack(track) ? Math.min(r.trim, -8) : r.trim;
      sa.reverbTrim = trim;
      sa.reverbWhy = r.why;
      if (state.reverbTrim !== trim) { state.reverbTrim = trim; changed = true; }
    }
    if (!man.crossfadeSec) {
      const x = computeAutoCrossfadeSec(bpm, prof);
      sa.crossfadeSec = x;
      if (state.crossfadeSec !== x) { state.crossfadeSec = x; changed = true; }
    }
    sa.chorus = computeAutoChorusSensitivity(prof);
    if (!man.penlight) sa.penlightColor = computeAutoPenlightColor(prof, track);
    sa.appliedAt = Date.now();
    if (opts.reason === 'track' || opts.reason === 'profile') {
      // De-dupe: the same track is often applied twice in quick succession (start + analysis done)
      const logKey = `${tid}|${prof ? 'p' : 't'}`;
      const lastLog = state._fullAutoLastLog || (state._fullAutoLastLog = { key: '', at: 0 });
      if (lastLog.key !== logKey || Date.now() - lastLog.at > 2500) {
        lastLog.key = logKey; lastLog.at = Date.now();
        fullAutoLog(`🎼 「${track.trackName}」${prof ? 'の解析完了 → この曲用に自動設定' : 'を再生 → 解析と同時に自動設定'}`);
      }
    }
    try { updateLiveMaxFinalUI(); } catch (_) {}
    if (changed) {
      try { audioEngine.applyAcousticSettings(); } catch (_) {}
      try { saveLiveMaxFinalPrefs(); } catch (_) {}
    }
    try { audioEngine.publishDebugState(); } catch (_) {}
  }
  // Device output profile: use whatever the browser exposes (device names, Bluetooth latency) and stay
  // neutral ('auto' = venue standard) when the output cannot be identified — never guess in a way that
  // would switch off the spatial engine for someone listening on earbuds.
  async function detectOutputProfile(reason) {
    if (!state.fullAutoEnabled) return null;
    if ((state.fullAutoManual || {}).outputProfile) return null;
    // Re-entrancy guard: 'devicechange' fires in bursts (route change + Bluetooth connect) and overlapping
    // runs would apply the profile twice and log duplicate lines.
    if (state._outputDetectBusy) return null;
    state._outputDetectBusy = true;
    let pick = 'auto';
    let joinedLabels = '';
    let why = '出力デバイスを判別できないため会場標準のまま（下のボタンで手動切替できます）';
    try {
      const md = navigator.mediaDevices;
      const ua = navigator.userAgent || '';
      const isMobile = /Android|iPhone|iPad|iPod/i.test(ua) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
      if (md && typeof md.enumerateDevices === 'function') {
        const devs = await md.enumerateDevices();
        const outs = (devs || []).filter((d) => d.kind === 'audiooutput');
        const labels = outs.map((d) => String(d.label || '').trim()).filter(Boolean);
        const joined = labels.join(' | ').toLowerCase();
        joinedLabels = joined;
        const hpRe = /(airpods|buds|earbud|headphone|headset|earphone|イヤホン|ヘッドホン|ヘッドセット|wh-|wf-|freebuds|beats|momentum|quietcomfort|liberty)/;
        const btRe = /(bluetooth|bt-|bt |jbl|bose|srs-|soundcore|echo|homepod|soundlink|charge |flip |flip$|tv|bravia|display|hdmi)/;
        const spkRe = /(speaker|スピーカー|内蔵|built|internal)/;
        // 🚗 2026-12-30: the car rule used to be checked FIRST and matched loose words ("car", "ナビ",
        // "車の", "drive mode", "vw", "kia", "byd"), so a Bluetooth earbud whose A2DP label happened to
        // contain "Handsfree" or a stray "car" was treated as a car head unit — the car boost then stacked
        // on top of 強い/爆音 on someone's earphones. Now:
        //   1) an explicit headphone/earbud name ALWAYS wins (Liberty, AirPods, WF-, buds, イヤホン…),
        //   2) the car rule only matches unambiguous car head-unit names (car audio / car stereo / carplay /
        //      Android Auto / 車載 / カーナビ / ハンズフリー / car makers), never bare "car" or "ナビ".
        const carRe = /(car\s*(audio|stereo|kit|play)|carplay|android\s*auto|handsfree|ハンズフリー|車載|カーナビ|トヨタ|toyota|ホンダ|honda|ニッサン|nissan|日産|スズキ|suzuki|ダイハツ|daihatsu|マツダ|mazda|スバル|subaru|レクサス|lexus|\bbmw\b|\baudi\b|メルセデス|mercedes|ベンツ|フォルクスワーゲン|volkswagen|ポルシェ|porsche|テスラ|tesla|ヒョンデ|hyundai|\bkia\b|ボルボ|volvo|プジョー|peugeot|ルノー|renault|フィアット|fiat|ジープ|jeep|シボレー|chevrolet|キャデラック|cadillac)/;
        if (joined && hpRe.test(joined)) { pick = 'headphone'; why = '接続機器名から判定：ヘッドホン / イヤホン'; }
        else if (joined && carRe.test(joined)) { pick = 'car'; why = '接続機器名から判定：車載スピーカー / カーヘッドユニット'; }
        else if (joined && btRe.test(joined)) { pick = 'speaker'; why = '接続機器名から判定：Bluetoothスピーカー / 外部スピーカー'; }
        else if (joined && spkRe.test(joined) && isMobile && outs.length <= 1) { pick = 'phone'; why = '端末内蔵スピーカー（他の出力なし）'; }
      }
      if (pick === 'auto') {
        const ctx = audioEngine && audioEngine.ctx;
        const lat = ctx ? Number(ctx.outputLatency || 0) || Number(ctx.baseLatency || 0) : 0;
        if (lat >= 0.08) { pick = 'headphone'; why = `Bluetooth推定（出力遅延 ${Math.round(lat * 1000)}ms）`; }
      }
    } catch (_) {}
    state._outputDetectBusy = false;
    state.outputAuto = { detected: pick, reason: why, manual: false, at: Date.now() };
    // 🌍 WORLD 3) device-specific correction EQ: match the connected device name against the profile database
    try { detectDeviceProfile(joinedLabels, pick); } catch (_) {}
    if (state.outputProfile !== pick) {
      const prevProf = state.outputProfile;
      state.outputProfile = pick;
      // 🚗 Car detected → also switch the impact tier to the car-specific tuning (and back when leaving the car)
      try {
        if (pick === 'car' && state.impactBoostEnabled && getImpactTierKey() !== 'car') {
          state._tierBeforeCar = getImpactTierKey();
          setImpactTier('car', { auto: true, silent: true });
          showToast('🚗 車載スピーカーを検出 — 車内ブーストに自動切替（100〜160Hzのドン＋明瞭な中高域）');
        } else if (prevProf === 'car' && pick !== 'car' && getImpactTierKey() === 'car') {
          const back = (state._tierBeforeCar && IMPACT_TIERS[state._tierBeforeCar] && state._tierBeforeCar !== 'car') ? state._tierBeforeCar : 'strong';
          setImpactTier(back, { auto: true, silent: true });
          state._tierBeforeCar = null;
        }
      } catch (_) {}
      try { updateOutputProfileUI(); } catch (_) {}
      try { audioEngine.applyAcousticSettings(); } catch (_) {}
      try { saveLiveMaxFinalPrefs(); } catch (_) {}
      const label = pick === 'auto' ? '会場標準' : (OUTPUT_PROFILES[pick] ? OUTPUT_PROFILES[pick].label : pick);
      fullAutoLog(`🎧 出力プロファイルを自動判定：${label}（${why}）`);
    }
    try { updateFullAutoUI(); } catch (_) {}
    try { audioEngine.publishDebugState(); } catch (_) {}
    return pick;
  }
  // Sensors (permission aware): Android enables silently, iOS asks on the first play tap (or via the
  // one-tap button in the full-auto card). Denied / unsupported → the screen-drag penlight fallback stays.
  function fullAutoTrySensors(opts = {}) {
    if (!state.fullAutoEnabled) return;
    const man = state.fullAutoManual || {};
    const sensors = state.fullAutoSensors || (state.fullAutoSensors = { head: 'pending', motion: 'pending', mic: 'pending' });
    const hasMotion = typeof window.DeviceMotionEvent !== 'undefined';
    const needsPrompt = hasMotion && typeof window.DeviceMotionEvent.requestPermission === 'function';
    if (!man.headTrack && !state.headTrackEnabled && sensors.head !== 'done') {
      if (state.outputProfile === 'phone') sensors.head = 'skipped-phone';
      else if (needsPrompt && !opts.fromUserGesture) sensors.head = 'needs-gesture';
      else { sensors.head = 'done'; enableHeadTrack({ auto: true }); }
    } else if (!man.headTrack && state.headTrackEnabled) {
      sensors.head = 'done';
    }
    if (!man.motion && !state.motionPenlightEnabled && sensors.motion !== 'done') {
      if (!hasMotion) sensors.motion = 'unsupported';
      else if (needsPrompt && !opts.fromUserGesture) sensors.motion = 'needs-gesture';
      else { sensors.motion = 'done'; toggleMotionPenlight({ auto: true }); }
    } else if (!man.motion && state.motionPenlightEnabled) {
      sensors.motion = 'done';
    }
    if (!man.mic && !state.micSingEnabled && sensors.mic !== 'done' && sensors.mic !== 'checking') {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') sensors.mic = 'unsupported';
      else if (state.outputProfile === 'phone') sensors.mic = 'skipped-phone';
      else if (navigator.permissions && typeof navigator.permissions.query === 'function') {
        sensors.mic = 'checking';
        try {
          navigator.permissions.query({ name: 'microphone' }).then((st) => {
            if (!state.fullAutoEnabled || (state.fullAutoManual || {}).mic || state.micSingEnabled) return;
            if (st && st.state === 'granted') { sensors.mic = 'done'; toggleMicSing({ auto: true }); }
            else sensors.mic = (st && st.state === 'denied') ? 'denied' : 'prompt';
            updateFullAutoUI();
          }).catch(() => { sensors.mic = 'prompt'; updateFullAutoUI(); });
        } catch (_) { sensors.mic = 'prompt'; }
      } else sensors.mic = 'prompt';
    } else if (!man.mic && state.micSingEnabled) {
      sensors.mic = 'done';
    }
    updateFullAutoUI();
  }
  // Called from playTrack: the show is starting → pre-show outside ambience goes away, sensors & output are prepared
  function fullAutoOnPlaybackStart() {
    if (!state.fullAutoEnabled) return;
    const man = state.fullAutoManual || {};
    if (state.fullAutoExteriorTimer) { clearTimeout(state.fullAutoExteriorTimer); state.fullAutoExteriorTimer = null; }
    state.fullAutoExteriorPending = null;
    if (!man.exterior && state.exteriorState && state.exteriorState.active && (state.exteriorState.phase === 'entrance' || state.exteriorState.phase === 'goods')) {
      stopExteriorAmbience(true);
      state.exteriorAmbience = 'off';
      updateExteriorUI();
      fullAutoLog('🏟️ 開演：会場の外の環境音をオフ（会場内の音に集中）');
    }
    if (!state.fullAutoStarted) {
      state.fullAutoStarted = true;
      fullAutoTrySensors({ fromUserGesture: true });
      detectOutputProfile('play');
    }
    updateFullAutoUI();
  }
  // Outside-venue ambience by show phase: before the show → entrance, after the finale → exit, while playing → off
  function fullAutoExteriorForPhase(phase) {
    if (!state.fullAutoEnabled) return;
    if ((state.fullAutoManual || {}).exterior) return;
    if ((state.exteriorAmbience || 'off') === phase) return;
    if (phase === 'off') {
      state.fullAutoExteriorPending = null;
      if (state.fullAutoExteriorTimer) { clearTimeout(state.fullAutoExteriorTimer); state.fullAutoExteriorTimer = null; }
      if (state.exteriorState && state.exteriorState.active) stopExteriorAmbience(true);
      state.exteriorAmbience = 'off';
      updateExteriorUI();
      updateFullAutoUI();
      return;
    }
    if (!audioEngine.ctx && !audioEngine.sfxCtx) {
      // No audio session yet (browsers need a first tap) → start it as soon as the user taps anywhere
      state.fullAutoExteriorPending = phase;
      updateFullAutoUI();
      return;
    }
    state.fullAutoExteriorPending = null;
    startExteriorAmbience(phase);
    fullAutoLog(`🏟️ 会場の外の環境音を自動で「${EXTERIOR_PROFILES[phase] ? EXTERIOR_PROFILES[phase].label : phase}」に`);
    updateFullAutoUI();
  }
  // Turn every quality / live feature ON (skipping manual overrides)
  function applyFullAutoDefaults() {
    const man = state.fullAutoManual || {};
    if (!man.spatial) state.spatialAudioEnabled = true;
    if (!man.subHarm) state.subHarmEnabled = true;
    if (!man.earlyRef) state.earlyRefEnabled = true;
    if (!man.bassMono) state.bassMonoEnabled = true;
    if (!man.autoLevel) state.autoLevelEnabled = true;
    if (!man.songAuto) state.songAutoTuneEnabled = true;
    if (!man.chorus) state.chorusDetectEnabled = true;
    if (!man.afterglow) state.afterglowEnabled = true;
    if (!man.staging) state.liveStagingEnabled = true;
    if (!man.autoRelay) state.autoRelay = true;
    if (!man.crossfade) state.crossfadeEnabled = true;
    if (!man.lyrics) state.lyricsEnabled = true;
    if (!man.monitor) state.monitorEnabled = true;
    if (!man.personalEq) { state.personalEqEnabled = true; if (state.personalEqPreset === 'flat' || !state.personalEqPreset) state.personalEqPreset = 'auto'; }
    if (!man.bpmDj) state.bpmAutoDjEnabled = true;
    // 💥 迫力ブースト & 客席の空気感: フルオートでは既定でON（手動で固定した場合は尊重）
    if (!man.impact) { state.impactBoostEnabled = true; if (!IMPACT_TIERS || !IMPACT_TIERS[state.impactTier] || state.impactTier === 'natural') state.impactTier = 'strong'; }
    if (!man.ambience) state.ambienceEnabled = true;
    // 🌍 WORLD-CLASS ENGINE (2026-12-31): 9 engines default ON in full-auto (manual pins respected)
    if (!man.hiRes) state.hiResEnabled = true;
    if (!man.spatial3d) state.spatial3dEnabled = true;
    if (!man.deviceEq) state.deviceCorrectEnabled = true;
    if (!man.loudness) state.loudnessNormalizeEnabled = true;
    if (!man.outLimit) state.outputLimitAutoEnabled = true;
    if (!man.bassExt) state.bassExtEnabled = true;
    if (!man.linearPhase) state.linearPhaseEnabled = true;
    if (!man.genre) state.genreAutoEnabled = true;
    if (state.personalEqPreset === 'auto' && !man.personalEq) {
      state.personalEqBands = computeAutoPeqBands(state.currentTrack, fullAutoProfileFor(state.currentTrack));
    }
    try { updateLiveMaxUI(); } catch (_) {}
    try { updateLiveMaxFinalUI(); } catch (_) {}
    try { syncAcousticControlUI(); } catch (_) {}
    try { audioEngine.applyAcousticSettings(); } catch (_) {}
    try { audioEngine.publishDebugState(); } catch (_) {}
  }
  function setFullAutoEnabled(on) {
    state.fullAutoEnabled = !!on;
    if (on) {
      state.fullAutoStarted = false;
      state.fullAutoSensors = { head: 'pending', motion: 'pending', mic: 'pending' };
      applyFullAutoDefaults();
      if (state.currentTrack) applySongFullAuto(state.currentTrack, { reason: 'toggle' });
      detectOutputProfile('toggle');
      fullAutoTrySensors({ fromUserGesture: true });
      fullAutoLog('🤖 全部おまかせ（フルオート）ON — 曲ごとに自動で最適化します');
      showToast('🤖 全部おまかせ ON — 曲ごとにEQ・残響・繋ぎ・演出を自動で最適化します');
    } else {
      fullAutoLog('🤖 全部おまかせ（フルオート）OFF — いまの設定のまま手動で使えます');
      showToast('🤖 全部おまかせ OFF — いまの設定はそのまま。各ボタンで手動調整できます');
    }
    saveLiveMaxFinalPrefs();
    updateFullAutoUI();
    updateLiveMaxUI();
    updateLiveMaxFinalUI();
    audioEngine.publishDebugState();
  }
  function resetFullAutoManual() {
    state.fullAutoManual = {};
    state.fullAutoSensors = { head: 'pending', motion: 'pending', mic: 'pending' };
    state.fullAutoEnabled = true;
    state.fullAutoStarted = false;
    applyFullAutoDefaults();
    if (state.currentTrack) applySongFullAuto(state.currentTrack, { reason: 'reset' });
    detectOutputProfile('reset');
    fullAutoTrySensors({ fromUserGesture: true });
    saveLiveMaxFinalPrefs();
    showToast('🤖 すべて自動に戻しました — 曲ごとの最適化を再開します');
    updateFullAutoUI();
  }
  function fullAutoChip(label, on) {
    return `<span class="fa-chip${on ? ' on' : ''}">${escapeHtml(label)}</span>`;
  }
  function updateFullAutoUI() {
    const on = !!state.fullAutoEnabled;
    if (dom.faMasterBtn) {
      dom.faMasterBtn.classList.toggle('active', on);
      dom.faMasterBtn.setAttribute('aria-pressed', String(on));
      dom.faMasterBtn.textContent = `🤖 全部おまかせ（フルオート） ${on ? 'ON' : 'OFF'}`;
    }
    const card = dom.fullAutoCard;
    if (card) card.classList.toggle('fa-off', !on);
    const sa = state.songAuto || {};
    const tr = state.currentTrack;
    if (dom.faStatus) {
      if (!on) {
        dom.faStatus.textContent = '🤖 フルオート OFF — いまの設定のまま使えます。ONにすると曲ごとに自動で最適化します';
      } else if (!tr) {
        dom.faStatus.textContent = '🤖 フルオート ON — 曲を再生すると、その曲を解析してEQ・残響・繋ぎ・演出を自動設定します';
      } else if (!sa.ready) {
        dom.faStatus.textContent = `🤖 フルオート ON — 「${tr.trackName}」を再生中：いまは標準設定、解析が終わり次第この曲用に自動調整します`;
      } else {
        dom.faStatus.textContent = `🤖 フルオート ON — 「${tr.trackName}」に合わせて自動設定済み`;
      }
    }
    if (dom.faNowTrack) {
      dom.faNowTrack.textContent = tr
        ? `♪ ${tr.trackName}${tr.artistName ? ' / ' + tr.artistName : ''} — ${sa.ready ? 'この曲の自動設定を適用中' : '解析待ち（標準設定で再生中）'}`
        : '♪ まだ曲が再生されていません';
    }
    if (dom.faChips) {
      if (!on) {
        dom.faChips.innerHTML = '';
      } else {
        const chips = [];
        const eq = sa.eq || state.personalEqBands || [0, 0, 0, 0, 0];
        const man = state.fullAutoManual || {};
        const eqTxt = man.personalEq ? `手動（${state.personalEqPreset}）` : (sa.ready ? `低域 ${fmtAutoDb(eq[0])} / 中低 ${fmtAutoDb(eq[1])} / 中高 ${fmtAutoDb(eq[3])} / 高域 ${fmtAutoDb(eq[4])} dB` : '解析待ち');
        chips.push(fullAutoChip(`🎛️ EQ ${eqTxt}`, !man.personalEq));
        chips.push(fullAutoChip(`🌊 残響 ${state.reverbTrim > 0 ? '+' : ''}${Number(state.reverbTrim) || 0}%${man.reverbTrim ? '（手動）' : ''}`, !man.reverbTrim));
        chips.push(fullAutoChip(`🔗 クロスフェード ${state.crossfadeSec}秒${man.crossfadeSec ? '（手動）' : ''}`, !man.crossfadeSec));
        chips.push(fullAutoChip(`🥁 ${sa.bpm ? Math.round(sa.bpm) + ' BPM → 近いテンポへ' : 'BPM 解析待ち'}${state.bpmAutoDjEnabled ? '' : '（自動DJ OFF）'}`, !!state.bpmAutoDjEnabled));
        const ch = sa.chorus || { label: '標準' };
        chips.push(fullAutoChip(`🔥 サビ検知 ${ch.label}`, !!state.chorusDetectEnabled));
        chips.push(fullAutoChip(`💥 迫力ブースト ${state.impactBoostEnabled ? getImpactTier().icon + getImpactTier().label : 'OFF'}${man.impact ? '（手動）' : ''}`, !!state.impactBoostEnabled && state.impactTier !== 'natural'));
        chips.push(fullAutoChip(`🌊 客席の空気感 ${state.ambienceEnabled ? 'ON' : 'OFF'}${man.ambience ? '（手動）' : ''}`, !!state.ambienceEnabled));
        chips.push(fullAutoChip(`🔦 ペンライト ${man.penlight || state.penlightColor !== 'auto' ? '手動' : (sa.penlightColor || '自動')}`, !man.penlight && state.penlightColor === 'auto'));
        const profLabel = state.outputProfile === 'auto' ? '会場標準' : (OUTPUT_PROFILES[state.outputProfile] ? OUTPUT_PROFILES[state.outputProfile].label : state.outputProfile);
        chips.push(fullAutoChip(`🎧 出力 ${profLabel}${state.outputAuto && state.outputAuto.detected && state.outputAuto.detected !== 'auto' && state.outputProfile === state.outputAuto.detected ? '（自動判定）' : ''}`, true));
        const ly = state.lyricsLines ? state.lyricsLines.length : 0;
        chips.push(fullAutoChip(`🎤 歌詞 ${state.lyricsEnabled ? (ly ? ly + '行' : 'なし') : 'OFF'}`, !!state.lyricsEnabled && ly > 0));
        const extProf = EXTERIOR_PROFILES[state.exteriorAmbience];
        chips.push(fullAutoChip(`🏟️ 外の環境音 ${extProf ? extProf.label : 'OFF'}`, !!extProf));
        const hs = state.fullAutoSensors || {};
        const headTxt = state.headTrackEnabled
          ? (state.headState.active ? '追従中' : (state.headState.permission === 'no-events' ? 'OFF（センサー値が届かず）' : 'ON'))
          : (hs.head === 'skipped-phone' ? 'スピーカー出力のためOFF' : (hs.head === 'needs-gesture' ? '許可ボタンでON' : (hs.head === 'unsupported' ? '非対応' : 'OFF')));
        chips.push(fullAutoChip(`🧭 頭の向き ${headTxt}`, !!state.headTrackEnabled));
        const motTxt = state.motionPenlightEnabled ? 'ON' : (hs.motion === 'needs-gesture' ? '許可ボタンでON' : (hs.motion === 'unsupported' ? '画面ドラッグで代用' : 'OFF'));
        chips.push(fullAutoChip(`📱 ペンライト操作 ${motTxt}`, !!state.motionPenlightEnabled));
        const micTxt = state.micSingEnabled ? 'ON' : (hs.mic === 'prompt' ? '許可で自動ON' : (hs.mic === 'denied' ? '拒否' : (hs.mic === 'skipped-phone' ? 'スピーカー出力のためOFF' : (hs.mic === 'unsupported' ? '非対応' : 'OFF'))));
        chips.push(fullAutoChip(`🎤 マイク合唱 ${micTxt}`, !!state.micSingEnabled));
        dom.faChips.innerHTML = chips.join('');
      }
    }
    if (dom.faSensorBtn) {
      const hs = state.fullAutoSensors || {};
      const need = on && (hs.head === 'needs-gesture' || hs.motion === 'needs-gesture');
      dom.faSensorBtn.classList.toggle('hidden', !need);
    }
    if (dom.faMicBtn) {
      const hs = state.fullAutoSensors || {};
      dom.faMicBtn.classList.toggle('hidden', !(on && hs.mic === 'prompt'));
    }
    if (dom.faManualNote) {
      const keys = Object.keys(state.fullAutoManual || {}).filter((k) => state.fullAutoManual[k]);
      dom.faManualNote.textContent = keys.length
        ? `✋ 手動で固定中の項目が${keys.length}件あります（${keys.join(' / ')}）。「↺ 自動に戻す」で全部自動に戻せます`
        : (on ? '🤖 すべて自動 — 手動で変えた項目だけが固定されます' : '');
    }
  }

  // ---------------------------------------------------------------------
  // Init & bindings
  // ---------------------------------------------------------------------
  function initLiveMaxFinal() {
    state.lyricsOffsetSec = Number(state.lyricsOffsetSec) || 0;
    state.monitorEnabled = state.monitorEnabled !== false;
    loadLiveMaxFinalPrefs();
    loadLyricsMap();
    try { updateLyricsFetchUI(); } catch (_) {}
    try { updateLiveSourceUI(true); } catch (_) {}
    // best call-practice score
    try {
      const best = JSON.parse(localStorage.getItem('sonic_galaxy_call_practice_v1') || 'null');
      if (best && typeof best === 'object') state.callPractice.best = best;
    } catch (_) {}

    // 1) Crossfade + BPM DJ
    if (dom.lmCrossfadeBtn) dom.lmCrossfadeBtn.addEventListener('click', () => {
      state.crossfadeEnabled = !state.crossfadeEnabled;
      markFullAutoManual('crossfade');
      showToast(state.crossfadeEnabled
        ? `🔗 クロスフェード ON — 曲の終わり ${state.crossfadeSec}秒前から次の曲を重ねてシームレスに繋ぎます`
        : '🔗 クロスフェード OFF — 曲間は従来どおり（余韻・拍手演出はそのまま）');
      updateCrossfadeUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
    });
    if (dom.lmCrossfadeSec) dom.lmCrossfadeSec.addEventListener('input', () => {
      state.crossfadeSec = clamp(Math.round(Number(dom.lmCrossfadeSec.value) || 4), 1, 12);
      markFullAutoManual('crossfadeSec');
      updateCrossfadeUI();
      saveLiveMaxFinalPrefs();
    });
    if (dom.lmBpmDjBtn) dom.lmBpmDjBtn.addEventListener('click', () => {
      state.bpmAutoDjEnabled = !state.bpmAutoDjEnabled;
      markFullAutoManual('bpmDj');
      showToast(state.bpmAutoDjEnabled
        ? '🥁 BPM自動DJ ON — 今の曲とテンポが近い曲を探して次に繋ぎます（シャッフル・LIVEセトリ併用OK）'
        : '🥁 BPM自動DJ OFF — 曲順どおりに再生します');
      updateCrossfadeUI();
      updateBpmReadout();
      saveLiveMaxFinalPrefs();
      if (state.bpmAutoDjEnabled) {
        if (state.currentTrack) scheduleBpmAnalysis(state.currentTrack);
        prefetchBpmForQueue();
      }
    });

    // 2) Personal EQ + hearing
    if (dom.lmPeqBtn) dom.lmPeqBtn.addEventListener('click', () => {
      state.personalEqEnabled = !state.personalEqEnabled;
      markFullAutoManual('personalEq');
      showToast(state.personalEqEnabled ? '🎛️ パーソナルEQ ON' : '🎛️ パーソナルEQ OFF（会場標準のEQに戻します）');
      updatePeqUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
    });
    if (dom.peqPresetPills) dom.peqPresetPills.addEventListener('click', (e) => {
      const b = e.target.closest('[data-peq-preset]');
      if (b) applyPersonalEqPreset(b.dataset.peqPreset);
    });
    (dom.peqSliders || []).forEach((s, i) => {
      if (!s) return;
      s.addEventListener('input', () => {
        const v = clamp(Number(s.value) || 0, -10, 10);
        state.personalEqBands[i] = v;
        state.personalEqEnabled = true;
        state.personalEqPreset = 'custom';
        markFullAutoManual('personalEq');
        updatePeqUI();
        saveLiveMaxFinalPrefs();
        audioEngine.applyAcousticSettings();
      });
    });
    if (dom.peqResetBtn) dom.peqResetBtn.addEventListener('click', () => {
      state.personalEqBands = [0, 0, 0, 0, 0];
      state.personalEqPreset = 'flat';
      markFullAutoManual('personalEq');
      updatePeqUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
      showToast('🎛️ パーソナルEQをフラットに戻しました');
    });
    if (dom.lmHearingBtn) dom.lmHearingBtn.addEventListener('click', () => {
      state.hearingEnabled = !state.hearingEnabled;
      showToast(state.hearingEnabled ? '👂 ヒアリング補正 ON' : '👂 ヒアリング補正 OFF');
      updatePeqUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
    });
    if (dom.hearingTestBtn) dom.hearingTestBtn.addEventListener('click', startHearingTest);
    if (dom.hearingResetBtn) dom.hearingResetBtn.addEventListener('click', resetHearing);

    // 3) Head tracking
    if (dom.lmHeadTrackBtn) dom.lmHeadTrackBtn.addEventListener('click', () => {
      markFullAutoManual('headTrack');
      if (state.headTrackEnabled) disableHeadTrack(); else enableHeadTrack();
      updateLiveMaxFinalUI();
    });

    // 4) Lyrics
    if (dom.lmLyricsBtn) dom.lmLyricsBtn.addEventListener('click', () => {
      state.lyricsEnabled = !state.lyricsEnabled;
      markFullAutoManual('lyrics');
      showToast(state.lyricsEnabled ? '🎤 歌詞リアルタイム表示 ON' : '🎤 歌詞リアルタイム表示 OFF');
      updateCrossfadeUI();
      if (state.lyricsEnabled && state.currentTrack) prepareLyricsForTrack(state.currentTrack);
      saveLiveMaxFinalPrefs();
    });
    if (dom.lyricsLoadBtn && dom.lyricsFileInput) {
      dom.lyricsLoadBtn.addEventListener('click', () => { dom.lyricsFileInput.value = ''; dom.lyricsFileInput.click(); });
      dom.lyricsFileInput.addEventListener('change', () => {
        const f = dom.lyricsFileInput.files && dom.lyricsFileInput.files[0];
        if (f) loadLyricsFromFile(f);
      });
    }
    if (dom.lyricsClearBtn) dom.lyricsClearBtn.addEventListener('click', clearLyricsForCurrent);
    if (dom.lyricsAutoBtn) dom.lyricsAutoBtn.addEventListener('click', () => {
      state.lyricsAutoFetch = !state.lyricsAutoFetch;
      showToast(state.lyricsAutoFetch
        ? '🌐 歌詞の自動取得 ON — 再生するとLRCLIBから自動で取得します'
        : '🌐 歌詞の自動取得 OFF — 手動の「🔄 歌詞を再取得」だけ使います');
      saveLiveMaxFinalPrefs();
      updateLyricsFetchUI();
      const tr = state.currentTrack;
      if (state.lyricsAutoFetch && tr && !(state.lyricsMap[tr.id] && state.lyricsMap[tr.id].lrc)) {
        try { (state.lyricsNoAuto || (state.lyricsNoAuto = new Set())).delete(tr.id); } catch (_) {}
        try { Promise.resolve(tryAutoFetchLyrics(tr, { force: true })).catch(() => {}); } catch (_) {}
      }
      audioEngine.publishDebugState();
    });
    if (dom.lyricsRefetchBtn) dom.lyricsRefetchBtn.addEventListener('click', () => {
      const tr = state.currentTrack;
      if (!tr) { showToast('再生中の曲がありません'); return; }
      try { (state.lyricsNoAuto || (state.lyricsNoAuto = new Set())).delete(tr.id); } catch (_) {}
      showToast('🔄 歌詞を再検索しています…');
      Promise.resolve(fetchLyricsOnline(tr, { manual: true, force: true })).catch(() => {});
    });
    if (dom.lyricsWrongBtn) dom.lyricsWrongBtn.addEventListener('click', () => {
      Promise.resolve(cycleLyricsCandidate()).catch(() => {});
    });
    const shiftLyrics = (delta) => {
      state.lyricsOffsetSec = clamp((Number(state.lyricsOffsetSec) || 0) + delta, -10, 10);
      if (dom.lyricsOffsetVal) dom.lyricsOffsetVal.textContent = `${state.lyricsOffsetSec > 0 ? '+' : ''}${state.lyricsOffsetSec.toFixed(1)}s`;
    };
    if (dom.lyricsOffsetMinus) dom.lyricsOffsetMinus.addEventListener('click', () => shiftLyrics(-0.5));
    if (dom.lyricsOffsetPlus) dom.lyricsOffsetPlus.addEventListener('click', () => shiftLyrics(0.5));

    // 5) BPM readout refresh when queue changes is handled in playTrack

    // 6) Call practice
    if (dom.lmCallPracticeBtn) dom.lmCallPracticeBtn.addEventListener('click', openCallPractice);
    if (dom.cpCloseBtn) dom.cpCloseBtn.addEventListener('click', closeCallPractice);
    if (dom.cpStartBtn) dom.cpStartBtn.addEventListener('click', startCallPractice);
    if (dom.cpHitBtn) dom.cpHitBtn.addEventListener('click', callPracticeHit);
    if (dom.cpModeCall) dom.cpModeCall.addEventListener('click', () => { state.callPractice.mode = 'call'; updateCallPracticeUI(); });
    if (dom.cpModeEncore) dom.cpModeEncore.addEventListener('click', () => { state.callPractice.mode = 'encore'; updateCallPracticeUI(); });
    if (dom.cpBpmRange) dom.cpBpmRange.addEventListener('input', () => {
      state.callPractice.bpm = clamp(Math.round(Number(dom.cpBpmRange.value) || 128), 60, 200);
      updateCallPracticeUI();
    });
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && state.callPractice.active && state.callPractice.running && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) {
        e.preventDefault();
        callPracticeHit();
      }
    });
    if (dom.callPracticeOverlay) {
      dom.callPracticeOverlay.addEventListener('click', (e) => {
        if (e.target === dom.callPracticeOverlay) closeCallPractice();
      });
    }

    // 7) Exterior ambience
    if (dom.lmExteriorBtn) dom.lmExteriorBtn.addEventListener('click', () => {
      markFullAutoManual('exterior');
      if (state.exteriorAmbience === 'off') {
        startExteriorAmbience('entrance');
        showToast('🏟️ 会場の外の環境音 ON — 開場前のエントランスの空気を再現（下のボタンで物販・退場後にも切替）');
      } else {
        stopExteriorAmbience();
        showToast('🏟️ 会場の外の環境音 OFF');
      }
    });
    if (dom.lmExtPhasePills) dom.lmExtPhasePills.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ext-phase]');
      if (!b) return;
      const ph = b.dataset.extPhase;
      markFullAutoManual('exterior');
      if (ph === 'off') { stopExteriorAmbience(); showToast('🏟️ 会場の外の環境音 OFF'); return; }
      startExteriorAmbience(ph);
      showToast(`🏟️ ${EXTERIOR_PROFILES[ph].label} の環境音に切り替えました`);
    });
    if (dom.lmExtVolume) dom.lmExtVolume.addEventListener('input', () => {
      state.exteriorState.volume = clamp((Number(dom.lmExtVolume.value) || 50) / 100, 0, 1);
      if (dom.lmExtVolumeVal) dom.lmExtVolumeVal.textContent = `${Math.round(state.exteriorState.volume * 100)}%`;
      if (state.exteriorState.active && state.exteriorState.nodes && state.exteriorState.nodes.gain) {
        try {
          const ctx = audioEngine.sfxCtx || audioEngine.ctx;
          const prof = EXTERIOR_PROFILES[state.exteriorState.phase];
          if (ctx && prof) {
            const target = prof.gain * state.exteriorState.volume * (state.isPlaying ? 0.6 : 1);
            state.exteriorState.nodes.gain.gain.setTargetAtTime(Math.max(0.0001, target * (1 - prof.lfoDepth)), ctx.currentTime, 0.1);
          }
        } catch (_) {}
      }
      saveLiveMaxFinalPrefs();
    });

    // Extras
    if (dom.lmOutputProfilePills) dom.lmOutputProfilePills.addEventListener('click', (e) => {
      const b = e.target.closest('[data-output-profile]');
      if (!b) return;
      const key = b.dataset.outputProfile;
      if (!(key in OUTPUT_PROFILES)) return;
      state.outputProfile = key;
      state.outputAuto = Object.assign({}, state.outputAuto || {}, { manual: true, at: Date.now() });
      markFullAutoManual('outputProfile');
      updateOutputProfileUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
      const label = key === 'auto' ? '会場標準（補正なし）' : OUTPUT_PROFILES[key].label;
      // 🚗 car profile also switches to the car impact tier (and restores the previous tier when leaving it)
      try {
        if (key === 'car' && getImpactTierKey() !== 'car') {
          state._tierBeforeCar = getImpactTierKey();
          setImpactTier('car', { silent: true });
        } else if (key !== 'car' && getImpactTierKey() === 'car') {
          const back = (state._tierBeforeCar && IMPACT_TIERS[state._tierBeforeCar] && state._tierBeforeCar !== 'car') ? state._tierBeforeCar : 'strong';
          setImpactTier(back, { silent: true });
          state._tierBeforeCar = null;
        }
      } catch (_) {}
      try { updateImpactUI(); } catch (_) {}
      try { updateOutputProfileUI(); } catch (_) {}
      showToast(`🎧 出力プロファイル：${label} に合わせて低域・定位・残響を補正しました`);
    });
    if (dom.lmReverbTrim) dom.lmReverbTrim.addEventListener('input', () => {
      state.reverbTrim = clamp(Math.round(Number(dom.lmReverbTrim.value) || 0), -40, 40);
      markFullAutoManual('reverbTrim');
      updateReverbTrimUI();
      saveLiveMaxFinalPrefs();
      audioEngine.applyAcousticSettings();
    });
    // 🎙️ LIVE音源モード / オリジナル⇄LIVE切替 (2026-12-29)
    if (dom.liveSourceModePills) dom.liveSourceModePills.addEventListener('click', (e) => {
      const b = e.target.closest('[data-live-source-mode]');
      if (!b) return;
      const m = b.dataset.liveSourceMode;
      if (m !== 'auto' && m !== 'on' && m !== 'off') return;
      state.liveSourceMode = m;
      saveLiveSourcePrefs();
      updateLiveSourceUI(true);
      try { audioEngine.applyAcousticSettings(); } catch (_) {}
      try { if (state.currentTrack) applySongFullAuto(state.currentTrack, { reason: 'liveSource' }); } catch (_) {}
      try { syncPlayerUI(); } catch (_) {}
      showToast(m === 'auto' ? '🎙️ LIVE音源：自動判定にしました' : m === 'on' ? '🎙️ LIVE音源：すべての曲をLIVE録音として扱います（残響控えめ）' : '💿 通常音源：LIVE音源判定をオフにしました');
    });
    if (dom.liveSourceTrackBtn) dom.liveSourceTrackBtn.addEventListener('click', () => {
      const t = state.currentTrack;
      if (!t) { showToast('曲を再生してから切り替えてください'); return; }
      const cur = isLiveSourceTrack(t);
      const flag = (state.liveSourceFlags || {})[t.id];
      if (cur) {
        // Currently live → manual "studio" override, unless it is already a manual "live" flag → clear it
        if (flag === 'live') delete state.liveSourceFlags[t.id];
        else state.liveSourceFlags[t.id] = 'studio';
        showToast(`💿 「${t.trackName}」を通常音源として扱います（会場の残響・演出を通常どおり）`);
      } else {
        state.liveSourceFlags[t.id] = 'live';
        showToast(`🎙️ 「${t.trackName}」をLIVE音源として扱います（残響を控えめ・自動歓声なし）`);
      }
      saveLiveSourcePrefs();
      updateLiveSourceUI(true);
      try { audioEngine.applyAcousticSettings(); } catch (_) {}
      try { applySongFullAuto(t, { reason: 'liveSource' }); } catch (_) {}
      try { syncPlayerUI(); } catch (_) {}
    });
    if (dom.versionSwitchBtn) dom.versionSwitchBtn.addEventListener('click', () => {
      const t = state.currentTrack;
      if (!t) return;
      switchTrackVersion(t);
    });
    if (dom.livePairSetBtn) dom.livePairSetBtn.addEventListener('click', () => {
      const t = state.currentTrack;
      if (!t) { showToast('曲を再生してからペア設定してください'); return; }
      const otherId = dom.livePairSelect ? dom.livePairSelect.value : '';
      if (!otherId || otherId === t.id) { showToast('ペアにする別バージョンの曲を選んでください'); return; }
      state.versionLinks[t.id] = otherId;
      state.versionLinks[otherId] = t.id;
      saveLiveSourcePrefs();
      updateLiveSourceUI(true);
      try { audioEngine.publishDebugState(); } catch (_) {}
      showToast('🔗 オリジナル⇄LIVEの別バージョンとしてペア設定しました');
    });
    if (dom.livePairClearBtn) dom.livePairClearBtn.addEventListener('click', () => {
      const t = state.currentTrack;
      if (!t) return;
      const otherId = (state.versionLinks || {})[t.id];
      if (otherId) delete state.versionLinks[otherId];
      delete state.versionLinks[t.id];
      saveLiveSourcePrefs();
      updateLiveSourceUI(true);
      try { audioEngine.publishDebugState(); } catch (_) {}
      showToast('🔗 手動ペア設定を解除しました（自動ペア検出に戻ります）');
    });
    if (dom.lmMonitorToggleBtn) dom.lmMonitorToggleBtn.addEventListener('click', () => {
      state.monitorEnabled = !(state.monitorEnabled !== false);
      markFullAutoManual('monitor');
      updateCrossfadeUI();
      if (state.monitorEnabled) updateSoundMonitorUI();
      else if (dom.lmMonitorReadout) dom.lmMonitorReadout.textContent = '📊 サウンドモニター OFF';
    });

    // Sound monitor ticker (lightweight; DOM updates only while the LIVE tab is visible)
    setInterval(() => {
      if (state.activeTab !== 'live' || state.isDocumentHidden) return;
      if (state.monitorEnabled === false) return;
      try { updateSoundMonitorUI(); } catch (_) {}
    }, 700);

    // 🤖 曲別フルオート (2026-12-29): master switch, reset, one-tap sensor / mic permission, output device changes
    if (dom.faMasterBtn) dom.faMasterBtn.addEventListener('click', () => setFullAutoEnabled(!state.fullAutoEnabled));
    if (dom.faResetManualBtn) dom.faResetManualBtn.addEventListener('click', () => resetFullAutoManual());
    if (dom.faSensorBtn) dom.faSensorBtn.addEventListener('click', () => {
      state.fullAutoManual = state.fullAutoManual || {};
      delete state.fullAutoManual.headTrack;
      delete state.fullAutoManual.motion;
      state.fullAutoSensors.head = 'pending';
      state.fullAutoSensors.motion = 'pending';
      fullAutoTrySensors({ fromUserGesture: true });
      updateFullAutoUI();
      if (state.headTrackEnabled || state.motionPenlightEnabled) showToast('🤖 センサーを許可して自動ONにしました（頭の向き連動・ペンライト操作）');
    });
    if (dom.faMicBtn) dom.faMicBtn.addEventListener('click', () => {
      state.fullAutoManual = state.fullAutoManual || {};
      delete state.fullAutoManual.mic;
      state.fullAutoSensors.mic = 'pending';
      updateFullAutoUI();
      toggleMicSing({ auto: true });
    });
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
        navigator.mediaDevices.addEventListener('devicechange', () => {
          try { detectOutputProfile('devicechange'); } catch (_) {}
          try { detectDeviceProfile(); } catch (_) {}
        });
      }
    } catch (_) {}
    try { detectDeviceProfile(); } catch (_) {}
    // The first real tap anywhere unlocks audio → start a pending pre-show ambience shortly after
    // (a short delay avoids a blip when that very tap was the Play button — playTrack cancels it)
    document.addEventListener('pointerdown', () => {
      if (!state.fullAutoEnabled) return;
      if (state.fullAutoExteriorPending && !state.fullAutoExteriorTimer && !state.isPlaying && (state.exteriorAmbience || 'off') === 'off' && !(state.fullAutoManual || {}).exterior) {
        const ph = state.fullAutoExteriorPending;
        // Unlock the SFX audio context inside this gesture so the ambience can start a moment later
        try { audioEngine.ensureSfxContext(); } catch (_) {}
        state.fullAutoExteriorTimer = setTimeout(() => {
          state.fullAutoExteriorTimer = null;
          if (!state.fullAutoEnabled || state.isPlaying || (state.exteriorAmbience || 'off') !== 'off' || (state.fullAutoManual || {}).exterior) return;
          state.fullAutoExteriorPending = null;
          fullAutoExteriorForPhase(ph);
        }, 450);
      }
    }, { passive: true, capture: true });

    // Start in full-auto: every quality / live feature ON (manual pins are respected)
    if (state.fullAutoEnabled) {
      applyFullAutoDefaults();
      if (state.currentTrack) applySongFullAuto(state.currentTrack, { reason: 'init' });
      detectOutputProfile('init');
      fullAutoTrySensors({ fromUserGesture: false });
    } else {
      updateFullAutoUI();
    }

    try { initImpactBoost(); } catch (_) {}
    updateLiveMaxFinalUI();
    audioEngine.applyAcousticSettings();
  }

  syncAcousticControlUI();
  audioEngine.applyAcousticSettings();
  initDualPenlightControls();
  setupLiveMaxControls();
  initLiveMaxFinal();
  loadTickets();
  loadTicketStubs();
  ensureRenderLoop();
  // Local Audio Library bindings (device files → IndexedDB → full-length playback)
  if (dom.localImportFilesBtn && dom.localFileInput) {
    dom.localImportFilesBtn.addEventListener('click', () => {
      state.pendingLocalReselectId = null;
      dom.localFileInput.value = '';
      dom.localFileInput.click();
    });
  }
  if (dom.localImportFolderBtn && dom.localFolderInput) {
    dom.localImportFolderBtn.addEventListener('click', () => {
      state.pendingLocalReselectId = null;
      dom.localFolderInput.value = '';
      dom.localFolderInput.click();
    });
  }
  if (dom.localFileInput) {
    dom.localFileInput.addEventListener('change', () => handleLocalFileInputChange(dom.localFileInput));
  }
  if (dom.localFolderInput) {
    dom.localFolderInput.addEventListener('change', () => handleLocalFileInputChange(dom.localFolderInput));
  }
  if (dom.localLibraryList) {
    dom.localLibraryList.addEventListener('click', (e) => {
      const playBtn = e.target.closest('[data-local-play]');
      const addBtn = e.target.closest('[data-local-add]');
      const delBtn = e.target.closest('[data-local-del]');
      if (delBtn) {
        deleteLocalTrack(delBtn.dataset.localDel);
        return;
      }
      if (addBtn) {
        const t = state.localLibrary.find((x) => x.id === addBtn.dataset.localAdd);
        if (t) addLocalTracksToQueue([t]);
        return;
      }
      const row = e.target.closest('[data-local-id]');
      const id = playBtn ? playBtn.dataset.localPlay : (row ? row.dataset.localId : '');
      if (!id) return;
      const t = state.localLibrary.find((x) => x.id === id);
      if (!t) return;
      if (!t.previewUrl) {
        requestLocalReselect(t.id);
        return;
      }
      // Tapping ▶ on a local song should play through the local library, not dead-end after one song.
      // If the current queue is not already a local run (2+ local tracks), rebuild the queue from the
      // whole local library and start at the tapped track so playback continues automatically.
      const localInQueue = state.liveQueue.filter((x) => x && x.source === 'local_file').length;
      if (localInQueue < 2 && state.localLibrary.length > 1) {
        addLocalTracksToQueue(state.localLibrary, { replace: true, title: `📂 ローカル音源ライブセトリ (${state.localLibrary.length}曲)` });
      } else if (!state.liveQueue.some((x) => x.id === t.id)) {
        addLocalTracksToQueue([t], { replace: state.liveQueue.length === 0 });
      }
      const qIdx = state.liveQueue.findIndex((x) => x.id === t.id);
      if (qIdx >= 0) state.liveQueueIndex = qIdx;
      playTrack(t, { fromQueue: true });
    });
  }
  if (dom.localLibraryFilterInput) {
    dom.localLibraryFilterInput.addEventListener('input', () => {
      state.localLibraryFilter = dom.localLibraryFilterInput.value || '';
      renderLocalLibrary();
    });
    dom.localLibraryFilterInput.addEventListener('search', () => {
      state.localLibraryFilter = dom.localLibraryFilterInput.value || '';
      renderLocalLibrary();
    });
  }
  const visibleLocalTracks = () => (String(state.localLibraryFilter || '').trim()
    ? searchLocalTracks(state.localLibraryFilter)
    : state.localLibrary);
  if (dom.localAddAllToQueueBtn) dom.localAddAllToQueueBtn.addEventListener('click', () => {
    const list = visibleLocalTracks();
    if (!list.length) return;
    addLocalTracksToQueue(list);
  });
  if (dom.localPlayAllBtn) dom.localPlayAllBtn.addEventListener('click', () => {
    const list = visibleLocalTracks();
    if (!list.length) return;
    addLocalTracksToQueue(list, { replace: true, title: `📂 ローカル音源ライブセトリ (${list.length}曲)` });
    switchTab('live');
    playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
  });
  if (dom.localShuffleAllBtn) dom.localShuffleAllBtn.addEventListener('click', () => {
    const list = state.localLibrary.slice();
    if (!list.length) return;
    playListShuffled(list, `🔀 ローカル全曲シャッフル (${list.length}曲)`);
  });
  if (dom.localShuffleFilteredBtn) dom.localShuffleFilteredBtn.addEventListener('click', () => {
    const query = String(state.localLibraryFilter || '').trim();
    const list = query ? searchLocalTracks(query, state.localLibrary) : state.localLibrary.slice();
    if (!list.length) {
      showToast('🔍 絞り込み結果に一致するローカル音源がありません');
      return;
    }
    playListShuffled(list, `🔀 絞り込み「${query}」シャッフル (${list.length}曲)`);
  });
  if (dom.localConstellationBtn) dom.localConstellationBtn.addEventListener('click', startLocalConstellationMedley);
  if (dom.localGalaxyBtn) dom.localGalaxyBtn.addEventListener('click', showLocalLibraryOnGalaxy);
  if (dom.localClearLibraryBtn) {
    dom.localClearLibraryBtn.addEventListener('click', () => {
      if (!state.localLibrary.length) return;
      if (window.confirm('ローカルライブラリの全曲を削除しますか？（端末の元ファイルは消えません）')) clearLocalLibrary();
    });
  }
  if (dom.localPersistBtn) {
    dom.localPersistBtn.addEventListener('click', async () => {
      const ok = await requestStoragePersistence();
      refreshStorageEstimate();
      showToast(ok ? '🔒 永続保存を有効にしました（自動削除の対象外になります）' : '🔒 永続保存はブラウザの判断で許可されませんでした（ホーム画面に追加して使うと許可されやすくなります）');
    });
  }
  if (dom.localExportBackupBtn) dom.localExportBackupBtn.addEventListener('click', exportLocalLibraryBackup);
  if (dom.localImportBackupBtn && dom.localBackupInput) {
    dom.localImportBackupBtn.addEventListener('click', () => { dom.localBackupInput.value = ''; dom.localBackupInput.click(); });
  }
  if (dom.localBackupInput) {
    dom.localBackupInput.addEventListener('change', () => {
      const f = dom.localBackupInput.files && dom.localBackupInput.files[0];
      dom.localBackupInput.value = '';
      if (f) importLocalLibraryBackup(f);
    });
  }
  if (dom.localRetrySaveBtn) dom.localRetrySaveBtn.addEventListener('click', retryPendingLocalSaves);
  if (dom.localDismissWarningBtn) {
    dom.localDismissWarningBtn.addEventListener('click', () => {
      if (dom.localQuotaWarning) dom.localQuotaWarning.classList.add('hidden');
      showToast('メタデータのみ保存しました。本体は「要再選択」から再リンクできます');
    });
  }
  // ============================================================================
  // 🆕 2026-12-30 後半: ボーカル優先度 / 会場A/B聴き比べ / 自作セットリスト / 体感バイブ
  // ============================================================================
  const VOCAL_PRIORITY_LABELS = ['控えめ', '標準', '強め', '最強'];
  function vocalPriorityLevel() { return clamp(Math.round(Number(state.vocalPriority) || 0), 0, 3); }
  function vocalPriorityLabelText(lvl) {
    const L = clamp(Math.round(Number(lvl) || 0), 0, 3);
    return `${VOCAL_PRIORITY_LABELS[L]}（声 ${['−45%','標準','+28%','+55%'][L]}・濁り ${['−40%','標準','+20%','+40%'][L]}）`;
  }
  function syncVocalPriorityUI(previewLvl) {
    const lvl = vocalPriorityLevel();
    const r = document.getElementById('vocalPriorityRange');
    const v = document.getElementById('vocalPriorityValue');
    const shown = (previewLvl === undefined || previewLvl === null) ? lvl : clamp(Math.round(Number(previewLvl) || 0), 0, 3);
    if (r && previewLvl === undefined && Number(r.value) !== lvl) r.value = String(lvl);
    if (v) v.textContent = vocalPriorityLabelText(shown);
    const box = document.getElementById('vocalPriorityBlock');
    if (box) box.dataset.level = String(shown);
  }
  function setVocalPriority(lvl, silent = false) {
    state.vocalPriority = clamp(Math.round(Number(lvl) || 0), 0, 3);
    try { localStorage.setItem(VOCAL_PRIORITY_KEY, String(state.vocalPriority)); } catch (_) {}
    syncVocalPriorityUI();
    try { audioEngine.applyAcousticSettings(); } catch (_) {}
    try { audioEngine.publishDebugState(); } catch (_) {}
    if (!silent) { vibrate(10); showToast(`🎤 ボーカル優先度：${VOCAL_PRIORITY_LABELS[vocalPriorityLevel()]}`); }
  }

  // ---- 🔊 PAシステム（スピーカー）レイヤー (2026-12-30): 会場とは別に PA の性格を選ぶ・聴き比べる ----
  function paName(key) { const p = PA_SYSTEMS[key] || PA_SYSTEMS.venue; return p.name; }
  function savePaSystem() { try { localStorage.setItem(PA_SYSTEM_KEY, state.paSystem); } catch (_) {} }
  function paAltKey() {
    const cur = state.paSystem;
    return (state.paPrev && state.paPrev !== cur && PA_SYSTEMS[state.paPrev]) ? state.paPrev
      : (PA_SYSTEM_ORDER.find((k) => k !== cur) || 'venue');
  }
  function renderPaSystemUI() {
    const cur = PA_SYSTEMS[state.paSystem] ? state.paSystem : 'venue';
    const grid = document.getElementById('paSystemGrid');
    if (grid) {
      grid.innerHTML = PA_SYSTEM_ORDER.map((k) => {
        const p = PA_SYSTEMS[k];
        const on = k === cur;
        return `<button type="button" class="pa-btn${on ? ' active' : ''}" data-pa="${k}" role="radio" aria-checked="${on ? 'true' : 'false'}"><span class="p-icon">${p.icon}</span><span class="p-name">${escapeHtml(p.name)}</span><span class="p-sub">${escapeHtml(p.sub || '')}</span></button>`;
      }).join('');
    }
    const now = document.getElementById('paNowLabel');
    if (now) now.textContent = `現在：${paName(cur)}`;
    const spec = document.getElementById('paSystemSpec');
    const p = PA_SYSTEMS[cur] || PA_SYSTEMS.venue;
    if (spec) {
      const d = p.dsp || {};
      const keys = Object.keys(d);
      const dspTxt = keys.length ? keys.map((k) => `${k} ${d[k] > 0 ? '+' : ''}${d[k]}`).join(' / ') : '追加補正なし';
      const src = (p.sources || []).map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${escapeHtml(s.label)}</a>`).join('');
      spec.innerHTML = `<div class="pa-desc"><b>${escapeHtml(p.brand || '')}</b> — ${escapeHtml(p.desc || '')}</div>`
        + `<div style="margin-top:4px"><b>公開仕様:</b> ${escapeHtml(p.facts || '')}</div>`
        + `<div style="margin-top:4px"><b>モデル:</b> ${escapeHtml(p.modelNote || '')}</div>`
        + `<div class="pa-dsp" style="margin-top:4px">DSP: ${escapeHtml(dspTxt)}</div>`
        + (src ? `<div class="pa-src">${src}</div>` : '');
    }
    const flip = document.getElementById('paABFlipBtn');
    if (flip) flip.textContent = `🔁 ${paName(paAltKey())} と即切替`;
  }
  function setPaSystem(key, silent = false) {
    if (!PA_SYSTEMS[key]) return;
    const prev = state.paSystem;
    if (prev && prev !== key) state.paPrev = prev;
    state.paSystem = key;
    savePaSystem();
    if (state.dspBypass && !silent) state.dspBypass = false;
    try { audioEngine.applyAcousticSettings(); } catch (_) {}
    try { audioEngine.publishDebugState(); } catch (_) {}
    renderPaSystemUI();
    try { syncAcousticControlUI(); } catch (_) {}
    if (!silent) { vibrate(12); showToast(`🔊 PAシステム：${PA_SYSTEMS[key].name}`); }
  }
  function initPaSystem() {
    const grid = document.getElementById('paSystemGrid');
    if (grid) grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pa]');
      if (b) setPaSystem(b.dataset.pa, false);
    });
    const flip = document.getElementById('paABFlipBtn');
    if (flip) flip.addEventListener('click', () => setPaSystem(paAltKey(), false));
    renderPaSystemUI();
  }

  // ---- 🔁 会場聴き比べ（A/B即切替）: 再生を止めずに同じ位置のまま会場だけを切り替える ----
  function venueShortName(key) {
    const v = VENUES[resolveVenueKey(key)];
    return v ? (v.shortName || v.name || key) : key;
  }
  function saveVenueAB() { try { localStorage.setItem(VENUE_AB_KEY, JSON.stringify(state.venueAB)); } catch (_) {} }
  function syncVenueABUI() {
    const ab = state.venueAB || (state.venueAB = { a: DEFAULT_VENUE_KEY, b: 'elbphilharmonie', active: 'a' });
    const sa = document.getElementById('venueASlot'), sb = document.getElementById('venueBSlot');
    if (sa) { sa.textContent = `A：${venueShortName(ab.a)}`; sa.classList.toggle('active', state.venue === resolveVenueKey(ab.a)); }
    if (sb) { sb.textContent = `B：${venueShortName(ab.b)}`; sb.classList.toggle('active', state.venue === resolveVenueKey(ab.b)); }
    const sela = document.getElementById('venueASelect'), selb = document.getElementById('venueBSelect');
    if (sela && sela.value !== resolveVenueKey(ab.a)) sela.value = resolveVenueKey(ab.a);
    if (selb && selb.value !== resolveVenueKey(ab.b)) selb.value = resolveVenueKey(ab.b);
    const flip = document.getElementById('venueABFlipBtn');
    if (flip) {
      const cur = state.venue;
      const other = cur === resolveVenueKey(ab.a) ? resolveVenueKey(ab.b) : resolveVenueKey(ab.a);
      flip.textContent = `🔁 ${venueShortName(other)} へ即切替`;
      flip.dataset.next = other;
    }
    const note = document.getElementById('venueABNow');
    if (note) note.textContent = `いま鳴っているのは ${venueShortName(state.venue)}（再生位置はそのまま）`;
  }
  function abSwitchTo(key, which) {
    const k = resolveVenueKey(key);
    if (!VENUES[k]) return;
    state.venueAB.active = which || (k === resolveVenueKey(state.venueAB.a) ? 'a' : 'b');
    saveVenueAB();
    setVenueMode(k, false);
    syncVenueABUI();
  }
  function initVenueAB() {
    const sela = document.getElementById('venueASelect'), selb = document.getElementById('venueBSelect');
    const opts = Object.keys(VENUES).map((k) => `<option value="${k}">${escapeHtml(venueShortName(k))}</option>`).join('');
    if (sela) { sela.innerHTML = opts; sela.value = resolveVenueKey(state.venueAB.a); }
    if (selb) { selb.innerHTML = opts; selb.value = resolveVenueKey(state.venueAB.b); }
    if (sela) sela.addEventListener('change', () => { state.venueAB.a = resolveVenueKey(sela.value); saveVenueAB(); syncVenueABUI(); showToast(`A ＝ ${venueShortName(state.venueAB.a)}`); });
    if (selb) selb.addEventListener('change', () => { state.venueAB.b = resolveVenueKey(selb.value); saveVenueAB(); syncVenueABUI(); showToast(`B ＝ ${venueShortName(state.venueAB.b)}`); });
    const sa = document.getElementById('venueASlot'), sb = document.getElementById('venueBSlot'), flip = document.getElementById('venueABFlipBtn');
    if (sa) sa.addEventListener('click', () => abSwitchTo(state.venueAB.a, 'a'));
    if (sb) sb.addEventListener('click', () => abSwitchTo(state.venueAB.b, 'b'));
    if (flip) flip.addEventListener('click', () => {
      const cur = state.venue;
      const target = cur === resolveVenueKey(state.venueAB.a) ? state.venueAB.b : state.venueAB.a;
      abSwitchTo(target, target === state.venueAB.a ? 'a' : 'b');
    });
    const grid = document.getElementById('venuePresetGrid');
    if (grid) grid.addEventListener('click', () => setTimeout(syncVenueABUI, 30));
    syncVenueABUI();
  }

  // ---- 🎤 セットリスト作成モード（自分だけのLIVE） ----
  function sbToItem(t) {
    return {
      id: t.id, source: t.source || 'local_file',
      trackName: t.trackName || t.title || '曲', artistName: t.artistName || t.artist || '',
      collectionName: t.collectionName || t.album || '', durationMs: t.durationMs || 0,
      previewUrl: (t.source && t.source !== 'local_file') ? (t.previewUrl || '') : '',
      section: t.section || 'MAIN'
    };
  }
  function sbHydrate(it) {
    const lib = (state.localLibrary || []).find((t) => t && t.id === it.id);
    if (lib) return Object.assign({}, lib, { section: it.section || 'MAIN' });
    const q = (state.liveQueue || []).find((t) => t && t.id === it.id);
    if (q) return Object.assign({}, q, { section: it.section || 'MAIN' });
    return Object.assign({}, it, { previewUrl: it.previewUrl || '', section: it.section || 'MAIN' });
  }
  function sbEncoreCountNow() { return clamp(Math.round(Number(state.sbEncoreCount) || 0), 0, 3); }
  function renderSbDraft() {
    const box = document.getElementById('sbItems');
    if (!box) return;
    const draft = state.sbDraft || [];
    if (!draft.length) {
      box.innerHTML = '<div class="sb-empty">まだ曲がありません。上の「追加する曲」から選んで「＋ 追加」を押してください（ローカル音源ライブラリと、いまのLIVEセトリの曲から選べます）。</div>';
    } else {
      const enc = Math.min(sbEncoreCountNow(), draft.length);
      box.innerHTML = draft.map((it, i) => {
        const isEnc = enc > 0 && i >= draft.length - enc;
        return `<div class="sb-item${isEnc ? ' is-encore' : ''}" data-i="${i}">` +
          `<span class="sb-num">${isEnc ? 'ENC' : (i + 1)}</span>` +
          `<span class="sb-t">${escapeHtml(it.trackName || '曲')}<small>${escapeHtml(it.artistName || '')}</small></span>` +
          `<span class="sb-btns">` +
          `<button type="button" class="sb-mini" data-sb="up" data-i="${i}" title="上へ">↑</button>` +
          `<button type="button" class="sb-mini" data-sb="down" data-i="${i}" title="下へ">↓</button>` +
          `<button type="button" class="sb-mini sb-del" data-sb="del" data-i="${i}" title="削除">✕</button>` +
          `</span></div>`;
      }).join('');
    }
    const meta = document.getElementById('sbMeta');
    if (meta) meta.textContent = draft.length ? `${draft.length}曲 ／ うちアンコール ${Math.min(sbEncoreCountNow(), draft.length)}曲` : '0曲';
  }
  function sbFillAddSelect() {
    const sel = document.getElementById('sbAddSelect');
    if (!sel) return;
    const lib = (state.localLibrary || []);
    const q = (state.liveQueue || []);
    const inDraft = new Set((state.sbDraft || []).map((t) => t.id));
    let html = '';
    if (lib.length) {
      html += '<optgroup label="🎵 ローカル音源ライブラリ">' + lib.filter((t) => !inDraft.has(t.id))
        .map((t) => `<option value="L:${escapeHtml(String(t.id))}">${escapeHtml(t.trackName || '曲')}${t.artistName ? ' — ' + escapeHtml(t.artistName) : ''}</option>`).join('') + '</optgroup>';
    }
    if (q.length) {
      html += '<optgroup label="🎤 いまのLIVEセトリ">' + q.filter((t) => !inDraft.has(t.id))
        .map((t) => `<option value="Q:${escapeHtml(String(t.id))}">${escapeHtml(t.trackName || t.title || '曲')}${(t.artistName || t.artist) ? ' — ' + escapeHtml(t.artistName || t.artist) : ''}</option>`).join('') + '</optgroup>';
    }
    if (!html) html = '<option value="">（追加できる曲がありません）</option>';
    const prev = sel.value;
    sel.innerHTML = html;
    if (prev && Array.from(sel.options).some((o) => o.value === prev)) sel.value = prev;
  }
  function sbAddSelected() {
    const sel = document.getElementById('sbAddSelect');
    if (!sel || !sel.value) { showToast('追加する曲を選んでください'); return; }
    const [kind, ...rest] = sel.value.split(':');
    const id = rest.join(':');
    const src = kind === 'L' ? (state.localLibrary || []) : (state.liveQueue || []);
    const t = src.find((x) => x && String(x.id) === id);
    if (!t) return;
    if ((state.sbDraft || []).some((x) => String(x.id) === id)) { showToast('その曲はもうセトリに入っています'); return; }
    state.sbDraft.push(sbToItem(t));
    renderSbDraft(); sbFillAddSelect();
    vibrate(8);
  }
  function sbRenderSaved() {
    const box = document.getElementById('sbSaved');
    if (!box) return;
    const list = state.customSetlists || [];
    if (!list.length) { box.innerHTML = '<div class="sb-empty">保存したセトリはまだありません。</div>'; return; }
    box.innerHTML = list.map((s) => `<div class="sb-saved-row" data-id="${escapeHtml(String(s.id))}">` +
      `<span class="sb-saved-t">${escapeHtml(s.name || '無題のセトリ')}<small>${(s.items || []).length}曲・${escapeHtml(s.createdLabel || '')}</small></span>` +
      `<span class="sb-btns">` +
      `<button type="button" class="sb-mini sb-open" data-sb2="open" data-id="${escapeHtml(String(s.id))}" title="読み込む">読込</button>` +
      `<button type="button" class="sb-mini sb-go" data-sb2="play" data-id="${escapeHtml(String(s.id))}" title="開演">▶開演</button>` +
      `<button type="button" class="sb-mini sb-del" data-sb2="del" data-id="${escapeHtml(String(s.id))}" title="削除">✕</button>` +
      `</span></div>`).join('');
  }
  function sbSave() {
    const nameEl = document.getElementById('sbNameInput');
    const name = (nameEl && nameEl.value.trim()) || `マイセトリ ${new Date().toLocaleDateString('ja-JP')}`;
    if (!(state.sbDraft || []).length) { showToast('曲を追加してから保存してください'); return; }
    const item = {
      id: `sb_${Date.now().toString(36)}`, name,
      items: state.sbDraft.map((t) => Object.assign({}, t)),
      encoreCount: sbEncoreCountNow(),
      createdLabel: new Date().toLocaleDateString('ja-JP')
    };
    state.customSetlists = [item, ...(state.customSetlists || [])].slice(0, 30);
    try { localStorage.setItem(CUSTOM_SETLISTS_KEY, JSON.stringify(state.customSetlists)); } catch (_) {}
    sbRenderSaved();
    vibrate(12);
    showToast(`💾 「${name}」を保存しました（${item.items.length}曲）`);
  }
  function sbPlayDraft(draft, name, encoreCount) {
    if (!draft || !draft.length) { showToast('曲を追加してください'); return; }
    const enc = clamp(Math.round(Number(encoreCount) || 0), 0, Math.min(3, draft.length));
    const q = draft.map((it, i) => {
      const t = sbHydrate(it);
      t.section = (enc > 0 && i >= draft.length - enc) ? 'ENCORE' : 'MAIN';
      return t;
    });
    try { if (state.shuffleEnabled && typeof disableShuffle === 'function') disableShuffle({ silent: true }); } catch (_) {}
    state.liveQueue = q;
    state.liveQueueTitle = name || 'マイセットリスト';
    state.liveQueueIndex = -1;
    state.liveStagingEnabled = true;
    state.setlistModeActive = true;
    state.setlistModeName = state.liveQueueTitle;
    try { localStorage.setItem(LIVE_STAGING_KEY, '1'); } catch (_) {}
    try { if (typeof renderLiveQueue === 'function') renderLiveQueue(); } catch (_) {}
    try { if (typeof syncLiveExperienceUI === 'function') syncLiveExperienceUI(); } catch (_) {}
    vibrate([20, 60, 20]);
    showToast(`🎬 「${state.liveQueueTitle}」開演！（全${q.length}曲・アンコール${enc}曲）`);
    const first = q[0];
    if (typeof playTrack === 'function') playTrack(first, { fromQueue: true });
  }
  function initSetlistBuilder() {
    const addBtn = document.getElementById('sbAddBtn');
    const box = document.getElementById('sbItems');
    const saved = document.getElementById('sbSaved');
    const startBtn = document.getElementById('sbStartBtn');
    const saveBtn = document.getElementById('sbSaveBtn');
    const encSel = document.getElementById('sbEncoreCount');
    if (encSel) { encSel.value = String(sbEncoreCountNow()); encSel.addEventListener('change', () => { state.sbEncoreCount = clamp(Number(encSel.value) || 0, 0, 3); renderSbDraft(); }); }
    if (addBtn) addBtn.addEventListener('click', sbAddSelected);
    if (box) box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sb]');
      if (!b) return;
      const i = Number(b.dataset.i); const act = b.dataset.sb;
      const d = state.sbDraft;
      if (!d || !d[i]) return;
      if (act === 'del') d.splice(i, 1);
      else if (act === 'up' && i > 0) { const t = d[i]; d[i] = d[i - 1]; d[i - 1] = t; }
      else if (act === 'down' && i < d.length - 1) { const t = d[i]; d[i] = d[i + 1]; d[i + 1] = t; }
      renderSbDraft(); sbFillAddSelect(); vibrate(8);
    });
    if (saved) saved.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sb2]');
      if (!b) return;
      const s = (state.customSetlists || []).find((x) => String(x.id) === b.dataset.id);
      if (!s) return;
      const act = b.dataset.sb2;
      if (act === 'del') {
        state.customSetlists = state.customSetlists.filter((x) => String(x.id) !== b.dataset.id);
        try { localStorage.setItem(CUSTOM_SETLISTS_KEY, JSON.stringify(state.customSetlists)); } catch (_) {}
        sbRenderSaved(); showToast('セトリを削除しました');
      } else if (act === 'open') {
        state.sbDraft = (s.items || []).map((t) => Object.assign({}, t));
        state.sbEncoreCount = clamp(Number(s.encoreCount) || 0, 0, 3);
        if (encSel) encSel.value = String(state.sbEncoreCount);
        const nameEl = document.getElementById('sbNameInput'); if (nameEl) nameEl.value = s.name || '';
        renderSbDraft(); sbFillAddSelect(); showToast(`📖 「${s.name}」を読み込みました`);
      } else if (act === 'play') {
        sbPlayDraft(s.items || [], s.name, s.encoreCount);
      }
    });
    if (startBtn) startBtn.addEventListener('click', () => {
      const nameEl = document.getElementById('sbNameInput');
      sbPlayDraft(state.sbDraft, (nameEl && nameEl.value.trim()) || 'マイセットリスト', sbEncoreCountNow());
    });
    if (saveBtn) saveBtn.addEventListener('click', sbSave);
    renderSbDraft(); sbFillAddSelect(); sbRenderSaved();
    // ライブラリやLIVEセトリが変わったら追加候補を作り直す
    setInterval(() => { try { if (!document.hidden) sbFillAddSelect(); } catch (_) {} }, 4000);
  }

  // ---- 📳 体感バイブ（強さ3段階・対応端末で自動ON） ----
  function hapticStrengthMul() { return [0.7, 1.0, 1.35][clamp(Math.round(Number(state.hapticStrength) || 2), 1, 3) - 1]; }
  function syncHapticStrengthUI() {
    const box = document.getElementById('hapticStrengthPills');
    if (!box) return;
    box.querySelectorAll('[data-haptic-strength]').forEach((b) => {
      const on = Number(b.dataset.hapticStrength) === clamp(Math.round(Number(state.hapticStrength) || 2), 1, 3);
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
    });
  }
  function setHapticStrength(v) {
    state.hapticStrength = clamp(Math.round(Number(v) || 2), 1, 3);
    try { localStorage.setItem(HAPTIC_STRENGTH_KEY, String(state.hapticStrength)); } catch (_) {}
    syncHapticStrengthUI();
    vibrate([16, 40, 16]);
    showToast(`📳 体感バイブの強さ：${['弱め', '標準', '強め'][state.hapticStrength - 1]}`);
  }
  function initHapticExtras() {
    const box = document.getElementById('hapticStrengthPills');
    if (box) box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-haptic-strength]');
      if (b) setHapticStrength(b.dataset.hapticStrength);
    });
    syncHapticStrengthUI();
    // 対応端末（Vibration API あり）で、まだ一度も設定していない場合は自動でONにする
    const supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
    let saved = null;
    try { saved = localStorage.getItem(BASS_HAPTICS_KEY); } catch (_) {}
    const autoOn = () => {
      if (!supported) return;
      if (saved !== null) return;
      if (state.bassHapticsEnabled) return;
      state.bassHapticsEnabled = true;
      try { localStorage.setItem(BASS_HAPTICS_KEY, '1'); } catch (_) {}
      try { if (typeof syncLiveExperienceUI === 'function') syncLiveExperienceUI(); } catch (_) {}
      vibrate([18, 50, 18]);
      showToast('📳 体感バイブを自動ON（低音キックに合わせて振動／ボタンでOFF可）');
    };
    if (supported && saved === null) {
      window.addEventListener('pointerdown', autoOn, { once: true });
      window.addEventListener('keydown', autoOn, { once: true });
    }
  }

  function initExtraFeatures2026_12_30() {
    const vpRange = document.getElementById('vocalPriorityRange');
    if (vpRange) {
      vpRange.value = String(vocalPriorityLevel());
      // ドラッグ中はラベルだけ先に追従（値はchangeで確定。inputでr.valueを書き戻さない）
      vpRange.addEventListener('input', () => syncVocalPriorityUI(vpRange.value));
      vpRange.addEventListener('change', () => setVocalPriority(vpRange.value));
    }
    syncVocalPriorityUI();
    initVenueAB();
    try { initPaSystem(); } catch (_) {}
    initSetlistBuilder();
    initHapticExtras();
    initCleanModeUI();
  }

  bindSeekBar(dom.stageProgressBar);
  bindSeekBar(dom.miniProgressBar);
  try { initExtraFeatures2026_12_30(); } catch (err) { console.warn('extra features init', err); }
  initLocalLibrary();
  loadUniverse('allstar');
})();
