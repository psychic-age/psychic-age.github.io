# 오메가·아이 상호작용의 병실 화풍 기준

## 원본과 표시

기존 오메가·아이 상호작용 20종을 병실 아이의 외형과 화풍에 맞춘 완성 그림으로 제공한다. 아이의 기준은 사용자가 제공한 `ward-originals/source/a824880b-e93d-4955-994d-48b470a4cd52.png`다. 오메가는 눈 없는 긴 돔형 머리, 짙은 청회색 갑각, 뒤로 겹친 가시, 넓은 사족 몸체, 상아색 이빨·발톱과 두껍게 말린 꼬리를 유지한다. 외형 기준 PNG의 SHA-256은 소스 JSON에 고정한다.

**동작마다 서로 다른 PNG 하나와 완성 프레임 8개를 사용한다.** 원본에는 두 배우가 함께 그려져 있지만, 안전하게 분리되는 직사각형으로 각 배우의 전신을 한 번씩 표시한다. 이 `fullActorCrops` 방식은 생성 시트마다 달랐던 상대 크기를 일정하게 표시하면서 승인된 전신 그림을 보존하기 위해 채택했다.

PNG는 `assets/companions/omega-native/source/`에 바이트 그대로 복사한다. 인덱서는 디코딩한 픽셀에서 좌표·높이·투명 공간만 읽는다. PNG 재인코딩, 리사이즈, 재색칠, 알파 정리나 마스킹을 하지 않는다. 머리·손·팔다리를 떼어 조립하지도 않는다. 런타임의 한 배우는 항상 원본에 그려진 전신 직사각형 하나다.

소스별 `grid.columns/rows`를 사용한다. 2열×4행과 4열×2행 등 정확히 8칸인 원본을 지원하며, PNG의 가로·세로 크기를 강제하지 않는다. 1254×1254, 1774×887, 2172×724 같은 실제 원본 크기는 그대로 유지한다. 기본 0–7번은 왼쪽에서 오른쪽, 위에서 아래 순서다. 실제 투명 공간에서 찾은 `xCuts/yCuts`를 사용하며, 중립 진입·복귀 프레임은 0·7번으로 제공한다.

기존 오메가 단독 24종은 기존 소스를 계속 사용한다. 새 manifest는 상호작용 20종만 제공하며 이전 상호작용 그림을 누락 프레임으로 대체하지 않는다.

## 크기를 일정하게 표시하는 방법

하수도 표시 기준은 **아이 115.615px, 오메가 224px**다. 아이 기준은 병실 원본 중립 표시 높이 약 231.229px의 0.5배다. 그림의 종횡비를 유지하며 가로·세로에 같은 배율을 적용한다.

각 배우의 중립 0·7번에서 머리 또는 가장 높은 등 가시부터 발바닥까지 측정한다. 두 원본 높이를 `h₀`, `h₇`, 목표 표시 높이를 `T`라고 하면 고정 배율은 다음과 같다.

`actorScale = T × (h₀ + h₇) / (h₀² + h₇²)`

**한 배우의 배율은 해당 시트 8프레임에서 항상 같다.** `actorScales.ai`와 `actorScales.omega`를 별도로 저장하지만, 프레임이나 신체 부위마다 배율을 바꾸지 않는다. `sourceScale`은 공통 좌표계에서 두 배우 사이의 거리와 공중 높이를 표시하는 배율이며 기본값은 오메가의 고정 배율이다.

중립 0·7번 허용 범위는 각 배우의 목표에서 ±3 표시 픽셀이다. `heightAudit`에 실측 영역, 원본 높이, 최소제곱 배율과 표시 높이 범위를 기록한다. 앉기·몸 낮추기·고개 숙이기·달리기·점프는 중립 키를 정하는 자료로 사용하지 않는다. 웅크린 몸의 높이가 낮아졌다는 이유로 그림을 늘리지 않는다.

