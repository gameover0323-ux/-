-- v0.0.35 / title fragments, approval history, configurable beta window.
begin;
create table if not exists public.title_catalog_v035(id text primary key, source text not null, need integer not null, menu_ids jsonb not null);
insert into public.title_catalog_v035(id,source,need,menu_ids) values
('default_1','default',0,'[]'::jsonb),
('default_2','default',0,'[]'::jsonb),
('default_3','default',0,'[]'::jsonb),
('default_4','default',0,'[]'::jsonb),
('default_5','default',0,'[]'::jsonb),
('default_6','default',0,'[]'::jsonb),
('default_7','default',0,'[]'::jsonb),
('beta_1','beta',0,'[]'::jsonb),
('beta_2','beta',0,'[]'::jsonb),
('beta_3','beta',0,'[]'::jsonb),
('beta_4','beta',0,'[]'::jsonb),
('beta_5','beta',0,'[]'::jsonb),
('menu_gyudon','photo',0,'["gyudon_small","gyudon","gyudon_head","gyudon_large","gyudon_extra","gyudon_mega"]'::jsonb),
('family_gyudon','photo_all',0,'["gyudon_small","gyudon","gyudon_head","gyudon_large","gyudon_extra","gyudon_mega"]'::jsonb),
('menu_nikudaku_gyudon','photo',0,'["nikudaku_gyudon_small","nikudaku_gyudon","nikudaku_gyudon_head","nikudaku_gyudon_large","nikudaku_gyudon_extra","nikudaku_gyudon_mega"]'::jsonb),
('family_nikudaku_gyudon','photo_all',0,'["nikudaku_gyudon_small","nikudaku_gyudon","nikudaku_gyudon_head","nikudaku_gyudon_large","nikudaku_gyudon_extra","nikudaku_gyudon_mega"]'::jsonb),
('menu_negidaku_gyudon','photo',0,'["negidaku_gyudon_small","negidaku_gyudon","negidaku_gyudon_head","negidaku_gyudon_large","negidaku_gyudon_extra","negidaku_gyudon_mega"]'::jsonb),
('family_negidaku_gyudon','photo_all',0,'["negidaku_gyudon_small","negidaku_gyudon","negidaku_gyudon_head","negidaku_gyudon_large","negidaku_gyudon_extra","negidaku_gyudon_mega"]'::jsonb),
('menu_omori_negidaku_gyoku','photo',0,'["omori_negidaku_gyoku"]'::jsonb),
('menu_negitama_gyudon','photo',0,'["negitama_gyudon_small","negitama_gyudon","negitama_gyudon_head","negitama_gyudon_large","negitama_gyudon_extra","negitama_gyudon_mega"]'::jsonb),
('family_negitama_gyudon','photo_all',0,'["negitama_gyudon_small","negitama_gyudon","negitama_gyudon_head","negitama_gyudon_large","negitama_gyudon_extra","negitama_gyudon_mega"]'::jsonb),
('menu_cheese_gyudon','photo',0,'["cheese_gyudon_small","cheese_gyudon","cheese_gyudon_head","cheese_gyudon_large","cheese_gyudon_extra","cheese_gyudon_mega"]'::jsonb),
('family_cheese_gyudon','photo_all',0,'["cheese_gyudon_small","cheese_gyudon","cheese_gyudon_head","cheese_gyudon_large","cheese_gyudon_extra","cheese_gyudon_mega"]'::jsonb),
('menu_kimchi_gyudon','photo',0,'["kimchi_gyudon_small","kimchi_gyudon","kimchi_gyudon_head","kimchi_gyudon_large","kimchi_gyudon_extra","kimchi_gyudon_mega"]'::jsonb),
('family_kimchi_gyudon','photo_all',0,'["kimchi_gyudon_small","kimchi_gyudon","kimchi_gyudon_head","kimchi_gyudon_large","kimchi_gyudon_extra","kimchi_gyudon_mega"]'::jsonb),
('menu_ponzu_gyudon','photo',0,'["ponzu_gyudon_small","ponzu_gyudon","ponzu_gyudon_head","ponzu_gyudon_large","ponzu_gyudon_extra","ponzu_gyudon_mega"]'::jsonb),
('family_ponzu_gyudon','photo_all',0,'["ponzu_gyudon_small","ponzu_gyudon","ponzu_gyudon_head","ponzu_gyudon_large","ponzu_gyudon_extra","ponzu_gyudon_mega"]'::jsonb),
('menu_negirayuu_gyudon','photo',0,'["negirayuu_gyudon_small","negirayuu_gyudon","negirayuu_gyudon_head","negirayuu_gyudon_large","negirayuu_gyudon_extra","negirayuu_gyudon_mega"]'::jsonb),
('family_negirayuu_gyudon','photo_all',0,'["negirayuu_gyudon_small","negirayuu_gyudon","negirayuu_gyudon_head","negirayuu_gyudon_large","negirayuu_gyudon_extra","negirayuu_gyudon_mega"]'::jsonb),
('menu_mentai_gyudon','photo',0,'["mentai_gyudon_small","mentai_gyudon","mentai_gyudon_head","mentai_gyudon_large","mentai_gyudon_extra","mentai_gyudon_mega"]'::jsonb),
('family_mentai_gyudon','photo_all',0,'["mentai_gyudon_small","mentai_gyudon","mentai_gyudon_head","mentai_gyudon_large","mentai_gyudon_extra","mentai_gyudon_mega"]'::jsonb),
('menu_butadon','photo',0,'["butadon_small","butadon","butadon_head","butadon_large","butadon_extra","butadon_mega"]'::jsonb),
('family_butadon','photo_all',0,'["butadon_small","butadon","butadon_head","butadon_large","butadon_extra","butadon_mega"]'::jsonb),
('menu_cheese_butadon','photo',0,'["cheese_butadon_small","cheese_butadon","cheese_butadon_head","cheese_butadon_large","cheese_butadon_extra","cheese_butadon_mega"]'::jsonb),
('family_cheese_butadon','photo_all',0,'["cheese_butadon_small","cheese_butadon","cheese_butadon_head","cheese_butadon_large","cheese_butadon_extra","cheese_butadon_mega"]'::jsonb),
('menu_kimchi_butadon','photo',0,'["kimchi_butadon_small","kimchi_butadon","kimchi_butadon_head","kimchi_butadon_large","kimchi_butadon_extra","kimchi_butadon_mega"]'::jsonb),
('family_kimchi_butadon','photo_all',0,'["kimchi_butadon_small","kimchi_butadon","kimchi_butadon_head","kimchi_butadon_large","kimchi_butadon_extra","kimchi_butadon_mega"]'::jsonb),
('menu_negishio_butadon','photo',0,'["negishio_butadon_small","negishio_butadon","negishio_butadon_head","negishio_butadon_large","negishio_butadon_extra","negishio_butadon_mega"]'::jsonb),
('family_negishio_butadon','photo_all',0,'["negishio_butadon_small","negishio_butadon","negishio_butadon_head","negishio_butadon_large","negishio_butadon_extra","negishio_butadon_mega"]'::jsonb),
('menu_negishio_karubidon','photo',0,'["negishio_karubidon_small","negishio_karubidon","negishio_karubidon_head","negishio_karubidon_large","negishio_karubidon_extra","negishio_karubidon_mega"]'::jsonb),
('family_negishio_karubidon','photo_all',0,'["negishio_karubidon_small","negishio_karubidon","negishio_karubidon_head","negishio_karubidon_large","negishio_karubidon_extra","negishio_karubidon_mega"]'::jsonb),
('menu_stamina_don','photo',0,'["stamina_don"]'::jsonb),
('menu_karaage_don','photo',0,'["karaage_don","karaage_don_head","karaage_don_large","karaage_don_extra"]'::jsonb),
('family_karaage_don','photo_all',0,'["karaage_don","karaage_don_head","karaage_don_large","karaage_don_extra"]'::jsonb),
('menu_karagyu','photo',0,'["karagyu","karagyu_head","karagyu_large","karagyu_extra"]'::jsonb),
('family_karagyu','photo_all',0,'["karagyu","karagyu_head","karagyu_large","karagyu_extra"]'::jsonb),
('menu_tartar_karaage_don','photo',0,'["tartar_karaage_don","tartar_karaage_don_head","tartar_karaage_don_large","tartar_karaage_don_extra"]'::jsonb),
('family_tartar_karaage_don','photo_all',0,'["tartar_karaage_don","tartar_karaage_don_head","tartar_karaage_don_large","tartar_karaage_don_extra"]'::jsonb),
('menu_ponzu_karaage_don','photo',0,'["ponzu_karaage_don","ponzu_karaage_don_head","ponzu_karaage_don_large","ponzu_karaage_don_extra"]'::jsonb),
('family_ponzu_karaage_don','photo_all',0,'["ponzu_karaage_don","ponzu_karaage_don_head","ponzu_karaage_don_large","ponzu_karaage_don_extra"]'::jsonb),
('menu_gyuyakiniku_don','photo',0,'["gyuyakiniku_don","gyuyakiniku_don_large"]'::jsonb),
('family_gyuyakiniku_don','photo_all',0,'["gyuyakiniku_don","gyuyakiniku_don_large"]'::jsonb),
('menu_unaju','photo',0,'["unaju","unaju_2"]'::jsonb),
('family_unaju','photo_all',0,'["unaju","unaju_2"]'::jsonb),
('menu_unaju_gyukobachi','photo',0,'["unaju_gyukobachi","unaju_gyukobachi_2"]'::jsonb),
('family_unaju_gyukobachi','photo_all',0,'["unaju_gyukobachi","unaju_gyukobachi_2"]'::jsonb),
('menu_gyusara','photo',0,'["gyusara","gyusara_large","gyusara_extra"]'::jsonb),
('family_gyusara','photo_all',0,'["gyusara","gyusara_large","gyusara_extra"]'::jsonb),
('menu_gyusake','photo',0,'["gyusake"]'::jsonb),
('menu_gyusaba','photo',0,'["gyusaba"]'::jsonb),
('menu_gyuyakiniku_set','photo',0,'["gyuyakiniku_set"]'::jsonb),
('menu_negishio_buta_set','photo',0,'["negishio_buta_set"]'::jsonb),
('menu_negishio_karubi_set','photo',0,'["negishio_karubi_set"]'::jsonb),
('menu_karaage','photo',0,'["karaage","karaage_large","karaage_extra"]'::jsonb),
('family_karaage','photo_all',0,'["karaage","karaage_large","karaage_extra"]'::jsonb),
('menu_tartar_karaage_set','photo',0,'["tartar_karaage_set","tartar_karaage_set_large","tartar_karaage_set_extra"]'::jsonb),
('family_tartar_karaage_set','photo_all',0,'["tartar_karaage_set","tartar_karaage_set_large","tartar_karaage_set_extra"]'::jsonb),
('menu_ponzu_karaage_set','photo',0,'["ponzu_karaage_set","ponzu_karaage_set_large","ponzu_karaage_set_extra"]'::jsonb),
('family_ponzu_karaage_set','photo_all',0,'["ponzu_karaage_set","ponzu_karaage_set_large","ponzu_karaage_set_extra"]'::jsonb),
('menu_double_yakiniku','photo',0,'["double_yakiniku"]'::jsonb),
('menu_double_buta','photo',0,'["double_buta"]'::jsonb),
('menu_double_karubi','photo',0,'["double_karubi"]'::jsonb),
('menu_double_karaage','photo',0,'["double_karaage"]'::jsonb),
('menu_miso','photo',0,'["miso"]'::jsonb),
('menu_tonjiru','photo',0,'["tonjiru"]'::jsonb),
('menu_egg','photo',0,'["egg"]'::jsonb),
('menu_soft_egg','photo',0,'["soft_egg"]'::jsonb),
('menu_negitama','photo',0,'["negitama"]'::jsonb),
('menu_oshinko','photo',0,'["oshinko"]'::jsonb),
('menu_kimchi','photo',0,'["kimchi"]'::jsonb),
('menu_salad','photo',0,'["salad"]'::jsonb),
('menu_potato_salad','photo',0,'["potato_salad"]'::jsonb),
('menu_natto','photo',0,'["natto"]'::jsonb),
('menu_nori','photo',0,'["nori"]'::jsonb),
('menu_rice','photo',0,'["rice"]'::jsonb),
('menu_cheese','photo',0,'["cheese"]'::jsonb),
('menu_negirayuu','photo',0,'["negirayuu"]'::jsonb),
('menu_negidaku','photo',0,'["negidaku"]'::jsonb),
('menu_nikudaku','photo',0,'["nikudaku"]'::jsonb),
('menu_ponzu','photo',0,'["ponzu"]'::jsonb),
('menu_mentai','photo',0,'["mentai"]'::jsonb),
('menu_karaage_single','photo',0,'["karaage_single"]'::jsonb),
('menu_salad_set','photo',0,'["salad_set"]'::jsonb),
('menu_potato_salad_set','photo',0,'["potato_salad_set"]'::jsonb),
('menu_oshinko_set','photo',0,'["oshinko_set"]'::jsonb),
('menu_kimchi_set','photo',0,'["kimchi_set"]'::jsonb),
('menu_asari','photo',0,'["asari"]'::jsonb),
('menu_curry','photo',0,'["curry"]'::jsonb),
('menu_gyu_curry','photo',0,'["gyu_curry"]'::jsonb),
('menu_karaage_black_curry','photo',0,'["karaage_black_curry","karaage_black_curry_rice_large"]'::jsonb),
('family_karaage_black_curry','photo_all',0,'["karaage_black_curry","karaage_black_curry_rice_large"]'::jsonb),
('menu_black_curry','photo',0,'["black_curry","black_curry_rice_large"]'::jsonb),
('family_black_curry','photo_all',0,'["black_curry","black_curry_rice_large"]'::jsonb),
('menu_gyu_black_curry','photo',0,'["gyu_black_curry","gyu_black_curry_rice_large"]'::jsonb),
('family_gyu_black_curry','photo_all',0,'["gyu_black_curry","gyu_black_curry_rice_large"]'::jsonb),
('menu_nikudaku_black_curry','photo',0,'["nikudaku_black_curry","nikudaku_black_curry_rice_large"]'::jsonb),
('family_nikudaku_black_curry','photo_all',0,'["nikudaku_black_curry","nikudaku_black_curry_rice_large"]'::jsonb),
('menu_cheese_black_curry','photo',0,'["cheese_black_curry","cheese_black_curry_rice_large"]'::jsonb),
('family_cheese_black_curry','photo_all',0,'["cheese_black_curry","cheese_black_curry_rice_large"]'::jsonb),
('menu_asagyu','photo',0,'["asagyu_small","asagyu","asagyu_head","asagyu_large","asagyu_extra","asagyu_mega"]'::jsonb),
('family_asagyu','photo_all',0,'["asagyu_small","asagyu","asagyu_head","asagyu_large","asagyu_extra","asagyu_mega"]'::jsonb),
('menu_natto_set','photo',0,'["natto_set"]'::jsonb),
('menu_natto_gyu_set','photo',0,'["natto_gyu_set"]'::jsonb),
('menu_ham_natto_set','photo',0,'["ham_natto_set"]'::jsonb),
('menu_ham_gyu_set','photo',0,'["ham_gyu_set"]'::jsonb),
('menu_double_ham_natto','photo',0,'["double_ham_natto"]'::jsonb),
('menu_double_ham_gyu','photo',0,'["double_ham_gyu"]'::jsonb),
('menu_yakizakana_set','photo',0,'["yakizakana_set"]'::jsonb),
('menu_yakizakana_gyu_set','photo',0,'["yakizakana_gyu_set"]'::jsonb),
('menu_tokuasa','photo',0,'["tokuasa"]'::jsonb),
('menu_shiosaba_set','photo',0,'["shiosaba_set"]'::jsonb),
('menu_shiosaba_gyu_set','photo',0,'["shiosaba_gyu_set"]'::jsonb),
('menu_shiosaba_tokuasa','photo',0,'["shiosaba_tokuasa"]'::jsonb),
('menu_gyu_plate','photo',0,'["gyu_plate","gyu_plate_large","gyu_plate_extra"]'::jsonb),
('family_gyu_plate','photo_all',0,'["gyu_plate","gyu_plate_large","gyu_plate_extra"]'::jsonb),
('menu_buta_plate','photo',0,'["buta_plate","buta_plate_large","buta_plate_extra"]'::jsonb),
('family_buta_plate','photo_all',0,'["buta_plate","buta_plate_large","buta_plate_extra"]'::jsonb),
('menu_negishio_buta_plate','photo',0,'["negishio_buta_plate"]'::jsonb),
('menu_negishio_karubi_plate','photo',0,'["negishio_karubi_plate"]'::jsonb),
('menu_gyuyakiniku_plate','photo',0,'["gyuyakiniku_plate"]'::jsonb),
('menu_saba_single','photo',0,'["saba_single"]'::jsonb),
('menu_sake_single','photo',0,'["sake_single"]'::jsonb),
('menu_una_plate','photo',0,'["una_plate","una_plate_2","una_plate_3"]'::jsonb),
('family_una_plate','photo_all',0,'["una_plate","una_plate_2","una_plate_3"]'::jsonb),
('menu_gyusuki_nabe','photo',0,'["gyusuki_nabe"]'::jsonb),
('limited_gyusuki_nabe','limited',0,'["gyusuki_nabe"]'::jsonb),
('menu_sundubu_nabe','photo',0,'["sundubu_nabe"]'::jsonb),
('limited_sundubu_nabe','limited',0,'["sundubu_nabe"]'::jsonb),
('menu_sundubu_single','photo',0,'["sundubu_single"]'::jsonb),
('limited_sundubu_single','limited',0,'["sundubu_single"]'::jsonb),
('menu_tororookura_gyudon','photo',0,'["tororookura_gyudon_small","tororookura_gyudon","tororookura_gyudon_head","tororookura_gyudon_large","tororookura_gyudon_extra","tororookura_gyudon_mega"]'::jsonb),
('family_tororookura_gyudon','photo_all',0,'["tororookura_gyudon_small","tororookura_gyudon","tororookura_gyudon_head","tororookura_gyudon_large","tororookura_gyudon_extra","tororookura_gyudon_mega"]'::jsonb),
('limited_tororookura_gyudon','limited',0,'["tororookura_gyudon_small","tororookura_gyudon","tororookura_gyudon_head","tororookura_gyudon_large","tororookura_gyudon_extra","tororookura_gyudon_mega"]'::jsonb),
('size_0_0','order_count',5,'["gyudon_small","nikudaku_gyudon_small","negidaku_gyudon_small","negitama_gyudon_small","cheese_gyudon_small","kimchi_gyudon_small","ponzu_gyudon_small","negirayuu_gyudon_small","mentai_gyudon_small","butadon_small","cheese_butadon_small","kimchi_butadon_small","negishio_butadon_small","negishio_karubidon_small","asagyu_small"]'::jsonb),
('size_0_1','order_count',10,'["gyudon_small","nikudaku_gyudon_small","negidaku_gyudon_small","negitama_gyudon_small","cheese_gyudon_small","kimchi_gyudon_small","ponzu_gyudon_small","negirayuu_gyudon_small","mentai_gyudon_small","butadon_small","cheese_butadon_small","kimchi_butadon_small","negishio_butadon_small","negishio_karubidon_small","asagyu_small"]'::jsonb),
('size_0_2','order_count',20,'["gyudon_small","nikudaku_gyudon_small","negidaku_gyudon_small","negitama_gyudon_small","cheese_gyudon_small","kimchi_gyudon_small","ponzu_gyudon_small","negirayuu_gyudon_small","mentai_gyudon_small","butadon_small","cheese_butadon_small","kimchi_butadon_small","negishio_butadon_small","negishio_karubidon_small","asagyu_small"]'::jsonb),
('size_0_all','order_all',0,'["gyudon_small","nikudaku_gyudon_small","negidaku_gyudon_small","negitama_gyudon_small","cheese_gyudon_small","kimchi_gyudon_small","ponzu_gyudon_small","negirayuu_gyudon_small","mentai_gyudon_small","butadon_small","cheese_butadon_small","kimchi_butadon_small","negishio_butadon_small","negishio_karubidon_small","asagyu_small"]'::jsonb),
('size_1_0','order_count',5,'["gyudon","nikudaku_gyudon","negidaku_gyudon","negitama_gyudon","cheese_gyudon","kimchi_gyudon","ponzu_gyudon","negirayuu_gyudon","mentai_gyudon","butadon","cheese_butadon","kimchi_butadon","negishio_butadon","negishio_karubidon","karaage_don","karagyu","tartar_karaage_don","ponzu_karaage_don","gyuyakiniku_don","gyusara","karaage","tartar_karaage_set","ponzu_karaage_set","asagyu","gyu_plate","buta_plate"]'::jsonb),
('size_1_1','order_count',10,'["gyudon","nikudaku_gyudon","negidaku_gyudon","negitama_gyudon","cheese_gyudon","kimchi_gyudon","ponzu_gyudon","negirayuu_gyudon","mentai_gyudon","butadon","cheese_butadon","kimchi_butadon","negishio_butadon","negishio_karubidon","karaage_don","karagyu","tartar_karaage_don","ponzu_karaage_don","gyuyakiniku_don","gyusara","karaage","tartar_karaage_set","ponzu_karaage_set","asagyu","gyu_plate","buta_plate"]'::jsonb),
('size_1_2','order_count',20,'["gyudon","nikudaku_gyudon","negidaku_gyudon","negitama_gyudon","cheese_gyudon","kimchi_gyudon","ponzu_gyudon","negirayuu_gyudon","mentai_gyudon","butadon","cheese_butadon","kimchi_butadon","negishio_butadon","negishio_karubidon","karaage_don","karagyu","tartar_karaage_don","ponzu_karaage_don","gyuyakiniku_don","gyusara","karaage","tartar_karaage_set","ponzu_karaage_set","asagyu","gyu_plate","buta_plate"]'::jsonb),
('size_1_all','order_all',0,'["gyudon","nikudaku_gyudon","negidaku_gyudon","negitama_gyudon","cheese_gyudon","kimchi_gyudon","ponzu_gyudon","negirayuu_gyudon","mentai_gyudon","butadon","cheese_butadon","kimchi_butadon","negishio_butadon","negishio_karubidon","karaage_don","karagyu","tartar_karaage_don","ponzu_karaage_don","gyuyakiniku_don","gyusara","karaage","tartar_karaage_set","ponzu_karaage_set","asagyu","gyu_plate","buta_plate"]'::jsonb),
('size_2_0','order_count',5,'["gyudon_head","nikudaku_gyudon_head","negidaku_gyudon_head","negitama_gyudon_head","cheese_gyudon_head","kimchi_gyudon_head","ponzu_gyudon_head","negirayuu_gyudon_head","mentai_gyudon_head","butadon_head","cheese_butadon_head","kimchi_butadon_head","negishio_butadon_head","negishio_karubidon_head","karaage_don_head","karagyu_head","tartar_karaage_don_head","ponzu_karaage_don_head","asagyu_head"]'::jsonb),
('size_2_1','order_count',10,'["gyudon_head","nikudaku_gyudon_head","negidaku_gyudon_head","negitama_gyudon_head","cheese_gyudon_head","kimchi_gyudon_head","ponzu_gyudon_head","negirayuu_gyudon_head","mentai_gyudon_head","butadon_head","cheese_butadon_head","kimchi_butadon_head","negishio_butadon_head","negishio_karubidon_head","karaage_don_head","karagyu_head","tartar_karaage_don_head","ponzu_karaage_don_head","asagyu_head"]'::jsonb),
('size_2_2','order_count',20,'["gyudon_head","nikudaku_gyudon_head","negidaku_gyudon_head","negitama_gyudon_head","cheese_gyudon_head","kimchi_gyudon_head","ponzu_gyudon_head","negirayuu_gyudon_head","mentai_gyudon_head","butadon_head","cheese_butadon_head","kimchi_butadon_head","negishio_butadon_head","negishio_karubidon_head","karaage_don_head","karagyu_head","tartar_karaage_don_head","ponzu_karaage_don_head","asagyu_head"]'::jsonb),
('size_2_all','order_all',0,'["gyudon_head","nikudaku_gyudon_head","negidaku_gyudon_head","negitama_gyudon_head","cheese_gyudon_head","kimchi_gyudon_head","ponzu_gyudon_head","negirayuu_gyudon_head","mentai_gyudon_head","butadon_head","cheese_butadon_head","kimchi_butadon_head","negishio_butadon_head","negishio_karubidon_head","karaage_don_head","karagyu_head","tartar_karaage_don_head","ponzu_karaage_don_head","asagyu_head"]'::jsonb),
('size_3_0','order_count',5,'["gyudon_large","nikudaku_gyudon_large","negidaku_gyudon_large","negitama_gyudon_large","cheese_gyudon_large","kimchi_gyudon_large","ponzu_gyudon_large","negirayuu_gyudon_large","mentai_gyudon_large","butadon_large","cheese_butadon_large","kimchi_butadon_large","negishio_butadon_large","negishio_karubidon_large","karaage_don_large","karagyu_large","tartar_karaage_don_large","ponzu_karaage_don_large","gyuyakiniku_don_large","gyusara_large","karaage_large","tartar_karaage_set_large","ponzu_karaage_set_large","asagyu_large","gyu_plate_large","buta_plate_large"]'::jsonb),
('size_3_1','order_count',10,'["gyudon_large","nikudaku_gyudon_large","negidaku_gyudon_large","negitama_gyudon_large","cheese_gyudon_large","kimchi_gyudon_large","ponzu_gyudon_large","negirayuu_gyudon_large","mentai_gyudon_large","butadon_large","cheese_butadon_large","kimchi_butadon_large","negishio_butadon_large","negishio_karubidon_large","karaage_don_large","karagyu_large","tartar_karaage_don_large","ponzu_karaage_don_large","gyuyakiniku_don_large","gyusara_large","karaage_large","tartar_karaage_set_large","ponzu_karaage_set_large","asagyu_large","gyu_plate_large","buta_plate_large"]'::jsonb),
('size_3_2','order_count',20,'["gyudon_large","nikudaku_gyudon_large","negidaku_gyudon_large","negitama_gyudon_large","cheese_gyudon_large","kimchi_gyudon_large","ponzu_gyudon_large","negirayuu_gyudon_large","mentai_gyudon_large","butadon_large","cheese_butadon_large","kimchi_butadon_large","negishio_butadon_large","negishio_karubidon_large","karaage_don_large","karagyu_large","tartar_karaage_don_large","ponzu_karaage_don_large","gyuyakiniku_don_large","gyusara_large","karaage_large","tartar_karaage_set_large","ponzu_karaage_set_large","asagyu_large","gyu_plate_large","buta_plate_large"]'::jsonb),
('size_3_all','order_all',0,'["gyudon_large","nikudaku_gyudon_large","negidaku_gyudon_large","negitama_gyudon_large","cheese_gyudon_large","kimchi_gyudon_large","ponzu_gyudon_large","negirayuu_gyudon_large","mentai_gyudon_large","butadon_large","cheese_butadon_large","kimchi_butadon_large","negishio_butadon_large","negishio_karubidon_large","karaage_don_large","karagyu_large","tartar_karaage_don_large","ponzu_karaage_don_large","gyuyakiniku_don_large","gyusara_large","karaage_large","tartar_karaage_set_large","ponzu_karaage_set_large","asagyu_large","gyu_plate_large","buta_plate_large"]'::jsonb),
('size_4_0','order_count',5,'["gyudon_extra","nikudaku_gyudon_extra","negidaku_gyudon_extra","negitama_gyudon_extra","cheese_gyudon_extra","kimchi_gyudon_extra","ponzu_gyudon_extra","negirayuu_gyudon_extra","mentai_gyudon_extra","butadon_extra","cheese_butadon_extra","kimchi_butadon_extra","negishio_butadon_extra","negishio_karubidon_extra","karaage_don_extra","karagyu_extra","tartar_karaage_don_extra","ponzu_karaage_don_extra","gyusara_extra","karaage_extra","tartar_karaage_set_extra","ponzu_karaage_set_extra","asagyu_extra","gyu_plate_extra","buta_plate_extra"]'::jsonb),
('size_4_1','order_count',10,'["gyudon_extra","nikudaku_gyudon_extra","negidaku_gyudon_extra","negitama_gyudon_extra","cheese_gyudon_extra","kimchi_gyudon_extra","ponzu_gyudon_extra","negirayuu_gyudon_extra","mentai_gyudon_extra","butadon_extra","cheese_butadon_extra","kimchi_butadon_extra","negishio_butadon_extra","negishio_karubidon_extra","karaage_don_extra","karagyu_extra","tartar_karaage_don_extra","ponzu_karaage_don_extra","gyusara_extra","karaage_extra","tartar_karaage_set_extra","ponzu_karaage_set_extra","asagyu_extra","gyu_plate_extra","buta_plate_extra"]'::jsonb),
('size_4_2','order_count',20,'["gyudon_extra","nikudaku_gyudon_extra","negidaku_gyudon_extra","negitama_gyudon_extra","cheese_gyudon_extra","kimchi_gyudon_extra","ponzu_gyudon_extra","negirayuu_gyudon_extra","mentai_gyudon_extra","butadon_extra","cheese_butadon_extra","kimchi_butadon_extra","negishio_butadon_extra","negishio_karubidon_extra","karaage_don_extra","karagyu_extra","tartar_karaage_don_extra","ponzu_karaage_don_extra","gyusara_extra","karaage_extra","tartar_karaage_set_extra","ponzu_karaage_set_extra","asagyu_extra","gyu_plate_extra","buta_plate_extra"]'::jsonb),
('size_4_all','order_all',0,'["gyudon_extra","nikudaku_gyudon_extra","negidaku_gyudon_extra","negitama_gyudon_extra","cheese_gyudon_extra","kimchi_gyudon_extra","ponzu_gyudon_extra","negirayuu_gyudon_extra","mentai_gyudon_extra","butadon_extra","cheese_butadon_extra","kimchi_butadon_extra","negishio_butadon_extra","negishio_karubidon_extra","karaage_don_extra","karagyu_extra","tartar_karaage_don_extra","ponzu_karaage_don_extra","gyusara_extra","karaage_extra","tartar_karaage_set_extra","ponzu_karaage_set_extra","asagyu_extra","gyu_plate_extra","buta_plate_extra"]'::jsonb),
('size_5_0','order_count',5,'["gyudon_mega","nikudaku_gyudon_mega","negidaku_gyudon_mega","negitama_gyudon_mega","cheese_gyudon_mega","kimchi_gyudon_mega","ponzu_gyudon_mega","negirayuu_gyudon_mega","mentai_gyudon_mega","butadon_mega","cheese_butadon_mega","kimchi_butadon_mega","negishio_butadon_mega","negishio_karubidon_mega","stamina_don","asagyu_mega"]'::jsonb),
('size_5_1','order_count',10,'["gyudon_mega","nikudaku_gyudon_mega","negidaku_gyudon_mega","negitama_gyudon_mega","cheese_gyudon_mega","kimchi_gyudon_mega","ponzu_gyudon_mega","negirayuu_gyudon_mega","mentai_gyudon_mega","butadon_mega","cheese_butadon_mega","kimchi_butadon_mega","negishio_butadon_mega","negishio_karubidon_mega","stamina_don","asagyu_mega"]'::jsonb),
('size_5_2','order_count',20,'["gyudon_mega","nikudaku_gyudon_mega","negidaku_gyudon_mega","negitama_gyudon_mega","cheese_gyudon_mega","kimchi_gyudon_mega","ponzu_gyudon_mega","negirayuu_gyudon_mega","mentai_gyudon_mega","butadon_mega","cheese_butadon_mega","kimchi_butadon_mega","negishio_butadon_mega","negishio_karubidon_mega","stamina_don","asagyu_mega"]'::jsonb),
('size_5_all','order_all',0,'["gyudon_mega","nikudaku_gyudon_mega","negidaku_gyudon_mega","negitama_gyudon_mega","cheese_gyudon_mega","kimchi_gyudon_mega","ponzu_gyudon_mega","negirayuu_gyudon_mega","mentai_gyudon_mega","butadon_mega","cheese_butadon_mega","kimchi_butadon_mega","negishio_butadon_mega","negishio_karubidon_mega","stamina_don","asagyu_mega"]'::jsonb),
('size_6_0','order_count',5,'["unaju","unaju_gyukobachi","una_plate"]'::jsonb),
('size_6_1','order_count',10,'["unaju","unaju_gyukobachi","una_plate"]'::jsonb),
('size_6_2','order_count',20,'["unaju","unaju_gyukobachi","una_plate"]'::jsonb),
('size_6_all','order_all',0,'["unaju","unaju_gyukobachi","una_plate"]'::jsonb),
('size_7_0','order_count',5,'["unaju_2","unaju_gyukobachi_2","una_plate_2"]'::jsonb),
('size_7_1','order_count',10,'["unaju_2","unaju_gyukobachi_2","una_plate_2"]'::jsonb),
('size_7_2','order_count',20,'["unaju_2","unaju_gyukobachi_2","una_plate_2"]'::jsonb),
('size_7_all','order_all',0,'["unaju_2","unaju_gyukobachi_2","una_plate_2"]'::jsonb),
('size_8_0','order_count',5,'["una_plate_3"]'::jsonb),
('size_8_1','order_count',10,'["una_plate_3"]'::jsonb),
('size_8_2','order_count',20,'["una_plate_3"]'::jsonb),
('size_8_all','order_all',0,'["una_plate_3"]'::jsonb),
('size_9_0','order_count',5,'["karaage_black_curry_rice_large","black_curry_rice_large","gyu_black_curry_rice_large","nikudaku_black_curry_rice_large","cheese_black_curry_rice_large"]'::jsonb),
('size_9_1','order_count',10,'["karaage_black_curry_rice_large","black_curry_rice_large","gyu_black_curry_rice_large","nikudaku_black_curry_rice_large","cheese_black_curry_rice_large"]'::jsonb),
('size_9_2','order_count',20,'["karaage_black_curry_rice_large","black_curry_rice_large","gyu_black_curry_rice_large","nikudaku_black_curry_rice_large","cheese_black_curry_rice_large"]'::jsonb),
('size_9_all','order_all',0,'["karaage_black_curry_rice_large","black_curry_rice_large","gyu_black_curry_rice_large","nikudaku_black_curry_rice_large","cheese_black_curry_rice_large"]'::jsonb),
('upload_menu_1','upload_menu',1,'[]'::jsonb),
('upload_menu_2','upload_menu',2,'[]'::jsonb),
('upload_menu_3','upload_menu',3,'[]'::jsonb),
('upload_menu_4','upload_menu',4,'[]'::jsonb),
('upload_menu_5','upload_menu',5,'[]'::jsonb),
('upload_menu_6','upload_menu',6,'[]'::jsonb),
('upload_menu_7','upload_menu',7,'[]'::jsonb),
('upload_menu_8','upload_menu',8,'[]'::jsonb),
('upload_menu_9','upload_menu',9,'[]'::jsonb),
('upload_menu_10','upload_menu',10,'[]'::jsonb),
('upload_mochi_1','upload_mochi',1,'[]'::jsonb),
('upload_mochi_2','upload_mochi',2,'[]'::jsonb),
('upload_mochi_3','upload_mochi',3,'[]'::jsonb),
('upload_mochi_4','upload_mochi',4,'[]'::jsonb),
('upload_mochi_5','upload_mochi',5,'[]'::jsonb),
('upload_mochi_6','upload_mochi',6,'[]'::jsonb),
('upload_mochi_7','upload_mochi',7,'[]'::jsonb),
('upload_mochi_8','upload_mochi',8,'[]'::jsonb),
('upload_mochi_9','upload_mochi',9,'[]'::jsonb),
('upload_mochi_10','upload_mochi',10,'[]'::jsonb),
('limited_any','limited',0,'["gyusuki_nabe","sundubu_nabe","sundubu_single","tororookura_gyudon_small","tororookura_gyudon","tororookura_gyudon_head","tororookura_gyudon_large","tororookura_gyudon_extra","tororookura_gyudon_mega"]'::jsonb),
('veteran','veteran',0,'[]'::jsonb),
('hall_rainbow_1','hall',0,'[]'::jsonb),
('hall_rainbow_2','hall',0,'[]'::jsonb),
('hall_rainbow_3','hall',0,'[]'::jsonb),
('hall_challenger','legacy',0,'[]'::jsonb),
('hall_master','legacy',0,'[]'::jsonb)
on conflict(id) do update set source=excluded.source,need=excluded.need,menu_ids=excluded.menu_ids;
create table if not exists public.title_window_v035(id boolean primary key default true check(id),starts_at timestamptz,ends_at timestamptz,check((starts_at is null and ends_at is null) or (starts_at is not null and ends_at is not null and starts_at<ends_at)));
insert into public.title_window_v035(id) values(true) on conflict do nothing;
create table if not exists public.title_awards_log_v035(kind text not null,object_id uuid not null,user_id uuid not null,menu_id text,awarded_at timestamptz not null default now(),primary key(kind,object_id));
create index if not exists title_awards_user_v035 on public.title_awards_log_v035(user_id,kind);
alter table public.title_catalog_v035 enable row level security;
alter table public.title_window_v035 enable row level security;
alter table public.title_awards_log_v035 enable row level security;
revoke all on public.title_catalog_v035,public.title_window_v035,public.title_awards_log_v035 from public,anon,authenticated;
-- Backfill currently approved posts; historical deleted/rejected posts cannot be reconstructed.
insert into public.title_awards_log_v035(kind,object_id,user_id,menu_id)
select photo_type,id,user_id,menu_id from public.photo_submissions where status='approved' and photo_type in ('menu','mochi') on conflict do nothing;
insert into public.title_awards_log_v035(kind,object_id,user_id)
select 'hall',id,user_id from public.hall_entries_v032 where state='approved' and submitted_at is not null on conflict do nothing;
insert into public.title_awards_log_v035(kind,object_id,user_id,awarded_at)
select 'profile',user_id,user_id,reviewed_at from public.player_profiles_v033 where approved is not null and review_state='approved' and reviewed_at is not null on conflict do nothing;
create or replace function public.title_photo_log_v035() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='approved' and new.photo_type in ('menu','mochi') then
 insert into public.title_awards_log_v035(kind,object_id,user_id,menu_id) values(new.photo_type,new.id,new.user_id,new.menu_id) on conflict do nothing;end if;return new;
