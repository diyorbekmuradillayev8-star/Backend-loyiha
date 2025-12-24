// Student View Logic (Read Only)
let videos = [];
const API_URL = "api/videos.php";

// Initialize
fetchVideos();

async function fetchVideos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Tarmoq xatosi");
        videos = await response.json();
        renderVideos();
    } catch (error) {
        console.error("Xatolik:", error);
    }
}

// Rendering
function renderVideos() {
    const container = document.getElementById("videoGrid");
    container.innerHTML = "";

    if (videos.length === 0) {
        container.innerHTML = `<p class="empty-msg">Hozircha darslar yo'q.</p>`;
        return;
    }

    videos.forEach((v) => {
        const card = document.createElement("div");
        card.className = "video-card";

        // Extract video ID for thumbnail if possible (simple heuristic)
        let thumbnail = "https://via.placeholder.com/640x360.png?text=Video+Dars";
        if (v.url.includes("youtube.com/watch?v=")) {
            const videoId = v.url.split("v=")[1].split("&")[0];
            thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        }

        card.innerHTML = `
      <div class="video-thumb">
        <img src="${thumbnail}" alt="${escapeHtml(v.title)}">
        <span class="duration-badge">${v.duration} min</span>
      </div>
      <div class="video-content">
        <h3 class="video-title">${escapeHtml(v.title)}</h3>
        <a href="${escapeHtml(v.url)}" target="_blank" class="watch-btn">Darsni ko'rish</a>
      </div>
    `;
        container.appendChild(card);
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
