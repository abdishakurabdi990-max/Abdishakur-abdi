import { translatePhrase } from '../data/worldTranslations';

const originalTextNodeValues = new WeakMap<Text, string>();
const originalPlaceholders = new WeakMap<HTMLInputElement | HTMLTextAreaElement, string>();

const IGNORED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA']);

const isIgnoredElement = (el: Element | null): boolean => {
  if (!el) return true;
  if (IGNORED_TAGS.has(el.tagName)) return true;
  if (el.closest('[data-no-translate="true"]')) return true;
  return false;
};

export const restoreAllTranslatedDomNodes = (root: HTMLElement | null) => {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;
  while (node) {
    const saved = originalTextNodeValues.get(node);
    if (saved !== undefined && node.nodeValue !== saved) {
      node.nodeValue = saved;
    }
    node = walker.nextNode() as Text | null;
  }

  const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]');
  inputs.forEach((input) => {
    const savedPlaceholder = originalPlaceholders.get(input);
    if (savedPlaceholder !== undefined && input.placeholder !== savedPlaceholder) {
      input.placeholder = savedPlaceholder;
    }
  });
};

export const applyWorldDomTranslation = (root: HTMLElement | null, targetLangCode: string) => {
  if (!root) return;

  if (targetLangCode === 'en' || targetLangCode === 'so') {
    restoreAllTranslatedDomNodes(root);
    return;
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;
  while (node) {
    const parentEl = node.parentElement;
    if (parentEl && !isIgnoredElement(parentEl)) {
      const currentVal = node.nodeValue || '';
      if (!originalTextNodeValues.has(node)) {
        if (currentVal.trim().length > 0) {
          originalTextNodeValues.set(node, currentVal);
        }
      }
      const sourceText = originalTextNodeValues.get(node) ?? currentVal;
      const translated = translatePhrase(sourceText, targetLangCode);
      if (translated && node.nodeValue !== translated) {
        node.nodeValue = translated;
      } else if (!translated && originalTextNodeValues.has(node) && node.nodeValue !== sourceText) {
        // Restore to clean English baseline if no phrase translation exists for this language
        node.nodeValue = sourceText;
      }
    }
    node = walker.nextNode() as Text | null;
  }

  const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]');
  inputs.forEach((input) => {
    if (isIgnoredElement(input)) return;
    if (!originalPlaceholders.has(input)) {
      originalPlaceholders.set(input, input.placeholder);
    }
    const sourcePlaceholder = originalPlaceholders.get(input) ?? input.placeholder;
    const translated = translatePhrase(sourcePlaceholder, targetLangCode);
    if (translated && input.placeholder !== translated) {
      input.placeholder = translated;
    } else if (!translated && input.placeholder !== sourcePlaceholder) {
      input.placeholder = sourcePlaceholder;
    }
  });
};
