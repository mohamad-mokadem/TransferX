// Registration Page Dynamic Interactions and Validation

document.addEventListener('DOMContentLoaded', () => {
    // Grab all important form elements
    const registrationForm = document.getElementById('registration-form');
    const username = document.getElementById('username');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirm_password');
    const passwordInfo = document.getElementById('password-info');
    const usernameInfo = document.getElementById('username-info');
    const usernameStatus = document.getElementById('username-status');
    const generatePasswordBtn = document.getElementById('generate-password');
    const generateUsernameBtn = document.getElementById('generate-username');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const registerButton = document.getElementById('register-button');
    const matrixBg = document.getElementById('matrix-bg');

    // Prevent rapid API calls when checking username
    let usernameCheckTimeout;

    // Toggle password visibility (show/hide)
    function togglePasswordVisibility() {
        // Switch between text and password input types
        const type = password.type === 'password' ? 'text' : 'password';
        password.type = type;
        confirmPassword.type = type;

        // Update eye icon to reflect current visibility
        const icon = togglePasswordBtn.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    }

    // Check if password meets security requirements
    function isPasswordValid(pwd) {
        return pwd.length >= 8 &&           // At least 8 characters
               /[A-Z]/.test(pwd) &&         // Contains uppercase letter
               /[a-z]/.test(pwd) &&         // Contains lowercase letter
               /[0-9]/.test(pwd) &&         // Contains number
               /[!@#$&]/.test(pwd);         // Contains special character
    }

    // Display temporary notification message
    function showFlashMessage(message, type) {
        // Create flash message container if it doesn't exist
        const flashContainer = document.querySelector('.flash-messages');
        const flashElement = document.createElement('div');
        flashElement.className = `flash ${type}`;

        // Add appropriate icon based on message type
        const icon = type === 'success' ? 'check-circle' : 'exclamation-circle';
        flashElement.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;

        // Add message to container
        flashContainer.appendChild(flashElement);

        // Automatically remove message after 5 seconds
        setTimeout(() => {
            flashElement.style.opacity = '0';
            flashElement.style.transform = 'translateY(-10px)';
            flashElement.style.transition = 'all 0.3s ease';

            // Completely remove from DOM
            setTimeout(() => flashElement.remove(), 300);
        }, 5000);
    }

    // Check if username is available via server API
    function checkUsernameUniqueness(name) {
        fetch(`/check_username?username=${encodeURIComponent(name)}`)
            .then(res => res.ok ? res.json() : Promise.reject())
            .then(data => {
                if (data.exists) {
                    // Username is taken
                    usernameStatus.innerHTML = "<i class='fas fa-times-circle'></i> Username already exists";
                    usernameStatus.className = "flash error";
                    registerButton.disabled = true;
                } else {
                    // Username is available
                    usernameStatus.innerHTML = "<i class='fas fa-check-circle'></i> Username is available";
                    usernameStatus.className = "flash success";
                    registerButton.disabled = false;
                }
                usernameStatus.style.display = 'block';
            })
            .catch(() => {
                // API call failed
                usernameStatus.innerHTML = "<i class='fas fa-exclamation-triangle'></i> Error checking availability";
                usernameStatus.className = "flash error";
                usernameStatus.style.display = 'block';
            });
    }

    // Randomize array elements (used for password generation)
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // Event Listeners for Interactive Form Behavior

    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);

    // Dynamic username validation
    username.addEventListener('input', () => {
        const value = username.value;

        // Validate username length
        if (value.length < 5 || value.length > 20) {
            usernameInfo.style.color = '#f44336'; // Red for invalid
        } else {
            usernameInfo.style.color = '#aaa'; // Default color
        }

        // Debounce username availability check
        clearTimeout(usernameCheckTimeout);

        if (value.length >= 5) {
            // Prepare UI for availability check
            usernameInfo.style.display = 'none';
            usernameStatus.textContent = "Checking availability...";
            usernameStatus.className = "flash";
            usernameStatus.style.backgroundColor = "rgba(255, 193, 7, 0.8)";
            usernameStatus.style.display = 'block';

            // Check username after short delay
            usernameCheckTimeout = setTimeout(() => {
                checkUsernameUniqueness(value);
            }, 500);
        } else {
            // Username too short
            usernameStatus.style.display = 'none';
            usernameInfo.style.display = 'block';
        }
    });

    // Real-time password validation
    password.addEventListener('input', () => {
        const value = password.value;

        if (!value) {
            // Default instruction message
            passwordInfo.textContent = "Password must be at least 8 characters with uppercase, lowercase, number and special character (!@#$&)";
            passwordInfo.style.color = "#aaa";
        } else if (!isPasswordValid(value)) {
            // Password doesn't meet requirements
            passwordInfo.textContent = "Password requirements not met";
            passwordInfo.style.color = "#f44336";
        } else {
            // Password meets all requirements
            passwordInfo.textContent = "Password meets requirements";
            passwordInfo.style.color = "#4caf50";
        }
    });

    // Confirm password matching
    confirmPassword.addEventListener('input', () => {
        // Change border color based on password match
        confirmPassword.style.borderColor = password.value === confirmPassword.value ? "#4caf50" : "#f44336";
    });

    // Final form submission validation
    registrationForm.addEventListener('submit', event => {
        const pwd = password.value;
        const confirm = confirmPassword.value;

        // Check password matching
        if (pwd !== confirm) {
            showFlashMessage("Passwords don't match!", "error");
            confirmPassword.focus();
            event.preventDefault();
            return;
        }

        // Check password security requirements
        if (!isPasswordValid(pwd)) {
            showFlashMessage("Password must be at least 8 characters with uppercase, lowercase, number and special character (!@#$&)", "error");
            password.focus();
            event.preventDefault();
        }
    });

    // Generate Secure Password Button
    generatePasswordBtn.addEventListener('click', () => {
        // Character sets for diverse password generation
        const lowercase = 'abcdefghijkmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        const numbers = '23456789';
        const specialChars = '!@#$&';
        let pwd = '';

        // Ensure at least one character from each required category
        pwd += lowercase[Math.floor(Math.random() * lowercase.length)];
        pwd += uppercase[Math.floor(Math.random() * uppercase.length)];
        pwd += numbers[Math.floor(Math.random() * numbers.length)];
        pwd += specialChars[Math.floor(Math.random() * specialChars.length)];

        // Add more random characters
        for (let i = 0; i < 5; i++) {
            const allChars = lowercase + uppercase + numbers;
            pwd += allChars[Math.floor(Math.random() * allChars.length)];
        }

        // Randomize character positions
        pwd = shuffleArray(pwd.split('')).join('');

        // Set password fields
        password.value = pwd;
        confirmPassword.value = pwd;

        // Trigger validation checks
        password.dispatchEvent(new Event('input'));
        confirmPassword.dispatchEvent(new Event('input'));

        // Temporarily show password
        password.type = 'text';
        confirmPassword.type = 'text';
        togglePasswordBtn.querySelector('i').classList.replace('fa-eye', 'fa-eye-slash');

        // Hide password after 2 seconds
        setTimeout(() => {
            password.type = 'password';
            confirmPassword.type = 'password';
            togglePasswordBtn.querySelector('i').classList.replace('fa-eye-slash', 'fa-eye');
        }, 2000);

        // Show success message
        showFlashMessage("Password generated successfully! Visible for 2 seconds.", "success");
    });

    // Generate Username Button
    generateUsernameBtn.addEventListener('click', () => {
        // Word lists for creative username generation
        const adjectives = [
            'happy', 'swift', 'clever', 'brave', 'mighty', 'silent',
            'calm', 'wise', 'noble', 'quick', 'bright', 'smart',
            'agile', 'bold', 'epic', 'cool', 'cyber', 'digital',
            'elite', 'fierce'
        ];
        const nouns = [
            'wolf', 'eagle', 'tiger', 'hawk', 'lion', 'fox',
            'bear', 'shark', 'puma', 'falcon', 'dragon', 'phoenix',
            'raven', 'panther', 'ninja', 'knight', 'wizard',
            'warrior', 'hunter'
        ];

        // Generate random username components
        const randomNum = Math.floor(Math.random() * 900) + 100;
        const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];

        // Combine username parts
        const generatedUsername = `${adjective}_${noun}${randomNum}`;

        // Set and validate username
        username.value = generatedUsername;
        checkUsernameUniqueness(generatedUsername);
        showFlashMessage("Username generated successfully!", "success");
    });

    // Matrix Rain Background Animation Setup
    const matrixChars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";

    // Create a single falling character column
    function createMatrixColumn() {
        const column = document.createElement('div');
        column.className = 'matrix-column';

        // Randomize column position and animation
        column.style.left = `${Math.floor(Math.random() * 100)}vw`;
        const duration = Math.random() * 10 + 5;
        column.style.animationDuration = `${duration}s`;

        // Generate random number of characters
        const height = Math.floor(Math.random() * 30) + 20;

        // Fill column with random characters
        for (let i = 0; i < height; i++) {
            const char = document.createElement('div');
            char.textContent = matrixChars[Math.floor(Math.random() * matrixChars.length)];
            column.appendChild(char);
        }

        // Add column to background
        matrixBg.appendChild(column);

        // Remove and replace column after animation
        setTimeout(() => {
            column.remove();
            createMatrixColumn();
        }, duration * 1000);
    }

    // Initialize matrix columns
    const numberOfColumns = window.innerWidth < 768 ? 15 : 30;
    for (let i = 0; i < numberOfColumns; i++) {
        setTimeout(createMatrixColumn, Math.random() * 5000);
    }

    // Animate form elements on page load
    const formElements = document.querySelectorAll('.form-group');
    formElements.forEach((el, i) => {
        // Initial hidden state
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.3s ease';

        // Staggered fade-in animation
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 100 + i * 100);
    });
});