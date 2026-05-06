// Matrix background effect implementation for the dashboard page
// This creates the visual effect of falling binary digits (1s and 0s)
document.addEventListener('DOMContentLoaded', function() {
    // Get reference to the background container element
    const matrixBg = document.getElementById('matrix-bg');

    // Set of characters to use in the matrix (only binary digits for a minimalist look)
    const chars = "10";

    // Calculate how many columns we need based on screen width
    // We want one column every 30px, so divide window width by 30
    const columnsCount = Math.floor(window.innerWidth / 30); // More columns by reducing spacing

    // Create each individual column of falling digits
    for (let i = 0; i < columnsCount; i++) {
        // Create a new div element for this column
        const column = document.createElement('div');

        // Add the CSS class for styling the column
        column.className = 'matrix-column';

        // Position the column horizontally at 30px intervals
        column.style.left = (i * 30) + 'px'; // Closer columns

        // Configure the animation timing for more dynamic appearance
        // Each column starts and moves at slightly different speeds for natural effect
        const delay = Math.random() * 0.5; // Random delay up to 0.5 seconds before animation starts
        const duration = 5 + Math.random() * 10; // Animation lasts between 5-15 seconds

        // Apply the animation timing to the column's CSS
        column.style.animationDelay = delay + 's';
        column.style.animationDuration = duration + 's';

        // Determine a random height for this column (between 10-25 characters)
        const columnHeight = Math.floor(Math.random() * 15) + 10;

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

    // Interactive effects for menu cards on dashboard
    // This adds animation effects when hovering over menu options
    const menuCards = document.querySelectorAll('.menu-card');

    // Add event listeners to each menu card
    menuCards.forEach(card => {
        // When mouse enters the card, add pulsing animation to the icon
        card.addEventListener('mouseenter', function() {
            // Find the icon element within this card
            const icon = this.querySelector('.card-icon i');

            // Add FontAwesome's beat animation class
            icon.classList.add('fa-beat');
        });

        // When mouse leaves the card, stop the animation
        card.addEventListener('mouseleave', function() {
            // Find the icon element within this card
            const icon = this.querySelector('.card-icon i');

            // Remove the animation class
            icon.classList.remove('fa-beat');
        });
    });
});