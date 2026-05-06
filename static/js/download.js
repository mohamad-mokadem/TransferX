// Helper function to format bytes into a human-readable format
// This converts raw byte values into KB, MB, GB, etc. for better user understanding
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;  // Binary kilobyte definition (not 1000)
    const dm = decimals < 0 ? 0 : decimals;  // Make sure decimals is not negative
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];  // Available size units
    const i = Math.floor(Math.log(bytes) / Math.log(k));  // Calculate appropriate unit index
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];  // Format with proper unit
}

// Main initialization when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function () {
    // Get references to DOM elements
    const downloadForm = document.getElementById('downloadForm');
    const filenameInput  = document.getElementById('filenameInput');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const progressContainer = document.getElementById('progressContainer');
    const downloadButton = document.getElementById('downloadButton');
    const transferInfo = document.getElementById('transferInfo');
    const bytesTransferred = document.getElementById('bytesTransferred');
    const totalBytes = document.getElementById('totalBytes');
    const transferRate = document.getElementById('transferRate');

    // Minimum time to show download progress (prevents UI flickering and disappearing quickly for small files)
    const MIN_DOWNLOAD_TIME = 2000; // milliseconds

    // Set up the form submission handler if the form exists on the page
    if (downloadForm) {
        downloadForm.addEventListener('submit', function (e) {
            e.preventDefault();  // Prevent normal form submission

            // Get and validate the filename
            const filename = filenameInput.value.trim();
            if (!filename) {
                alert('Please enter a filename');
                return;
            }

            // Initialize UI for download process
            progressContainer.style.display = 'block';  // Show progress bar
            transferInfo.style.display = 'block';  // Show transfer statistics
            progressBar.style.width = '0%';  // Reset progress bar
            progressText.textContent = '0%';  // Reset progress text
            bytesTransferred.textContent = '0 Bytes';  // Reset bytes counter
            totalBytes.textContent = 'Calculating...';  // Show calculating until file size is known
            downloadButton.disabled = true;  // Disable button during download

            // Track timing for transfer rate calculation
            const startTime = Date.now();
            let lastUpdateTime = startTime;
            let fileSize = 0;
            let downloaded = 0;

            // Prepare form data for the AJAX request
            const formData = new FormData();
            formData.append('filename', filename);

            // Set up the AJAX request
            const xhr = new XMLHttpRequest();
            xhr.responseType = 'blob';  // Request binary data response (file)

            // Set up progress tracking
            xhr.onprogress = function (e) {
                if (e.lengthComputable) {  // Only if progress can be calculated
                    fileSize = e.total;
                    downloaded = e.loaded;

                    // Update total size display when first received
                    if (totalBytes.textContent === 'Calculating...') {
                        totalBytes.textContent = formatBytes(fileSize);
                    }

                    // Update progress indicators (cap at 99% until fully complete)
                    const percentComplete = Math.min(99, (downloaded / fileSize) * 100);
                    progressBar.style.width = percentComplete + '%';
                    progressText.textContent = Math.round(percentComplete) + '%';
                    bytesTransferred.textContent = formatBytes(downloaded);

                    // Update transfer rate every 500ms (not on every progress event)
                    // This reduces CPU usage and makes the display more readable
                    const now = Date.now();
                    if (now - lastUpdateTime > 500) {
                        const elapsedSeconds = (now - startTime) / 1000;
                        const bytesPerSecond = downloaded / elapsedSeconds;
                        transferRate.textContent = formatBytes(bytesPerSecond) + '/s';
                        lastUpdateTime = now;
                    }
                }
            };

            // Handle successful download completion
            xhr.onload = function () {
                if (xhr.status === 200 && xhr.response) {
                    const blob = xhr.response;  // Get binary file data

                    // Try to get filename from Content-Disposition header if available
                    const contentDisposition = xhr.getResponseHeader('Content-Disposition');
                    let downloadFilename = filename;

                    if (contentDisposition && contentDisposition.includes('filename=')) {
                        const match = contentDisposition.match(/filename="?(.+?)"?$/);
                        if (match) {
                            downloadFilename = match[1];
                        }
                    }

                    // Create a temporary URL for the downloaded blob
                    const downloadUrl = window.URL.createObjectURL(blob);

                    // Create an invisible link element to trigger the browser's download
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = downloadFilename;
                    document.body.appendChild(a);

                    // Calculate how long to wait before triggering download
                    // This ensures progress UI is visible for at least MIN_DOWNLOAD_TIME
                    const downloadEndTime = Date.now();
                    const downloadDuration = downloadEndTime - startTime;
                    const remainingTime = Math.max(0, MIN_DOWNLOAD_TIME - downloadDuration);

                    // Wait the remaining time before completing download
                    setTimeout(() => {
                        a.click();  // Trigger the download
                        window.URL.revokeObjectURL(downloadUrl);  // Clean up the temporary URL
                        document.body.removeChild(a);  // Remove the temporary link

                        // Update UI to 100% complete
                        progressBar.style.width = '100%';
                        progressText.textContent = '100%';
                        bytesTransferred.textContent = formatBytes(fileSize);

                        // Notify user of successful download
                        alert(`The file "${downloadFilename}" was downloaded successfully.`);

                        // Reset form and UI
                        downloadForm.reset();
                        downloadButton.disabled = false;
                        progressContainer.style.display = 'none';
                        transferInfo.style.display = 'none';
                    }, remainingTime);
                } else {
                    // Handle HTTP error or empty response
                    alert('Download failed. Please check if the file exists.');
                    resetUI();
                }
            };

            // Handle network errors
            xhr.onerror = function () {
                alert('Network error during download.');
                resetUI();
            };

            // Send the download request
            xhr.open('POST', downloadForm.action || window.location.href, true);
            xhr.send(formData);

            // Helper function to reset UI after errors
            function resetUI() {
                downloadButton.disabled = false;
                progressContainer.style.display = 'none';
                transferInfo.style.display = 'none';
            }
        });
    }
});