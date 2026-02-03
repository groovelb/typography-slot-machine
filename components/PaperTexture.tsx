import React from 'react';

const PaperTexture: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-15 mix-blend-multiply">
      <svg className="h-full w-full">
        <filter id="noiseFilter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          {/*
            ColorMatrix to desaturate the noise to pure grayscale
            so it doesn't introduce color artifacts
          */}
          <feColorMatrix type="saturate" values="0" />
        </filter>
        {/*
          Ink filter: applied to text to simulate ink-on-paper.
          Adds subtle edge roughness (displacement) and grain texture within the letterforms.
        */}
        <filter id="inkFilter" x="-5%" y="-5%" width="110%" height="110%">
          {/* Fine noise for edge displacement */}
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="1" result="noise" />
          {/* Slightly distort edges to mimic ink absorption into paper fibers */}
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" result="displaced" />
          {/* Grain texture overlaid on the ink */}
          <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="5" result="grain" />
          <feColorMatrix in="grain" type="saturate" values="0" result="grayGrain" />
          {/* Blend grain into the displaced text */}
          <feBlend in="displaced" in2="grayGrain" mode="multiply" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>
    </div>
  );
};

export default PaperTexture;