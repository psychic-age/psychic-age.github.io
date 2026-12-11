# 병실 추가 모션의 원본·좌표 기준

## 자료의 구분

사용자가 준 `도트.zip`의 PNG 21개와 `tools/index-ward-originals.cjs`는 기존 외형 기준이다. 이번 추가 모션은 그 외형을 참조하여 새로 그린 완성 프레임이다. 새 자료를 사용자가 직접 준 원본과 혼동하지 않도록 `assets/companions/ward-native/source/`에 따로 보관한다.

새 PNG도 생성된 바이트 그대로 보관한다. 인덱서가 만드는 것은 프레임 좌표, 발 위치, 접촉 위치, 스케일과 해시 정보뿐이다. 이미지를 재인코딩하거나, 몸을 분할해 재조립하거나, 표정을 덧그리거나, 캐릭터 일부만 런타임에서 늘리지 않는다. 두 사람이 함께 그려진 프레임은 한 번의 `drawImage`로 표시한다.

`tools/ward-native-motion-sources.json`이 활성 시트 목록이다. 검수에서 제외한 초안은 이 목록과 배포용 디렉터리에 포함하지 않는다.

## 등록과 검증

새 시트는 4행 × 4열이다. 각 행은 서로 다른 동작이고, 열은 준비 → 접촉 → 유지 → 해제 순서의 완성 그림이다.

```sh
node tools/index-ward-native-motions.cjs \
  --register /path/to/complete-sheet.png \
  --id pair-hands-v1 \
  --kind pair \
  --ai-side right \
  --rows hand_hold,pinky,two_hand_hold,hand_warm \
  --reference-height 292 \
  --source-scale 0.8707010520505921
```

단독 모션은 `--kind one` 또는 `--kind eddie`로 등록한다. 두 인물의 접촉 그림은 `--kind pair`로 등록한다. 같은 행을 여러 이름으로 재사용해 동작 수를 늘리지 않으며, 기존 키와 중복되면 등록을 중단한다. 사용자 요청에 따라 `ed_tidy_bed`는 새 모션 목록에서 제외한다.

검수를 통과한 새 시트로 교체할 때는 `--replace 이전-시트-id`를 사용한다. 새 그림의 16개 프레임을 먼저 검사하고 복사한 뒤 활성 목록을 바꾼다. 교체한 이전 파일은 기록된 해시와 일치하는 경우에만 배포 디렉터리에서 제거한다. 행별 소품·재생 순서 설정은 동일 동작 키에 대해 유지한다.

```sh
node tools/index-ward-native-motions.cjs
node tools/index-ward-native-motions.cjs --check
```

인덱서는 다음을 확인한다.

- PNG 크기, SHA-256, 파일 크기, 완성된 프레임 16개의 존재.
- 투명한 행·열 사이 공간, 원본 경계를 넘지 않는 정수 좌표.
- 잘림을 의심할 수 있는 셀 경계의 불투명 픽셀.
- 중복되지 않는 동작 키와 원본 셀, 고정 배율에서 화면 안에 들어가는 완성 프레임.
- 메타데이터를 다시 생성했을 때의 일치 여부.
- 외형 참조에 쓰인 기존 아이·에디 원본의 해시 보존.
- `heightAudit`에 기록한 중립 자세의 원본 측정 영역, 표시 높이 범위, 허용 오차와 시트 공통 배율.
- 최종 `expectedShape.complete` 상태에서는 14개 시트, 40개 두 사람 동작, 16개 단독 동작, 서로 다른 224개 프레임 및 모든 시트의 높이 검수 완료 상태.

잘린 머리나 손을 자동으로 가리거나 복원하지 않는다. 의도적인 접촉으로 셀 경계에 걸친 그림은 실제 원본을 확인한 뒤 `frameHints`에 안전한 영역을 지정한다. 손상된 그림이면 새 원본을 준비한다.

## 키와 배율

기존 원본이 병실에서 실제로 차지하는 중립 자세의 높이는 아이 **231.229px**, 에디 **254.293px**다. 새 시트도 이 표시 기준에 맞춘다. 각 행에서 서 있는 중립 프레임의 머리 꼭대기와 신발 바닥을 측정하고 **시트 전체에 하나의 `sourceScale`**을 사용한다.

두 사람 시트의 배율은 검수한 모든 중립 행에서 두 인물의 표시 높이 오차 제곱합을 최소화하는 값이다. 원본 높이를 `aᵢ`, `eᵢ`라고 할 때 `scale = Σ(aᵢ × 231.229 + eᵢ × 254.293) / Σ(aᵢ² + eᵢ²)`로 계산한다. 중립 행마다 새 배율을 만들지 않고 이 값 하나를 16개 완성 프레임 전체에 적용한다. 단독 시트는 첫 중립 프레임 배율을 기본으로 삼고 전체 중립 행의 허용 범위도 함께 확인한다.

