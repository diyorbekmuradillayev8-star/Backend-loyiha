// State management
let videos = [];
let editId = null;
let currentView = "table";
let currentPage = 1;
let itemsPerPage = 10;
let sortConfig = { field: null, direction: null };
let filterConfig = { search: "", duration: "" };
const API_URL = "api/videos/";

// DOM elements
const form = document.getElementById("videoForm");
const formContainer = document.getElementById("formContainer");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const toggleBtn = document.getElementById("toggleBtn");
let formVisible = true;

// Initialize
fetchVideos();

// API Interactions
async function fetchVideos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Tarmoq xatosi");
        videos = await response.json();
        console.log("Loaded videos:", videos);
        renderVideos();
        document.getElementById("totalCount").textContent = videos.length; // Update total immediately
    } catch (error) {
        console.error("Xatolik:", error);
        showError("successMessage", "Ma'lumotlarni yuklashda xatolik yuz berdi");
    }
}

async function createVideo(videoData) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(videoData),
        });
        if (!response.ok) throw new Error("Qo'shishda xatolik");
        await fetchVideos();
        showSuccess("Video muvaffaqiyatli qo'shildi!");
    } catch (error) {
        console.error("Xatolik:", error);
        alert("Video qo'shishda xatolik yuz berdi");
    }
}

async function updateVideo(videoData) {
    try {
        const response = await fetch(API_URL, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(videoData),
        });
        if (!response.ok) throw new Error("Yangilashda xatolik");
        await fetchVideos(); // Refresh list
        showSuccess("Video muvaffaqiyatli yangilandi!");
    } catch (error) {
        console.error("Xatolik:", error);
        alert("Video yangilashda xatolik yuz berdi");
    }
}

async function removeVideo(id) {
    try {
        const response = await fetch(API_URL, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        });
        if (!response.ok) throw new Error("O'chirishda xatolik");
        await fetchVideos(); // Refresh list
        showSuccess("Video muvaffaqiyatli o'chirildi!");
    } catch (error) {
        console.error("Xatolik:", error);
        alert("Video o'chirishda xatolik yuz berdi");
    }
}

// Form handling
if (form) {
    form.addEventListener("submit", function (e) {
        e.preventDefault();
        handleSubmit();
    });
}

function handleSubmit() {
    const title = document.getElementById("title").value.trim();
    const url = document.getElementById("url").value.trim();
    const duration = parseInt(document.getElementById("duration").value);

    // Clear previous errors
    clearErrors();
    clearSuccess();

    // Validation
    let isValid = true;

    if (!title || title.length < 3) {
        showError("titleError", "Sarlavha kamida 3 ta belgi bo'lishi kerak!");
        markError("title");
        isValid = false;
    } else {
        clearError("title");
    }

    if (!url) {
        showError("urlError", "Video havolasi kiritilishi shart!");
        markError("url");
        isValid = false;
    } else {
        // Basic check
        clearError("url");
    }

    if (!duration || duration < 1 || duration > 9999) {
        showError(
            "durationError",
            "Davomiylik 1 dan 9999 daqiqagacha bo'lishi kerak!"
        );
        markError("duration");
        isValid = false;
    } else {
        clearError("duration");
    }

    if (!isValid) return;

    // Save video
    if (editId === null) {
        // CREATE
        createVideo({ title, url, duration });
    } else {
        // UPDATE
        updateVideo({ id: editId, title, url, duration });
    }

    resetForm();
}

function editVideo(id) {
    // We need to find the video from our local list which is synced with DB
    const video = videos.find((v) => v.id == id); // Loose equality for string/int mismatch
    if (!video) return;

    document.getElementById("title").value = video.title;
    document.getElementById("url").value = video.url;
    document.getElementById("duration").value = video.duration;
    editId = id;

    formTitle.textContent = "Video tahrirlash";
    submitBtn.textContent = "Yangilash";
    toggleBtn.textContent = "Yopish";

    if (!formVisible) {
        formContainer.style.display = "block";
        formVisible = true;
    }

    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    clearErrors();
    clearSuccess();
}

function deleteVideo(id) {
    if (
        confirm(
            "Haqiqatan ham bu videoni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi!"
        )
    ) {
        removeVideo(id);
    }
}

function resetForm() {
    form.reset();
    editId = null;
    formTitle.textContent = "Yangi video qo'shish";
    submitBtn.textContent = "Saqlash";
    clearErrors();
    clearSuccess();
}

function toggleForm() {
    formVisible = !formVisible;
    formContainer.style.display = formVisible ? "block" : "none";
    toggleBtn.textContent = formVisible ? "Yopish" : "Ko'rsatish";
}

// Validation helpers
function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("show");
    }
}

function clearError(fieldId) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + "Error");
    if (input) input.classList.remove("error-input");
    if (errorEl) errorEl.classList.remove("show");
}

