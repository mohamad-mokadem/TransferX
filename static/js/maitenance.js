// Simple Matrix background effect for the maintenance page
// This script creates a visual effect of falling binary digits (1s and 0s)
// to maintain the cybersecurity aesthetic while showing the maintenance message
document.addEventListener('DOMContentLoaded', function() {
    // Get reference to the matrix background container element
    const matrixBg = document.getElementById('matrix-bg');

    // Define the character set for the matrix effect - only binary digits for simplicity
    const chars = "10";

    // Calculate number of columns based on screen width
    // Using wider spacing (60px) for a less dense, calmer effect appropriate for maintenance page
    const columnsCount = Math.floor(window.innerWidth / 60);

    // Create each column of falling characters
    for (let i = 0; i < columnsCount; i++) {
        // Create a new div element to represent a column
        const column = document.createElement('div');

        // Apply the matrix-column CSS class for styling
        column.className = 'matrix-column';

        // Position the column horizontally with 60px spacing
        column.style.left = (i * 60) + 'px';

        // Set random timing parameters for more natural appearance
        // Each column starts and moves at different speeds
        const delay = Math.random() * 2;                // Random delay up to 2 seconds before animation begins
        const duration = 15 + Math.random() * 20;       // Animation speed between 15-35 seconds (slower for maintenance page)

        // Apply timing parameters to the column's CSS
        column.style.animationDelay = delay + 's';      // When the animation starts
        column.style.animationDuration = duration + 's'; // How long the animation takes

        // Determine random height for this column (between 10-20 characters)
        // Using shorter columns for a lighter visual effect
        const columnHeight = Math.floor(Math.random() * 10) + 10;

        // Create each individual character in the column
        for (let j = 0; j < columnHeight; j++) {
            // Create a new div element for this character
            const char = document.createElement('div');

            // Randomly choose either "1" or "0" for this character
            char.textContent = chars.charAt(Math.floor(Math.random() * chars.length));

            // Add the character to the column
            column.appendChild(char);
        }

        // Add the complete column to the background container
        matrixBg.appendChild(column);
    }

    // Note: Unlike other pages, the maintenance version doesn't include column regeneration
    // or interactive elements since it's meant to be a simpler, static background
});