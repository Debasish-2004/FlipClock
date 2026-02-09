import React, { useState, useEffect } from 'react';
import './FlipCard.css';

interface FlipCardProps {
    digit: string | number;
}

const FlipCard: React.FC<FlipCardProps> = ({ digit }) => {
    const [currentDigit, setCurrentDigit] = useState(digit);
    const [prevDigit, setPrevDigit] = useState(digit);
    const [isFlipping, setIsFlipping] = useState(false);

    useEffect(() => {
        if (digit !== currentDigit) {
            setPrevDigit(currentDigit); // The one moving out
            setCurrentDigit(digit);     // The one moving in
            setIsFlipping(true);

            const timer = setTimeout(() => {
                setIsFlipping(false);
                setPrevDigit(digit); // Sync after animation
            }, 600); // Match CSS animation duration

            return () => clearTimeout(timer);
        }
    }, [digit, currentDigit]);

    return (
        <div className="flip-card">
            {/* Static Background: Current Digit (Bottom half shown) and Next Digit (Top half shown underneath?) */}
            {/* Actually standard flip implementation:
          1. Static Top: Next Digit (or Current if stable)
          2. Static Bottom: Previous Digit (or Current if stable)
          3. Flipping Top: Previous Digit (rotates down)
          4. Flipping Bottom: Next Digit (rotates up)
      */}

            {/* 
        Stable state: 
        Top: digit
        Bottom: digit
        
        Flipping state (changing from prev -> curr):
        Static Top: curr
        Static Bottom: prev
        Flipping Top: prev (animates 0 to -90)
        Flipping Bottom: curr (animates 90 to 0)
      */}

            <div className="flip-card-top">{currentDigit}</div>
            <div className="flip-card-bottom">{isFlipping ? prevDigit : currentDigit}</div>

            {isFlipping && (
                <>
                    <div className="flip-card-top-flip">{prevDigit}</div>
                    <div className="flip-card-bottom-flip">{currentDigit}</div>
                </>
            )}
        </div>
    );
};

export default FlipCard;
