import React, { useState, useRef, useEffect } from 'react';
import KineticText from './components/KineticText';
import PaperTexture from './components/PaperTexture';
import { FONT_SIZE_BASE, FONT_SIZE_MD, FONT_SIZE_LG } from './constants';

function App() {
  // State separation: 
  // displayText triggers the main slot animation (only on Enter)
  // inputValue tracks the input field (real-time)
  const [displayText, setDisplayText] = useState("Hi Threads!");
  const [inputValue, setInputValue] = useState("Hi Threads!");
  
  // Signal to trigger a flicker at a specific index without scrolling
  const [flickerTarget, setFlickerTarget] = useState<{ index: number, ts: number } | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Filter strictly for ASCII printable characters (range 32-126)
    const rawValue = e.target.value;
    const sanitizedValue = rawValue.replace(/[^\x20-\x7E]/g, '');

    if (sanitizedValue.length < 50) {
      setInputValue(sanitizedValue);
      
      // Calculate which index is being edited to trigger the flicker
      // We use selectionStart to find the cursor position
      const cursorIndex = e.target.selectionStart ? e.target.selectionStart - 1 : sanitizedValue.length - 1;
      
      if (cursorIndex >= 0 && cursorIndex < displayText.length) {
         // Only trigger flicker if the slot actually exists in the current display
         setFlickerTarget({ index: cursorIndex, ts: Date.now() });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setDisplayText(inputValue);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center">
      {/* Texture Overlay */}
      <PaperTexture />

      {/* Main Display Container */}
      <main className={`relative z-10 w-full max-w-7xl px-4 text-center ${FONT_SIZE_BASE} ${FONT_SIZE_MD} ${FONT_SIZE_LG} font-medium leading-none tracking-tight text-black mb-32`} style={{ filter: 'url(#inkFilter)' }}>
        {/* Helper message visible only when display text is empty */}
        {displayText.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none select-none text-2xl md:text-4xl">
            (Type something & Enter)
          </div>
        )}
        
        <KineticText text={displayText} flickerTarget={flickerTarget} />
      </main>

      {/* Visible Input Field */}
      <div className="absolute bottom-16 z-40 flex flex-col items-center gap-3">
        <label 
          htmlFor="kinetic-input" 
          className="text-xs uppercase tracking-[0.2em] text-gray-400 select-none"
        >
          Interactive Input
        </label>
        <div className="relative group">
          <input
            id="kinetic-input"
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-b-2 border-gray-200 focus:border-black transition-colors duration-300 text-center text-xl py-2 w-64 md:w-80 text-black focus:outline-none placeholder-gray-300"
            placeholder="Type & Press Enter..."
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
        </div>
      </div>
    </div>
  );
}

export default App;