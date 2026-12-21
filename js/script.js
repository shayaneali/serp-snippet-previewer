"use strict";

// SERP Snippet Previewer
// Live Google-style preview with character counts, title pixel-width
// measurement, Google-style truncation and a copyable HTML snippet.

var TITLE_CHAR_MIN = 50;
var TITLE_CHAR_MAX = 60;
var TITLE_PIXEL_LIMIT = 600; // approx. desktop title width limit in Google results
var DESC_CHAR_MIN = 150;
var DESC_CHAR_MAX = 160;
var DESC_TRUNCATE_DESKTOP = 155;
var DESC_TRUNCATE_MOBILE = 120;

var titleInput = document.getElementById("titleInput");
var descInput = document.getElementById("descInput");
var urlInput = document.getElementById("urlInput");

var titleCount = document.getElementById("titleCount");
var titlePixels = document.getElementById("titlePixels");
var descCount = document.getElementById("descCount");

var preview = document.getElementById("preview");
var desktopBtn = document.getElementById("desktopBtn");
var mobileBtn = document.getElementById("mobileBtn");

var faviconLetter = document.getElementById("faviconLetter");
var siteName = document.getElementById("siteName");
var breadcrumb = document.getElementById("breadcrumb");
var resultTitle = document.getElementById("resultTitle");
var resultDesc = document.getElementById("resultDesc");

var checks = document.getElementById("checks");
var snippetOutput = document.getElementById("snippetOutput");
var copyBtn = document.getElementById("copyBtn");
var copyFeedback = document.getElementById("copyFeedback");

var view = "desktop"; // "desktop" | "mobile"

// --- Pixel measurement -------------------------------------------------
// Google renders desktop result titles at about 20px Arial.
var measureCanvas = document.createElement("canvas");
var measureCtx = measureCanvas.getContext("2d");
measureCtx.font = "20px arial, sans-serif";

function measureTitleWidth(text) {
  return Math.round(measureCtx.measureText(text).width);
}

// Truncate by pixel width, the way Google cuts long titles.
function truncateTitleByPixels(text, maxWidth) {
  if (measureTitleWidth(text) <= maxWidth) return text;
  var ellipsis = "…";
  var lo = 0;
  var hi = text.length;
  while (lo < hi) {
    var mid = Math.ceil((lo + hi) / 2);
    if (measureTitleWidth(text.slice(0, mid).trimEnd() + ellipsis) <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return text.slice(0, lo).trimEnd() + ellipsis;
}

function truncateByChars(text, maxChars) {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars).trimEnd() + "…";
}

// --- URL handling ------------------------------------------------------

function parseUrl(raw) {
  var value = raw.trim();
  if (!value) return null;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value)) {
    value = "https://" + value;
  }
  try {
    return new URL(value);
  } catch (e) {
    return null;
  }
}

function breadcrumbFor(url) {
  if (!url) return "Enter a valid URL";
  var parts = [url.protocol + "//" + url.hostname];
  var segments = url.pathname.split("/").filter(function (s) { return s.length > 0; });
  segments.forEach(function (segment) {
    try {
      parts.push(decodeURIComponent(segment));
    } catch (e) {
      parts.push(segment);
    }
  });
  return parts.join(" › ");
}

function siteNameFor(url) {
  if (!url) return "Your site";
  return url.hostname.replace(/^www\./, "");
}

// --- Status helpers ----------------------------------------------------

function rangeStatus(length, min, max) {
  if (length === 0) return "over";
  if (length > max) return "over";
  if (length < min) return "warn";
  return "ok";
}

