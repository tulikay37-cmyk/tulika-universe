/* ==========================================================================
   TULIKA UNIVERSE - PAGE-SPECIFIC INTERACTIVE MODULES
   ========================================================================== */

// Safe storage wrapper to prevent crashes in blocked/private browsing/local file environments
var safeStorage = safeStorage || {
    getItem(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            console.warn("Storage getItem failed:", e);
            return null;
        }
    },
    setItem(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            console.warn("Storage setItem failed:", e);
        }
    }
};

var safeSessionStorage = safeSessionStorage || {
    getItem(key) {
        try {
            return sessionStorage.getItem(key);
        } catch (e) {
            console.warn("SessionStorage getItem failed:", e);
            return null;
        }
    },
    setItem(key, value) {
        try {
            sessionStorage.setItem(key, value);
        } catch (e) {
            console.warn("SessionStorage setItem failed:", e);
        }
    }
};


document.addEventListener("DOMContentLoaded", () => {
    const pageType = document.body.dataset.page;
    
    if (pageType === "gallery") initGalleryPage();
    if (pageType === "music") initMusicPage();
    if (pageType === "dream") initDreamPage();
    if (pageType === "letters") initLettersPage();
    if (pageType === "surprise") initSurprisePage();
    if (pageType === "qr") initQRPage();
    if (pageType === "ai") initAIPage();
    if (pageType === "dashboard") initDashboardPage();
    if (pageType === "vault") initVaultPage();
});

/* ==========================================================================
   PHOTO GALLERY MODULE
   ========================================================================== */
function initGalleryPage() {
    const masonry = document.querySelector(".gallery-masonry");
    const items = document.querySelectorAll(".gallery-item");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const styleToggleBtn = document.getElementById("toggle-polaroid-btn");
    const lightbox = document.getElementById("lightbox-modal");
    const lightboxImg = document.getElementById("lightbox-image");
    const lightboxCaption = document.getElementById("lightbox-caption-text");
    
    let activeImages = Array.from(items);
    let currentImgIndex = 0;
    let slideshowInterval = null;

    // 1. Category Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const category = btn.getAttribute("data-category");
            activeImages = [];
            
            items.forEach(item => {
                const itemCat = item.getAttribute("data-category");
                if (category === "all" || itemCat === category) {
                    item.style.display = "block";
                    activeImages.push(item);
                } else {
                    item.style.display = "none";
                }
            });
        });
    });

    // 2. Polaroid Style Toggle
    styleToggleBtn?.addEventListener("click", () => {
        masonry.classList.toggle("polaroid-style");
        if (masonry.classList.contains("polaroid-style")) {
            styleToggleBtn.innerText = "Switch to Classic Grid";
            // Assign random slight rotation angles for polaroids
            document.querySelectorAll(".gallery-item").forEach(item => {
                const rotation = (Math.random() * 6 - 3).toFixed(1);
                item.style.setProperty("--rotation", `${rotation}deg`);
            });
        } else {
            styleToggleBtn.innerText = "Switch to Polaroid Style";
            document.querySelectorAll(".gallery-item").forEach(item => {
                item.style.removeProperty("--rotation");
            });
        }
    });

    // 3. Lightbox Functions
    const openLightbox = (idx) => {
        currentImgIndex = idx;
        const targetCard = activeImages[currentImgIndex];
        const imgSrc = targetCard.querySelector("img").src;
        const imgCap = targetCard.querySelector(".gallery-item-title").innerText;
        
        lightboxImg.src = imgSrc;
        lightboxCaption.innerText = imgCap;
        lightbox.classList.add("open");
    };

    const closeLightbox = () => {
        lightbox.classList.remove("open");
        stopSlideshow();
    };

    const showNextImg = () => {
        currentImgIndex = (currentImgIndex + 1) % activeImages.length;
        openLightbox(currentImgIndex);
    };

    const showPrevImg = () => {
        currentImgIndex = currentImgIndex - 1;
        if (currentImgIndex < 0) currentImgIndex = activeImages.length - 1;
        openLightbox(currentImgIndex);
    };

    const startSlideshow = () => {
        const playBtn = document.getElementById("lightbox-play");
        if (slideshowInterval) {
            stopSlideshow();
        } else {
            slideshowInterval = setInterval(showNextImg, 2500);
            if (playBtn) playBtn.innerHTML = "⏸ Pause";
        }
    };

    const stopSlideshow = () => {
        const playBtn = document.getElementById("lightbox-play");
        if (slideshowInterval) {
            clearInterval(slideshowInterval);
            slideshowInterval = null;
        }
        if (playBtn) playBtn.innerHTML = "▶ Slideshow";
    };

    // Attach click events on current visible items
    masonry?.addEventListener("click", (e) => {
        const item = e.target.closest(".gallery-item");
        if (!item) return;
        
        const index = activeImages.indexOf(item);
        if (index !== -1) openLightbox(index);
    });

    document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lightbox-next")?.addEventListener("click", showNextImg);
    document.getElementById("lightbox-prev")?.addEventListener("click", showPrevImg);
    document.getElementById("lightbox-play")?.addEventListener("click", startSlideshow);

    // Keyboard controls
    window.addEventListener("keydown", (e) => {
        if (!lightbox.classList.contains("open")) return;
        if (e.key === "ArrowRight") showNextImg();
        if (e.key === "ArrowLeft") showPrevImg();
        if (e.key === "Escape") closeLightbox();
    });
}

