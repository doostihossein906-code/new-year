
const intro = document.getElementById("intro");
const year = document.querySelector(".year");
const scene = document.getElementById("scene");

const snowContainer = document.getElementById("snowContainer");
const snowGround = document.getElementById("snowGround");
const snowPile = document.getElementById("snowPile");

const sizeSlider = document.getElementById("sizeSlider");
const sizeValue = document.getElementById("sizeValue");

const letterOverlay = document.getElementById("letterOverlay");
const letterTitle = document.getElementById("letterTitle");
const letterText = document.getElementById("letterText");


// ==================================
// 1. INTRO
// ==================================

setTimeout(() => {
    year.classList.add("year-text-change");
}, 1000);

setTimeout(() => {
    intro.classList.add("hide");
    scene.classList.add("show");

    startSnow();
    startFireworks();
}, 3500);


// ==================================
// 2. LETTERS
// ==================================

const letters = [
    {
        title: "سال نو مبارک❤️",
        text:"سلام زندگیم سال نو مبارک امیدوارم امسال انقدر برات قشنگ باشه که سختی های سال های پیشو بشوره ببره . امیدوارم به همه ارزوهای قشنگت برسی و چیزی تو دلت نمونه .همین خواستم یه تبریک بگم بهت بوس بهت  ❤️"
    },
    {
        title: "سال نو مبارک❤️",
        text: "سلام مجدد قشنگم این یکی برای تشکر ازته . ممنون که 2026 تحملم کردی و خودتو برای 2027 اماده کن . با اون اتفاقا تو 2026 فکر کنم بهترین و قشنگ ترین اتفاقش برام ورود تو به زندگیم بود . اینو بدون همیشه دوست دارم و عاشقتم اما تو ابراز علاقه خوب نیستم . لیلیلی سال نو مبارکک"
    }
];

document.querySelectorAll(".gift").forEach(gift => {
    gift.addEventListener("click", () => {
        const index = Number(gift.dataset.letter);

        letterTitle.textContent = letters[index].title;
        letterText.textContent = letters[index].text;

        letterOverlay.classList.add("open");
    });
});

document.getElementById("closeLetter").addEventListener("click", () => {
    letterOverlay.classList.remove("open");
});

letterOverlay.addEventListener("click", event => {
    if (event.target === letterOverlay) {
        letterOverlay.classList.remove("open");
    }
});


// ==================================
// 3. FALLING SNOW
// ==================================

function startSnow() {
    setInterval(() => {
        const snow = document.createElement("span");

        snow.className = "snowflake";

        const size = Math.random() * 5 + 3;
        const duration = Math.random() * 5 + 5;

        snow.style.width = size + "px";
        snow.style.height = size + "px";
        snow.style.left = Math.random() * 100 + "%";

        snow.style.setProperty(
            "--drift",
            (Math.random() * 100 - 50) + "px"
        );

        snow.style.animationDuration = duration + "s";

        snowContainer.appendChild(snow);

        setTimeout(() => {
            snow.remove();

            const settled = document.createElement("span");

            settled.style.position = "absolute";
            settled.style.bottom = Math.random() * 25 + "px";
            settled.style.left = Math.random() * 100 + "%";
            settled.style.width = size + "px";
            settled.style.height = size + "px";
            settled.style.borderRadius = "50%";
            settled.style.background = "white";
            settled.style.boxShadow = "0 0 8px white";
            settled.style.pointerEvents = "none";

            snowPile.appendChild(settled);

            if (snowPile.children.length > 180) {
                snowPile.firstElementChild.remove();
            }
        }, duration * 1000);

    }, 120);
}


// ==================================
// 4. ITEM SIZE CONTROL
// ==================================

let selectedItem = null;

const items = document.querySelectorAll(".item");

function selectItem(item) {
    if (selectedItem) {
        selectedItem.classList.remove("selected");
    }

    selectedItem = item;
    selectedItem.classList.add("selected");

    const size = Number(item.dataset.size) || 48;

    sizeSlider.value = size;
    sizeValue.textContent = size + "px";
    sizeSlider.disabled = false;
}

function updateItemSize() {
    if (!selectedItem) return;

    const newSize = Number(sizeSlider.value);

    selectedItem.dataset.size = newSize;

    selectedItem.style.width = newSize + "px";
    selectedItem.style.height = newSize + "px";

    // Emoji items
    if (
        selectedItem.dataset.item === "hat" ||
        selectedItem.dataset.item === "carrot"
    ) {
        selectedItem.style.fontSize = (newSize * 0.75) + "px";
    }

    sizeValue.textContent = newSize + "px";
}

sizeSlider.addEventListener("input", updateItemSize);
sizeSlider.addEventListener("change", updateItemSize);

if (items.length > 0) {
    selectItem(items[0]);
}


// ==================================
// 5. STABLE DRAG SYSTEM
// ==================================

let draggedItem = null;
let activePointerId = null;

let itemOffsetX = 0;
let itemOffsetY = 0;

let movingBall = null;
let growingBall = null;

let ballOffsetX = 0;
let ballOffsetY = 0;

let growTimer = null;


// Get coordinates relative to the snow area
function getGroundPosition(event) {
    const rect = snowGround.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}