end;$$;
drop trigger if exists title_photo_log_v035 on public.photo_submissions;
create trigger title_photo_log_v035 after insert or update of status on public.photo_submissions for each row execute function public.title_photo_log_v035();
create or replace function public.title_hall_log_v035() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.state='approved' and new.submitted_at is not null then insert into public.title_awards_log_v035(kind,object_id,user_id) values('hall',new.id,new.user_id) on conflict do nothing;end if;return new;
end;$$;
drop trigger if exists title_hall_log_v035 on public.hall_entries_v032;
create trigger title_hall_log_v035 after insert or update of state on public.hall_entries_v032 for each row execute function public.title_hall_log_v035();
create or replace function public.title_profile_log_v035() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.review_state='approved' and new.approved is not null then insert into public.title_awards_log_v035(kind,object_id,user_id) values('profile',new.user_id,new.user_id) on conflict do nothing;end if;return new;
end;$$;
drop trigger if exists title_profile_log_v035 on public.player_profiles_v033;
create trigger title_profile_log_v035 after insert or update of review_state on public.player_profiles_v033 for each row execute function public.title_profile_log_v035();
create or replace function public.title_owned_v035(u uuid) returns text[] language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(c.id order by c.id),array[]::text[]) from public.title_catalog_v035 c
 where c.source='default'
 or (c.source='beta' and exists(select 1 from auth.users a cross join public.title_window_v035 w where a.id=u and a.created_at>=w.starts_at and a.created_at<w.ends_at))
 or (c.source='veteran' and exists(select 1 from public.title_awards_log_v035 l cross join public.title_window_v035 w where l.user_id=u and l.kind='profile' and l.awarded_at>=w.starts_at and l.awarded_at<w.ends_at))
 or (c.source='upload_menu' and (select count(*) from public.title_awards_log_v035 l where l.user_id=u and l.kind='menu')>=c.need)
 or (c.source='upload_mochi' and (select count(*) from public.title_awards_log_v035 l where l.user_id=u and l.kind='mochi')>=c.need)
 or (c.source='limited' and exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind='menu' and c.menu_ids ? l.menu_id))
 or (c.source='hall' and exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind='hall'))
 or (c.source='legacy' and c.id=any(public.player_titles_v033(u)));
