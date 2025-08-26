// --- Supabase Configuration ---
// IMPORTANT: Replace with your actual Supabase project URL and anon key
const SUPABASE_URL = "https://xffzwaxumavxiugjdnja.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhmZnp3YXh1bWF2eGl1Z2pkbmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxNTQ5NjIsImV4cCI6MjA3MTczMDk2Mn0.ftqz2Z4lpgsJSOLtO1lVXdr2hEpyTVqPDoJbQ614-M4";

// Use the UMD build that is loaded in `sidepanel.html` as `window.supabase`
let supabaseClient = null;
async function initSupabase() {
  if (
    window &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
  ) {
    supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );
    setStatus("Supabase client initialized");
    return;
  }
  setStatus("Supabase library not loaded (see console)");
  console.error("Supabase UMD not available on window.supabase");
}

// --- DOM Elements (populated on DOMContentLoaded) ---
let commentsList = null;
let commentForm = null;
let commentInput = null;
let statusBanner = null;
let greetingName = null;
let changeNameBtn = null;
let nameModalOverlay = null;
let nameInput = null;
let nameSaveBtn = null;
let nameCancelBtn = null;

// --- Global Variables ---
let currentUrl = null;
let anonName = null;

// --- Startup Log ---
// minimal startup log

function setStatus(msg) {
  try {
    if (statusBanner) statusBanner.textContent = msg;
  } catch (e) {
    console.error("[sidepanel] setStatus failed", e);
  }
}

/**
 * Gets the URL of the currently active tab.
 * @returns {Promise<string>} The URL of the active tab.
 */
async function getCurrentTabUrl() {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    // Return a simplified URL (origin + pathname) to avoid issues with query params/hashes
    return new URL(tab.url).origin + new URL(tab.url).pathname;
  } catch (error) {
    console.error("Could not get current tab URL:", error);
    setStatus("Could not determine current tab URL");
    return null;
  }
}

/**
 * Fetches and renders comments specifically for the current URL.
 */
async function fetchCommentsForCurrentUrl() {
  if (!currentUrl) return; // Don't fetch if we don't have a URL
  if (!supabaseClient) {
    setStatus("Supabase client not initialized");
    if (commentsList)
      commentsList.innerHTML = "<li>Supabase client not initialized.</li>";
    return;
  }

  try {
    const { data: comments, error } = await supabaseClient
      .from("comments")
      .select("*")
      .eq("url", currentUrl) // Filter comments by the 'url' column
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching comments:", error);
      if (commentsList)
        commentsList.innerHTML = "<li>Error loading comments.</li>";
      return;
    }

    if (!comments || comments.length === 0) {
      if (commentsList)
        commentsList.innerHTML =
          "<li>No comments yet. Be the first to comment!</li>";
      return;
    }

    if (commentsList) {
      commentsList.innerHTML = "";
      comments.forEach((c) => renderComment(c, false));
    }
  } catch (err) {
    console.error("Exception while fetching comments:", err);
    if (commentsList)
      commentsList.innerHTML = "<li>Error loading comments.</li>";
  }
}

/**
 * Renders a single comment into the list.
 * @param {object} comment - The comment object from Supabase.
 */
function renderComment(comment, prepend = true) {
  const li = document.createElement("li");
  const date = new Date(comment.created_at).toLocaleString();
  li.id = `comment-${comment.id}`;
  const username = comment.name || comment.username || "Anonymous";
  const initial = username && username[0] ? username[0].toUpperCase() : "A";
  const avatarBg = colorForName(username);
  li.innerHTML = `
    <div class="avatar" style="background:${avatarBg}">${escapeHtml(
    initial
  )}</div>
    <div class="comment-content">
      <p class="comment-text">${escapeHtml(comment.text)}</p>
      <div class="comment-date">${date}</div>
    </div>
    <div class="comment-author">${escapeHtml(username)}</div>
  `;
  if (prepend) commentsList.prepend(li);
  else commentsList.appendChild(li);
}

// small helper to avoid simple injection in rendered comments
function escapeHtml(s) {
  if (!s) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// generate a friendly random anonymous name
function generateAnonName() {
  const num = Math.floor(1000 + Math.random() * 9000); // 4-digit
  return `Guest${num}`;
}

// deterministic color for a name: returns an HSL string
function colorForName(name) {
  if (!name) name = "anon";
  // simple hash
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = name.charCodeAt(i) + ((h << 5) - h);
  }
  const hue = Math.abs(h) % 360;
  // pastel-ish saturation and lightness
  return `hsl(${hue}, 65%, 55%)`;
}

// --- Event Listeners ---