// Pointer down: item, snowball or empty snow
snowGround.addEventListener("pointerdown", event => {

    // Ignore other mouse buttons
    if (event.button !== 0) return;

    // 1. ACCESSORY
    const item = event.target.closest(".item");

    if (item) {
        event.preventDefault();

        selectItem(item);

        const itemRect = item.getBoundingClientRect();

        // Remember where the finger grabbed the item
        itemOffsetX =
            event.clientX - (itemRect.left + itemRect.width / 2);

        itemOffsetY =
            event.clientY - (itemRect.top + itemRect.height / 2);

        draggedItem = item;
        activePointerId = event.pointerId;

        // Move item into the game area
        snowGround.appendChild(item);

        item.classList.add("placed", "dragging");

        item.style.position = "absolute";
        item.style.right = "auto";
        item.style.bottom = "auto";
        item.style.transform = "translate(-50%, -50%)";
        item.style.zIndex = "1000";

        moveDraggedItem(event);

        // Capture pointer on the stable parent, not the moved item
        snowGround.setPointerCapture(event.pointerId);

        return;
    }


    // 2. EXISTING SNOWBALL
    const ball = event.target.closest(".snowball-made");

    if (ball) {
        event.preventDefault();

        movingBall = ball;
        activePointerId = event.pointerId;

        const position = getGroundPosition(event);

        ballOffsetX =
            position.x - parseFloat(ball.style.left);

        ballOffsetY =
            position.y - parseFloat(ball.style.top);

        snowGround.setPointerCapture(event.pointerId);

        return;
    }


    // 3. MAKE A NEW SNOWBALL
    event.preventDefault();

    const position = getGroundPosition(event);

    growingBall = document.createElement("div");

    growingBall.className = "snowball-made";

    growingBall.style.left = position.x + "px";
    growingBall.style.top = position.y + "px";

    growingBall.style.width = "12px";
    growingBall.style.height = "12px";

    snowGround.appendChild(growingBall);

    activePointerId = event.pointerId;

    snowGround.setPointerCapture(event.pointerId);

    let size = 12;

    growTimer = setInterval(() => {
        if (!growingBall) return;

        size = Math.min(size + 3, 180);

        growingBall.style.width = size + "px";
        growingBall.style.height = size + "px";
    }, 100);

});


// Move selected accessory
function moveDraggedItem(event) {
    if (!draggedItem) return;

    const position = getGroundPosition(event);

    const x = position.x - itemOffsetX;
    const y = position.y - itemOffsetY;

    // Keep the whole item inside the game area
    const width = draggedItem.offsetWidth;
    const height = draggedItem.offsetHeight;

    const safeX = Math.max(
        width / 2,
        Math.min(snowGround.clientWidth - width / 2, x)
    );

    const safeY = Math.max(
        height / 2,
        Math.min(snowGround.clientHeight - height / 2, y)
    );

    draggedItem.style.left = safeX + "px";
    draggedItem.style.top = safeY + "px";
}


// Pointer move
snowGround.addEventListener("pointermove", event => {

    if (event.pointerId !== activePointerId) return;

    if (draggedItem) {
        event.preventDefault();
        moveDraggedItem(event);
        return;
    }

    if (movingBall) {
        event.preventDefault();

        const position = getGroundPosition(event);

        movingBall.style.left =
            (position.x - ballOffsetX) + "px";

        movingBall.style.top =
            (position.y - ballOffsetY) + "px";
    }

});


// Finish current action
function finishPointer(event) {

    if (event.pointerId !== activePointerId) return;

    if (draggedItem) {
        moveDraggedItem(event);

        draggedItem.classList.remove("dragging");
        draggedItem.style.zIndex = "10";

        draggedItem = null;
    }

    if (growTimer) {
        clearInterval(growTimer);
        growTimer = null;
    }

    growingBall = null;
    movingBall = null;

    activePointerId = null;
}

snowGround.addEventListener("pointerup", finishPointer);
snowGround.addEventListener("pointercancel", finishPointer);


// ==================================
// 6. FIREWORKS
// ==================================

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


function createFirework() {
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * window.innerHeight * 0.45 + 30;

    const colors = [
        "#ffca65",
        "#ff72ba",
        "#9a9dff",
        "#8af2ff",
        "#ffffff"
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 100,
            color
        });
    }
}


function animateFireworks() {
    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    particles = particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.025;
        particle.life--;

        ctx.globalAlpha = particle.life / 100;
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = particle.color;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
        ctx.fill();

        return particle.life > 0;
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    requestAnimationFrame(animateFireworks);
}


function startFireworks() {
    animateFireworks();

    let count = 0;

    const timer = setInterval(() => {
        createFirework();
        count++;

        if (count >= 12) {
            clearInterval(timer);
        }
    }, 650);
}


// ==================================
// 7. PREVENT LONG-PRESS MENU
// ==================================

document.addEventListener("contextmenu", event => {
    if (
        event.target.closest("#snowGround") ||
        event.target.closest(".item")
    ) {
        event.preventDefault();
    }
});

document.addEventListener("selectstart", event => {
    if (event.target.closest("#snowGround")) {
        event.preventDefault();
    }
});