보존된 `chase` paired PNG의 예전 아이 중립에는 원본 높이 135/145px, 표시 111.344–119.592px의 잔차가 있다. 그 원본의 보존 검사를 위해 해당 SHA-256의 4.5px 승인 기록을 남겼지만, **실제 표시에는 이 작은 아이 그림을 쓰지 않는다.** 아래의 고해상도 Ai 전신 교체가 우선하며 chase의 진입·복귀는 사용자 제공 원본을 직접 표시한다. 따라서 4.5px 예외는 보존된 원본 감사 기록이고, 현재 표시되는 아이에게 적용되는 허용 오차가 아니다. 오메가는 원래 소스의 224±3px 기준을 계속 유지한다.

아이 축소로 배우 사이가 불필요하게 멀어지지 않도록 서로 가까운 쪽 원본 몸 경계 위치를 유지하는 보정을 `actorOffsets.x`에 넣는다. 전신 전체의 위치만 바꾸며 형태나 포즈는 바꾸지 않는다. 두 배우의 크기를 독립적으로 보정했을 때 손·음식과 주둥이의 접촉 높이가 어긋나지 않는지도 실제 화면에서 검수한다.

`feed_offer`와 `feed_tease`는 목을 깊이 숙인 Omega 교정 원본을 사용한다. 고해상도 Ai를 결합한 실제 접촉 검수 후 `actorSpacingAdjustmentPx`는 offer `{ai:51,omega:0}`, tease `{ai:34,omega:0}`으로 확정했다. 각각 모든 8프레임에서 아이 전신에 같은 수평 이동만 적용한다. 진입·복귀 layout도 같은 위치를 사용하며, 발 높이와 고정 배율은 유지한다. Omega의 PNG·목 각도·crop·발 좌표는 바뀌지 않는다. 두 타입의 `allowDestinationContact:true`는 검수된 먹이·입 접촉에서 표시 직사각형 겹침을 허용한다. 원본 crop을 겹치게 하거나 몸 부위를 조립하는 허가는 아니다.

## 전신 분리와 알파 검사

기본 검사 문턱은 **alpha > 16**이다. 두 완전한 배우 사이에 해당 문턱보다 진한 픽셀이 없는 수직 공간을 찾는다. 최소 1 원본 픽셀의 안전한 간격이 있어야 한다. 1–2px 간격도 두 전신 직사각형이 겹치지 않고 픽셀 보존 검사를 통과하면 사용할 수 있다.

낮은 alpha의 잔상이나 효과 외곽만 이 간격을 막는 경우, 검수한 소스에 한해 `actorIsolationAlphaThreshold:127`을 기록한다. 이는 **alpha ≥ 128**의 몸·음식·효과가 모두 보존되는 수직 공간을 사용한다는 뜻이다. 원본 PNG는 바뀌지 않는다. 실제 배우나 불투명 소품의 전신 사각형이 겹치면 이 예외를 적용할 수 없다.

각 직사각형은 선택한 문턱보다 진한 픽셀 경계에 기본 6px 여유를 더하며 두 배우를 가르는 선을 넘지 않는다. 프레임별 `isolationAudit`은 다음을 기록한다.

- `alphaThreshold`, `alphaComparison`: 실제 문턱과 비교 연산. 127 및 `>`는 alpha 128 이상이다.
- `transparentGap`, `cutX`: 검증한 수직 간격과 분리 좌표.
- `visiblePixels`, `preservedPixels`: 해당 문턱보다 진한 픽셀 수와 정확히 한 번 포함한 수. 둘은 같아야 한다.
- `highAlphaPixels`, `highAlphaPreservedPixels`: alpha 128 이상의 몸·음식·효과 전체 수. 누락·중복은 0이어야 한다.
- `lowAlphaHaloClippedPixels`: 직사각형 밖의 alpha 1–127 픽셀 수. 원본의 모든 alpha를 보존했다는 의미는 아니다.
- `clippedAlpha17To127Pixels`, `maxClippedAlpha`: 제외된 잔상 중 alpha 17–127인 수와 최고 alpha.

연결 성분이 떨어져 있어도 최소 전신 직사각형이 겹치거나 상대 배우의 몸 픽셀이 들어가면 등록하지 않는다. 그런 그림은 같은 전신 형태를 유지하면서 배우 사이 공간을 넓힌 생성 원본으로 교체해야 한다. 분리 검사를 통과시키기 위해 몸이나 불투명 효과를 마스킹하지 않는다.

