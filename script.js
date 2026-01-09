// SYMBOLY
const symbols = ["🍒", "🍋", "🔔", "💎", "7️⃣"];

// HERNÍ HODNOTY
let credits = 300;
let bet = 20;
let jackpot = 2000;

// UI ELEMENTY
const creditsEl = document.getElementById("credits");
const betEl = document.getElementById("bet");
const jackpotEl = document.getElementById("jackpot");
const resultEl = document.getElementById("result");

// SLOTY 3x3
const slots = [...Array(9)].map((_, i) =>
    document.getElementById("s" + i)
);

// TLAČÍTKA
const spinBtn = document.getElementById("spinBtn");
const betPlus = document.getElementById("betPlus");
const betMinus = document.getElementById("betMinus");

// ZVUKY
const spinSound = document.getElementById("spinSound");
const winSound = document.getElementById("winSound");
const jackpotSound = document.getElementById("jackpotSound");

// JACKPOT VIDEO
const jackpotOverlay = document.getElementById("jackpotOverlay");
const jackpotVideo = document.getElementById("jackpotVideo");

// SÁZKY
betPlus.onclick = () => {
    if (bet + 10 <= credits) bet += 10;
    betEl.textContent = bet;
};

betMinus.onclick = () => {
    if (bet > 10) bet -= 10;
    betEl.textContent = bet;
};

// SPIN
spinBtn.onclick = () => {
    if (credits < bet) {
        resultEl.textContent = "❌ You are poor";
        return;
    }

    credits -= bet;
    jackpot += Math.floor(bet * 0.3);
    updateUI();

    resultEl.textContent = "🎰 ...Spinning... 🎰";
    resultEl.className = "";

    spinSound.currentTime = 0;
    spinSound.play();

    // roztočení všech polí
    slots.forEach(s => s.classList.add("spin"));

    // postupné zastavení sloupců
    stopColumn(0, 800);   // levý
    stopColumn(1, 1400);  // střed
    stopColumn(2, 2000);  // pravý
};

// ZASTAVENÍ SLOUPCE
function stopColumn(col, delay) {
    setTimeout(() => {
        for (let row = 0; row < 3; row++) {
            const index = row * 3 + col;
            const slot = slots[index];
            const sym = symbols[Math.floor(Math.random() * symbols.length)];
            slot.textContent = sym;
            slot.classList.remove("spin");
        }

        // po posledním sloupci
        if (col === 2) {
            spinSound.pause();
            spinSound.currentTime = 0;

            const results = slots.map(s => s.textContent);
            checkWins(results);
        }
    }, delay);
}

// VÝHERní LOGIKA
function checkWins(r) {
    const lines = [
        [0,1,2], [3,4,5], [6,7,8], // horizontální
        [0,3,6], [1,4,7], [2,5,8], // vertikální
        [0,4,8], [2,4,6]          // diagonální
    ];

    let totalWin = 0;
    let jackpotHit = false;

    lines.forEach(line => {
        const [a,b,c] = line;
        if (r[a] === r[b] && r[b] === r[c]) {
            if (r[a] === "7️⃣") {
                totalWin += jackpot;
                jackpot = 1000;
                jackpotHit = true;
            } else {
                totalWin += bet * 5;
            }
        }
    });

    if (totalWin > 0) {
        credits += totalWin;
        resultEl.textContent = `🎉 Win! ${totalWin}`;
        resultEl.className = jackpotHit ? "jackpot" : "win";

        if (jackpotHit) {
            jackpotSound.play();
            playJackpotVideo();
        } else {
            winSound.play();
        }
    } else {
        resultEl.textContent = "😐 You lost";
        resultEl.className = "";
    }

    updateUI();
}

// JACKPOT VIDEO
function playJackpotVideo() {
    jackpotOverlay.style.display = "flex";
    jackpotVideo.currentTime = 0;
    jackpotVideo.play();

    jackpotVideo.onended = () => {
        jackpotOverlay.style.display = "none";
    };
}

// UPDATE UI
function updateUI() {
    creditsEl.textContent = credits;
    betEl.textContent = bet;
    jackpotEl.textContent = jackpot;
}
