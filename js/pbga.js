/* PhoneBoardGame 공통 모듈: pbga.js
   도전과제(PBGA): 목록·판정·알림·창. pbgs.js 다음에 불러옴(이름·창 스타일을 PBGS에서 씀).
   여러 게임이 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
/* ===== 도전과제 (PBGA) =====
   순서: 1 도전과제 데이터(L) → 2 저장 → 3 판정 함수(D·LOGH·TICK·D2·V2) → 4 판정 실행(run) → 5 알림·창 → 6 로비·게임 버튼 */
(function(){
'use strict';
var KA='pbga:done';
/* ---------- 1. 도전과제 데이터 ---------- */
// [게임, id, 난이도, 이름, 표시 문구, 조건, 숨김('l' 운 / 인원 문자열), 협동]
var L=[
['loveletter','ll_romeo',3,'정략 결혼','내 마지막 왕자로 공주를 찾았습니다.','마지막 라운드에서 왕자로 상대가 공주를 버리게 한다'],
['loveletter','ll_detective',2,'명탐정','경비병은 틀리지 않습니다.','한 게임에서 경비병 추측 3번 연속 적중'],
['loveletter','ll_loyal',2,'일편단심','공주는 제 손을 떠나지 않았습니다.','첫 손패로 공주를 받아 라운드 끝까지 들고 살아남아 그 라운드 승리'],
['loveletter','ll_god',1,'신의 한 수','아무것도 모른 채 맞혔습니다.','라운드 첫 행동이 경비병이고, 아무 정보 없이 추측을 맞힌다','l'],
['loveletter','ll_shutout',3,'완봉승','공주의 마음은 처음부터 제 것이었습니다.','상대에게 토큰을 하나도 내주지 않고 승리','2명'],
['loveletter','ll_six',1,'여섯 구혼자','공주의 마음을 얻었습니다.','6명 게임에서 1등','6명'],
['kraken','kr_lie',1,'새빨간 거짓말','제 상자는 비어 있습니다.','해적일 때 보물 2장 이상을 가지고 "0개"라고 선언하고 해적 승리'],
['kraken','kr_key',1,'마지막 열쇠','마지막 한 장이 보물이었습니다.','마지막 라운드의 마지막 공개로 남은 보물을 찾아 탐험대 승리'],
['kraken','kr_stone',2,'황금 보기를 돌같이 하라','게임이 끝날 때까지 단 한 번도 보물상자가 들어온 적이 없습니다.','마지막 라운드까지 간 게임에서 내 손패에 보물이 한 장도 들어오지 않는다','l'],
['kraken','kr_eight',2,'여덟 명의 항해','큰 배에서도 이겼습니다.','8명 게임에서 승리','8명'],
['celestia','ce_term',3,'종착역','셀레스티아에 도착했습니다.','마지막 도시까지 비행선에서 내리지 않는다'],
['celestia','ce_crash',2,'함께 추락','아무도 내리지 않았습니다.','첫 섬을 제외하고, 모두 탑승한 채로 추락한다'],
['celestia','ce_wind',2,'순풍','한 번도 흔들리지 않았습니다.','한 판 동안 비행선이 한 번도 추락하지 않는다','l'],
['celestia','ce_full',2,'만원 비행선','아무도 내리지 않고 다섯째 섬까지.','6명 모두 탑승한 채 다섯 번째 도시 이상 도착','6명'],
['celestia','ce_six',1,'만석 비행선','여섯 승객 중 가장 많이 모았습니다.','6명 게임에서 1등','6명'],
['darkhorse','dh_dark',3,'진짜 다크호스','꼴찌가 1등이 되었습니다.','꼴찌로 출발한 말에 내 마권이 있고, 그 말이 1등'],
['darkhorse','dh_swap',2,'바꿔치기','바꾼 마권이 정답이었습니다.','마권 교체로 받은 마권의 말이 1등'],
['darkhorse','dh_allin',2,'올인','같은 말에 전부 걸었습니다.','같은 말의 마권 2장을 들고, 그 말이 1등','l'],
['darkhorse','dh_six',1,'여섯 마주','여섯 명 중 가장 많이 벌었습니다.','6명 게임에서 1등','6명'],
['davinci','dv_hacker',3,'해커','코드를 연달아 풀었습니다.','한 차례에 4번 연속 맞힌다'],
['davinci','dv_joker',2,'조커 사냥꾼','조커를 모두 찾아냈습니다.','한 게임에서 조커 2장을 모두 맞힌다'],
['davinci','dv_last',2,'마지막 한 자리','한 장으로 버텼습니다.','숨은 패가 1장 남은 상태에서 승리'],
['davinci','dv_wall',3,'철벽 보안','제 코드는 하나도 풀리지 않았습니다.','내 패를 하나도 공개당하지 않고 승리','2명'],
['davinci','dv_four',1,'네 명의 탐정','넷 중에 제가 가장 빨랐습니다.','4명 게임에서 승리','4명'],
['ciao','ci_poker',3,'포커페이스','아무도 몰랐습니다.','거짓말 3번 이상, 한 번도 들키지 않고 승리'],
['ciao','ci_honest',2,'정직이 최선','거짓말은 필요 없었습니다.','한 번도 거짓말하지 않고 승리'],
['ciao','ci_four',1,'넷 중의 허풍왕','모두를 속였습니다.','4명 게임에서 승리','4명'],
['skullking','sk_mermaid',2,'인어의 노래','스컬킹을 잡았습니다.','인어로 스컬킹이 나온 판을 가져온다'],
['skullking','sk_prophet',3,'예언자','모든 라운드를 맞혔습니다.','한 게임 전체 라운드 비드 적중'],
['skullking','sk_zero',2,'무(無)의 미학','열 장 중 한 장도 먹지 않았습니다.','마지막 라운드에서 0 비드 성공'],
['skullking','sk_flag',1,'백기 투항','모두가 도망쳤습니다.','한 판에서 모든 사람이 도망 카드를 낸다','l'],
['skullking','sk_eight',2,'해적왕','여덟 선장 중 최고였습니다.','8명 게임에서 1등','8명'],
['coyote','cy_exact',3,'한 끗 차이','정확히 그 숫자였습니다.','내가 부른 숫자가 실제 합계와 똑같은데 상대가 코요테를 외쳐 탈락'],
['coyote','cy_thread',2,'실낱같은 생명','마지막 하나로 버텼습니다.','생명 1개 상태로 3라운드 이상 버티고 우승'],
['coyote','cy_safe',3,'무사 생환','아무도 저를 잡지 못했습니다.','생명을 하나도 잃지 않고 우승','8명 이상'],
['coup','cp_steel',3,'강철 심장','백작부인은 없었습니다.','백작부인이 없는데 백작부인으로 암살을 막고 의심받지 않는다'],
['coup','cp_david',2,'다윗과 골리앗','한 장으로 이겼습니다.','1:1에서 내 카드 1장, 상대 2장일 때 승리'],
['coup','cp_duke',1,'공작의 두 손','처음부터 부자였습니다.','첫 손패 2장이 모두 공작','l'],
['coup','cp_last',3,'최후의 1인','상처 하나 없이 살아남았습니다.','카드를 한 장도 잃지 않고 승리','6명'],
['lasvegas','lv_king',3,'카지노 왕','거리를 휩쓸었습니다.','한 라운드에서 카지노 4곳 이상 1등'],
['lasvegas','lv_tie',2,'동귀어진','다 같이 빈손입니다.','내 주사위로 동점을 만들어 1등 후보를 무효로 만든다'],
['lasvegas','lv_god',2,'신은 주사위 놀이를 하지 않는다고?','모든 주사위가 같은 눈입니다.','주사위 4개 이상을 굴려 모두 같은 눈이 나온다','l'],
['lasvegas','lv_five',1,'라스베이거스의 밤','다섯 명 중 가장 많이 땄습니다.','5명 게임에서 1등','5명'],
['flip7','f7_edge',3,'벼랑 끝 7','12를 들고 해냈습니다.','12를 가진 채로 숫자 7장 달성'],
['flip7','f7_save',2,'구원 투수','두 번째 기회가 저를 살렸습니다.','세컨드 찬스로 버스트를 막고 같은 라운드에 7장 달성'],
['flip7','f7_lucky',2,'럭키 세븐','일곱 장이 연달아 다른 숫자였습니다.','라운드 처음 받은 7장이 행동·보너스 카드 없이 모두 다른 숫자','l'],
['flip7','f7_eight',2,'여덟 명의 승부사','끝까지 뒤집었습니다.','8명 게임에서 1등','8명'],
['mahe','mh_bus',2,'만석 버스','업혀서 도착했습니다.','거북이 3마리 이상 쌓인 맨 위로 결승선 통과'],
['mahe','mh_jack',1,'마지막 알','7점 알은 제 것입니다.','알 더미가 떨어진 뒤 마지막 7점 알을 차지한다'],
['mahe','mh_seven',2,'일곱 마리의 경주','가장 많은 알을 품었습니다.','7명 게임에서 1등','7명'],
['hanabi','hb_perfect',3,'완벽한 밤하늘','모든 불꽃이 올랐습니다.','25점','',1],
['hanabi','hb_close',2,'아슬아슬','한 번만 더 틀렸으면…','실수 2번인 상태에서 20점 이상','',1],
['hanabi','hb_duo',3,'단둘이 불꽃놀이','둘이서 하늘을 채웠습니다.','사람 2명으로 25점','2명',1],
['nothanks','nt_run',2,'줄줄이 사탕','다섯 장이 한 줄입니다.','연속 숫자 5장 이상을 한 줄로 모은다'],
['nothanks','nt_rich',2,'칩 부자','칩이 넘쳐납니다.','칩 20개 이상으로 1등'],
['nothanks','nt_seven',2,'일곱 명의 눈치 게임','사양하는 법을 알았습니다.','7명 게임에서 1등','7명'],
['sixnimmt','sx_zero',3,'무소유','소 한 마리도 없습니다.','한 게임을 소머리 0으로 끝낸다'],
['sixnimmt','sx_augeas',2,'아우게이아스의 외양간','소 떼를 끌어안고도 이겼습니다.','55 카드(소머리 7)를 가져가고도 1등'],
['sixnimmt','sx_bull',1,'성난 황소','한 번에 소 떼가 몰려왔습니다.','한 번에 소머리 15개 이상을 가져간다','l'],
['sixnimmt','sx_noah',3,'노아의 방주','소 떼 속에서 살아남았습니다.','소머리 5개 이하로 1등','10명'],
['liars','ld_eye',3,'신의 눈','딱 맞았습니다. 세 번이나.','한 게임에서 "딱 맞아" 3번 성공'],
['liars','ld_last',2,'마지막 주사위','하나로 끝까지.','주사위 1개로 남아 우승'],
['liars','ld_five',1,'다섯 쌍둥이','컵 안이 모두 같았습니다.','내 주사위 5개가 모두 같은 눈','l'],
['liars','ld_duel',3,'결투자','주사위 하나 잃지 않았습니다.','주사위를 하나도 잃지 않고 승리','2명'],
['liars','ld_six',1,'여섯 명의 허풍','끝까지 주사위를 지켰습니다.','6명 게임에서 1등','6명'],
['incan','ic_indy',2,'인디아나 존슨','유물은 제 차지입니다.','혼자 돌아가면서 유물 2개 이상 얻는다'],
['incan','ic_brave',3,'간 큰 탐험가','끝까지 남았습니다.','위험 카드가 4종류 공개된 라운드에서 끝까지 남아 살아 돌아온다'],
['incan','ic_curse',1,'저주받은 신전','들어가자마자 무너졌습니다.','라운드의 처음 두 장이 같은 위험 카드','l'],
['incan','ic_lone',2,'마지막 탐험가','모두 떠난 신전에 홀로 남았습니다.','다른 7명이 모두 돌아간 뒤 혼자 남아 살아 돌아온다','8명'],
['sushi','su_wasabi',2,'와사비 마스터','매운맛 오징어 세 접시.','한 게임에서 와사비 위에 오징어 3번'],
['sushi','su_star',3,'미슐랭 1스타','마키도 푸딩도 최고였습니다.','세 라운드 마키 합계 1등과 푸딩 1등을 함께 차지하고 승리'],
['sushi','su_omakase',2,'오마카세','둘만의 만찬이었습니다.','한 라운드에 30점 이상','2명'],
['sushi','su_five',1,'회전초밥 만석','다섯 명 중 가장 맛있게 먹었습니다.','5명 게임에서 1등','5명'],
['mind','md_tele',3,'텔레파시','말하지 않아도 압니다.','생명을 잃지 않고 레벨 6 이상','',1],
['mind','md_nostar',2,'수리검 없이','도움은 필요 없었습니다.','수리검을 한 번도 쓰지 않고 클리어','',1],
['mind','md_four',3,'네 개의 마음','넷이 하나였습니다.','사람 4명으로 레벨 8 클리어','4명',1],
['citadels','ct_phoenix',3,'불사조','두 번 죽어도 왕입니다.','2번 이상 암살당하고 승리'],
['citadels','ct_city',2,'완벽한 도시','다섯 빛깔로 가장 먼저.','가장 먼저 8개를 지으면서 다섯 색 보너스까지 얻는다'],
['citadels','ct_seven',2,'일곱 도시의 왕','가장 빛나는 도시를 세웠습니다.','7명 게임에서 1등','7명'],
['hanami','hm_sweep',3,'꽃놀이 명인','세 축제를 모두 휩쓸었습니다.','벚꽃·제등·주먹밥 큰 승점 3개를 모두 받는다'],
['hanami','hm_big',2,'명당 중의 명당','나무 셋 아래 자리는 제 것이었습니다.','나무 3개 공원의 토큰 3개를 모두 가져간다'],
['hanami','hm_torii',2,'신의 한 수','도리이가 길을 열어 주었습니다.','도리이를 쓴 그 차례에 토큰 2개 이상을 가져간다'],
['hanami','hm_cat',2,'복을 부르는 고양이','고양이가 손짓했습니다.','마네키네코 6개를 모두 놓고 1등'],
['hanami','hm_plane',1,'하늘길','비행기로 자리를 옮겼습니다.','비행기를 쓰고 1등'],
['thecrew','cr_ten',2,'궤도 진입','열 번째 미션도 해냈습니다.','미션 10 이상 성공','',1],
['thecrew','cr_last',3,'아홉 번째 행성','마지막 미션까지 해냈습니다.','미션 30 성공','',1],
['thecrew','cr_silent',2,'무선 침묵','말하지 않아도 통했습니다.','아무도 교신하지 않고 임무 3개 이상인 미션 성공','',1],
['thecrew','cr_rocket',1,'로켓 점화','로켓 4로 임무를 따냈습니다.','로켓 4로 가져간 트릭에서 내 임무 완료'],
['thecrew','cr_five',2,'다섯 명의 대원','다섯이 한 팀이었습니다.','사람 5명으로 임무 5개 이상인 미션 성공','5명',1],
['feedkraken','fk_feast',2,'크라켄의 만찬','기꺼이 바다로 뛰어들었습니다.','교주로서 크라켄의 제물이 되어 교단 승리'],
['feedkraken','fk_mutiny',2,'반란의 주동자','이 배의 주인은 이제 저입니다.','반란으로 선장이 되고 우리 팀 승리'],
['feedkraken','fk_blue',3,'정직한 항해사','언제나 파란 하늘이었습니다.','선원으로 항해사를 3번 이상 하며 모두 파랑 카드를 공개하고 승리'],
['feedkraken','fk_convert',1,'새로운 신앙','크라켄의 목소리를 들었습니다.','개종되어 교단으로 승리'],
['feedkraken','fk_jump',1,'명령 거부','차라리 바다가 낫습니다.','항해사로 바다에 뛰어내리고 우리 팀 승리'],
['clue','cl_win',1,'사건 해결','진실을 밝혀냈습니다.','최종 지목으로 승리'],
['clue','cl_sharp',3,'명탐정','세 번이면 충분했습니다.','추리 3번 이하로 최종 지목에 성공'],
['clue','cl_bluff',2,'연막 작전','내 카드로 남들을 헷갈리게 했습니다.','내 손에 있는 카드가 든 추리를 하고 승리'],
['clue','cl_pass',2,'비밀 통로','벽 너머로 사라졌습니다.','비밀 통로를 2번 이상 쓰고 승리'],
['clue','cl_last',3,'최후의 탐정','모두 틀릴 때 저만 맞혔습니다.','다른 사람이 2명 이상 지목에 실패한 뒤 승리'],
['marble','mb_win',1,'세계 일주','세계를 돌며 부를 쌓았습니다.','부루마블에서 1위'],
['marble','mb_hotel',1,'호텔 개업','첫 손님을 맞을 준비가 끝났습니다.','호텔을 지음'],
['marble','mb_toll',2,'통행료 폭탄','한 번에 큰돈을 받아냈습니다.','한 번에 통행료 100만 원 이상 받음'],
['marble','mb_mono',2,'독점','한 지역을 모두 차지했습니다.','같은 색 도시를 모두 가짐'],
['marble','mb_last',3,'최후의 1인','모두가 파산하고 혼자 남았습니다.','3명 이상 게임에서 다른 사람이 모두 파산해 1위'],
['llama','ll_first',1,'라마 길들이기','라마 떼를 이끌었습니다.','라마에서 1위'],
['llama','ll_empty',1,'빈손','손에 남은 게 하나도 없습니다.','한 라운드에서 손패를 모두 냄'],
['llama','ll_low',2,'가벼운 짐','짐을 거의 지지 않았습니다.','10점 이하로 1위'],
['llama','ll_six',2,'라마 떼','여섯 마리 사이에서 앞장섰습니다.','6명 게임에서 1위','6명'],
['llama','ll_zero',3,'깨끗한 털','칩 하나 없이 끝냈습니다.','0점으로 1위'],
['thegame','tg_ten',1,'거의 다 왔다','열 장도 안 남았습니다.','남은 카드 10장 이하로 끝냄','',1],
['thegame','tg_back',1,'되돌리기','10 차이로 더미를 되돌렸습니다.','한 판에 뒤로 가기 3번 이상'],
['thegame','tg_win',2,'98장의 기적','모든 카드를 내려놓았습니다.','98장을 모두 냄','',1],
['thegame','tg_five',3,'다섯 명의 침묵','말없이 다섯이 해냈습니다.','5명이 98장을 모두 냄','5명',1],
['thegame','tg_solo',3,'홀로 98장','혼자서 모든 카드를 내려놓았습니다.','혼자 98장을 모두 냄','1명',1],
['dalmuti','dm_great',1,'위대한 달무티','가장 높은 자리에 앉았습니다.','라운드를 1등으로 끝냄'],
['dalmuti','dm_win',1,'왕좌','끝까지 높은 자리를 지켰습니다.','위대한 달무티에서 1위'],
['dalmuti','dm_rev',2,'혁명가','광대 둘로 세상을 뒤집었습니다.','혁명을 일으킴'],
['dalmuti','dm_rise',2,'인생 역전','농노가 왕이 되었습니다.','큰 농노로 시작한 라운드를 1등으로 끝냄'],
['dalmuti','dm_all',3,'전승','한 번도 자리를 내주지 않았습니다.','모든 라운드를 1등으로 끝내고 1위'],
['wonders','wd_sci',3,'과학의 시대','석판과 톱니바퀴가 문명을 이끌었습니다.','과학 점수 30점 이상'],
['wonders','wd_gold',2,'황금기','찬란한 문명을 일궜습니다.','총점 60점 이상'],
['wonders','wd_mil',2,'정복자','이웃 모두를 굴복시켰습니다.','군사 점수 15점 이상'],
['wonders','wd_blue',2,'문명의 정점','신전과 궁전이 도시를 채웠습니다.','파란 건물 점수 25점 이상'],
['wonders','wd_wonder',1,'불가사의 완성','세상에 남을 건축물을 세웠습니다.','불가사의 3단계를 모두 짓고 1등'],
['secrethitler','sh_fuhrer',3,'그림자 총통','수상 자리는 제 것이었습니다.','히틀러로 수상에 당선되어 파시스트 승리'],
['secrethitler','sh_shot',2,'정의의 총성','그 자리에 히틀러가 있었습니다.','자유당 대통령으로 히틀러를 처형한다'],
['secrethitler','sh_veto',2,'거부권 행사','둘 다 싫었습니다.','내가 들어간 정부에서 거부권이 통과되고 우리 팀 승리'],
['secrethitler','sh_wolf',2,'양의 탈','자유당 정책을 제 손으로 냈습니다.','파시스트(히틀러 제외)로 수상이 되어 자유당 정책을 2번 이상 제정하고 파시스트 승리'],
['secrethitler','sh_clean',3,'깨끗한 의회','파시스트 정책은 한 장뿐이었습니다.','파시스트 정책 1장 이하로 자유당 정책 5장을 채워 자유당 승리'],
['avalon','av_merlin',3,'멀린의 침묵','끝까지 들키지 않았습니다.','멀린으로 선 승리, 암살 실패'],
['avalon','av_eye',2,'암살자의 눈','멀린은 너였어.','암살자로 멀린 지목 성공'],
['avalon','av_two',3,'두 얼굴','실패표는 제가 넣었습니다.','악으로 원정 실패를 2번 만들고도 그 원정대에 다시 뽑힌다'],
['avalon','av_round',3,'원탁의 기사단','한 번도 흔들리지 않았습니다.','원정 실패 없이 3연속 성공으로 선 승리','10명'],
['bang','bg_ren',3,'최후의 배신자','마지막에 웃는 자.','배신자로 승리'],
['bang','bg_justice',2,'정의의 보안관','무법자는 제가 처리했습니다.','보안관으로 무법자를 모두 직접 처치하고 승리'],
['bang','bg_outlaw',2,'황야의 무법자','보안관은 제 손에 쓰러졌습니다.','무법자로 보안관을 직접 처치','7명'],
['codenames','cn_four',3,'한 마디에 넷','단서 하나로 네 단어.','단서 한 번으로 4단어 이상 맞힌다'],
['codenames','cn_boss',1,'믿음직한 정보원','제 단서가 통했습니다.','정보원으로 팀 승리'],
['codenames','cn_perfect',3,'완벽한 작전','상대 팀 단어는 하나도 열리지 않았습니다.','상대 팀 단어가 하나도 드러나지 않은 채 우리 팀 승리'],
['codenames','cn_eight',2,'여덟 요원','큰 팀을 이끌었습니다.','8명 게임에서 우리 팀 승리','8명'],
['splendor','sp_noble',3,'귀족의 사랑','세 귀족이 찾아왔습니다.','한 게임에서 귀족 3명 방문'],
['splendor','sp_nogem',2,'보석 없이','카드만으로 샀습니다.','보석을 하나도 쓰지 않고 3티어 카드 구매'],
['splendor','sp_crush',2,'압도적 격차','상대는 따라오지 못했습니다.','상대가 5점 이하일 때 승리','2명'],
['splendor','sp_four',1,'네 상단의 경쟁','보석 시장의 주인이었습니다.','4명 게임에서 1등','4명'],
['roach','rc_truth',2,'진실의 입','거짓말은 하지 않았습니다.','건넬 때 항상 사실대로 말하고 승리'],
['roach','rc_clean',2,'깨끗한 식탁','벌레 한 마리 없습니다.','내 앞에 카드를 한 장도 받지 않은 채 게임이 끝난다'],
['rummikub','rk_rummi',3,'루미큐브!','한 번에 모두 내려놓았습니다.','손패 전부를 한 차례에 내고 승리'],
['rummikub','rk_nojoker',2,'조커 없이','실력으로 이겼습니다.','조커를 한 번도 쓰지 않고 승리'],
['rummikub','rk_born',1,'타고난 패','처음부터 조커가 둘이었습니다.','첫 손패에 조커 2장','l'],
['rummikub','rk_four',1,'네 명의 루미큐브','가장 먼저 비웠습니다.','4명 게임에서 1등','4명'],
['saboteur','sb_eureka',1,'유레카','금은 내가 찾았습니다.','광부로 금에 닿는 길을 직접 놓는다'],
['saboteur','sb_crime',2,'완전 범죄','아무도 나를 의심하지 않았습니다.','방해꾼으로 이기고, 그 라운드에 내 도구가 한 번도 부서지지 않는다'],
['saboteur','sb_alone',2,'나 홀로 광산에','이 광산의 방해꾼은 나 하나였습니다.','방해꾼이 나 혼자인 라운드에서 방해꾼 승리'],
['saboteur','sb_elim',2,'소거법','석탄이 아니면 금이겠죠.','지도로 석탄 목적지 2장을 모두 확인하고, 그 라운드에 광부 승리'],
['saboteur','sb_empty',2,'빈손의 영웅','도구는 없어도 동료는 있었습니다.','곡괭이·등불·수레가 모두 부서진 채로 광부 승리'],
['saboteur','sb_sisyphus',2,'시시포스의 바위','놓으면 무너지고, 또 놓으면 또 무너지고.','한 라운드에 내가 놓은 길이 낙석으로 3번 무너진다'],
['saboteur','sb_double',2,'이중 스파이','양쪽 모두에서 금을 챙겼습니다.','한 게임에서 광부와 방해꾼을 모두 맡고 금 1등'],
['saboteur','sb_midas',3,'마이더스의 손','손대는 곳마다 금이 나옵니다.','한 게임에서 금 10개 이상'],
['saboteur','sb_third',1,'삼세판','석탄, 석탄, 그리고 금!','석탄 목적지 2장이 모두 열린 뒤에 금을 찾는다','l'],
['saboteur','sb_peace',1,'평화로운 광산','방해꾼은 처음부터 없었습니다.','라운드가 끝나고 보니 방해꾼이 아무도 없었다','l'],
['saboteur','sb_ten',2,'열 명의 광부','금은 제 차지였습니다.','10명 게임에서 1등','10명'],
['werewolf','ww_tanner',2,'자폭 성공','계획대로입니다.','무두장이로 처형된다'],
['werewolf','ww_actor',3,'연기대상','저는 예언자입니다.','늑대인간으로 예언자라고 주장하고 늑대 팀 승리'],
['werewolf','ww_night',2,'밤이 바꾼 운명','일어나 보니 늑대였습니다.','마을 팀으로 시작해 밤사이 늑대인간이 되고 이긴다'],
['werewolf','ww_nowolf',1,'늑대 없는 밤','늑대는 처음부터 없었습니다.','늑대인간 카드 2장이 모두 가운데에 있다','l'],
['werewolf','ww_square',2,'광장의 재판','제 표가 늑대를 찾았습니다.','내가 투표한 사람이 늑대인간으로 처형되고 마을 팀 승리','10명'],
['spyfall','sf_spy',3,'완벽한 스파이','여기가 어딘지 알았습니다.','스파이로 장소를 맞혀 승리'],
['spyfall','sf_sharp',2,'날카로운 질문','첫 투표에 잡았습니다.','시민으로 첫 투표에서 스파이를 찾는다'],
['spyfall','sf_eight',2,'군중 속의 스파이','여덟 명 사이에 숨었습니다.','8명 게임에서 스파이로 승리','8명'],
['haenyeo','hn_pearl',2,'진주 목걸이','진주 다섯 알이면 목걸이가 됩니다.','한 게임에서 진주 5개를 모은다'],
['haenyeo','hn_trash',2,'바다 지킴이','바다가 조금 깨끗해졌습니다.','쓰레기 9종류 이상을 모은다'],
['haenyeo','hn_breath',2,'긴 숨','한 번도 숨이 끊기지 않았습니다.','8라운드 동안 내 해녀가 한 번도 숨이 끊기지 않고 1등'],
['haenyeo','hn_deep',1,'11칸의 빛','바닥까지 숨이 이어졌습니다.','11칸에 들어간 해녀가 숨이 이어진다'],
['haenyeo','hn_quick',1,'든든한 동료','셋이면 바다가 넓습니다.','2라운드 안에 해녀 3명이 된다'],
['winners','wc_jackpot',2,'대박 배당','아무도 안 거는 말이 1등입니다.','한 경주에서 1,000 이상 받는다'],
['winners','wc_lone',1,'외로운 단골','그 말은 저만 믿었습니다.','혼자 건 말(1표)에 2칩을 걸고 그 말이 1등'],
['winners','wc_clean',2,'깔끔한 장부','꼴찌는 남의 일이었습니다.','세 경주 동안 꼴찌 말에 한 번도 칩(0칩 제외)을 걸지 않고 1등'],
['winners','wc_bluff',1,'빈 칩의 마법','0칩이 제일 잘 달렸습니다.','0칩을 건 말이 1등으로 들어온다'],
['winners','wc_sweep',3,'트리플 크라운','세 경주 모두 돈을 벌었습니다.','세 경주 모두 플러스로 끝내고 1등'],
['highsociety','hs_salon',2,'사교계의 꽃','명성은 모두 제 차지였습니다.','한 게임에서 명성 카드 3장을 모두 가진 채 끝낸다'],
['highsociety','hs_castle',2,'성주','성 한 채면 충분합니다.','성(10)을 가진 채 1등'],
['highsociety','hs_hasbeen',1,'한물간 신사','한때는 잘나갔습니다.','한물감을 가진 채 1등'],
['highsociety','hs_front',1,'1면 기사','신문에 났지만 괜찮습니다.','추문을 가진 채 1등','l'],
['highsociety','hs_penny',2,'마지막 한 푼','아슬아슬하게 남았습니다.','탈락한 사람보다 남은 동전이 딱 1 많고 1등'],
['highsociety','hs_both',3,'부와 명예','둘 다 챙겼습니다.','남은 동전이 가장 많은 채로 1등'],
['highsociety','hs_five',3,'다섯 가문의 연회','연회의 주인공이었습니다.','5명 게임에서 1등','5명'],
['blokus','bk_clean',2,'깔끔한 정리','남은 조각이 없습니다.','조각 21개를 모두 놓는다'],
['blokus','bk_mono',3,'마지막 한 칸','작은 조각은 아껴 두었습니다.','조각 21개를 모두 놓고, 마지막에 1칸 조각을 놓는다'],
['blokus','bk_king',1,'땅따먹기 왕','판의 주인이었습니다.','4명 게임에서 1등','4명'],
['blokus','bk_duel',1,'맞대결','작은 판에서 이겼습니다.','2명 게임에서 승리','2명'],
['blokus','bk_close',2,'한 끗 차이','한두 칸이 갈랐습니다.','2등과 1~2점 차로 1등'],
['blokus','bk_jam',1,'다 같이 막다른 길','모두 길이 막혔습니다.','3명 이상 게임에서, 모든 사람이 15칸 넘게 남긴 채 끝났는데 1등','l'],
['yacht','yt_yacht',1,'순풍에 돛 달고','다섯 개가 모두 같은 눈이었습니다.','요트 칸에 50점을 적는다'],
['yacht','yt_course',2,'풀 코스','특별한 칸은 하나도 버리지 않았습니다.','포 카인드·풀 하우스·S. 스트레이트·L. 스트레이트·요트 칸을 모두 0점 없이 채운다'],
['yacht','yt_nozero',3,'빈틈없는 항해','0점 칸이 하나도 없습니다.','12칸을 모두 0점 없이 채운다'],
['yacht','yt_250',3,'250점 클럽','주사위가 제 편이었습니다.','총점 250점 이상'],
['yacht','yt_last',2,'마지막 바람','마지막 라운드에 뒤집었습니다.','마지막 라운드를 시작할 때 뒤지고 있었는데 1등으로 끝낸다'],
['yacht','yt_luck',1,'천운','굴리자마자 요트였습니다.','한 턴의 첫 굴림이 요트(다섯 개 모두 같은 눈)다','l'],
['yacht','yt_twin',1,'쌍둥이 요트','요트가 두 번 찾아왔습니다.','한 게임에서 두 턴을 요트로 마친다','l'],
['yacht','yt_four',1,'4인 요트','넷 중에 가장 높았습니다.','4명 게임에서 1등','4명'],
['hanamikoji','hm_one',2,'단판 승부','한 라운드면 충분했습니다.','1라운드에서 바로 이긴다'],
['hanamikoji','hm_charm',2,'인기 절정','매력 점수가 넘쳤습니다.','매력 14점 이상으로 이긴다'],
['hanamikoji','hm_five',3,'다섯 송이 꽃','게이샤 다섯 명의 호감을 얻었습니다.','게임이 끝날 때 게이샤 5명 이상의 호감을 가진다'],
['hanamikoji','hm_flip',2,'뒤집힌 판','첫 라운드는 연습이었습니다.','1라운드에서 매력과 게이샤 수 모두 뒤졌는데 이긴다'],
['hanamikoji','hm_swing',2,'하룻밤의 반전','호감이 한꺼번에 넘어왔습니다.','한 라운드에 호감 표시 4개 이상이 내 쪽으로 옮겨 온다'],
['hanamikoji','hm_bloom',1,'백화난만','처음 받은 6장이 모두 달랐습니다.','1라운드에 처음 받은 카드 6장이 모두 다른 게이샤다','l'],
['lostcities','lc_eight',1,'8장의 행렬','긴 탐험이었습니다.','한 탐험에 카드 8장 이상을 놓는다'],
['lostcities','lc_venture',1,'모험 자본','투자한 만큼 돌아왔습니다.','투자 카드 3장을 놓은 탐험을 0점보다 높게 끝낸다'],
['lostcities','lc_safe',2,'무사 귀환','손해 본 탐험이 없었습니다.','모든 라운드에서 마이너스 탐험 없이 이긴다'],
['lostcities','lc_big',2,'대박 탐험','한 길로 크게 벌었습니다.','한 탐험에서 80점 이상'],
['lostcities','lc_gold',3,'황금 원정','한 라운드에 100점을 넘었습니다.','한 라운드 점수 100점 이상'],
['lostcities','lc_legend',3,'전설의 탐험가','세 번의 원정 모두 빛났습니다.','3라운드 게임에서 총점 150점 이상'],
['lostcities','lc_line',1,'외길 인생','한 색이 손에 몰렸습니다.','1라운드 첫 손패 8장 중 같은 색이 5장 이상','l'],
['azul','az_col',1,'세로 한 줄','위에서 아래까지 채웠습니다.','벽의 세로줄 하나를 다 채운다'],
['azul','az_color',2,'한 색의 완성','다섯 줄에 같은 색을 모두 놓았습니다.','한 색 타일 5개를 벽에 모두 놓는다'],
['azul','az_cols2',3,'두 기둥','세로줄 두 개가 섰습니다.','벽의 세로줄 2개 이상을 다 채운다'],
['azul','az_cross',3,'십자 무늬','타일 하나로 10점을 얻었습니다.','타일 한 개를 벽에 놓아 한 번에 10점 이상'],
['azul','az_tidy',2,'깔끔한 바닥','바닥에 떨어진 타일이 거의 없었습니다.','바닥 줄 감점이 모두 합쳐 4점 이하인 채로 이긴다'],
['azul','az_80',2,'80점 장인','궁전이 화려해졌습니다.','80점 이상으로 끝낸다'],
['azul','az_gift',1,'선물 상자','공장 하나가 통째로 같은 색이었습니다.','공장 하나에서 같은 색 타일 4개를 한 번에 가져온다','l'],
['azul','az_four',1,'네 궁전의 경쟁','가장 아름다운 벽이었습니다.','4명 게임에서 1등','4명'],
['kingdomino','kd_full',1,'빈틈없는 왕국','버린 도미노가 없습니다.','도미노를 하나도 버리지 않고 5×5를 채운다'],
['kingdomino','kd_center',2,'왕국의 중심','성이 한가운데에 있습니다.','성을 가운데에 두고 5×5를 빈칸 없이 채운다'],
['kingdomino','kd_lord',2,'대지주','넓고 풍요로운 땅을 가졌습니다.','한 지역의 점수(칸 수×왕관 수)가 30점 이상'],
['kingdomino','kd_crowns',3,'왕관 수집가','왕관이 넘칩니다.','왕관을 12개 이상 모은다'],
['kingdomino','kd_six',2,'여섯 지형의 왕','어느 땅에나 왕관이 있습니다.','6가지 지형 모두에 왕관이 있는 칸을 가진다'],
['kingdomino','kd_60',3,'60점 왕국','부강한 나라를 세웠습니다.','60점 이상으로 끝낸다'],
['kingdomino','kd_four',1,'네 왕국의 왕','이웃 왕국을 모두 앞섰습니다.','4명 게임에서 1등','4명'],
['century','cn_gold',2,'금화 셋','금화가 쌓였습니다.','금화 3개 이상을 가진다'],
['century','cn_premium',1,'최고급 주문','값비싼 주문을 받았습니다.','점수 카드 중 18점 이상짜리를 가져온다'],
['century','cn_thrift',3,'알뜰 상인','상인 카드는 조금이면 됐습니다.','상인 카드를 3장 이하로 사고 이긴다'],
['century','cn_bulk',2,'도매상','한 번에 크게 바꿨습니다.','교환 카드 하나를 한 번에 4번 이상 쓴다'],
['century','cn_late',2,'뒷심','마지막 주문은 남이 냈지만 웃은 건 저였습니다.','다른 사람이 게임 끝을 알린 판에서 1등'],
['century','cn_five',1,'다섯 상인','다섯 명 중 가장 많이 벌었습니다.','5명 게임에서 1등','5명'],
['carcassonne','cc_cath',2,'대성당','웅장한 도시를 완성했습니다.','완성된 도시 하나로 20점 이상을 얻는다'],
['carcassonne','cc_silk',2,'비단길','길이 끝없이 이어졌습니다.','완성된 길 하나로 8점 이상을 얻는다'],
['carcassonne','cc_pilgrim',2,'순례자','수도원 세 곳을 완성했습니다.','한 게임에서 수도원 3개를 완성해 점수를 얻는다'],
['carcassonne','cc_field',1,'들판의 왕','들판이 곡창지대가 됐습니다.','들판 점수를 모두 합쳐 21점 이상'],
['carcassonne','cc_sleep',1,'적과의 동침','도시를 함께 차지했습니다.','다른 사람과 함께 완성된 도시의 점수를 나눠 받는다'],
['carcassonne','cc_nofarm',3,'농부 없이','들판 없이도 이겼습니다.','들판 규칙을 켠 게임에서 들판 점수 0점으로 1등'],
['carcassonne','cc_five',1,'다섯 영주','다섯 명 중 가장 넓은 땅을 가졌습니다.','5명 게임에서 1등','5명'],
['skull','sl_perfect',3,'퍼펙트 게임','받침 하나 잃지 않았습니다.','받침을 하나도 잃지 않고 도전 2번 성공으로 이긴다'],
['skull','sl_allin',3,'전부 아니면 전무','판 위의 받침을 모두 걸었습니다.','판 위에 놓인 받침 수와 같은 수를 걸고 성공한다'],
['skull','sl_trojan',2,'트로이의 목마','제가 먼저 불렀지만 함정은 제 것이었습니다.','라운드 첫 입찰을 한 판에서 다른 사람이 내 해골을 뒤집는다'],
['skull','sl_edge',2,'벼랑 끝','받침 하나로 버텼습니다.','받침이 1개만 남은 채 도전에 성공한다'],
['skull','sl_flower',2,'꽃길만 걸어요','해골은 한 번도 내려놓지 않았습니다.','한 게임 내내 해골을 한 번도 놓지 않고 이긴다'],
['skull','sl_self',1,'자승자박','제 해골에 걸렸습니다.','도전 중 내 해골을 뒤집어 받침을 잃는다'],
['skull','sl_cursed',1,'저주받은 손','처음 잃은 받침이 해골이었습니다.','처음 잃은 받침이 해골이다','l'],
['skull','sl_casino',2,'카지노 로얄','큰 판에 크게 걸었습니다.','6명 게임에서 6 이상을 걸고 성공한다','6명'],
['scout','so_fort',2,'난공불락','아무도 넘지 못했습니다.','내 쇼를 아무도 이기지 못해 라운드가 끝난다'],
['scout','so_catch',2,'대어 낚시','한 번에 많이 잡았습니다.','쇼 한 번으로 카드 4장 이상을 가져온다'],
['scout','so_long',3,'긴 행렬','긴 줄을 한 번에 냈습니다.','카드 6장 이상을 한 번에 쇼한다'],
['scout','so_target',2,'스카우트의 표적','다들 제 카드를 노렸습니다.','한 라운드에 스카우트 칩 5개 이상을 받는다'],
['scout','so_finish',2,'마무리 스카우트','스카우트 & 쇼로 마무리했습니다.','스카우트 & 쇼로 손패를 다 내서 라운드를 끝낸다'],
['scout','so_fate',1,'뒤집힌 운명','뒤집었더니 줄이 맞았습니다.','손패를 뒤집은 뒤 같은 숫자 3장이 나란히 있다','l'],
['scout','so_five',2,'다섯 갈래 길','모든 라운드에서 웃었습니다.','5명 게임에서 모든 라운드 점수를 플러스로 마치고 1등','5명']
];
var ORDER=['saboteur','werewolf','kraken','loveletter','celestia','darkhorse','davinci','ciao','skullking','coyote','coup','lasvegas','flip7','mahe','hanabi','nothanks','sixnimmt','liars','incan','sushi','mind','citadels','avalon','secrethitler','haenyeo','winners','hanami','thecrew','feedkraken','clue','wonders','marble','llama','thegame','dalmuti','bang','codenames','splendor','roach','rummikub','spyfall','highsociety','blokus','yacht','hanamikoji','lostcities','azul','kingdomino','century','carcassonne','skull','scout'];
var ACH=L.map(function(a){return {g:a[0],id:a[1],lv:a[2],nm:a[3],tx:a[4],cd:a[5],hid:a[6]||'',coop:!!a[7]}});
var BY={},BYG={};ACH.forEach(function(a){BY[a.id]=a;(BYG[a.g]||(BYG[a.g]=[])).push(a)});
/* ---------- 2. 저장 ---------- */
var KS='pbga:seen',NEWV={};
function lds(){try{return JSON.parse(localStorage.getItem(KS)||'null')}catch(e){return null}}
function seenAll(f){var d=ld(),s=lds()||{},ch=false;Object.keys(d).forEach(function(id){if(!s[id]&&(!f||f(id))){s[id]=1;NEWV[id]=1;ch=true}});if(ch)try{localStorage.setItem(KS,JSON.stringify(s))}catch(e){}}
function unseen(f){var d=ld(),s=lds();if(!s){s={};Object.keys(d).forEach(function(id){s[id]=1});try{localStorage.setItem(KS,JSON.stringify(s))}catch(e){}}return Object.keys(d).filter(function(id){return !s[id]&&(!f||f(id))}).length}
// 달성 기록은 메모리에도 들고 있다: 저장에 실패해도 같은 과제가 600ms마다 다시 '달성!'으로 뜨지 않음
var DONE=null,AWARN=false;
function ld(){if(!DONE){try{DONE=JSON.parse(localStorage.getItem(KA)||'{}')||{}}catch(e){DONE={}}if(typeof DONE!=='object')DONE={}}return DONE}
function sv(o){DONE=o;var t=JSON.stringify(o);try{localStorage.setItem(KA,t);return true}catch(e){}
  try{window.PBGS&&PBGS._cleanup&&PBGS._cleanup()}catch(e){}
  try{localStorage.setItem(KA,t);return true}catch(e){}
  if(!AWARN){AWARN=true;try{css();var d=document.createElement('div');d.className='pbgs-toast';d.textContent='저장 공간이 부족해 도전과제를 저장하지 못했습니다';document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}catch(e){}}
  return false}
// 다른 탭에서 달성·가져오기를 하면 메모리 캐시를 버리고 다시 읽음
addEventListener('storage',function(e){if(!e.key||e.key===KA)DONE=null});
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cups(n){return '🏆'.repeat(n)}
/* ---------- 3. 판정 함수 ---------- */
function V(x){return typeof x==='number'?x:(x&&(x.v!=null?x.v:x.n))}
var hasG=function(){return typeof G!=='undefined'&&G&&G.players};
var D={ // 끝났을 때(c.end) 또는 진행 중(c.tick) 판정. c={G,me,P,n,hum,win,rank,st,end}
 sb_midas:function(c){return c.end&&c.P.gold>=10},
 sb_double:function(c){var r=c.S.sbRl||{};return c.end&&r.M&&r.S&&c.rank===1},
 ww_tanner:function(c){return c.end&&RL[c.P.card].t==='t'&&c.G.result.dead.indexOf(c.me)>=0},
 ww_actor:function(c){return c.end&&c.P.start==='werewolf'&&c.P.claim&&c.P.claim.r==='seer'&&c.win},
 ww_night:function(c){return c.end&&RL[c.P.start].t==='v'&&c.P.card==='werewolf'&&c.win},
 ww_nowolf:function(c){return c.end&&c.G.center.filter(function(x){return x==='werewolf'}).length>=2},
 ww_square:function(c){var P=c.P;return c.end&&c.n===10&&P.vote!=null&&c.G.result.dead.indexOf(P.vote)>=0&&c.G.players[P.vote].card==='werewolf'&&RL[P.card].t==='v'&&c.win},
 sx_zero:function(c){return c.end&&c.P.score===0},
 sx_noah:function(c){return c.end&&c.n===10&&c.P.score<=5&&c.rank===1},
 nt_run:function(c){if(!c.end)return false;var a=c.P.cards.map(V).sort(function(x,y){return x-y}),run=1,best=1;for(var i=1;i<a.length;i++){run=a[i]===a[i-1]+1?run+1:1;if(run>best)best=run}return best>=5},
 nt_rich:function(c){return c.end&&c.P.chips>=20&&c.rank===1},
 ld_last:function(c){return c.end&&c.rank===1&&c.P.cnt===1},
 ld_duel:function(c){return c.end&&c.n===2&&c.rank===1&&c.P.cnt===5},
 ld_five:function(c){var d=c.P.dice||[];return d.length===5&&d.every(function(x){return x!=null&&V(x)===V(d[0])})},
 f7_edge:function(c){var P=c.P;return !!P.f7&&(P.nums||[]).map(V).indexOf(12)>=0},
 hb_perfect:function(c){return c.end&&score(c.G)>=25},
 hb_close:function(c){return c.end&&c.G.fuse===MAX_FUSE-1&&score(c.G)>=20},
 hb_duo:function(c){return c.end&&c.n===2&&c.hum===2&&score(c.G)>=25},
 md_tele:function(c){var G=c.G,s=c.st;if(s.pl!=null&&G.lives<s.pl)s.lost=1;s.pl=G.lives;return !s.lost&&(G.level>6||(G.phase==='win'&&G.level>=6))},
 md_nostar:function(c){var G=c.G,s=c.st;if(s.ps!=null&&G.stars<s.ps)s.used=1;s.ps=G.stars;return !s.used&&G.phase==='win'},
 md_four:function(c){var G=c.G;return c.n===4&&c.hum===4&&(G.level>8||(G.phase==='win'&&G.level>=8))},
 sk_prophet:function(c){var rs=c.P.rs||[];return c.end&&rs.length>=8&&rs.every(function(r){return r.bid===r.won})},
 sk_zero:function(c){var rs=c.P.rs||[],r=rs[rs.length-1];return c.end&&rs.length>=10&&r&&r.bid===0&&r.won===0},
 su_omakase:function(c){return c.end&&c.n===2&&(c.P.rs||[]).some(function(x){return V(x)>=30||(x&&x.total>=30)})},
 hm_sweep:function(c){return c.end&&c.G.result&&c.G.result.sc&&c.G.result.sc.rows[c.me].v===3},
 hm_big:function(c){var m=c.G.map&&c.G.map.park;return !!m&&(c.G.log||[]).some(function(e){return e.k==='award'&&m[e.pk]===3&&e.res.length===3&&e.res.every(function(z){return z.p===c.me})})},
 hm_torii:function(c){var L=c.G.log||[];for(var i=0;i<L.length;i++){if(L[i].k==='torii'&&L[i].p===c.me){var n=0;for(var j=i+1;j<L.length&&L[j].k!=='turn';j++)if(L[j].k==='award')L[j].res.forEach(function(z){if(z.p===c.me)n++});if(n>=2)return true}}return false},
 hm_cat:function(c){return c.end&&c.rank===1&&(c.G.log||[]).filter(function(e){return e.k==='place'&&e.p===c.me&&e.kind==='W'}).length>=6},
 hm_plane:function(c){return c.end&&c.rank===1&&(c.G.log||[]).some(function(e){return e.k==='plane'&&e.p===c.me})},
 cr_ten:function(c){var G=c.G;return c.end&&G.result&&G.result.win&&G.opts.mis>=10},
 cr_last:function(c){var G=c.G;return c.end&&G.result&&G.result.win&&G.opts.mis>=30},
 cr_silent:function(c){var G=c.G;return c.end&&G.result&&G.result.win&&G.tasks.length>=3&&G.players.every(function(P){return !P.cused})},
 cr_rocket:function(c){var G=c.G,P=G.players[c.me];return (P.pl||[]).some(function(x){return x.c===39&&x.w&&G.tasks.some(function(t){return t.owner===c.me&&t.done===x.tn})})},
 cr_five:function(c){var G=c.G;return c.end&&c.n===5&&c.hum===5&&G.result&&G.result.win&&G.tasks.length>=5},
 fk_feast:function(c){var G=c.G;return c.end&&c.win&&G.result.why==='fed'&&c.P.fac==='L'},
 fk_mutiny:function(c){return c.end&&c.win&&(c.G.log||[]).some(function(e){return e.k==='cap'&&e.why==='mutiny'&&e.p===c.me})},
 fk_blue:function(c){if(!(c.end&&c.win&&c.P.f0==='S'&&c.P.fac==='S'))return false;var r=(c.G.log||[]).filter(function(e){return e.k==='reveal'&&e.nav===c.me});return r.length>=3&&r.every(function(e){return e.c.col==='B'})},
 fk_convert:function(c){return c.end&&c.win&&c.P.f0!=='C'&&c.P.fac==='C'},
 fk_jump:function(c){return c.end&&c.win&&(c.G.log||[]).some(function(e){return e.k==='jump'&&e.p===c.me})},
 cl_win:function(c){return c.end&&c.win},
 cl_sharp:function(c){return c.end&&c.win&&(c.G.log||[]).filter(function(e){return e.k==='sug'&&e.p===c.me}).length<=3},
 cl_bluff:function(c){var h=c.G.players[c.me].hand||[];return c.end&&c.win&&(c.G.log||[]).some(function(e){return e.k==='sug'&&e.p===c.me&&(h.indexOf(e.s)>=0||h.indexOf(e.w)>=0||h.indexOf(e.r)>=0)})},
 cl_pass:function(c){return c.end&&c.win&&(c.G.log||[]).filter(function(e){return e.k==='passage'&&e.p===c.me}).length>=2},
 cl_last:function(c){return c.end&&c.win&&c.G.players.filter(function(P){return P.out}).length>=2},
 mb_win:function(c){return c.end&&c.rank===1},
 mb_hotel:function(c){return (c.G.log||[]).some(function(e){return e.k==='build'&&e.p===c.me&&e.l===3})},
 mb_toll:function(c){return (c.G.log||[]).some(function(e){return e.k==='rent'&&e.to===c.me&&e.amt>=100})},
 mb_mono:function(c){var G=c.G;if(typeof B==='undefined'||!G.own)return false;var g={};B.forEach(function(b,i){if(b[1]==='city'){var k=b[3];if(!g[k])g[k]=[0,0];g[k][0]++;if(G.own[i]===c.me)g[k][1]++}});return Object.keys(g).some(function(k){return g[k][1]===g[k][0]})},
 mb_last:function(c){var G=c.G;return c.end&&c.n>=3&&c.rank===1&&G.result&&G.result.why==='one'},
 ll_first:function(c){return c.end&&c.rank===1},
 ll_empty:function(c){var G=c.G;return !!(G.res&&G.res.fin===c.me)},
 ll_low:function(c){var P=c.P;return c.end&&c.rank===1&&P.w+P.k*10<=10},
 ll_six:function(c){return c.end&&c.n===6&&c.rank===1},
 ll_zero:function(c){var P=c.P;return c.end&&c.rank===1&&P.w+P.k*10===0},
 tg_ten:function(c){var G=c.G;return c.end&&G.result&&G.result.rem<=10},
 tg_back:function(c){var G=c.G,n=0;(G.hist||[]).forEach(function(h){h.forEach(function(x){if(x.p===c.me&&x.b)n++})});return n>=3},
 tg_win:function(c){var G=c.G;return c.end&&G.result&&G.result.win},
 tg_five:function(c){var G=c.G;return c.end&&c.n===5&&c.hum===5&&G.result&&G.result.win},
 tg_solo:function(c){var G=c.G;return c.end&&c.n===1&&G.result&&G.result.win},
 dm_great:function(c){var G=c.G;return !!(G.res&&G.res.place[0]===c.me)},
 dm_win:function(c){return c.end&&c.rank===1},
 dm_rev:function(c){var G=c.G;return !!(G.revo&&G.revWho===c.me)},
 dm_rise:function(c){var G=c.G;return G.phase==='rend'&&G.res&&G.res.place[0]===c.me&&G.order[G.n-1]===c.me&&!G.revo},
 dm_all:function(c){var G=c.G,s=c.st;if(G.res&&G.res.place[0]!==c.me)s.x=1;return c.end&&!s.x&&c.rank===1},
 wd_sci:function(c){var R=c.G.result;return c.end&&R&&R.sc[c.me].sci>=30},
 wd_gold:function(c){var R=c.G.result;return c.end&&R&&R.sc[c.me].total>=60},
 wd_mil:function(c){var R=c.G.result;return c.end&&R&&R.sc[c.me].mil>=15},
 wd_blue:function(c){var R=c.G.result;return c.end&&R&&R.sc[c.me].blue>=25},
 wd_wonder:function(c){var R=c.G.result;return c.end&&R&&R.rank[c.me]===1&&c.G.players[c.me].stages>=3},
 sh_fuhrer:function(c){return c.end&&c.P.role==='H'&&c.G.result&&c.G.result.why==='hitler'},
 sh_shot:function(c){return c.P.role==='L'&&(c.G.log||[]).some(function(e){return e.k==='kill'&&e.p===c.me&&c.G.players[e.t]&&c.G.players[e.t].role==='H'})},
 sh_veto:function(c){return c.end&&c.win&&(c.G.govs||[]).some(function(g){return g.en==='V'&&(g.pres===c.me||g.chan===c.me)})},
 sh_wolf:function(c){return c.end&&c.win&&c.P.role==='F'&&(c.G.govs||[]).filter(function(g){return g.chan===c.me&&g.en==='L'}).length>=2},
 sh_clean:function(c){return c.end&&c.win&&c.P.role==='L'&&c.G.result&&c.G.result.why==='lib5'&&c.G.fas<=1},
 av_merlin:function(c){return c.end&&RN[c.P.role]==='멀린'&&c.G.why==='암살자가 멀린을 찾지 못했습니다'},
 av_eye:function(c){return c.end&&RN[c.P.role]==='암살자'&&c.G.why==='암살자가 멀린을 찾아냈습니다'},
 av_round:function(c){return c.end&&c.n===10&&c.G.winner==='good'&&c.G.results.length===3&&c.G.results.every(function(x){return x==='S'})},
 cp_last:function(c){return c.end&&c.n===6&&c.win&&c.P.cards.every(function(x){return !x.dead})},
 dv_last:function(c){return c.end&&c.win&&c.P.hand.filter(function(t){return !t.up}).length===1},
 dv_wall:function(c){return c.end&&c.n===2&&c.win&&c.P.hand.every(function(t){return !t.up})},
 lv_god:function(c){var r=c.G.roll;return !!(r&&r.p===c.me&&r.vals&&r.vals.length>=4&&r.vals.every(function(v){return V(v)===V(r.vals[0])}))},
 rk_born:function(c){var s=c.st;if(s.chk)return false;s.chk=1;var h=c.P.hand||[];return h.filter(function(t){return t&&t.j}).length>=2},
 sf_spy:function(c){return c.end&&c.me===c.G.spy&&c.G.result.spyWin&&c.G.result.how==='guess'},
 bg_ren:function(c){return c.end&&c.P.role==='R'&&c.win},
 sp_noble:function(c){return (c.P.nobles||[]).length>=3}
};

function inc(S,k){S[k]=(S[k]||0)+1;return S[k]}
var LOGH={
 saboteur:function(e,c){var S=c.S,me=c.me;
   if(e.k==='round'){S.sbBr=0;S.sbRk=0;S.sbMap={};S.sbDone=0;return}
   if(e.k==='brk'&&e.o===me){S.sbBr=1;return}
   if(e.k==='rock'&&e.o===me&&e.p!==me){if(inc(S,'sbRk')>=3)c.aw('sb_sisyphus');return}
   if(e.k==='map'&&e.p===me&&e.res===0){S.sbMap=S.sbMap||{};S.sbMap[e.g]=1;return}
   if(e.k==='rend'){var G=c.G,rr=G.rres;if(!rr||!rr.roles)return;var role=rr.roles[me],nS=rr.roles.filter(function(r){return r==='S'}).length;
     S.sbRl=S.sbRl||{};S.sbRl[role]=1;
     if(!nS)c.aw('sb_peace');
     if(e.win==='M'){if(e.p===me)c.aw('sb_eureka');
       if(G.goals&&G.goals.every(function(g){return g.open}))c.aw('sb_third');
       if(role==='M'){if(Object.keys(S.sbMap||{}).length>=2)c.aw('sb_elim');var b=c.P.br||{};if(b.P&&b.L&&b.C)c.aw('sb_empty')}}
     else if(role==='S'){if(!S.sbBr)c.aw('sb_crime');if(nS===1)c.aw('sb_alone')}}},
 davinci:function(e,c){var S=c.S;if(e.k!=='guess'||e.p!==c.me)return;if(e.turn!==S.dvT){S.dvT=e.turn;S.run=0}
   if(e.ok){if(inc(S,'run')>=4)c.aw('dv_hacker');if(e.v==='J'&&inc(S,'jk')>=2)c.aw('dv_joker')}else S.run=0},
 skullking:function(e,c){var S=c.S;S.tr=S.tr||[];if(e.k==='round'){S.tr=[];return}if(e.k==='play'){S.tr.push(e);return}
   if(e.k==='trickwin'){var t=S.tr;if(e.p===c.me&&t.some(function(x){return x.p===c.me&&x.c&&x.c.k==='mer'})&&t.some(function(x){return x.c&&x.c.k==='sk'}))c.aw('sk_mermaid');
     if(t.length>=c.n&&t.every(function(x){return x.c&&(x.c.k==='esc'||(x.c.k==='tig'&&x.as==='esc'))}))c.aw('sk_flag');S.tr=[]}},
 coyote:function(e,c){var S=c.S;if(e.k==='coyote'){var R=c.G.res;if(R&&R.bidder===c.me&&R.total===R.bid&&R.loser===R.caller&&R.caller!==c.me)c.aw('cy_exact');if(e.loser===c.me)S.lost=1}
   if(e.k==='round'){var P=c.G.players[c.me];if(P.life===1&&!P.out)inc(S,'one')}},
 coup:function(e,c){var S=c.S;if(e.k==='block'&&e.p===c.me&&e.c==='contessa')S.cb=1;
   else if(e.k==='chal'&&e.q===c.me)S.cb=0;
   else if(e.k==='blocked'&&e.p===c.me&&S.cb){S.cb=0;if(!c.P.cards.some(function(x){return !x.dead&&x.c==='contessa'}))c.aw('cp_steel')}},
 lasvegas:function(e,c){if(e.k!=='pay')return;var R=c.G.res;if(!R||!R.cas)return;
   var w=R.cas.filter(function(C){var f=C.ents.filter(function(x){return x.bill!=null})[0];return f&&f.o===c.me}).length;if(w>=4)c.aw('lv_king');
   if(R.cas.some(function(C){var mx=Math.max.apply(null,C.ents.map(function(x){return x.c}).concat([0]));return C.ents.some(function(x){return x.o===c.me&&x.rank===0&&x.c===mx})}))c.aw('lv_tie')},
 flip7:function(e,c){var S=c.S;if(e.k==='round'){S.cards=[];S.sv=0;return}
   if(e.k==='card'&&e.p===c.me){S.cards=S.cards||[];S.cards.push(e.c);if(S.cards.length===7){var v=S.cards.map(function(x){return x&&x.k==='n'?x.v:null});if(v.every(function(x){return x!=null})&&new Set(v).size===7)c.aw('f7_lucky')}}
   if(e.k==='saved'&&e.p===c.me)S.sv=1;
   if(e.k==='f7'&&e.p===c.me&&S.sv)c.aw('f7_save')},
 mahe:function(e,c){var S=c.S;if(e.k==='move'&&e.to===21)S.mg=(e.g||[]).length;if(e.k==='egg'&&e.p===c.me&&S.mg>=3)c.aw('mh_bus');if(e.k==='egg')S.mg=0},
 sixnimmt:function(e,c){var S=c.S;if((e.k==='take6'||e.k==='takelow')&&e.p===c.me){var cs=(e.cards||[]).map(V);if(cs.indexOf(55)>=0)S.t55=1;
   var b=cs.reduce(function(a,x){return a+(typeof bulls==='function'?bulls(x):(x===55?7:x%11===0?5:x%10===0?3:x%5===0?2:1))},0);if(b>=15)c.aw('sx_bull')}},
 liars:function(e,c){if(e.k==='reveal'&&e.kind==='exact'&&e.by===c.me&&e.count===e.q&&inc(c.S,'ex')>=3)c.aw('ld_eye')},
 incan:function(e,c){var S=c.S,G2=c.G;if(e.k==='round'){S.fl=[];S.alone=0;return}
   if(e.k==='flip'){S.fl=S.fl||[];S.fl.push(e.c);if(S.fl.length===2&&S.fl.every(function(x){return x&&x.t==='h'})&&S.fl[0].h===S.fl[1].h)c.aw('ic_curse');return}
   if(e.k==='reveal'){var L=e.leave||[];
     if(L.indexOf(c.me)>=0){var hz={};(G2.path||[]).forEach(function(x){if(x.c&&x.c.t==='h')hz[x.c.h]=1});if(Object.keys(hz).length>=4)c.aw('ic_brave');
       if(L.length===1){if((c.P.arts||[]).length-(S.arts||0)>=2)c.aw('ic_indy');if(c.n===8&&S.alone)c.aw('ic_lone')}}
     if((e.stay||[]).length===1&&e.stay[0]===c.me&&L.length)S.alone=1}},
 citadels:function(e,c){var S=c.S;if(e.k==='kill'&&e.c===c.P.char)inc(S,'kd');if(e.k==='complete'&&S.first==null)S.first=e.p},
 avalon:function(e,c){var S=c.S;if(e.k==='result'){if((e.team||[]).indexOf(c.me)>=0&&e.fails>0&&S.qc===false)inc(S,'fx');S.qc=null}
   if((e.k==='propose'||e.k==='team')&&(e.team||[]).indexOf(c.me)>=0&&(S.fx||0)>=2&&isEvil(c.P.role))c.aw('av_two')},
 bang:function(e,c){var S=c.S;if(e.k!=='dead')return;if(e.role==='O'){S.outs=(S.outs||0)+1;if(e.by!==c.me)S.notme=1}
   if(c.n===7&&e.role==='S'&&e.by===c.me&&c.P.role==='O')c.aw('bg_outlaw')},
 codenames:function(e,c){var S=c.S;if(e.k==='clue'){S.cl={team:c.G.players[e.p].team,t:e.t,cnt:0};return}
   if(e.k==='guess'&&S.cl){if(e.c===S.cl.team){if(++S.cl.cnt>=4&&c.P.team===S.cl.team)c.aw('cn_four')}else S.cl=null}
   if(e.k==='turn'||e.k==='pass')S.cl=null},
 splendor:function(e,c){var S=c.S;if(e.k==='buy'&&e.p===c.me&&e.c&&e.c.t===3&&S.tok!=null&&tokSum(c.P)>=S.tok)c.aw('sp_nogem')},
 roach:function(e,c){var S=c.S;if((e.k==='give'||e.k==='pass')&&e.p===c.me)S.cl=1;if(e.k==='reveal'&&e.from===c.me&&e.t!==e.claim)S.lie=1},
 rummikub:function(e,c){var S=c.S;if(e.k!=='play'||e.p!==c.me)return;var by={};(c.G.table||[]).forEach(function(st){st.forEach(function(t){by[t.id]=t})});
   if((e.ids||[]).some(function(id){return by[id]&&by[id].j}))S.jk=1;if(e.first&&(c.P.hand||[]).length===0)S.rummi=1},
 spyfall:function(e,c){var S=c.S;if(e.k==='accres'&&!S.first)S.first={ok:e.ok,t:e.t}}
};
function tokSum(P){var t=P.tok||{};return Object.keys(t).reduce(function(a,k){return a+(t[k]||0)},0)}
var TICK={
 coup:function(c){var S=c.S,cs=c.P.cards||[];if(!S.dk){S.dk=1;if(cs.length===2&&cs.every(function(x){return !x.dead&&x.c==='duke'})&&(c.G.seq||0)<6)c.aw('cp_duke')}
   var al=c.G.players.filter(function(Q){return Q.cards.some(function(x){return !x.dead})});
   if(al.length===2&&cs.filter(function(x){return !x.dead}).length===1){var o=al.filter(function(Q){return Q!==c.P})[0];if(o&&o.cards.filter(function(x){return !x.dead}).length===2)S.dav=1}},
 avalon:function(c){if(c.P.qc!=null)c.S.qc=c.P.qc},
 sushi:function(c){var S=c.S,G2=c.G,r=G2.round;S.sq=S.sq||{};S.mk=S.mk||{};
   var q=(c.P.played||[]).filter(function(x){return x.c==='squ'&&x.w}).length;S.sq[r]=Math.max(S.sq[r]||0,q);
   if(Object.keys(S.sq).reduce(function(a,k){return a+S.sq[k]},0)>=3)c.aw('su_wasabi');
   if(typeof makiOf==='function'){var cur=G2.players.map(makiOf),old=S.mk[r]||[];S.mk[r]=cur.map(function(v,i){return Math.max(v,old[i]||0)})}},
 loveletter:function(c){var S=c.S,G2=c.G,R=G2.R;if(!R)return;var me=c.me,nm=G2.players[me].name,rn=G2.roundNo;
   if(S.rr!==rn){S.rr=rn;S.li=0;S.fa=0;S.lp=0;S.lpb=0;var h0=(R.hands&&R.hands[me])||[];if(h0.indexOf('princess')>=0)S.lp=1}
   var h=(R.hands&&R.hands[me])||[];if(S.lp&&h.indexOf('princess')<0&&!(R.out&&R.out[me]))S.lpb=1;
   var lg=R.log||[];for(;S.li<lg.length;S.li++){var t=String(lg[S.li]).replace(/<[^>]*>/g,'');if(/라운드 \d+ 시작/.test(t))continue;var first=!S.fa;S.fa=1;
     if(t.indexOf(nm)===0&&t.indexOf('경비병으로')>=0){var hit=t.indexOf('적중')>=0;if(hit){if(inc(S,'gr')>=3)c.aw('ll_detective');if(first)c.aw('ll_god')}else S.gr=0}
     if(t.indexOf(nm)===0&&t.indexOf('왕자로')>=0&&t.indexOf('공주!')>=0)S.pr=rn}
   if(G2.last&&G2.last.winners&&S.lh!==rn){S.lh=rn;if(G2.last.winners.indexOf(me)>=0&&S.lp&&!S.lpb&&h.indexOf('princess')>=0)c.aw('ll_loyal')}},
 kraken:function(c){var S=c.S,pl=c.P,hd=pl.hand||[];if(hd.some(function(x){return x.c==='T'}))S.gotT=1;
   if(pl.role==='P'&&pl.claim&&pl.claim.t===0&&hd.filter(function(x){return x.c==='T'}).length>=2)S.lie=1},
 celestia:function(c){var S=c.S,G2=c.G,on=G2.players.filter(function(p){return p.on}).length,lg=G2.log||[];
   if(S.ln==null)S.ln=lg.length;for(;S.ln<lg.length;S.ln++){if(String(lg[S.ln]).indexOf('추락')>=0){S.crashed=1;if(S.pAll&&S.pShip>=1)c.aw('ce_crash')}}
   S.pAll=on===G2.players.length&&on>0;S.pShip=G2.ship;
   if(G2.cities&&G2.ship===G2.cities.length-1&&c.P.on)c.aw('ce_term');
   if(c.n===6&&on===6&&G2.ship>=4)c.aw('ce_full')},
 darkhorse:function(c){var S=c.S,G2=c.G,pl=c.P;if(!S.tk0&&pl.tickets)S.tk0=pl.tickets.slice();if(!S.st0&&G2.order&&G2.order.length===7)S.st0=G2.order.slice()}
};
var TAIL={incan:function(c){c.S.arts=(c.P.arts||[]).length},splendor:function(c){c.S.tok=tokSum(c.P)}};
var D2={
 ci_poker:function(c){if(!c.end||!c.win)return false;var h=(c.G.hist||[]).filter(function(x){return x.p===c.me}),l=h.filter(function(x){return x.die!=null&&x.die!==x.claim});return l.length>=3&&l.every(function(x){return x.res==='believed'})},
 ci_honest:function(c){if(!c.end||!c.win)return false;var h=(c.G.hist||[]).filter(function(x){return x.p===c.me});return h.length>0&&h.every(function(x){return x.die==null||x.die===x.claim})},
 cy_thread:function(c){return c.end&&c.rank===1&&(c.S.one||0)>=3},
 cy_safe:function(c){return c.end&&c.n>=8&&c.rank===1&&!c.S.lost},
 cp_david:function(c){return c.end&&c.win&&!!c.S.dav},
 sx_augeas:function(c){return c.end&&c.rank===1&&!!c.S.t55},
 su_star:function(c){if(!c.end||c.rank!==1)return false;var mx=Math.max.apply(null,c.G.players.map(function(p){return p.pud||0}));if(!((c.P.pud||0)>0&&c.P.pud>=mx))return false;var mk=c.S.mk||{},tot=c.G.players.map(function(p,i){return Object.keys(mk).reduce(function(a,k){return a+((mk[k]||[])[i]||0)},0)}),mm=Math.max.apply(null,tot);return tot[c.me]>0&&tot[c.me]>=mm},
 ct_phoenix:function(c){return c.end&&c.win&&(c.S.kd||0)>=2},
 ct_city:function(c){return c.end&&c.S.first===c.me&&scoreOf(c.G,c.me).five>0},
 bg_justice:function(c){return c.end&&c.win&&c.P.role==='S'&&(c.S.outs||0)>0&&!c.S.notme},
 sp_crush:function(c){if(!c.end||c.n!==2||c.rank!==1)return false;var o=c.G.players[1-c.me];return points(o)<=5},
 rc_truth:function(c){return c.end&&c.win&&!!c.S.cl&&!c.S.lie},
 rk_rummi:function(c){return c.end&&c.win&&!!c.S.rummi},
 rk_nojoker:function(c){return c.end&&c.win&&!c.S.jk},
 sf_sharp:function(c){var f=c.S.first;return c.end&&c.me!==c.G.spy&&!!f&&f.ok&&f.t===c.G.spy},
 ll_romeo:function(c){return c.end&&c.S.pr!=null&&c.S.pr===c.G.roundNo},
 ll_shutout:function(c){return c.end&&c.n===2&&c.win&&(c.G.players[1-c.me].tokens||0)===0},
 kr_lie:function(c){return c.G.phase==='over'&&!!c.G.winner&&c.P.role==='P'&&c.G.winner==='P'&&!!c.S.lie},
 kr_key:function(c){var g=c.G;return g.phase==='over'&&g.winner==='E'&&c.P.role==='E'&&g.round>=4&&g.reveals>=g.n},
 kr_stone:function(c){return c.G.phase==='over'&&!!c.G.winner&&c.G.round>=4&&!c.S.gotT},
 ce_wind:function(c){return c.end&&!c.S.crashed},
 dh_dark:function(c){var g=c.G,w=g.order&&g.order[0],s0=c.S.st0;return g.phase==='over'&&!!s0&&s0[s0.length-1]===w&&c.P.tickets.indexOf(w)>=0},
 dh_swap:function(c){var g=c.G,w=g.order&&g.order[0],t0=c.S.tk0;return g.phase==='over'&&!!t0&&c.P.tickets.indexOf(w)>=0&&t0.indexOf(w)<0},
 dh_allin:function(c){var g=c.G,w=g.order&&g.order[0];return g.phase==='over'&&c.P.tickets.filter(function(h){return h===w}).length>=2},
 // 하이 소사이어티: 카드 번호 9 성 · 10~12 명성 · 14 한물감 · 15 추문. G.result={sc,mo,out,rank}
 hn_pearl:function(c){return (c.P.pearls||0)>=5},
 hn_trash:function(c){return (c.P.trash||[]).filter(Boolean).length>=9},
 hn_breath:function(c){var H=c.P.hist||[];return c.end&&c.rank===1&&H.length>=8&&H.every(function(h){return h.every(function(x){return x.ok})})},
 hn_deep:function(c){return (c.P.hist||[]).some(function(h){return h.some(function(x){return x.d===11&&x.ok})})},
 hn_quick:function(c){return c.P.div>=3&&c.G.round<=2},
 wc_jackpot:function(c){return (c.G.hist||[]).some(function(R){return R.gain[c.me]>=1000})},
 wc_lone:function(c){return (c.G.hist||[]).some(function(R){return R.bets.some(function(b){return b.p===c.me&&b.v===2&&R.tot[b.h]===2&&R.order[0]===b.h})})},
 wc_clean:function(c){var H=c.G.hist||[];return c.end&&c.rank===1&&H.length===3&&H.every(function(R){return !R.bets.some(function(b){return b.p===c.me&&b.v>0&&b.h===R.last})})},
 wc_bluff:function(c){return (c.G.hist||[]).some(function(R){return R.bets.some(function(b){return b.p===c.me&&b.v===0&&R.order[0]===b.h})})},
 wc_sweep:function(c){var H=c.G.hist||[];return c.end&&c.rank===1&&H.length===3&&H.every(function(R){return R.gain[c.me]>0})},
 hs_salon:function(c){var k=c.P.cards||[];return c.end&&!!c.G.result&&[10,11,12].every(function(x){return k.indexOf(x)>=0})},
 hs_castle:function(c){return c.end&&c.rank===1&&(c.P.cards||[]).indexOf(9)>=0},
 hs_hasbeen:function(c){return c.end&&c.rank===1&&(c.P.cards||[]).indexOf(14)>=0},
 hs_front:function(c){return c.end&&c.rank===1&&(c.P.cards||[]).indexOf(15)>=0},
 hs_penny:function(c){var R=c.G.result;if(!c.end||c.rank!==1||!R||!R.out)return false;var lo=R.mo.filter(function(m,i){return R.out[i]});return lo.length>0&&R.mo[c.me]===lo[0]+1},
 bk_clean:function(c){return c.end&&!!c.G.result&&Array.isArray(c.P.left)&&c.P.left.length===0},
 bk_mono:function(c){return c.end&&!!c.G.result&&Array.isArray(c.P.left)&&c.P.left.length===0&&c.P.last===0},
 bk_king:function(c){return c.end&&!!c.G.result&&c.n===4&&c.rank===1},
 bk_duel:function(c){return c.end&&!!c.G.result&&c.n===2&&c.rank===1},
 bk_close:function(c){var R=c.G.result;if(!c.end||c.rank!==1||!R||!R.sc)return false;var m=R.sc[c.me],o=R.sc.filter(function(v,i){return i!==c.me});if(!o.length)return false;var d=m-Math.max.apply(null,o);return d>=1&&d<=2},
 bk_jam:function(c){var R=c.G.result;return c.end&&c.rank===1&&!!R&&!!R.sc&&R.sc.length>=3&&R.sc.every(function(v){return v<-15})},
 hs_both:function(c){var R=c.G.result;return c.end&&c.rank===1&&!!R&&R.mo[c.me]>=Math.max.apply(null,R.mo)},
 hs_five:function(c){return c.end&&c.n===5&&c.rank===1}
};
Object.keys(D2).forEach(function(k){D[k]=D2[k]});
var HAND={sb_eureka:1,sb_crime:1,sb_alone:1,sb_elim:1,sb_empty:1,sb_sisyphus:1,sb_third:1,sb_peace:1,ll_detective:1,ll_loyal:1,ll_god:1,ce_term:1,ce_crash:1,ce_full:1,dv_hacker:1,dv_joker:1,sk_mermaid:1,sk_flag:1,cy_exact:1,cp_steel:1,cp_duke:1,lv_king:1,lv_tie:1,f7_save:1,f7_lucky:1,mh_bus:1,sx_bull:1,ld_eye:1,ic_indy:1,ic_brave:1,ic_curse:1,ic_lone:1,su_wasabi:1,av_two:1,bg_outlaw:1,cn_four:1,sp_nogem:1};
function ready(id){return !!(D[id]||HAND[id])}
/* --- 요트·하나미코지·로스트 시티·아줄·킹도미노·센추리·카르카손·스컬·스카우트 (12월 13일) --- */
function f0(S,e){if(S.f0==null)S.f0=e.n}
function fromStart(S){return S.f0!=null&&S.f0<=3}   // 판 처음부터 로그를 봤을 때만 '한 게임 내내' 조건을 인정
function same5(d){return Array.isArray(d)&&d.length===5&&d.every(function(v){return v===d[0]})}
function ytTot(P){var up=0,t=0,sc=P.sc||[];for(var i=0;i<sc.length;i++){var v=sc[i]||0;t+=v;if(i<6)up+=v}return t+(up>=63?35:0)}
function lcExp(col){if(!col||!col.length)return 0;var w=0,s=0;col.forEach(function(x){if(x.v===0)w++;else s+=x.v});return (s-20)*(w+1)+(col.length>=8?20:0)}
function kdInfo(cells){var seen={},best=0,crowns=0,tc={},x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,DR=[[1,0],[0,1],[-1,0],[0,-1]];
  Object.keys(cells).forEach(function(k){var xy=k.split(',').map(Number);x0=Math.min(x0,xy[0]);x1=Math.max(x1,xy[0]);y0=Math.min(y0,xy[1]);y1=Math.max(y1,xy[1]);
    var v=cells[k];if(v[0]>=0){crowns+=v[1]||0;if(v[1]>0)tc[v[0]]=1}});
  Object.keys(cells).forEach(function(k){if(seen[k]||cells[k][0]<0)return;var t=cells[k][0],sz=0,cr=0,st=[k];seen[k]=1;
    while(st.length){var q=st.pop(),xy=q.split(',').map(Number);sz++;cr+=cells[q][1]||0;
      DR.forEach(function(d){var nk=(xy[0]+d[0])+','+(xy[1]+d[1]);if(!seen[nk]&&cells[nk]&&cells[nk][0]===t){seen[nk]=1;st.push(nk)}})}
    best=Math.max(best,sz*cr)});
  return {best:best,crowns:crowns,terr:Object.keys(tc).length,n:Object.keys(cells).length,center:x0===-2&&x1===2&&y0===-2&&y1===2}}
LOGH.yacht=function(e,c){var S=c.S,me=c.me;f0(S,e);
  if(e.k==='roll'&&e.p===me&&e.r===1&&same5(e.d))c.aw('yt_luck');
  if(e.k==='pick'&&e.p===me&&same5(e.d)&&inc(S,'ytY')>=2)c.aw('yt_twin');
  if(e.k==='round'&&e.r===12&&S.ytB==null){var lg=c.G.log,i=lg.indexOf(e),sc=c.G.players.map(ytTot);if(i<0)return;   // 마지막 라운드 시작 때의 점수 = 지금 점수 - 그 뒤에 적은 점수
    for(var j=i+1;j<lg.length;j++){var x=lg[j];if(x.k==='pick')sc[x.p]-=x.v||0;if(x.k==='bonus')sc[x.p]-=35}
    S.ytB=sc.some(function(v,p){return p!==me&&v>sc[me]})?1:0}};
LOGH.hanamikoji=function(e,c){var S=c.S,me=c.me;f0(S,e);
  if(e.k==='round'){S.hmR=e.r;return}
  if(e.k==='score'){var s=e.s||[],a=s[me],b=s[1-me];if(S.hmR===1&&a&&b)S.hmL1=a.c<b.c&&a.n<b.n?1:0;
    if((e.moves||[]).filter(function(g){return c.G.fav[g]===me}).length>=4)c.aw('hm_swing')}};
TICK.hanamikoji=function(c){var S=c.S,G2=c.G,P=c.P;if(S.hmB||G2.round!==1||!Array.isArray(P.hand))return;
  if((P.used||[]).some(Boolean)){S.hmB=1;return}   // 이미 행동했으면 처음 손패를 알 수 없음
  var h=P.hand.slice();if(h.length===7){if(G2.cur!==c.me||G2.drew==null||h.indexOf(G2.drew)<0)return;h.splice(h.indexOf(G2.drew),1)}
  if(h.length!==6)return;S.hmB=1;if(h.every(function(g,i){return h.indexOf(g)===i}))c.aw('hm_bloom')};
TICK.lostcities=function(c){var S=c.S,G2=c.G,P=c.P,me=c.me;
  (P.exp||[]).forEach(function(col){if(col.length>=8)c.aw('lc_eight')});
  if((P.rs||[]).some(function(v){return v>=100}))c.aw('lc_gold');
  if(!S.lcH&&G2.round===1&&G2.phase==='play'&&Array.isArray(P.hand)&&P.hand.length===8){S.lcH=1;
    if(!(G2.log||[]).some(function(e){return (e.k==='play'||e.k==='disc')&&e.p===me})&&[0,1,2,3,4].some(function(k){return P.hand.filter(function(x){return x.c===k}).length>=5}))c.aw('lc_line')}
  if((G2.phase==='roundend'||G2.phase==='end')&&S.lcRd!==G2.round){S.lcRd=G2.round;S.lcSeen=S.lcSeen||{};S.lcSeen[G2.round]=1;
    (P.exp||[]).forEach(function(col){var s=lcExp(col);if(s>=80)c.aw('lc_big');if(col.filter(function(x){return x.v===0}).length>=3&&s>0)c.aw('lc_venture');if(s<0)S.lcNeg=1})}};
TICK.azul=function(c){var W=c.P.wall;if(!Array.isArray(W)||W.length<5)return;var cols=0;
  for(var x=0;x<5;x++)if(W.every(function(r){return r[x]}))cols++;if(cols>=1)c.aw('az_col');if(cols>=2)c.aw('az_cols2');
  for(var k=0;k<5;k++){var ok=true;for(var r=0;r<5;r++)if(!W[r][(k+r)%5])ok=false;if(ok)c.aw('az_color')}};
LOGH.azul=function(e,c){var S=c.S;f0(S,e);if(e.p!==c.me)return;
  if(e.k==='wall'&&e.pts>=10)c.aw('az_cross');
  if(e.k==='floor')S.azPen=(S.azPen||0)+(e.pts||0);
  if(e.k==='take'&&e.src>=0&&e.cnt===4)c.aw('az_gift')};
LOGH.century=function(e,c){var S=c.S,me=c.me;if(e.k==='last'&&S.cnL==null)S.cnL=e.p;if(e.p!==me)return;
  if(e.k==='claim'&&e.v>=18)c.aw('cn_premium');if(e.k==='play'&&e.times>=4)c.aw('cn_bulk')};
LOGH.carcassonne=function(e,c){var S=c.S,me=c.me;if(e.k==='final'){S.ccF=1;return}
  if(e.k!=='score'||(e.ps||[]).indexOf(me)<0)return;
  if(e.why==='field'){S.ccFd=(S.ccFd||0)+(e.pts||0);if(S.ccFd>=21)c.aw('cc_field');return}
  if(e.fin)return;   // 끝날 때 미완성으로 받은 점수는 '완성'이 아님
  if(e.why==='city'){if(e.pts>=20)c.aw('cc_cath');if(e.ps.length>=2)c.aw('cc_sleep')}
  if(e.why==='road'&&e.pts>=8)c.aw('cc_silk');
  if(e.why==='mon'&&inc(S,'ccM')>=3)c.aw('cc_pilgrim')};
LOGH.skull=function(e,c){var S=c.S,me=c.me;f0(S,e);
  if(e.k==='round'){S.slR=1;S.slT=0;S.slFb=null;S.slC=null;return}
  if(e.k==='place0'||e.k==='add'){S.slT=(S.slT||0)+1;return}
  if(e.k==='bid'){if(S.slFb==null)S.slFb=e.p;return}
  if(e.k==='chal'){if(S.slFb==null)S.slFb=e.p;S.slC={p:e.p,v:e.v,T:S.slR?S.slT:null};return}
  if(e.k==='flip'&&e.o===me&&e.p!==me&&e.d==='s'&&S.slFb===me)c.aw('sl_trojan');
  if(e.k==='succ'&&e.p===me&&S.slC&&S.slC.p===me){var C=S.slC;if(C.T&&C.v>=C.T)c.aw('sl_allin');
    if(c.P.f!=null&&c.P.f+c.P.s===1)c.aw('sl_edge');if(c.n===6&&C.v>=6)c.aw('sl_casino')}
  if(e.k==='lose'&&e.p===me&&e.owner===me)c.aw('sl_self')};
TICK.skull=function(c){var S=c.S,P=c.P;if((P.stack||[]).indexOf('s')>=0)S.slSk=1;if(P.lost&&P.lost[0]==='s')c.aw('sl_cursed')};
LOGH.scout=function(e,c){var S=c.S,me=c.me,pv=S.soPv;S.soPv={k:e.k,p:e.p,ss:e.ss};
  if(e.k==='show'&&e.p===me){if(e.cap>=4)c.aw('so_catch');if((e.vals||[]).length>=6)c.aw('so_long')}
  if(e.k==='rend'&&e.ender===me){if(e.why==='scout')c.aw('so_fort');if(e.why==='empty'&&pv&&pv.k==='show'&&pv.p===me&&pv.ss)c.aw('so_finish')}
  if(e.k==='hflip'&&e.p===me&&e.flip){var lg=c.G.log,i=lg.indexOf(e);if(i<0)return;
    for(var j=i+1;j<lg.length;j++){var x=lg[j];if((x.k==='show'||x.k==='scout')&&x.p===me)return}   // 이미 손패가 바뀌었으면 판정하지 않음
    var v=(c.P.hand||[]).map(function(x){return x.f?x.b:x.a});for(var k=2;k<v.length;k++)if(v[k]===v[k-1]&&v[k]===v[k-2]){c.aw('so_fate');break}}};
TICK.scout=function(c){if((c.P.chips||0)>=5)c.aw('so_target')};
var D3={
 yt_yacht:function(c){return (c.P.sc||[])[11]===50},
 yt_course:function(c){var sc=c.P.sc||[];return [7,8,9,10,11].every(function(k){return sc[k]>0})},
 yt_nozero:function(c){var sc=c.P.sc||[];return c.end&&sc.length===12&&sc.every(function(v){return v>0})},
 yt_250:function(c){return c.end&&ytTot(c.P)>=250},
 yt_last:function(c){return c.end&&c.rank===1&&c.S.ytB===1},
 hm_one:function(c){return c.end&&c.rank===1&&c.G.round===1},
 hm_charm:function(c){var R=c.G.result;return c.end&&c.rank===1&&!!R&&!!R.s&&R.s[c.me].c>=14},
 hm_five:function(c){var R=c.G.result;return c.end&&!!R&&!!R.s&&R.s[c.me].n>=5},
 hm_flip:function(c){return c.end&&c.rank===1&&c.S.hmL1===1},
 lc_safe:function(c){var S=c.S,rs=c.P.rs||[];return c.end&&c.rank===1&&!S.lcNeg&&rs.length>0&&!!S.lcSeen&&Object.keys(S.lcSeen).length===rs.length},
 lc_legend:function(c){return c.end&&(c.P.rs||[]).length>=3&&c.P.total>=150},
 az_tidy:function(c){return c.end&&c.rank===1&&fromStart(c.S)&&(c.S.azPen||0)>=-4},
 az_80:function(c){var R=c.G.result;return c.end&&!!R&&R.sc[c.me]>=80},
 kd_full:function(c){var P=c.P;return c.end&&!P.disc&&kdInfo(P.cells||{}).n===25},
 kd_center:function(c){var P=c.P,k=kdInfo(P.cells||{});return c.end&&!P.disc&&k.n===25&&k.center},
 kd_lord:function(c){return c.end&&kdInfo(c.P.cells||{}).best>=30},
 kd_crowns:function(c){return c.end&&kdInfo(c.P.cells||{}).crowns>=12},
 kd_six:function(c){return c.end&&kdInfo(c.P.cells||{}).terr>=6},
 kd_60:function(c){var R=c.G.result;return c.end&&!!R&&R.sc[c.me]>=60},
 cn_gold:function(c){return (c.P.gold||0)>=3},
 cn_thrift:function(c){var P=c.P,own=(P.hand||[]).concat(P.played||[]);return c.end&&c.rank===1&&own.filter(function(id){return id>=0}).length<=3},   // 처음 받은 2장은 id가 음수
 cn_late:function(c){return c.end&&c.rank===1&&c.S.cnL!=null&&c.S.cnL!==c.me},
 cc_nofarm:function(c){return c.end&&c.rank===1&&!!(c.G.opts&&c.G.opts.farm)&&!!c.S.ccF&&!c.S.ccFd},
 sl_perfect:function(c){var R=c.G.result;return c.end&&!!R&&R.w===c.me&&R.why==='two'&&!(c.P.lost||[]).length},
 sl_flower:function(c){var R=c.G.result;return c.end&&!!R&&R.w===c.me&&fromStart(c.S)&&!c.S.slSk},
 so_five:function(c){var rs=c.P.rs||[];return c.end&&c.n===5&&c.rank===1&&rs.length>=2&&rs.length>=(c.G.maxR||0)&&rs.every(function(v){return v>0})}
};
Object.keys(D3).forEach(function(k){D[k]=D3[k]});
['yt_luck','yt_twin','hm_swing','hm_bloom','lc_eight','lc_gold','lc_line','lc_big','lc_venture','az_col','az_cols2','az_color','az_cross','az_gift','cn_premium','cn_bulk',
 'cc_field','cc_cath','cc_sleep','cc_silk','cc_pilgrim','sl_trojan','sl_allin','sl_edge','sl_casino','sl_self','sl_cursed','so_catch','so_long','so_fort','so_finish','so_fate','so_target'].forEach(function(k){HAND[k]=1});

/* --- ver2(공통 틀) 판정: 도전과제 id는 원래 게임과 같음 --- */
var V2={
 loveletter_ver2:{log:function(e,c){var S=c.S;if(!e||!e.k)return;if(e.k==='round'){S.rr=e.r;S.first=1;return}
     if(e.k!=='play')return;var first=S.first;S.first=0;
     if(e.p===c.me&&e.c==='guard'&&e.tg>=0){if(e.hit){if(inc(S,'gr')>=3)c.aw('ll_detective');if(first)c.aw('ll_god')}else S.gr=0}
     if(e.p===c.me&&e.c==='prince'&&e.disc==='princess'&&e.tg!==c.me)S.pr=c.G.round},
   tick:function(c){var S=c.S,G2=c.G,R=G2&&G2.R;if(!R||!Array.isArray(R.alive)||!G2.players[c.me])return;var me=c.me,rn=G2.round,h=(R.hands&&Array.isArray(R.hands[me])&&R.hands[me])||[];
     if(S.lr!==rn){S.lr=rn;S.lp=h.indexOf('princess')>=0&&h.length===1?1:0;S.lpb=0}   // 라운드가 바뀌면 이 라운드 상태만 새로
     if(S.lp&&R.alive[me]&&h.length&&h.indexOf('princess')<0)S.lpb=1;if(!R.alive[me])S.lpb=1;
     var L=G2.last;if(L&&Array.isArray(L.winners)&&S.lh!==rn&&(G2.phase==='roundend'||G2.phase==='end')){S.lh=rn;if(L.winners.indexOf(me)>=0&&S.lp&&!S.lpb)c.aw('ll_loyal')}},
   d:{ll_romeo:function(c){return c.G.phase==='end'&&c.S.pr!=null&&c.S.pr===c.G.round},
      ll_shutout:function(c){var r=c.G.result,o=c.G.players[1-c.me];return c.G.phase==='end'&&c.n===2&&!!r&&Array.isArray(r.champs)&&r.champs.indexOf(c.me)>=0&&!!o&&(o.tokens||0)===0}}},
 kraken_ver2:{tick:function(c){var S=c.S,pl=c.P,hd=pl.hand||[];if(hd.some(function(x){return x.c==='T'}))S.gotT=1;
     if(pl.role==='P'&&pl.claim&&!pl.claim.hid&&pl.claim.t===0&&hd.filter(function(x){return x.c==='T'}).length>=2)S.lie=1},
   d:{kr_lie:function(c){var g=c.G;return g.phase==='end'&&g.result&&g.result.w==='P'&&c.P.role==='P'&&!!c.S.lie},
      kr_key:function(c){var g=c.G;return g.phase==='end'&&g.result&&g.result.w==='E'&&c.P.role==='E'&&g.round>=4&&g.reveals>=g.n},
      kr_stone:function(c){return c.G.phase==='end'&&!!c.G.result&&c.G.round>=4&&!c.S.gotT}}},
 celestia_ver2:{log:function(e,c){var S=c.S;if(e.k==='crash'){S.crashed=1;if(S.pAll&&S.pShip>=1)c.aw('ce_crash')}},
   tick:function(c){var S=c.S,G2=c.G,on=G2.players.filter(function(p){return p.status==='on'}).length;
     if(G2.journey){S.pAll=on===G2.players.length&&on>0;S.pShip=G2.ship}
     if(G2.journey&&G2.ship===8&&c.P.status==='on')c.aw('ce_term');
     if(c.n===6&&on===6&&G2.journey&&G2.ship>=4)c.aw('ce_full')},
   d:{ce_wind:function(c){return c.G.phase==='end'&&!c.S.crashed}}},
 darkhorse_ver2:{tick:function(c){var S=c.S,G2=c.G,pl=c.P;if(!S.tk0&&pl.tickets&&pl.tickets.length)S.tk0=pl.tickets.slice();if(!S.st0&&G2.order&&G2.order.length===7)S.st0=G2.order.slice()},
   d:{dh_dark:function(c){var g=c.G,w=g.order&&g.order[0],s0=c.S.st0;return g.phase==='end'&&!!s0&&s0[6]===w&&c.P.tickets.indexOf(w)>=0},
      dh_swap:function(c){var g=c.G,w=g.order&&g.order[0],t0=c.S.tk0;return g.phase==='end'&&!!t0&&c.P.tickets.indexOf(w)>=0&&t0.indexOf(w)<0},
      dh_allin:function(c){var g=c.G,w=g.order&&g.order[0];return g.phase==='end'&&c.P.tickets.filter(function(h){return h===w}).length>=2}}}
};
/* --- 여러 게임 추가분 (12월 13일 v28): 최대 인원 1등 숨겨진 도전과제 + 몇 가지 --- */
function wonN(N){return function(c){return c.end&&c.n===N&&!!c.win}}
var NWIN={dv_four:4,ci_four:4,sk_eight:8,lv_five:5,f7_eight:8,mh_seven:7,nt_seven:7,ld_six:6,su_five:5,ct_seven:7,cn_eight:8,sp_four:4,rk_four:4,sb_ten:10,yt_four:4,az_four:4,kd_four:4,cc_five:5,cn_five:5};
Object.keys(NWIN).forEach(function(k){D[k]=wonN(NWIN[k])});
[['kraken_ver2','kr_eight',8],['loveletter_ver2','ll_six',6],['celestia_ver2','ce_six',6],['darkhorse_ver2','dh_six',6]].forEach(function(x){var v=V2[x[0]];if(v)(v.d||(v.d={}))[x[1]]=wonN(x[2])});
D.sf_eight=function(c){return c.end&&c.n===8&&c.me===c.G.spy&&!!c.win};
D.cn_boss=function(c){return c.end&&!!c.P.spy&&!!c.win};
D.cn_perfect=function(c){var G2=c.G,me=c.P.team,tm={};if(!c.end||!c.win||!Array.isArray(G2.words))return false;G2.players.forEach(function(Q){tm[Q.team]=1});
  return !G2.words.some(function(w){return w.up&&w.c!==me&&tm[w.c]})};
D.rc_clean=function(c){var u=c.P.up;return c.end&&Array.isArray(u)&&u.every(function(v){return !v})};
var LMH=LOGH.mahe;LOGH.mahe=function(e,c){LMH(e,c);if(e.k==='egg'&&e.p===c.me&&e.final)c.aw('mh_jack')};
HAND.mh_jack=1;['kr_eight','ll_six','ce_six','dh_six'].forEach(function(k){HAND[k]=1});
/* ---------- 4. 판정 실행 ---------- */
// 판 하나의 누적 상태. 새 판(키가 바뀜)이거나 라운드 번호가 되돌아가면 통째로 새로 시작
var ST={key:null,rn:null,st:{}};
function resetST(key){ST.key=key;ST.rn=null;ST.st={}}
function eligible(seats){var ai=seats.filter(function(s){return s.ai});return ai.every(function(s){return s.lv===2})}
var Q=[];
function award(id){var o=ld();if(o[id])return;o[id]=Date.now();sv(o);Q.push(id);showToast()}
function gstate(A){if(hasG())return G;try{var x=window.__PBG&&window.__PBG();return x&&x.S}catch(e){return null}}
function gkey(A,g){if(g.startAt||g.gid)return g.startAt||g.gid;
  if(A.id==='kraken')return g.players.map(function(p){return p.name+(p.role||'')}).join(',');
  if(A.id==='darkhorse')return String(g.start)+':'+String(g.dark)+':'+g.players.map(function(p){return p.name}).join(',');
  return g.players.map(function(p){return p.name}).join(',')+':'+(g.target||'')}
function rnOf(g){var v=g.roundNo!=null?g.roundNo:g.round!=null?g.round:g.journey!=null?g.journey:g.turnNo;return typeof v==='number'?v:null}
function run(A,ended,rec){
  if(!A||!A.id)return;var GA=String(A.id).replace('_ver2',''),LIST=BYG[GA];if(!LIST)return;   // 도전과제가 없는 게임은 바로 끝
  var g=gstate(A);if(!g||!Array.isArray(g.players)||!g.players.length)return;
  var X=V2[A.id],key;try{key=A.id+':'+gkey(A,g)}catch(e){return}var rn=rnOf(g);
  if(ST.key!==key||(rn!=null&&ST.rn!=null&&rn<ST.rn))resetST(key);ST.rn=rn;
  var seats;try{seats=A.seats()}catch(e){return}if(!Array.isArray(seats))return;
  var me;try{me=A.me()}catch(e){return}if(me==null||!g.players[me])return;
  var coopAny=ACH.some(function(a){return a.g===GA&&a.coop});
  if(!coopAny&&!eligible(seats))return;
  var S=ST.st._g||(ST.st._g={n:0});
  var c={G:g,me:me,P:g.players[me],n:seats.length,hum:seats.filter(function(s){return !s.ai}).length,end:!!ended,st:null,win:false,rank:null,S:S,aw:award};
  if(ended&&rec&&rec.ps){var p=rec.ps[me];if(p){c.win=p.w;c.rank=p.r}}
  // 로그는 새로 붙은 것만 본다(뒤에서부터 이미 본 번호를 만날 때까지 거슬러 올라감)
  var LH=X?X.log:LOGH[A.id],lg=g.log;if(LH&&Array.isArray(lg)&&lg.length&&typeof lg[0]==='object'){var i=lg.length;
    while(i>0){var e0=lg[i-1];if(e0&&e0.n!=null&&e0.n<=S.n)break;i--}
    for(;i<lg.length;i++){var e=lg[i];if(e&&e.n!=null&&e.n>S.n){S.n=e.n;try{LH(e,c)}catch(x){}}}}
  var TH=X?X.tick:TICK[A.id];if(TH)try{TH(c)}catch(x){}
  var done=ld();
  LIST.forEach(function(a){var F=X?(X.d||{})[a.id]:D[a.id];if(done[a.id]||!F)return;c.st=ST.st[a.id]||(ST.st[a.id]={});var ok=false;try{ok=F(c)}catch(e){}if(ok)award(a.id)});
  var TA=X?null:TAIL[A.id];if(TA)try{TA(c)}catch(x){}
}
/* ---------- 5. 알림·창 ---------- */
var TB=false;
function showToast(){if(TB||!Q.length||!document.body)return;css();TB=true;var a=BY[Q.shift()];
  var d=document.createElement('div');d.className='pbga-toast'+(a.hid?' hid':'');d.innerHTML='<span class="i">'+(a.hid?'🔓':'🏆')+'</span><span><b>'+(a.hid?'숨겨진 도전과제 발견! ':'')+cups(a.lv)+' '+esc(a.nm)+(a.hid?'':' 달성!')+'</b><small>'+esc(a.tx)+'</small></span>';
  document.body.appendChild(d);try{if(!window.PBGSnd||PBGSnd.get().vib)navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}
  setTimeout(function(){d.classList.add('out')},3600);setTimeout(function(){d.remove();TB=false;showToast()},4100)}
/* --- 도전과제 창 --- */
var CSS='\
.pbgs-sh.still{animation:none}\
.pbgs-sh.hashd{padding-top:0}.pbgs-hd{position:sticky;top:0;z-index:3;margin:0 -14px 4px;padding:16px 14px 6px;background:#241d33}.pbgs-hd h2{margin:0}.pbgs-hd .pbgs-x{top:12px}\
.pbga-toast{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483002;width:min(92vw,380px);background:linear-gradient(135deg,#3b2f10,#22190a);border:1px solid #ffd23f;border-radius:16px;padding:10px 12px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.5);color:#fff;font-family:inherit;animation:pbgain .3s ease;transition:opacity .4s,transform .4s}\
.pbga-toast.hid{border-color:#b98cff;background:linear-gradient(135deg,#2b1f45,#170f28)}\
.pbga-toast.out{opacity:0;transform:translate(-50%,-14px)}\
@keyframes pbgain{from{opacity:0;transform:translate(-50%,-16px)}to{opacity:1;transform:translate(-50%,0)}}\
.pbga-toast .i{font-size:28px}.pbga-toast b{color:#ffd23f;font-size:13.5px;display:block}.pbga-toast.hid b{color:#d9c2ff}.pbga-toast small{font-size:12px;color:#f1e6c8}\
.pbga-warn{background:rgba(255,190,80,.12);border:1px solid rgba(255,190,80,.4);border-radius:14px;padding:9px 11px;font-size:11.5px;line-height:1.55;color:#f3e3c6}.pbga-warn b{color:#ffd88a}\
.pbga-prog{margin:12px 0 6px;display:flex;align-items:center;gap:10px}.pbga-prog b{font-size:15px}\
.pbga-bar{flex:1;height:10px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}.pbga-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#f4a83a)}\
.pbga-lvrow{display:flex;align-items:flex-start;gap:8px;margin-bottom:8px}.pbga-lvrow .pbga-lv{flex:1;min-width:0;margin-bottom:0;gap:4px;font-size:11px;flex-wrap:nowrap}.pbga-lvrow .pbga-lv span{padding:4px 6px;white-space:nowrap}.pbga-sortb{flex:none;font:inherit;font-size:12.5px;font-weight:900;min-width:52px;padding:7px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;cursor:pointer;line-height:1}.pbga-sortb:active{transform:scale(.95)}.pbga-sortb i{font-style:normal;font-size:11px;margin-left:3px;opacity:.75}\
.pbga-lv{display:flex;gap:6px;font-size:11.5px;color:#c9bfae;margin-bottom:6px;flex-wrap:wrap}.pbga-lv span{background:rgba(255,255,255,.06);padding:3px 8px;border-radius:8px}\
.pbga-g{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.06);margin-top:5px;font-size:13.5px;width:100%;border:0;color:inherit;font-family:inherit;text-align:left}\
.pbga-g b{flex:1}.pbga-g small{color:#c9bfae;font-weight:600;font-size:11.5px}.pbga-g .c{font-size:12px;color:#c9bfae;font-weight:800}.pbga-g .c.full{color:#ffd23f}\
.pbga-g.open{border-radius:12px 12px 0 0;background:rgba(255,255,255,.11)}\
.pbga-l{background:rgba(255,255,255,.05);border-radius:0 0 12px 12px;padding:2px 10px 6px}\
.pbga-a{display:flex;gap:9px;align-items:flex-start;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)}.pbga-a:last-child{border:0}\
.pbga-a .pa-lv{width:46px;flex:none;font-size:11px;letter-spacing:-2px;padding-top:2px;line-height:1.4}\
.pbga-a .pa-tx{flex:1;min-width:0;display:block;text-align:left;font-family:inherit;line-height:1.4}.pbga-a .pa-nm{display:block;font-size:13px;font-weight:800;color:#fff}.pbga-a .pa-ds{display:block;font-size:11.5px;color:#d8d0e6;line-height:1.45;margin-top:2px}.pbga-a .pa-cd{display:block;font-size:10.5px;color:#c9bfae;margin-top:2px}\
.pbga-a .pa-st{flex:none;width:98px;white-space:nowrap;text-align:right;font-size:10.5px;line-height:1.35;color:#ffd23f;padding-top:2px;font-variant-numeric:tabular-nums}.pbga-a .pa-st.lk{font-size:15px}.pbga-a .pa-new{display:inline-block;margin-left:6px;font-size:9px;font-weight:900;background:#ff5a5a;color:#fff;border-radius:6px;padding:0 4px;vertical-align:2px}\
.pbga-a.off .pa-lv{filter:grayscale(1) opacity(.45)}.pbga-a.off .pa-nm{color:#cfc6dc}.pbga-a.hid .pa-nm{color:#9d93ad;letter-spacing:1px}.pbga-a.hid .pa-ds{color:#8a8199}.pbga-a.done .pa-nm{color:#ffd23f}\
.pbga-soon{display:inline-block;font-size:10px;padding:0 5px;border-radius:6px;background:rgba(255,255,255,.1);color:#c9bfae;margin-left:4px;vertical-align:1px;letter-spacing:0}\
.pbga-code{background:#0f0b18;border:1px dashed rgba(255,255,255,.3);border-radius:12px;padding:12px;font-family:monospace;font-size:12.5px;word-break:break-all;color:#ffe9a8;margin:6px 0 10px;user-select:all;-webkit-user-select:all;max-height:30vh;overflow:auto}\
.pbga-ta{width:100%;height:90px;border-radius:12px;border:0;padding:10px;font-size:13px;font-family:monospace;margin:6px 0 10px}\
.pbga-ok{background:rgba(95,227,154,.12);border:1px solid rgba(95,227,154,.4);border-radius:12px;padding:9px 11px;font-size:12.5px;color:#d9f5e4;margin-top:8px}\
.pbga-ok.bad{background:rgba(255,120,120,.12);border-color:rgba(255,120,120,.4);color:#ffd7d7}\
.pbga-sort{display:flex;gap:4px;margin:2px 0 8px;padding:3px;border-radius:12px;background:rgba(255,255,255,.06)}.pbga-sort button{flex:1;border:0;border-radius:9px;padding:7px 0;font:inherit;font-weight:800;font-size:13px;background:none;color:#c9bfae;cursor:pointer}.pbga-sort button.on{background:#ffd23f;color:#3a2600}\
#pbga-btn,.pbga-gb{position:relative}.pbga-gb .bd{position:absolute;top:-5px;right:-5px;background:#ffd23f;color:#3a2600;font-size:9.5px;font-weight:900;border-radius:8px;padding:0 4px;line-height:1.4}#pbga-btn .bd{position:absolute;top:-6px;right:-6px;background:#ffd23f;color:#3a2600;font-size:10px;font-weight:900;border-radius:9px;padding:1px 5px;line-height:1.3}';
function css(){if(document.getElementById('pbga-css'))return;var s=document.createElement('style');s.id='pbga-css';s.textContent=CSS;document.head.appendChild(s)}
var OV=null,VW={open:null,sub:null,msg:null};
function unlock(){try{if(!document.getElementById('pbgs-ov'))document.documentElement.classList.remove('pbgs-lock')}catch(e){}}
function close(){if(OV){OV.remove();OV=null}unlock()}
document.addEventListener('keydown',function(e){if(OV&&(e.key==='Escape'||e.key==='Esc')){e.stopPropagation();e.preventDefault();close()}},true);
function sheet(h){css();if(window.PBGS&&PBGS._css)PBGS._css();if(!OV){OV=document.createElement('div');OV.id='pbgs-ov';OV.setAttribute('role','dialog');OV.setAttribute('aria-modal','true');document.body.appendChild(OV);try{document.documentElement.classList.add('pbgs-lock')}catch(e){}
  OV.addEventListener('click',function(e){if(e.target===OV)return close();var b=e.target.closest('[data-ga]');if(b){e.stopPropagation();act(b.dataset.ga,b.dataset.v)}})}
  var o=OV.querySelector('.pbgs-sh'),top=o&&VW.keep?o.scrollTop:0;OV.innerHTML='<div class="pbgs-sh'+(o?' still':'')+'">'+h+'</div>';/* 제목·닫기 버튼은 위에 고정, 아래만 스크롤 */var hs=OV.querySelector('.pbgs-sh');if(hs){var hh=hs.querySelector(':scope>h2');if(hh){var hd=document.createElement('div');hd.className='pbgs-hd';var hx=hs.querySelector(':scope>.pbgs-x');hs.insertBefore(hd,hs.firstChild);if(hx)hd.appendChild(hx);hd.appendChild(hh);hs.classList.add('hashd')}}if(top)OV.querySelector('.pbgs-sh').scrollTop=top;VW.keep=false}
function gname(id){return window.PBGS&&PBGS._gname?PBGS._gname(id):id}
function gico(id){return window.PBGS&&PBGS._gico?PBGS._gico(id):'🎲'}
var X='<button class="pbgs-x" data-ga="close" aria-label="닫기">✕</button>';
function dstr(t){var d=new Date(t),z=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()+' '+z(d.getHours())+':'+z(d.getMinutes())}
function itemH(a,done){var d=done[a.id];
  if(!d&&a.hid)return '<div class="pbga-a off hid"><span class="pa-lv">'+cups(a.lv)+'</span><span class="pa-tx"><span class="pa-nm">???'+(a.hid!=='l'?'('+esc(a.hid)+')':'')+'</span><span class="pa-ds">숨겨진 도전과제</span></span><span class="pa-st lk">🔒</span></div>';
  return '<div class="pbga-a '+(d?'done':'off')+'"><span class="pa-lv">'+cups(a.lv)+'</span><span class="pa-tx"><span class="pa-nm">'+esc(a.nm)+(d&&NEWV[a.id]?'<span class="pa-new">NEW</span>':'')+'</span><span class="pa-ds">'+esc(d?a.tx:a.cd)+'</span>'+(d?'<span class="pa-cd">'+esc(a.cd)+'</span>':'')+'</span><span class="pa-st">'+(d?dstr(d)+'<br>달성':'')+'</span></div>'}
function sortM(){try{return localStorage.getItem('pbga-sort')||'ko'}catch(e){return 'ko'}}
function main(){var done=ld(),tot=ACH.length,got=ACH.filter(function(a){return done[a.id]}).length;
  var h=X+'<h2>🏆 도전과제</h2><p class="pbgs-sub">AI와 연습한 판은 AI 난이도가 상일 때만 인정됩니다</p>'+
   '<div class="pbga-warn">⚠️ <b>도전과제는 이 브라우저에만 저장됩니다.</b> 카톡에서 열면 카톡 안의 브라우저에, 크롬에서 열면 크롬에 따로 저장됩니다. 사이트 데이터를 지우거나 시크릿 모드로 하면 사라질 수 있고, 아이폰은 사이트를 오래(7일 이상) 열지 않으면 지워질 수 있습니다.</div>'+
   '<div class="pbgs-acts"><button class="pbgs-btn" data-ga="exp">📤 다른 브라우저로 옮기기</button><button class="pbgs-btn" data-ga="imp">📥 가져오기</button></div>'+
   '<div class="pbga-prog"><b>달성 '+got+' / '+tot+'</b><div class="pbga-bar"><i style="width:'+Math.round(got/tot*100)+'%"></i></div></div>';
  var lv=[1,2,3].map(function(k){var s=ACH.filter(function(a){return a.lv===k});return '<span>'+cups(k)+' '+s.filter(function(a){return done[a.id]}).length+'/'+s.length+'</span>'}).join('');
  var hs=ACH.filter(function(a){return a.hid});var SM=sortM(),SMS=[['ko','ㄱㄴㄷ','가나다순'],['en','ABC','알파벳순'],['recent','최근','최근 달성순']],SMx=SMS.filter(function(x){return x[0]===SM})[0]||SMS[0];
  h+='<div class="pbga-lvrow"><div class="pbga-lv">'+lv+'<span>🔒 '+hs.filter(function(a){return done[a.id]}).length+'/'+hs.length+'</span></div><button class="pbga-sortb" data-ga="sort" title="'+SMx[2]+'" aria-label="정렬: '+SMx[2]+'">'+SMx[1]+'<i>↓</i></button></div>';
  var last=function(g){var m=0;ACH.forEach(function(a){if(a.g===g&&done[a.id]>m)m=done[a.id]});return m},ko=function(g){return String(gname(g))},en=function(g){return (window.PBG_EN&&PBG_EN[g])||ko(g)};
  var GO=ORDER.slice().sort(function(a,b){if(SM==='recent'){var d=last(b)-last(a);if(d)return d}if(SM==='en')return en(a).localeCompare(en(b),'en');return ko(a).localeCompare(ko(b),'ko')});
  GO.forEach(function(g){var s=ACH.filter(function(a){return a.g===g});if(!s.length)return;if(SM==='recent')s=s.slice().sort(function(a,b){return (done[b.id]||0)-(done[a.id]||0)});var n=s.filter(function(a){return done[a.id]}).length,op=VW.open===g,coop=s.some(function(a){return a.coop});
    h+='<button class="pbga-g '+(op?'open':'')+'" data-ga="tog" data-v="'+g+'"><span>'+gico(g)+'</span><b>'+esc(gname(g))+(coop?' <small>(협동 · AI 제외)</small>':'')+(op?' ▴':'')+'</b><span class="c '+(n===s.length?'full':'')+'">'+n+' / '+s.length+(n===s.length?' ✨':'')+'</span></button>';
    if(op){h+='<div class="pbga-l">'+s.map(function(a){return itemH(a,done)}).join('')+'</div>'}});
  return h+'<div class="pbgs-acts" style="grid-template-columns:1fr"><button class="pbgs-btn pri" data-ga="close">닫기</button></div>'}
function gameH(g){var done=ld(),s=ACH.filter(function(a){return a.g===g}),n=s.filter(function(a){return done[a.id]}).length,coop=s.some(function(a){return a.coop});
  var h=X+'<h2>🏆 '+esc(gname(g))+' 도전과제'+(coop?' <small style="font-size:12px;color:#c9bfae">(협동 · AI 제외)</small>':'')+'</h2><p class="pbgs-sub">AI와 연습한 판은 AI 난이도가 상일 때만 인정됩니다</p>'+
   '<div class="pbga-prog"><b>달성 '+n+' / '+s.length+'</b><div class="pbga-bar"><i style="width:'+Math.round(n/Math.max(1,s.length)*100)+'%"></i></div></div><div class="pbga-l" style="border-radius:12px">'+s.map(function(a){return itemH(a,done)}).join('')+'</div>'+
   '<p class="pbgs-note">전체 도전과제와 다른 브라우저로 옮기기는 게임 목록(로비)의 🏆에서 볼 수 있습니다</p>';
  return h+'<div class="pbgs-acts" style="grid-template-columns:1fr"><button class="pbgs-btn pri" data-ga="close">닫기</button></div>'}
function code(){var o=ld(),k=Object.keys(o);var s=k.map(function(id){return id+'.'+Math.floor(o[id]/864e5).toString(36)}).join(',');return 'PBG-ACH-1:'+btoa(unescape(encodeURIComponent(s)))}
function parse(t){t=String(t||'').trim();var m=t.match(/PBG-ACH-1:([A-Za-z0-9+/=]+)/);if(!m)return null;try{var s=decodeURIComponent(escape(atob(m[1])));var o={};s.split(',').forEach(function(x){var p=x.split('.');if(BY[p[0]])o[p[0]]=(parseInt(p[1],36)||0)*864e5+43200000});return o}catch(e){return null}}
function expH(){var c=code(),n=Object.keys(ld()).length;VW.code=c;return X+'<h2>📤 다른 브라우저로 옮기기</h2><p class="pbgs-sub">이 코드를 다른 브라우저의 <b>📥 가져오기</b>에 붙여 넣으세요. 이름 같은 개인정보는 들어 있지 않습니다.</p><div class="pbga-code">'+esc(c)+'</div>'+
  '<button class="pbgs-s k" data-ga="sh"><span class="i">💬</span><span><b>카톡·메시지로 보내기</b><small>휴대폰 공유 창이 열립니다</small></span></button>'+
  '<button class="pbgs-s" data-ga="cp"><span class="i">📋</span><span><b>코드 복사</b><small>'+n+'개 달성 기록</small></span></button>'+(VW.msg?'<div class="pbga-ok">'+VW.msg+'</div>':'')+
  '<div class="pbgs-acts" style="grid-template-columns:1fr"><button class="pbgs-btn" data-ga="back">‹ 돌아가기</button></div>'}
function impH(){return X+'<h2>📥 가져오기</h2><p class="pbgs-sub">다른 브라우저에서 복사한 코드를 붙여 넣으세요. 지금 기록과 합치며, 이미 달성한 과제는 지워지지 않습니다.</p><textarea class="pbga-ta" id="pbga-in" placeholder="PBG-ACH-1:…"></textarea><button class="pbgs-btn pri" data-ga="doimp">가져오기</button>'+
  (VW.msg?'<div class="pbga-ok '+(VW.bad?'bad':'')+'">'+VW.msg+'</div>':'')+'<div class="pbgs-acts" style="grid-template-columns:1fr"><button class="pbgs-btn" data-ga="back">‹ 돌아가기</button></div>'}
function render(){sheet(VW.game?gameH(VW.game):VW.sub==='exp'?expH():VW.sub==='imp'?impH():main())}
function copy(t){var ok=function(){VW.msg='✅ 복사했습니다';VW.keep=true;render()};try{navigator.clipboard.writeText(t).then(ok,function(){fb(t);ok()})}catch(e){fb(t);ok()}}
function fb(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}
function act(a,v){
  if(a==='close')return close();
  if(a==='tog'){VW.open=VW.open===v?null:v;VW.keep=true;return render()}
  if(a==='sort'){var O=['ko','en','recent'],nx=v||O[(O.indexOf(sortM())+1)%O.length];try{localStorage.setItem('pbga-sort',nx)}catch(e){}VW.keep=true;render();var nm={ko:'가나다순',en:'알파벳순',recent:'최근 달성순'}[nx];try{var t=document.createElement('div');t.className='pbgs-toast';t.textContent=nm;document.body.appendChild(t);setTimeout(function(){t.remove()},1300)}catch(e){}return}
  if(a==='exp'||a==='imp'){VW.sub=a;VW.msg=null;VW.bad=false;return render()}
  if(a==='back'){VW.sub=null;VW.msg=null;return render()}
  if(a==='cp')return copy(VW.code);
  if(a==='sh'){var t='보드게임 도전과제 옮기기 코드입니다. 도전과제 창의 📥 가져오기에 붙여 넣으세요.\n'+VW.code;if(navigator.share)navigator.share({text:t}).catch(function(){});else copy(t);return}
  if(a==='doimp'){var el=document.getElementById('pbga-in'),o=parse(el&&el.value);if(!o){VW.msg='코드를 읽지 못했습니다. PBG-ACH-1: 로 시작하는 코드 전체를 붙여 넣어 주세요.';VW.bad=true;return render()}
    DONE=null;var cur=ld(),n=0;Object.keys(o).forEach(function(id){if(!cur[id]){cur[id]=o[id];n++}});sv(cur);VW.bad=false;VW.msg='✅ '+n+'개를 새로 가져왔습니다. 지금 달성 '+Object.keys(cur).length+' / '+ACH.length;return render()}
}
function openA(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}DONE=null;NEWV={};seenAll();VW={open:null,sub:null,msg:null};render();lobby()}
/* ---------- 6. 로비·게임 버튼 ---------- */
function lobby(){var bar=document.querySelector('.sndbar');if(!bar)return;css();
  var b=document.getElementById('pbga-btn');if(!b){b=document.createElement('button');b.id='pbga-btn';b.type='button';b.setAttribute('aria-label','도전과제');b.innerHTML='🏆<span class="bd"></span>';bar.insertBefore(b,bar.firstChild);b.addEventListener('click',openA)}
  var n=unseen(),bd=b.querySelector('.bd');bd.textContent=n;bd.style.display=n?'':'none'}
function gid(){var m=(location.pathname.split('/').pop()||'').replace(/(_web)?\.html$/,'');return (window.PBGS_ID||m).replace('_ver2','')}
function gameBtns(){var g=gid();if(!ACH.some(function(a){return a.g===g}))return;var gi={};ACH.forEach(function(a){if(a.g===g)gi[a.id]=1});var n=unseen(function(id){return gi[id]});
  document.querySelectorAll('.sndb').forEach(function(bx){var b=bx.querySelector('.pbga-gb'),par=bx.parentElement;
    var ing=bx.closest('.topbar,.top,.tb,.bar,header.g')||(par&&par.querySelector('[data-a="menu"],[data-a="rules"],.menu-btn,.hamb'));if(ing){if(b)b.remove();return}
    if(!b){css();b=document.createElement('button');b.type='button';b.className='pbga-gb';b.setAttribute('aria-label','도전과제');b.title='도전과제';b.innerHTML='🏆<span class="bd"></span>';
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();NEWV={};seenAll(function(id){return ACH.some(function(a){return a.id===id&&a.g===g})});VW={game:g};render();gameBtns()},true);bx.insertBefore(b,bx.firstChild)}
    var bd=b.querySelector('.bd');if(bd.textContent!==String(n))bd.textContent=n;bd.style.display=n?'':'none'})}
window.PBGA={ready:ready,run:run,open:openA,list:ACH,lobby:lobby,award:award};
function init(){if(document.querySelector('.sndbar')&&/index|^$/.test((location.pathname.split('/').pop()||'').replace('.html','')||'')){lobby();window.addEventListener('focus',lobby);document.addEventListener('visibilitychange',lobby)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
if(!/^(index)?$/.test(gid())){if(window.PBGTick)PBGTick.add(gameBtns);else setInterval(gameBtns,500);
  /* 게임 화면이 다시 그려질 때마다 버튼 칸(.sndb)이 새로 생기므로, 0.5초 기다리지 않고 바로 🏆 버튼을 붙임 (그래서 늦게 뜨던 문제 해결) */
  var gq=false;function gnow(){if(gq)return;gq=true;Promise.resolve().then(function(){gq=false;try{gameBtns()}catch(e){}})}
  function gobs(){try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType===1&&(n.classList.contains('sndb')||n.querySelector&&n.querySelector('.sndb'))){gnow();return}}}}).observe(document.body,{childList:true,subtree:true})}catch(e){}gameBtns()}
  if(document.body)gobs();else document.addEventListener('DOMContentLoaded',gobs)}
})();