프레임마다 전체 그림의 높이를 맞추지 않는다. 앉거나 몸을 숙이는 동작은 실제로 낮아져야 하며, 손을 높이 드는 동작 때문에 몸이 작아져서도 안 된다. 소품 크기 역시 키의 기준이 아니다. 기본 중립 오차 목표는 인물별 ±3 표시 픽셀이다. 원본 픽셀의 경계와 미세한 고개 움직임에 따른 작은 초과는 실제 측정값을 숨기지 않고 시트별 `heightAudit.qaNote`와 허용 수치에 기록한다.

H7 돌봄 시트의 첫 세 중립 행에 공통 배율 `0.877803966122702`를 적용하면 아이는 228.229–234.374px, 에디는 253.685–256.319px다. 얼굴 닦기 행의 아이는 기준보다 3.145px 높아 기본 목표를 0.145px 초과한다. 이 값은 원본 1픽셀보다 작아 검수에서 수용했으며 별도 변형하지 않았다. 도움받아 일어서는 마지막 행의 웅크림은 중립 키 계산에서 제외한다.

아이 표정 단독 시트의 고개 기울이기 행은 원래 295px이고 손 흔들기 행은 300px다. 이 시트 전체의 배율을 `0.7737`로 정하면 네 중립 행이 228.242–233.657px 안에 든다. 하품의 마지막 고개를 든 프레임은 234.431px이며 자세 변화로 유지한다.

아이와 에디의 상대 체고가 틀린 두 인물 그림은 에디만 맞춰도 아이가 작거나 크게 보인다. 이 경우 좌표나 배율로 두 사람을 따로 변형하지 않고 새 원본 자체를 교정한다. 중립 프레임의 머리 꼭대기와 발바닥을 직접 측정하고, 실사용 화면에서 기존 단독 자세와 접촉 전후를 비교한다.

`ai`, `eddie`, `body` 박스는 클릭과 화면 효과를 위한 보조 좌표다. 가까운 포옹처럼 인물이 겹치면 단순한 좌우 반쪽 박스가 다른 인물의 머리를 포함할 수 있다. 도구는 분리된 발 영역과 백금색·흑색 머리의 상단 영역을 이용해 이 오차를 줄이고, `aiHeadTop`, `eddieHeadTop`, `aiAnchor`, `eddieAnchor` 수동 좌표도 지원한다. 최종 키 검수는 실제 원본 그림의 중립 자세를 기준으로 한다.

`pixelGrid: 1`은 화면 위치를 정수 픽셀로 맞추기 위한 값이다. 원본 배율을 정수로 반올림하는 값이 아니다.

## 위치와 좌우

공통 구도는 **에디 왼쪽, 아이 오른쪽**이다. `aiSide: 'right'`, `mirrorWithFacing: false`로 기록한다. 아이의 한쪽 눈을 가리는 앞머리를 반대로 뒤집지 않는다.

각 두 인물 프레임에는 `aiAnchor`, `eddieAnchor`가 있다. 이 값은 프레임 안에서 각 인물의 발 또는 지지점을 가리키며, 장면 엔진이 접촉 전후의 단독 캐릭터를 같은 자리로 연결할 때 사용한다. 이동하는 동안과 접촉을 풀고 난 뒤에는 개별 캐릭터의 실제 걷기 그림을 사용한다.

## 생성되는 변수

`assets/companion-ward-native-pair-frames.js`:

```js
CityWardNativePairFrames = {
  sourceRevision: 'ward-originals-2026-12-12',
  types: {
    hand_hold: {
      src, sourceFile, sourceSha256,
      sourceScale, scale, pixelGrid, referenceHeight, targetHeight,
      fps, mirrorWithFacing, aiSide, phaseMap, ownedEffects,
      frames: [{
        sourceCell, sourceFrame, x, y, w, h, anchorX, anchorY,
        ai, eddie, aiAnchor, eddieAnchor, hands, hug
      }]
    }
  }
};
```

`assets/companion-ward-native-solo-frames.js`:

```js
CityWardNativeSoloFrames = {
  sourceRevision: 'ward-originals-2026-12-12',
  one: { clips: { /* 새 아이 단독 동작 */ } },
  eddie: { clips: { /* 새 에디 단독 동작 */ } }
};
```

`sourceFrame`은 원본의 `행 × 4 + 열` 번호이며, `sourceCell`은 시트 ID와 행·열을 함께 기록한다. 추가 단독 모션은 병실의 원본 캐릭터에만 합쳐 사용한다. 다른 장소에 쓰는 기존 캐릭터 자료와 섞지 않는다.

## 재생 순서와 소품

일반적인 포옹·손잡기·머리 정리 동작은 접촉에 `[0, 1]`, 해제에 `[2, 1, 0, 3]`을 한 번 사용하여 팔을 돌려 놓는 과정을 보여준다. 채혈·붕대·청진과 몸을 일으켜 주는 동작은 해제에 `[2, 3]`을 사용한다. 바늘을 다시 넣거나 일어난 인물을 다시 주저앉히는 역재생을 하지 않는다.