function markError(fieldId) {
    const input = document.getElementById(fieldId);
    if (input) input.classList.add("error-input");
}

function clearErrors() {
    document.querySelectorAll(".error-message").forEach((el) => {
        el.classList.remove("show");
    });
    document.querySelectorAll("input").forEach((el) => {
        el.classList.remove("error-input");
    });
}

function showSuccess(message) {
    const successEl = document.getElementById("successMessage");
    if (successEl) {
        successEl.textContent = message;
        successEl.classList.add("show");
        setTimeout(() => {
            successEl.classList.remove("show");
        }, 3000);
    }
}

function clearSuccess() {
    const successEl = document.getElementById("successMessage");
    if (successEl) {
        successEl.classList.remove("show");
    }
}

// Search and filter
function handleSearch() {
    filterConfig.search = document.getElementById("search").value.toLowerCase();
    currentPage = 1;
    renderVideos();
}

function handleFilter() {
    filterConfig.duration = document.getElementById("filterDuration").value;
    currentPage = 1;
    renderVideos();
}

function handleSort() {
    const sortValue = document.getElementById("sortBy").value;
    if (sortValue) {
        const [field, direction] = sortValue.split("-");
        sortConfig.field = field;
        sortConfig.direction = direction;
    } else {
        sortConfig.field = null;
        sortConfig.direction = null;
    }
    renderVideos();
}

function sortTable(field) {
    if (sortConfig.field === field) {
        sortConfig.direction = sortConfig.direction === "asc" ? "desc" : "asc";
    } else {
        sortConfig.field = field;
        sortConfig.direction = "asc";
    }

    // Update select
    const selectValue =
        sortConfig.field && sortConfig.direction
            ? `${sortConfig.field}-${sortConfig.direction}`
            : "";
    document.getElementById("sortBy").value = selectValue;

    renderVideos();
}

// View management
function setView(view) {
    currentView = view;
    document.getElementById("viewTable").classList.remove("active");
    document.getElementById("viewCard").classList.remove("active");
    document.getElementById("viewList").classList.remove("active");

    document.getElementById("videoTable").style.display = "none";
    document.getElementById("cardContainer").style.display = "none";
    document.getElementById("listContainer").style.display = "none";

    if (view === "table") {
        document.getElementById("viewTable").classList.add("active");
        document.getElementById("videoTable").style.display = "table";
    } else if (view === "card") {
        document.getElementById("viewCard").classList.add("active");
        document.getElementById("cardContainer").style.display = "block";
    } else if (view === "list") {
        document.getElementById("viewList").classList.add("active");
        document.getElementById("listContainer").style.display = "block";
    }

    renderVideos();
}

// Data processing
function getFilteredAndSortedVideos() {
    let result = [...videos];

    // Filter by search
    if (filterConfig.search) {
        result = result.filter((v) =>
            v.title.toLowerCase().includes(filterConfig.search)
        );
    }

    // Filter by duration
    if (filterConfig.duration) {
        result = result.filter((v) => {
            const duration = parseInt(v.duration);
            if (filterConfig.duration === "short") return duration < 30;
            if (filterConfig.duration === "medium")
                return duration >= 30 && duration <= 60;
            if (filterConfig.duration === "long") return duration > 60;
            return true;
        });
    }

    // Sort
    if (sortConfig.field && sortConfig.direction) {
        result.sort((a, b) => {
            let aVal = a[sortConfig.field];
            let bVal = b[sortConfig.field];

            if (sortConfig.field === "index") {
                aVal = videos.indexOf(a);
                bVal = videos.indexOf(b);
            }

            if (typeof aVal === "string") {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            } else {
                aVal = parseInt(aVal);
                bVal = parseInt(bVal);
            }

            if (sortConfig.direction === "asc") {
                return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
            } else {
                return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
            }
        });
    }

    return result;
}

// Rendering
function renderVideos() {
    const filtered = getFilteredAndSortedVideos();
    const total = filtered.length;
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginated = filtered.slice(start, end);

    // Update stats
    const totalEl = document.getElementById("totalCount");
    if (totalEl) totalEl.textContent = videos.length;

    const showingEl = document.getElementById("showingCount");
    if (showingEl) showingEl.textContent = `${Math.min(start + 1, total)}-${Math.min(end, total)} / ${total}`;

    // Render based on view
    if (currentView === "table") {
        renderTableView(paginated, start);
    } else if (currentView === "card") {
        renderCardView(paginated);
    } else if (currentView === "list") {
        renderListView(paginated);
    }

    // Render pagination
    renderPagination(total);

    // Update sort indicators
    updateSortIndicators();
}