## 발과 공중 동작

공통 `anchorX/anchorY`는 장면 지면을 가리킨다. `fullActorCrops.ai/omega`의 `anchorX/anchorY`는 해당 전신 직사각형 안의 실제 발 또는 앉은 몸의 지지점이다.

지면에 있는 자세는 `actorOffsets.y=0`으로 두 배우의 발을 같은 지면에 배치한다. 생성 과정의 우연한 발 높이 차이는 전신 위치만으로 바로잡는다. 실제 공중 프레임은 검수 후 `airborneFrames`에 배우와 번호를 기록해 원본의 지면 위 간격을 유지한다. 중립 0·7번의 원본 지면에서 행별 `groundByRow`를 얻으며, 필요하면 검수한 행 지면이나 프레임별 `groundY`를 명시한다.

`groundAudit`은 원본 발 높이 차이와 표시 후 차이를 별도로 기록한다. 중립 두 배우의 표시 발 높이는 같아야 하며 기본 허용 오차는 ±3px다. 뛰는 동작을 발 아래 픽셀에 맞춰 바닥으로 내리지 않는다.

`leap_evade`는 원본 그림 8개를 그대로 두고 `frameOrder:[0,2,3,6,4,1,5,7]`로 재생한다. 쪼그림→가장 높은 점프→하강→착지 순서를 만들기 위한 승인된 메타데이터 재정렬이다. `sourceFrame`은 원래 칸 번호를 유지하며, 실제 공중인 원본 6번과 4번의 발은 각각 원본 지면보다 67px와 21px 높게 유지한다. 재생 인덱스에서는 3번과 4번에 해당한다.

기본 배치는 **아이 왼쪽, 오메가 오른쪽**이다. `chase_reverse`만 반대다. `mirrorWithFacing:false`로 앞머리·손·시선을 뒤집지 않는다.

## 등록과 재현

등록 전 원본 PNG를 직접 확인하여 중립 체형, 손·발톱·꼬리의 완전성, 행동 순서와 시선을 검수한다. 다음은 PNG 변경 없이 후보 좌표와 높이를 출력한다.

```sh
node tools/index-omega-native-motions.cjs \
  --inspect /path/to/generated.png \
  --type standoff --render-mode fullActorCrops \
  --columns 2 --rows 4
```

검수를 마친 시트는 같은 옵션에 `--register`, 소스 식별자와 `--reviewed`를 사용한다. 숫자·분리 검사에 실패하면 검수 옵션을 주어도 PNG를 복사하지 않는다.

```sh
node tools/index-omega-native-motions.cjs \
  --register /path/to/generated.png \
  --type standoff --id omega-standoff-native-v1 \
  --render-mode fullActorCrops --columns 2 --rows 4 \
  --reviewed
```

4열 소스는 `--columns 4 --rows 2`를 사용한다. 별도 알파 검수 소스만 `--isolation-alpha 127`을 추가한다. 교정 소스로 바꿀 때는 `--replace 이전-소스-id`를 사용한다. 새 PNG를 검증하고 복사한 뒤 이전 파일의 해시를 확인하여 배포 소스에서 제거한다.

`--source-notes 검수.json`으로 `frameHints`, `frameOrder`, `airborneFrames`, `groundByRow`, `originalPromptKey`, `qaNote`, `ownedEffects`, `acceptedDisplayErrorByActor`, `actorSpacingAdjustmentPx`, `allowDestinationContact`를 기록할 수 있다. `frameHints`는 원본 절대 좌표의 영역, 머리·발 앵커와 지면·배우 위치를 지정한다. `frameOrder`는 원본 8칸을 중복 없이 한 번씩 사용하고 중립 0·7번을 보존해야 한다. 별도 높이 허용 오차에는 해당 소스 해시를 지정한 승인 기록이 필요하다. 픽셀을 바꾸는 옵션은 없다. 원래 프롬프트와 배정 동작이 다르면 `originalPromptKey`에 남긴다. `scent_ai`는 처음 `standoff`로 생성한 그림을 실제 행동 검수 후 재배정한 사례다.

