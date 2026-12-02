import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

const STORAGE_KEY = 'readingList';
const ReadingListContext = createContext(null);

function restoreReadingList() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((book) => book && typeof book.id === 'string')
      : [];
  } catch (error) {
    console.error('Could not restore the reading list from localStorage.', error);
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      return state.some((book) => book.id === action.book.id)
        ? state
        : [...state, action.book];
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.bookId);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(
    readingListReducer,
    undefined,
    restoreReadingList,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error('Could not persist the reading list to localStorage.', error);
    }
  }, [books]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', book });
  }, []);
  const removeBook = useCallback((bookId) => {
    dispatch({ type: 'REMOVE_BOOK', bookId });
  }, []);
  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const value = useMemo(
    () => ({ books, addBook, removeBook, clearList }),
    [books, addBook, removeBook, clearList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider.');
  }
  return context;
}
