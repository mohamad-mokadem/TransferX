
// This script creates the Matrix-style background animation and interactive effects for the login page

document.addEventListener('DOMContentLoaded', function() {
    // Get reference to the matrix background container element
    const matrixBg = document.getElementById('matrix-bg');

    // Define character set for the Matrix effect - using only binary digits (1s and 0s) for a minimalist look
    const chars = "10";  // Simplified character set

    // Clear any existing content in the matrix background to ensure a clean start
    // This prevents duplicated elements if the script runs multiple times
    matrixBg.innerHTML = '';

    // Define function to create a single column of falling characters
    // This approach allows for continuous regeneration of columns
    const createColumn = () => {
        // Create a new div element for the column
        const column = document.createElement('div');
        column.className = 'matrix-column';

        // Position the column randomly across the viewport width
        // Using vw (viewport width) units ensures positioning works on all screen sizes
        column.style.left = Math.floor(Math.random() * 100) + 'vw';

        // Set a random animation duration between 4 and 8 seconds
        // This creates varied speeds for different columns
        const duration = Math.random() * 4 + 4;
        column.style.animationDuration = duration + 's';

        // Create a document fragment to hold all character elements
        // Using a fragment improves performance by minimizing DOM updates
        const fragment = document.createDocumentFragment();

        // Determine a random height for this column (between 10-25 characters)
        const columnHeight = Math.floor(Math.random() * 15) + 10;

        // Create individual character elements for this column
        for (let i = 0; i < columnHeight; i++) {
            const char = document.createElement('div');
            // Randomly choose either "1" or "0" for each character
            char.textContent = chars[Math.floor(Math.random() * chars.length)];
            // Add the character to the document fragment (not directly to DOM)
            fragment.appendChild(char);
        }

        // Add all characters to the column in a single DOM operation
        column.appendChild(fragment);
        // Add the complete column to the background container
        matrixBg.appendChild(column);

        // Set up self-regeneration: remove this column when animation completes and create a new one
        // This creates a continuous effect with columns constantly being replaced
        setTimeout(() => {
            column.remove();
            createColumn(); // Recursive call to create a new column
        }, duration * 1000); // Convert duration to milliseconds
    };

    // Set the number of columns to create initially
    // 30 columns creates a dense visual effect
    const columnCount = 30;

    // Create initial set of columns with staggered start times
    // This prevents all columns from appearing simultaneously
    for (let i = 0; i < columnCount; i++) {
        // Random delay between 0-1000ms for more natural appearance
        setTimeout(createColumn, Math.random() * 1000); // Shorter initial delay
    }

    // Add interactive hover effects to menu cards (if present on the page)
    const menuCards = document.querySelectorAll('.menu-card');
    menuCards.forEach(card => {
        // When mouse enters a card, add pulsing animation to its icon
        card.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.card-icon i');
            icon.classList.add('fa-beat'); // FontAwesome animation class
        });

        // When mouse leaves, remove the animation
        card.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.card-icon i');
            icon.classList.remove('fa-beat');
        });
    });

    // Add a subtle 3D parallax effect to the login container
    const container = document.querySelector('.container');
    if (container && window.innerWidth >= 768) {
        // Track mouse movement to create parallax effect
        document.addEventListener('mousemove', function(e) {
            // Calculate mouse position as offset from center of screen (-0.5 to 0.5)
            const mouseX = e.clientX / window.innerWidth - 0.5;
            const mouseY = e.clientY / window.innerHeight - 0.5;

            // Apply 3D rotation based on mouse position
            // The multiplier (2) controls the intensity of the effect
            container.style.transform = `perspective(1000px) rotateY(${mouseX * 2}deg) rotateX(${-mouseY * 2}deg)`;
        });

        // Reset the transform when mouse leaves the document
        // This prevents the container from staying at an angle
        document.addEventListener('mouseleave', function() {
            container.style.transform = 'none';
        });
    }
});