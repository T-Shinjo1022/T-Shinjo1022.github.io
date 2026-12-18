/* Osa Lab — perspective and size perception demo.
 * 同じ人物画像を異なる距離に配置し、画面上の高さを比較する。
 */
try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');

    const REFERENCE_HEIGHT = 720;
    const stage = document.getElementById('demoStage');
    const hero = document.getElementById('heroScene');

    const makeRenderer = () => {
        const result = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        result.setPixelRatio(1);
        result.outputColorSpace = THREE.SRGBColorSpace;
        result.toneMapping = THREE.ACESFilmicToneMapping;
        result.toneMappingExposure = 1.45;
        return result;
    };

    const renderer = makeRenderer();
    const heroRenderer = makeRenderer();
    stage.prepend(renderer.domElement);
    hero.prepend(heroRenderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb4c6d7);
    scene.fog = new THREE.Fog(0xb4c6d7, 24, 46);

    const emptyScene = new THREE.Scene();
    emptyScene.background = new THREE.Color(0xe5edf8);

    const camera = new THREE.PerspectiveCamera(65, 16 / 9, 0.1, 100);
    const heroCamera = new THREE.PerspectiveCamera(65, 16 / 10, 0.1, 100);
    const CAMERA_HEIGHT = 1.65;
    for (const cam of [camera, heroCamera]) {
        cam.position.set(0, CAMERA_HEIGHT, 0);
        cam.lookAt(0, CAMERA_HEIGHT, -12);
    }

    const mat = (color, roughness = 0.84, metalness = 0) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const floorMat = mat(0xc1c9d0);
    const wallL = mat(0xe3e9ef);
    const wallR = mat(0xe6ebf2);
    const ceilMat = mat(0xf4f7fb);
    const trim = mat(0x879bb1);
    const frame = mat(0x8e9fb0);
    const door = mat(0xb3c3d2);
    const panel = mat(0xd2deea);
    const joint = mat(0x9ba8b7);

    function lighting(target) {
        target.add(new THREE.HemisphereLight(0xffffff, 0x8b9db8, 2.7));
        const key = new THREE.DirectionalLight(0xffffff, 2.0);
        key.position.set(-6, 10, 3);
        target.add(key);
        const fill = new THREE.DirectionalLight(0xb6d5ff, 1.1);
        fill.position.set(5, 4, -17);
        target.add(fill);
    }
    lighting(scene);

    function box(parent, w, h, d, x, y, z, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    const environment = new THREE.Group();
    scene.add(environment);
    const hallW = 7.5;
    const hallH = 3.7;
    const len = 40;
    box(environment, hallW, 0.19, len, 0, -0.12, -len / 2, floorMat);
    box(environment, 0.18, hallH, len, -hallW / 2, hallH / 2, -len / 2, wallL);
    box(environment, 0.18, hallH, len, hallW / 2, hallH / 2, -len / 2, wallR);
    box(environment, hallW, 0.16, len, 0, hallH + 0.08, -len / 2, ceilMat);
    box(environment, hallW, hallH, 0.1, 0, hallH / 2, -len, mat(0xb9c9d8));

    // The grid, doors and ceiling fixtures provide distance cues.
    for (let z = -0.25; z > -len; z -= 1.5) {
        box(environment, hallW, 0.005, 0.014, 0, 0.008, z, joint);
        for (let x = -hallW / 2 + 0.4; x < hallW / 2; x += 1) {
            box(environment, 0.012, 0.004, 1.5, x, 0.01, z - 0.75, joint);
        }
    }
    for (const side of [-1, 1]) {
        box(environment, 0.045, 0.11, len, side * (hallW / 2 - 0.12), 0.09, -len / 2, trim);
        box(environment, 0.04, 0.05, len, side * (hallW / 2 - 0.12), 1.24, -len / 2, trim);
        box(environment, 0.04, 0.05, len, side * (hallW / 2 - 0.12), hallH - 0.31, -len / 2, trim);
        for (let z = -4; z > -len + 2; z -= 5.1) {
            const x = side * (hallW / 2 - 0.145);
            box(environment, 0.038, 2.48, 0.07, x, 1.24, z - 1.08, frame);
            box(environment, 0.038, 2.48, 0.07, x, 1.24, z + 1.08, frame);
            box(environment, 0.038, 0.07, 2.25, x, 2.48, z, frame);
            box(environment, 0.025, 2.34, 2.06, x, 1.19, z, door);
            box(environment, 0.012, 1.5, 1.46, x - side * 0.022, 1.30, z, panel);
            box(environment, 0.1, 0.04, 0.13, x - side * 0.09, 1.08, z - 0.55, mat(0xc4a56f, 0.35, 0.5));
        }
    }
    for (let z = -2; z > -len; z -= 3.7) {
        box(environment, hallW, 0.045, 0.045, 0, hallH - 0.04, z, trim);
        box(environment, 1.8, 0.02, 0.45, 0, hallH - 0.02, z - 0.9,
            new THREE.MeshBasicMaterial({ color: 0xffffff }));
    }

    // 人物画像を読み込み、画像本来の縦横比を保つ。
    const personTexture = await new THREE.TextureLoader().loadAsync(
        new URL('../images/home/objects/person.webp', import.meta.url).href
    );
    personTexture.colorSpace = THREE.SRGBColorSpace;
    const personAspect = personTexture.image.width / personTexture.image.height;

    const faceGeometry = new THREE.PlaneGeometry(1, 1);
    const personMaterial = new THREE.MeshBasicMaterial({
        map: personTexture,
        transparent: true,
        alphaTest: 0.05,
        depthWrite: true,
        toneMapped: false,
        side: THREE.FrontSide
    });

    function makePerson() {
        const group = new THREE.Group();
        group.add(new THREE.Mesh(faceGeometry, personMaterial));
        return group;
    }

    // 既存のドラッグ処理との互換性のため、内部変数名は維持する。
    const blue = makePerson();
    const orange = makePerson();
    scene.add(blue, orange);
    const emptyBlue = blue.clone();
    const emptyOrange = orange.clone();
    emptyScene.add(emptyBlue, emptyOrange);

    const control = {
        near: document.getElementById('nearRange'),
        far: document.getElementById('farRange'),
        px: document.getElementById('pxRange'),
        fov: document.getElementById('fovRange')
    };
    // HTML側の既存ラベルを、人物版の表示に合わせる。
    // output 要素やボタンのIDは変更しない。
    for (const [id, label] of [['nearRange', '手前の人物の距離'], ['farRange', '奥の人物の距離']]) {
        const element = document.querySelector(`label[for="${id}"]`);
        if (element) {
            const textNode = Array.from(element.childNodes).find(node =>
                node.nodeType === Node.TEXT_NODE && node.textContent.trim()
            );
            if (textNode) textNode.textContent = label + ' ';
        }
    }
    const heroBubble = document.querySelector('.floating-bubble');
    if (heroBubble) {
        for (const node of heroBubble.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) {
                node.textContent = node.textContent.replace('どちらの直方体が大きく見える？', 'どちらの人物が大きく見える？');
            }
        }
    }
    const experienceIntro = document.querySelector('#experience .section-head p');
    if (experienceIntro) {
        experienceIntro.textContent = experienceIntro.textContent.replace('2本の直方体', '2人の人物');
    }

    let background = true;
    let match = true;

    // 手前と奥の人物を左右に配置し、足元を床に合わせる。
    const initialPositions = {
        blue: { x: -1.55, bottom: 0 },
        orange: { x: 1.55, bottom: 0 }
    };
    const positions = {
        blue: { ...initialPositions.blue },
        orange: { ...initialPositions.orange }
    };
    const visibleFaces = {};

    function positionFace(face, copy, depth, apparentPx, key, focalPx) {
        const worldHeight = apparentPx * depth / focalPx;
        const worldWidth = worldHeight * personAspect;
        const position = positions[key];
        const horizontalMargin = 0.12;
        const verticalMargin = 0.12;
        // Keep the full face inside the hallway, including while dragging.
        position.x = THREE.MathUtils.clamp(
            position.x,
            -hallW / 2 + worldWidth / 2 + horizontalMargin,
            hallW / 2 - worldWidth / 2 - horizontalMargin
        );
        position.bottom = THREE.MathUtils.clamp(
            position.bottom, 0, Math.max(0, hallH - worldHeight - verticalMargin)
        );
        const centerY = position.bottom + worldHeight / 2;
        for (const group of [face, copy]) {
            group.position.set(position.x, centerY, -depth);
            group.scale.set(worldWidth, worldHeight, 1);
        }
        visibleFaces[key] = { depth, worldHeight, worldWidth, x: position.x, centerY };
    }

    function fitCanvas(targetRenderer, container, cam) {
        const width = Math.max(1, Math.round(container.clientWidth));
        const height = Math.max(1, Math.round(container.clientHeight));
        if (targetRenderer.domElement.width !== width || targetRenderer.domElement.height !== height) {
            targetRenderer.setSize(width, height, false);
        }
        cam.aspect = width / height;
        cam.updateProjectionMatrix();
    }

    function render() {
        fitCanvas(renderer, stage, camera);
        fitCanvas(heroRenderer, hero, heroCamera);
        const nearDistance = Number(control.near.value);
        const farDistance = Number(control.far.value);
        const requestedPx = Number(control.px.value);
        const angle = Number(control.fov.value);
        camera.fov = angle;
        heroCamera.fov = angle;
        camera.updateProjectionMatrix();
        heroCamera.updateProjectionMatrix();

        const canvasHeight = renderer.domElement.height;
        const focalPx = canvasHeight / (2 * Math.tan(THREE.MathUtils.degToRad(angle) / 2));
        const requestedScreenPx = requestedPx * canvasHeight / REFERENCE_HEIGHT;

        // Keep both faces entirely inside the hallway, even at the farthest
        // slider position and the widest FOV. Scaling both together preserves
        // equal apparent heights in the matching mode.
        const margin = 0.12;
        const maxWorldHeight = hallH - margin;
        const largestDepthForHeight = match ? farDistance : nearDistance;
        const maximumScreenPx = maxWorldHeight * focalPx / largestDepthForHeight;
        const actualScreenPx = Math.min(requestedScreenPx, maximumScreenPx);
        const capped = actualScreenPx < requestedScreenPx - 0.01;

        positionFace(blue, emptyBlue, nearDistance, actualScreenPx, 'blue', focalPx);
        const farApparentPx = match ? actualScreenPx : actualScreenPx * nearDistance / farDistance;
        positionFace(orange, emptyOrange, farDistance, farApparentPx, 'orange', focalPx);

        for (const [key, value, suffix, digits] of [
            ['near', nearDistance, ' m', 1],
            ['far', farDistance, ' m', 1],
            ['px', requestedPx, ' px', 0],
            ['fov', angle, '°', 0]
        ]) {
            document.getElementById(key + 'Out').textContent = value.toFixed(digits) + suffix;
        }

        const actualReferencePx = Math.round(actualScreenPx * REFERENCE_HEIGHT / canvasHeight);
        const status = match
            ? `画面上の高さ：両方とも約 ${actualReferencePx} px（1280 × 720基準）`
            : '3D空間で同じ実寸の高さに設定';
        document.getElementById('experimentStatus').textContent = capped
            ? `${status} ※天井を超えないよう自動縮小しています。`
            : status;


        renderer.render(background ? scene : emptyScene, camera);
        heroRenderer.render(scene, heroCamera);
    }

    // 人物をドラッグして移動する。画面上の移動量を距離に応じて実空間の移動量に変換する。
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'default';


    function faceAtPointer(event) {
        const bounds = canvas.getBoundingClientRect();
        const mouseX = event.clientX - bounds.left;
        const mouseY = event.clientY - bounds.top;
        // 手前の人物から判定する。
        for (const key of ['blue', 'orange']) {
            const face = visibleFaces[key];
            if (!face) continue;
            const projected = new THREE.Vector3(face.x, face.centerY, -face.depth).project(camera);
            const centerX = (projected.x + 1) * bounds.width / 2;
            const centerY = (1 - projected.y) * bounds.height / 2;
            const focal = bounds.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
            const width = face.worldWidth * focal / face.depth;
            const height = face.worldHeight * focal / face.depth;
            if (Math.abs(mouseX - centerX) <= width / 2 && Math.abs(mouseY - centerY) <= height / 2) {
                return key;
            }
        }
        return null;
    }

    let drag = null;
    canvas.addEventListener('pointerdown', (event) => {
        const key = faceAtPointer(event);
        if (!key) return;
        drag = {
            key,
            startX: event.clientX,
            startY: event.clientY,
            initialX: positions[key].x,
            initialBottom: positions[key].bottom,
            depth: visibleFaces[key].depth
        };
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = 'grabbing';
        event.preventDefault();
    });
    canvas.addEventListener('pointermove', (event) => {
        if (!drag) {
            canvas.style.cursor = faceAtPointer(event) ? 'grab' : 'default';
            return;
        }
        const rect = canvas.getBoundingClientRect();
        const focal = rect.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
        const pixelsToWorld = drag.depth / focal;
        positions[drag.key].x = drag.initialX + (event.clientX - drag.startX) * pixelsToWorld;
        positions[drag.key].bottom = drag.initialBottom - (event.clientY - drag.startY) * pixelsToWorld;
        render();
        event.preventDefault();
    });
    function stopDragging() {
        drag = null;
        canvas.style.cursor = 'default';
    }
    canvas.addEventListener('pointerup', stopDragging);
    canvas.addEventListener('pointercancel', stopDragging);
    canvas.addEventListener('lostpointercapture', stopDragging);

    Object.values(control).forEach(input => input.addEventListener('input', render));
    function active(button, enabled) {
        button.classList.toggle('active', enabled);
        button.setAttribute('aria-pressed', String(enabled));
    }
    const withBtn = document.getElementById('withBackground');
    const withoutBtn = document.getElementById('withoutBackground');
    withBtn.addEventListener('click', () => {
        background = true;
        active(withBtn, true);
        active(withoutBtn, false);
        render();
    });
    withoutBtn.addEventListener('click', () => {
        background = false;
        active(withBtn, false);
        active(withoutBtn, true);
        render();
    });
    // 手前と奥の人物を同じ9mの距離に移動する
    const sameDistanceBtn = document.getElementById('sameDistance');

    sameDistanceBtn.addEventListener('click', () => {
        control.near.value = 9;
        control.far.value = 9;
    
        render();
    });

    const matchBtn = document.getElementById('toggleMatch');
    matchBtn.addEventListener('click', () => {
        match = !match;
        active(matchBtn, match);
        matchBtn.textContent = match ? '表示高さをそろえる ✓' : '3D空間で同じ高さにする';
        render();
    });
    document.getElementById('resetDemo').addEventListener('click', () => {
        control.near.value = 4;
        control.far.value = 13;
        control.px.value = 130;
        control.fov.value = 65;
        for (const key of ['blue', 'orange']) {
            positions[key].x = initialPositions[key].x;
            positions[key].bottom = initialPositions[key].bottom;
        }
        background = true;
        match = true;
        active(withBtn, true);
        active(withoutBtn, false);
        active(matchBtn, true);
        
        matchBtn.textContent = '表示高さをそろえる ✓';
        render();
    });
    document.getElementById('saveDemo').addEventListener('click', () => {
        render();
        const link = document.createElement('a');
        link.download = 'osa-lab-perspective.png';
        link.href = renderer.domElement.toDataURL('image/png');
        link.click();
    });

    const resizeWatcher = new ResizeObserver(render);
    resizeWatcher.observe(stage);
    resizeWatcher.observe(hero);
    window.addEventListener('resize', render);
    render();
    stage.classList.add('is-loaded');
} catch (error) {
    console.error('3D scene initialization failed:', error);
    const loading = document.getElementById('loading');
    if (loading) loading.textContent = '3Dを表示できません。画像の配置・ネット接続・WebGL対応を確認してください。';
}
