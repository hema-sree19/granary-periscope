// ==========================================
// GRANARY PERISCOPE - G1361
// Two Level Arcade Game
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const grainText = document.getElementById("grain");
const chuteAText = document.getElementById("chuteA");
const chuteBText = document.getElementById("chuteB");
const levelTag = document.getElementById("levelTag");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");

let gameState = "menu";
let level = 1;
let score = 0;
let grain = 0;
let chuteA = 0;
let chuteB = 0;
let frame = 0;

let keys = {};

const player = {
    x: 65,
    y: 425,
    width: 30,
    height: 42,
    speed: 4
};

let prism = {
    x: 450,
    y: 280,
    angle: 0,
    target: 0
};

let sentries = [];
let hoppers = [];
let grainItems = [];

let selectedChute = "A";
let beamActive = false;

const levels = {
    1: {
        target: 0,
        required: 5,
        title: "Tutorial Granary"
    },
    2: {
        target: 90,
        required: 7,
        title: "Master Granary"
    }
};

// ==========================================
// LEVEL SETUP
// ==========================================

function setupLevel() {

    player.x = 65;
    player.y = 425;

    grain = 0;
    chuteA = 0;
    chuteB = 0;

    selectedChute = "A";
    beamActive = false;

    prism.angle = 0;
    prism.target = levels[level].target;

    grainItems = [];

    const total = levels[level].required;

    for (let i = 0; i < total; i++) {
        grainItems.push({
            x: 160 + i * (level === 1 ? 125 : 95),
            y: 385 - (i % 2) * 35,
            collected: false
        });
    }

    sentries = [
        {
            x: 310,
            y: 425,
            min: 270,
            max: 540,
            speed: 2
        },
        {
            x: 680,
            y: 425,
            min: 620,
            max: 820,
            speed: -2
        }
    ];

   hoppers = [
    { x: 390, y: 380, phase: 0 },
    { x: 610, y: 380, phase: 100 }
];

    updateHUD();
}

// ==========================================
// START GAME
// ==========================================

function startGame() {

    score = 0;
    level = 1;

    setupLevel();

    gameState = "playing";
    overlay.classList.add("hidden");
}

// ==========================================
// HUD
// ==========================================

function updateHUD() {

    scoreText.textContent = score;

    grainText.textContent =
        grain + " / " + levels[level].required;

    chuteAText.textContent = chuteA;
    chuteBText.textContent = chuteB;

    levelTag.textContent = "LEVEL " + level;
}