```sh
node tools/index-omega-native-motions.cjs
node tools/index-omega-native-motions.cjs --check
node tools/index-omega-native-motions.cjs --seal
node tools/index-omega-native-motions.cjs --check
```

`--refresh-audits`는 검수된 좌표나 공중 프레임 메타데이터 변경 후 파생된 알파·지면 카운트를 다시 기록한다. 원본 해시, 중립 배율과 허용 오차 검사를 생략하지 않으며 `--check`와 함께 쓸 수 없다.

최종 봉인은 **서로 다른 PNG 20개, 기존 동작 키 20개, 서로 다른 프레임 160개**, 중립 검수 완료를 요구한다. PNG 해시·바이트 수·크기, 외형 참조 해시, 원본 내부 좌표, 셀 간격, 중복 프레임과 미등록 PNG도 검사한다. 실제 장면의 진입·수행·이탈, 크기와 발 위치는 별도 런타임 검수 대상이다.

## 런타임 계약

`assets/companion-omega-native-pair-frames.js`는 다음 형태를 제공한다.

```js
CityOmegaNativePairFrames = {
  sourceRevision: 'omega-ward-style-2026-12-12',
  types: {
    standoff: {
      mode: 'pair', renderMode: 'fullActorCrops',
      src, sourceFile, sourceSha256,
      sourceScale, scale, actorScales: { ai, omega },
      pixelGrid: 1, entryFrame: 0, exitFrame: 7,
      aiSide: 'left', omegaSide: 'right',
      mirrorWithFacing: false, fps: 4, loop: false,
      frames: [{
        sourceCell, sourceFrame,
        x, y, w, h, anchorX, anchorY,
        ai, omega, aiAnchor, omegaAnchor, aiHead, omegaHead,
        fullActorCrops: {
          ai: { x, y, w, h, anchorX, anchorY, head, body },
          omega: { x, y, w, h, anchorX, anchorY, head, body }
        },
        actorOffsets: { ai: { x, y }, omega: { x, y } }
      }]
    }
  }
};
```

전신 crop의 `x/y/w/h`는 PNG 절대 좌표이며 머리·몸·발 정보는 crop 상대 좌표다. 화면의 배우 발 위치는 `공통 앵커 + actorOffsets × sourceScale`이다. 전신은 그 위치에서 `crop 발 앵커 × actorScales`만큼 빼고 한 번 그린다. 따라서 한 paired frame은 정확히 두 전신 draw이며 중간 이미지를 조합하지 않는다.

`CityOmegaScenes.nativePairRevision=1`은 활성화 플래그다. 런타임은 원본 직사각형 중첩, 프레임별 배율과 유효하지 않은 좌표를 거부한다. 표시 직사각형의 겹침도 기본적으로 거부하지만, 실제 전신 접촉을 검수한 `allowDestinationContact:true` 소스는 별도 승인한 배치를 사용한다. 원본의 두 전신 crop은 이 경우에도 반드시 겹치지 않는다. 이미 그려진 음식·방어막·물방울 등을 레거시 효과로 덧그리지 않는다.

인덱서는 정확한 상대 비율로 완성된 그림을 위한 `wholePair`도 지원하지만, 이번 소스는 `fullActorCrops` 계약으로 표시한다. 새 행동에는 완성 그림과 외형·크기·투명 공간·행동 검수를 함께 추가하고 소스 해시와 인벤토리를 갱신한다.

## 최근 네 동작의 고해상도 Ai 전신

`chase`, `leap_evade`, `feed_offer`, `feed_tease`의 Ai는 반복된 paired 그림 교정에서 얼굴과 복장 선이 흐려졌다는 검수에 따라 별도 전신 원본으로 교체했다. 새 4장은 사용자 원본 `a824880b`를 직접 참조한 4열×2행,1774×887 PNG다. 중립 몸 높이는 390–416 원본 픽셀이며 8개의 완전한 전신과 소품을 포함한다. 이미 검수한 Omega20종의 PNG, 목 각도, crop, 고정 배율은 전혀 바꾸지 않는다.