function renderTableView(videosToRender, startIndex) {
    const tbody = document.getElementById("videoTableBody");
    tbody.innerHTML = "";

    if (videosToRender.length === 0) {
        tbody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          <h3>Hech qanday video topilmadi</h3>
          <p>Yangi video qo'shing yoki qidiruv parametrlarini o'zgartiring</p>
        </td>
      </tr>
    `;
        return;
    }

    videosToRender.forEach((v, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${startIndex + index + 1}</td>
      <td><strong>${escapeHtml(v.title)}</strong></td>
      <td><a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🔗 Link</a></td>
      <td>${v.duration} daqiqa</td>
      <td class="actions">
        <button class="secondary" onclick="editVideo(${v.id})" style="margin-right: 6px; padding: 8px 14px; font-size: 13px;">
          ✏️ Tahrirlash
        </button>
        <button class="danger" onclick="deleteVideo(${v.id})" style="padding: 8px 14px; font-size: 13px;">
          🗑️ O'chirish
        </button>
      </td>
    `;
        tbody.appendChild(tr);
    });
}

function renderCardView(videosToRender) {
    const container = document.getElementById("cardView");
    container.innerHTML = "";

    if (videosToRender.length === 0) {
        container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>Hech qanday video topilmadi</h3>
        <p>Yangi video qo'shing yoki qidiruv parametrlarini o'zgartiring</p>
      </div>
    `;
        return;
    }

    videosToRender.forEach((v) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
      <div class="card-header">
        <div class="card-title">${escapeHtml(v.title)}</div>
      </div>
      <div class="card-body">
        <div class="card-info">
          <span>
            <strong>Havola:</strong>
            <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">Linkni ochish</a>
          </span>
          <span>
            <strong>Davomiylik:</strong>
            <span>${v.duration} daqiqa</span>
          </span>
        </div>
      </div>
      <div class="card-actions">
        <button class="secondary" onclick="editVideo(${v.id})">
          ✏️ Tahrirlash
        </button>
        <button class="danger" onclick="deleteVideo(${v.id})">
          🗑️ O'chirish
        </button>
      </div>
    `;
        container.appendChild(card);
    });
}

function renderListView(videosToRender) {
    const container = document.getElementById("listView");
    container.innerHTML = "";

    if (videosToRender.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <h3>Hech qanday video topilmadi</h3>
        <p>Yangi video qo'shing yoki qidiruv parametrlarini o'zgartiring</p>
      </div>
    `;
        return;
    }

    videosToRender.forEach((v) => {
        const item = document.createElement("div");
        item.className = "list-item";
        item.innerHTML = `
      <div class="list-item-content">
        <div class="list-item-title">${escapeHtml(v.title)}</div>
        <div class="list-item-url">
          <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🔗 ${escapeHtml(v.url)}</a>
        </div>
        <div class="list-item-duration">⏱️ ${v.duration} daqiqa</div>
      </div>
      <div class="list-item-actions">
        <button class="secondary" onclick="editVideo(${v.id})">
          ✏️
        </button>
        <button class="danger" onclick="deleteVideo(${v.id})">
          🗑️
        </button>
      </div>
    `;
        container.appendChild(item);
    });
}

function renderPagination(total) {
    const pagination = document.getElementById("pagination");
    const totalPages = Math.ceil(total / itemsPerPage);

    if (totalPages <= 1) {
        pagination.innerHTML = "";
        return;
    }

    let html = "";

    // Previous button
    html += `
    <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? "disabled" : ""
        }>
      ← Oldingi
    </button>
  `;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (
            i === 1 ||
            i === totalPages ||
            (i >= currentPage - 2 && i <= currentPage + 2)
        ) {
            html += `
        <button 
          onclick="changePage(${i})" 
          class="${i === currentPage ? "active" : ""}"
        >
          ${i}
        </button>
      `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += `<span style="padding: 10px; color: var(--text-soft);">...</span>`;
        }
    }

    // Next button
    html += `
    <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? "disabled" : ""
        }>
      Keyingi →
    </button>
  `;

    pagination.innerHTML = html;
}

function changePage(page) {
    const total = getFilteredAndSortedVideos().length;
    const totalPages = Math.ceil(total / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        renderVideos();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function updateSortIndicators() {
    document.querySelectorAll("th.sortable").forEach((th) => {
        th.classList.remove("sort-asc", "sort-desc");
        const field = th.textContent.trim().toLowerCase();
        let fieldName = "";
        if (field.includes("sarlavha")) fieldName = "title";
        else if (field.includes("davomiylik")) fieldName = "duration";
        else if (field === "#") fieldName = "index";

        if (
            sortConfig.field === fieldName &&
            sortConfig.direction === "asc"
        ) {
            th.classList.add("sort-asc");
        } else if (
            sortConfig.field === fieldName &&
            sortConfig.direction === "desc"
        ) {
            th.classList.add("sort-desc");
        }
    });
}

// Utility
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
