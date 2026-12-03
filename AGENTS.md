# 프로젝트 작업 규칙

코드를 변경하기 전에 이 문서와 기존 파일 및 설정을 확인한다. 작업에 필요한 부분만 수정한다.

1. Vanilla JavaScript와 Vite를 사용한다. HTML, CSS, JavaScript는 각각 분리된 파일에 작성한다.
2. `index.html`과 `vite.config.js` 등 설정 파일은 프로젝트 루트에 둔다. 애플리케이션의 CSS와 JavaScript 파일은 `src`에 둔다.
3. `index.html`에서 JavaScript 진입 파일을 `type="module"`로 연결한다. CSS는 JavaScript 진입 파일에서 `import`하여 Vite 빌드에 포함한다.
4. 외부 JavaScript 라이브러리는 `npm install`로 설치하고 모듈에서 `import`한다. CDN은 사용하지 않는다.
5. Vite의 기본 진입점인 루트의 `index.html`과 기본 빌드 출력 폴더인 `dist`를 사용한다. 작업 후 `npm run build`로 빌드를 확인한다.

## Netlify 배포

GitHub 저장소를 Netlify에 연결한 뒤 아래 값을 사용한다.

- Build command — `npm run build`
- Publish directory — `dist`