등록 자료는 `tools/omega-native-ai-sources.json`, 측정 도구는 `tools/index-omega-native-ai.cjs`, 보관 위치는 `assets/companions/omega-native-ai/source/`다. 새 Ai PNG도 바이트 그대로 복사한다. 그림을 잘게 조립하거나 선·색·alpha를 고치지 않는다. 기본 배율은 새 생성 시트의 중립 0·7번 실측값으로 한 번만 정하며 최소 원본 중립 높이 240px, 표시 115.615±3px를 검사한다. `identityAudit`에 정확한 원본SHA와 눈·앞머리·긴 머리·흰 의상·버클·신발의 직접 비교 검수를 기록해야 승인 등록할 수 있다.

새 그림은 기존 타입의 `actorReplacement.ai`에 내장된다. 별도 global이나 HTML 로드 순서는 추가하지 않는다.

```js
actorReplacement: {
  ai: {
    src, sourceSha256, sourceScale, pixelGrid: 1,
    sources: {
      wardOriginal: { src, sourceSha256, sourceScale: 0.3853820598006645 }
    },
    frames: [{
      sourceFrame, sourceKey, x, y, w, h,
      anchorX, anchorY, body, head
    }]
  }
}
```

기본 `src/sourceScale`은 새 고해상도 시트에 적용한다. 선택적인 `sourceKey:'wardOriginal'`은 사용자 원본에 선언한 다른 고정 배율을 선택한다. 개별 프레임의 `scale/sourceScale`은 금지한다. 원본 중립의 crop은(111,1,149,312), 발 앵커는(76,306), 몸 높이는 300px이며, 병실 배율의 정확한 절반으로 115.614618px에 표시한다.

원본 중립 선택은 chase와 leap의 0·7번, 먹이를 건넨 offer의 7번에만 적용한다. offer의 0번은 먹이를 든 새 전신을 유지한다. tease는 마지막까지 먹이가 남으므로 0·7번 모두 새 그림을 유지한다. 새 시트의 8개 원본 그림은 모두 보관하고 측정하며, 중립 원본으로 대신 표시한 생성 칸도 고정 배율 검증 자료로 남긴다.

Ai 교체 프레임은 최종 재생 순서 0–7로 정리돼 있다. leap의 기존 Omega 원본 순서[0,2,3,6,4,1,5,7]와 독립적이다. 기존 지면과 공중 높이는 유지하며, 먹이 두 동작은 위에 기록한 최종 고정 수평 간격을 사용한다. 진입·수행·복귀에 같은 배치를 적용해 발 위치가 갑자기 바뀌지 않는다. 한 화면은 기존 Omega 전신 한 번과 새 Ai 전신 한 번을 그리는 정확히 두 draw이며, 숨겨진 이전 Ai를 추가로 겹치지 않는다. 교체 소스가 잘못됐거나 로딩에 실패하면 이전의 흐릿한 Ai로 돌아가지 않는다.

```sh
node tools/index-omega-native-ai.cjs \
  --inspect /path/to/ai.png --type chase --columns 4 --rows 2
node tools/index-omega-native-ai.cjs \
  --register /path/to/ai.png --type chase \
  --id omega-ai-chase-original-v1 \
  --source-notes /path/to/appearance-review.json --reviewed
node tools/index-omega-native-motions.cjs
node tools/index-omega-native-ai.cjs --seal
node tools/index-omega-native-motions.cjs --seal
node tools/index-omega-native-ai.cjs --check
node tools/index-omega-native-motions.cjs --check
```

최종 봉인은 기존 20 paired PNG/160개 동작 단계와 별도의 Ai4 PNG/32개 전신 칸을 모두 요구한다. 새 Ai 소스에는 연결된 paired PNG의SHA도 고정하여, Omega가 달라졌는데 예전 접촉 검수 결과를 그대로 쓰지 못하게 한다.

## 고정 소스 인벤토리

아래 20행은 보존한 paired PNG다. 표시 높이는 실제 사용하는 중립 0·7번 기준이며, 최근 네 동작의 Ai 열에는 고해상도 교체·원본 중립 선택을 반영했다. SHA 열은 해당 paired PNG의 해시이며 새 Ai 해시는 다음 표에 별도로 적었다.