/* ==========================================================================
   MUSIC ROOM MODULE
   ========================================================================== */
function initMusicPage() {
    const trackItemsContainer = document.getElementById("playlist-tracks");
    const moodBtns = document.querySelectorAll(".filter-btn");

    const renderPlaylist = (mood = "all") => {
        if (!trackItemsContainer) return;
        trackItemsContainer.innerHTML = "";
        
        UNIVERSE_PLAYLIST.forEach((track, index) => {
            // Index 5 is Happy Birthday which we don't display in common lists
            if (index === 5 && safeStorage.getItem("birthday_mode_active") !== "true") return;

            if (mood === "all" || track.mood === mood) {
                const isActive = (window.audioInstance && window.audioInstance.src === track.url) ? "active" : "";
                
                const item = document.createElement("div");
                item.className = `playlist-track-item ${isActive}`;
                item.setAttribute("data-index", index);
                item.innerHTML = `
                    <div class="track-item-info">
                        <div class="track-item-title">${track.title}</div>
                        <div class="track-item-artist">${track.artist}</div>
                    </div>
                    <span class="track-item-duration">Mood: ${track.mood}</span>
                `;
                
                item.addEventListener("click", () => {
                    playTrackAtIndex(index);
                });
                
                trackItemsContainer.appendChild(item);
            }
        });
    };

    // 1. Mood Playlist Filters
    moodBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            moodBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderPlaylist(btn.getAttribute("data-mood"));
        });
    });

    // 2. Highlight playing track helper callback registered globally
    window.onTrackChangedCallback = (index) => {
        document.querySelectorAll(".playlist-track-item").forEach(item => {
            item.classList.remove("active");
            if (parseInt(item.getAttribute("data-index")) === index) {
                item.classList.add("active");
            }
        });
    };

    renderPlaylist();
    runLargeVisualizer();
}

