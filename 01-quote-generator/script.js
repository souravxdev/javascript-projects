// Constants
// limit=0 returns every quote instead of the default 30
const API_URL = "https://dummyjson.com/quotes?limit=0";

// Quote font size range, in rem
const MAX_FONT_SIZE = 2.75;
const MIN_FONT_SIZE = 1;
const FONT_SIZE_STEP = 0.125;

// DOM elements
const quoteContainer = document.getElementById("quote-container");
const quoteText = document.getElementById("quote");
const authorText = document.getElementById("author");
const shareButton = document.getElementById("share-x");
const newQuoteButton = document.getElementById("new-quote");
const loader = document.getElementById("loader");

// State
let apiQuotes = [];

// UI helpers
function showLoader() {
  loader.hidden = false;
  quoteContainer.hidden = true;
}

function hideLoader() {
  loader.hidden = true;
  quoteContainer.hidden = false;
}

// Shrink the quote text until the card's content fits its fixed height
function fitQuoteText() {
  let fontSize = MAX_FONT_SIZE;
  quoteText.style.fontSize = `${fontSize}rem`;

  while (
    quoteContainer.scrollHeight > quoteContainer.clientHeight &&
    fontSize > MIN_FONT_SIZE
  ) {
    fontSize -= FONT_SIZE_STEP;
    quoteText.style.fontSize = `${fontSize}rem`;
  }
}

// Show a friendly message in the card instead of a quote
function showError() {
  quoteText.textContent = "Couldn't load quotes. Please try again.";
  authorText.textContent = "";
  // Nothing worth sharing; visibility keeps the button's space so New Quote stays put
  shareButton.style.visibility = "hidden";
  hideLoader();
  fitQuoteText();
}

// Data
async function getQuotes() {
  showLoader();
  try {
    const response = await fetch(API_URL);
    // fetch only rejects on network failure, so check for 404/500 ourselves
    if (!response.ok) {
      throw new Error(`Quotes request failed with status ${response.status}`);
    }
    const data = await response.json();
    apiQuotes = data.quotes;
    showRandomQuote();
  } catch (error) {
    console.error(error);
    showError();
  }
}

// Actions
function showRandomQuote() {
  // No quotes yet (the request failed): try loading them again
  if (apiQuotes.length === 0) {
    getQuotes();
    return;
  }

  showLoader();
  shareButton.style.visibility = "visible";
  const quote = apiQuotes[Math.floor(Math.random() * apiQuotes.length)];

  quoteText.textContent = quote.quote;
  authorText.textContent = quote.author || "Unknown";

  // Show the card first: hidden elements have no size to measure
  hideLoader();
  fitQuoteText();
}

function shareOnX() {
  const text = `${quoteText.textContent} - ${authorText.textContent}`;
  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
  window.open(shareUrl, "_blank");
}

// Event listeners
newQuoteButton.addEventListener("click", showRandomQuote);
shareButton.addEventListener("click", shareOnX);
window.addEventListener("resize", fitQuoteText);

// Start-up
getQuotes();