$$;
create or replace function public.title_window_get_v035() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 return (select jsonb_build_object('start',starts_at,'end',ends_at) from public.title_window_v035 where id);end;$$;
create or replace function public.title_window_set_v035(p_start timestamptz,p_end timestamptz) returns boolean language plpgsql security definer set search_path='' as $$
begin if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 if p_start is null or p_end is null or p_start>=p_end then raise exception 'Invalid window';end if;
 update public.title_window_v035 set starts_at=p_start,ends_at=p_end where id;return true;end;$$;
create or replace function public.title_self_v035() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return public.player_self_v033()||jsonb_build_object('titles',to_jsonb(public.title_owned_v035(auth.uid())));end;$$;
-- Local achievements are self-reported by the device; no visit history/photos are sent.
-- Only fixed catalog IDs may be equipped, and server-only awards are verified.
create or replace function public.title_validate_v035(u uuid,p_titles text[]) returns text[] language plpgsql stable security definer set search_path='' as $$
declare t text; s text; result text[]:=array[]::text[]; owned text[]:=public.title_owned_v035(u);
begin
 if p_titles is null or cardinality(p_titles)>4 then raise exception 'Invalid title slots';end if;
 foreach t in array p_titles loop
  select source into s from public.title_catalog_v035 where id=t;
  if t is null or s is null or (s not in ('photo','photo_all','order_count','order_all') and not(t=any(owned))) then raise exception 'Title locked';end if;
  result:=array_append(result,t);
 end loop;return result;