function runLargeVisualizer() {
    const canvas = document.getElementById("large-visualizer");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let circles = [
        { radius: 85, color: "rgba(0, 210, 255, 0.4)", pulseSpeed: 0.05 },
        { radius: 95, color: "rgba(157, 78, 221, 0.3)", pulseSpeed: 0.03 },
        { radius: 105, color: "rgba(255, 94, 151, 0.2)", pulseSpeed: 0.02 }
    ];

    let angle = 0;

    const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        const isPlaying = window.audioInstance && !window.audioInstance.paused;
        angle += isPlaying ? 0.01 : 0.002;

        circles.forEach((circle, i) => {
            ctx.save();
            ctx.beginPath();
            
            // Adjust radius pulse based on music state
            const pulse = isPlaying ? Math.sin(Date.now() * circle.pulseSpeed) * 8 : 0;
            const r = circle.radius + pulse;

            ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
            ctx.strokeStyle = circle.color;
            ctx.lineWidth = 3 - i * 0.5;
            ctx.shadowBlur = 15;
            ctx.shadowColor = circle.color;
            ctx.stroke();
            ctx.restore();
        });

        // Pulsing audio rays
        if (isPlaying) {
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(angle);
            
            const rayCount = 45;
            for (let i = 0; i < rayCount; i++) {
                const rayAngle = (i / rayCount) * Math.PI * 2;
                const len = Math.random() * 25 + 5;
                const rStart = 110;
                
                ctx.beginPath();
                ctx.moveTo(Math.cos(rayAngle) * rStart, Math.sin(rayAngle) * rStart);
                ctx.lineTo(Math.cos(rayAngle) * (rStart + len), Math.sin(rayAngle) * (rStart + len));
                ctx.strokeStyle = `rgba(255, 94, 151, ${Math.random() * 0.6 + 0.4})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
            ctx.restore();
        }

        requestAnimationFrame(draw);
    };
    draw();
}

/* ==========================================================================
   DREAM WORLD MODULE
   ========================================================================== */
const DESTINATIONS = {
    paris: {
        title: "Paris, France",
        image: "images/pic5.jpeg",
        desc: "Strolling along the Seine river under the glittering Eiffel Tower, sharing hot croissants at a quaint French cafe. Our ultimate romantic dream getaway.",
        bucketList: ["Eiffel Tower night kiss", "Visit the Louvre museum", "Sip cafe au lait in Montmartre"]
    },
    switzerland: {
        title: "Interlaken, Switzerland",
        image: "images/pic6.jpeg",
        desc: "Surrounded by snow-capped Alps, cozying up in a wooden chalet next to a roaring fireplace, and taking the scenic train ride up to Jungfraujoch.",
        bucketList: ["Scenic alpine train ride", "Cozy cabin fireplace night", "Paragliding over lakes"]
    },
    bali: {
        title: "Ubud, Bali",
        image: "images/pic7.jpeg",
        desc: "Relaxing in a private infinity pool overlooking lush tropical rice terraces, exploring glowing temples, and watching beautiful ocean sunsets.",
        bucketList: ["Infinity pool sunset floating breakfast", "Visit Sacred Monkey Forest", "Uluwatu Temple fire dance"]
    },
    kashmir: {
        title: "Gulmarg, Kashmir",
        image: "images/pic1.jpeg",
        desc: "Gliding through the peaceful waters of Dal Lake in a wooden Shikara boat, playing in fresh snow, and looking out over flower valleys.",
        bucketList: ["Dal Lake Shikara boat ride", "Gondola ride in Gulmarg", "Stay in a traditional wooden houseboat"]
    },
    goa: {
        title: "Palolem, Goa",
        image: "images/pic3.jpeg",
        desc: "Walking barefoot hand-in-hand along golden beaches, listening to the soothing sound of ocean waves, and enjoying candlelit beachside dinners.",
        bucketList: ["Barefoot sunset beach walk", "Candlelit seafood dinner on sand", "Late night scooty ride"]
    }
};

function initDreamPage() {
    const pins = document.querySelectorAll(".map-pin");
    const detailCard = document.getElementById("destination-detail");

    const loadDestination = (id) => {
        const dest = DESTINATIONS[id];
        if (!dest || !detailCard) return;

        // Render card
        detailCard.innerHTML = `
            <img class="dest-img" src="${dest.image}" alt="${dest.title}">
            <h3 class="dest-title">${dest.title}</h3>
            <p class="dest-desc">${dest.desc}</p>
            <h4 class="bucket-list-title">Bucket List</h4>
            <div id="bucket-list-container"></div>
        `;

        // Render Bucket List checkboxes
        const listContainer = document.getElementById("bucket-list-container");
        dest.bucketList.forEach((item, index) => {
            const key = `bucket_${id}_${index}`;
            const isChecked = safeStorage.getItem(key) === "true";
            
            const checkDiv = document.createElement("div");
            checkDiv.className = `bucket-item ${isChecked ? 'checked' : ''}`;
            checkDiv.innerHTML = `
                <div class="bucket-checkbox">
                    ${isChecked ? '✓' : ''}
                </div>
                <span>${item}</span>
            `;
            
            checkDiv.addEventListener("click", () => {
                const newState = safeStorage.getItem(key) !== "true";
                safeStorage.setItem(key, newState);
                checkDiv.classList.toggle("checked", newState);
                checkDiv.querySelector(".bucket-checkbox").innerHTML = newState ? '✓' : '';
            });

            listContainer?.appendChild(checkDiv);
        });
    };

    pins.forEach(pin => {
        pin.addEventListener("click", () => {
            const destId = pin.getAttribute("data-destination");
            loadDestination(destId);
        });
    });

    // Load first destination as default
    loadDestination("paris");
}

/* ==========================================================================
   FUTURE LETTERS MODULE
   ========================================================================== */
const LETTERS_DATA = {
    happy: {
        title: "Open When You Are Happy",
        text: "My love,\n\nSeeing you happy is the greatest joy of my life. Your smile radiates warmth and lights up my entire universe. Store this happiness, let it wrap you, and remember that my heart beats to your laughter. Never forget that I am here to share every small victory and laugh beside you forever.\n\nLove always,\nJayant"
    },
    sad: {
        title: "Open When You Are Sad",
        text: "Hey sweetie,\n\nI wish I could be there right now to wrap my arms around you and wipe away whatever is troubling you. Take a deep breath. Clouds always pass, and your inner light is too bright to stay hidden. You are strong, you are cherished, and you have me standing by you through every storm. Let me carry some of the weight.\n\nAlways yours,\nJayant"
    },
    birthday: {
        title: "Open On Your Birthday",
        text: "Happy Birthday, Beautiful!\n\nToday the universe celebrates the birth of its most precious star—you. I am so deeply grateful to have you in my life. You make every ordinary day magical. Blow out your candles knowing that you are loved beyond words, today, tomorrow, and through all lifetimes.\n\nHappy Birthday! 🎂💖\nJayant"
    },
    oneyear: {
        title: "Open After One Year",
        text: "Dear Tulika,\n\nLook at how far we have come! One whole year of sharing laughter, creating memories, overcoming obstacles, and growing closer. Every day with you is a new adventure, and my love for you has only multiplied. Thank you for being my constant, my partner, and my dream come true.\n\nHappy Anniversary!\nJayant"
    },
    missme: {
        title: "Open When You Miss Me",
        text: "My dearest,\n\nClose your eyes and put your hand over your heart. Can you feel it beating? That is me, holding you close. Distance is only numbers, and no amount of space can weaken the bond we share. I am thinking of you right this second, counting down the moments until we hold each other again.\n\nSending all my warmth,\nJayant"
    }
};

function initLettersPage() {
    const wrappers = document.querySelectorAll(".envelope-wrapper");
    const reader = document.getElementById("letter-reader-modal");
    const paperTitle = document.getElementById("letter-title");
    const paperText = document.getElementById("letter-text");

    wrappers.forEach(wrap => {
        wrap.addEventListener("click", () => {
            const letterKey = wrap.getAttribute("data-letter");
            const data = LETTERS_DATA[letterKey];
            if (!data || !reader) return;

            // Load content
            paperTitle.innerText = data.title;
            paperText.innerText = "";
            reader.classList.add("open");

            // Typewriter effect
            let i = 0;
            const textToType = data.text;
            
            const type = () => {
                if (i < textToType.length) {
                    paperText.innerText += textToType.charAt(i);
                    i++;
                    setTimeout(type, 20);
                }
            };
            
            // Start typewriter after modal slides open
            setTimeout(type, 400);
        });
    });

    document.getElementById("letter-close")?.addEventListener("click", () => {
        reader.classList.remove("open");
    });
}

/* ==========================================================================
   SURPRISE ROOM MODULE
   ========================================================================== */
const COMPLIMENTS = [
    "Your smile lights up the darkest corners of my universe. 🌟",
    "You have the most beautiful soul I have ever encountered. ✨",
    "Every second spent talking to you feels like a dream come true.",
    "You inspire me to be a better person every single day. 💖",
    "Your voice is my favorite melody in the world. 🎵",
    "You make my heart skip a beat with just a glance.",
    "The world is a much brighter place with you in it.",
    "You are my anchor, my guide, and my absolute favorite person. ⚓",
    "Your laugh is contagious and brings pure joy to my heart. 😊",
    "You are incredibly intelligent, capable, and stunningly gorgeous.",
    "Out of billions of stars, you shine the brightest. 🌌",
    "You're my today and all of my tomorrows. ❤️"
];

function initSurprisePage() {
    const box = document.getElementById("surprise-box-click");
    const textNode = document.getElementById("compliment-text-display");
    const generateBtn = document.getElementById("surprise-generate-btn");

    const getNewCompliment = () => {
        if (!textNode) return;
        
        // Add fade out
        textNode.style.opacity = "0";
        textNode.style.transform = "scale(0.95)";
        
        setTimeout(() => {
            const rand = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
            textNode.innerText = rand;
            textNode.style.opacity = "1";
            textNode.style.transform = "scale(1)";
        }, 300);
    };

    box?.addEventListener("click", () => {
        // Trigger screen burst
        if (typeof gsap !== "undefined") {
            gsap.to(box, { scale: 1.2, rotation: 10, duration: 0.2, yoyo: true, repeat: 1 });
        }
        
        // Trigger fireworks or confetti if Birthday engines loaded
        const canvas = document.getElementById("fireworks-canvas");
        if (canvas) {
            // Already active
        } else {
            // Temporarily trigger fireworks overlay
            const fCanvas = document.createElement("canvas");
            fCanvas.id = "fireworks-canvas";
            fCanvas.style.position = "fixed";
            fCanvas.style.top = 0;
            fCanvas.style.left = 0;
            fCanvas.style.width = "100vw";
            fCanvas.style.height = "100vh";
            fCanvas.style.zIndex = "998";
            fCanvas.style.pointerEvents = "none";
            document.body.appendChild(fCanvas);
            
            runFireworksEngine(fCanvas);
            
            // Display alert banner
            const complBox = document.createElement("div");
            complBox.style.position = "fixed";
            complBox.style.top = "20px";
            complBox.style.left = "50%";
            complBox.style.transform = "translateX(-50%)";
            complBox.style.background = "var(--accent-pink)";
            complBox.style.color = "white";
            complBox.style.padding = "0.8rem 2rem";
            complBox.style.borderRadius = "50px";
            complBox.style.zIndex = "9999";
            complBox.style.boxShadow = "0 5px 15px var(--accent-pink-glow)";
            complBox.innerText = "Surprise burst activated! 💖🎉";
            document.body.appendChild(complBox);
            
            setTimeout(() => {
                complBox.remove();
                fCanvas.remove();
            }, 6000);
        }

        getNewCompliment();
    });

    generateBtn?.addEventListener("click", getNewCompliment);
}

/* ==========================================================================
   QR SECRET SYSTEM MODULE
   ========================================================================== */
const QR_SECRETS = {
    secret1: {
        title: "Secret Video Message Unlocked 🎥",
        body: "Here lies a private recording of our happy memory together. [Simulation: A romantic couple sunset video plays, showing glowing reflections of waves, laughing together in the sea breeze.]",
        video: true
    },
    secret2: {
        title: "Hidden Photo Collection 📸",
        body: "Unlock our exclusive memory pictures! (Click below to browse private snapshots). Here is a collage of smiles, silly faces, coffee outings, and quiet evenings.",
        gallery: true
    },
    secret3: {
        title: "A Hidden Love Note 💌",
        body: "Tulika, you are my dream come true. From the moment we had our first conversation, my life took a beautiful turn. I built this secret universe just to make you smile, to remind you that wherever you go, you are loved, held, and forever written into my cosmos. ❤️"
    }
};

function initQRPage() {
    const catalogItems = document.querySelectorAll(".qr-catalog-item");
    const modal = document.getElementById("secret-unlocked-modal");
    const titleNode = document.getElementById("secret-title");
    const bodyNode = document.getElementById("secret-body");
    const mediaNode = document.getElementById("secret-media-content");
    const scanStatus = document.getElementById("scanner-status-text");

    const openSecret = (key) => {
        const data = QR_SECRETS[key];
        if (!data || !modal) return;

        titleNode.innerText = data.title;
        bodyNode.innerText = data.body;
        mediaNode.innerHTML = "";

        if (data.video) {
            mediaNode.innerHTML = `
                <div class="secret-video-placeholder">
                    <span>▶ Play Secret Video: Memories.mp4</span>
                </div>
            `;
        } else if (data.gallery) {
            mediaNode.innerHTML = `
                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:0.5rem; margin-top:1rem;">
                    <img src="images/pic2.jpeg" style="width:100%; border-radius:6px;">
                    <img src="images/pic4.jpeg" style="width:100%; border-radius:6px;">
                    <img src="images/pic8.jpeg" style="width:100%; border-radius:6px;">
                </div>
            `;
        }

        modal.classList.add("open");
    };

    catalogItems.forEach(item => {
        item.addEventListener("click", () => {
            const key = item.getAttribute("data-secret-key");
            
            if (scanStatus) {
                scanStatus.innerHTML = `<span style="color:var(--accent-pink);">Decoding QR Code...</span>`;
                setTimeout(() => {
                    scanStatus.innerHTML = `<span>Scanner Ready. Scan a QR card.</span>`;
                    openSecret(key);
                }, 1000);
            } else {
                openSecret(key);
            }
        });
    });

    document.getElementById("secret-modal-close")?.addEventListener("click", () => {
        modal.classList.remove("open");
    });
}

/* ==========================================================================
   AI ASSISTANT MODULE
   ========================================================================== */
const CHAT_DICTIONARY = {
    hello: "Greeting star traveler! I am Aura, keeper of Tulika's Universe. How can I brighten your day today?",
    hi: "Hello there! Wishing you a cosmos of happiness. How can I help you explore?",
    love: "Ah, love! The gravity that binds this universe together. Did you know Jayant loves Tulika more than all the atoms in the galaxy?",
    tulika: "Tulika is the glowing center of this galaxy. Elegant, warm, and deeply loved by Jayant.",
    jayant: "Jayant is the creator of this digital universe. He crafted every star and line of code with affection for Tulika.",
    secret: "The secrets of the universe lie in the QR scanner and the Secret Vault. Type 'betu' in the vault to explore them!",
    future: "The future is a bright constellation waiting for you. Together, you will explore Paris, Switzerland, Bali, and more!",
    quote: "Here is a celestial quote: 'In all the universe, there is no heart for me like yours. In all the world, there is no love for you like mine.'",
    compliment: "You are as radiant as a supergiant star and have a heart that warms the cold void of space. 💖",
    birthday: "Happy Birthday! Turn on Birthday Mode (balloon icon in the top header) to trigger magic fireworks!",
    weather: "Affection level: 100%. Weather in the heart is sunny, with soft warm breezes and falling rose petals."
};

function initAIPage() {
    const chatInput = document.getElementById("ai-chat-input");
    const sendBtn = document.getElementById("ai-chat-send");
    const messageContainer = document.getElementById("ai-messages-container");

    const addMessage = (text, sender) => {
        if (!messageContainer) return;
        const msg = document.createElement("div");
        msg.className = `chat-message ${sender}`;
        msg.innerText = text;
        messageContainer.appendChild(msg);
        
        // Scroll to bottom
        messageContainer.scrollTop = messageContainer.scrollHeight;
    };

    const processReply = (userText) => {
        const cleanText = userText.toLowerCase().trim();
        let reply = "I am searching the constellations for an answer, but my starry archives are quiet. Ask me about 'love', 'Tulika', 'Jayant', 'secrets', 'future', or a 'quote'!";

        for (const [keyword, response] of Object.entries(CHAT_DICTIONARY)) {
            if (cleanText.includes(keyword)) {
                reply = response;
                break;
            }
        }

        // Simulate typing delay
        setTimeout(() => {
            addMessage(reply, "assistant");
        }, 600);
    };

    const handleSend = () => {
        const txt = chatInput.value.trim();
        if (!txt) return;
        addMessage(txt, "user");
        chatInput.value = "";
        processReply(txt);
    };

    sendBtn?.addEventListener("click", handleSend);
    chatInput?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") handleSend();
    });
}

/* ==========================================================================
   PERSONAL DASHBOARD MODULE
   ========================================================================== */
function initDashboardPage() {
    // 1. Countdown timers (Anniversary: May 22, 2022)
    const anniversaryDate = new Date("May 22, 2022 00:00:00").getTime();
    
    // Calculate next birthday: January 1st (Birthday: Jan 1, 2005)
    const now = new Date();
    let birthYear = now.getFullYear();
    let birthdayDate = new Date(`January 1, ${birthYear} 00:00:00`).getTime();
    if (now.getTime() > birthdayDate) {
        birthdayDate = new Date(`January 1, ${birthYear + 1} 00:00:00`).getTime();
    }

    const updateTimers = () => {
        const current = Date.now();
        
        // Together time (Count up since anniversary)
        const timeDiff = current - anniversaryDate;
        const togetherDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const togetherHours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const togetherMins = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        
        const daysVal = document.getElementById("together-days");
        const hoursVal = document.getElementById("together-hours");
        const minsVal = document.getElementById("together-mins");

        if (daysVal) daysVal.innerText = togetherDays;
        if (hoursVal) hoursVal.innerText = togetherHours;
        if (minsVal) minsVal.innerText = togetherMins;

        // Birthday Countdown (Count down to birthday)
        const bdayDiff = birthdayDate - current;
        const bdayDays = Math.floor(bdayDiff / (1000 * 60 * 60 * 24));
        const bdayHours = Math.floor((bdayDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const bdayMins = Math.floor((bdayDiff % (1000 * 60 * 60)) / (1000 * 60));

        const bdayDaysVal = document.getElementById("bday-days");
        const bdayHoursVal = document.getElementById("bday-hours");
        const bdayMinsVal = document.getElementById("bday-mins");

        if (bdayDaysVal) bdayDaysVal.innerText = bdayDays;
        if (bdayHoursVal) bdayHoursVal.innerText = bdayHours;
        if (bdayMinsVal) bdayMinsVal.innerText = bdayMins;
    };

    updateTimers();
    setInterval(updateTimers, 60000); // Update once a minute

    // 2. Weather Simulation
    const tempNode = document.getElementById("weather-temp");
    const descNode = document.getElementById("weather-desc");
    if (tempNode && descNode) {
        tempNode.innerText = "75°F";
        descNode.innerText = "Sunny & bright, winds of affection blowing";
    }

    // 3. Save Notes locally
    const notesText = document.getElementById("dashboard-notes");
    if (notesText) {
        notesText.value = safeStorage.getItem("dashboard_notes_content") || "";
        notesText.addEventListener("input", () => {
            safeStorage.setItem("dashboard_notes_content", notesText.value);
        });
    }

    // 4. Heart Calendar Highlight Special Days
    renderCalendar();
}

function renderCalendar() {
    const calendarBody = document.getElementById("calendar-body-render");
    if (!calendarBody) return;

    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.getElementById("calendar-month-year").innerText = `${monthNames[month]} ${year}`;

    // Get first day of the month
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Clear grid of old days
    const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    calendarBody.innerHTML = "";
    dayLabels.forEach(label => {
        const dayName = document.createElement("div");
        dayName.className = "cal-day-name";
        dayName.innerText = label;
        calendarBody.appendChild(dayName);
    });

    // Empty spaces for padding
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "cal-day";
        calendarBody.appendChild(emptyCell);
    }

    const today = date.getDate();

    // Populate calendar cells
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement("div");
        cell.className = "cal-day";
        cell.innerText = day;

        if (day === today) cell.classList.add("today");

        // Highlight custom anniversary days
        // May 22 is Anniversary
        if (month === 4 && day === 22) {
            cell.classList.add("heart-day");
            cell.title = "Anniversary Day! ❤️";
        }
        // January 1 is Birthday
        if (month === 0 && day === 1) {
            cell.classList.add("heart-day");
            cell.title = "Tulika's Birthday! 🎂";
        }
        // Valentine's Day
        if (month === 1 && day === 14) {
            cell.classList.add("heart-day");
            cell.title = "Valentine's Day! 💖";
        }

        calendarBody.appendChild(cell);
    }
}

/* ==========================================================================
   SECRET VAULT MODULE
   ========================================================================== */
function initVaultPage() {
    const authScreen = document.getElementById("vault-auth-screen");
    const vaultContent = document.getElementById("vault-unlocked-screen");
    const pinInput = document.getElementById("vault-pin");
    const unlockBtn = document.getElementById("vault-unlock-trigger");
    const dial = document.getElementById("vault-interactive-dial");

    // Check session storage if unlocked previously
    if (safeSessionStorage.getItem("vault_unlocked") === "true") {
        authScreen.style.display = "none";
        vaultContent.style.display = "block";
    }

    // 1. Password Verification
    const attemptUnlock = () => {
        const code = pinInput.value.trim().toLowerCase();
        if (code === "betu") {
            safeSessionStorage.setItem("vault_unlocked", "true");
            
            // Animation out
            if (typeof gsap !== "undefined") {
                gsap.to(authScreen, {
                    opacity: 0,
                    scale: 0.95,
                    duration: 0.5,
                    onComplete: () => {
                        authScreen.style.display = "none";
                        vaultContent.style.display = "block";
                        vaultContent.style.opacity = 0;
                        gsap.to(vaultContent, { opacity: 1, duration: 0.5 });
                    }
                });
            } else {
                authScreen.style.display = "none";
                vaultContent.style.display = "block";
            }
        } else {
            alert("Incorrect passcode! Hint: Nickname that starts with 'b'.");
            pinInput.value = "";
        }
    };

    unlockBtn?.addEventListener("click", attemptUnlock);
    pinInput?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") attemptUnlock();
    });

    // 2. Interactive Safe Dial rotation
    let isDragging = false;
    let angleStart = 0;
    let currentRotation = 0;

    dial?.addEventListener("mousedown", (e) => {
        isDragging = true;
        const rect = dial.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        angleStart = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        dial.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const rect = dial.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const angleCurrent = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const rotationDiff = (angleCurrent - angleStart) * (180 / Math.PI);
        
        currentRotation += rotationDiff * 0.2; // dampen speed
        dial.style.transform = `rotate(${currentRotation}deg)`;
        
        // Auto fill numeric fields slowly as a fun feedback dial dial
        const ticks = Math.floor(Math.abs(currentRotation) / 36) % 10;
        pinInput.value = (pinInput.value + ticks).substring(0, 8);
    });

    window.addEventListener("mouseup", () => {
        if (isDragging) {
            isDragging = false;
            dial.style.cursor = "grab";
        }
    });

    // 3. Vault Tabs switcher
    const tabBtns = document.querySelectorAll(".vault-tab-btn");
    const panes = document.querySelectorAll(".vault-tab-pane");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            panes.forEach(p => p.classList.remove("active"));

            btn.classList.add("active");
            const targetPane = btn.getAttribute("data-tab");
            document.getElementById(`vault-tab-${targetPane}`)?.classList.add("active");
        });
    });
}
