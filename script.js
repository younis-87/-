// ============================================
// Text to Image Converter - JavaScript
// ============================================

// DOM Elements
const postTextArea = document.getElementById('postText');
const dateInput = document.getElementById('dateInput');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const downloadBtn = document.getElementById('downloadBtn');
const previewText = document.getElementById('previewText');
const previewDate = document.getElementById('previewDate');
const previewContainer = document.getElementById('previewContainer');
const toast = document.getElementById('toast');

// Initialize date input with today's date
function initializeDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    updatePreviewDate();
}

// Update preview text
function updatePreviewText() {
    if (postTextArea.value.trim()) {
        previewText.textContent = postTextArea.value;
        downloadBtn.disabled = false;
    } else {
        previewText.textContent = 'سيظهر النص هنا عند الكتابة...';
        downloadBtn.disabled = true;
    }
}

// Update preview date
function updatePreviewDate() {
    const date = new Date(dateInput.value);
    const formattedDate = date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    previewDate.textContent = formattedDate;
}

// Show toast notification
function showToast(message, duration = 2000) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Copy text to clipboard
function copyToClipboard() {
    if (!postTextArea.value.trim()) {
        showToast('لا يوجد نص لنسخه');
        return;
    }

    navigator.clipboard.writeText(postTextArea.value).then(() => {
        const originalText = copyBtn.querySelector('#copyText').textContent;
        copyBtn.querySelector('#copyText').textContent = 'تم النسخ ✓';
        copyBtn.style.color = '#22c55e';
        
        setTimeout(() => {
            copyBtn.querySelector('#copyText').textContent = originalText;
            copyBtn.style.color = '';
        }, 2000);
        
        showToast('تم نسخ النص بنجاح');
    }).catch(() => {
        showToast('فشل نسخ النص');
    });
}

// Clear text
function clearText() {
    postTextArea.value = '';
    updatePreviewText();
}

// Download image
async function downloadImage() {
    if (!postTextArea.value.trim()) {
        showToast('الرجاء إدخال نص أولاً');
        return;
    }

    try {
        downloadBtn.disabled = true;
        downloadBtn.textContent = 'جاري التحميل...';

        // Use html2canvas to capture the preview
        const canvas = await html2canvas(previewContainer, {
            backgroundColor: '#faf6f1',
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false
        });

        // Convert to image and download
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `post-${Date.now()}.png`;
        link.click();

        showToast('تم تحميل الصورة بنجاح');
        downloadBtn.textContent = 'تحميل الصورة';
    } catch (error) {
        console.error('Download error:', error);
        showToast('فشل تحميل الصورة');
        downloadBtn.textContent = 'تحميل الصورة';
    } finally {
        downloadBtn.disabled = postTextArea.value.trim() === '';
    }
}

// Event Listeners
postTextArea.addEventListener('input', updatePreviewText);
dateInput.addEventListener('change', updatePreviewDate);
copyBtn.addEventListener('click', copyToClipboard);
clearBtn.addEventListener('click', clearText);
downloadBtn.addEventListener('click', downloadImage);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeDate();
    updatePreviewText();
});

// Prevent accidental page unload if there's unsaved content
window.addEventListener('beforeunload', (e) => {
    if (postTextArea.value.trim()) {
        e.preventDefault();
        e.returnValue = '';
    }
});
