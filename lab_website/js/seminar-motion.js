(() => {
    const canvas = document.getElementById("apparentMotionCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const toggleBtn = document.getElementById("demoToggleBtn");
    const guideBtn = document.getElementById("demoGuideBtn");
    const speedRange = document.getElementById("demoSpeedRange");
    const speedValue = document.getElementById("demoSpeedValue");
    const statusText = document.getElementById("demoStatusText");

    let phase = 0; // 矢印の点灯フェーズ（0 〜 cycleCols - 1）
    let isPlaying = true;
    let showGuide = false;
    let intervalMs = Number(speedRange.value);
    let lastTime = 0;

    const grid = 22;        // ドット同士の縦横間隔
    const dotRadius = 6;    // 黒い点の半径
    const cycleCols = 6;    // 何列ごとに矢印が繰り返されるか（6列周期）

    // 矢印（シェブロン型 > ）を構成する相対座標
    const arrowShape = [
        { dx: 0, dy: -3 },
        { dx: 1, dy: -2 },
        { dx: 2, dy: -1 },
        { dx: 3, dy:  0 },
        { dx: 2, dy:  1 },
        { dx: 1, dy:  2 },
        { dx: 0, dy:  3 }
    ];

    function updateSpeedLabel(ms) {
        if (ms <= 110) {
            speedValue.textContent = "速い（滑らかに流れて見える）";
        } else if (ms <= 220) {
            speedValue.textContent = "標準";
        } else {
            speedValue.textContent = "ゆっくり（1コマずつの点滅が見える）";
        }
    }

    function draw() {
        const w = canvas.width;
        const h = canvas.height;

        // 明るい背景（黒い点がはっきり見える白〜淡いグレー）
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(0, 0, w, h);

        const cols = Math.floor(w / grid);
        const rows = 7; // 縦7行（-3 〜 +3）
        const offsetX = (w - (cols - 1) * grid) / 2;
        const centerY = h / 2;

        for (let c = 0; c < cols; c++) {
            for (let r = -3; r <= 3; r++) {
                const x = offsetX + c * grid;
                const y = centerY + r * grid;

                // 現在のフェーズにおいて、このマス(c, r)が矢印の一部かどうか判定
                const isArrowDot = arrowShape.some(pt => {
                    const targetCol = (phase + pt.dx) % cycleCols;
                    return (c % cycleCols) === targetCol && r === pt.dy;
                });

                // 種明かし枠線ONのときは、全ドットの固定位置を薄い円で表示
                if (showGuide) {
                    ctx.beginPath();
                    ctx.arc(x, y, dotRadius + 2.5, 0, Math.PI * 2);
                    ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }

                // 黒い点（矢印の部分）を描画
                if (isArrowDot) {
                    ctx.beginPath();
                    ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
                    ctx.fillStyle = "#0f172a";
                    ctx.fill();
                }
            }
        }

        if (showGuide) {
            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.fillRect(12, 12, 310, 30);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 12px sans-serif";
            ctx.fillText(`ステップ ${phase + 1} / ${cycleCols}（青い丸の位置で点滅中）`, 22, 31);
        }
    }

    function loop(timestamp) {
        if (isPlaying) {
            if (timestamp - lastTime >= intervalMs) {
                phase = (phase + 1) % cycleCols;
                lastTime = timestamp;
                draw();
            }
        }
        requestAnimationFrame(loop);
    }

    toggleBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        toggleBtn.textContent = isPlaying ? "一時停止" : "再生する";
    });

    guideBtn.addEventListener("click", () => {
        showGuide = !showGuide;
        guideBtn.textContent = showGuide ? "種明かし枠線：ON" : "種明かし枠線：OFF";
        statusText.textContent = showGuide
            ? "青い丸（固定されたLEDのようなマス）が順番に黒く点灯しているだけで、点は移動していません。"
            : "黒い点で構成された矢印が、ずっと右方向へ流れ続けているように見えます。";
        draw();
    });

    speedRange.addEventListener("input", (e) => {
        intervalMs = Number(e.target.value);
        updateSpeedLabel(intervalMs);
    });

    updateSpeedLabel(intervalMs);
    draw();
    requestAnimationFrame(loop);
})();