end;$$;
create or replace function public.player_save_v035(p_name text,p_bio text,p_mochi text,p_titles text[]) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); previous public.player_profiles_v033%rowtype; doc jsonb; checked text[];
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 20 or p_name~'[[:cntrl:]]' or char_length(coalesce(p_bio,''))>200 then raise exception 'Invalid text';end if;
 if p_mochi is null or p_mochi not in ('izumi_smile','izumi_sleepy') then raise exception 'Mochi locked';end if;
 checked:=public.title_validate_v035(u,p_titles);
 doc:=jsonb_build_object('name',btrim(p_name),'bio',coalesce(p_bio,''),'mochi',p_mochi,'title',null,'titles',to_jsonb(checked));
 perform pg_advisory_xact_lock(726103,34);
 select * into previous from public.player_profiles_v033 where user_id=u for update;
 if found then
  if previous.draft=doc and previous.review_state='pending' then return true;end if;
  if previous.approved=doc and previous.review_state='approved' then return true;end if;
  if previous.updated_at>now()-interval '30 seconds' then raise exception 'Please wait before editing';end if;
 else
  if (select count(*) from public.player_profiles_v033)>=1000 then raise exception 'Profile capacity';end if;
 end if;
 insert into public.player_profiles_v033(user_id,draft,review_state,updated_at) values(u,doc,'pending',now()) on conflict(user_id) do update set draft=excluded.draft,review_state='pending',updated_at=now();
 return true;