`help_up`은 먼저 서 있는 3번 그림의 발 위치까지 걸어간다. 준비 1초 동안 `[3, 2, 1, 0]`으로 몸을 낮춘 뒤 접촉 1번, 유지 2번, 해제 `[2, 3]`으로 일으켜 준다. 공통 앵커는 전 과정에서 유지한다. 준비 중 다른 동작을 선택하면 현재 보이는 그림을 그대로 이어받고 남은 `0 → 1 → 2 → 3` 순서로 일어선 다음 이동한다. 이미 일어선 상태에서는 낮은 자세로 돌아가지 않는다.

그림 안에 이미 있는 청진기·주사기·빗·수건·컵·종이 등의 소품은 `ownedEffects`에 기록한다. 같은 소품을 화면 효과로 다시 그려 손 위에 겹치게 만들지 않는다.

각 장면은 실제 팔과 몸의 변화, 상대 얼굴·손·도구로 향하는 시선, 키와 발 위치, 접촉 전후의 전환을 함께 확인한다. JSON에 이름과 좌표가 있다는 사실만으로 그림이나 시선 검수가 끝났다고 판단하지 않는다.

## 최종 인벤토리와 검수된 중립 표시 높이

2026-12-12 기준 최종 활성 자료는 PNG 14개, 두 사람 동작 40종, 단독 동작 16종, 완성 프레임 224개다. 기존 사용자 원본 21개 및 그 160개 활성 프레임과는 별도 집계다. 검수에서 교체한 초안은 최종 source 디렉터리에 남기지 않는다. 각 원본 파일명과 전체 SHA-256은 source JSON에 기록되어 있다.

아래 범위는 각 행 첫 중립 프레임의 검수값이다. 접촉 중 고개를 숙이거나 기울이고, 발을 들거나 웅크리는 프레임은 자세에 맞게 높이가 달라진다. 시트마다 적힌 배율은 16개 프레임 전체에 같은 값으로 적용된다.

| 시트 ID | 행별 동작 키 | 아이 높이(px) | 에디 높이(px) | 공통 배율 |
|---|---|---:|---:|---:|
| `pair-affection-hfinal1` | `hug`, `side_hug`, `hand_hold`, `pinky` | 231.606–233.348 | 251.633–254.245 | 0.870701052 |
| `pair-comfort-hh2` | `back_hug`, `shoulder_lean`, `two_hand_hold`, `hand_warm` | 229.634–233.140 | 252.423–254.176 | 0.876467374 |
| `pair-hands-hh3` | `thumb_rub`, `palm_trace`, `high_five`, `arm_link` | 230.102–233.575 | 252.678–253.546 | 0.868308414 |
| `pair-grooming-hh4` | `head_pat`, `hair_tuck`, `hair_brush`, `cheek_touch` | 229.209–230.077 | 255.256–256.992 | 0.868216219 |
| `pair-clothing-hh5` | `coat_tug`, `sleeve_tug`, `button_fix`, `shoulder_pat` | 229.035–232.546 | 253.606–255.361 | 0.877530328 |
| `pair-medical-hh6` | `blood_draw`, `bandage`, `forehead_check`, `stethoscope` | 230.720–230.720 | 254.316–255.190 | 0.873939202 |
| `pair-care-h7` | `wrist`, `support`, `face_wipe`, `help_up` | 228.229–234.374 | 253.685–256.319 | 0.877803966 |
| `pair-movement-hh8` | `dance_pair`, `stretch_together`, `balance_support`, `forehead_rest` | 228.982–232.505 | 253.642–255.403 | 0.880700607 |
| `pair-sharing-hh9` | `share_book`, `serve_tea`, `shared_cake`, `paper_pass` | 229.797–231.551 | 254.355–255.232 | 0.877086113 |
| `pair-quiet-h10` | `back_to_back`, `cup_clink`, `listen_together`, `secret_whisper` | 229.233–231.868 | 253.825–255.582 | 0.878288158 |
| `solo-ai-expressions-r11` | `ai_wave`, `ai_head_tilt`, `ai_yawn`, `ai_sleeve_fidget` | 228.242–233.657 | — | 0.773700000 |
| `solo-ai-attention-r12` | `ai_listen`, `ai_look_window`, `ai_shoe_tap`, `ai_telekinesis` | 230.227–231.000 | — | 0.772575251 |
| `solo-ed-expressions-r13` | `ed_wave`, `ed_nod`, `ed_rub_eyes`, `ed_think` | — | 252.318–254.000 | 0.841059603 |
| `solo-ed-attention-r14` | `ed_adjust_cuffs`, `ed_clipboard_read`, `ed_pen_tap`, `ed_listen` | — | 254.000–254.838 | 0.838283828 |

H7의 0.145px 초과와 하품 마지막 프레임의 자세 변화는 위 배율 항목에 설명했다. 그 밖의 모든 검수 중립 프레임은 인물별 기준에서 ±3px 안이다. 새 동작을 추가할 때는 새 완성 시트를 등록하고 측정 영역과 높이 검수를 기록한 후, `expectedShape`의 예상 수량을 새 인벤토리에 맞춰 갱신한다. 검수 중에는 `complete: false`, 최종 검증과 배포 전에는 `complete: true`를 사용한다.
