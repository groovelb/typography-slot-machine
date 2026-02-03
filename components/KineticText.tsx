import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { CHAR_STRIP, CHAR_TO_INDEX, DEFAULT_CHAR_INDEX, SLOT_HEIGHT_EM } from '../constants';

interface KineticTextProps {
  text: string;
  flickerTarget?: { index: number, ts: number } | null;
}

const KineticText: React.FC<KineticTextProps> = ({ text, flickerTarget }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  // 1. Main Text Change Effect (Scroll Animation)
  useEffect(() => {
    if (!containerRef.current || !wrapperRef.current) return;

    const container = d3.select(containerRef.current);
    
    // Measure Metrics
    const computedStyle = window.getComputedStyle(containerRef.current);
    const fontSizePx = parseFloat(computedStyle.fontSize) || 16;
    const slotHeightPx = fontSizePx * SLOT_HEIGHT_EM;
    const slotWidthEm = 0.7; 
    const slotWidthPx = fontSizePx * slotWidthEm;
    
    // Layout Calculation
    const parentWidth = wrapperRef.current.clientWidth;
    const totalTextWidth = text.length * slotWidthPx;
    const targetTranslateX = (parentWidth - totalTextWidth) / 2;

    const slotDuration = 600; 
    const centerDuration = 500; 
    const transitionEase = d3.easeCubicInOut;

    // Center the container
    if (isFirstRender.current) {
      container.style('transform', `translateX(${targetTranslateX}px)`);
      isFirstRender.current = false;
    } else {
      container
        .transition("centering")
        .delay(slotDuration) 
        .duration(centerDuration)
        .ease(transitionEase) 
        .style('transform', `translateX(${targetTranslateX}px)`);
    }

    const data = text.split('');

    container
      .selectAll<HTMLDivElement, string>('.slot-unit')
      .data(data, (d, i) => i.toString()) 
      .join(
        (enter) => {
          // --- ENTER ---
          const slot = enter
            .append('div')
            .attr('class', 'slot-unit relative overflow-hidden inline-block align-top')
            .style('width', '0px') 
            .style('height', `${SLOT_HEIGHT_EM}em`)
            .style('opacity', 0);

          const strip = slot
            .append('div')
            .attr('class', 'char-strip absolute left-0 top-0 w-full text-center leading-none select-none will-change-transform');

          strip
            .selectAll('div')
            .data(CHAR_STRIP.split(''))
            .enter()
            .append('div')
            .style('height', `${SLOT_HEIGHT_EM}em`)
            .style('line-height', `${SLOT_HEIGHT_EM}em`)
            .text((char) => char);

          slot.each(function(dChar) {
             const stripNode = d3.select(this).select('.char-strip');
             const charIndex = CHAR_TO_INDEX[dChar] ?? DEFAULT_CHAR_INDEX;
             const initialY = charIndex * -1 * slotHeightPx;
             stripNode.style('transform', `translateY(${initialY}px)`);
          });

          slot
            .transition()
            .duration(slotDuration)
            .ease(transitionEase)
            .style('width', `${slotWidthEm}em`)
            .style('opacity', 1);

          return slot;
        },
        (update) => {
          // --- UPDATE (Enter Key Press) ---
          update.each(function (dChar) {
            const slot = d3.select(this);
            const strip = slot.select('.char-strip');
            
            const targetIndex = CHAR_TO_INDEX[dChar] ?? DEFAULT_CHAR_INDEX;
            const targetY = targetIndex * -1 * slotHeightPx;

            // Reset opacity to ensure visibility
            strip.selectAll('div').interrupt('flicker').style('opacity', 1);

            // 1. Move to new letter
            strip
              .transition("scroll")
              .duration(slotDuration)
              .ease(transitionEase)
              .style('transform', `translateY(${targetY}px)`);

            // 2. Flicker ONLY the new target letter upon arrival
            // We need to select the specific div inside the strip corresponding to the NEW letter
            strip
              .selectAll('div')
              .filter((_, i) => i === targetIndex)
              .transition("arrival-flicker")
              .delay(slotDuration * 0.5) // Wait for it to scroll into view
              .duration(50).style('opacity', 0.1)
              .transition().duration(50).style('opacity', 1)
              .transition().duration(50).style('opacity', 0.1)
              .transition().duration(100).style('opacity', 1);
          });
          return update;
        },
        (exit) => {
          // --- EXIT ---
          return exit
            .transition()
            .duration(slotDuration)
            .ease(transitionEase)
            .style('width', '0px')
            .style('opacity', 0)
            .remove();
        }
      );
  }, [text]); 

  // 2. Typing Flicker Effect (Standalone)
  // This runs when user types, targeting the CURRENTLY VISIBLE letter
  useEffect(() => {
    if (!flickerTarget || !containerRef.current) return;
    
    const container = d3.select(containerRef.current);
    // Select the specific slot index
    const slots = container.selectAll<HTMLDivElement, string>('.slot-unit');
    const targetSlot = slots.filter((_, i) => i === flickerTarget.index);
    
    if (!targetSlot.empty()) {
        const strip = targetSlot.select('.char-strip');
        
        // Find the character currently displayed in this slot.
        // We use the `text` prop at that index because that's what's currently rendered in the DOM
        // (Remember: text prop only updates on Enter, so it represents the CURRENT static state)
        const currentChar = text[flickerTarget.index];
        const charIndex = CHAR_TO_INDEX[currentChar] ?? DEFAULT_CHAR_INDEX;

        // Flicker that specific character div
        strip.selectAll('div')
            .filter((_, i) => i === charIndex)
            .interrupt('flicker') // Use a named interrupt to avoid stopping the scroll if it's happening? 
                                  // Actually, typing usually happens when static. Safe to interrupt flicker.
            .style('opacity', 1)
            .transition().duration(50).style('opacity', 0) // Hard off
            .transition().duration(50).style('opacity', 1) // On
            .transition().duration(50).style('opacity', 0) // Hard off
            .transition().duration(100).style('opacity', 1); // Recover
    }

  }, [flickerTarget, text]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
        if (!containerRef.current || !wrapperRef.current) return;
        const computedStyle = window.getComputedStyle(containerRef.current);
        const fontSizePx = parseFloat(computedStyle.fontSize) || 16;
        const slotWidthPx = fontSizePx * 0.7; 
        const parentWidth = wrapperRef.current.clientWidth;
        const totalTextWidth = text.length * slotWidthPx;
        const targetTranslateX = (parentWidth - totalTextWidth) / 2;
        
        d3.select(containerRef.current)
          .style('transform', `translateX(${targetTranslateX}px)`);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [text]);

  return (
    <div 
        ref={wrapperRef}
        className="relative w-full overflow-hidden"
        style={{ height: `${SLOT_HEIGHT_EM}em` }}
    >
      <div 
        ref={containerRef} 
        className="absolute left-0 top-0 flex justify-start items-center pointer-events-none will-change-transform"
        style={{
          fontVariantLigatures: 'none',
          whiteSpace: 'nowrap'
        }}
      />
    </div>
  );
};

export default KineticText;