end;$$;
create or replace function public.title_public_slots_v035(u uuid,p jsonb) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x.id order by x.pos),'[]'::jsonb)
 from jsonb_array_elements_text(case when jsonb_typeof(p->'titles')='array' then p->'titles' when p->>'title' is not null then jsonb_build_array(p->>'title') else '[]'::jsonb end) with ordinality x(id,pos)
 join public.title_catalog_v035 c on c.id=x.id
 where x.pos<=4 and (c.source in ('photo','photo_all','order_count','order_all') or x.id=any(public.title_owned_v035(u)));
$$;
create or replace function public.hall_public_v035(p_offset integer default 0)
returns table(photo_id uuid,display_name text,caption text,visit_date date,service text,course jsonb,reference_total integer,admin_comment text,published_at timestamptz,storage_path text,profile jsonb)
language sql stable security definer set search_path='' as $$
 select h.id,h.display_name,h.caption,h.visit_date,h.service,h.course,h.reference_total,h.admin_comment,h.published_at,h.id::text||'.jpg',
 case when p.approved is null then null else jsonb_build_object('name',p.approved->>'name','bio',p.approved->>'bio','mochi',p.approved->>'mochi','titles',public.title_public_slots_v035(h.user_id,p.approved)) end
 from public.hall_entries_v032 h left join public.player_profiles_v033 p on p.user_id=h.user_id
 where h.state='approved' and h.published_at is not null order by h.published_at desc,h.id offset greatest(0,least(coalesce(p_offset,0),200)) limit 9;
$$;
revoke all on function public.title_photo_log_v035(),public.title_hall_log_v035(),public.title_profile_log_v035(),public.title_owned_v035(uuid),public.title_validate_v035(uuid,text[]),public.title_public_slots_v035(uuid,jsonb),public.title_self_v035(),public.player_save_v035(text,text,text,text[]),public.title_window_get_v035(),public.title_window_set_v035(timestamptz,timestamptz),public.hall_public_v035(integer) from public,anon,authenticated;
grant execute on function public.title_self_v035(),public.player_save_v035(text,text,text,text[]),public.title_window_get_v035(),public.title_window_set_v035(timestamptz,timestamptz) to authenticated;
grant execute on function public.hall_public_v035(integer) to anon,authenticated;
commit;
select 'STEP 60 TITLE SQL OK' as result;
