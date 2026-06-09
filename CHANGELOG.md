# 1.0.0 (2026-06-09)


### Bug Fixes

* **domain:** cover testkit timeout path and fix sandbox isolation ([035e53d](https://github.com/stussysenik/praxis/commit/035e53d2d7f921aacab296a1f3f3f9b5e8a17d58))
* **domain:** support scientific notation in lexer; harden evaluate switch ([9ffbc05](https://github.com/stussysenik/praxis/commit/9ffbc05f28d9e880920cc73ae9435b863fb796cc))
* **state:** clear stale playground results on edit; copy graph specs ([48ae339](https://github.com/stussysenik/praxis/commit/48ae3394c9d44da811a0df1a64db3c6236158ab2))
* **ui:** green lint, gateway error boundary, docs + asset cleanup ([52817a6](https://github.com/stussysenik/praxis/commit/52817a67f291d1fb94270d41738e31ac6d6f6417))
* **ui:** use transient $state prop on quiz choice button ([15522cd](https://github.com/stussysenik/praxis/commit/15522cd7ea29cd4fbba5e8b26c7cc2b03cf499f2))
* **ui:** use transient props so DS props don't leak to the DOM ([bd6bfdf](https://github.com/stussysenik/praxis/commit/bd6bfdf12dfa42f2eabec66719e7c202423b3b67))


### Features

* **backend:** Scala Play thin JSON API + frontend Play gateway adapter ([4cc7205](https://github.com/stussysenik/praxis/commit/4cc7205474133f9b33fb8d5f99b79d6074ad650e))
* **data:** seed Rendering Path lesson + in-memory gateways ([13882dc](https://github.com/stussysenik/praxis/commit/13882dce0970b29d94205bab8f7c6d1ff39b9789))
* **domain:** add lesson + progress type model ([6654bc7](https://github.com/stussysenik/praxis/commit/6654bc73ac107a687f713ad2c36d29e62da211b3))
* **domain:** expression lexer ([ed989de](https://github.com/stussysenik/praxis/commit/ed989deeecadc5d8f6431272a9f6ae21ecba333f))
* **domain:** FSRS-style scheduler with mastery curve ([267c272](https://github.com/stussysenik/praxis/commit/267c27257413cf94c049a78742775b5104ed43a9))
* **domain:** Pratt expression parser + evaluator ([cc3c60b](https://github.com/stussysenik/praxis/commit/cc3c60bf931d764a8a45590401a3629fdc0705bc))
* **domain:** worker-isolated code test runner with timeout ([1409b6f](https://github.com/stussysenik/praxis/commit/1409b6fd5f32c80533c8949a9e10ca4aea97d0aa))
* **state:** event catalog + gateway interfaces ([10aecf3](https://github.com/stussysenik/praxis/commit/10aecf3555911b99fcb352499febb7192d8e6372))
* **state:** graph param machine with clamping ([d8477ca](https://github.com/stussysenik/praxis/commit/d8477ca72a9ab273e7be6bc4d4177373fed65026))
* **state:** mastery + lesson machines ([4ff4d21](https://github.com/stussysenik/praxis/commit/4ff4d215f376f4774c1e96d2bbeb3fa3d6b2918f))
* **state:** playground machine ([4f1f167](https://github.com/stussysenik/praxis/commit/4f1f167e69828bfcf668c061af9b35642a816072))
* **state:** quiz machine ([e3c4fe7](https://github.com/stussysenik/praxis/commit/e3c4fe72073519d7b3243bffc137544378ea585f))
* **ui:** <Graph> with deferred re-plot + safe error handling ([45a7746](https://github.com/stussysenik/praxis/commit/45a774694936f5ca56e329311a7b5309d4135fd5))
* **ui:** <Prose> with safe markdown subset + view tracking ([1cfee19](https://github.com/stussysenik/praxis/commit/1cfee19a458a70ecf5be761e5be360755b3b35eb))
* **ui:** <Quiz> with feedback + no double-submit ([ec0959d](https://github.com/stussysenik/praxis/commit/ec0959ddc0b535ad91453ba3944a7c4b46cd3de8))
* **ui:** LessonRenderer + store + App shell — full lesson runs end to end ([ce62599](https://github.com/stussysenik/praxis/commit/ce625993a09ffd8faee40a0105d3bca399988534))
* **ui:** Mastery primitive ([0ea1876](https://github.com/stussysenik/praxis/commit/0ea1876751fcc3e278f65ddd2e18c5f2295e9cba))
* **ui:** native-CSS token system + UnoCSS + styled-components globals ([045ea96](https://github.com/stussysenik/praxis/commit/045ea9675a1500c48e9471d8666a2d347343b619))
* **ui:** Playground primitive ([faf2d74](https://github.com/stussysenik/praxis/commit/faf2d748945c31f72d6996d8d5a53153a9621aa3))
* **ui:** render markdown callouts in Prose ([8f44c48](https://github.com/stussysenik/praxis/commit/8f44c48be3ce26e17a64969d1eeb2d415831a5f9))
* **ui:** styled-components design-system primitives ([61c10bb](https://github.com/stussysenik/praxis/commit/61c10bb25a5c9bf0f3fdab63764c6e438c34f14f))
