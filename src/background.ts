import { callDeepSeek } from './lib/api';
import { getStorage, setStorage, generateId, now } from './lib/storage';
import type { ContentMessage, SidePanelMessage, AppStorage, TranslationRecord } from './types';

// Side panel → Service Worker message handler
chrome.runtime.onMessage.addListener((message: SidePanelMessage, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true; // keep channel open for async response
});

async function handleMessage(message: SidePanelMessage): Promise<any> {
  switch (message.type) {
    case 'API_CALL':
      return handleApiCall(message.payload.prompt, message.payload.systemPrompt);

    case 'GET_STORAGE':
      return getStorage(message.key as keyof AppStorage);

    case 'SET_STORAGE':
      await setStorage(message.key as keyof AppStorage, message.value as any);
      return { success: true };

    case 'REQUEST_PAGE_TEXT':
      return requestPageText();

    case 'REQUEST_REPLACE_PAGE':
      return replacePageText(message.text);

    default:
      return { error: 'Unknown message type' };
  }
}

async function handleApiCall(prompt: string, systemPrompt?: string) {
  try {
    const apiKey = await getStorage('apiKey');
    if (!apiKey) return { type: 'API_ERROR', error: '请先在设置中配置 DeepSeek API Key' };

    const { content, tokens } = await callDeepSeek(apiKey, systemPrompt || '', prompt);

    // Track token usage
    const usage = await getStorage('tokenUsage');
    const today = new Date().toISOString().split('T')[0];
    if (usage.date !== today) {
      usage.today = 0;
      usage.date = today;
    }
    usage.today += tokens;
    usage.total += tokens;
    await setStorage('tokenUsage', usage);

    return { type: 'API_RESULT', data: content, tokens };
  } catch (e) {
    return { type: 'API_ERROR', error: (e as Error).message };
  }
}

async function requestPageText() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab.id) return { error: 'No active tab' };

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TEXT' } as ContentMessage);
    return response;
  } catch {
    return { error: '无法从当前页面提取文本' };
  }
}

async function replacePageText(translated: string) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab.id) return { error: 'No active tab' };

  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'REPLACE_PAGE_TEXT', translated } as ContentMessage);
    return { success: true };
  } catch {
    return { error: '无法替换页面文本' };
  }
}

// Handle messages from Content Script (selection events)
chrome.runtime.onMessage.addListener((message: ContentMessage, sender) => {
  if (message.type === 'SELECTION_CHANGED') {
    handleSelectionChanged(message.text, message.url, sender.tab?.id || 0);
  }
  return false;
});

async function handleSelectionChanged(text: string, url: string, tabId: number) {
  const enabled = await getStorage('autoInterpretEnabled');
  if (!enabled) return;

  const domains = await getStorage('autoInterpretDomains');
  const hostname = new URL(url).hostname;
  const matched = domains.some(d => hostname.includes(d));
  if (!matched) return;

  // Send interpret request to side panel via runtime message
  chrome.runtime.sendMessage({ type: 'AUTO_INTERPRET', text }).catch(() => {});
}
