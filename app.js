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

  const VENUES = {
    tokyo_dome: {
      name: '🏟️ 東京ドーム',
      shortName: '東京ドーム',
      isRealVenue: true,
      desc: '二重空気膜屋根・公称容積約124万m³の大空間。1991年論文の満員時計算推計（500Hz約3秒）を参照した3帯域・鏡像反射モデル（仮定値を含む）',
      evidenceFacts: '公式容積約1,240,000m³（純音響容積との区別は未公表）。最高部は地上56.190m／グラウンド面61.690m（均一天井高ではない）。屋根はフッ素樹脂被覆ガラス繊維の二重空気膜（内幕0.35mm・外膜0.8mm）、壁面・リングビームに吸音処理。日建設計1991年論文：500Hz空席時実測5.6秒、空席実測からの56,000人収容時計算推計約3秒（満員実測ではない）。',
      modelNote: '現在の改修後実測・低/高帯域の満員RT60・舞台→各席実測距離・精密断面は未公表。アプリ内では仮定の代理ジオメトリ（幅170×奥行170×平均高46m相当）とモデルRT60（低3.7s／中3.0s／高1.9s）を使用。',
      sources: [
        { label: '東京ドーム公式 (構造)', url: 'https://www.tokyo-dome.co.jp/dome/about?lang=en' },
        { label: '東京ドーム公式 (高さ)', url: 'https://www.tokyo-dome.co.jp/business/event-space/dome' },
        { label: '日建設計 1991論文 (PDF)', url: 'https://www.jstage.jst.go.jp/article/souonseigyo1977/15/3/15_3_142/_pdf' },
        { label: '日建連 建築資料 (PDF)', url: 'https://www.nikkenren.com/kenchiku/pdf/430/0430.pdf' }
      ],
      irProfile: 'tokyo_dome',
      rt60Model: { low: 3.7, mid: 3.0, high: 1.9 },
      proxyGeometry: {
        width: 170,
        depth: 170,
        height: 46,
        source: [0, 22, 6],
        seats: {
          front: [0, 44, 1.5],
          center: [0, 82, 2.0],
          back: [0, 134, 18.0]
        },
        wallRefl: 0.56,
        ceilRefl: 0.44,
        rearRefl: 0.50,
        floorRefl: 0.34,
        earlyGain: 0.46,
        lateBalance: [1.18, 1.0, 0.64]
      },
      wet: 0.46,
      dry: 0.85,
      wetLpFreq: 5800,
      subGain: 4.8,
      bodyGain: 1.2,
      vocalGain: -0.4,
      highGain: -1.2,
      airFreq: 13200,
      slapSec: 0.12,
      slapGain: 0.04,
      warmDrive: 0.14,
      warmMix: 0.14,
      ambience: 'dome'
    },
    vantelin_dome: {
      name: '🏟️ バンテリンドーム ナゴヤ',
      shortName: 'バンテリンドーム',
      isRealVenue: true,
      desc: '公式アリーナ容積170万m³・天井最高64.3mの単層ラチス屋根ドーム。公開RT60未確認のため建築規模に基づく3帯域・鏡像モデル（仮定値）',
      evidenceFacts: '公式アリーナ容積1,700,000m³（フィールド＋スタンド）、天井最高64.3m（外部地上高66.9m）、屋根外径230m・ラチス径183.6m・内側径約190m。鋼管の単層ラチス屋根（中央は二重ガラス）、天井・壁に吸音材、スタンド手すり壁に傾斜を設置。',
      modelNote: '公開一次資料で条件付き実測RT60・材種別吸音率・舞台→各席距離は未確認。アプリ内では大容積（170万m³）と吸音処理を踏まえた仮定代理ジオメトリ（幅190×奥行190×平均高48m相当）とモデルRT60（低3.9s／中3.2s／高2.1s）を使用。',
      sources: [
        { label: 'バンテリンドーム公式 (概要)', url: 'https://www.nagoya-dome.co.jp/aboutus/gaiyo.php' },
        { label: 'バンテリンドーム公式 (屋根構造)', url: 'https://www.nagoya-dome.co.jp/aboutus/zatsugaku/page2.php' }
      ],
      irProfile: 'vantelin_dome',
      rt60Model: { low: 3.9, mid: 3.2, high: 2.1 },
      proxyGeometry: {
        width: 190,
        depth: 190,
        height: 48,
        source: [0, 24, 6],
        seats: {
          front: [0, 48, 1.5],
          center: [0, 92, 2.0],
          back: [0, 148, 20.0]
        },
        wallRefl: 0.54,
        ceilRefl: 0.52,
        rearRefl: 0.48,
        floorRefl: 0.34,
        earlyGain: 0.48,
        lateBalance: [1.14, 1.0, 0.78]
      },
      wet: 0.50,
      dry: 0.82,
      wetLpFreq: 7600,
      subGain: 4.4,
      bodyGain: 0.7,
      vocalGain: 0.4,
      highGain: 1.2,
      airFreq: 14800,
      slapSec: 0.14,
      slapGain: 0.06,
      warmDrive: 0.10,
      warmMix: 0.10,
      ambience: 'dome'
    },
    ariake_arena: {
      name: '🎤 有明アリーナ',
      shortName: '有明アリーナ',
      isRealVenue: true,
      desc: 'メインアリーナ床約76×54m・高さ約23m。木材＋グラスウール吸音・ALC遮音天井の建築仕様に基づくアリーナ仮定モデル',
      evidenceFacts: '公式施設案内：メインアリーナ床面積約4,100m²（長辺約76m×短辺約54m）、高さ約23m。整形床面・四方観客席で、屋根トラス下部・壁面に木材を採用。屋根はALC＋吸音グラスウール＋複数層金属屋根・遮音天井。',
      modelNote: '竣工建物の満席/空席RT60・純室内容積・舞台→客席距離は未確認（独立した学生設計シミュレーションのT30 2.15–2.24秒は実在建物の値として採用していません）。アプリ内では代理ジオメトリ（幅76×奥行92×平均高23m相当）とモデルRT60（低1.75s／中1.45s／高1.05s）を仮定。',
      sources: [
        { label: '有明アリーナ利用案内 (PDF)', url: 'https://reserve.ariake-arena.tokyo/%E5%88%A9%E7%94%A8%E6%A1%88%E5%86%85%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6.pdf' },
        { label: '久米設計 プロジェクト', url: 'https://www.kumesekkei.co.jp/project/0127.html' },
        { label: '東京都 建築論文 (PDF)', url: 'https://www.zaimu.metro.tokyo.lg.jp/documents/d/zaimu/R3_ronbun09' }
      ],
      irProfile: 'ariake_arena',
      rt60Model: { low: 1.75, mid: 1.45, high: 1.05 },
      proxyGeometry: {
        width: 76,
        depth: 92,
        height: 23,
        source: [0, 12, 4.5],
        seats: {
          front: [0, 24, 1.5],
          center: [0, 46, 2.0],
          back: [0, 74, 11.0]
        },
        wallRefl: 0.44,
        ceilRefl: 0.38,
        rearRefl: 0.40,
        floorRefl: 0.30,
        earlyGain: 0.40,
        lateBalance: [1.02, 1.0, 0.76]
      },
      wet: 0.29,
      dry: 0.94,
      wetLpFreq: 7800,
      subGain: 2.8,
      bodyGain: -0.7,
      vocalGain: 2.2,
      highGain: 1.6,
      airFreq: 17200,
      slapSec: 0.055,
      slapGain: 0.02,
      warmDrive: 0.12,
      warmMix: 0.12,
      ambience: 'arena'
    },
    k_arena: {
      name: '💎 Kアリーナ横浜',
      shortName: 'Kアリーナ横浜',
      isRealVenue: true,
      desc: '20,033席エンドステージ扇形・天井トラス内吸音パネル＋200超ディレイPA構成を踏まえた音楽専用アリーナ仮定モデル',
      evidenceFacts: '公式：地上9階・建物高さ約45m（室内天井高ではない）・20,033席。建築家資料：全席がステージを向くエンドステージ型扇形、天井トラス内に吸音パネル。音響施工資料：照明グリッド高さ25m（天井高ではない）、常設PAは200台超のスピーカーと複数ディレイリング。',
      modelNote: '満席実測RT60・純室内容積・内側天井高・舞台→客席実測距離は未確認。アプリ内では音楽専用PA＋吸音構成を想定した仮定代理ジオメトリ（幅84×奥行82×高28m相当）とタイトなモデルRT60（低1.25s／中1.05s／高0.82s）を使用。',
      sources: [
        { label: 'Kアリーナ公式 (フロア)', url: 'https://k-arena.com/floor/' },
        { label: '梓設計 実績', url: 'https://www.azusasekkei.co.jp/work/view/683' },
        { label: 'ヤマハサウンドシステム', url: 'https://www.yamaha-ss.co.jp/halls-in-japan/kanagawa-k-arena.html' },
        { label: 'L-Acoustics 導入資料', url: 'https://www.l-acoustics.com/press-releases/yokohamas-brand-new-k-arena-receives-l-acoustics-k-series-treatment/' }
      ],
      irProfile: 'k_arena',
      rt60Model: { low: 1.25, mid: 1.05, high: 0.82 },
      proxyGeometry: {
        width: 84,
        depth: 82,
        height: 28,
        source: [0, 10, 5.0],
        seats: {
          front: [0, 20, 1.5],
          center: [0, 42, 4.0],
          back: [0, 68, 15.0]
        },
        wallRefl: 0.36,
        ceilRefl: 0.30,
        rearRefl: 0.32,
        floorRefl: 0.28,
        earlyGain: 0.34,
        lateBalance: [0.96, 1.0, 0.88]
      },
      wet: 0.21,
      dry: 0.98,
      wetLpFreq: 10200,
      subGain: 4.0,
      bodyGain: -1.2,
      vocalGain: 3.0,
      highGain: 2.6,
      airFreq: 19000,
      slapSec: 0.038,
      slapGain: 0.012,
      warmDrive: 0.14,
      warmMix: 0.12,
      ambience: 'k_arena'
    },
    budokan: {
      name: '🏯 日本武道館',
      shortName: '日本武道館',
      isRealVenue: true,
      desc: '八角形構造・2020年改修で天井形状維持とヒノキ壁を復活。1970年創建時空席記録と改修吸音を踏まえたコンパクト仮定モデル',
      evidenceFacts: '設計者資料：八角形平面（視線が40m以内で均等になる構成※音楽舞台→客席の実測距離ではない）。2020年改修でも天井形状を維持しヒノキ壁イメージを復活。2025年学術論文が1970年原典を引用：創建時・1階・空席時で125Hz 3.98秒／4kHz 2.33秒、1977–79年の音響改良後に全帯域で低下。',
      modelNote: '純室内容積・客席天井高（建物最高高42mは天井高ではない）・現在の満席RT60・舞台→各席実測距離は未確認。アプリ内では改修後の吸音と八角形近接感を想定した仮定代理ジオメトリ（幅68×奥行68×平均高24m相当）とモデルRT60（低2.15s／中1.65s／高1.15s）を使用。',
      sources: [
        { label: '山田守建築事務所 (2020改修)', url: 'https://www.yamada-mamoru.co.jp/projects/%E6%97%A5%E6%9C%AC%E6%AD%A6%E9%81%93%E9%A4%A8%E6%9C%AC%E9%A4%A8%E6%94%B9%E4%BF%AE/' },
        { label: '立教大学紀要 2025 (PDF)', url: 'https://rikkyo.repo.nii.ac.jp/record/2001908/files/AA12328221_18_10.pdf' }
      ],
      irProfile: 'budokan',
      rt60Model: { low: 2.15, mid: 1.65, high: 1.15 },
      proxyGeometry: {
        width: 68,
        depth: 68,
        height: 24,
        source: [0, 12, 3.5],
        seats: {
          front: [0, 22, 1.5],
          center: [0, 36, 3.0],
          back: [0, 56, 12.0]
        },
        wallRefl: 0.56,
        ceilRefl: 0.48,
        rearRefl: 0.52,
        floorRefl: 0.34,
        earlyGain: 0.50,
        lateBalance: [1.14, 1.05, 0.72]
      },
      wet: 0.33,
      dry: 0.92,
      wetLpFreq: 6400,
      subGain: 3.4,
      bodyGain: 2.2,
      vocalGain: 2.4,
      highGain: 0.6,
      airFreq: 14800,
      slapSec: 0.046,
      slapGain: 0.05,
      warmDrive: 0.24,
      warmMix: 0.22,
      ambience: 'budokan'
    },
    livehouse: {
      name: '🎸 ライブハウス',
      shortName: 'ライブハウス',
      isRealVenue: false,
      desc: '【仮想サウンドデザイン】至近距離のタイトなキック音圧・アナログPAサチュレーション・濃い小空間ルーム反射',
      evidenceFacts: '実在の特定会場ではなく、中規模ライブハウスをイメージした創作サウンドデザインです。',
      modelNote: '仮想代理ジオメトリ（幅16×奥行24×高6m）とモデルRT60（低0.88s／中0.70s／高0.48s）による音響演出。',
      sources: [],
      irProfile: 'livehouse',
      rt60Model: { low: 0.88, mid: 0.70, high: 0.48 },
      proxyGeometry: {
        width: 16,
        depth: 24,
        height: 6,
        source: [0, 3, 2.0],
        seats: {
          front: [0, 6, 1.6],
          center: [0, 12, 1.6],
          back: [0, 20, 1.8]
        },
        wallRefl: 0.58,
        ceilRefl: 0.48,
        rearRefl: 0.52,
        floorRefl: 0.36,
        earlyGain: 0.56,
        lateBalance: [1.10, 1.0, 0.70]
      },
      wet: 0.24,
      dry: 0.98,
      wetLpFreq: 6000,
      subGain: 4.8,
      bodyGain: 2.2,
      vocalGain: 2.8,
      highGain: 0.8,
      airFreq: 15000,
      slapSec: 0.030,
      slapGain: 0.05,
      warmDrive: 0.50,
      warmMix: 0.34,
      ambience: 'livehouse'
    },
    fes: {
      name: '🎪 野外フェス',
      shortName: '野外フェス',
      isRealVenue: false,
      desc: '【仮想サウンドデザイン】開放的な野外PA重低音・抜けの良いエアリー高域・遠方構造物からのスラップバックエコー',
      evidenceFacts: '実在の特定会場ではなく、屋外フェス会場をイメージした創作サウンドデザインです。',
      modelNote: '屋外開放を想定した仮想反射（遠方反射＋低密度モデルRT60：低1.25s／中1.05s／高0.70s）とスラップバックエコー。',
      sources: [],
      irProfile: 'fes',
      rt60Model: { low: 1.25, mid: 1.05, high: 0.70 },
      proxyGeometry: {
        width: 140,
        depth: 160,
        height: 80,
        source: [0, 14, 7.0],
        seats: {
          front: [0, 30, 1.6],
          center: [0, 68, 1.6],
          back: [0, 118, 2.5]
        },
        wallRefl: 0.18,
        ceilRefl: 0.04,
        rearRefl: 0.24,
        floorRefl: 0.26,
        earlyGain: 0.28,
        lateBalance: [0.92, 0.85, 0.65]
      },
      wet: 0.17,
      dry: 0.96,
      wetLpFreq: 9400,
      subGain: 4.2,
      bodyGain: -1.2,
      vocalGain: 1.8,
      highGain: 3.4,
      airFreq: 19200,
      slapSec: 0.155,
      slapGain: 0.16,
      warmDrive: 0.20,
      warmMix: 0.18,
      ambience: 'fes'
    },
    drive: {
      name: '🚗 深夜ドライブ',
      shortName: '深夜ドライブ',
      isRealVenue: false,
      desc: '【仮想サウンドデザイン】タイトな車内キャビン初期反射・深みある車載サブウーファー重低音・親密な温もり',
      evidenceFacts: '実在の特定会場ではなく、深夜の車内オーディオ空間をイメージした創作サウンドデザインです。',
      modelNote: '仮想キャビン寸法（幅1.8×奥行3.0×高1.3m）と短いモデルRT60（低0.42s／中0.32s／高0.22s）による音響演出。',
      sources: [],
      irProfile: 'drive',
      rt60Model: { low: 0.42, mid: 0.32, high: 0.22 },
      proxyGeometry: {
        width: 1.8,
        depth: 3.0,
        height: 1.3,
        source: [0, 0.4, 0.7],
        seats: {
          front: [-0.35, 1.2, 0.95],
          center: [0.0, 1.5, 0.95],
          back: [0.25, 2.2, 0.95]
        },
        wallRefl: 0.56,
        ceilRefl: 0.42,
        rearRefl: 0.50,
        floorRefl: 0.30,
        earlyGain: 0.62,
        lateBalance: [1.15, 0.95, 0.55]
      },
      wet: 0.19,
      dry: 0.96,
      wetLpFreq: 4800,
      subGain: 6.2,
      bodyGain: 1.8,
      vocalGain: 1.4,
      highGain: -1.8,
      airFreq: 13400,
      slapSec: 0.018,
      slapGain: 0.04,
      warmDrive: 0.26,
      warmMix: 0.22,
      ambience: 'drive'
    }
  };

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
    }
  };

  // Full-Concert (~20-song) LIVE Setlist Presets (Main Set 17 + ENCORE 3)
  const LIVE_SETLIST_PRESETS = {
    yuuri: {
      title: '優里 フルアリーナ・イメージセトリ (20曲)',
      artist: '優里',
      venue: 'ariake_arena',
      main: [
        'ピーターパン', 'インフィニティ', '飛行船', 'シャッター', '夏音',
        'かごめ', 'レオ', 'かくれんぼ', '桜晴', 'ミズキリ',
        'クリスマスイブ', 'メリーゴーランド', '恋人じゃなくなった日', 'アストロノーツ',
        'ドライフラワー', 'ベテルギウス', 'ヒーローの居ない街'
      ],
      encore: ['ビリミリオン', 'カーテンコール', 'うぉ']
    },
    nogizaka: {
      title: '乃木坂46 東京ドーム・イメージセトリ (20曲)',
      artist: '乃木坂46',
      venue: 'tokyo_dome',
      main: [
        'ガールズルール', '太陽ノック', '夏のFree&Easy', '裸足でSummer', 'ジコチューで行こう!',
        'おいでシャンプー', '制服のマネキン', 'インフルエンサー', '逃げ水', 'いつかできるから今日できる',
        'きっかけ', '君の名は希望', 'サヨナラの意味', 'シンクロニシティ', '帰り道は遠回りしたくなる',
        'Sing Out!', 'おひとりさま天国'
      ],
      encore: ['Monopoly', 'チートデイ', '乃木坂の詩']
    },
    novelbright: {
      title: 'Novelbright 武道館フルライブ・イメージセトリ (20曲)',
      artist: 'Novelbright',
      venue: 'budokan',
      main: [
        '開幕宣言', 'Sunny drop', ' seeker', 'Count on me', 'フェアリーテール',
        '愛とか恋とか', '雪の音', '夢花火', 'また明日', 'ツキミソウ',
        'ふたつの影', '夜空に咲く花', 'ハミングバード', '青春旗',
        'Awesome Life', '拝啓、親愛なる君へ', 'Walking with you'
      ].map((s) => s.trim()),
      encore: ['アイビー', 'Cantabile', 'Morning Light']
    },
    mrs: {
      title: 'Mrs. GREEN APPLE Kアリーナ・イメージセトリ (20曲)',
      artist: 'Mrs. GREEN APPLE',
      venue: 'k_arena',
      main: [
        'ダンスホール', '青と夏', 'ロマンチシズム', 'WanteD! WanteD!', 'StaRt',
        'インフェルノ', 'ライラック', 'コロンブス', 'Magic', 'ANTENNA',
        '点描の唄', 'Soranji', '春愁', 'ナハトムジーク', 'Dear',
        'ビターバカンス', 'ケセラセラ'
      ],
      encore: ['私は最強', '僕のこと', 'familie']
    },
    yoasobi: {
      title: 'YOASOBI 東京ドーム・イメージセトリ (20曲)',
      artist: 'YOASOBI',
      venue: 'tokyo_dome',
      main: [
        '祝福', '夜に駆ける', '三原色', 'セブンティーン', 'ハルジオン',
        'もう少しだけ', 'たぶん', 'ハルカ', '優しい彗星', 'アンコール',
        'ツバメ', 'ラブレター', '大正浪漫', '怪物', '勇者',
        'Biri-Biri', '群青'
      ],
      encore: ['アイドル', 'UNDEAD', 'アドベンチャー']
    },
    yonezu: {
      title: '米津玄師 バンテリンドーム・イメージセトリ (20曲)',
      artist: '米津玄師',
      venue: 'vantelin_dome',
      main: [
        'RED OUT', '感電', 'LOSER', 'ピースサイン', '春雷',
        'アイネクライネ', 'メトロノーム', '灰色と青', 'Flamingo', '馬と鹿',
        'パプリカ', 'Pale Blue', 'M八七', '地球儀', 'LADY',
        'Lemon', 'KICK BACK'
      ],
      encore: ['さよーならまたいつか!', '毎日', 'がらくた']
    },
    oor: {
      title: 'ONE OK ROCK 東京ドーム・イメージセトリ (20曲)',
      artist: 'ONE OK ROCK',
      venue: 'tokyo_dome',
      main: [
        'Save Yourself', 'Taking Off', 'Deeper Deeper', 'Clock Strikes', 'Mighty Long Fall',
        'Cry out', 'Renegades', 'Neon', 'Vandalize', 'Heartache',
        'Wherever you are', 'Be the light', 'C.h.a.o.s.m.y.t.h.', 'Make It Out Alive',
        'Stand Out Fit In', 'The Beginning', 'We are'
      ],
      encore: ['Delusion:All', 'Wasted Nights', '完全感覚Dreamer']
    },
    taylor: {
      title: 'Taylor Swift 東京ドーム ERAS・イメージセトリ (20曲)',
      artist: 'Taylor Swift',
      venue: 'tokyo_dome',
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
    venue: 'tokyo_dome',
    seatPosition: 'center', // 'front' | 'center' | 'back'
    dspBypass: false, // true = clean flat direct bypass (A/B comparison)
    ambienceEnabled: false,
    penlightColor: 'auto',
    autoRelay: true,
    liveQueue: [],
    liveQueueTitle: '銀河のおすすめセットリスト',
    liveQueueIndex: -1,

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
    seatPositionGroup: $('seatPositionGroup'),
    acousticMetricsReadout: $('acousticMetricsReadout'),
    ambienceToggleBtn: $('ambienceToggleBtn'),
    ambienceToggleLabel: $('ambienceToggleLabel'),
    ambienceDesc: $('ambienceDesc'),
    penlightSwatches: $('penlightSwatches'),
    liveQueueTitle: $('liveQueueTitle'),
    liveQueueSubtitle: $('liveQueueSubtitle'),
    liveQueueList: $('liveQueueList'),
    saveCurrentQueueBtn: $('saveCurrentQueueBtn'),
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

    // Tickets
    mintNowTicketBtn: $('mintNowTicketBtn'),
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
      if (navigator.vibrate) navigator.vibrate(ms);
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
    return Math.max(min, Math.min(max, v));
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
  const pendingYtMatchPromises = new Map();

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

  function prefetchUpcomingYtTracks(list, startIndex, count = 2) {
    if (!Array.isArray(list) || !list.length) return;
    let scheduled = 0;
    for (let step = 1; step <= Math.min(list.length - 1, 6) && scheduled < count; step++) {
      const idx = (startIndex + step) % list.length;
      const t = list[idx];
      if (t && t.source === 'yt_favorites' && !t.previewUrl && t.itunesMatchState === 'idle') {
        scheduled += 1;
        lazyResolveYtTrackPreview(t).then(() => {
          if (state.activeTab === 'live') renderLiveQueue();
        }).catch(() => {});
      }
    }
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
      this.useFallback = false;
      this.liveFftConfirmed = false;
      this.lastRealFftPeak = 0;
      this.lastRealFftSum = 0;
      this.currentUrl = '';

      this.bindEvents(this.audio, false);
      this.bindEvents(this.fallbackAudio, true);
      this.installMobileUnlock();
      this.publishDebugState();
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

    bindEvents(el, isFallback) {
      el.addEventListener('timeupdate', () => {
        if ((isFallback && !this.useFallback) || (!isFallback && this.useFallback)) return;
        this.onTimeUpdate(el.currentTime, el.duration || 30);
      });
      el.addEventListener('ended', () => {
        if ((isFallback && !this.useFallback) || (!isFallback && this.useFallback)) return;
        this.onEnded();
      });
      el.addEventListener('play', () => {
        if ((isFallback && !this.useFallback) || (!isFallback && this.useFallback)) return;
        state.isPlaying = true;
        if (this.ctx && this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
        }
        this.updateAmbienceState();
        updateMediaSession();
        syncPlayerUI();
        this.publishDebugState();
      });
      el.addEventListener('pause', () => {
        if ((isFallback && !this.useFallback) || (!isFallback && this.useFallback)) return;
        if (!el.ended) {
          state.isPlaying = false;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
          this.publishDebugState();
        }
      });
      el.addEventListener('error', () => {
        if (!isFallback && !this.useFallback && this.currentUrl) {
          // Automatic safe CORS/Web Audio fallback to standard <audio>
          this.switchToFallback();
        }
      });
    }

    ensureSfxContext() {
      if (!this.sfxCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.sfxCtx = new AudioCtx({ latencyHint: 'playback' });
      }
      if (this.sfxCtx && this.sfxCtx.state === 'suspended') {
        this.sfxCtx.resume().catch(() => {});
      }
      return this.sfxCtx;
    }

    makeSaturationCurve(amount = 0.25) {
      const n = 2048;
      const curve = new Float32Array(n);
      const k = Math.max(0.001, amount * 28);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
      }
      return curve;
    }

    initDsp() {
      if (this.dspReady || this.useFallback) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) throw new Error('No WebAudio');
        this.ctx = this.sfxCtx || new AudioCtx({ latencyHint: 'playback' });
        this.sfxCtx = this.ctx;

        this.sourceNode = this.ctx.createMediaElementSource(this.audio);
        this.inputGain = this.ctx.createGain();
        this.inputGain.gain.value = 0.90;

        // 5-Band Studio Venue EQ + Distance Air Roll-off
        this.subEQ = this.ctx.createBiquadFilter();
        this.subEQ.type = 'lowshelf';
        this.subEQ.frequency.value = 78;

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

        // Parallel Analog PA Warmth Saturation
        this.cleanGain = this.ctx.createGain();
        this.cleanGain.gain.value = 1.0;
        this.shaper = this.ctx.createWaveShaper();
        this.shaper.oversample = '2x';
        this.shaper.curve = this.makeSaturationCurve(0.2);
        this.warmGain = this.ctx.createGain();
        this.warmGain.gain.value = 0.0;

        this.preBus = this.ctx.createGain();
        this.preBus.gain.value = 1.0;

        // Dry / Pre-Delay + Stereo Convolver Reverb / Outdoor Slapback Delay
        this.dryGain = this.ctx.createGain();
        this.preDelay = this.ctx.createDelay(0.25);
        this.convolver = this.ctx.createConvolver();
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

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10.5;
        this.compressor.knee.value = 16;
        this.compressor.ratio.value = 4.0;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.16;

        this.makeupGain = this.ctx.createGain();
        this.makeupGain.gain.value = 1.06;

        // Crossfade a truly direct path against the processed path for A/B.
        this.processedOutputGain = this.ctx.createGain();
        this.processedOutputGain.gain.value = state.dspBypass ? 0 : 1;
        this.directOutputGain = this.ctx.createGain();
        this.directOutputGain.gain.value = state.dspBypass ? 1 : 0;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.76;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

        // Signal Routing
        this.sourceNode.connect(this.inputGain);
        this.inputGain.connect(this.subEQ);
        this.subEQ.connect(this.bodyEQ);
        this.bodyEQ.connect(this.vocalEQ);
        this.vocalEQ.connect(this.highEQ);
        this.highEQ.connect(this.airFilter);

        // Parallel Warmth Blend
        this.airFilter.connect(this.cleanGain);
        this.airFilter.connect(this.shaper);
        this.shaper.connect(this.warmGain);
        this.cleanGain.connect(this.preBus);
        this.warmGain.connect(this.preBus);

        // Dry Path
        this.preBus.connect(this.dryGain);
        this.dryGain.connect(this.masterBus);

        // Stereo Reverb Path (Pre-Delay -> Convolver -> Wet LP -> Wet Gain)
        this.preBus.connect(this.preDelay);
        this.preDelay.connect(this.convolver);
        this.convolver.connect(this.wetLP);
        this.wetLP.connect(this.wetGain);
        this.wetGain.connect(this.masterBus);

        // Outdoor / Wall Slapback Reflection Path
        this.preBus.connect(this.slapDelay);
        this.slapDelay.connect(this.slapFilter);
        this.slapFilter.connect(this.slapGain);
        this.slapGain.connect(this.masterBus);

        // Mastering Output
        this.masterBus.connect(this.compressor);
        this.compressor.connect(this.makeupGain);
        this.makeupGain.connect(this.processedOutputGain);
        this.processedOutputGain.connect(this.analyser);
        this.sourceNode.connect(this.directOutputGain);
        this.directOutputGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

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
        const dur = 4.0;
        const len = Math.floor(this.ctx.sampleRate * dur);
        const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        // Generate smooth pink-ish stereo bed noise with seamless crossfade wrap
        for (let ch = 0; ch < 2; ch++) {
          const d = buf.getChannelData(ch);
          let b0 = 0, b1 = 0, b2 = 0;
          for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.997 * b0 + white * 0.029;
            b1 = 0.985 * b1 + white * 0.032;
            b2 = 0.950 * b2 + white * 0.048;
            // Slow organic crowd swell modulation
            const swell = 0.85 + 0.15 * Math.sin((i / len) * Math.PI * 2 * (ch === 0 ? 2 : 3));
            d[i] = (b0 + b1 + b2 + white * 0.015) * swell;
          }
          // Crossfade last 0.2s with start for zero loop click
          const fadeLen = Math.floor(this.ctx.sampleRate * 0.2);
          for (let i = 0; i < fadeLen; i++) {
            const t = i / fadeLen;
            d[len - fadeLen + i] = d[len - fadeLen + i] * (1 - t) + d[i] * t;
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
        this.ambGain.connect(this.masterBus);

        this.ambSource = this.ctx.createBufferSource();
        this.ambSource.buffer = this.ambNoiseBuffer;
        this.ambSource.loop = true;
        this.ambSource.connect(this.ambFilter1);
        this.ambSource.start();
      } catch (_) {}
    }

    computeImageSourceReflections(venueKey, seatKey) {
      const SPEED_OF_SOUND = 343.0;
      const preset = VENUES[venueKey] || VENUES.tokyo_dome;
      const g = preset.proxyGeometry || VENUES.tokyo_dome.proxyGeometry;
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

      const preset = VENUES[venueKey] || VENUES.tokyo_dome;
      const rt = preset.rt60Model || { low: 2.2, mid: 1.8, high: 1.2 };
      const g = preset.proxyGeometry || VENUES.tokyo_dome.proxyGeometry;
      const bal = g.lateBalance || [1.05, 1.0, 0.72];
      const geom = this.computeImageSourceReflections(venueKey, seatKey);

      const rate = this.ctx.sampleRate;
      const maxRt = Math.max(rt.low, rt.mid, rt.high);
      // Buffer length covers >60dB decay cleanly while staying mobile-memory friendly
      const durSec = clamp(maxRt * 1.10, 0.35, 4.4);
      const length = Math.max(64, Math.floor(rate * durSec));
      const impulse = this.ctx.createBuffer(2, length, rate);

      // True exponential RT60 decay constant: exp(-ln(1000) * t / RT60) -> -60 dB at t = RT60
      const LN1000 = Math.log(1000);
      const aLow = 1 - Math.exp((-2 * Math.PI * 280) / rate);
      const aHigh = 1 - Math.exp((-2 * Math.PI * 2400) / rate);
      const lateOnsetSec = clamp(geom.minRelSec * 0.85, 0.004, 0.055);
      const lateFadeSec = clamp(0.018 + geom.minRelSec * 0.5, 0.015, 0.065);

      // Deterministic per-venue/seat PRNG so A/B switching is repeatable and stable
      let seed = Math.floor(hashStr(cacheKey) * 2147483647) || 1337;
      const nextRand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed / 4294967295) * 2 - 1;
      };

      let sumSq = 0;
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lpLow = 0;
        let lpMid = 0;

        // 3-band independent exponential RT60 late diffuse tail
        for (let i = 0; i < length; i++) {
          const tSec = i / rate;
          const white = nextRand();
          lpLow += aLow * (white - lpLow);
          lpMid += aHigh * (white - lpMid);
          const bandLow = lpLow;
          const bandMid = lpMid - lpLow;
          const bandHigh = white - lpMid;

          const envLow = Math.exp((-LN1000 * tSec) / Math.max(0.12, rt.low));
          const envMid = Math.exp((-LN1000 * tSec) / Math.max(0.12, rt.mid));
          const envHigh = Math.exp((-LN1000 * tSec) / Math.max(0.10, rt.high));

          const lateEnv = tSec < lateOnsetSec
            ? 0
            : Math.min(1, (tSec - lateOnsetSec) / lateFadeSec);

          const v = (bandLow * envLow * bal[0] + bandMid * envMid * bal[1] + bandHigh * envHigh * bal[2]) * lateEnv * 0.42;
          data[i] = Number.isFinite(v) ? v : 0;
        }

        // Stamp image-source early reflections at exact relative delay (no double pre-delay)
        for (const tap of geom.taps) {
          const delaySec = Math.max(0.001, tap.relSec + (ch === 0 ? -tap.itdSec * 0.5 : tap.itdSec * 0.5));
          const idx = Math.floor(delaySec * rate);
          if (idx > 1 && idx < length - 6) {
            const gain = (ch === 0 ? tap.gainL : tap.gainR) * 0.85;
            if (Number.isFinite(gain)) {
              data[idx] += gain;
              data[idx + 1] += gain * 0.45;
              data[idx + 3] -= gain * 0.14;
            }
          }
        }

        for (let i = 0; i < length; i++) {
          sumSq += data[i] * data[i];
        }
      }

      // Normalize IR energy to prevent clipping or drastic level jumps across venues/seats
      const rms = Math.sqrt(sumSq / (2 * length));
      if (rms > 1e-6 && Number.isFinite(rms)) {
        const targetRms = 0.048;
        const scale = clamp(targetRms / rms, 0.25, 3.2);
        for (let ch = 0; ch < 2; ch++) {
          const data = impulse.getChannelData(ch);
          for (let i = 0; i < length; i++) {
            const s = data[i] * scale;
            data[i] = Number.isFinite(s) ? clamp(s, -0.98, 0.98) : 0;
          }
        }
      }

      this.irCache.set(cacheKey, impulse);
      return impulse;
    }

    computeEffectiveParams() {
      const preset = VENUES[state.venue] || VENUES.tokyo_dome;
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
          bodyGain: 0,
          vocalGain: 0,
          highGain: 0,
          airFreq: 20000,
          wetLpFreq: 20000,
          slapSec: 0.01,
          slapGain: 0,
          warmDrive: 0,
          warmMix: 0,
          makeup: 1.0
        };
      }

      const seat = SEAT_POSITIONS[state.seatPosition] || SEAT_POSITIONS.center;
      const dry = clamp(preset.dry * seat.dryMult, 0.55, 1.08);
      const wet = clamp(preset.wet * seat.wetMult, 0.04, 0.82);
      // Early-reflection relative delays live inside the image-source IR; keep preDelay node at 0 to avoid double-counting.
      const preDelaySec = 0.0;
      const airFreq = clamp(preset.airFreq * seat.airMult, 7200, 20000);
      const subGain = clamp(preset.subGain + seat.subAdd, -3, 8.5);
      const vocalGain = clamp(preset.vocalGain + seat.vocalAdd, -4, 5.5);
      return {
        bypass: false,
        dry,
        wet,
        preDelaySec,
        directDistM: Math.round(geom.directDistM),
        firstEarlyMs: geom.firstEarlyMs,
        rt60Model: rt,
        subGain,
        bodyGain: preset.bodyGain,
        vocalGain,
        highGain: preset.highGain,
        airFreq,
        wetLpFreq: preset.wetLpFreq,
        slapSec: preset.slapSec,
        slapGain: preset.slapGain * (state.seatPosition === 'back' ? 1.25 : state.seatPosition === 'front' ? 0.65 : 1.0),
        warmDrive: preset.warmDrive,
        warmMix: preset.warmMix,
        makeup: 1.06
      };
    }

    applyAcousticSettings() {
      const p = this.computeEffectiveParams();

      // Update live acoustic metrics UI readout
      if (dom.acousticMetricsReadout) {
        if (this.useFallback) {
          dom.acousticMetricsReadout.textContent = '標準再生中（会場DSP・環境音は未適用）';
        } else if (p.bypass) {
          dom.acousticMetricsReadout.textContent = '原音バイパス中（会場処理・環境音なし）';
        } else {
          const dryPct = Math.round(p.dry * 100);
          const wetPct = Math.round(p.wet * 100);
          const rt = p.rt60Model;
          dom.acousticMetricsReadout.textContent = `仮定距離 ${p.directDistM}m ・ 主要面反射 +${p.firstEarlyMs}ms ・ 合成IR減衰 ${rt.low}/${rt.mid}/${rt.high}s ・ Dryゲイン ${dryPct}%/Wetゲイン ${wetPct}%`;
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
            if (ir && this.convolver.buffer !== ir) {
              this.convolver.buffer = ir;
            }
          }
          this.subEQ.gain.setTargetAtTime(p.subGain, t, tau);
          this.bodyEQ.gain.setTargetAtTime(p.bodyGain, t, tau);
          this.vocalEQ.gain.setTargetAtTime(p.vocalGain, t, tau);
          this.highEQ.gain.setTargetAtTime(p.highGain, t, tau);
          this.airFilter.frequency.setTargetAtTime(p.airFreq, t, tau);

          if (p.warmDrive > 0.01 && p.warmMix > 0.01) {
            this.shaper.curve = this.makeSaturationCurve(p.warmDrive);
            this.cleanGain.gain.setTargetAtTime(1 - p.warmMix * 0.55, t, tau);
            this.warmGain.gain.setTargetAtTime(p.warmMix * 0.58, t, tau);
          } else {
            this.cleanGain.gain.setTargetAtTime(1.0, t, tau);
            this.warmGain.gain.setTargetAtTime(0.0, t, tau);
          }

          this.dryGain.gain.setTargetAtTime(p.dry, t, tau);
          this.preDelay.delayTime.setTargetAtTime(p.preDelaySec, t, tau);
          this.wetLP.frequency.setTargetAtTime(p.wetLpFreq, t, tau);
          this.wetGain.gain.setTargetAtTime(p.wet, t, tau);

          this.slapDelay.delayTime.setTargetAtTime(p.slapSec, t, tau);
          this.slapGain.gain.setTargetAtTime(p.slapGain, t, tau);

          this.makeupGain.gain.setTargetAtTime(p.makeup, t, tau);
        } catch (_) {}
      }

      this.updateAmbienceState();
      this.updateDspBadge();
      this.publishDebugState();
    }

    updateAmbienceState() {
      if (!this.dspReady || !this.ctx || !this.ambGain || !this.ambFilter1 || !this.ambFilter2) return;
      const t = this.ctx.currentTime;
      const preset = VENUES[state.venue] || VENUES.tokyo_dome;
      const active = state.ambienceEnabled && !state.dspBypass && !this.useFallback && state.isPlaying;

      const ambProfiles = {
        dome: { bp: 520, q: 0.65, lp: 1500, gain: 0.068 },
        arena: { bp: 740, q: 0.75, lp: 2000, gain: 0.058 },
        k_arena: { bp: 680, q: 0.85, lp: 1700, gain: 0.042 },
        budokan: { bp: 860, q: 0.7, lp: 2200, gain: 0.065 },
        livehouse: { bp: 980, q: 0.6, lp: 2600, gain: 0.055 },
        fes: { bp: 1150, q: 0.5, lp: 3400, gain: 0.062 },
        drive: { bp: 180, q: 0.7, lp: 520, gain: 0.052 }
      };
      const prof = ambProfiles[preset.ambience] || ambProfiles.dome;
      try {
        this.ambFilter1.frequency.setTargetAtTime(prof.bp, t, 0.12);
        this.ambFilter1.Q.setTargetAtTime(prof.q, t, 0.12);
        this.ambFilter2.frequency.setTargetAtTime(prof.lp, t, 0.12);
        this.ambGain.gain.setTargetAtTime(active ? prof.gain : 0.0, t, 0.25);
      } catch (_) {}
    }

    updateDspBadge() {
      if (!dom.dspStatusBadge) return;
      if (this.useFallback) {
        dom.dspStatusBadge.textContent = '🎵 標準再生（CORS回避）';
      } else if (!this.dspReady) {
        dom.dspStatusBadge.textContent = '🎛️ DSP 待機中';
      } else if (state.dspBypass) {
        dom.dspStatusBadge.textContent = '🎧 原音フラット（OFF）';
      } else if (this.liveFftConfirmed) {
        dom.dspStatusBadge.textContent = '🎛️ REAL DSP LIVE';
      } else {
        dom.dspStatusBadge.textContent = '🎛️ 音響DSP LIVE';
      }
    }

    applyVenue(venueKey) {
      if (VENUES[venueKey]) state.venue = venueKey;
      this.applyAcousticSettings();
    }

    publishDebugState() {
      const eff = this.computeEffectiveParams();
      window.__SONIC_DSP_DEBUG__ = {
        dspReady: this.dspReady,
        useFallback: this.useFallback,
        ctxState: this.ctx ? this.ctx.state : 'uninitialized',
        liveFftConfirmed: this.liveFftConfirmed,
        lastRealFftPeak: this.lastRealFftPeak,
        lastRealFftSum: this.lastRealFftSum,
        venue: state.venue,
        seatPosition: state.seatPosition,
        irCacheKey: `${state.venue}:${state.seatPosition}`,
        irCacheSize: this.irCache.size,
        preDelayNodeSec: eff.preDelaySec,
        directDistM: eff.directDistM,
        firstEarlyMs: eff.firstEarlyMs,
        modelRt60: eff.rt60Model,
        dspBypass: state.dspBypass,
        ambienceEnabled: state.ambienceEnabled,
        isPlaying: state.isPlaying,
        queueLength: state.liveQueue.length,
        ytFavoritesCount: Array.isArray(window.SONIC_YT_FAVORITES) ? window.SONIC_YT_FAVORITES.length : 0,
        mediaSessionSupported: 'mediaSession' in navigator,
        mediaSessionState: ('mediaSession' in navigator) ? navigator.mediaSession.playbackState : 'unsupported',
        isDocumentHidden: state.isDocumentHidden
      };
    }

    switchToFallback() {
      this.useFallback = true;
      state.audioFallbackMode = true;
      this.applyAcousticSettings();
      syncAcousticControlUI();
      try { this.audio.pause(); } catch (_) {}
      if (this.currentUrl) {
        this.fallbackAudio.src = this.currentUrl;
        this.fallbackAudio.play().catch(() => {});
      }
    }

    activeEl() {
      return this.useFallback ? this.fallbackAudio : this.audio;
    }

    async playUrl(url) {
      if (!url) {
        showToast('この曲の試聴音源が見つかりません（YT Musicでフル再生できます）');
        return false;
      }
      this.currentUrl = url;
      if (!this.useFallback) {
        this.initDsp();
        if (this.ctx && this.ctx.state !== 'running') {
          try { await this.ctx.resume(); } catch (_) {}
        }
      }
      const el = this.activeEl();
      try {
        el.pause();
        el.src = url;
        el.currentTime = 0;
        await el.play();
        state.isPlaying = true;
        this.updateAmbienceState();
        updateMediaSession();
        this.publishDebugState();
        return true;
      } catch (err) {
        if (!this.useFallback) {
          this.switchToFallback();
          state.isPlaying = true;
          updateMediaSession();
          this.publishDebugState();
          return true;
        }
        state.isPlaying = false;
        updateMediaSession();
        showToast('再生をタップで開始してください');
        return false;
      }
    }

    togglePlay() {
      const el = this.activeEl();
      if (!this.currentUrl) return;
      if (el.paused) {
        if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
        el.play().then(() => {
          state.isPlaying = true;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
        }).catch(() => {});
      } else {
        el.pause();
        state.isPlaying = false;
        this.updateAmbienceState();
        updateMediaSession();
        syncPlayerUI();
      }
    }

    resumePlayback() {
      const el = this.activeEl();
      if (!this.currentUrl) return;
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      if (el.paused) {
        el.play().then(() => {
          state.isPlaying = true;
          this.updateAmbienceState();
          updateMediaSession();
          syncPlayerUI();
        }).catch(() => {});
      }
    }

    pause() {
      try { this.audio.pause(); } catch (_) {}
      try { this.fallbackAudio.pause(); } catch (_) {}
      state.isPlaying = false;
      this.updateAmbienceState();
      updateMediaSession();
      syncPlayerUI();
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
          this.publishDebugState();
          return this.freqData;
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
    playStageSfx(type) {
      const ctx = this.ensureSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;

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
        g.gain.linearRampToValueAtTime(0.26, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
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
          g.gain.setValueAtTime(0.28, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
          src.connect(hp);
          hp.connect(g);
          g.connect(ctx.destination);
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
        ng.connect(ctx.destination);
        src.start(now);
      }
    }

    onTimeUpdate(cur, dur) {
      const targetDur = dur || 30;
      const pct = clamp((cur / targetDur) * 100, 0, 100);
      if (!state.isDocumentHidden) {
        dom.stageProgressFill.style.width = `${pct}%`;
        dom.miniProgressFill.style.width = `${pct}%`;
        dom.stageTimeCur.textContent = formatTime(cur);
        dom.stageTimeDur.textContent = formatTime(targetDur);
      }
      updateMediaSessionPosition(cur, dur || 30);

      if (state.isMedleyPlaying) {
        state.cometProgress = clamp(cur / targetDur, 0, 1);
      }
    }

    onEnded() {
      // Background-safe continuous playback driven strictly by HTML5 <audio> 'ended' event
      if (this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
      if (state.isMedleyPlaying) {
        advanceConstellationMedley();
        return;
      }
      if (state.autoRelay && state.liveQueue.length > 1 && playNextInQueue({ auto: true })) return;
      state.isPlaying = false;
      this.updateAmbienceState();
      updateMediaSession();
      syncPlayerUI();
      this.publishDebugState();
    }
  }

  const audioEngine = new SonicAudioEngine();

  // -----------------------------
  // Android / Lock-Screen Media Session API
  // -----------------------------
  function buildMediaSessionArtwork(artworkUrl) {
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
        const venueLabel = state.dspBypass
          ? '🎧 原音フラット'
          : `${(VENUES[state.venue] || VENUES.tokyo_dome).name} (${(SEAT_POSITIONS[state.seatPosition] || SEAT_POSITIONS.center).label})`;
        const setlistLabel = state.liveQueueTitle ? ` ・ ${state.liveQueueTitle}` : '';
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.trackName,
          artist: t.artistName,
          album: `${venueLabel}${setlistLabel}`,
          artwork: buildMediaSessionArtwork(t.artwork)
        });
        navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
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
  // Playback & Queue Management
  // -----------------------------
  async function playTrack(track, options = {}) {
    if (!track) return false;
    const { fromMedley = false, fromQueue = false, autoAdvanceOnMissing = false, skipAttempts = 0 } = options;
    const seq = ++state.playSeq;
    audioEngine.pause();
    if (!fromMedley) {
      state.isMedleyPlaying = false;
    }

    state.currentTrack = track;
    state.selectedTrack = track;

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

    // Show artwork & direct YT Music link immediately (even before lazy iTunes matching completes)
    updateSpotlight(track);
    syncPlayerUI();
    renderLiveQueue();

    // Lazy iTunes preview matching for imported YouTube Music Favorites tracks
    if (!track.previewUrl && track.source === 'yt_favorites' && track.itunesMatchState !== 'none') {
      dom.stageTrackArtist.textContent = `${track.artistName} ・ 🔍 試聴音源を確認中...`;
      await lazyResolveYtTrackPreview(track);
      if (seq !== state.playSeq) return false;
      updateSpotlight(track);
      syncPlayerUI();
      renderLiveQueue();
      if (state.activeTab === 'galaxy') renderNearbyList();
    }

    if (!track.previewUrl) {
      audioEngine.pause();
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
      showToast(
        links.isDirect
          ? 'アプリ内試聴を利用できません。「YT Musicで直接再生」から聴けます'
          : 'この曲はアプリ内試聴音源がありません（YT Music等の検索リンクをご利用ください）'
      );
      return false;
    }

    // Quietly prefetch next 1-2 YT Favorites tracks in the active list
    if (fromMedley) {
      prefetchUpcomingYtTracks(state.constellation, state.medleyIndex, 2);
    } else if (state.liveQueue.length > 1) {
      prefetchUpcomingYtTracks(state.liveQueue, state.liveQueueIndex, 2);
    }

    const ok = await audioEngine.playUrl(track.previewUrl);
    if (seq !== state.playSeq) return false;
    syncPlayerUI();
    return ok;
  }

  function playNextInQueue(options = {}) {
    const { auto = false, skipAttempts = 0 } = options;
    if (!state.liveQueue.length) return false;
    if (skipAttempts >= state.liveQueue.length) {
      showToast('キュー内にアプリ内試聴できる曲がありません（各曲のYT Musicリンクから直接再生できます）');
      return false;
    }
    for (let step = 1; step <= state.liveQueue.length; step++) {
      const nextIdx = (state.liveQueueIndex + step) % state.liveQueue.length;
      const cand = state.liveQueue[nextIdx];
      const canTry = Boolean(cand.previewUrl) || (cand.source === 'yt_favorites' && cand.itunesMatchState !== 'none');
      if (canTry) {
        state.liveQueueIndex = nextIdx;
        playTrack(cand, {
          fromQueue: true,
          autoAdvanceOnMissing: auto || state.autoRelay,
          skipAttempts: skipAttempts + (step - 1)
        });
        return true;
      }
    }
    showToast('次の曲にアプリ内試聴音源がありません（YT Musicリンクから直接再生できます）');
    return false;
  }

  function playPrevInQueue() {
    if (!state.liveQueue.length) return;
    for (let step = 1; step < state.liveQueue.length; step++) {
      const prevIdx = (state.liveQueueIndex - step + state.liveQueue.length) % state.liveQueue.length;
      const cand = state.liveQueue[prevIdx];
      const canTry = Boolean(cand.previewUrl) || (cand.source === 'yt_favorites' && cand.itunesMatchState !== 'none');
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
      return;
    }
    state.medleyIndex = next;
    state.liveQueueIndex = next;
    state.cometProgress = 0;
    renderConstellationPanel();
    playTrack(state.constellation[next], { fromMedley: true, fromQueue: true, autoAdvanceOnMissing: true, skipAttempts });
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
      dom.stageTrackArtist.textContent = `${t.artistName} ・ ${t.year}年 ・ ${t.moodLabel}${ytHint}`;
      const links = buildExternalLinks(t);
      dom.stageYtMusicBtn.href = links.ytMusic;
      dom.stageYtMusicBtn.textContent = links.isDirect ? 'YT Musicで直接再生 ↗' : 'YT Musicで検索 ↗';

      dom.miniArt.src = t.artwork || 'favicon.svg';
      dom.miniTitle.textContent = t.trackName;
      const vLabel = state.dspBypass ? '🎧 原音フラット' : (VENUES[state.venue] || VENUES.tokyo_dome).name;
      dom.miniArtist.textContent = `${t.artistName} ・ ${vLabel}`;

      if (state.activeTab !== 'live') {
        dom.miniPlayer.classList.remove('hidden');
      } else {
        dom.miniPlayer.classList.add('hidden');
      }

      if (state.selectedTrack && state.selectedTrack.id === t.id) {
        dom.spotPlayBtn.textContent = state.isPlaying
          ? '⏸ 一時停止'
          : (t.source === 'yt_favorites' && t.itunesMatchState === 'none' ? '🎵 試聴未対応' : '▶ 30秒試聴');
      } else {
        dom.spotPlayBtn.textContent = (state.selectedTrack && state.selectedTrack.source === 'yt_favorites' && state.selectedTrack.itunesMatchState === 'none')
          ? '🎵 試聴未対応'
          : '▶ 30秒試聴';
      }
    } else {
      dom.miniPlayer.classList.add('hidden');
    }

    dom.playConstellationBtn.textContent = state.isMedleyPlaying
      ? `✨ リレー中 (${state.medleyIndex + 1}/${state.constellation.length})`
      : '▶ 星座メドレー再生';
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
    const years = tracks.map((t) => t.year).filter((y) => isFinite(y));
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
    setLoader(true, `「${q}」の星々を全曲検索中...`);

    try {
      const raw = await fetchItunesSearch(q, 80);
      if (requestSeq !== galaxyRequestSeq) return;
      const tracks = deduplicateTracks(raw.map((r) => normalizeTrack(r)));

      if (!tracks.length) {
        showToast(`「${q}」に一致する曲が見つかりませんでした`);
        setLoader(false);
        return;
      }

      // Detect if a single artist dominates so we offer 1-tap full catalog expansion
      const artistCounts = new Map();
      const artistNames = new Map();
      for (const t of tracks.slice(0, 20)) {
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

      setGalaxyTracks(tracks, `🔍 「${q}」の銀河（${tracks.length}曲）`, {
        replaceQueue: true,
        queueTitle: `🔍 「${q}」ライブセトリ`
      });
    } catch (_) {
      if (requestSeq === galaxyRequestSeq) showToast('検索中に通信エラーが発生しました');
    } finally {
      if (requestSeq === galaxyRequestSeq) setLoader(false);
    }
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
    dom.spotYearBadge.textContent = `${track.year}年`;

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

    const isThisPlaying = state.currentTrack && state.currentTrack.id === track.id && state.isPlaying;
    const isYtOnly = track.source === 'yt_favorites' && track.itunesMatchState === 'none';
    dom.spotPlayBtn.textContent = isThisPlaying ? '⏸ 一時停止' : (isYtOnly ? '🎵 試聴未対応' : '▶ 30秒試聴');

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
      const ytTag = t.source === 'yt_favorites'
        ? (t.itunesMatchState === 'matched'
          ? '<span class="badge-yt-matched">試聴OK</span>'
          : t.itunesMatchState === 'none'
            ? '<span class="badge-yt-direct">試聴未対応</span>'
            : '<span class="badge-yt-direct">YT直接</span>')
        : '';
      return `
        <div class="track-row ${active}" data-id="${escapeHtml(t.id)}">
          <span class="track-row-idx">${i + 1}</span>
          <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(t.trackName)}</div>
            <div class="track-row-sub">${dot}${ytTag}<span>${escapeHtml(t.artistName)} ・ ${t.year}年 ・ ${escapeHtml(t.moodLabel)}</span></div>
          </div>
          <div class="track-row-btns">
            <button type="button" class="row-icon-btn play" data-action="play" title="試聴">▶</button>
            ${links.isDirect ? `<a class="row-icon-btn" href="${links.ytMusic}" target="_blank" rel="noopener noreferrer" title="YT Musicで直接再生">🎵</a>` : ''}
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
    const v = VENUES[state.venue] || VENUES.tokyo_dome;
    const seat = SEAT_POSITIONS[state.seatPosition] || SEAT_POSITIONS.center;

    dom.venuePresetGrid.querySelectorAll('.venue-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.venue === state.venue);
    });
    dom.venuePresetGrid.classList.toggle('bypassed', state.dspBypass);

    dom.seatPositionGroup.querySelectorAll('.seat-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.seat === state.seatPosition);
    });
    dom.seatPositionGroup.classList.toggle('bypassed', state.dspBypass);

    const dspOn = !state.dspBypass;
    const masterBar = dom.dspBypassToggleBtn.closest('.dsp-master-bar');
    if (masterBar) masterBar.classList.toggle('bypassed', state.dspBypass);
    dom.dspBypassToggleBtn.classList.toggle('active', dspOn);
    dom.dspBypassToggleBtn.setAttribute('aria-pressed', String(dspOn));
    dom.dspBypassToggleLabel.textContent = dspOn ? '音響 ON' : '原音 OFF';
    dom.dspMasterSub.textContent = audioEngine.useFallback
      ? '標準再生中：会場DSPは適用されません'
      : dspOn
        ? `現在: ${v.name}（${seat.label}）音響設定中`
        : `現在: 原音フラット再生中（ワンタップで ${v.shortName} に復帰）`;

    dom.stageVenueBadge.textContent = audioEngine.useFallback
      ? '🎵 標準再生（会場DSP未適用）'
      : dspOn ? `${v.name} ・ ${seat.label}` : '🎧 原音フラット（比較中）';
    dom.venueAcousticDesc.textContent = dspOn
      ? v.desc
      : '原音フラットバイパス中 — 右の「原音 OFF」をタップで即座に会場音響とA/B比較できます';

    dom.ambienceToggleBtn.classList.toggle('active', state.ambienceEnabled);
    dom.ambienceToggleBtn.setAttribute('aria-pressed', String(state.ambienceEnabled));
    dom.ambienceToggleLabel.textContent = state.ambienceEnabled
      ? (state.dspBypass || audioEngine.useFallback ? 'ON（音響復帰時）' : 'ON')
      : 'OFF';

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
    if (!VENUES[venueKey]) return;
    state.venue = venueKey;
    // Selecting a venue automatically enables acoustics for instant hearing
    if (state.dspBypass && !silent) {
      state.dspBypass = false;
    }
    syncAcousticControlUI();
    audioEngine.applyAcousticSettings();
    updateMediaSession();
    syncPlayerUI();
    if (!silent) {
      vibrate(14);
      showToast(`${VENUES[venueKey].name} 音響へ切替！`);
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
      showToast(`💺 座席ポジション: ${SEAT_POSITIONS[seatKey].label}`);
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
        : `🎛️ 音響 ON（${(VENUES[state.venue] || VENUES.tokyo_dome).name}）`
    );
  }

  function toggleVenueAmbience() {
    state.ambienceEnabled = !state.ambienceEnabled;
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
    dom.liveQueueTitle.textContent = `🎵 ${state.liveQueueTitle}`;
    const encCount = state.liveQueue.filter((t) => t.section === 'ENCORE').length;
    const mainCount = state.liveQueue.length - encCount;
    dom.liveQueueSubtitle.textContent = encCount > 0
      ? `全${state.liveQueue.length}曲（本編${mainCount}曲 ＋ ENCORE ${encCount}曲） ・ 連続リレー対応`
      : `${state.liveQueue.length}曲 ・ タップで即時ステージ切替`;

    if (!state.liveQueue.length) {
      dom.liveQueueList.innerHTML = `<p class="card-desc">プリセットやコピペ取り込み、感情マップから曲を選ぶとここに並びます。</p>`;
      return;
    }

    let encoreDividerShown = false;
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
      if (t.source === 'yt_favorites') {
        if (t.previewUrl) ytOnlyTag = '<span class="badge-yt-matched">試聴OK</span>';
        else if (t.itunesMatchState === 'none') ytOnlyTag = '<span class="badge-yt-direct">試聴未対応・YT直接</span>';
        else ytOnlyTag = '<span class="badge-yt-direct">YT直接</span>';
      } else if (!t.previewUrl) {
        ytOnlyTag = '<span class="badge-yt-only">YTフル再生</span>';
      }
      const links = buildExternalLinks(t);
      return `
        ${divider}
        <div class="track-row ${active}" data-qidx="${idx}">
          <span class="track-row-idx">${idx + 1}</span>
          <img class="track-row-art" src="${escapeHtml(t.artwork || 'favicon.svg')}" alt="" loading="lazy" />
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(t.trackName)}</div>
            <div class="track-row-sub">${dot}${encTag}${ytOnlyTag}<span>${escapeHtml(t.artistName)} ・ ${t.year}年</span></div>
          </div>
          <div class="track-row-btns">
            <button type="button" class="row-icon-btn play" data-qplay="${idx}" title="ライブ再生">▶</button>
            <a class="row-icon-btn" href="${links.ytMusic}" target="_blank" rel="noopener noreferrer" title="${links.isDirect ? 'YouTube Musicで直接再生' : 'YouTube Musicで検索'}">🎵</a>
            <a class="row-icon-btn" href="${links.youtube}" target="_blank" rel="noopener noreferrer" title="${links.isDirect ? 'YouTube動画を開く' : 'YouTubeで検索'}">▶︎</a>
          </div>
        </div>
      `;
    }).join('');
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
        videoId: t.videoId || null,
        playlistId: t.playlistId || null,
        itunesMatchState: t.itunesMatchState || null,
        artistId: t.artistId,
        artistName: t.artistName,
        trackName: t.trackName,
        collectionName: t.collectionName,
        genre: t.genre,
        year: t.year,
        previewUrl: t.previewUrl,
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
      if (state.isPlaying && audioEngine.ctx && audioEngine.ctx.state !== 'running') {
        audioEngine.ctx.resume().catch(() => {});
      }
      syncPlayerUI();
      updateMediaSession();
      ensureRenderLoop();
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
      return state.currentTrack ? state.currentTrack.color : '#38bdf8';
    }
    if (state.penlightColor === 'dual') {
      return idx % 2 === 0 ? '#38bdf8' : '#f43f5e';
    }
    return state.penlightColor;
  }

  function triggerStageSfx(type) {
    audioEngine.playStageSfx(type);
    vibrate(type === 'cannon' ? 35 : 18);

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

    const t = now * 0.001;
    const mainColor = resolvePenlightColor(0);
    const altColor = state.penlightColor === 'dual' ? '#f43f5e' : '#a855f7';

    // Venue Backdrop
    const bg = sCtx.createLinearGradient(0, 0, 0, h);
    if (state.dspBypass) {
      bg.addColorStop(0, '#070b14');
      bg.addColorStop(0.55, '#0f172a');
      bg.addColorStop(1, '#04060d');
    } else if (state.venue === 'tokyo_dome') {
      bg.addColorStop(0, '#070b24');
      bg.addColorStop(0.55, '#11163b');
      bg.addColorStop(1, '#040612');
    } else if (state.venue === 'vantelin_dome') {
      bg.addColorStop(0, '#061529');
      bg.addColorStop(0.55, '#0f2744');
      bg.addColorStop(1, '#040814');
    } else if (state.venue === 'ariake_arena') {
      bg.addColorStop(0, '#130829');
      bg.addColorStop(0.55, '#1e1040');
      bg.addColorStop(1, '#050612');
    } else if (state.venue === 'k_arena') {
      bg.addColorStop(0, '#0b0a1f');
      bg.addColorStop(0.55, '#1d1538');
      bg.addColorStop(1, '#050510');
    } else if (state.venue === 'budokan') {
      bg.addColorStop(0, '#1b0d09');
      bg.addColorStop(0.55, '#2e1510');
      bg.addColorStop(1, '#080506');
    } else if (state.venue === 'livehouse') {
      bg.addColorStop(0, '#1c0710');
      bg.addColorStop(0.55, '#2b0d19');
      bg.addColorStop(1, '#070408');
    } else if (state.venue === 'fes') {
      bg.addColorStop(0, '#040b1e');
      bg.addColorStop(0.45, '#101d3b');
      bg.addColorStop(0.75, '#231936');
      bg.addColorStop(1, '#050612');
    } else {
      bg.addColorStop(0, '#020617');
      bg.addColorStop(0.52, '#0b1530');
      bg.addColorStop(1, '#02040d');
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
    } else if (state.venue === 'drive') {
      // Midnight Neon Highway Perspective
      const horizonY = h * 0.44;
      sCtx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      sCtx.lineWidth = 1.2;
      for (let i = -6; i <= 6; i++) {
        sCtx.beginPath();
        sCtx.moveTo(w * 0.5 + i * 16, horizonY);
        sCtx.lineTo(w * 0.5 + i * 95, h);
        sCtx.stroke();
      }
      // Scrolling horizontal road bars
      for (let i = 0; i < 7; i++) {
        const p = ((t * 0.7 + i / 7) % 1);
        const ry = horizonY + Math.pow(p, 2.2) * (h - horizonY);
        sCtx.strokeStyle = `rgba(244, 63, 94, ${p * 0.45})`;
        sCtx.beginPath();
        sCtx.moveTo(0, ry);
        sCtx.lineTo(w, ry);
        sCtx.stroke();
      }
      // Passing city neon bokeh
      for (let i = 0; i < 16; i++) {
        const bx = ((i * 73 + t * 28) % (w + 60)) - 30;
        const by = horizonY - 10 - (i % 4) * 18;
        sCtx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 191, 36, 0.35)';
        sCtx.beginPath();
        sCtx.arc(bx, by, 4 + bass * 6, 0, Math.PI * 2);
        sCtx.fill();
      }
    } else {
      // Open-air starry night sky for Outdoor Fes
      if (state.venue === 'fes') {
        for (let i = 0; i < 34; i++) {
          const sx = ((i * 97) % 100) / 100 * w;
          const sy = ((i * 53) % 42) / 100 * h + 10;
          const tw = 0.25 + 0.55 * (Math.sin(t * 2.2 + i) * 0.5 + 0.5);
          sCtx.fillStyle = `rgba(226, 232, 240, ${tw.toFixed(2)})`;
          sCtx.beginPath();
          sCtx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
          sCtx.fill();
        }
      }
      // Octagonal ceiling halo for Nippon Budokan
      if (state.venue === 'budokan') {
        sCtx.save();
        sCtx.strokeStyle = `rgba(251, 191, 36, ${(0.18 + bass * 0.28).toFixed(2)})`;
        sCtx.lineWidth = 2;
        const cx = w * 0.5, cy = h * 0.22, rad = Math.min(w, h) * 0.26;
        sCtx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
          const px = cx + Math.cos(a) * rad * 1.4;
          const py = cy + Math.sin(a) * rad * 0.55;
          if (k === 0) sCtx.moveTo(px, py);
          else sCtx.lineTo(px, py);
        }
        sCtx.closePath();
        sCtx.stroke();
        sCtx.restore();
      }
      // Sweeping Stage Lasers / Spotlights tailored per venue
      const beamCount = state.venue === 'tokyo_dome' || state.venue === 'vantelin_dome' ? 6 : state.venue === 'k_arena' ? 5 : 4;
      for (let i = 0; i < beamCount; i++) {
        const originX = (w / (beamCount + 1)) * (i + 1);
        const sweepSpeed = state.venue === 'livehouse' ? 2.4 : state.venue === 'k_arena' ? 1.4 : 1.05;
        const angle = Math.sin(t * sweepSpeed + i * 1.3) * 0.55;
        const spread = state.venue === 'vantelin_dome' ? 30 : state.venue === 'fes' ? 54 : 40;
        const beamColor = state.venue === 'k_arena' && i % 2 === 1
          ? '#fbbf24'
          : state.venue === 'vantelin_dome' && i % 2 === 1
            ? '#e0f2fe'
            : (i % 2 === 0 ? mainColor : altColor);

        sCtx.save();
        sCtx.globalCompositeOperation = 'lighter';
        const grad = sCtx.createLinearGradient(originX, 0, originX + Math.sin(angle) * h, h * 0.78);
        grad.addColorStop(0, beamColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = grad;
        sCtx.globalAlpha = 0.16 + bass * 0.28 + state.stageEffects.flash * 0.35;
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

    // Crowd Penlight Ocean (except Drive & Direct Bypass mode)
    if (state.venue !== 'drive' && !state.dspBypass) {
      const swayAmp = 4 + bass * 10;
      for (let i = 0; i < crowdLights.length; i++) {
        const c = crowdLights[i];
        const sway = Math.sin(t * (3.6 + bass * 2.5) + c.phase) * swayAmp;
        const cx = c.x * w + sway;
        const cy = c.y * h - bass * 6 * c.row;
        const col = resolvePenlightColor(i);
        sCtx.fillStyle = col;
        sCtx.globalAlpha = 0.45 + c.row * 0.45;
        sCtx.beginPath();
        sCtx.arc(cx, cy, 2.1 + c.row * 1.8, 0, Math.PI * 2);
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
    vibrate(10);
  });

  dom.stagePlayBtn.addEventListener('click', () => {
    if (!state.currentTrack && state.liveQueue.length) {
      playTrack(state.liveQueue[0], { fromQueue: true, autoAdvanceOnMissing: true });
    } else if (state.currentTrack && !state.currentTrack.previewUrl && state.currentTrack.source === 'yt_favorites') {
      playTrack(state.currentTrack, { fromQueue: true, autoAdvanceOnMissing: false });
    } else {
      audioEngine.togglePlay();
    }
  });
  dom.stageNextBtn.addEventListener('click', () => playNextInQueue({ auto: false }));
  dom.stagePrevBtn.addEventListener('click', playPrevInQueue);

  dom.stageAutoRelayBtn.addEventListener('click', () => {
    state.autoRelay = !state.autoRelay;
    dom.stageAutoRelayBtn.classList.toggle('active', state.autoRelay);
    dom.stageAutoRelayBtn.setAttribute('aria-pressed', String(state.autoRelay));
    dom.stageAutoRelayBtn.textContent = state.autoRelay ? '連続リレー ON' : '連続リレー OFF';
  });

  dom.liveQueueList.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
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
      state.liveQueue = [...tk.tracks];
      state.liveQueueTitle = tk.title;
      state.liveQueueIndex = 0;
      renderLiveQueue();
      switchTab('live');
      playTrack(tk.tracks[0], { fromQueue: true });
      return;
    }

    if (mapBtn) {
      const tk = state.tickets.find((x) => x.id === mapBtn.dataset.tkMap);
      if (!tk) return;
      setGalaxyTracks([...tk.tracks], `🎫 チケット復元: ${tk.title}`, { keepConstellation: true });
      state.constellation = [...tk.tracks];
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
  syncAcousticControlUI();
  audioEngine.applyAcousticSettings();
  loadTickets();
  ensureRenderLoop();
  loadUniverse('allstar');
})();
