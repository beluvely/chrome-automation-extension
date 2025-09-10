console.log('Content script loaded');

// Function to get current page data
function getPageData() {
    console.log('getPageData called');
    const data = {
        url: window.location.href,
        title: document.title,
        body: ''
    };
    
    // Try multiple methods to get body content
    try {
        if (document.body) {
            // Try innerText first (cleanest)
            if (document.body.innerText && document.body.innerText.trim()) {
                data.body = document.body.innerText;
            }
            // Fall back to textContent
            else if (document.body.textContent && document.body.textContent.trim()) {
                data.body = document.body.textContent;
            }
            // Last resort: innerHTML (will be messy but at least something)
            else if (document.body.innerHTML) {
                // Strip HTML tags for cleaner output
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = document.body.innerHTML;
                data.body = tempDiv.textContent || tempDiv.innerText || 'No readable content found';
            } else {
                data.body = 'Document body exists but no content found';
            }
        } else {
            data.body = 'Document body not found';
        }
    } catch (error) {
        console.error('Error extracting body content:', error);
        data.body = `Error extracting content: ${error.message}`;
    }
    
    console.log('Getting page data:', { 
        url: data.url, 
        title: data.title, 
        bodyLength: data.body.length,
        bodyPreview: data.body.substring(0, 100) + '...' 
    });
    return data;
}

// Function to get data from a specific element
function getElementData(selector) {
    console.log('Getting element data for selector:', selector);
    try {
        const element = document.querySelector(selector);
        if (element) {
            const result = {
                value: element.value || element.textContent || element.innerText || '',
                exists: true
            };
            console.log('Element data result:', result);
            return result;
        }
        console.log('Element not found for selector:', selector);
        return { value: '', exists: false };
    } catch (error) {
        console.error('Error getting element data:', error);
        return { value: '', exists: false, error: error.message };
    }
}

// Function to collect webpage data based on input configuration
function collectWebpageData(inputs) {
    console.log('Collecting webpage data for inputs:', inputs);
    const data = {};
    
    // Always include basic page info
    data.pageUrl = window.location.href;
    data.pageTitle = document.title;
    
    // Use the same robust body extraction as getPageData
    try {
        if (document.body) {
            if (document.body.innerText && document.body.innerText.trim()) {
                data.pageBody = document.body.innerText;
            } else if (document.body.textContent && document.body.textContent.trim()) {
                data.pageBody = document.body.textContent;
            } else {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = document.body.innerHTML;
                data.pageBody = tempDiv.textContent || tempDiv.innerText || 'No readable content found';
            }
        } else {
            data.pageBody = 'Document body not found';
        }
    } catch (error) {
        console.error('Error extracting page body in collectWebpageData:', error);
        data.pageBody = `Error extracting content: ${error.message}`;
    }
    
    data.timestamp = new Date().toISOString();
    
    if (inputs && Array.isArray(inputs)) {
        inputs.forEach(input => {
            switch (input.type) {
                case 'url':
                    data[input.label] = window.location.href;
                    break;
                case 'title':
                    data[input.label] = document.title;
                    break;
                case 'text':
                    // For text inputs, prompt user for input
                    data[input.label] = prompt(`Enter value for ${input.label}:`) || '';
                    break;
                case 'custom':
                    if (input.selector) {
                        const element = document.querySelector(input.selector);
                        data[input.label] = element ? (element.value || element.textContent || element.innerText || '') : '';
                    } else {
                        data[input.label] = '';
                    }
                    break;
                default:
                    data[input.label] = '';
            }
        });
    }
    
    console.log('Collected data:', data);
    return data;
}

// Function to send data to webhook
async function sendToWebhook(webhookUrl, data, method = 'POST') {
    console.log('Sending to webhook:', webhookUrl, 'Method:', method, 'Data:', data);
    try {
        const fetchOptions = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        // Only add body for methods that support it
        if (method !== 'GET' && method !== 'HEAD') {
            fetchOptions.body = JSON.stringify(data);
        } else if (method === 'GET') {
            // For GET requests, append data as query parameters
            const url = new URL(webhookUrl);
            Object.keys(data).forEach(key => {
                url.searchParams.append(key, data[key]);
            });
            webhookUrl = url.toString();
        }

        const response = await fetch(webhookUrl, fetchOptions);
        
        if (response.ok) {
            console.log('Data sent successfully to webhook');
            showNotification('Automation executed successfully!', 'success');
            return { success: true };
        } else {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error('Error sending data to webhook:', error);
        showNotification('Error executing automation: ' + error.message, 'error');
        return { success: false, error: error.message };
    }
}

// Function to show notifications
function showNotification(message, type) {
    console.log('Showing notification:', message, type);
    
    // Remove any existing notifications
    const existing = document.querySelectorAll('.chrome-extension-notification');
    existing.forEach(el => el.remove());
    
    const notification = document.createElement('div');
    notification.className = 'chrome-extension-notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        border-radius: 6px;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        max-width: 300px;
        word-wrap: break-word;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 3000);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Content script received message:', request);
    
    try {
        if (request.action === 'getPageData') {
            console.log('Processing getPageData request...');
            const result = getPageData();
            console.log('Sending response:', result);
            sendResponse(result);
            return true;
        } else if (request.action === 'getElementData') {
            console.log('Processing getElementData request for selector:', request.selector);
            const result = getElementData(request.selector);
            console.log('Sending element data response:', result);
            sendResponse(result);
            return true;
        } else if (request.action === 'executeAutomation') {
            console.log('Processing executeAutomation request...');
            const automation = request.automation;
            const data = collectWebpageData(automation.inputs);
            const method = automation.method || 'POST';
            
            // Send to webhook and respond
            sendToWebhook(automation.webhook, data, method).then(result => {
                console.log('Automation execution result:', result);
                sendResponse(result);
            }).catch(error => {
                console.error('Automation execution error:', error);
                sendResponse({ success: false, error: error.message });
            });
            
            return true; // Keep message channel open for async response
        } else {
            console.log('Unknown action received:', request.action);
            sendResponse({ error: 'Unknown action' });
        }
    } catch (error) {
        console.error('Error handling message:', error);
        sendResponse({ error: error.message });
    }
    
    return true; // Keep message channel open
});

// Initialize
console.log('Content script initialized for:', window.location.href);

// Add a global function for debugging
window.testContentScript = function() {
    console.log('Content script is working!');
    return getPageData();
};

// Function to check document state
function checkDocumentState() {
    console.log('Document state check:');
    console.log('- readyState:', document.readyState);
    console.log('- body exists:', !!document.body);
    console.log('- body innerText length:', document.body ? document.body.innerText.length : 0);
    console.log('- body textContent length:', document.body ? document.body.textContent.length : 0);
}

// Test if we can access document.body immediately
checkDocumentState();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM Content Loaded - rechecking document state...');
        checkDocumentState();
    });
}

// Also check when the window finishes loading
window.addEventListener('load', function() {
    console.log('Window load complete - final document state check...');
    checkDocumentState();
});

// Periodic check to ensure content script stays active
setInterval(() => {
    if (window.location.href.includes('extension-test') || Math.random() < 0.1) {
        console.log('Content script heartbeat - still active on:', window.location.href);
    }
}, 30000); // Check every 30 seconds