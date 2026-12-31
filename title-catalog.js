'use strict';
window.gameTitleCatalog=Object.freeze({
...Object.fromEntries((window.newYear27?.rewards||[]).map(([name,rank],i)=>{
 const id='ny27_'+(i+1);
 return [id,{id,name,rank,source:'ny27',secret:true,need:1}];
})),
"mb_lv_10":{"id":"mb_lv_10","name":"傍観者","rank":2,"source":"mb_level","need":10},
"mb_lv_20":{"id":"mb_lv_20","name":"野次馬","rank":2,"source":"mb_level","need":20},
"mb_lv_30":{"id":"mb_lv_30","name":"監督","rank":2,"source":"mb_level","need":30},
"mb_lv_40":{"id":"mb_lv_40","name":"観客","rank":3,"source":"mb_level","need":40},
"mb_lv_50":{"id":"mb_lv_50","name":"暇人","rank":3,"source":"mb_level","need":50},
"mb_lv_60":{"id":"mb_lv_60","name":"愛好家","rank":4,"source":"mb_level","need":60},
"mb_lv_70":{"id":"mb_lv_70","name":"クロノス","rank":4,"source":"mb_level","need":70},
"mb_lv_80":{"id":"mb_lv_80","name":"もちキング","rank":5,"source":"mb_level","need":80},
"mb_lv_90":{"id":"mb_lv_90","name":"敗北を知りたい","rank":5,"source":"mb_level","need":90},
"mb_lv_100_1":{"id":"mb_lv_100_1","name":"父さんな……","rank":6,"source":"mb_level","need":100},
"mb_lv_100_2":{"id":"mb_lv_100_2","name":"もちを眺める仕事","rank":6,"source":"mb_level","need":100},
"mb_lv_100_3":{"id":"mb_lv_100_3","name":"で","rank":6,"source":"mb_level","need":100},
"mb_lv_100_4":{"id":"mb_lv_100_4","name":"食っていこうと思うんだ","rank":6,"source":"mb_level","need":100},
"mb_chain_15":{"id":"mb_chain_15","name":"億万長者","rank":5,"source":"mb_chain","need":15},
"xmas26_santa":{"id":"xmas26_santa","name":"サンタ","rank":3,"secret":true,"source":"xmas26","need":1},
"xmas26_christmas":{"id":"xmas26_christmas","name":"クリスマス","rank":4,"secret":true,"source":"xmas26","need":1},
"xmas26_night":{"id":"xmas26_night","name":"聖夜","rank":5,"secret":true,"source":"xmas26","need":1},
"ceras_meet1_1":{"id":"ceras_meet1_1","name":"セラス","rank":2,"source":"ceras_meet","need":1},
"ceras_meet1_2":{"id":"ceras_meet1_2","name":"柳田","rank":2,"source":"ceras_meet","need":1},
"ceras_meet1_3":{"id":"ceras_meet1_3","name":"リリエンフェルト","rank":2,"source":"ceras_meet","need":1},
"ceras_clear_1":{"id":"ceras_clear_1","name":"うわー","rank":5,"source":"ceras_clear","need":1},
"ceras_clear_2":{"id":"ceras_clear_2","name":"わーい","rank":5,"source":"ceras_clear","need":1},
"ceras_clear_3":{"id":"ceras_clear_3","name":"うおー","rank":5,"source":"ceras_clear","need":1},
"ceras_clear_4":{"id":"ceras_clear_4","name":"Edel_Note","rank":5,"source":"ceras_clear","need":1},
"ceras_clear_5":{"id":"ceras_clear_5","name":"鮭べ！","rank":5,"source":"ceras_clear","need":1},
"ceras_meet2_1":{"id":"ceras_meet2_1","name":"セラス","rank":3,"source":"ceras_meet","need":2},
"ceras_meet2_2":{"id":"ceras_meet2_2","name":"柳田","rank":3,"source":"ceras_meet","need":2},
"ceras_meet2_3":{"id":"ceras_meet2_3","name":"リリエンフェルト","rank":3,"source":"ceras_meet","need":2},
"ceras_meet3_1":{"id":"ceras_meet3_1","name":"セラス","rank":5,"source":"ceras_meet","need":3},
"ceras_meet3_2":{"id":"ceras_meet3_2","name":"柳田","rank":5,"source":"ceras_meet","need":3},
"ceras_meet3_3":{"id":"ceras_meet3_3","name":"リリエンフェルト","rank":5,"source":"ceras_meet","need":3},
"ceras_master_1":{"id":"ceras_master_1","name":"セラス","rank":6,"source":"ceras_master","need":10,"secretGroup":"ceras_master"},
"ceras_master_2":{"id":"ceras_master_2","name":"柳田","rank":6,"source":"ceras_master","need":10,"secretGroup":"ceras_master"},
"ceras_master_3":{"id":"ceras_master_3","name":"リリエンフェルト","rank":6,"source":"ceras_master","need":10,"secretGroup":"ceras_master"},
"ceras_master_4":{"id":"ceras_master_4","name":"Edel_Note","rank":6,"source":"ceras_master","need":10,"secretGroup":"ceras_master"},
  "default_1": {
    "id": "default_1",
    "name": "蓮ノ空",
    "rank": 1,
    "source": "default"
  },
  "default_2": {
    "id": "default_2",
    "name": "すきすき",
    "rank": 1,
    "source": "default"
  },
  "default_3": {
    "id": "default_3",
    "name": "クラブ",
    "rank": 1,
    "source": "default"
  },
  "default_4": {
    "id": "default_4",
    "name": "桂城",
    "rank": 1,
    "source": "default"
  },
  "default_5": {
    "id": "default_5",
    "name": "泉",
    "rank": 1,
    "source": "default"
  },
  "default_6": {
    "id": "default_6",
    "name": "もち",
    "rank": 1,
    "source": "default"
  },
  "default_7": {
    "id": "default_7",
    "name": "初心者",
    "rank": 1,
    "source": "default"
  },
  "beta_1": {
    "id": "beta_1",
    "name": "ベータテスト",
    "rank": 2,
    "source": "beta"
  },
  "beta_2": {
    "id": "beta_2",
    "name": "テストプレイヤー",
    "rank": 2,
    "source": "beta"
  },
  "beta_3": {
    "id": "beta_3",
    "name": "実験体",
    "rank": 2,
    "source": "beta"
  },
  "beta_4": {
    "id": "beta_4",
    "name": "被験者",
    "rank": 2,
    "source": "beta"
  },
  "beta_5": {
    "id": "beta_5",
    "name": "アーリーアクセス！",
    "rank": 2,
    "source": "beta"
  },
  "menu_gyudon": {
    "id": "menu_gyudon",
    "name": "牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyudon_small",
      "gyudon",
      "gyudon_head",
      "gyudon_large",
      "gyudon_extra",
      "gyudon_mega"
    ]
  },
  "family_gyudon": {
    "id": "family_gyudon",
    "name": "牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "gyudon_small",
      "gyudon",
      "gyudon_head",
      "gyudon_large",
      "gyudon_extra",
      "gyudon_mega"
    ]
  },
  "menu_nikudaku_gyudon": {
    "id": "menu_nikudaku_gyudon",
    "name": "肉だく牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "nikudaku_gyudon_small",
      "nikudaku_gyudon",
      "nikudaku_gyudon_head",
      "nikudaku_gyudon_large",
      "nikudaku_gyudon_extra",
      "nikudaku_gyudon_mega"
    ]
  },
  "family_nikudaku_gyudon": {
    "id": "family_nikudaku_gyudon",
    "name": "肉だく牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "nikudaku_gyudon_small",
      "nikudaku_gyudon",
      "nikudaku_gyudon_head",
      "nikudaku_gyudon_large",
      "nikudaku_gyudon_extra",
      "nikudaku_gyudon_mega"
    ]
  },
  "menu_negidaku_gyudon": {
    "id": "menu_negidaku_gyudon",
    "name": "ねぎだく牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negidaku_gyudon_small",
      "negidaku_gyudon",
      "negidaku_gyudon_head",
      "negidaku_gyudon_large",
      "negidaku_gyudon_extra",
      "negidaku_gyudon_mega"
    ]
  },
  "family_negidaku_gyudon": {
    "id": "family_negidaku_gyudon",
    "name": "ねぎだく牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "negidaku_gyudon_small",
      "negidaku_gyudon",
      "negidaku_gyudon_head",
      "negidaku_gyudon_large",
      "negidaku_gyudon_extra",
      "negidaku_gyudon_mega"
    ]
  },
  "menu_omori_negidaku_gyoku": {
    "id": "menu_omori_negidaku_gyoku",
    "name": "大盛ねぎだくギョク",
    "rank": 2,
    "source": "photo",
    "ids": [
      "omori_negidaku_gyoku"
    ]
  },
  "menu_negitama_gyudon": {
    "id": "menu_negitama_gyudon",
    "name": "ねぎ玉牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negitama_gyudon_small",
      "negitama_gyudon",
      "negitama_gyudon_head",
      "negitama_gyudon_large",
      "negitama_gyudon_extra",
      "negitama_gyudon_mega"
    ]
  },
  "family_negitama_gyudon": {
    "id": "family_negitama_gyudon",
    "name": "ねぎ玉牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "negitama_gyudon_small",
      "negitama_gyudon",
      "negitama_gyudon_head",
      "negitama_gyudon_large",
      "negitama_gyudon_extra",
      "negitama_gyudon_mega"
    ]
  },
  "menu_cheese_gyudon": {
    "id": "menu_cheese_gyudon",
    "name": "チーズ牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "cheese_gyudon_small",
      "cheese_gyudon",
      "cheese_gyudon_head",
      "cheese_gyudon_large",
      "cheese_gyudon_extra",
      "cheese_gyudon_mega"
    ]
  },
  "family_cheese_gyudon": {
    "id": "family_cheese_gyudon",
    "name": "チーズ牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "cheese_gyudon_small",
      "cheese_gyudon",
      "cheese_gyudon_head",
      "cheese_gyudon_large",
      "cheese_gyudon_extra",
      "cheese_gyudon_mega"
    ]
  },
  "menu_kimchi_gyudon": {
    "id": "menu_kimchi_gyudon",
    "name": "キムチ牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "kimchi_gyudon_small",
      "kimchi_gyudon",
      "kimchi_gyudon_head",
      "kimchi_gyudon_large",
      "kimchi_gyudon_extra",
      "kimchi_gyudon_mega"
    ]
  },
  "family_kimchi_gyudon": {
    "id": "family_kimchi_gyudon",
    "name": "キムチ牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "kimchi_gyudon_small",
      "kimchi_gyudon",
      "kimchi_gyudon_head",
      "kimchi_gyudon_large",
      "kimchi_gyudon_extra",
      "kimchi_gyudon_mega"
    ]
  },
  "menu_ponzu_gyudon": {
    "id": "menu_ponzu_gyudon",
    "name": "鬼おろしポン酢牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ponzu_gyudon_small",
      "ponzu_gyudon",
      "ponzu_gyudon_head",
      "ponzu_gyudon_large",
      "ponzu_gyudon_extra",
      "ponzu_gyudon_mega"
    ]
  },
  "family_ponzu_gyudon": {
    "id": "family_ponzu_gyudon",
    "name": "鬼おろしポン酢牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "ponzu_gyudon_small",
      "ponzu_gyudon",
      "ponzu_gyudon_head",
      "ponzu_gyudon_large",
      "ponzu_gyudon_extra",
      "ponzu_gyudon_mega"
    ]
  },
  "menu_negirayuu_gyudon": {
    "id": "menu_negirayuu_gyudon",
    "name": "ねぎラー油牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negirayuu_gyudon_small",
      "negirayuu_gyudon",
      "negirayuu_gyudon_head",
      "negirayuu_gyudon_large",
      "negirayuu_gyudon_extra",
      "negirayuu_gyudon_mega"
    ]
  },
  "family_negirayuu_gyudon": {
    "id": "family_negirayuu_gyudon",
    "name": "ねぎラー油牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "negirayuu_gyudon_small",
      "negirayuu_gyudon",
      "negirayuu_gyudon_head",
      "negirayuu_gyudon_large",
      "negirayuu_gyudon_extra",
      "negirayuu_gyudon_mega"
    ]
  },
  "menu_mentai_gyudon": {
    "id": "menu_mentai_gyudon",
    "name": "明太高菜マヨ牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "mentai_gyudon_small",
      "mentai_gyudon",
      "mentai_gyudon_head",
      "mentai_gyudon_large",
      "mentai_gyudon_extra",
      "mentai_gyudon_mega"
    ]
  },
  "family_mentai_gyudon": {
    "id": "family_mentai_gyudon",
    "name": "明太高菜マヨ牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "mentai_gyudon_small",
      "mentai_gyudon",
      "mentai_gyudon_head",
      "mentai_gyudon_large",
      "mentai_gyudon_extra",
      "mentai_gyudon_mega"
    ]
  },
  "menu_butadon": {
    "id": "menu_butadon",
    "name": "豚丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "butadon_small",
      "butadon",
      "butadon_head",
      "butadon_large",
      "butadon_extra",
      "butadon_mega"
    ]
  },
  "family_butadon": {
    "id": "family_butadon",
    "name": "豚丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "butadon_small",
      "butadon",
      "butadon_head",
      "butadon_large",
      "butadon_extra",
      "butadon_mega"
    ]
  },
  "menu_cheese_butadon": {
    "id": "menu_cheese_butadon",
    "name": "チーズ豚丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "cheese_butadon_small",
      "cheese_butadon",
      "cheese_butadon_head",
      "cheese_butadon_large",
      "cheese_butadon_extra",
      "cheese_butadon_mega"
    ]
  },
  "family_cheese_butadon": {
    "id": "family_cheese_butadon",
    "name": "チーズ豚丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "cheese_butadon_small",
      "cheese_butadon",
      "cheese_butadon_head",
      "cheese_butadon_large",
      "cheese_butadon_extra",
      "cheese_butadon_mega"
    ]
  },
  "menu_kimchi_butadon": {
    "id": "menu_kimchi_butadon",
    "name": "キムチ豚丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "kimchi_butadon_small",
      "kimchi_butadon",
      "kimchi_butadon_head",
      "kimchi_butadon_large",
      "kimchi_butadon_extra",
      "kimchi_butadon_mega"
    ]
  },
  "family_kimchi_butadon": {
    "id": "family_kimchi_butadon",
    "name": "キムチ豚丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "kimchi_butadon_small",
      "kimchi_butadon",
      "kimchi_butadon_head",
      "kimchi_butadon_large",
      "kimchi_butadon_extra",
      "kimchi_butadon_mega"
    ]
  },
  "menu_negishio_butadon": {
    "id": "menu_negishio_butadon",
    "name": "ねぎ塩豚丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_butadon_small",
      "negishio_butadon",
      "negishio_butadon_head",
      "negishio_butadon_large",
      "negishio_butadon_extra",
      "negishio_butadon_mega"
    ]
  },
  "family_negishio_butadon": {
    "id": "family_negishio_butadon",
    "name": "ねぎ塩豚丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "negishio_butadon_small",
      "negishio_butadon",
      "negishio_butadon_head",
      "negishio_butadon_large",
      "negishio_butadon_extra",
      "negishio_butadon_mega"
    ]
  },
  "menu_negishio_karubidon": {
    "id": "menu_negishio_karubidon",
    "name": "ねぎ塩牛カルビ丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_karubidon_small",
      "negishio_karubidon",
      "negishio_karubidon_head",
      "negishio_karubidon_large",
      "negishio_karubidon_extra",
      "negishio_karubidon_mega"
    ]
  },
  "family_negishio_karubidon": {
    "id": "family_negishio_karubidon",
    "name": "ねぎ塩牛カルビ丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "negishio_karubidon_small",
      "negishio_karubidon",
      "negishio_karubidon_head",
      "negishio_karubidon_large",
      "negishio_karubidon_extra",
      "negishio_karubidon_mega"
    ]
  },
  "menu_stamina_don": {
    "id": "menu_stamina_don",
    "name": "スタミナ超特盛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "stamina_don"
    ]
  },
  "menu_karaage_don": {
    "id": "menu_karaage_don",
    "name": "から揚げ丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "karaage_don",
      "karaage_don_head",
      "karaage_don_large",
      "karaage_don_extra"
    ]
  },
  "family_karaage_don": {
    "id": "family_karaage_don",
    "name": "から揚げ丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "karaage_don",
      "karaage_don_head",
      "karaage_don_large",
      "karaage_don_extra"
    ]
  },
  "menu_karagyu": {
    "id": "menu_karagyu",
    "name": "から牛",
    "rank": 2,
    "source": "photo",
    "ids": [
      "karagyu",
      "karagyu_head",
      "karagyu_large",
      "karagyu_extra"
    ]
  },
  "family_karagyu": {
    "id": "family_karagyu",
    "name": "から牛制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "karagyu",
      "karagyu_head",
      "karagyu_large",
      "karagyu_extra"
    ]
  },
  "menu_tartar_karaage_don": {
    "id": "menu_tartar_karaage_don",
    "name": "タルタル南蛮から揚げ丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "tartar_karaage_don",
      "tartar_karaage_don_head",
      "tartar_karaage_don_large",
      "tartar_karaage_don_extra"
    ]
  },
  "family_tartar_karaage_don": {
    "id": "family_tartar_karaage_don",
    "name": "タルタル南蛮から揚げ丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "tartar_karaage_don",
      "tartar_karaage_don_head",
      "tartar_karaage_don_large",
      "tartar_karaage_don_extra"
    ]
  },
  "menu_ponzu_karaage_don": {
    "id": "menu_ponzu_karaage_don",
    "name": "鬼おろしポン酢から揚げ丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ponzu_karaage_don",
      "ponzu_karaage_don_head",
      "ponzu_karaage_don_large",
      "ponzu_karaage_don_extra"
    ]
  },
  "family_ponzu_karaage_don": {
    "id": "family_ponzu_karaage_don",
    "name": "鬼おろしポン酢から揚げ丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "ponzu_karaage_don",
      "ponzu_karaage_don_head",
      "ponzu_karaage_don_large",
      "ponzu_karaage_don_extra"
    ]
  },
  "menu_gyuyakiniku_don": {
    "id": "menu_gyuyakiniku_don",
    "name": "牛焼肉丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyuyakiniku_don",
      "gyuyakiniku_don_large"
    ]
  },
  "family_gyuyakiniku_don": {
    "id": "family_gyuyakiniku_don",
    "name": "牛焼肉丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "gyuyakiniku_don",
      "gyuyakiniku_don_large"
    ]
  },
  "menu_unaju": {
    "id": "menu_unaju",
    "name": "鰻重",
    "rank": 2,
    "source": "photo",
    "ids": [
      "unaju",
      "unaju_2"
    ]
  },
  "family_unaju": {
    "id": "family_unaju",
    "name": "鰻重制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "unaju",
      "unaju_2"
    ]
  },
  "menu_unaju_gyukobachi": {
    "id": "menu_unaju_gyukobachi",
    "name": "鰻重牛小鉢セット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "unaju_gyukobachi",
      "unaju_gyukobachi_2"
    ]
  },
  "family_unaju_gyukobachi": {
    "id": "family_unaju_gyukobachi",
    "name": "鰻重牛小鉢セット制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "unaju_gyukobachi",
      "unaju_gyukobachi_2"
    ]
  },
  "menu_gyusara": {
    "id": "menu_gyusara",
    "name": "牛皿定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyusara",
      "gyusara_large",
      "gyusara_extra"
    ]
  },
  "family_gyusara": {
    "id": "family_gyusara",
    "name": "牛皿定食制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "gyusara",
      "gyusara_large",
      "gyusara_extra"
    ]
  },
  "menu_gyusake": {
    "id": "menu_gyusake",
    "name": "牛鮭定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyusake"
    ]
  },
  "menu_gyusaba": {
    "id": "menu_gyusaba",
    "name": "牛さば定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyusaba"
    ]
  },
  "menu_gyuyakiniku_set": {
    "id": "menu_gyuyakiniku_set",
    "name": "牛鉄板焼肉定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyuyakiniku_set"
    ]
  },
  "menu_negishio_buta_set": {
    "id": "menu_negishio_buta_set",
    "name": "ねぎ塩豚定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_buta_set"
    ]
  },
  "menu_negishio_karubi_set": {
    "id": "menu_negishio_karubi_set",
    "name": "ねぎ塩牛カルビ定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_karubi_set"
    ]
  },
  "menu_karaage": {
    "id": "menu_karaage",
    "name": "から揚げ定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "karaage",
      "karaage_large",
      "karaage_extra"
    ]
  },
  "family_karaage": {
    "id": "family_karaage",
    "name": "から揚げ定食制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "karaage",
      "karaage_large",
      "karaage_extra"
    ]
  },
  "menu_tartar_karaage_set": {
    "id": "menu_tartar_karaage_set",
    "name": "タルタル南蛮から揚げ定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "tartar_karaage_set",
      "tartar_karaage_set_large",
      "tartar_karaage_set_extra"
    ]
  },
  "family_tartar_karaage_set": {
    "id": "family_tartar_karaage_set",
    "name": "タルタル南蛮から揚げ定食制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "tartar_karaage_set",
      "tartar_karaage_set_large",
      "tartar_karaage_set_extra"
    ]
  },
  "menu_ponzu_karaage_set": {
    "id": "menu_ponzu_karaage_set",
    "name": "鬼おろしポン酢から揚げ定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ponzu_karaage_set",
      "ponzu_karaage_set_large",
      "ponzu_karaage_set_extra"
    ]
  },
  "family_ponzu_karaage_set": {
    "id": "family_ponzu_karaage_set",
    "name": "鬼おろしポン酢から揚げ定食制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "ponzu_karaage_set",
      "ponzu_karaage_set_large",
      "ponzu_karaage_set_extra"
    ]
  },
  "menu_double_yakiniku": {
    "id": "menu_double_yakiniku",
    "name": "ダブル定食（牛皿・牛鉄板焼肉定食）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_yakiniku"
    ]
  },
  "menu_double_buta": {
    "id": "menu_double_buta",
    "name": "ダブル定食（牛皿・ねぎ塩豚定食）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_buta"
    ]
  },
  "menu_double_karubi": {
    "id": "menu_double_karubi",
    "name": "ダブル定食（牛皿・ねぎ塩牛カルビ定食）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_karubi"
    ]
  },
  "menu_double_karaage": {
    "id": "menu_double_karaage",
    "name": "ダブル定食（牛皿・から揚げ定食）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_karaage"
    ]
  },
  "menu_miso": {
    "id": "menu_miso",
    "name": "みそ汁",
    "rank": 2,
    "source": "photo",
    "ids": [
      "miso"
    ]
  },
  "menu_tonjiru": {
    "id": "menu_tonjiru",
    "name": "とん汁",
    "rank": 2,
    "source": "photo",
    "ids": [
      "tonjiru"
    ]
  },
  "menu_egg": {
    "id": "menu_egg",
    "name": "玉子",
    "rank": 2,
    "source": "photo",
    "ids": [
      "egg"
    ]
  },
  "menu_soft_egg": {
    "id": "menu_soft_egg",
    "name": "半熟玉子",
    "rank": 2,
    "source": "photo",
    "ids": [
      "soft_egg"
    ]
  },
  "menu_negitama": {
    "id": "menu_negitama",
    "name": "ねぎ玉子",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negitama"
    ]
  },
  "menu_oshinko": {
    "id": "menu_oshinko",
    "name": "お新香",
    "rank": 2,
    "source": "photo",
    "ids": [
      "oshinko"
    ]
  },
  "menu_kimchi": {
    "id": "menu_kimchi",
    "name": "キムチ",
    "rank": 2,
    "source": "photo",
    "ids": [
      "kimchi"
    ]
  },
  "menu_salad": {
    "id": "menu_salad",
    "name": "生野菜サラダ",
    "rank": 2,
    "source": "photo",
    "ids": [
      "salad"
    ]
  },
  "menu_potato_salad": {
    "id": "menu_potato_salad",
    "name": "ポテトサラダ",
    "rank": 2,
    "source": "photo",
    "ids": [
      "potato_salad"
    ]
  },
  "menu_natto": {
    "id": "menu_natto",
    "name": "納豆",
    "rank": 2,
    "source": "photo",
    "ids": [
      "natto"
    ]
  },
  "menu_nori": {
    "id": "menu_nori",
    "name": "のり",
    "rank": 2,
    "source": "photo",
    "ids": [
      "nori"
    ]
  },
  "menu_rice": {
    "id": "menu_rice",
    "name": "ご飯",
    "rank": 2,
    "source": "photo",
    "ids": [
      "rice"
    ]
  },
  "menu_cheese": {
    "id": "menu_cheese",
    "name": "クワトロチーズ",
    "rank": 2,
    "source": "photo",
    "ids": [
      "cheese"
    ]
  },
  "menu_negirayuu": {
    "id": "menu_negirayuu",
    "name": "ねぎラー油",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negirayuu"
    ]
  },
  "menu_negidaku": {
    "id": "menu_negidaku",
    "name": "ねぎだく",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negidaku"
    ]
  },
  "menu_nikudaku": {
    "id": "menu_nikudaku",
    "name": "肉だく（牛小鉢）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "nikudaku"
    ]
  },
  "menu_ponzu": {
    "id": "menu_ponzu",
    "name": "鬼おろしポン酢",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ponzu"
    ]
  },
  "menu_mentai": {
    "id": "menu_mentai",
    "name": "明太高菜マヨ",
    "rank": 2,
    "source": "photo",
    "ids": [
      "mentai"
    ]
  },
  "menu_karaage_single": {
    "id": "menu_karaage_single",
    "name": "から揚げ（単品）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "karaage_single"
    ]
  },
  "menu_salad_set": {
    "id": "menu_salad_set",
    "name": "サラダセット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "salad_set"
    ]
  },
  "menu_potato_salad_set": {
    "id": "menu_potato_salad_set",
    "name": "ポテトサラダセット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "potato_salad_set"
    ]
  },
  "menu_oshinko_set": {
    "id": "menu_oshinko_set",
    "name": "お新香セット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "oshinko_set"
    ]
  },
  "menu_kimchi_set": {
    "id": "menu_kimchi_set",
    "name": "キムチセット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "kimchi_set"
    ]
  },
  "menu_asari": {
    "id": "menu_asari",
    "name": "あさり汁",
    "rank": 2,
    "source": "photo",
    "ids": [
      "asari"
    ]
  },
  "menu_curry": {
    "id": "menu_curry",
    "name": "カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "curry"
    ]
  },
  "menu_gyu_curry": {
    "id": "menu_gyu_curry",
    "name": "牛カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyu_curry"
    ]
  },
  "menu_karaage_black_curry": {
    "id": "menu_karaage_black_curry",
    "name": "から揚げ黒カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "karaage_black_curry",
      "karaage_black_curry_rice_large"
    ]
  },
  "family_karaage_black_curry": {
    "id": "family_karaage_black_curry",
    "name": "から揚げ黒カレー制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "karaage_black_curry",
      "karaage_black_curry_rice_large"
    ]
  },
  "menu_black_curry": {
    "id": "menu_black_curry",
    "name": "黒カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "black_curry",
      "black_curry_rice_large"
    ]
  },
  "family_black_curry": {
    "id": "family_black_curry",
    "name": "黒カレー制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "black_curry",
      "black_curry_rice_large"
    ]
  },
  "menu_gyu_black_curry": {
    "id": "menu_gyu_black_curry",
    "name": "牛黒カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyu_black_curry",
      "gyu_black_curry_rice_large"
    ]
  },
  "family_gyu_black_curry": {
    "id": "family_gyu_black_curry",
    "name": "牛黒カレー制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "gyu_black_curry",
      "gyu_black_curry_rice_large"
    ]
  },
  "menu_nikudaku_black_curry": {
    "id": "menu_nikudaku_black_curry",
    "name": "肉だく牛黒カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "nikudaku_black_curry",
      "nikudaku_black_curry_rice_large"
    ]
  },
  "family_nikudaku_black_curry": {
    "id": "family_nikudaku_black_curry",
    "name": "肉だく牛黒カレー制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "nikudaku_black_curry",
      "nikudaku_black_curry_rice_large"
    ]
  },
  "menu_cheese_black_curry": {
    "id": "menu_cheese_black_curry",
    "name": "チーズ黒カレー",
    "rank": 2,
    "source": "photo",
    "ids": [
      "cheese_black_curry",
      "cheese_black_curry_rice_large"
    ]
  },
  "family_cheese_black_curry": {
    "id": "family_cheese_black_curry",
    "name": "チーズ黒カレー制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "cheese_black_curry",
      "cheese_black_curry_rice_large"
    ]
  },
  "menu_asagyu": {
    "id": "menu_asagyu",
    "name": "朝牛セット",
    "rank": 2,
    "source": "photo",
    "ids": [
      "asagyu_small",
      "asagyu",
      "asagyu_head",
      "asagyu_large",
      "asagyu_extra",
      "asagyu_mega"
    ]
  },
  "family_asagyu": {
    "id": "family_asagyu",
    "name": "朝牛セット制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "asagyu_small",
      "asagyu",
      "asagyu_head",
      "asagyu_large",
      "asagyu_extra",
      "asagyu_mega"
    ]
  },
  "menu_natto_set": {
    "id": "menu_natto_set",
    "name": "納豆定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "natto_set"
    ]
  },
  "menu_natto_gyu_set": {
    "id": "menu_natto_gyu_set",
    "name": "納豆牛小鉢定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "natto_gyu_set"
    ]
  },
  "menu_ham_natto_set": {
    "id": "menu_ham_natto_set",
    "name": "ハムエッグ納豆定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ham_natto_set"
    ]
  },
  "menu_ham_gyu_set": {
    "id": "menu_ham_gyu_set",
    "name": "ハムエッグ牛小鉢定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "ham_gyu_set"
    ]
  },
  "menu_double_ham_natto": {
    "id": "menu_double_ham_natto",
    "name": "Wハムエッグ納豆定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_ham_natto"
    ]
  },
  "menu_double_ham_gyu": {
    "id": "menu_double_ham_gyu",
    "name": "Wハムエッグ牛小鉢定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "double_ham_gyu"
    ]
  },
  "menu_yakizakana_set": {
    "id": "menu_yakizakana_set",
    "name": "焼魚定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "yakizakana_set"
    ]
  },
  "menu_yakizakana_gyu_set": {
    "id": "menu_yakizakana_gyu_set",
    "name": "焼魚牛小鉢定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "yakizakana_gyu_set"
    ]
  },
  "menu_tokuasa": {
    "id": "menu_tokuasa",
    "name": "特朝定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "tokuasa"
    ]
  },
  "menu_shiosaba_set": {
    "id": "menu_shiosaba_set",
    "name": "塩さば定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "shiosaba_set"
    ]
  },
  "menu_shiosaba_gyu_set": {
    "id": "menu_shiosaba_gyu_set",
    "name": "塩さば牛小鉢定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "shiosaba_gyu_set"
    ]
  },
  "menu_shiosaba_tokuasa": {
    "id": "menu_shiosaba_tokuasa",
    "name": "塩さば特朝定食",
    "rank": 2,
    "source": "photo",
    "ids": [
      "shiosaba_tokuasa"
    ]
  },
  "menu_gyu_plate": {
    "id": "menu_gyu_plate",
    "name": "牛皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyu_plate",
      "gyu_plate_large",
      "gyu_plate_extra"
    ]
  },
  "family_gyu_plate": {
    "id": "family_gyu_plate",
    "name": "牛皿制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "gyu_plate",
      "gyu_plate_large",
      "gyu_plate_extra"
    ]
  },
  "menu_buta_plate": {
    "id": "menu_buta_plate",
    "name": "豚皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "buta_plate",
      "buta_plate_large",
      "buta_plate_extra"
    ]
  },
  "family_buta_plate": {
    "id": "family_buta_plate",
    "name": "豚皿制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "buta_plate",
      "buta_plate_large",
      "buta_plate_extra"
    ]
  },
  "menu_negishio_buta_plate": {
    "id": "menu_negishio_buta_plate",
    "name": "ねぎ塩豚皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_buta_plate"
    ]
  },
  "menu_negishio_karubi_plate": {
    "id": "menu_negishio_karubi_plate",
    "name": "ねぎ塩牛カルビ皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "negishio_karubi_plate"
    ]
  },
  "menu_gyuyakiniku_plate": {
    "id": "menu_gyuyakiniku_plate",
    "name": "牛鉄板焼肉皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyuyakiniku_plate"
    ]
  },
  "menu_saba_single": {
    "id": "menu_saba_single",
    "name": "塩さば（単品）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "saba_single"
    ]
  },
  "menu_sake_single": {
    "id": "menu_sake_single",
    "name": "鮭（単品）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "sake_single"
    ]
  },
  "menu_una_plate": {
    "id": "menu_una_plate",
    "name": "鰻皿",
    "rank": 2,
    "source": "photo",
    "ids": [
      "una_plate",
      "una_plate_2",
      "una_plate_3"
    ]
  },
  "family_una_plate": {
    "id": "family_una_plate",
    "name": "鰻皿制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "una_plate",
      "una_plate_2",
      "una_plate_3"
    ]
  },
  "menu_gyusuki_nabe": {
    "id": "menu_gyusuki_nabe",
    "name": "牛すき鍋膳",
    "rank": 2,
    "source": "photo",
    "ids": [
      "gyusuki_nabe"
    ]
  },
  "limited_gyusuki_nabe": {
    "id": "limited_gyusuki_nabe",
    "name": "牛すき鍋膳",
    "rank": 5,
    "source": "limited",
    "ids": [
      "gyusuki_nabe"
    ]
  },
  "menu_sundubu_nabe": {
    "id": "menu_sundubu_nabe",
    "name": "牛スンドゥブチゲ鍋膳",
    "rank": 2,
    "source": "photo",
    "ids": [
      "sundubu_nabe"
    ]
  },
  "limited_sundubu_nabe": {
    "id": "limited_sundubu_nabe",
    "name": "牛スンドゥブチゲ鍋膳",
    "rank": 5,
    "source": "limited",
    "ids": [
      "sundubu_nabe"
    ]
  },
  "menu_sundubu_single": {
    "id": "menu_sundubu_single",
    "name": "牛スンドゥブチゲ鍋（単品）",
    "rank": 2,
    "source": "photo",
    "ids": [
      "sundubu_single"
    ]
  },
  "limited_sundubu_single": {
    "id": "limited_sundubu_single",
    "name": "牛スンドゥブチゲ鍋（単品）",
    "rank": 5,
    "source": "limited",
    "ids": [
      "sundubu_single"
    ]
  },
  "menu_tororookura_gyudon": {
    "id": "menu_tororookura_gyudon",
    "name": "とろろおくら牛丼",
    "rank": 2,
    "source": "photo",
    "ids": [
      "tororookura_gyudon_small",
      "tororookura_gyudon",
      "tororookura_gyudon_head",
      "tororookura_gyudon_large",
      "tororookura_gyudon_extra",
      "tororookura_gyudon_mega"
    ]
  },
  "family_tororookura_gyudon": {
    "id": "family_tororookura_gyudon",
    "name": "とろろおくら牛丼制覇",
    "rank": 3,
    "source": "photo_all",
    "ids": [
      "tororookura_gyudon_small",
      "tororookura_gyudon",
      "tororookura_gyudon_head",
      "tororookura_gyudon_large",
      "tororookura_gyudon_extra",
      "tororookura_gyudon_mega"
    ]
  },
  "limited_tororookura_gyudon": {
    "id": "limited_tororookura_gyudon",
    "name": "とろろおくら牛丼",
    "rank": 5,
    "source": "limited",
    "ids": [
      "tororookura_gyudon_small",
      "tororookura_gyudon",
      "tororookura_gyudon_head",
      "tororookura_gyudon_large",
      "tororookura_gyudon_extra",
      "tororookura_gyudon_mega"
    ]
  },
  "size_0_0": {
    "id": "size_0_0",
    "name": "小盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_small",
      "nikudaku_gyudon_small",
      "negidaku_gyudon_small",
      "negitama_gyudon_small",
      "cheese_gyudon_small",
      "kimchi_gyudon_small",
      "ponzu_gyudon_small",
      "negirayuu_gyudon_small",
      "mentai_gyudon_small",
      "butadon_small",
      "cheese_butadon_small",
      "kimchi_butadon_small",
      "negishio_butadon_small",
      "negishio_karubidon_small",
      "asagyu_small"
    ],
    "need": 5
  },
  "size_0_1": {
    "id": "size_0_1",
    "name": "小盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_small",
      "nikudaku_gyudon_small",
      "negidaku_gyudon_small",
      "negitama_gyudon_small",
      "cheese_gyudon_small",
      "kimchi_gyudon_small",
      "ponzu_gyudon_small",
      "negirayuu_gyudon_small",
      "mentai_gyudon_small",
      "butadon_small",
      "cheese_butadon_small",
      "kimchi_butadon_small",
      "negishio_butadon_small",
      "negishio_karubidon_small",
      "asagyu_small"
    ],
    "need": 10
  },
  "size_0_2": {
    "id": "size_0_2",
    "name": "小盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_small",
      "nikudaku_gyudon_small",
      "negidaku_gyudon_small",
      "negitama_gyudon_small",
      "cheese_gyudon_small",
      "kimchi_gyudon_small",
      "ponzu_gyudon_small",
      "negirayuu_gyudon_small",
      "mentai_gyudon_small",
      "butadon_small",
      "cheese_butadon_small",
      "kimchi_butadon_small",
      "negishio_butadon_small",
      "negishio_karubidon_small",
      "asagyu_small"
    ],
    "need": 20
  },
  "size_0_all": {
    "id": "size_0_all",
    "name": "小盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon_small",
      "nikudaku_gyudon_small",
      "negidaku_gyudon_small",
      "negitama_gyudon_small",
      "cheese_gyudon_small",
      "kimchi_gyudon_small",
      "ponzu_gyudon_small",
      "negirayuu_gyudon_small",
      "mentai_gyudon_small",
      "butadon_small",
      "cheese_butadon_small",
      "kimchi_butadon_small",
      "negishio_butadon_small",
      "negishio_karubidon_small",
      "asagyu_small"
    ]
  },
  "size_1_0": {
    "id": "size_1_0",
    "name": "並盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon",
      "nikudaku_gyudon",
      "negidaku_gyudon",
      "negitama_gyudon",
      "cheese_gyudon",
      "kimchi_gyudon",
      "ponzu_gyudon",
      "negirayuu_gyudon",
      "mentai_gyudon",
      "butadon",
      "cheese_butadon",
      "kimchi_butadon",
      "negishio_butadon",
      "negishio_karubidon",
      "karaage_don",
      "karagyu",
      "tartar_karaage_don",
      "ponzu_karaage_don",
      "gyuyakiniku_don",
      "gyusara",
      "karaage",
      "tartar_karaage_set",
      "ponzu_karaage_set",
      "asagyu",
      "gyu_plate",
      "buta_plate"
    ],
    "need": 5
  },
  "size_1_1": {
    "id": "size_1_1",
    "name": "並盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon",
      "nikudaku_gyudon",
      "negidaku_gyudon",
      "negitama_gyudon",
      "cheese_gyudon",
      "kimchi_gyudon",
      "ponzu_gyudon",
      "negirayuu_gyudon",
      "mentai_gyudon",
      "butadon",
      "cheese_butadon",
      "kimchi_butadon",
      "negishio_butadon",
      "negishio_karubidon",
      "karaage_don",
      "karagyu",
      "tartar_karaage_don",
      "ponzu_karaage_don",
      "gyuyakiniku_don",
      "gyusara",
      "karaage",
      "tartar_karaage_set",
      "ponzu_karaage_set",
      "asagyu",
      "gyu_plate",
      "buta_plate"
    ],
    "need": 10
  },
  "size_1_2": {
    "id": "size_1_2",
    "name": "並盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon",
      "nikudaku_gyudon",
      "negidaku_gyudon",
      "negitama_gyudon",
      "cheese_gyudon",
      "kimchi_gyudon",
      "ponzu_gyudon",
      "negirayuu_gyudon",
      "mentai_gyudon",
      "butadon",
      "cheese_butadon",
      "kimchi_butadon",
      "negishio_butadon",
      "negishio_karubidon",
      "karaage_don",
      "karagyu",
      "tartar_karaage_don",
      "ponzu_karaage_don",
      "gyuyakiniku_don",
      "gyusara",
      "karaage",
      "tartar_karaage_set",
      "ponzu_karaage_set",
      "asagyu",
      "gyu_plate",
      "buta_plate"
    ],
    "need": 20
  },
  "size_1_all": {
    "id": "size_1_all",
    "name": "並盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon",
      "nikudaku_gyudon",
      "negidaku_gyudon",
      "negitama_gyudon",
      "cheese_gyudon",
      "kimchi_gyudon",
      "ponzu_gyudon",
      "negirayuu_gyudon",
      "mentai_gyudon",
      "butadon",
      "cheese_butadon",
      "kimchi_butadon",
      "negishio_butadon",
      "negishio_karubidon",
      "karaage_don",
      "karagyu",
      "tartar_karaage_don",
      "ponzu_karaage_don",
      "gyuyakiniku_don",
      "gyusara",
      "karaage",
      "tartar_karaage_set",
      "ponzu_karaage_set",
      "asagyu",
      "gyu_plate",
      "buta_plate"
    ]
  },
  "size_2_0": {
    "id": "size_2_0",
    "name": "アタマ好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_head",
      "nikudaku_gyudon_head",
      "negidaku_gyudon_head",
      "negitama_gyudon_head",
      "cheese_gyudon_head",
      "kimchi_gyudon_head",
      "ponzu_gyudon_head",
      "negirayuu_gyudon_head",
      "mentai_gyudon_head",
      "butadon_head",
      "cheese_butadon_head",
      "kimchi_butadon_head",
      "negishio_butadon_head",
      "negishio_karubidon_head",
      "karaage_don_head",
      "karagyu_head",
      "tartar_karaage_don_head",
      "ponzu_karaage_don_head",
      "asagyu_head"
    ],
    "need": 5
  },
  "size_2_1": {
    "id": "size_2_1",
    "name": "アタマ推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_head",
      "nikudaku_gyudon_head",
      "negidaku_gyudon_head",
      "negitama_gyudon_head",
      "cheese_gyudon_head",
      "kimchi_gyudon_head",
      "ponzu_gyudon_head",
      "negirayuu_gyudon_head",
      "mentai_gyudon_head",
      "butadon_head",
      "cheese_butadon_head",
      "kimchi_butadon_head",
      "negishio_butadon_head",
      "negishio_karubidon_head",
      "karaage_don_head",
      "karagyu_head",
      "tartar_karaage_don_head",
      "ponzu_karaage_don_head",
      "asagyu_head"
    ],
    "need": 10
  },
  "size_2_2": {
    "id": "size_2_2",
    "name": "アタママスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_head",
      "nikudaku_gyudon_head",
      "negidaku_gyudon_head",
      "negitama_gyudon_head",
      "cheese_gyudon_head",
      "kimchi_gyudon_head",
      "ponzu_gyudon_head",
      "negirayuu_gyudon_head",
      "mentai_gyudon_head",
      "butadon_head",
      "cheese_butadon_head",
      "kimchi_butadon_head",
      "negishio_butadon_head",
      "negishio_karubidon_head",
      "karaage_don_head",
      "karagyu_head",
      "tartar_karaage_don_head",
      "ponzu_karaage_don_head",
      "asagyu_head"
    ],
    "need": 20
  },
  "size_2_all": {
    "id": "size_2_all",
    "name": "アタマの覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon_head",
      "nikudaku_gyudon_head",
      "negidaku_gyudon_head",
      "negitama_gyudon_head",
      "cheese_gyudon_head",
      "kimchi_gyudon_head",
      "ponzu_gyudon_head",
      "negirayuu_gyudon_head",
      "mentai_gyudon_head",
      "butadon_head",
      "cheese_butadon_head",
      "kimchi_butadon_head",
      "negishio_butadon_head",
      "negishio_karubidon_head",
      "karaage_don_head",
      "karagyu_head",
      "tartar_karaage_don_head",
      "ponzu_karaage_don_head",
      "asagyu_head"
    ]
  },
  "size_3_0": {
    "id": "size_3_0",
    "name": "大盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_large",
      "nikudaku_gyudon_large",
      "negidaku_gyudon_large",
      "negitama_gyudon_large",
      "cheese_gyudon_large",
      "kimchi_gyudon_large",
      "ponzu_gyudon_large",
      "negirayuu_gyudon_large",
      "mentai_gyudon_large",
      "butadon_large",
      "cheese_butadon_large",
      "kimchi_butadon_large",
      "negishio_butadon_large",
      "negishio_karubidon_large",
      "karaage_don_large",
      "karagyu_large",
      "tartar_karaage_don_large",
      "ponzu_karaage_don_large",
      "gyuyakiniku_don_large",
      "gyusara_large",
      "karaage_large",
      "tartar_karaage_set_large",
      "ponzu_karaage_set_large",
      "asagyu_large",
      "gyu_plate_large",
      "buta_plate_large"
    ],
    "need": 5
  },
  "size_3_1": {
    "id": "size_3_1",
    "name": "大盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_large",
      "nikudaku_gyudon_large",
      "negidaku_gyudon_large",
      "negitama_gyudon_large",
      "cheese_gyudon_large",
      "kimchi_gyudon_large",
      "ponzu_gyudon_large",
      "negirayuu_gyudon_large",
      "mentai_gyudon_large",
      "butadon_large",
      "cheese_butadon_large",
      "kimchi_butadon_large",
      "negishio_butadon_large",
      "negishio_karubidon_large",
      "karaage_don_large",
      "karagyu_large",
      "tartar_karaage_don_large",
      "ponzu_karaage_don_large",
      "gyuyakiniku_don_large",
      "gyusara_large",
      "karaage_large",
      "tartar_karaage_set_large",
      "ponzu_karaage_set_large",
      "asagyu_large",
      "gyu_plate_large",
      "buta_plate_large"
    ],
    "need": 10
  },
  "size_3_2": {
    "id": "size_3_2",
    "name": "大盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_large",
      "nikudaku_gyudon_large",
      "negidaku_gyudon_large",
      "negitama_gyudon_large",
      "cheese_gyudon_large",
      "kimchi_gyudon_large",
      "ponzu_gyudon_large",
      "negirayuu_gyudon_large",
      "mentai_gyudon_large",
      "butadon_large",
      "cheese_butadon_large",
      "kimchi_butadon_large",
      "negishio_butadon_large",
      "negishio_karubidon_large",
      "karaage_don_large",
      "karagyu_large",
      "tartar_karaage_don_large",
      "ponzu_karaage_don_large",
      "gyuyakiniku_don_large",
      "gyusara_large",
      "karaage_large",
      "tartar_karaage_set_large",
      "ponzu_karaage_set_large",
      "asagyu_large",
      "gyu_plate_large",
      "buta_plate_large"
    ],
    "need": 20
  },
  "size_3_all": {
    "id": "size_3_all",
    "name": "大盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon_large",
      "nikudaku_gyudon_large",
      "negidaku_gyudon_large",
      "negitama_gyudon_large",
      "cheese_gyudon_large",
      "kimchi_gyudon_large",
      "ponzu_gyudon_large",
      "negirayuu_gyudon_large",
      "mentai_gyudon_large",
      "butadon_large",
      "cheese_butadon_large",
      "kimchi_butadon_large",
      "negishio_butadon_large",
      "negishio_karubidon_large",
      "karaage_don_large",
      "karagyu_large",
      "tartar_karaage_don_large",
      "ponzu_karaage_don_large",
      "gyuyakiniku_don_large",
      "gyusara_large",
      "karaage_large",
      "tartar_karaage_set_large",
      "ponzu_karaage_set_large",
      "asagyu_large",
      "gyu_plate_large",
      "buta_plate_large"
    ]
  },
  "size_4_0": {
    "id": "size_4_0",
    "name": "特盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_extra",
      "nikudaku_gyudon_extra",
      "negidaku_gyudon_extra",
      "negitama_gyudon_extra",
      "cheese_gyudon_extra",
      "kimchi_gyudon_extra",
      "ponzu_gyudon_extra",
      "negirayuu_gyudon_extra",
      "mentai_gyudon_extra",
      "butadon_extra",
      "cheese_butadon_extra",
      "kimchi_butadon_extra",
      "negishio_butadon_extra",
      "negishio_karubidon_extra",
      "karaage_don_extra",
      "karagyu_extra",
      "tartar_karaage_don_extra",
      "ponzu_karaage_don_extra",
      "gyusara_extra",
      "karaage_extra",
      "tartar_karaage_set_extra",
      "ponzu_karaage_set_extra",
      "asagyu_extra",
      "gyu_plate_extra",
      "buta_plate_extra"
    ],
    "need": 5
  },
  "size_4_1": {
    "id": "size_4_1",
    "name": "特盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_extra",
      "nikudaku_gyudon_extra",
      "negidaku_gyudon_extra",
      "negitama_gyudon_extra",
      "cheese_gyudon_extra",
      "kimchi_gyudon_extra",
      "ponzu_gyudon_extra",
      "negirayuu_gyudon_extra",
      "mentai_gyudon_extra",
      "butadon_extra",
      "cheese_butadon_extra",
      "kimchi_butadon_extra",
      "negishio_butadon_extra",
      "negishio_karubidon_extra",
      "karaage_don_extra",
      "karagyu_extra",
      "tartar_karaage_don_extra",
      "ponzu_karaage_don_extra",
      "gyusara_extra",
      "karaage_extra",
      "tartar_karaage_set_extra",
      "ponzu_karaage_set_extra",
      "asagyu_extra",
      "gyu_plate_extra",
      "buta_plate_extra"
    ],
    "need": 10
  },
  "size_4_2": {
    "id": "size_4_2",
    "name": "特盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_extra",
      "nikudaku_gyudon_extra",
      "negidaku_gyudon_extra",
      "negitama_gyudon_extra",
      "cheese_gyudon_extra",
      "kimchi_gyudon_extra",
      "ponzu_gyudon_extra",
      "negirayuu_gyudon_extra",
      "mentai_gyudon_extra",
      "butadon_extra",
      "cheese_butadon_extra",
      "kimchi_butadon_extra",
      "negishio_butadon_extra",
      "negishio_karubidon_extra",
      "karaage_don_extra",
      "karagyu_extra",
      "tartar_karaage_don_extra",
      "ponzu_karaage_don_extra",
      "gyusara_extra",
      "karaage_extra",
      "tartar_karaage_set_extra",
      "ponzu_karaage_set_extra",
      "asagyu_extra",
      "gyu_plate_extra",
      "buta_plate_extra"
    ],
    "need": 20
  },
  "size_4_all": {
    "id": "size_4_all",
    "name": "特盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon_extra",
      "nikudaku_gyudon_extra",
      "negidaku_gyudon_extra",
      "negitama_gyudon_extra",
      "cheese_gyudon_extra",
      "kimchi_gyudon_extra",
      "ponzu_gyudon_extra",
      "negirayuu_gyudon_extra",
      "mentai_gyudon_extra",
      "butadon_extra",
      "cheese_butadon_extra",
      "kimchi_butadon_extra",
      "negishio_butadon_extra",
      "negishio_karubidon_extra",
      "karaage_don_extra",
      "karagyu_extra",
      "tartar_karaage_don_extra",
      "ponzu_karaage_don_extra",
      "gyusara_extra",
      "karaage_extra",
      "tartar_karaage_set_extra",
      "ponzu_karaage_set_extra",
      "asagyu_extra",
      "gyu_plate_extra",
      "buta_plate_extra"
    ]
  },
  "size_5_0": {
    "id": "size_5_0",
    "name": "超特盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_mega",
      "nikudaku_gyudon_mega",
      "negidaku_gyudon_mega",
      "negitama_gyudon_mega",
      "cheese_gyudon_mega",
      "kimchi_gyudon_mega",
      "ponzu_gyudon_mega",
      "negirayuu_gyudon_mega",
      "mentai_gyudon_mega",
      "butadon_mega",
      "cheese_butadon_mega",
      "kimchi_butadon_mega",
      "negishio_butadon_mega",
      "negishio_karubidon_mega",
      "stamina_don",
      "asagyu_mega"
    ],
    "need": 5
  },
  "size_5_1": {
    "id": "size_5_1",
    "name": "超特盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_mega",
      "nikudaku_gyudon_mega",
      "negidaku_gyudon_mega",
      "negitama_gyudon_mega",
      "cheese_gyudon_mega",
      "kimchi_gyudon_mega",
      "ponzu_gyudon_mega",
      "negirayuu_gyudon_mega",
      "mentai_gyudon_mega",
      "butadon_mega",
      "cheese_butadon_mega",
      "kimchi_butadon_mega",
      "negishio_butadon_mega",
      "negishio_karubidon_mega",
      "stamina_don",
      "asagyu_mega"
    ],
    "need": 10
  },
  "size_5_2": {
    "id": "size_5_2",
    "name": "超特盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "gyudon_mega",
      "nikudaku_gyudon_mega",
      "negidaku_gyudon_mega",
      "negitama_gyudon_mega",
      "cheese_gyudon_mega",
      "kimchi_gyudon_mega",
      "ponzu_gyudon_mega",
      "negirayuu_gyudon_mega",
      "mentai_gyudon_mega",
      "butadon_mega",
      "cheese_butadon_mega",
      "kimchi_butadon_mega",
      "negishio_butadon_mega",
      "negishio_karubidon_mega",
      "stamina_don",
      "asagyu_mega"
    ],
    "need": 20
  },
  "size_5_all": {
    "id": "size_5_all",
    "name": "超特盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "gyudon_mega",
      "nikudaku_gyudon_mega",
      "negidaku_gyudon_mega",
      "negitama_gyudon_mega",
      "cheese_gyudon_mega",
      "kimchi_gyudon_mega",
      "ponzu_gyudon_mega",
      "negirayuu_gyudon_mega",
      "mentai_gyudon_mega",
      "butadon_mega",
      "cheese_butadon_mega",
      "kimchi_butadon_mega",
      "negishio_butadon_mega",
      "negishio_karubidon_mega",
      "stamina_don",
      "asagyu_mega"
    ]
  },
  "size_6_0": {
    "id": "size_6_0",
    "name": "一枚盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju",
      "unaju_gyukobachi",
      "una_plate"
    ],
    "need": 5
  },
  "size_6_1": {
    "id": "size_6_1",
    "name": "一枚盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju",
      "unaju_gyukobachi",
      "una_plate"
    ],
    "need": 10
  },
  "size_6_2": {
    "id": "size_6_2",
    "name": "一枚盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju",
      "unaju_gyukobachi",
      "una_plate"
    ],
    "need": 20
  },
  "size_6_all": {
    "id": "size_6_all",
    "name": "一枚盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "unaju",
      "unaju_gyukobachi",
      "una_plate"
    ]
  },
  "size_7_0": {
    "id": "size_7_0",
    "name": "二枚盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju_2",
      "unaju_gyukobachi_2",
      "una_plate_2"
    ],
    "need": 5
  },
  "size_7_1": {
    "id": "size_7_1",
    "name": "二枚盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju_2",
      "unaju_gyukobachi_2",
      "una_plate_2"
    ],
    "need": 10
  },
  "size_7_2": {
    "id": "size_7_2",
    "name": "二枚盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "unaju_2",
      "unaju_gyukobachi_2",
      "una_plate_2"
    ],
    "need": 20
  },
  "size_7_all": {
    "id": "size_7_all",
    "name": "二枚盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "unaju_2",
      "unaju_gyukobachi_2",
      "una_plate_2"
    ]
  },
  "size_8_0": {
    "id": "size_8_0",
    "name": "三枚盛好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "una_plate_3"
    ],
    "need": 5
  },
  "size_8_1": {
    "id": "size_8_1",
    "name": "三枚盛推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "una_plate_3"
    ],
    "need": 10
  },
  "size_8_2": {
    "id": "size_8_2",
    "name": "三枚盛マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "una_plate_3"
    ],
    "need": 20
  },
  "size_8_all": {
    "id": "size_8_all",
    "name": "三枚盛の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "una_plate_3"
    ]
  },
  "size_9_0": {
    "id": "size_9_0",
    "name": "ご飯増量好き",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "karaage_black_curry_rice_large",
      "black_curry_rice_large",
      "gyu_black_curry_rice_large",
      "nikudaku_black_curry_rice_large",
      "cheese_black_curry_rice_large"
    ],
    "need": 5
  },
  "size_9_1": {
    "id": "size_9_1",
    "name": "ご飯増量推し",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "karaage_black_curry_rice_large",
      "black_curry_rice_large",
      "gyu_black_curry_rice_large",
      "nikudaku_black_curry_rice_large",
      "cheese_black_curry_rice_large"
    ],
    "need": 10
  },
  "size_9_2": {
    "id": "size_9_2",
    "name": "ご飯増量マスター",
    "rank": 3,
    "source": "order_count",
    "ids": [
      "karaage_black_curry_rice_large",
      "black_curry_rice_large",
      "gyu_black_curry_rice_large",
      "nikudaku_black_curry_rice_large",
      "cheese_black_curry_rice_large"
    ],
    "need": 20
  },
  "size_9_all": {
    "id": "size_9_all",
    "name": "ご飯増量の覇者",
    "rank": 4,
    "source": "order_all",
    "ids": [
      "karaage_black_curry_rice_large",
      "black_curry_rice_large",
      "gyu_black_curry_rice_large",
      "nikudaku_black_curry_rice_large",
      "cheese_black_curry_rice_large"
    ]
  },
  "upload_menu_1": {
    "id": "upload_menu_1",
    "name": "初めて",
    "rank": 4,
    "source": "upload_menu",
    "need": 1
  },
  "upload_menu_2": {
    "id": "upload_menu_2",
    "name": "チャレンジ",
    "rank": 4,
    "source": "upload_menu",
    "need": 2
  },
  "upload_menu_3": {
    "id": "upload_menu_3",
    "name": "写真家",
    "rank": 4,
    "source": "upload_menu",
    "need": 3
  },
  "upload_menu_4": {
    "id": "upload_menu_4",
    "name": "マイスター",
    "rank": 4,
    "source": "upload_menu",
    "need": 4
  },
  "upload_menu_5": {
    "id": "upload_menu_5",
    "name": "凄腕",
    "rank": 4,
    "source": "upload_menu",
    "need": 5
  },
  "upload_menu_6": {
    "id": "upload_menu_6",
    "name": "カメラマン",
    "rank": 4,
    "source": "upload_menu",
    "need": 6
  },
  "upload_menu_7": {
    "id": "upload_menu_7",
    "name": "相棒",
    "rank": 4,
    "source": "upload_menu",
    "need": 7
  },
  "upload_menu_8": {
    "id": "upload_menu_8",
    "name": "常連",
    "rank": 4,
    "source": "upload_menu",
    "need": 8
  },
  "upload_menu_9": {
    "id": "upload_menu_9",
    "name": "専属",
    "rank": 4,
    "source": "upload_menu",
    "need": 9
  },
  "upload_menu_10": {
    "id": "upload_menu_10",
    "name": "神様",
    "rank": 4,
    "source": "upload_menu",
    "need": 10
  },
  "upload_mochi_1": {
    "id": "upload_mochi_1",
    "name": "もち〜",
    "rank": 4,
    "source": "upload_mochi",
    "need": 1
  },
  "upload_mochi_2": {
    "id": "upload_mochi_2",
    "name": "もち好き",
    "rank": 4,
    "source": "upload_mochi",
    "need": 2
  },
  "upload_mochi_3": {
    "id": "upload_mochi_3",
    "name": "もち推し",
    "rank": 4,
    "source": "upload_mochi",
    "need": 3
  },
  "upload_mochi_4": {
    "id": "upload_mochi_4",
    "name": "フォトスタジオ",
    "rank": 4,
    "source": "upload_mochi",
    "need": 4
  },
  "upload_mochi_5": {
    "id": "upload_mochi_5",
    "name": "もち写真家",
    "rank": 4,
    "source": "upload_mochi",
    "need": 5
  },
  "upload_mochi_6": {
    "id": "upload_mochi_6",
    "name": "名誉",
    "rank": 4,
    "source": "upload_mochi",
    "need": 6
  },
  "upload_mochi_7": {
    "id": "upload_mochi_7",
    "name": "もち研究者",
    "rank": 4,
    "source": "upload_mochi",
    "need": 7
  },
  "upload_mochi_8": {
    "id": "upload_mochi_8",
    "name": "もち観察者",
    "rank": 4,
    "source": "upload_mochi",
    "need": 8
  },
  "upload_mochi_9": {
    "id": "upload_mochi_9",
    "name": "もちと暮らす者",
    "rank": 4,
    "source": "upload_mochi",
    "need": 9
  },
  "upload_mochi_10": {
    "id": "upload_mochi_10",
    "name": "もちは人生",
    "rank": 4,
    "source": "upload_mochi",
    "need": 10
  },
  "limited_any": {
    "id": "limited_any",
    "name": "期間限定",
    "rank": 5,
    "source": "limited",
    "ids": [
      "gyusuki_nabe",
      "sundubu_nabe",
      "sundubu_single",
      "tororookura_gyudon_small",
      "tororookura_gyudon",
      "tororookura_gyudon_head",
      "tororookura_gyudon_large",
      "tororookura_gyudon_extra",
      "tororookura_gyudon_mega"
    ]
  },
  "veteran": {
    "id": "veteran",
    "name": "古参",
    "rank": 6,
    "source": "veteran"
  },
  "hall_rainbow_1": {
    "id": "hall_rainbow_1",
    "name": "ナイトオブオールラウンド",
    "rank": 6,
    "source": "hall"
  },
  "hall_rainbow_2": {
    "id": "hall_rainbow_2",
    "name": "忠誠の騎士",
    "rank": 6,
    "source": "hall"
  },
  "hall_rainbow_3": {
    "id": "hall_rainbow_3",
    "name": "桂城泉のことならなんでも聞く人",
    "rank": 6,
    "source": "hall"
  },
  "hall_challenger": {
    "id": "hall_challenger",
    "name": "気まぐれ挑戦者",
    "rank": 4,
    "source": "legacy"
  },
  "hall_master": {
    "id": "hall_master",
    "name": "猛者認定",
    "rank": 6,
    "source": "legacy"
  },
  "friend_2_1": {
    "id": "friend_2_1",
    "name": "馴染み",
    "rank": 2,
    "source": "friendship",
    "need": 2
  },
  "friend_2_2": {
    "id": "friend_2_2",
    "name": "いらっしゃいませ",
    "rank": 2,
    "source": "friendship",
    "need": 2
  },
  "friend_3_1": {
    "id": "friend_3_1",
    "name": "楽しみ",
    "rank": 2,
    "source": "friendship",
    "need": 3
  },
  "friend_3_2": {
    "id": "friend_3_2",
    "name": "うまい",
    "rank": 2,
    "source": "friendship",
    "need": 3
  },
  "friend_4_1": {
    "id": "friend_4_1",
    "name": "常連",
    "rank": 2,
    "source": "friendship",
    "need": 4
  },
  "friend_4_2": {
    "id": "friend_4_2",
    "name": "デート",
    "rank": 2,
    "source": "friendship",
    "need": 4
  },
  "friend_5_1": {
    "id": "friend_5_1",
    "name": "桂城",
    "rank": 2,
    "source": "friendship",
    "need": 5
  },
  "friend_5_2": {
    "id": "friend_5_2",
    "name": "泉",
    "rank": 2,
    "source": "friendship",
    "need": 5
  },
  "friend_6_1": {
    "id": "friend_6_1",
    "name": "何にする？",
    "rank": 3,
    "source": "friendship",
    "need": 6
  },
  "friend_6_2": {
    "id": "friend_6_2",
    "name": "迷うね",
    "rank": 3,
    "source": "friendship",
    "need": 6
  },
  "friend_7_1": {
    "id": "friend_7_1",
    "name": "いつもの",
    "rank": 3,
    "source": "friendship",
    "need": 7
  },
  "friend_7_2": {
    "id": "friend_7_2",
    "name": "推し",
    "rank": 3,
    "source": "friendship",
    "need": 7
  },
  "friend_8_1": {
    "id": "friend_8_1",
    "name": "よく見る人",
    "rank": 3,
    "source": "friendship",
    "need": 8
  },
  "friend_8_2": {
    "id": "friend_8_2",
    "name": "とりあえず",
    "rank": 3,
    "source": "friendship",
    "need": 8
  },
  "friend_9_1": {
    "id": "friend_9_1",
    "name": "やぁ。",
    "rank": 3,
    "source": "friendship",
    "need": 9
  },
  "friend_9_2": {
    "id": "friend_9_2",
    "name": "ふふふ。",
    "rank": 3,
    "source": "friendship",
    "need": 9
  },
  "friend_10_1": {
    "id": "friend_10_1",
    "name": "桂城",
    "rank": 3,
    "source": "friendship",
    "need": 10
  },
  "friend_10_2": {
    "id": "friend_10_2",
    "name": "泉",
    "rank": 3,
    "source": "friendship",
    "need": 10
  },
  "friend_11_1": {
    "id": "friend_11_1",
    "name": "常連",
    "rank": 5,
    "source": "friendship",
    "need": 11
  },
  "friend_11_2": {
    "id": "friend_11_2",
    "name": "マスター",
    "rank": 5,
    "source": "friendship",
    "need": 11
  },
  "friend_12_1": {
    "id": "friend_12_1",
    "name": "栄養バランス",
    "rank": 5,
    "source": "friendship",
    "need": 12
  },
  "friend_12_2": {
    "id": "friend_12_2",
    "name": "知らんけど",
    "rank": 5,
    "source": "friendship",
    "need": 12
  },
  "friend_13_1": {
    "id": "friend_13_1",
    "name": "やるじゃないか",
    "rank": 5,
    "source": "friendship",
    "need": 13
  },
  "friend_13_2": {
    "id": "friend_13_2",
    "name": "玄人",
    "rank": 5,
    "source": "friendship",
    "need": 13
  },
  "friend_14_1": {
    "id": "friend_14_1",
    "name": "やりこみ",
    "rank": 5,
    "source": "friendship",
    "need": 14
  },
  "friend_14_2": {
    "id": "friend_14_2",
    "name": "達人",
    "rank": 5,
    "source": "friendship",
    "need": 14
  },
  "friend_15_1": {
    "id": "friend_15_1",
    "name": "桂城",
    "rank": 5,
    "source": "friendship",
    "need": 15
  },
  "friend_15_2": {
    "id": "friend_15_2",
    "name": "泉",
    "rank": 5,
    "source": "friendship",
    "need": 15
  },
  "friend_20_1": {
    "id": "friend_20_1",
    "name": "泉ちゃーん",
    "rank": 6,
    "source": "friendship",
    "need": 20,
    "secret": true
  },
  "friend_20_2": {
    "id": "friend_20_2",
    "name": "何が好き？",
    "rank": 6,
    "source": "friendship",
    "need": 20,
    "secret": true
  },
  "friend_20_3": {
    "id": "friend_20_3",
    "name": "チョコミントよりも",
    "rank": 6,
    "source": "friendship",
    "need": 20,
    "secret": true
  },
  "friend_20_4": {
    "id": "friend_20_4",
    "name": "ぎゅ・う・どん♡",
    "rank": 6,
    "source": "friendship",
    "need": 20,
    "secret": true
  },
  "friend_20_5": {
    "id": "friend_20_5",
    "name": "桂城",
    "rank": 4,
    "source": "friendship",
    "need": 20
  },
  "friend_20_6": {
    "id": "friend_20_6",
    "name": "泉",
    "rank": 4,
    "source": "friendship",
    "need": 20
  },
  "friend_50_1": {
    "id": "friend_50_1",
    "name": "桂城",
    "rank": 6,
    "source": "friendship",
    "need": 50
  },
  "friend_50_2": {
    "id": "friend_50_2",
    "name": "泉",
    "rank": 6,
    "source": "friendship",
    "need": 50
  }
});