// Handle form submission to add a new comment with the current URL
// Attach form listener after DOM is ready
function attachFormListener() {
  if (!commentForm) return;
  commentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const commentText = commentInput.value.trim();

    if (commentText && currentUrl) {
      if (!supabaseClient) {
        setStatus("Supabase client not initialized");
        return;
      }
      try {
        const payload = { text: commentText, url: currentUrl };
        if (anonName) payload.name = anonName;

        const resp = await supabaseClient.from("comments").insert([payload]);
        if (resp.error) {
          console.error("Error adding comment:", resp.error);
          setStatus(
            `Error adding comment: ${resp.error.message || resp.error}`
          );
        } else {
          commentInput.value = "";
          setStatus("Comment added");
        }
      } catch (err) {
        // Network / unexpected error
        console.error("Exception while adding comment:", err);
        setStatus("Exception while adding comment (see console)");
      }
    }
  });
}

// --- Real-time Subscription ---

/**
 * Sets up a real-time listener for new comments on the current URL.
 */
function subscribeToComments() {
  if (!currentUrl) return;
  if (!supabaseClient) {
    setStatus("Supabase client not initialized");
    return;
  }

  const channelId = `public:comments:url=eq.${currentUrl}`;
  const commentsSubscription = supabaseClient
    .channel(channelId)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "comments",
        filter: `url=eq.${currentUrl}`, // Filter real-time events on the server
      },
      (payload) => {
        renderComment(payload.new);
      }
    )
    .subscribe();
}

// --- Initial Load ---

/**
 * Initializes the side panel by getting the URL and loading the comments.
 */
async function initialize() {
  currentUrl = await getCurrentTabUrl();
  if (currentUrl) {
    try {
      await fetchCommentsForCurrentUrl();
      subscribeToComments();
    } catch (error) {
      console.error("Error during initialization:", error);
      if (commentsList)
        commentsList.innerHTML = "<li>Error loading comments.</li>";
    }
  } else {
    if (commentsList)
      commentsList.innerHTML =
        "<li>Could not determine the current page URL.</li>";
  }
}

// Wait for DOM to be ready before querying elements and starting
document.addEventListener("DOMContentLoaded", async () => {
  commentsList = document.getElementById("comments-list");
  commentForm = document.getElementById("comment-form");
  commentInput = document.getElementById("comment-input");
  statusBanner = document.getElementById("status-banner");
  greetingName = document.getElementById("greeting-name");
  changeNameBtn = document.getElementById("change-name");
  nameModalOverlay = document.getElementById("name-modal-overlay");
  nameInput = document.getElementById("name-input");
  nameSaveBtn = document.getElementById("name-save");
  nameCancelBtn = document.getElementById("name-cancel");
  setStatus("DOM ready");
  attachFormListener();

  // load or prompt for anonymous name stored in chrome.storage.local
  try {
    chrome.storage.local.get(["anonName"], (items) => {
      if (items && items.anonName) {
        anonName = items.anonName;
        if (greetingName) greetingName.textContent = anonName;
      } else {
        // Auto-assign a random anonymous name on first run
        anonName = generateAnonName();
        try {
          chrome.storage.local.set({ anonName });
        } catch (e) {
          console.warn(e);
        }
        if (greetingName) greetingName.textContent = anonName;
      }
    });
  } catch (e) {
    console.warn("chrome.storage not available:", e);
  }

  if (changeNameBtn) {
    changeNameBtn.addEventListener("click", () => {
      // prefill modal with current name
      if (nameInput) nameInput.value = anonName || "";
      showNameModal();
    });
  }

  // modal actions
  if (nameSaveBtn) {
    nameSaveBtn.addEventListener("click", () => {
      const v =
        (nameInput && nameInput.value && nameInput.value.trim()) || null;
      if (v) {
        anonName = v;
        try {
          chrome.storage.local.set({ anonName });
        } catch (e) {
          console.warn(e);
        }
        if (greetingName) greetingName.textContent = anonName;
      }
      hideNameModal();
    });
  }
  if (nameCancelBtn) {
    nameCancelBtn.addEventListener("click", () => {
      hideNameModal();
    });
  }

  function showNameModal() {
    if (!nameModalOverlay) return;
    nameModalOverlay.style.display = "flex";
    if (nameInput) {
      nameInput.value = anonName || "";
      nameInput.focus();
    }
  }

  function hideNameModal() {
    if (!nameModalOverlay) return;
    nameModalOverlay.style.display = "none";
  }

  // Try to initialize Supabase dynamically, then initialize the panel
  await initSupabase();

  // Re-run initialization now that DOM is ready
  try {
    await initialize();
  } catch (err) {
    console.error("Error during initialize after DOMContentLoaded:", err);
    setStatus("Initialization error: see console");
  }
});