function setCount(el, text, status) {
  el.textContent = text;
  el.className = "count " + status;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// --- Render ------------------------------------------------------------

function render() {
  var title = titleInput.value.trim();
  var desc = descInput.value.trim();
  var url = parseUrl(urlInput.value);

  // Counts
  var titleStatus = rangeStatus(title.length, TITLE_CHAR_MIN, TITLE_CHAR_MAX);
  setCount(
    titleCount,
    title.length + " / " + TITLE_CHAR_MIN + "–" + TITLE_CHAR_MAX + " characters",
    titleStatus
  );

  var pixels = measureTitleWidth(title);
  var pixelStatus = pixels === 0 ? "over" : pixels > TITLE_PIXEL_LIMIT ? "over" : "ok";
  setCount(titlePixels, pixels + " / ~" + TITLE_PIXEL_LIMIT + "px wide", pixelStatus);

  var descStatus = rangeStatus(desc.length, DESC_CHAR_MIN, DESC_CHAR_MAX);
  setCount(
    descCount,
    desc.length + " / " + DESC_CHAR_MIN + "–" + DESC_CHAR_MAX + " characters",
    descStatus
  );

  // Preview
  var name = siteNameFor(url);
  siteName.textContent = name;
  faviconLetter.textContent = name.charAt(0) || "?";
  breadcrumb.textContent = breadcrumbFor(url);

  resultTitle.textContent = title
    ? truncateTitleByPixels(title, TITLE_PIXEL_LIMIT)
    : "Your page title will appear here";

  var descLimit = view === "mobile" ? DESC_TRUNCATE_MOBILE : DESC_TRUNCATE_DESKTOP;
  resultDesc.textContent = desc
    ? truncateByChars(desc, descLimit)
    : "Your meta description will appear here. Write a clear, helpful summary of the page so people know what they will find when they click.";

  // Checks
  var items = [];
  if (!title) {
    items.push(["over", "Title is empty — Google will generate one from your page content."]);
  } else if (pixels > TITLE_PIXEL_LIMIT) {
    items.push(["over", "Title is " + pixels + "px wide — over the ~" + TITLE_PIXEL_LIMIT + "px desktop limit, so it will be truncated."]);
  } else if (title.length < TITLE_CHAR_MIN) {
    items.push(["warn", "Title fits (" + pixels + "px) but is short — you have room for useful keywords."]);
  } else {
    items.push(["ok", "Title length and width look good (" + title.length + " characters, " + pixels + "px)."]);
  }

  if (!desc) {
    items.push(["over", "Meta description is empty — Google will pick text from the page instead."]);
  } else if (desc.length > DESC_CHAR_MAX) {
    items.push(["over", "Description is " + desc.length + " characters — over " + DESC_CHAR_MAX + ", so the end will be cut off."]);
  } else if (desc.length < DESC_CHAR_MIN) {
    items.push(["warn", "Description is " + desc.length + " characters — under " + DESC_CHAR_MIN + ", you can add more detail."]);
  } else {
    items.push(["ok", "Description length looks good (" + desc.length + " characters)."]);
  }

  if (!url) {
    items.push(["over", "URL does not look valid — check it and try again."]);
  } else {
    items.push(["ok", "URL breadcrumb preview is ready."]);
  }

  checks.innerHTML = items.map(function (item) {
    return '<li class="' + item[0] + '">' + escapeHtml(item[1]) + "</li>";
  }).join("");

  // Snippet
  snippetOutput.textContent =
    "<title>" + escapeHtml(title) + "</title>\n" +
    '<meta name="description" content="' + escapeHtml(desc) + '">';
}

// --- View toggle -------------------------------------------------------

function setView(next) {
  view = next;
  preview.className = "preview preview-" + next;
  desktopBtn.classList.toggle("is-active", next === "desktop");
  mobileBtn.classList.toggle("is-active", next === "mobile");
  desktopBtn.setAttribute("aria-pressed", String(next === "desktop"));
  mobileBtn.setAttribute("aria-pressed", String(next === "mobile"));
  render();
}

desktopBtn.addEventListener("click", function () { setView("desktop"); });
mobileBtn.addEventListener("click", function () { setView("mobile"); });

// --- Copy --------------------------------------------------------------

copyBtn.addEventListener("click", function () {
  var text = snippetOutput.textContent;
  function done() {
    copyFeedback.textContent = "Copied!";
    setTimeout(function () { copyFeedback.textContent = ""; }, 2000);
  }
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {
      copyFeedback.textContent = "Copy failed — select the snippet and copy manually.";
    }
    document.body.removeChild(ta);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else {
    fallback();
  }
});

// --- Wire up -----------------------------------------------------------

[titleInput, descInput, urlInput].forEach(function (input) {
  input.addEventListener("input", render);
});

render();
