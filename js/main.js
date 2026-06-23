/* ==========================================================================
   TULIKA UNIVERSE - GLOBAL APPLICATION CONTROLLER
   ========================================================================== */

// Global Developer Error Catcher
window.onerror = function (message, source, lineno, colno, error) {
    const errDiv = document.createElement("div");
    errDiv.style.position = "fixed";
    errDiv.style.bottom = "20px";
    errDiv.style.left = "20px";
    errDiv.style.background = "rgba(220, 53, 69, 0.95)";
    errDiv.style.color = "white";
    errDiv.style.padding = "15px 25px";
    errDiv.style.borderRadius = "8px";
    errDiv.style.zIndex = "999999";
    errDiv.style.fontSize = "13px";
    errDiv.style.fontFamily = "monospace";
    errDiv.style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
    errDiv.style.border = "1px solid rgba(255,255,255,0.2)";
    errDiv.innerHTML = `<strong>JS Error:</strong> ${message}<br><small style="opacity:0.8;">at ${source}:${lineno}:${colno}</small>`;
    document.body.appendChild(errDiv);
    return false;
};

// Shared Playlist - Featuring Romantic Hindi Songs
const UNIVERSE_PLAYLIST = [
    { title: "Tum Hi Ho", artist: "Arijit Singh", url: "https://archive.org/download/hindinepalisongs/Tum%20Hi%20Ho%20-%20Aashiqui%202.mp3", mood: "romantic" },
    { title: "Kesariya", artist: "Arijit Singh", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", mood: "romantic" },
    { title: "Raatan Lambiyan", artist: "Jubin Nautiyal", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", mood: "romantic" },
    { title: "Pehla Nasha", artist: "Udit Narayan", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", mood: "romantic" },
    { title: "Jeene Laga Hoon", artist: "Atif Aslam", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3", mood: "romantic" },
    { title: "Birthday Melody", artist: "Music Box", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", mood: "romantic" } // Used for Birthday Mode
];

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
    initAppShell();
    initThreeBackground();
    initCursorTrail();
    initPersistentAudio();
    initPageTransitions();
    initBirthdayMode();
    handleLoadingScreen();
});

/* ==========================================================================
   APP SHELL INJECTION (NAV, MENUS, CANVASES)
   ========================================================================== */
function initAppShell() {
    // 1. Inject Transition Overlay
    if (!document.querySelector(".transition-overlay")) {
        const overlay = document.createElement("div");
        overlay.className = "transition-overlay";
        document.body.appendChild(overlay);
    }

    // 2. Inject Background Canvas
    if (!document.getElementById("bg-canvas")) {
        const canvas = document.createElement("canvas");
        canvas.id = "bg-canvas";
        document.body.insertBefore(canvas, document.body.firstChild);
    }

    // 3. Inject Cursor Canvas
    if (!document.getElementById("cursor-canvas")) {
        const canvas = document.createElement("canvas");
        canvas.id = "cursor-canvas";
        document.body.appendChild(canvas);
    }

    // 4. Inject Header Navigation
    if (!document.querySelector(".app-header")) {
        const header = document.createElement("header");
        header.className = "app-header";
        
        // Active page marking
        const currentPath = window.location.pathname.split("/").pop() || "index.html";
        const isCurrent = (page) => currentPath === page ? "active" : "";

        header.innerHTML = `
            <a href="index.html" class="app-logo">TULIKA'S UNIVERSE</a>
            <nav class="nav-links">
                <a href="index.html" class="nav-item ${isCurrent("index.html")}">Home</a>
                <a href="memories.html" class="nav-item ${isCurrent("memories.html")}">Memories</a>
                <a href="gallery.html" class="nav-item ${isCurrent("gallery.html")}">Gallery</a>
                <a href="music.html" class="nav-item ${isCurrent("music.html")}">Music</a>
                <a href="dashboard.html" class="nav-item ${isCurrent("dashboard.html")}">Dashboard</a>
            </nav>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <button class="birthday-toggle-btn" id="header-birthday-btn" title="Toggle Birthday Mode">
                    <svg viewBox="0 0 24 24"><path d="M12 6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2h8V6zm2 2h6V6a3 3 0 0 0-3-3h-2a3 3 0 0 0-3 3v2zm-2 2H4v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V10H12z"/></svg>
                </button>
                <button class="nav-menu-btn" id="universe-menu-trigger">
                    <span>Universe Hub</span>
                </button>
                <button class="menu-burger" id="mobile-burger-trigger">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        `;
        document.body.insertBefore(header, document.body.firstChild);
    }

    // Scroll header styling
    window.addEventListener("scroll", () => {
        const header = document.querySelector(".app-header");
        if (header) {
            if (window.scrollY > 50) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }
        }
    });

    // 5. Inject Floating Controls Hub (Bottom Right)
    if (!document.querySelector(".bottom-controls-hub")) {
        const hub = document.createElement("div");
        hub.className = "bottom-controls-hub";
        hub.innerHTML = `
            <div class="music-widget-bubble" id="music-bubble">
                <svg class="disc-svg" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/></svg>
            </div>
            <button class="hub-trigger-btn" id="hub-galaxy-btn" title="Open Universe Menu">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2a10 10 0 0 0-3.9 19.2 10.4 10.4 0 0 1 1.9-4.8 6.5 6.5 0 0 0 4 0 10.4 10.4 0 0 1 1.9 4.8A10 10 0 0 0 12 2zm5.7 13.9a10 10 0 0 0 1.9-8 10.4 10.4 0 0 1-5 1.4c0 .4 0 .9-.2 1.3a6.5 6.5 0 0 0 1 3.9 10.4 10.4 0 0 1 2.3 1.4zm-11.4 0A10.4 10.4 0 0 1 8.6 12.5a6.5 6.5 0 0 0 1-3.9 10.4 10.4 0 0 1-5-1.4 10 10 0 0 0 1.7 8z"/></svg>
            </button>
        `;
        document.body.appendChild(hub);
    }

    // 6. Inject Fullscreen Universe Overlay Navigation
    if (!document.getElementById("universe-nav-overlay")) {
        const overlay = document.createElement("div");
        overlay.id = "universe-nav-overlay";
        overlay.className = "nav-overlay";
        overlay.innerHTML = `
            <button class="nav-overlay-close" id="overlay-close-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            <h2 class="nav-overlay-title">TULIKA'S DIGITAL UNIVERSE</h2>
            <div class="nav-grid">
                <div class="nav-grid-item" data-href="index.html">
                    <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                    <span>Home</span>
                </div>
                <div class="nav-grid-item" data-href="memories.html">
                    <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    <span>Memories</span>
                </div>
                <div class="nav-grid-item" data-href="timeline.html">
                    <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><circle cx="12" cy="5" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="19" r="3"/></svg>
                    <span>Timeline</span>
                </div>
                <div class="nav-grid-item" data-href="gallery.html">
                    <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <span>Gallery</span>
                </div>
                <div class="nav-grid-item" data-href="music.html">
                    <svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
                    <span>Music Room</span>
                </div>
                <div class="nav-grid-item" data-href="social.html">
                    <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                    <span>Social Hub</span>
                </div>
                <div class="nav-grid-item" data-href="dream.html">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                    <span>Dream World</span>
                </div>
                <div class="nav-grid-item" data-href="letters.html">
                    <svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                    <span>Future Letters</span>
                </div>
                <div class="nav-grid-item" data-href="surprise.html">
                    <svg viewBox="0 0 24 24"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>
                    <span>Surprise Room</span>
                </div>
                <div class="nav-grid-item" data-href="qr.html">
                    <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                    <span>QR Secret</span>
                </div>
                <div class="nav-grid-item" data-href="ai.html">
                    <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M12 2v9"></path><path d="M8 5h8"></path></svg>
                    <span>AI Assistant</span>
                </div>
                <div class="nav-grid-item" data-href="dashboard.html">
                    <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
                    <span>Dashboard</span>
                </div>
                <div class="nav-grid-item" data-href="vault.html" style="grid-column: span 2;">
                    <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>
                    <span>Secret Vault</span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    // Toggle menu overlays
    const triggerMenu = () => {
        document.getElementById("universe-nav-overlay").classList.add("open");
    };
    const closeMenu = () => {
        document.getElementById("universe-nav-overlay").classList.remove("open");
    };

    document.getElementById("universe-menu-trigger")?.addEventListener("click", triggerMenu);
    document.getElementById("mobile-burger-trigger")?.addEventListener("click", triggerMenu);
    document.getElementById("hub-galaxy-btn")?.addEventListener("click", triggerMenu);
    document.getElementById("overlay-close-btn")?.addEventListener("click", closeMenu);

    // Grid Navigation click routing
    document.querySelectorAll(".nav-grid-item").forEach(item => {
        item.addEventListener("click", () => {
            const href = item.getAttribute("data-href");
            closeMenu();
            navigateToPage(href);
        });
    });
}

/* ==========================================================================
   THREE.JS STARFIELD BACKGROUND
   ========================================================================== */
let spaceScene, spaceCamera, spaceRenderer, starPoints;
function initThreeBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;

    // Load Three.js library dynamically if not present
    if (typeof THREE === "undefined") return;

    // Scene
    spaceScene = new THREE.Scene();

    // Camera
    spaceCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
    spaceCamera.position.z = 1;

    // Renderer
    spaceRenderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    spaceRenderer.setSize(window.innerWidth, window.innerHeight);
    spaceRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Stars Geometry
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 2000;
    const starPositions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);

    const colorPalette = [
        new THREE.Color(0xff5e97), // pink
        new THREE.Color(0x00d2ff), // blue
        new THREE.Color(0x9d4edd), // purple
        new THREE.Color(0xffffff)  // white
    ];

    for (let i = 0; i < starsCount * 3; i += 3) {
        // Random spherical positions
        starPositions[i] = (Math.random() - 0.5) * 600;
        starPositions[i + 1] = (Math.random() - 0.5) * 600;
        starPositions[i + 2] = (Math.random() - 0.5) * 600;

        // Random colors from palette
        const selectedColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        starColors[i] = selectedColor.r;
        starColors[i + 1] = selectedColor.g;
        starColors[i + 2] = selectedColor.b;
    }

    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starsGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    // Material with transparent soft dots
    const starMaterial = new THREE.PointsMaterial({
        size: 1.8,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });

    // Points Mesh
    starPoints = new THREE.Points(starsGeometry, starMaterial);
    spaceScene.add(starPoints);

    // Mouse movement parallax listeners
    let targetX = 0, targetY = 0;
    window.addEventListener("mousemove", (e) => {
        targetX = (e.clientX - window.innerWidth / 2) * 0.0001;
        targetY = (e.clientY - window.innerHeight / 2) * 0.0001;
    });

    // Animate Loop
    const animate = () => {
        requestAnimationFrame(animate);

        // Rotation
        starPoints.rotation.y += 0.0008;
        starPoints.rotation.x += 0.0004;

        // Mouse Parallax smooth lerp
        spaceCamera.position.x += (targetX - spaceCamera.position.x) * 0.05;
        spaceCamera.position.y += (-targetY - spaceCamera.position.y) * 0.05;
        spaceCamera.lookAt(spaceScene.position);

        spaceRenderer.render(spaceScene, spaceCamera);
    };
    animate();

    // Resize Handler
    window.addEventListener("resize", () => {
        spaceCamera.aspect = window.innerWidth / window.innerHeight;
        spaceCamera.updateProjectionMatrix();
        spaceRenderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* ==========================================================================
   CUSTOM CURSOR PARTICLE TRAIL
   ========================================================================== */
function initCursorTrail() {
    const canvas = document.getElementById("cursor-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let particles = [];
    const maxParticles = 40;

    // Resize canvas
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 5 + 3;
            this.speedX = (Math.random() - 0.5) * 1.5;
            this.speedY = -Math.random() * 1.5 - 0.5;
            this.opacity = 1;
            this.color = Math.random() > 0.4 ? "#ff5e97" : "#e5c060"; // Pink or Gold
            this.isHeart = Math.random() > 0.6;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.size *= 0.96;
            this.opacity -= 0.02;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;

            if (this.isHeart) {
                // Draw heart
                ctx.beginPath();
                const d = this.size * 1.2;
                ctx.moveTo(this.x, this.y + d / 4);
                ctx.quadraticCurveTo(this.x, this.y, this.x - d / 2, this.y);
                ctx.quadraticCurveTo(this.x - d, this.y, this.x - d, this.y + d / 2);
                ctx.quadraticCurveTo(this.x - d, this.y + d, this.x, this.y + d * 1.5);
                ctx.quadraticCurveTo(this.x + d, this.y + d, this.x + d, this.y + d / 2);
                ctx.quadraticCurveTo(this.x + d, this.y, this.x + d / 2, this.y);
                ctx.quadraticCurveTo(this.x, this.y, this.x, this.y + d / 4);
                ctx.fill();
            } else {
                // Draw star/glow dot
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    window.addEventListener("mousemove", (e) => {
        if (particles.length < maxParticles) {
            particles.push(new Particle(e.clientX, e.clientY));
        }
    });

    const animateParticles = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            
            if (particles[i].opacity <= 0 || particles[i].size <= 0.2) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animateParticles);
    };
    animateParticles();
}

/* ==========================================================================
   PERSISTENT AUDIO SYNCHRONIZATION ENGINE
   ========================================================================== */
let globalAudioElement = null;
let currentTrackIndex = 0;

function initPersistentAudio() {
    // Check if Audio Element exists globally, create if not
    if (!window.audioInstance) {
        window.audioInstance = new Audio();
        window.audioInstance.volume = 0.5;
        window.audioInstance.loop = false;
        
        // Sync index and time from localStorage
        let savedIndex = parseInt(safeStorage.getItem("universe_track_index"));
        if (isNaN(savedIndex) || savedIndex < 0 || savedIndex >= UNIVERSE_PLAYLIST.length) {
            savedIndex = 0;
        }
        
        let savedTime = parseFloat(safeStorage.getItem("universe_track_time"));
        if (isNaN(savedTime) || savedTime < 0) {
            savedTime = 0;
        }
        
        const wasPlaying = safeStorage.getItem("universe_audio_playing") === "true";
        
        currentTrackIndex = savedIndex;
        try {
            window.audioInstance.src = UNIVERSE_PLAYLIST[currentTrackIndex].url;
            if (savedTime > 0) {
                window.audioInstance.addEventListener("loadedmetadata", () => {
                    try {
                        window.audioInstance.currentTime = savedTime;
                    } catch(e) {
                        console.warn("Could not seek audio currentTime:", e);
                    }
                }, { once: true });
            }
        } catch(e) {
            console.error("Audio src error:", e);
        }

        // Auto play on user interactions if it was playing previously
        if (wasPlaying) {
            const handleAutoPlay = () => {
                window.audioInstance.play().catch(err => console.log("Awaiting user gesture for audio."));
                window.removeEventListener("click", handleAutoPlay);
                window.removeEventListener("keydown", handleAutoPlay);
            };
            window.addEventListener("click", handleAutoPlay);
            window.addEventListener("keydown", handleAutoPlay);
        }

        // Handle end track -> next track auto advance
        window.audioInstance.addEventListener("ended", () => {
            playNextTrack();
        });
    }

    globalAudioElement = window.audioInstance;

    // Set interval to continuously sync play state & current time in localStorage
    setInterval(() => {
        if (globalAudioElement) {
            safeStorage.setItem("universe_track_time", isNaN(globalAudioElement.currentTime) ? 0 : globalAudioElement.currentTime);
            safeStorage.setItem("universe_audio_playing", !globalAudioElement.paused);
            safeStorage.setItem("universe_track_index", isNaN(currentTrackIndex) ? 0 : currentTrackIndex);
        }
    }, 1000);

    // Initial play state check for bubble rotation
    const bubble = document.getElementById("music-bubble");
    if (bubble && !globalAudioElement.paused) {
        bubble.classList.add("playing");
    }

    // Toggle expand music player panel
    const musicPanel = document.createElement("div");
    musicPanel.id = "music-player-panel";
    musicPanel.className = "music-widget-panel glass-card";
    
    // Inject player panel into page shell
    document.body.appendChild(musicPanel);
    renderMusicPanel();

    bubble?.addEventListener("click", () => {
        musicPanel.classList.toggle("open");
    });
}

function renderMusicPanel() {
    const panel = document.getElementById("music-player-panel");
    if (!panel) return;

    if (isNaN(currentTrackIndex) || currentTrackIndex < 0 || currentTrackIndex >= UNIVERSE_PLAYLIST.length) {
        currentTrackIndex = 0;
    }

    const track = UNIVERSE_PLAYLIST[currentTrackIndex];
    const isPlaying = !globalAudioElement.paused;
    const playIcon = isPlaying 
        ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`
        : `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;

    panel.innerHTML = `
        <div class="panel-header">
            <h3 class="panel-title">NOW PLAYING</h3>
            <button class="control-btn" id="close-panel-btn">✕</button>
        </div>
        <div class="track-info">
            <div class="track-name" id="panel-track-name">${track.title}</div>
            <div class="track-artist" id="panel-track-artist">${track.artist}</div>
        </div>
        <div class="player-controls">
            <button class="control-btn" id="panel-prev-btn">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
            </button>
            <button class="control-btn play-pause-btn" id="panel-play-btn">
                ${playIcon}
            </button>
            <button class="control-btn" id="panel-next-btn">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
            </button>
        </div>
        <div class="player-progress-container">
            <span id="panel-curr-time">0:00</span>
            <div class="player-progress-bar" id="panel-progress-bg">
                <div class="player-progress-fill" id="panel-progress-fill"></div>
            </div>
            <span id="panel-duration">0:00</span>
        </div>
        <div class="volume-control">
            <span style="font-size:0.75rem; color:var(--text-muted);">🔊</span>
            <input type="range" class="volume-slider" id="panel-volume" min="0" max="1" step="0.05" value="${globalAudioElement.volume}">
        </div>
        <canvas id="mini-visualizer-canvas" style="width:100%; height:40px; margin-top:0.8rem;"></canvas>
    `;

    // Event listeners for music control inside panel
    document.getElementById("close-panel-btn")?.addEventListener("click", () => {
        panel.classList.remove("open");
    });

    const playBtn = document.getElementById("panel-play-btn");
    playBtn?.addEventListener("click", () => {
        if (globalAudioElement.paused) {
            globalAudioElement.play();
            playBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
            document.getElementById("music-bubble")?.classList.add("playing");
        } else {
            globalAudioElement.pause();
            playBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
            document.getElementById("music-bubble")?.classList.remove("playing");
        }
    });

    document.getElementById("panel-prev-btn")?.addEventListener("click", () => {
        playPrevTrack();
    });
    document.getElementById("panel-next-btn")?.addEventListener("click", () => {
        playNextTrack();
    });

    // Volume changer
    const volSlider = document.getElementById("panel-volume");
    volSlider?.addEventListener("input", (e) => {
        globalAudioElement.volume = e.target.value;
    });

    // Track progression update helper
    globalAudioElement.addEventListener("timeupdate", updateProgressBar);

    // Progress Bar seeker click
    document.getElementById("panel-progress-bg")?.addEventListener("click", (e) => {
        const bar = document.getElementById("panel-progress-bg");
        const rect = bar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = clickX / rect.width;
        if (globalAudioElement.duration && !isNaN(globalAudioElement.duration)) {
            globalAudioElement.currentTime = percentage * globalAudioElement.duration;
        }
    });

    // Run custom mini panel simulated audio visualizer
    runMiniVisualizer();
}

function updateProgressBar() {
    const fill = document.getElementById("panel-progress-fill");
    const currText = document.getElementById("panel-curr-time");
    const durText = document.getElementById("panel-duration");

    if (!globalAudioElement || !fill) return;

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60).toString().padStart(2, "0");
        return `${mins}:${secs}`;
    };

    let progress = 0;
    if (globalAudioElement.duration && !isNaN(globalAudioElement.duration)) {
        progress = (globalAudioElement.currentTime / globalAudioElement.duration) * 100;
    }
    fill.style.width = `${progress}%`;
    currText.innerText = formatTime(globalAudioElement.currentTime);
    durText.innerText = formatTime(globalAudioElement.duration);
}

function playTrackAtIndex(index) {
    if (isNaN(index) || index < 0 || index >= UNIVERSE_PLAYLIST.length) return;
    currentTrackIndex = index;
    try {
        globalAudioElement.src = UNIVERSE_PLAYLIST[currentTrackIndex].url;
        globalAudioElement.currentTime = 0;
        globalAudioElement.play().catch(() => {});
    } catch(e) {
        console.error("Could not play track index:", index, e);
    }
    
    safeStorage.setItem("universe_track_index", currentTrackIndex);
    renderMusicPanel();
    
    // Update bubble active rotating state
    document.getElementById("music-bubble")?.classList.add("playing");
    
    // Trigger any active callbacks in music.html page if it exists
    if (typeof onTrackChangedCallback === "function") {
        onTrackChangedCallback(currentTrackIndex);
    }
}

function playNextTrack() {
    if (isNaN(currentTrackIndex) || currentTrackIndex < 0 || currentTrackIndex >= UNIVERSE_PLAYLIST.length) {
        currentTrackIndex = 0;
    }
    let nextIndex = (currentTrackIndex + 1) % UNIVERSE_PLAYLIST.length;
    // Skip birthday song in normal shuffle unless Birthday Mode is active
    if (nextIndex === 5 && safeStorage.getItem("birthday_mode_active") !== "true") {
        nextIndex = 0;
    }
    playTrackAtIndex(nextIndex);
}

function playPrevTrack() {
    if (isNaN(currentTrackIndex) || currentTrackIndex < 0 || currentTrackIndex >= UNIVERSE_PLAYLIST.length) {
        currentTrackIndex = 0;
    }
    let prevIndex = currentTrackIndex - 1;
    if (prevIndex < 0) prevIndex = UNIVERSE_PLAYLIST.length - 1;
    if (prevIndex === 5 && safeStorage.getItem("birthday_mode_active") !== "true") {
        prevIndex = 4;
    }
    playTrackAtIndex(prevIndex);
}

function runMiniVisualizer() {
    const canvas = document.getElementById("mini-visualizer-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    let animationFrameId;
    const barsCount = 20;
    const heights = Array(barsCount).fill(2);

    const draw = () => {
        if (!canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const isPlaying = !globalAudioElement.paused;
        
        for (let i = 0; i < barsCount; i++) {
            // Target height based on whether track is playing
            const target = isPlaying ? Math.random() * 25 + 5 : 2;
            heights[i] += (target - heights[i]) * 0.15; // Smooth slide
            
            const w = canvas.width / barsCount - 3;
            const x = i * (w + 3);
            const y = canvas.height - heights[i];

            // Neon cyan to purple gradient
            const grad = ctx.createLinearGradient(x, y, x, canvas.height);
            grad.addColorStop(0, "#00d2ff");
            grad.addColorStop(1, "#9d4edd");

            ctx.fillStyle = grad;
            ctx.fillRect(x, y, w, heights[i]);
        }
        animationFrameId = requestAnimationFrame(draw);
    };
    draw();
}

/* ==========================================================================
   CINEMATIC PAGE TRANSITIONS
   ========================================================================== */
function initPageTransitions() {
    // Intercept clicks on links that are relative/local
    document.body.addEventListener("click", (e) => {
        const link = e.target.closest("a");
        if (link && link.href && link.href.startsWith(window.location.origin)) {
            const targetHref = link.getAttribute("href");
            
            // Skip hash link jumps or blank tabs
            if (targetHref.startsWith("#") || link.target === "_blank") return;

            e.preventDefault();
            navigateToPage(targetHref);
        }
    });
}

function navigateToPage(url) {
    const overlay = document.querySelector(".transition-overlay");
    if (overlay) {
        overlay.classList.add("active");
        setTimeout(() => {
            window.location.href = url;
        }, 500); // Corresponds to CSS transition duration
    } else {
        window.location.href = url;
    }
}

// Handle Loading screen and initial page reveals
function handleLoadingScreen() {
    const overlay = document.querySelector(".transition-overlay");
    const loader = document.getElementById("main-loader");
    
    // Smooth transition overlay removal
    if (overlay) {
        setTimeout(() => {
            overlay.classList.remove("active");
        }, 200);
    }

    if (loader) {
        let progress = 0;
        const progressFill = document.getElementById("loader-progress-fill");
        
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 15) + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                // Hide loader with GSAP if available, otherwise fallback CSS
                setTimeout(() => {
                    if (typeof gsap !== "undefined") {
                        gsap.to(loader, {
                            opacity: 0,
                            duration: 0.8,
                            ease: "power2.out",
                            onComplete: () => {
                                loader.style.visibility = "hidden";
                                // Animate home page entrance
                                animateHomeEntrance();
                            }
                        });
                    } else {
                        loader.style.opacity = "0";
                        setTimeout(() => { loader.style.visibility = "hidden"; }, 800);
                    }
                }, 500);
            }
            if (progressFill) progressFill.style.width = `${progress}%`;
        }, 120);
    }
}

function animateHomeEntrance() {
    if (typeof gsap === "undefined") return;
    
    gsap.from(".hero-subtitle-top", { y: -30, opacity: 0, duration: 1, ease: "back.out(1.7)" });
    gsap.from(".hero-title", { scale: 0.9, opacity: 0, duration: 1.2, delay: 0.3, ease: "power3.out" });
    gsap.from(".hero-subtitle", { opacity: 0, y: 20, duration: 1, delay: 0.6, ease: "power2.out" });
    gsap.from(".hero-cta-anim", { scale: 0.8, opacity: 0, duration: 1, delay: 0.9, ease: "back.out(1.7)" });
}

/* ==========================================================================
   GLOBAL CELEBRATION / BIRTHDAY MODE ENGINE
   ========================================================================== */
let fireworksAnimationId = null;
let balloonsList = [];

function initBirthdayMode() {
    const isBirthdayMode = safeStorage.getItem("birthday_mode_active") === "true";
    
    // Set active class on button
    const btn = document.getElementById("header-birthday-btn");
    if (btn) {
        if (isBirthdayMode) {
            btn.classList.add("active");
            btn.style.boxShadow = "0 0 20px #ff4081";
        }
        btn.addEventListener("click", toggleBirthdayMode);
    }

    if (isBirthdayMode) {
        startBirthdayEffects();
    }
}

function toggleBirthdayMode() {
    const isActive = safeStorage.getItem("birthday_mode_active") === "true";
    
    if (!isActive) {
        // Turn on
        safeStorage.setItem("birthday_mode_active", "true");
        document.getElementById("header-birthday-btn")?.classList.add("active");
        
        // Force play birthday track (Index 5)
        playTrackAtIndex(5);
        
        startBirthdayEffects();
        
        // Show alert overlay
        showBirthdayBanner();
    } else {
        // Turn off
        safeStorage.setItem("birthday_mode_active", "false");
        document.getElementById("header-birthday-btn")?.classList.remove("active");
        stopBirthdayEffects();
        
        // Remove banner if open
        document.getElementById("birthday-congrats-banner")?.remove();
    }
}

function startBirthdayEffects() {
    // 1. Start Fireworks canvas overlay
    if (!document.getElementById("fireworks-canvas")) {
        const canvas = document.createElement("canvas");
        canvas.id = "fireworks-canvas";
        canvas.style.position = "fixed";
        canvas.style.top = 0;
        canvas.style.left = 0;
        canvas.style.width = "100vw";
        canvas.style.height = "100vh";
        canvas.style.zIndex = "998"; // Right behind cursor canvas
        canvas.style.pointerEvents = "none";
        document.body.appendChild(canvas);
        runFireworksEngine(canvas);
    }

    // 2. Start Balloons spawner
    startBalloonsEngine();
}

function stopBirthdayEffects() {
    // 1. Stop Fireworks
    const fCanvas = document.getElementById("fireworks-canvas");
    if (fCanvas) {
        fCanvas.remove();
        cancelAnimationFrame(fireworksAnimationId);
    }

    // 2. Stop Balloons
    const balloonContainer = document.getElementById("balloon-container");
    if (balloonContainer) balloonContainer.remove();
}

function showBirthdayBanner() {
    const banner = document.createElement("div");
    banner.id = "birthday-congrats-banner";
    banner.style.position = "fixed";
    banner.style.top = "50%";
    banner.style.left = "50%";
    banner.style.transform = "translate(-50%, -50%) scale(0.9)";
    banner.style.zIndex = "8000";
    banner.className = "glass-card";
    banner.style.padding = "3rem";
    banner.style.textAlign = "center";
    banner.style.maxWidth = "500px";
    banner.style.width = "90%";
    banner.style.border = "2px solid #ff4081";
    banner.style.boxShadow = "0 20px 60px rgba(255, 64, 129, 0.4)";
    banner.style.transition = "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
    banner.style.opacity = "0";

    banner.innerHTML = `
        <h2 style="font-family:var(--font-accent); font-size:3rem; color:#ff4081; margin-bottom:1rem;">Happy Birthday Tulika!</h2>
        <p style="font-size:1.1rem; line-height:1.6; color:var(--text-main); margin-bottom:2rem;">
            Today the stars align to celebrate you. Welcome to your special birthday universe edition! May your day be as beautiful as you are. 💖
        </p>
        <button class="surprise-action-btn" id="close-bday-banner" style="background:#ff4081; border:none; color:white;">Enter Birthday Universe</button>
    `;

    document.body.appendChild(banner);
    
    // Trigger animations
    setTimeout(() => {
        banner.style.opacity = "1";
        banner.style.transform = "translate(-50%, -50%) scale(1)";
    }, 100);

    document.getElementById("close-bday-banner")?.addEventListener("click", () => {
        banner.style.opacity = "0";
        banner.style.transform = "translate(-50%, -50%) scale(0.9)";
        setTimeout(() => banner.remove(), 500);
    });
}

/* --- FIREWORKS ENGINE --- */
function runFireworksEngine(canvas) {
    const ctx = canvas.getContext("2d");
    let particles = [];

    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    class FireworkParticle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.color = color;
            this.radius = Math.random() * 2 + 1;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.speedX = Math.cos(angle) * speed;
            this.speedY = Math.sin(angle) * speed;
            this.gravity = 0.08;
            this.opacity = 1;
            this.fade = Math.random() * 0.015 + 0.01;
        }
        update() {
            this.speedY += this.gravity;
            this.x += this.speedX;
            this.y += this.speedY;
            this.opacity -= this.fade;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 5;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    const triggerBurst = () => {
        const x = Math.random() * canvas.width;
        const y = Math.random() * (canvas.height * 0.6) + (canvas.height * 0.1);
        const hues = ["#ff4081", "#00d2ff", "#9d4edd", "#ffeb3b", "#4caf50"];
        const color = hues[Math.floor(Math.random() * hues.length)];

        for (let i = 0; i < 60; i++) {
            particles.push(new FireworkParticle(x, y, color));
        }
    };

    let frameCount = 0;
    const animate = () => {
        ctx.fillStyle = "rgba(3, 3, 16, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        frameCount++;
        if (frameCount % 45 === 0) {
            triggerBurst();
        }

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            if (particles[i].opacity <= 0) {
                particles.splice(i, 1);
                i--;
            }
        }
        fireworksAnimationId = requestAnimationFrame(animate);
    };
    animate();
}

/* --- BALLOONS ENGINE --- */
function startBalloonsEngine() {
    let container = document.getElementById("balloon-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "balloon-container";
        container.style.position = "fixed";
        container.style.top = 0;
        container.style.left = 0;
        container.style.width = "100vw";
        container.style.height = "100vh";
        container.style.pointerEvents = "none";
        container.style.zIndex = "997";
        container.style.overflow = "hidden";
        document.body.appendChild(container);
    }

    const spawnBalloon = () => {
        if (safeStorage.getItem("birthday_mode_active") !== "true") return;

        const balloon = document.createElement("div");
        const colors = ["#ff1744", "#d500f9", "#00e5ff", "#ffea00", "#00e676", "#ff9100"];
        const selectedColor = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100;
        const size = Math.random() * 30 + 30; // 30px to 60px
        const duration = Math.random() * 8 + 8; // 8s to 16s

        balloon.style.position = "absolute";
        balloon.style.bottom = `-${size + 20}px`;
        balloon.style.left = `${left}vw`;
        balloon.style.width = `${size}px`;
        balloon.style.height = `${size * 1.3}px`;
        balloon.style.borderRadius = "50% 50% 50% 50% / 40% 40% 60% 60%";
        balloon.style.backgroundColor = selectedColor;
        balloon.style.boxShadow = `inset -5px -5px 10px rgba(0,0,0,0.15), 0 5px 10px rgba(0,0,0,0.2), 0 0 10px ${selectedColor}`;
        balloon.style.opacity = "0.75";
        balloon.style.transition = `transform ${duration}s linear, opacity 1s`;
        
        // String
        const string = document.createElement("div");
        string.style.position = "absolute";
        string.style.bottom = "-12px";
        string.style.left = "50%";
        string.style.width = "1px";
        string.style.height = "15px";
        string.style.backgroundColor = "#aaa";
        balloon.appendChild(string);

        container.appendChild(balloon);

        // Slide animation up
        setTimeout(() => {
            balloon.style.transform = `translateY(-${window.innerHeight + size + 100}px) translateX(${(Math.random() - 0.5) * 100}px)`;
        }, 100);

        // Clean up
        setTimeout(() => {
            balloon.remove();
        }, duration * 1000);
    };

    // Spawn periodically
    setInterval(spawnBalloon, 1200);
}
