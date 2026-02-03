import React from 'react';

const PaperTexture: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-40 mix-blend-multiply">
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
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>
    </div>
  );
};

export default PaperTexture;