| 동작 | paired 그리드 | 실제 아이 중립(px) | 오메가 중립(px) | 분리 alpha | paired SHA 앞 12자리 |
|---|---:|---:|---:|---:|---|
| `feed_offer` | 2×4 | 115.615–115.615 | 222.134–225.836 | >16 | `e0a6e2d7cf13` |
| `feed_toss` | 2×4 | 115.363–115.866 | 223.527–224.471 | >16 | `1d38628327fc` |
| `feed_guard` | 2×4 | 115.365–115.864 | 224.000–224.000 | >16 | `0dfd73afa83f` |
| `feed_tease` | 2×4 | 115.615–115.615 | 223.529–224.469 | >16 | `2ede35d04878` |
| `ai_push` | 2×4 | 115.366–115.863 | 224.000–224.000 | >16 | `62e51e3bd399` |
| `ai_burst` | 2×4 | 114.656–116.559 | 222.009–225.956 | >16 | `2f6d5051a18f` |
| `omega_dodge` | 2×4 | 115.615–115.615 | 224.000–224.000 | >16 | `14a6f271494f` |
| `standoff` | 2×4 | 113.140–117.989 | 223.557–224.441 | >16 | `3e6c7c330cae` |
| `chase` | 2×4 | 115.615–115.615 | 222.493–225.487 | >16 | `cb4aa1c9f692` |
| `chase_reverse` | 2×4 | 114.474–116.734 | 221.548–226.399 | >16 | `7cdd2a675907` |
| `corner_escape` | 4×2 | 115.356–115.873 | 223.329–224.667 | >16 | `e0ae34ce3b26` |
| `leap_evade` | 2×4 | 115.615–115.615 | 223.434–224.563 | >16 | `c8c4a6e7be3c` |
| `scent_ai` | 2×4 | 115.615–115.615 | 224.000–224.000 | >16 | `d6c098256292` |
| `inspect_claw` | 4×2 | 115.615–115.615 | 224.000–224.000 | >16 | `2a3ed741b1ff` |
| `sit_near` | 2×4 | 114.613–116.600 | 221.730–226.225 | >16 | `f7d112118125` |
| `farewell` | 2×4 | 115.387–115.843 | 224.000–224.000 | >16 | `a1800625e041` |
| `ai_float_food` | 4×2 | 115.381–115.848 | 224.000–224.000 | ≥128 | `f9cf092f0bad` |
| `ai_shield` | 2×4 | 115.281–115.947 | 223.607–224.392 | ≥128 | `3fae96fdcc22` |
| `ai_redirect` | 2×4 | 115.244–115.983 | 223.594–224.404 | >16 | `b389f83dc1c5` |
| `splash_duel` | 2×4 | 114.927–116.295 | 223.246–224.749 | ≥128 | `0774086ed0b9` |

| 고해상도 Ai | 생성 중립 원본 높이(px) | 생성 시트 고정 배율 | 원본 중립을 직접 쓰는 단계 | Ai SHA 앞 12자리 |
|---|---:|---:|---|---|
| `chase` | 393/390 | 0.295308564047 | 0, 7 | `00cd6744265b` |
| `leap_evade` | 410/405 | 0.283707113286 | 0, 7 | `a2e2d28cf48e` |
| `feed_offer` | 411/411 | 0.281301703163 | 7 | `a51f8f481473` |
| `feed_tease` | 416/416 | 0.277920673077 | 없음 | `f5d3613f71d5` |

이번 Omega 자료는 **paired20 PNG + 고해상도 Ai4 PNG =24개, 43,277,063바이트**다. 동작 단계는 20×8=160개이며, 새 Ai 원본 32칸도 모두 별도 보존·측정한다. 이 중 5개 표시 단계는 이미 보유한 사용자 원본의 중립 전신을 직접 선택한다. 모든 실제 Ai 중립은 115.615±3px, 모든 Omega 중립은 224±3px다. 기존 20 paired PNG는 고해상도 Ai를 추가하기 전과 바이트가 같다.
