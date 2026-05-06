function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function formatDate(date) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(date).toLocaleDateString(undefined, options);
}

document.addEventListener('DOMContentLoaded', function () {
    const uploadForm = document.getElementById('uploadForm');
    const fileInput = document.getElementById('fileInput');
    const fileInputLabel = document.querySelector('.file-input-label .file-input-text');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const progressContainer = document.getElementById('progressContainer');
    const uploadButton = document.getElementById('uploadButton');
    const transferInfo = document.getElementById('transferInfo');
    const bytesTransferred = document.getElementById('bytesTransferred');
    const totalBytes = document.getElementById('totalBytes');
    const transferRate = document.getElementById('transferRate');

    // File preview elements
    const filePreviewContainer = document.getElementById('filePreviewContainer');
    const filePreviewName = document.getElementById('filePreviewName');
    const fileType = document.getElementById('fileType');
    const fileSize = document.getElementById('fileSize');
    const fileModified = document.getElementById('fileModified');
    const previewThumbnail = document.getElementById('previewThumbnail');
    const removeFileBtn = document.getElementById('removeFileBtn');

    const MIN_UPLOAD_TIME = 4000;

    // Handle file selection and preview
    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];

        if (file) {
            uploadButton.disabled = false;
            fileInputLabel.textContent = file.name;
            displayFilePreview(file);
        } else {
            uploadButton.disabled = true;
            fileInputLabel.textContent = 'Choose a file';
            filePreviewContainer.style.display = 'none';
        }
    });

    // Remove selected file
    removeFileBtn.addEventListener('click', () => {
        fileInput.value = '';
        fileInputLabel.textContent = 'Choose a file';
        uploadButton.disabled = true;
        filePreviewContainer.style.display = 'none';
    });

    // Reset UI after error
    function resetUploadUI() {
        console.log("Resetting UI");
        uploadButton.disabled = false;
        progressContainer.style.display = 'none';
        transferInfo.style.display = 'none';
    }

    // Handle file preview generation
    function displayFilePreview(file) {
        // Show file preview container
        filePreviewContainer.style.display = 'block';

        // Set file info
        filePreviewName.textContent = file.name;
        fileType.textContent = file.type || 'Unknown';
        fileSize.textContent = formatBytes(file.size);
        fileModified.textContent = formatDate(file.lastModified);

        // Set appropriate icon based on file type
        let iconClass = 'fa-file';
        let fileTypeClass = '';

        if (file.type.startsWith('image/')) {
            iconClass = 'fa-file-image';
            fileTypeClass = 'file-icon-image';
        } else if (file.type === 'application/pdf') {
            iconClass = 'fa-file-pdf';
            fileTypeClass = 'file-icon-pdf';
        } else if (file.type.includes('word') || file.type.includes('document')) {
            iconClass = 'fa-file-word';
            fileTypeClass = 'file-icon-doc';
        } else if (file.type.includes('spreadsheet') || file.type.includes('excel')) {
            iconClass = 'fa-file-excel';
            fileTypeClass = 'file-icon-excel';
        } else if (file.type.includes('csv')) {
            iconClass = 'fa-file-csv';
            fileTypeClass = 'file-icon-csv';
        } else if (file.type.includes('zip') || file.type.includes('compressed') || file.type.includes('archive')) {
            iconClass = 'fa-file-zipper';
            fileTypeClass = 'file-icon-zip';
        } else if (file.type.startsWith('audio/')) {
            iconClass = 'fa-file-audio';
            fileTypeClass = 'file-icon-audio';
        } else if (file.type.startsWith('video/')) {
            iconClass = 'fa-file-video';
            fileTypeClass = 'file-icon-video';
        } else if (file.type.includes('javascript') || file.type.includes('css') || file.type.includes('html') ||
                  file.type.includes('json') || file.type.includes('xml') || file.name.match(/\.(py|java|c|cpp|cs|php|rb|go|ts|jsx)$/i)) {
            iconClass = 'fa-file-code';
            fileTypeClass = 'file-icon-code';
        } else if (file.type.includes('text') || file.name.match(/\.(txt|md|rtf|log)$/i)) {
            iconClass = 'fa-file-lines';
            fileTypeClass = 'file-icon-text';
        }

        // Update icon
        previewThumbnail.innerHTML = `<i class="fas ${iconClass} file-icon ${fileTypeClass}"></i>`;
    }

    uploadForm.addEventListener('submit', function (e) {
        e.preventDefault();
        console.log("Form submitted");

        if (!fileInput.files[0]) {
            alert('Please select a file');
            return;
        }

        const file = fileInput.files[0];
        const formData = new FormData();
        formData.append('file', file);

        progressContainer.style.display = 'block';
        transferInfo.style.display = 'block';
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        uploadButton.disabled = true;

        totalBytes.textContent = formatBytes(file.size);
        bytesTransferred.textContent = '0 Bytes';

        const startTime = Date.now();
        let lastUpdateTime = startTime;

        const xhr = new XMLHttpRequest();
        console.log("XHR created:", !!xhr);

        xhr.upload.addEventListener('progress', function (e) {
            if (e.lengthComputable) {
                const percentComplete = Math.min(99, (e.loaded / e.total) * 100);
                progressBar.style.width = percentComplete + '%';
                progressText.textContent = Math.round(percentComplete) + '%';
                bytesTransferred.textContent = formatBytes(e.loaded);

                const now = Date.now();
                if (now - lastUpdateTime > 500) {
                    const elapsedSeconds = (now - startTime) / 1000;
                    if (elapsedSeconds > 0) {
                        const bytesPerSecond = e.loaded / elapsedSeconds;
                        if (transferRate) {  // Check if element exists
                            transferRate.textContent = formatBytes(bytesPerSecond) + '/s';
                        }
                    }
                    lastUpdateTime = now;
                }
            }
        });

        xhr.addEventListener('load', function () {
            console.log("XHR load event triggered");
            progressBar.style.width = '100%';
            progressText.textContent = '100%';
            bytesTransferred.textContent = formatBytes(file.size);

            const uploadEndTime = Date.now();
            const uploadDuration = uploadEndTime - startTime;
            const remainingTime = Math.max(0, MIN_UPLOAD_TIME - uploadDuration);

            setTimeout(function () {
                console.log("Processing response");
                try {
                    const response = JSON.parse(xhr.responseText);

                    if (response.status === 'file_exists') {
                        // First ask if the user wants to continue or cancel
                        const continueBool = confirm(
                            'A file with this name already exists.\n\n' +
                            'Click OK to continue or Cancel to abort the upload.'
                        );

                        if (!continueBool) {
                            // User chose to cancel the upload
                            resetUploadUI();
                            alert('Upload canceled.');
                            return;
                        }

                        // If user wants to continue, ask for overwrite or new version
                        const overwriteChoice = confirm(
                            'Do you want to overwrite the existing file?\n\n' +
                            'Click OK to overwrite the existing file.\n' +
                            'Click Cancel to upload as a new version.'
                        );

                        const decision = overwriteChoice ? 'OVERWRITE' : 'NEW_VERSION';

                        const decisionXHR = new XMLHttpRequest();
                        decisionXHR.onload = function () {
                            if (decisionXHR.status === 200) {
                                alert('The file "' + file.name + '" was uploaded successfully.');
                                window.location.href = window.location.pathname;
                            } else {
                                alert('Upload failed after your choice. Please try again.');
                                resetUploadUI();
                            }
                        };
                        decisionXHR.onerror = function () {
                            alert('Network error during second upload attempt.');
                            resetUploadUI();
                        };

                        decisionXHR.open('POST', `/upload?decision=${decision}`, true);
                        const newFormData = new FormData();
                        newFormData.append('file', file);
                        decisionXHR.send(newFormData);
                        return;
                    }
                } catch (e) {
                    console.log("Error parsing response:", e);
                    // Continue if response isn't JSON
                }

                if (xhr.status === 200) {
                    alert('The file "' + file.name + '" was uploaded successfully.');
                    window.location.href = window.location.pathname;
                } else {
                    alert('Upload failed. Please try again.');
                    resetUploadUI();
                }
            }, remainingTime);
        });

        xhr.addEventListener('error', function () {
            console.log("XHR error event triggered");
            alert('Network error during upload. Please try again.');
            resetUploadUI();
        });

        xhr.open('POST', uploadForm.action || window.location.href, true);
        xhr.send(formData);
    });
});