// ==========================================
// BACKGROUND
// ==========================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, 520
    );

    gradient.addColorStop(0, "#30200f");
    gradient.addColorStop(1, "#120e08");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 520);

    // Silo structures

    for (let i = 0; i < 5; i++) {

        let x = i * 190;

        ctx.fillStyle = "#64421c";
        ctx.fillRect(x, 55, 135, 330);

        ctx.fillStyle = "#805526";
        ctx.fillRect(x + 12, 65, 110, 310);

        ctx.fillStyle = "#b17a32";
        ctx.fillRect(x + 15, 80, 8, 275);

        ctx.fillStyle = "#39230f";
        ctx.fillRect(x + 35, 100, 70, 240);

        ctx.strokeStyle = "#d49b48";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 35, 100, 70, 240);
    }

    // Floor

    ctx.fillStyle = "#8a5925";
    ctx.fillRect(0, 470, 900, 50);

    ctx.fillStyle = "#d9a54b";

    for (let i = 0; i < 900; i += 45) {
        ctx.fillRect(i, 470, 22, 4);
    }

    // Decorative lights

    for (let i = 0; i < 5; i++) {

        ctx.fillStyle = "#ffca63";
        ctx.beginPath();
        ctx.arc(70 + i * 185, 35, 5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==========================================
// DRAW PRISM
// ==========================================

function drawPrism() {

    ctx.save();

    ctx.translate(prism.x, prism.y);
    ctx.rotate(prism.angle * Math.PI / 180);

    // Prism glow

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#44eaff";

    ctx.fillStyle = "#48d9ed";

    ctx.beginPath();
    ctx.moveTo(-35, -25);
    ctx.lineTo(35, 0);
    ctx.lineTo(-35, 25);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();

    // Beam

    ctx.save();

    ctx.strokeStyle = beamActive ? "#7fffff" : "#d6a94b";
    ctx.lineWidth = 4;

    ctx.setLineDash([10, 8]);

    ctx.beginPath();
    ctx.moveTo(prism.x, prism.y);

    const angle = prism.angle * Math.PI / 180;

    ctx.lineTo(
        prism.x + Math.cos(angle) * 160,
        prism.y + Math.sin(angle) * 160
    );

    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();

    // Target indicator

    ctx.fillStyle = "#ffc857";
    ctx.font = "bold 14px Arial";
    ctx.fillText("TARGET: " + prism.target + "°", 385, 225);
}

// ==========================================
// PLAYER
// ==========================================

function drawPlayer() {

    ctx.fillStyle = "#ffca69";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Head

    ctx.fillStyle = "#f2c28a";

    ctx.beginPath();
    ctx.arc(
        player.x + 15,
        player.y - 8,
        12,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Helmet

    ctx.fillStyle = "#e58b22";
    ctx.fillRect(player.x + 2, player.y - 20, 26, 7);

    // Legs

    ctx.fillStyle = "#52351c";

    ctx.fillRect(player.x + 4, player.y + 38, 8, 9);
    ctx.fillRect(player.x + 19, player.y + 38, 8, 9);
}

// ==========================================
// GRAIN ITEMS
// ==========================================

function drawGrain() {

    grainItems.forEach(item => {

        if (item.collected) return;

        ctx.fillStyle = "#ffdb58";

        ctx.beginPath();
        ctx.arc(item.x, item.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff2a6";

        ctx.beginPath();
        ctx.arc(item.x - 3, item.y - 3, 3, 0, Math.PI * 2);
        ctx.fill();
    });
}

// ==========================================
// SENTRIES
// ==========================================

function drawSentries() {

    sentries.forEach(s => {

        ctx.fillStyle = "#db4b38";

        ctx.fillRect(s.x, s.y, 35, 42);

        ctx.fillStyle = "#fff";

        ctx.fillRect(s.x + 7, s.y + 10, 7, 7);
        ctx.fillRect(s.x + 22, s.y + 10, 7, 7);

        ctx.fillStyle = "#27120d";

        ctx.fillRect(s.x + 11, s.y + 25, 15, 5);
    });
}

// ==========================================
// AUGER HOPPERS
// ==========================================

function drawHoppers() {

    hoppers.forEach(h => {

        const moving = Math.sin((frame + h.phase) * 0.04);

        const height = 45 + moving * 15;

        ctx.fillStyle = "#a76c29";

        ctx.fillRect(
            h.x,
            h.y + moving * 15,
            55,
            height
        );

        ctx.fillStyle = "#e0a33f";

        ctx.fillRect(
            h.x + 8,
            h.y + moving * 15 + 8,
            39,
            8
        );

        ctx.fillStyle = "#301b0c";

        ctx.fillRect(
            h.x + 15,
            h.y + moving * 15 + 22,
            25,
            12
        );
    });
}

// ==========================================
// OUTPUT CHUTES
// ==========================================

function drawChutes() {

    ctx.fillStyle = "#a86b2b";

    ctx.fillRect(760, 270, 65, 65);
    ctx.fillRect(835, 270, 65, 65);

    ctx.fillStyle = "#ffc857";

    ctx.font = "bold 16px Arial";

    ctx.fillText("A", 785, 310);
    ctx.fillText("B", 860, 310);

    ctx.fillStyle = "#f2d5a0";

    ctx.fillText("EXIT", 810, 245);
}

// ==========================================
// COLLISION
// ==========================================

function collision(a, b) {

    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function movePlayer() {

    if (keys["ArrowLeft"]) {
    player.x -= player.speed;
}

if (keys["ArrowRight"]) {
    player.x += player.speed;
}

    if (keys["ArrowUp"] || keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["ArrowDown"] || keys["s"]) {
        player.y += player.speed;
    }

    player.x = Math.max(0, Math.min(860, player.x));
    player.y = Math.max(70, Math.min(425, player.y));
}

// ==========================================
// ROTATE PRISM
// ==========================================

function rotatePrism(direction) {

    prism.angle += direction * 15;

    if (prism.angle >= 360) prism.angle -= 360;
    if (prism.angle < 0) prism.angle += 360;

    beamActive = false;
}

// ==========================================
// ALIGNMENT CHECK
// ==========================================

function checkAlignment() {

    const difference = Math.abs(
        ((prism.angle - prism.target + 540) % 360) - 180
    );

    return difference <= 8;
}

// ==========================================
// ACTIVATE PERISCOPE
// ==========================================

function activatePrism() {

    if (!checkAlignment()) {
        score = Math.max(0, score - 5);
        updateHUD();
        return;
    }

    beamActive = true;

    score += 25;

    if (selectedChute === "A") {
        chuteA++;
    } else {
        chuteB++;
    }

    updateHUD();

    checkWin();
}

// ==========================================
// COLLECT GRAIN
// ==========================================

function collectGrain() {

    grainItems.forEach(item => {

        if (item.collected) return;

        const dx = player.x + 15 - item.x;
        const dy = player.y + 20 - item.y;

        if (Math.sqrt(dx * dx + dy * dy) < 28) {

            item.collected = true;
            grain++;
            score += 10;

            updateHUD();
            checkWin();
        }
    });
}

// ==========================================
// UPDATE SENTRIES
// ==========================================

function updateSentries() {

    sentries.forEach(s => {

        s.x += s.speed;

        if (s.x >= s.max || s.x <= s.min) {
            s.speed *= -1;
        }

        const sentryBox = {
            x: s.x,
            y: s.y,
            width: 35,
            height: 42
        };

        if (collision(player, sentryBox)) {
            gameOver();
        }
    });
}

// ==========================================
// UPDATE HOPPERS
// ==========================================

function updateHoppers() {

    hoppers.forEach(h => {

        const moving = Math.sin((frame + h.phase) * 0.04);

        if (moving > 0.88) {

           const hopperBox = {
    x: h.x,
    y: h.y - 10,
    width: 55,
    height: 90
};
            if (collision(player, hopperBox)) {
                gameOver();
            }
        }
    });
}

// ==========================================
// LEVEL COMPLETE
// ==========================================

function checkWin() {

    if (grain < levels[level].required) return;

    if (!checkAlignment()) return;

    if (level === 2 && (chuteA < 2 || chuteB < 2)) {
        return;
    }

    if (level === 1) {

        if (chuteA < 1 && chuteB < 1) return;

        gameState = "levelComplete";

        showOverlay(
            "LEVEL 1 COMPLETE!",
            "Excellent work! The tutorial granary is cleared. Get ready for the final challenge.",
            "NEXT LEVEL"
        );

    } else {

        gameState = "win";

        showOverlay(
            "🏆 GRANARY MASTER!",
            "Both stages completed! You successfully balanced the output chutes and cleared the elevator.",
            "PLAY AGAIN"
        );
    }
}

// ==========================================
// GAME OVER
// ==========================================

function gameOver() {

    if (gameState !== "playing") return;

    gameState = "gameover";

    showOverlay(
        "GAME OVER!",
        "A sentry or clogged auger hopper stopped you. Try again!",
        "RESTART"
    );
}

// ==========================================
// OVERLAY
// ==========================================

function showOverlay(title, message, buttonText) {

    overlayTitle.textContent = title;
    overlayText.textContent = message;
    startBtn.textContent = buttonText;

    overlay.classList.remove("hidden");
}

// ==========================================
// KEYBOARD INPUT
// ==========================================

document.addEventListener("keydown", event => {

    keys[event.key] = true;

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "]
        .includes(event.key)
    ) {
        event.preventDefault();
    }

    if (gameState !== "playing") {

        if (event.key.toLowerCase() === "r") {
            startGame();
        }

        return;
    }

    if (event.repeat) return;

    switch (event.key.toLowerCase()) {

        case "a":
            rotatePrism(-1);
            break;

        case "d":
            rotatePrism(1);
            break;

        case "1":
            selectedChute = "A";
            break;

        case "2":
            selectedChute = "B";
            break;

        case " ":
            activatePrism();
            break;
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

// ==========================================
// MOUSE INPUT
// ==========================================

canvas.addEventListener("click", event => {

    if (gameState !== "playing") return;

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) * canvas.width / rect.width;

    const mouseY =
        (event.clientY - rect.top) * canvas.height / rect.height;

    if (
        mouseX >= prism.x - 60 &&
        mouseX <= prism.x + 60 &&
        mouseY >= prism.y - 60 &&
        mouseY <= prism.y + 60
    ) {
        rotatePrism(1);
    }

    if (mouseX >= 760 && mouseX <= 825 && mouseY >= 270 && mouseY <= 335) {
        selectedChute = "A";
    }

    if (mouseX >= 835 && mouseX <= 900 && mouseY >= 270 && mouseY <= 335) {
        selectedChute = "B";
    }
});

// ==========================================
// DRAW SELECTED CHUTE
// ==========================================

function drawSelection() {

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    if (selectedChute === "A") {
        ctx.strokeRect(758, 268, 69, 69);
    } else {
        ctx.strokeRect(833, 268, 69, 69);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";

    ctx.fillText(
        "SELECTED: " + selectedChute,
        760,
        365
    );
}

// ==========================================
// GAME LOOP
// ==========================================

function update() {

    if (gameState !== "playing") return;

    frame++;

    movePlayer();

    updateSentries();
    updateHoppers();

    collectGrain();
}

function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawChutes();
    drawGrain();
    drawHoppers();
    drawSentries();
    drawPrism();
    drawPlayer();
    drawSelection();
}

function gameLoop() {

    update();
    draw();

    requestAnimationFrame(gameLoop);
}

// ==========================================
// LEVEL TRANSITION
// ==========================================

startBtn.addEventListener("click", () => {

    if (gameState === "levelComplete") {

        level = 2;

        setupLevel();

        gameState = "playing";
        overlay.classList.add("hidden");

    } else {

        startGame();
    }
});

// ==========================================
// INITIALIZE
// ==========================================

drawBackground();
draw();

gameLoop();