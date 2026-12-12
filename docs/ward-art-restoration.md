# 아이·에디 병실 스프라이트 복원 검수

2026-12-12 복원본은 병실에서 사용하는 **PNG 24개, 원화 셀 384개, 활성 프레임 380개**를 포함한다. 각 시트의 첫 셀부터 마지막 행까지 원본과 복원본을 직접 비교했다. 이 문서는 소스와 재생 검증 기록이며 배포 완료를 뜻하지 않는다.

## 범위와 화질 기준

| 구분 | PNG | 검수한 원화 셀 | 활성 프레임 |
| --- | ---: | ---: | ---: |
| 아이 단독 | 7 | 112 | 112 |
| 에디 단독 | 7 | 112 | 108 |
| 두 사람의 상호작용 | 10 | 160 | 160 |
| 합계 | 24 | 384 | 380 |

에디의 `ed_tidy_bed` 4개 셀은 원화·좌표 등록과 검수를 유지하되 재생에서는 기존처럼 비활성이다. 셀 수나 동작 이름을 늘리기 위해 그림을 복제하지 않았다.

피부·머리카락·옷 안의 체크무늬, 얼룩과 불균일한 색면을 정리했다. 첫 에디 시트를 외형 기준으로 삼아 얼굴, 흑발의 형태, 의상, 소품, 접촉 자세와 기존 그림의 스타일을 유지했다. **384개 셀 모두** 마지막 행을 포함해 검수했고, 복원 PNG와 해시가 일치하는 밝은 배경 및 회색·어두운 배경 합성에서도 확인했다. 각 시트의 정확한 파일 해시와 독립적인 시각 검수 결과는 `tools/ward-art-restoration-sources.json`에 기록한다.

기준 이미지는 `assets/companions/ward-eddie-appearance/source/eddie-base-da237f10-e8205233b668.png`이며 그대로 보존한다. 복원 PNG는 모두 원래의 **1254 × 1254** 캔버스를 유지한다. 검수된 PNG를 바이트 그대로 복사하므로 통합 과정에서 이미지 크기를 바꾸거나 반복 압축하지 않는다. 인덱서는 픽셀을 다시 칠하거나 알파를 임계값으로 잘라내지 않는다.

## 좌표·재생·보존 검증

- 기존 PNG, 메타데이터와 관련 도구 **268개 보호 파일**의 SHA-256 및 파일 크기가 유지된다. 소스 기준 커밋은 `d944ed7`, 에디 외형 기준 커밋은 `69e43e2199960c4f954a4c9839217f98d00c09b6`이다.
- 원본 배율, 프레임 순서, 동작 속도, 좌우 방향, 몸·손·발의 절대 기준 좌표가 유지된다. 검수된 가장자리 여유만 최소한으로 확장하며, 기존 전체 영역을 포함하고 절대 신체 좌표를 움직이지 않아야 한다.
- 복원 대상과 해시·기하 정보가 모두 맞을 때 세 병실 매니페스트를 함께 교체한다. 마지막 항목에서 검증이 실패해도 앞쪽 항목만 적용된 상태를 남기지 않는다.
- Omega의 이미지, 페어 매니페스트, 별칭과 배율은 보존한다. 병실과 공유하던 단독 아이의 기본·전환 그림은 복원 전 프로필을 따로 참조하여 Omega 화면까지 바뀌지 않도록 했다. 실제 선택된 이미지 URL과 그리기 좌표를 기본·전환 **28개 프레임**에서 비교한다.

관련 회귀 테스트는 **48/48 통과**했다. 복원 전용 테스트는 전체 목록, 이미지 선택, 절대 좌표와 재생 설정, Omega 보존, 원자적 적용, 보호 파일, 시각 승인 필수 조건 및 매니페스트 재현성을 확인한다.

프로덕션 Canvas 재생기를 VM에서 실행한 검수는 아이 112개·에디 108개·페어 160개를 모두 그렸다. 복원본은 밝은 배경과 회색 배경에서 **760회**, 기준본은 **380회** 그렸으며 실패 항목은 0개였다. 24개 이미지가 모두 로드되었고 세 재생기 상태는 `ready`, 비활성 침구 정리 동작의 선택 결과는 `null`이었다. 이 결과는 Canvas 재생 검수이며 브라우저 자동화 검수와는 별개다.

원본의 절대 기준점과 배율은 같지만, 가장자리 영역 확장 후 기존 정수 배치 반올림으로 생기는 화면 기준점 차이는 최대 **0.853333px**였다. 이 차이를 0으로 보고하거나 이미지의 모든 픽셀이 원본과 동일하다고 주장하지 않는다.

## 검수된 복원 PNG

아래 값은 복원 파일 SHA-256의 앞 12자리다. 전체 해시, 파일 크기, 원본 경로와 기하 검수 해시는 소스 레지스트리에 있다. PNG는 `assets/companions/ward-art-restoration/source/`에서 사용한다.

| 소스 ID | 복원 SHA-256 앞 12자리 |
| --- | --- |
| `one-base-a824880b` | `cb271621ff50` |
| `one-daily_one-6a83dd51` | `89577b5fa98e` |
| `one-daily_three-8ac26cfc` | `ba5764155311` |
| `one-daily_two-8e36e07c` | `68553bd0f3f6` |
| `one-transitions-d22743aa` | `1ace84448a80` |
| `solo-ai-expressions-r11` | `70fb1315f00c` |
| `solo-ai-attention-r12` | `7d167513c6b5` |
| `eddie-base-da237f10` | `d1664a8c6c13` |
| `eddie-daily_two-2dd5e683` | `4be3beae5995` |
| `eddie-daily_one-43ae7bbe` | `e346414e49c4` |
| `eddie-transitions-a9fa6bcc` | `abeeec77e5f1` |
| `eddie-daily_three-fc98ff3d` | `ac574aee1395` |
| `solo-ed-expressions-r13` | `1b7f1b4b7564` |
| `solo-ed-attention-r14` | `71e061ffaf8c` |
| `pair-comfort-hh2` | `1b7074ac2e96` |
| `pair-hands-hh3` | `660d2c628781` |
| `pair-grooming-hh4` | `19632d37ed8d` |
| `pair-clothing-hh5` | `c8a32eea2083` |
| `pair-medical-hh6` | `30c32dd15e42` |
| `pair-care-h7` | `2080dd9b9697` |
| `pair-affection-hfinal1` | `1ca990aae66d` |
| `pair-quiet-h10` | `a074a7ee1839` |
| `pair-sharing-hh9` | `a5a4ddedac5b` |
| `pair-movement-hh8` | `d9dfada3eafb` |

## 재현 명령

저장소 루트에서 실행한다. 첫 명령은 레지스트리와 보호 파일을 검증한 뒤 런타임 매니페스트를 재생성한다. `--check`는 파일을 변경하지 않고 동일성을 검사한다.

```sh
node tools/index-ward-art-restoration.cjs
node tools/index-ward-art-restoration.cjs --check
node --test tests/companion-ward-art-restoration.test.cjs \
  tests/companion-ward-original-player.test.cjs \
  tests/companion-ward-sprite-player.test.cjs \
  tests/companion-omega-sprite-player.test.cjs
```

런타임 파일은 `assets/companion-ward-art-restoration.js`다. 시각 승인과 기하 검증은 별도 조건이며, 좌표 검사만 통과한 이미지를 새 복원본으로 승인하지 않는다.
