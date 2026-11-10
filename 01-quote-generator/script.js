// Constants
// limit=0 returns every quote instead of the default 30
const API_URL = "https://dummyjson.com/quotes?limit=0";
const ERROR_MESSAGE = "Couldn't load quotes. Please try again.";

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

// State: the single source of truth. Change it, then call render().
const state = {
  quotes: [], // [{ text, author }]
  currentQuote: null,
  isLoading: false,
  error: null,
};

// Render: draw the page from state. Never reads data back from the page.
function render() {
  loader.hidden = !state.isLoading;
  quoteContainer.hidden = state.isLoading;
  if (state.isLoading) return;

  if (state.error) {
    quoteText.textContent = ERROR_MESSAGE;
    authorText.textContent = "";
  } else {
    quoteText.textContent = state.currentQuote.text;
    authorText.textContent = state.currentQuote.author;
  }

  // Nothing worth sharing on error; visibility keeps the button's space so New Quote stays put
  shareButton.style.visibility = state.error ? "hidden" : "visible";

  // Runs after the card is shown: hidden elements have no size to measure
  fitQuoteText();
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

function getRandomQuote() {
  return state.quotes[Math.floor(Math.random() * state.quotes.length)];
}

// Data
async function getQuotes() {
  state.isLoading = true;
  state.error = null;
  render();

  try {
    const response = await fetch(API_URL);
    // fetch only rejects on network failure, so check for 404/500 ourselves
    if (!response.ok) {
      throw new Error(`Quotes request failed with status ${response.status}`);
    }
    const data = await response.json();
    if (!data.quotes?.length) {
      throw new Error("Quotes response was empty");
    }
    // Convert the API's shape to ours once, here, so the rest of the app doesn't depend on it
    state.quotes = data.quotes.map((quote) => ({
      text: quote.quote,
      author: quote.author || "Unknown",
    }));
    state.currentQuote = getRandomQuote();
  } catch (error) {
    console.error(error);
    state.error = error;
  } finally {
    state.isLoading = false;
    render();
  }
}

// Actions
function showRandomQuote() {
  // No quotes yet (the request failed): try loading them again
  if (state.quotes.length === 0) {
    getQuotes();
    return;
  }

  state.currentQuote = getRandomQuote();
  render();
}

function shareOnX() {
  if (!state.currentQuote) return;
  const { text, author } = state.currentQuote;
  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(`${text} - ${author}`)}`;
  window.open(shareUrl, "_blank");
}

// Event listeners
newQuoteButton.addEventListener("click", showRandomQuote);
shareButton.addEventListener("click", shareOnX);
window.addEventListener("resize", fitQuoteText);

// Start-up
getQuotes();
