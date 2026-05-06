// This script implements the admin logging interface, allowing viewing and filtering of both server and user activity logs
// It provides real-time updating, filtering, and tab-based navigation between different log types
document.addEventListener('DOMContentLoaded', function() {

    // DOM ELEMENT REFERENCES


    // Elements for the Server Logs tab
    const logsContent = document.getElementById('logs-content');               // Container for server log entries
    const refreshButton = document.getElementById('refresh-button');           // Manual refresh button
    const autoRefreshCheckbox = document.getElementById('auto-refresh');       // Toggle for automatic refreshing
    const refreshIntervalSelect = document.getElementById('refresh-interval'); // Dropdown for refresh frequency
    const logLevelFilter = document.getElementById('log-level');               // Filter for log severity (INFO, WARNING, ERROR)
    const searchTextFilter = document.getElementById('search-text');           // Text search input field
    const clearFiltersButton = document.getElementById('clear-filters');       // Button to reset all filters
    const loadingIndicator = document.getElementById('loading-indicator');     // Loading spinner element

    // Elements for the User Logs tab
    const userLogsContent = document.getElementById('user-logs-content');      // Container for user log entries
    const userFilter = document.getElementById('user-filter');                 // Filter by username
    const actionFilter = document.getElementById('action-filter');             // Filter by action type (login, download, etc)
    const typeFilter = document.getElementById('type-filter');                 // Filter by user type (Admin, Regular)
    const clearUserFiltersButton = document.getElementById('clear-user-filters'); // Button to reset user filters
    const userLoadingIndicator = document.getElementById('user-loading-indicator'); // Loading spinner for user logs

    // Elements for Tab Navigation
    const tabButtons = document.querySelectorAll('.tab-btn');                  // Tab selector buttons
    const tabContents = document.querySelectorAll('.tab-content');             // Tab content containers


    // STATE VARIABLES


    let refreshInterval;                    // Holds the interval ID for auto-refresh timer
    let currentServerLogs = [];             // Cached array of all server logs from the latest fetch
    let currentUserLogs = [];               // Cached array of all user logs from the latest fetch
    let displayedServerLogIds = new Set();  // Tracks which server log IDs are currently displayed (for highlighting new logs)
    let displayedUserLogIds = new Set();    // Tracks which user log IDs are currently displayed (for highlighting new logs)
    let activeTab = 'server-logs';          // Currently active tab ID


    // INITIALIZATION

    // Fetch initial data for both tabs and set up auto-refresh
    fetchServerLogs();   // Load server logs on page load
    fetchUserLogs();     // Load user logs on page load
    setupAutoRefresh();  // Initialize auto-refresh based on default settings


    // EVENT LISTENERS


    // Manual refresh button - fetches new logs for the active tab only
    refreshButton.addEventListener('click', function() {
        if (activeTab === 'server-logs') {
            fetchServerLogs();
        } else {
            fetchUserLogs();
        }
    });

    // Auto-refresh configuration listeners
    autoRefreshCheckbox.addEventListener('change', setupAutoRefresh);    // Toggle auto-refresh on/off
    refreshIntervalSelect.addEventListener('change', setupAutoRefresh);  // Change refresh interval

    // Server logs filtering listeners - these apply filters in real-time
    logLevelFilter.addEventListener('change', filterServerLogs);         // Filter by log level
    searchTextFilter.addEventListener('input', filterServerLogs);        // Filter by text as user types
    clearFiltersButton.addEventListener('click', clearServerFilters);    // Clear all server filters

    // User logs filtering listeners - these apply filters in real-time
    userFilter.addEventListener('input', filterUserLogs);                // Filter by username as user types
    actionFilter.addEventListener('change', filterUserLogs);             // Filter by action type
    typeFilter.addEventListener('change', filterUserLogs);               // Filter by user type
    clearUserFiltersButton.addEventListener('click', clearUserFilters);  // Clear all user filters

    // Tab switching listeners - handle changing between server logs and user logs tabs
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');  // Get the target tab ID
            switchTab(tabId);                             // Switch to that tab
        });
    });

    /**
     * Switches between server logs and user logs tabs
     * Updates UI state and fetches data if needed
     *
     * @param {string} tabId - ID of the tab to switch to ('server-logs' or 'user-logs')
     */
    function switchTab(tabId) {
        // Update the active tab tracker
        activeTab = tabId;

        // Update visual indication of active tab button
        tabButtons.forEach(btn => {
            btn.classList.remove('active');  // Remove active class from all tabs
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');  // Add active class to selected tab
            }
        });

        // Update visibility of tab content sections
        tabContents.forEach(content => {
            content.classList.remove('active');  // Hide all tab content
            if (content.id === tabId) {
                content.classList.add('active');  // Show selected tab content
            }
        });

        // Lazy loading: fetch data for the active tab only if it's empty
        // This prevents unnecessary API calls when switching tabs
        if (tabId === 'server-logs' && currentServerLogs.length === 0) {
            fetchServerLogs();
        } else if (tabId === 'user-logs' && currentUserLogs.length === 0) {
            fetchUserLogs();
        }
    }

    /**
     * Sets up or clears the auto-refresh timer based on user preferences
     * Clears any existing interval and creates a new one if enabled
     */
    function setupAutoRefresh() {
        // Clear any existing refresh interval to avoid multiple timers
        clearInterval(refreshInterval);

        // If auto-refresh is enabled, set up a new timer
        if (autoRefreshCheckbox.checked) {
            // Get the selected refresh interval in milliseconds
            const interval = parseInt(refreshIntervalSelect.value, 10);

            // Set interval to fetch logs periodically
            refreshInterval = setInterval(function() {
                // Only fetch logs for the active tab to reduce unnecessary API calls
                if (activeTab === 'server-logs') {
                    fetchServerLogs();
                } else {
                    fetchUserLogs();
                }
            }, interval);
        }
        // If checkbox is unchecked, no new interval is created (manual refresh only)
    }

    /**
     * Fetches server logs from the API endpoint
     * Shows loading indicator, handles errors, and updates the display
     */
    function fetchServerLogs() {
        // Show loading indicator while fetching
        showLoading(loadingIndicator, true);

        // Make API request to fetch server logs
        fetch('/api/logs')
            .then(response => {
                // Check if the request was successful
                if (!response.ok) {
                    throw new Error('Failed to fetch server logs: ' + response.status);
                }
                // Parse the JSON response
                return response.json();
            })
            .then(data => {
                // Log received data for debugging
                console.log("Received server logs:", data);

                // Update the cached logs
                currentServerLogs = data;

                // Apply current filters to the new data
                filterServerLogs();
            })
            .catch(error => {
                // Log error to console
                console.error('Error fetching server logs:', error);

                // Show error message in the UI
                showError(logsContent, 'Failed to load server logs: ' + error.message);
            })
            .finally(() => {
                // Hide loading indicator when done (regardless of success/failure)
                showLoading(loadingIndicator, false);
            });
    }

    /**
     * Fetches user activity logs from the API endpoint
     * Shows loading indicator, handles errors, and updates the display
     */
    function fetchUserLogs() {
        // Show loading indicator while fetching
        showLoading(userLoadingIndicator, true);

        // Make API request to fetch user activity logs
        fetch('/api/user-logs')
            .then(response => {
                // Check if the request was successful
                if (!response.ok) {
                    throw new Error('Failed to fetch user logs: ' + response.status);
                }
                // Parse the JSON response
                return response.json();
            })
            .then(data => {
                // Log received data for debugging
                console.log("Received user logs:", data);

                // Update the cached logs
                currentUserLogs = data;

                // Apply current filters to the new data
                filterUserLogs();
            })
            .catch(error => {
                // Log error to console
                console.error('Error fetching user logs:', error);

                // Show error message in the UI
                showError(userLogsContent, 'Failed to load user logs: ' + error.message);
            })
            .finally(() => {
                // Hide loading indicator when done (regardless of success/failure)
                showLoading(userLoadingIndicator, false);
            });
    }

    /**
     * Shows or hides a loading indicator element
     *
     * @param {HTMLElement} indicator - Loading spinner element to control
     * @param {boolean} show - Whether to show (true) or hide (false) the indicator
     */
    function showLoading(indicator, show) {
        // Toggle the 'active' class based on show parameter
        indicator.classList.toggle('active', show);
    }

    /**
     * Displays an error message in the log table
     *
     * @param {HTMLElement} container - Table container to show error in
     * @param {string} message - Error message to display
     */
    function showError(container, message) {
        // Create a table row with an error message spanning all columns
        container.innerHTML = `
            <tr>
                <td colspan="4" class="error-message">
                    ${escapeHtml(message)}
                </td>
            </tr>
        `;
    }

    /**
     * Escapes HTML special characters to prevent XSS attacks
     * Critical security function for safely displaying user-generated content
     *
     * @param {string} text - Text to sanitize
     * @returns {string} - HTML-safe escaped text
     */
    function escapeHtml(text) {
        // Handle undefined or null values
        if (text === undefined || text === null) {
            return '';
        }

        // Use DOM API to safely escape HTML - creates a text node which automatically escapes HTML
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Applies selected filters to server logs and updates the display
     * Called when filter values change or new logs are fetched
     */
    function filterServerLogs() {
        // Get current filter values
        const levelFilter = logLevelFilter.value;
        const searchText = searchTextFilter.value.toLowerCase();

        // Start with a copy of all logs
        let filteredLogs = [...currentServerLogs];

        // Apply log level filter (INFO, WARNING, ERROR)
        if (levelFilter !== 'all') {
            filteredLogs = filteredLogs.filter(log =>
                log.level && log.level.toLowerCase() === levelFilter.toLowerCase()
            );
        }

        // Apply text search filter (searches in both message and timestamp)
        if (searchText) {
            filteredLogs = filteredLogs.filter(log =>
                (log.message && log.message.toLowerCase().includes(searchText)) ||
                (log.timestamp && log.timestamp.toLowerCase().includes(searchText))
            );
        }

        // Update the display with filtered logs
        displayServerLogs(filteredLogs);
    }

    /**
     * Applies selected filters to user logs and updates the display
     * Called when filter values change or new logs are fetched
     */
    function filterUserLogs() {
        // Get current filter values
        const userValue = userFilter.value.toLowerCase();
        const actionValue = actionFilter.value.toLowerCase();
        const typeValue = typeFilter.value.toLowerCase();

        // Start with a copy of all logs
        let filteredLogs = [...currentUserLogs];

        // Apply username filter (partial match)
        if (userValue) {
            filteredLogs = filteredLogs.filter(log =>
                log.user && log.user.toLowerCase().includes(userValue)
            );
        }

        // Apply action type filter with special handling for common categories
        if (actionValue !== 'all') {
            filteredLogs = filteredLogs.filter(log => {
                if (!log.action) return false;

                const action = log.action.toLowerCase();

                // Handle special action categories with common prefixes
                return actionValue === 'view' ? action.includes('view') :
                       actionValue === 'access' ? action.includes('access') :
                       actionValue === 'download' ? action.includes('download') :
                       actionValue === 'upload' ? action.includes('upload') :
                       actionValue === 'delete' ? action.includes('delete') :
                       action.includes(actionValue); // Fallback to simple substring match
            });
        }

        // Apply user type filter (Admin/Regular)
        if (typeValue !== 'all') {
            filteredLogs = filteredLogs.filter(log =>
                log.type && log.type.toLowerCase() === typeValue
            );
        }

        // Update the display with filtered logs
        displayUserLogs(filteredLogs);
    }

    /**
     * Clears all server log filters and resets to default values
     */
    function clearServerFilters() {
        // Reset dropdown to show all log levels
        logLevelFilter.value = 'all';

        // Clear search text input
        searchTextFilter.value = '';

        // Re-apply filters (now with default values)
        filterServerLogs();
    }

    /**
     * Clears all user log filters and resets to default values
     */
    function clearUserFilters() {
        // Clear username search input
        userFilter.value = '';

        // Reset dropdowns to show all values
        actionFilter.value = 'all';
        typeFilter.value = 'all';

        // Re-apply filters (now with default values)
        filterUserLogs();
    }

    /**
      Renders the filtered server logs in the table
      Highlights new entries and color-codes by log level
     *
     * @param {Array} logs - Array of log objects to display
     */

    function displayServerLogs(logs) {
        // Handle empty results
        if (!logs || logs.length === 0) {
            // Show "no results" message
            logsContent.innerHTML = `
                <tr>
                    <td colspan="3" class="no-logs">No server logs found matching your criteria</td>
                </tr>
            `;
            return;
        }

        // Track which log IDs are new since last display update
        const newLogIds = new Set(logs.map(log => log.id));
        const idsToDisplay = new Set(newLogIds);

        // Build HTML for log entries
        let html = '';

        logs.forEach(log => {
            // Check if this is a newly added log since last refresh
            const isNewEntry = !displayedServerLogIds.has(log.id);

            // Create CSS classes for styling based on log level and newness
            const logClass = `log-entry log-${(log.level || 'info').toLowerCase()} ${isNewEntry ? 'log-new' : ''}`;

            // Create a table row for this log entry
            html += `
                <tr class="${logClass}">
                    <td class="timestamp">${escapeHtml(log.timestamp || '')}</td>
                    <td class="level">${escapeHtml(log.level || '')}</td>
                    <td class="message">${escapeHtml(log.message || '')}</td>
                </tr>
            `;
        });

        // Update the table with all log entries
        logsContent.innerHTML = html;

        // Update the set of displayed log IDs for next comparison
        displayedServerLogIds = idsToDisplay;
    }

    /**
     * Renders the filtered user logs in the table
     * Highlights new entries and color-codes by action type
     *
     * @param {Array} logs - Array of log objects to display
     */
    function displayUserLogs(logs) {
        // Handle empty results
        if (!logs || logs.length === 0) {
            // Show "no results" message
            userLogsContent.innerHTML = `
                <tr>
                    <td colspan="4" class="no-logs">No user logs found matching your criteria</td>
                </tr>
            `;
            return;
        }

        // Track which log IDs are new since last display update
        const newLogIds = new Set(logs.map(log => log.id));
        const idsToDisplay = new Set(newLogIds);

        // Build HTML for log entries
        let html = '';

        logs.forEach(log => {
            // Check if this is a newly added log since last refresh
            const isNewEntry = !displayedUserLogIds.has(log.id);

            // Start building CSS classes for this log entry
            let logClass = 'log-entry';

            // Add 'new' class for highlighting if this is a new entry
            if (isNewEntry) {
                logClass += ' log-new';
            }

            // Add special classes based on action type for color-coding
            if (log.action) {
                if (log.action.includes('login') && !log.action.includes('failed')) {
                    // Successful login actions
                    logClass += ' log-login';
                } else if (log.action.includes('failed')) {
                    // Any failed actions
                    logClass += ' log-failed';
                } else if (log.action.includes('delete')) {
                    // Deletion actions
                    logClass += ' log-delete';
                }
            }

            // Special highlighting for admin users
            if (log.type && log.type.toLowerCase() === 'admin') {
                logClass += ' log-admin';
            }

            // Create a table row for this log entry
            html += `
                <tr class="${logClass}">
                    <td class="timestamp">${escapeHtml(log.timestamp || '')}</td>
                    <td>${escapeHtml(log.user || '')}</td>
                    <td class="action">${escapeHtml(log.action || '')}</td>
                    <td>${escapeHtml(log.type || 'N/A')}</td>
                </tr>
            `;
        });

        // Update the table with all log entries
        userLogsContent.innerHTML = html;

        // Update the set of displayed log IDs for next comparison
        displayedUserLogIds = idsToDisplay;
    }
});