import type { ContentMessage } from './types';

// Page text extraction
chrome.runtime.onMessage.addListener((message: ContentMessage, _sender, sendResponse) => {
  if (message.type === 'GET_PAGE_TEXT') {
    const text = extractPageText();
    sendResponse({
      type: 'PAGE_TEXT_RESULT',
      text,
      url: window.location.href,
    });
  }

  if (message.type === 'REPLACE_PAGE_TEXT') {
    replacePageText(message.translated);
    sendResponse({ success: true });
  }

  return false;
});

function extractPageText(): string {
  // Get main content, skip nav/footer/sidebar/scripts
  const body = document.body.cloneNode(true) as HTMLElement;

  // Remove non-content elements
  const removeSelectors = ['script', 'style', 'nav', 'footer', 'header', 'aside', 'noscript', 'iframe'];
  removeSelectors.forEach(sel => {
    body.querySelectorAll(sel).forEach(el => el.remove());
  });

  // Get text content from main content area or body
  const main = body.querySelector('main, article, [role="main"], .content, .post, .article');
  const source = main || body;
  return (source.textContent || '').replace(/\s{3,}/g, '\n\n').trim();
}

function replacePageText(translated: string): void {
  const main = document.querySelector('main, article, [role="main"], .content, .post, .article');
  const target = main || document.body;
  target.innerHTML = `<div style="white-space:pre-wrap;font-family:sans-serif;line-height:1.8;padding:20px;">${escapeHtml(translated)}</div>`;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Text selection listener
let selectionTimer: ReturnType<typeof setTimeout> | null = null;

document.addEventListener('selectionchange', () => {
  const selection = window.getSelection();
  const text = selection?.toString().trim();

  if (!text || text.length < 10) return;

  if (selectionTimer) clearTimeout(selectionTimer);
  selectionTimer = setTimeout(() => {
    chrome.runtime.sendMessage({
      type: 'SELECTION_CHANGED',
      text,
      url: window.location.href,
    } as ContentMessage);
  }, 500);
});
