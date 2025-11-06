import React, { useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const FLAG = {
  en: 'EN',
  hi: 'हि',
  mr: 'मR',
  bn: 'বা',
  kn: 'ಕ',
  ta: 'த',
  te: 'తె',
  gu: 'ગુ',
  pa: 'ਪ',
  ml: 'മ',
  or: 'ଓ',
  as: 'অ',
  ur: 'ا'
};

export default function LanguageSwitcher() {
  const { language, setLanguage, languages } = useLanguage();
  const [open, setOpen] = useState(false);

  const items = useMemo(() => Object.entries(languages), [languages]);

  return (
    <div className="relative">
      <button
        className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="px-2 py-1 text-sm font-medium bg-primary text-white">
          {FLAG[language] || 'EN'}
        </span>
        <span className="px-2 py-1 text-sm font-medium text-gray-600 dark:text-gray-300">
          {languages[language]}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-80 overflow-auto">
          <ul role="listbox">
            {items.map(([code, name]) => (
              <li key={code}>
                <button
                  role="option"
                  aria-selected={code === language}
                  onClick={() => {
                    setLanguage(code);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${code === language ? 'text-primary' : 'text-gray-700 dark:text-gray-300'}`}
                >
                  <span className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-gray-100 dark:bg-gray-700 text-xs">
                      {FLAG[code] || '·'}
                    </span>
                    {name}
                  </span>
                  {code === language && (
                    <span className="text-xs">Selected</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


