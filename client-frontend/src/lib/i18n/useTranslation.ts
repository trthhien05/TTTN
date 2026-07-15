import { useSystemStore } from '@/store/systemStore';
import { dictionaries } from './dictionaries';

export function useTranslation() {
  const { userLanguage } = useSystemStore();
  
  // Default to Vietnamese if language is not set or not supported
  const langCode = (userLanguage === 'EN' || userLanguage === 'VI') ? userLanguage : 'VI';
  const dictionary = dictionaries[langCode];

  // The 't' function gets the key and returns the translated string
  const t = (key: string): string => {
    // If the key exists in the current dictionary, return it
    if (dictionary && dictionary[key]) {
      return dictionary[key];
    }
    
    // Fallback to Vietnamese if key not found in English
    if (langCode !== 'VI' && dictionaries['VI'][key]) {
      return dictionaries['VI'][key];
    }
    
    // If all else fails, return the key itself
    return key;
  };

  return { t, langCode };
}
