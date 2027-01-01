# Unity 원본과 HTML 대조 기록

[게임](https://skatmdgn.github.io/TurtleBoy/) · [픽셀 검사](https://skatmdgn.github.io/TurtleBoy/tests/pixels.html) · [검사 코드](../tests/pixels.js)

## 검증 범위

원본 폴더의 216개 파일을 아래에 기록했다. 씬 4개와 프리팹의 직렬화 데이터, 스크립트 37개, 임포트 설정과 리소스 연결을 기준으로 삼았다. PNG 22개의 원본 데이터를 확인했다. 음악은 씬의 참조와 파일명으로 구분했으며 음원 파형은 비교하지 않았다. 메타 파일에는 GUID 앞 8자리를 표기했다.

Chrome에서 2·3·4배율 합계 7,177,964픽셀을 검사해 RGB 불일치 0개를 확인했다. 로고, 여섯 초상과 테두리, 배경 스크롤 0·133·239px, 위를 보는 거북이, 반사 전후 탄과 적탄, Mon6 일반·대형 90개가 대상이다. 화면 밖에서 출발하는 몹은 출현 축만 중앙으로 옮겨 측정했다. 폰트는 두 파일의 로드와 시작·START 글자의 중간 명암 유무를 따로 검사했다.

Unity 실행 화면을 캡처한 자료는 없다. 원본 PNG에서 예상한 색과 HTML 캔버스의 지정 영역을 대조한 결과다. Unity의 글자 윤곽, 임의 각도 회전, 물리 접촉 시점, 모든 메뉴·애니메이션 프레임까지 일치한다고 볼 수 없다.

## 재현 기준

- 화면 좌상단 기준 좌표는 (128 + 16X, 112 − 16Y)다. 선택창 중심은 (128,104), Mouse·Snake는 (96,40)·(160,40), Dog·Cat은 (64,104)·(192,104), Frog·Monkey는 (96,168)·(160,168)이다.
- 출현 변이 위·아래·왼쪽·오른쪽 순일 때 Unity Z는 0°·180°·+90°·−90°다. Canvas에서는 부호를 바꾼다. 일반 16·16·14·14개와 대형 8·8·7·7개가 각각 화면 밖 16px와 24px에서 출발한다.
- Mon6의 발사점 180개는 로컬 (±0.3, −0.3)이다. 회전 전 중심에서 좌우 4.8px, 아래 4.8px이며 각도도 ±10°로 갈린다. 원본은 1.5초 정지, 적탄 초속 160px이다. 현재 HTML은 정지 시간을 유지하며 일반 적탄을 쉬움 초속 96px, 어려움 초속 148px로 조정했다.
- StageCat에 저장된 Mon6 생성기와 Cat_0, Clear는 비활성이다. Clear는 월드 (0,4)의 3×3 SelectBar와 중앙 CLEAR 글자다. HTML에서는 (128,48)의 48×48 칸을 거북이 뒤에 그린다. 원본 오브젝트에 연결된 충돌 판정이나 선택 스크립트가 없어 중심 진입 시 SelectHighlight를 표시하고 결정 입력을 받게 했다.
- 생성기의 12웨이브는 Unity에만 보존한다. HTML 연습에서는 본편 16웨이브 또는 Cat 전투를 선택한다.
- Unity의 초기 탄 풀은 플레이어 10개와 적 8개이며 확장 가능하다. HTML 일반전의 16발 제한, 반사각 처리, 폭탄, HUD, 16웨이브와 Cat 단독전은 별도 설계다. 패드 매핑과 저장도 브라우저에 맞췄다.

## Unity_Origin 파일 목록

| 번호 | 상대 경로 | 용도 또는 확인 항목 |
|---:|---|---|
| 1 | `.vsconfig` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 2 | `Assets/Plugins.meta` | 폴더 · b8e545ea |
| 3 | `Assets/Plugins/Newtonsoft.Json.dll` | Unity JSON 라이브러리. 웹은 내장 JSON 사용 |
| 4 | `Assets/Plugins/Newtonsoft.Json.dll.meta` | PluginImporter · 7297d960 |
| 5 | `Assets/Prefabs.meta` | 폴더 · 1b0fec9e |
| 6 | `Assets/Prefabs/Mon6_Bullet.prefab` | Bullet_1, Cat 적탄 |
| 7 | `Assets/Prefabs/Mon6_Bullet.prefab.meta` | PrefabImporter · 55f86b27 |
| 8 | `Assets/Prefabs/Tboy_Bullet.prefab` | Bullet_0, 반사 뒤에도 녹색 유지 |
| 9 | `Assets/Prefabs/Tboy_Bullet.prefab.meta` | PrefabImporter · e586fc9c |
| 10 | `Assets/Resources.meta` | 폴더 · 90ca971e |
| 11 | `Assets/Resources/Fonts.meta` | 폴더 · 6f87979e |
| 12 | `Assets/Resources/Fonts/BarcadeBrawlRegular-plYD.ttf` | Arcade, 영문 및 저작권 문구 |
| 13 | `Assets/Resources/Fonts/BarcadeBrawlRegular-plYD.ttf.meta` | TrueTypeFontImporter · 893d6515 |
| 14 | `Assets/Resources/Fonts/DungGeunMo.ttf` | Dot, 한국어. 브라우저 로드 확인 |
| 15 | `Assets/Resources/Fonts/DungGeunMo.ttf.meta` | TrueTypeFontImporter · 150ef1a6 |
| 16 | `Assets/Resources/Images.meta` | 폴더 · 06b1e01f |
| 17 | `Assets/Resources/Images/Bullet.png` | 6×6 셀. 첫 두 칸을 거북이와 Cat에 사용 |
| 18 | `Assets/Resources/Images/Bullet.png.meta` | TextureImporter · 5c175dc1 · filterMode: 0 · spritePixelsToUnits: 16 |
| 19 | `Assets/Resources/Images/CharacterAtlas.spriteatlas` | Unity 아틀라스. 웹은 개별 PNG 참조 |
| 20 | `Assets/Resources/Images/CharacterAtlas.spriteatlas.meta` | NativeFormatImporter · 1dc9c5d4 |
| 21 | `Assets/Resources/Images/Enemies.meta` | 폴더 · 894e246f |
| 22 | `Assets/Resources/Images/Enemies/Boss.meta` | 폴더 · 60090c98 |
| 23 | `Assets/Resources/Images/Enemies/Boss/Cat.png` | 선택창 초상 16→24px |
| 24 | `Assets/Resources/Images/Enemies/Boss/Cat.png.meta` | TextureImporter · 3e019a1b · filterMode: 0 · spritePixelsToUnits: 4 |
| 25 | `Assets/Resources/Images/Enemies/Boss/Dog.png` | 선택창 초상 16→24px |
| 26 | `Assets/Resources/Images/Enemies/Boss/Dog.png.meta` | TextureImporter · 370c6688 · filterMode: 0 · spritePixelsToUnits: 4 |
| 27 | `Assets/Resources/Images/Enemies/Boss/Frog.png` | 선택창 초상 16→24px |
| 28 | `Assets/Resources/Images/Enemies/Boss/Frog.png.meta` | TextureImporter · cc4332a0 · filterMode: 0 · spritePixelsToUnits: 4 |
| 29 | `Assets/Resources/Images/Enemies/Boss/Monkey.png` | 스테이지 색상별 시트 |
| 30 | `Assets/Resources/Images/Enemies/Boss/Monkey.png.meta` | TextureImporter · 60949381 · filterMode: 0 · spritePixelsToUnits: 4 |
| 31 | `Assets/Resources/Images/Enemies/Boss/Mouse.png` | 선택창 초상 16→24px |
| 32 | `Assets/Resources/Images/Enemies/Boss/Mouse.png.meta` | TextureImporter · 06bfad8f · filterMode: 0 · spritePixelsToUnits: 4 |
| 33 | `Assets/Resources/Images/Enemies/Boss/Rabbit.png` | 후속 최종 보스용 |
| 34 | `Assets/Resources/Images/Enemies/Boss/Rabbit.png.meta` | TextureImporter · f39a5df1 · filterMode: 0 · spritePixelsToUnits: 6 |
| 35 | `Assets/Resources/Images/Enemies/Boss/Snake.png` | 선택창 초상 16→24px |
| 36 | `Assets/Resources/Images/Enemies/Boss/Snake.png.meta` | TextureImporter · 899019ea · filterMode: 0 · spritePixelsToUnits: 4 |
| 37 | `Assets/Resources/Images/Enemies/Mon1.png` | 스테이지 색상별 시트 |
| 38 | `Assets/Resources/Images/Enemies/Mon1.png.meta` | TextureImporter · c0c0a2b8 · filterMode: 0 · spritePixelsToUnits: 16 |
| 39 | `Assets/Resources/Images/Enemies/Mon2.png` | Cat 첫 두 프레임 |
| 40 | `Assets/Resources/Images/Enemies/Mon2.png.meta` | TextureImporter · 32f31779 · filterMode: 0 · spritePixelsToUnits: 16 |
| 41 | `Assets/Resources/Images/Enemies/Mon3.png` | 스테이지 색상별 시트 |
| 42 | `Assets/Resources/Images/Enemies/Mon3.png.meta` | TextureImporter · 6e8f2a80 · filterMode: 0 · spritePixelsToUnits: 16 |
| 43 | `Assets/Resources/Images/Enemies/Mon4.png` | Cat 첫 두 프레임 |
| 44 | `Assets/Resources/Images/Enemies/Mon4.png.meta` | TextureImporter · 278b0153 · filterMode: 0 · spritePixelsToUnits: 16 |
| 45 | `Assets/Resources/Images/Enemies/Mon5.png` | 스테이지 색상별 시트 |
| 46 | `Assets/Resources/Images/Enemies/Mon5.png.meta` | TextureImporter · 0c78abf8 · filterMode: 0 · spritePixelsToUnits: 16 |
| 47 | `Assets/Resources/Images/Enemies/Mon6.png` | Cat 첫 셀, 4방향 × 일반·대형 |
| 48 | `Assets/Resources/Images/Enemies/Mon6.png.meta` | TextureImporter · af8d4787 · filterMode: 0 · spritePixelsToUnits: 16 |
| 49 | `Assets/Resources/Images/Highlight.png` | 메뉴 커서 |
| 50 | `Assets/Resources/Images/Highlight.png.meta` | TextureImporter · e67ee58e · filterMode: 0 · spritePixelsToUnits: 16 |
| 51 | `Assets/Resources/Images/Logo.png` | 164×92, 좌상단 (53,15) |
| 52 | `Assets/Resources/Images/Logo.png.meta` | TextureImporter · 9c9918d1 · filterMode: 0 · spritePixelsToUnits: 16 |
| 53 | `Assets/Resources/Images/Player.meta` | 폴더 · 86df1b21 |
| 54 | `Assets/Resources/Images/Player/Pow1.png` | HTML 폭탄 아이템 |
| 55 | `Assets/Resources/Images/Player/Pow1.png.meta` | TextureImporter · 90a01cd8 · filterMode: 0 · spritePixelsToUnits: 24 |
| 56 | `Assets/Resources/Images/Player/Pow2.png` | HTML 목숨 +1 아이템 |
| 57 | `Assets/Resources/Images/Player/Pow2.png.meta` | TextureImporter · 4fd8b8cd · filterMode: 0 · spritePixelsToUnits: 24 |
| 58 | `Assets/Resources/Images/Player/Tboy.png` | 16×24, 시작 중심 (128,176) |
| 59 | `Assets/Resources/Images/Player/Tboy.png.meta` | TextureImporter · 5d4feaf0 · filterMode: 0 · spritePixelsToUnits: 16 |
| 60 | `Assets/Resources/Images/SelectBar.png` | 선택창 48×48, 각 버튼 색 적용 |
| 61 | `Assets/Resources/Images/SelectBar.png.meta` | TextureImporter · d6434806 · filterMode: 0 · spritePixelsToUnits: 16 |
| 62 | `Assets/Resources/Images/SelectHighlight.png` | 선택창 강조 테두리 |
| 63 | `Assets/Resources/Images/SelectHighlight.png.meta` | TextureImporter · e74a70db · filterMode: 0 · spritePixelsToUnits: 16 |
| 64 | `Assets/Resources/Images/Space.png` | 256×240 두 장, 시작 상단 −8·−248, 초당 48px |
| 65 | `Assets/Resources/Images/Space.png.meta` | TextureImporter · 45c911e9 · filterMode: 0 · spritePixelsToUnits: 16 |
| 66 | `Assets/Resources/Sounds.meta` | 폴더 · 43a022ae |
| 67 | `Assets/Resources/Sounds/BGM.meta` | 폴더 · 08e3b94b |
| 68 | `Assets/Resources/Sounds/BGM/Let's Get Start.mp3` | 전투 |
| 69 | `Assets/Resources/Sounds/BGM/Let's Get Start.mp3.meta` | AudioImporter · 9cddceb7 |
| 70 | `Assets/Resources/Sounds/BGM/Pause Theme.mp3` | 일시정지 |
| 71 | `Assets/Resources/Sounds/BGM/Pause Theme.mp3.meta` | AudioImporter · 2bd46ca5 |
| 72 | `Assets/Resources/Sounds/BGM/Turtle Boy.mp3` | 타이틀 |
| 73 | `Assets/Resources/Sounds/BGM/Turtle Boy.mp3.meta` | AudioImporter · 07287c96 |
| 74 | `Assets/Resources/Sounds/SFX.meta` | 폴더 · af46198c |
| 75 | `Assets/Resources/Sounds/SFX/Cancel.mp3` | 효과음 |
| 76 | `Assets/Resources/Sounds/SFX/Cancel.mp3.meta` | AudioImporter · ee1c9f54 |
| 77 | `Assets/Resources/Sounds/SFX/Cursor.mp3` | 효과음 |
| 78 | `Assets/Resources/Sounds/SFX/Cursor.mp3.meta` | AudioImporter · 542fd052 |
| 79 | `Assets/Resources/Sounds/SFX/Decision.mp3` | 효과음 |
| 80 | `Assets/Resources/Sounds/SFX/Decision.mp3.meta` | AudioImporter · ca35bd9e |
| 81 | `Assets/Resources/Sounds/SFX/Shoot.mp3` | 효과음 |
| 82 | `Assets/Resources/Sounds/SFX/Shoot.mp3.meta` | AudioImporter · fb69f25a |
| 83 | `Assets/Scenes.meta` | 폴더 · a943eb6b |
| 84 | `Assets/Scenes/Before.unity` | 11 블록, 오브젝트 2개. 설정 초기화 후 Title로 이동 |
| 85 | `Assets/Scenes/Before.unity.meta` | DefaultImporter · f58eb08d |
| 86 | `Assets/Scenes/StageCat 1.unity` | 628 블록, 오브젝트 143개. Mon6 대형이 없는 별도 씬, 빌드 미등록 |
| 87 | `Assets/Scenes/StageCat 1.unity.meta` | DefaultImporter · 550458c4 |
| 88 | `Assets/Scenes/StageCat.unity` | 1,458 블록, 오브젝트 422개, RectTransform 125개, 탄 프리팹 인스턴스 18개. Mon6 배치 기준 |
| 89 | `Assets/Scenes/StageCat.unity.meta` | DefaultImporter · 88903e76 |
| 90 | `Assets/Scenes/Title.unity` | 696 블록, 오브젝트 164개, RectTransform 157개. 타이틀·옵션·선택 화면 |
| 91 | `Assets/Scenes/Title.unity.meta` | DefaultImporter · 2cda990e |
| 92 | `Assets/Scripts.meta` | 폴더 · df9e5730 |
| 93 | `Assets/Scripts/Enemies.meta` | 폴더 · 8fc2616d |
| 94 | `Assets/Scripts/Enemies/Mon.meta` | 폴더 · c8870cd5 |
| 95 | `Assets/Scripts/Enemies/Mon/Mon6.meta` | 폴더 · a26cea97 |
| 96 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Con.cs` | 이동·정지·두 발 발사 · Awake, FixedUpdate, OnTriggerEnter2D, OnDisable |
| 97 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Con.cs.meta` | MonoImporter · d9dcb4b4 |
| 98 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Pattern.cs` | 직진·대형·쌍탄 배치 · Awake, PatternSet, OnMove, PatternList |
| 99 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Pattern.cs.meta` | MonoImporter · ed67000c |
| 100 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Spawner.cs` | 12웨이브 순서·방향 · Start, Update, udlrListSet, OnSpawn |
| 101 | `Assets/Scripts/Enemies/Mon/Mon6/Mon6Spawner.cs.meta` | MonoImporter · 57fd518d |
| 102 | `Assets/Scripts/Enemies/Mon/MonBulletCon.cs` | 적탄 수명과 충돌 · Awake, OnEnable, Update, FixedUpdate |
| 103 | `Assets/Scripts/Enemies/Mon/MonBulletCon.cs.meta` | MonoImporter · c66d7cbe |
| 104 | `Assets/Scripts/Enemies/Mon/MonBulletList.cs` | 적탄 풀, 웹은 배열 · Awake, onBullet |
| 105 | `Assets/Scripts/Enemies/Mon/MonBulletList.cs.meta` | MonoImporter · abd0fb07 |
| 106 | `Assets/Scripts/Main.meta` | 폴더 · c76ae1ed |
| 107 | `Assets/Scripts/Main/MainSoundManager.cs` | 배경음·발사음 · Start, SetSource, PlayShoot |
| 108 | `Assets/Scripts/Main/MainSoundManager.cs.meta` | MonoImporter · 1895160f |
| 109 | `Assets/Scripts/Main/MapScroll.cs` | Space 두 장 순환 · Start, Update |
| 110 | `Assets/Scripts/Main/MapScroll.cs.meta` | MonoImporter · 3a9d0518 |
| 111 | `Assets/Scripts/Ninput.cs` | 축·버튼 입력 · GetAxisRaw, GetButtonDown, GetPauseDown, GetButtonUp |
| 112 | `Assets/Scripts/Ninput.cs.meta` | MonoImporter · fdaeade5 |
| 113 | `Assets/Scripts/Options.meta` | 폴더 · 5fe0233c |
| 114 | `Assets/Scripts/Options/AxisList.cs` | 축 목록 |
| 115 | `Assets/Scripts/Options/AxisList.cs.meta` | MonoImporter · 27514c22 |
| 116 | `Assets/Scripts/Options/InvertBtCon.cs` | 패드 축 반전 옵션 · Start, TgClk, DefaultSet, CngTxt |
| 117 | `Assets/Scripts/Options/InvertBtCon.cs.meta` | MonoImporter · 5f2e321b |
| 118 | `Assets/Scripts/Options/NewKeyAxisMiCon.cs` | 음의 방향 키 변경 · Start, OnGUI, SetKeyCode, SetButton |
| 119 | `Assets/Scripts/Options/NewKeyAxisMiCon.cs.meta` | MonoImporter · f7a6dfa2 |
| 120 | `Assets/Scripts/Options/NewKeyAxisPlCon.cs` | 양의 방향 키 변경 · Start, OnGUI, SetKeyCode, SetButton |
| 121 | `Assets/Scripts/Options/NewKeyAxisPlCon.cs.meta` | MonoImporter · 02b78c4d |
| 122 | `Assets/Scripts/Options/NewKeyBtCon.cs` | 버튼 키 변경 · Start, OnGUI, SetKeyCode, SetButton |
| 123 | `Assets/Scripts/Options/NewKeyBtCon.cs.meta` | MonoImporter · 28783ea1 |
| 124 | `Assets/Scripts/Options/NewPadAxisBtCon.cs` | 패드 축 변경, Gamepad API 사용 · Start, OnGUI, SetButton, CngAxis |
| 125 | `Assets/Scripts/Options/NewPadAxisBtCon.cs.meta` | MonoImporter · e950a2bd |
| 126 | `Assets/Scripts/Options/OpBtManager.cs` | 옵션 화면 이동 · CallOptionBt, CallGamePlayBt, CallAudioBt, CallControlsBt |
| 127 | `Assets/Scripts/Options/OpBtManager.cs.meta` | MonoImporter · 9479ed32 |
| 128 | `Assets/Scripts/Options/OpLangSelect.cs` | 언어 변경 · Start, CngLang |
| 129 | `Assets/Scripts/Options/OpLangSelect.cs.meta` | MonoImporter · 6c1dccf7 |
| 130 | `Assets/Scripts/Options/OpMainTxtCon.cs` | 옵션 글꼴과 문구 · Start, CngFont, CngTxt |
| 131 | `Assets/Scripts/Options/OpMainTxtCon.cs.meta` | MonoImporter · 0c828089 |
| 132 | `Assets/Scripts/Options/OpSoundManager.cs` | 음량·메뉴 효과음 · Start, SetBgmVol, SetSfxVol, SaveUserSet |
| 133 | `Assets/Scripts/Options/OpSoundManager.cs.meta` | MonoImporter · 375f1a26 |
| 134 | `Assets/Scripts/Options/PadBtList.cs` | 패드 버튼 목록, 웹은 버튼 번호 사용 |
| 135 | `Assets/Scripts/Options/PadBtList.cs.meta` | MonoImporter · 733aabf9 |
| 136 | `Assets/Scripts/Options/PadCheck.cs` | 컨트롤러 선택 · Start, CheckPad, CngTxtFont, CngTxt |
| 137 | `Assets/Scripts/Options/PadCheck.cs.meta` | MonoImporter · 3814247b |
| 138 | `Assets/Scripts/Options/PauseCon.cs` | 일시정지 전환 · Update |
| 139 | `Assets/Scripts/Options/PauseCon.cs.meta` | MonoImporter · 9df39b5a |
| 140 | `Assets/Scripts/Options/ResolManager.cs` | 창 크기·전체 화면 · Start, SetResol, SetFull, PlayCursor |
| 141 | `Assets/Scripts/Options/ResolManager.cs.meta` | MonoImporter · 00e0c56f |
| 142 | `Assets/Scripts/Options/SelectBtManager.cs` | 스테이지 선택 · Start, CallStartBt, CallStageBt |
| 143 | `Assets/Scripts/Options/SelectBtManager.cs.meta` | MonoImporter · 97793bf2 |
| 144 | `Assets/Scripts/Options/SetPauseTxt.cs` | 일시정지 문구 점멸 · Start, Update, OnDisable |
| 145 | `Assets/Scripts/Options/SetPauseTxt.cs.meta` | MonoImporter · 73eb8c7c |
| 146 | `Assets/Scripts/Player.meta` | 폴더 · 9f935d6a |
| 147 | `Assets/Scripts/Player/PlyBulletCon.cs` | 벽 반사·위치 보정 · Awake, OnEnable, Update, FixedUpdate |
| 148 | `Assets/Scripts/Player/PlyBulletCon.cs.meta` | MonoImporter · b426e46a |
| 149 | `Assets/Scripts/Player/PlyBulletList.cs` | 플레이어 탄 풀, 웹 최대 16 · Awake, onBullet |
| 150 | `Assets/Scripts/Player/PlyBulletList.cs.meta` | MonoImporter · 7d204b9a |
| 151 | `Assets/Scripts/Player/PlyCon.cs` | 전후진·회전·발사 · Start, Update, FixedUpdate, Fire |
| 152 | `Assets/Scripts/Player/PlyCon.cs.meta` | MonoImporter · 2bf4262e |
| 153 | `Assets/Scripts/Setting.cs` | 초기화·저장·키 중복 처리 · SetDel, Awake, LoadScene, SetLangPath |
| 154 | `Assets/Scripts/Setting.cs.meta` | MonoImporter · af0bdd64 |
| 155 | `Assets/Scripts/Txt.meta` | 폴더 · 6f00d600 |
| 156 | `Assets/Scripts/Txt/JSON.meta` | 폴더 · 779f6c86 |
| 157 | `Assets/Scripts/Txt/JSON/AddJson.cs` | JSON 초기화 보조 · Start |
| 158 | `Assets/Scripts/Txt/JSON/AddJson.cs.meta` | MonoImporter · 3078f025 |
| 159 | `Assets/Scripts/Txt/JSON/LangJson.cs` | 언어 데이터 |
| 160 | `Assets/Scripts/Txt/JSON/LangJson.cs.meta` | MonoImporter · 49912c7f |
| 161 | `Assets/Scripts/Txt/JSON/Options.meta` | 폴더 · b420d71c |
| 162 | `Assets/Scripts/Txt/JSON/Options/AxisMapping.cs` | 축 데이터 |
| 163 | `Assets/Scripts/Txt/JSON/Options/AxisMapping.cs.meta` | MonoImporter · 57a0c889 |
| 164 | `Assets/Scripts/Txt/JSON/Options/KeyMapping.cs` | 키 데이터 |
| 165 | `Assets/Scripts/Txt/JSON/Options/KeyMapping.cs.meta` | MonoImporter · 03792090 |
| 166 | `Assets/Scripts/Txt/JSON/Options/LangInfo.cs` | 언어 정보 |
| 167 | `Assets/Scripts/Txt/JSON/Options/LangInfo.cs.meta` | MonoImporter · 0af71edb |
| 168 | `Assets/Scripts/Txt/JSON/Options/UserMapping.cs` | 사용자 데이터 |
| 169 | `Assets/Scripts/Txt/JSON/Options/UserMapping.cs.meta` | MonoImporter · 65a139dc |
| 170 | `Assets/Scripts/Txt/SetOpOnlyFont.cs` | 옵션 글꼴 · Start, CngTxt |
| 171 | `Assets/Scripts/Txt/SetOpOnlyFont.cs.meta` | MonoImporter · 46c66dcc |
| 172 | `Assets/Scripts/Txt/SetOpTxt.cs` | 옵션 문구 · Start, CngTxt |
| 173 | `Assets/Scripts/Txt/SetOpTxt.cs.meta` | MonoImporter · 2c1b4a53 |
| 174 | `Assets/Scripts/Txt/TxtBasic.cs` | 문구 기본형 |
| 175 | `Assets/Scripts/Txt/TxtBasic.cs.meta` | MonoImporter · 422a4f82 |
| 176 | `Assets/StreamingAssets.meta` | 폴더 · f4705e8a |
| 177 | `Assets/StreamingAssets/Languages.meta` | 폴더 · 2d250a2c |
| 178 | `Assets/StreamingAssets/Languages/en.meta` | 폴더 · a0c9502c |
| 179 | `Assets/StreamingAssets/Languages/en/info.json` | 언어 및 폰트 정보 |
| 180 | `Assets/StreamingAssets/Languages/en/info.json.meta` | DefaultImporter · 832ba40b |
| 181 | `Assets/StreamingAssets/Languages/en/text.json` | web/text.json 대응 |
| 182 | `Assets/StreamingAssets/Languages/en/text.json.meta` | DefaultImporter · bca372b1 |
| 183 | `Assets/StreamingAssets/Languages/kr.meta` | 폴더 · 27a3d677 |
| 184 | `Assets/StreamingAssets/Languages/kr/info.json` | 언어 및 폰트 정보 |
| 185 | `Assets/StreamingAssets/Languages/kr/info.json.meta` | DefaultImporter · c0b5c415 |
| 186 | `Assets/StreamingAssets/Languages/kr/text.json` | web/text.json 대응 |
| 187 | `Assets/StreamingAssets/Languages/kr/text.json.meta` | DefaultImporter · 54966df3 |
| 188 | `Assets/StreamingAssets/Settings.meta` | 폴더 · c77d3a2c |
| 189 | `Assets/StreamingAssets/Settings/axis.dll` | 방향축 JSON |
| 190 | `Assets/StreamingAssets/Settings/axis.dll.meta` | DefaultImporter · 933be054 |
| 191 | `Assets/StreamingAssets/Settings/key.dll` | 버튼 JSON |
| 192 | `Assets/StreamingAssets/Settings/key.dll.meta` | DefaultImporter · 109194b1 |
| 193 | `Assets/StreamingAssets/Settings/user.dll` | 사용자 설정과 진행 JSON |
| 194 | `Assets/StreamingAssets/Settings/user.dll.meta` | DefaultImporter · 2ea44f51 |
| 195 | `Packages/manifest.json` | Unity 의존성, 웹 빌드 불필요 |
| 196 | `Packages/packages-lock.json` | Unity 의존성, 웹 빌드 불필요 |
| 197 | `ProjectSettings/AudioManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 198 | `ProjectSettings/ClusterInputManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 199 | `ProjectSettings/DynamicsManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 200 | `ProjectSettings/EditorBuildSettings.asset` | 등록 씬과 순서 확인 |
| 201 | `ProjectSettings/EditorSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 202 | `ProjectSettings/GraphicsSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 203 | `ProjectSettings/InputManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 204 | `ProjectSettings/NavMeshAreas.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 205 | `ProjectSettings/NetworkManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 206 | `ProjectSettings/PackageManagerSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 207 | `ProjectSettings/Physics2DSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 208 | `ProjectSettings/PresetManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 209 | `ProjectSettings/ProjectSettings.asset` | 초기 창 768×672 |
| 210 | `ProjectSettings/ProjectVersion.txt` | 2019.4.41f2 |
| 211 | `ProjectSettings/QualitySettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 212 | `ProjectSettings/TagManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 213 | `ProjectSettings/TimeManager.asset` | 고정 간격 0.02초 |
| 214 | `ProjectSettings/UnityConnectSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 215 | `ProjectSettings/VFXManager.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
| 216 | `ProjectSettings/XRSettings.asset` | Unity 환경 설정, 웹에서 직접 로드하지 않음 |
