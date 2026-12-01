# 라온한의원 린다이어트 문진

환자에게 보여주는 린다이어트 프로그램 선택 페이지입니다. 주소는 [https://cornerstone56.github.io/lean-diet-quiz/](https://cornerstone56.github.io/lean-diet-quiz/) 입니다.

화면에 나오는 한글과 가격은 모두 `src/texts.json` 한 파일에 있습니다. 문장이나 가격만 바꿀 때는 이 파일만 고치면 됩니다.

환자 이름, 증상 기록, 연락처 같은 개인정보도 이 저장소에 올리지 마세요. 효과나 완치를 약속하는 말은 넣지 마세요.

## 글·가격만 바꾸기 (GitHub 웹사이트에서)

프로그램을 설치하지 않아도 됩니다.

1. 이 저장소의 `src/texts.json` 파일을 엽니다.
2. 오른쪽 위 연필 아이콘(**Edit this file**)을 누릅니다.
3. 바꾸고 싶은 한글이나 가격만 수정합니다. 콜론(`:`) **왼쪽**의 영문 이름과 중괄호(`{name}` 같은 것)는 그대로 둡니다.
4. 아래 **Commit changes**를 누릅니다. 메시지는 “문구 수정”처럼 짧게 적어도 됩니다.
5. 저장소 **Actions** 탭에서 “Deploy to GitHub Pages”가 초록색이 되면 위 주소의 페이지가 새 문구로 바뀝니다. 브라우저에서 안 바뀌면 새로고침을 한 번 더 누르세요.

### 가격을 넣는 위치

- 스탠다드 구성: `programs.standard.composition`
- 스탠다드 기간별 초진가: `programs.standard.prices` 아래 `4w` / `12w` / `24w`의 `amount` (할인은 `discount`)
- 프리미엄 기간별 초진가: `programs.premium.prices` 아래 `4w` / `12w` / `24w`의 `amount` (할인은 `discount`)
- 라인약침 가격: `lineYakchim.areas` 아래 각 부위의 `once`(1회)와 `pack`(10회)

예시입니다.

```json
"premium": {
  "priceKind": "초진가",
  "prices": {
    "4w": { "label": "4주", "amount": "44만원" },
    "12w": { "label": "12주", "amount": "111만원", "discount": "15%" },
    "24w": { "label": "24주", "amount": "206만원", "discount": "21%" }
  }
}
```

줄바꿈은 `<br>` 또는 `\n` 으로 씁니다. 둘 다 화면에서 줄바꿈으로 보입니다. 쉼표와 따옴표는 JSON 문법입니다. 한글 문장 앞뒤의 `"` 는 지우지 마세요.

## 배포는 자동입니다

`main` 브랜치에 변경이 들어가면 GitHub Actions가 사이트를 만들어 [GitHub Pages](https://cornerstone56.github.io/lean-diet-quiz/)에 올립니다.

### 처음 한 번만 할 일

새 저장소에서는 Pages 배포 주체를 Actions로 바꿔야 주소가 열립니다.

1. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿉니다.
2. **Actions** 탭에서 “Deploy to GitHub Pages”가 실패해 있으면 **Re-run** 으로 다시 실행합니다. 초록색이 되면 됩니다.
3. [https://cornerstone56.github.io/lean-diet-quiz/](https://cornerstone56.github.io/lean-diet-quiz/) 를 열어 시작 화면이 보이는지 확인합니다.

## 개발용 명령

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173/lean-diet-quiz/` 를 엽니다. 배포와 같은 결과물을 만들려면 `npm run build` 입니다. 만든 파일은 `dist/`에 생기며, 이 폴더는 저장소에 올리지 않습니다.
