import React, { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { translateText } from '../services/translate';

// Heuristic auto-translator: translates simple text nodes on language change
export default function AutoTranslator() {
  const { language } = useLanguage();

  useEffect(() => {
    let aborted = false;

    async function translateTree(root) {
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const text = node.nodeValue?.trim();
          if (!text) return NodeFilter.FILTER_REJECT;
          // Ignore scripts, styles, inputs placeholders (by skipping text under interactive elements)
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH'].includes(tag)) return NodeFilter.FILTER_REJECT;
          if (parent.isContentEditable) return NodeFilter.FILTER_REJECT;
          // Keep short labels and visible text only
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const batch = [];
      const nodes = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!parent) continue;

        // Store original text once
        if (!parent.hasAttribute('data-original-text')) {
          parent.setAttribute('data-original-text', parent.textContent);
        }

        nodes.push(node);
        batch.push(node.nodeValue);
        // Process smaller batches to reduce concurrent API pressure
        if (batch.length >= 10) {
          await applyBatch(nodes, batch);
          nodes.length = 0;
          batch.length = 0;
          if (aborted) return;
          // Yield to the event loop
          await new Promise(r => setTimeout(r, 0));
        }
      }
      if (batch.length) {
        await applyBatch(nodes, batch);
      }
    }

    async function applyBatch(nodes, texts) {
      // Translate sequentially to keep SDK simple; caching minimizes calls
      for (let i = 0; i < texts.length; i++) {
        const text = texts[i];
        const node = nodes[i];
        try {
          const translated = await translateText(text, language);
          if (node && !aborted) {
            node.nodeValue = translated;
          }
        } catch (_) {
          // ignore
        }
      }
    }

    // On language change, restore original then translate
    const root = document.getElementById('root');
    if (!root) return;

    // Restore originals first when not English
    const all = root.querySelectorAll('[data-original-text]');
    all.forEach((el) => {
      const orig = el.getAttribute('data-original-text');
      if (orig && language === 'en') {
        el.textContent = orig;
      }
    });

    if (language !== 'en') {
      translateTree(root);
    } else {
      // English selected; nothing more to do
    }

    return () => {
      aborted = true;
    };
  }, [language]);

  return null;
}


