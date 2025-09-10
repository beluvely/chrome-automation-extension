import { saveAutomation, getAutomations, updateAutomation, deleteAutomation } from '../storage/storage.js';

document.addEventListener('DOMContentLoaded', function () {
    // Main view elements
    const mainView = document.getElementById('main-view');
    const automationItems = document.getElementById('automation-items');
    const createNewButton = document.getElementById('create-new-automation');
    const testContentScriptButton = document.getElementById('test-content-script');
    
    // Create/Edit view elements
    const createEditView = document.getElementById('create-edit-view');
    const backToMainButton = document.getElementById('back-to-main-button');
    const createEditTitle = document.getElementById('create-edit-title');
    const automationName = document.getElementById('automation-name');
    const webhookUrl = document.getElementById('webhook-url');
    const requestMethod = document.getElementById('request-method');
    const inputList = document.getElementById('input-list');
    const addInputButton = document.getElementById('add-input');
    const saveAutomationButton = document.getElementById('save-automation');
    const deleteAutomationButton = document.getElementById('delete-automation');

    // Execute view elements
    const executeView = document.getElementById('execute-view');
    const backButton = document.getElementById('back-button');
    const editButton = document.getElementById('edit-automation-button');
    const executeAutomationName = document.getElementById('execute-automation-name');
    const automationDetails = document.getElementById('automation-details');
    const inputFields = document.getElementById('input-fields');
    const sendDataButton = document.getElementById('send-data');
    const executionStatus = document.getElementById('execution-status');

    // Execute state elements
    const inputState = document.getElementById('input-state');
    const loadingState = document.getElementById('loading-state');
    const successState = document.getElementById('success-state');
    const errorState = document.getElementById('error-state');
    const runAgainButton = document.getElementById('run-again-button');
    const viewAllButton = document.getElementById('view-all-button');
    const tryAgainButton = document.getElementById('try-again-button');
    const viewAllButtonError = document.getElementById('view-all-button-error');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    const errorDetails = document.getElementById('error-details');

    let automations = [];
    let currentAutomation = null;
    let editMode = false;
    let selectedAutomation = null;

    // Load automations on startup
    loadAutomations();

    async function loadAutomations() {
        try {
            automations = await getAutomations();
            console.log('Loaded automations:', automations);
            renderAutomations();
        } catch (error) {
            console.error('Error loading automations:', error);
        }
    }

    function renderAutomations() {
        automationItems.innerHTML = '';
        
        if (automations.length === 0) {
            automationItems.innerHTML = '<li><span>No automations created yet</span></li>';
            return;
        }

        automations.forEach((automation) => {
            const inputCount = automation.inputs ? automation.inputs.length : 0;
            const method = automation.method || 'POST';
            const webhookDomain = new URL(automation.webhook).hostname;
            
            const li = document.createElement('li');
            li.className = 'automation-item';
            li.dataset.id = automation.id;
            li.innerHTML = `
                <div class="automation-info">
                    <div class="automation-name">${automation.name}</div>
                    <div class="automation-meta">${method} → ${webhookDomain} • ${inputCount} custom input${inputCount !== 1 ? 's' : ''}</div>
                </div>
            `;
            automationItems.appendChild(li);
        });

        // Add click event listeners to automation items
        document.querySelectorAll('.automation-item').forEach(item => {
            item.addEventListener('click', (e) => selectAutomation(e.currentTarget.dataset.id));
        });
    }

    function editAutomation(automationId) {
        currentAutomation = automations.find(auto => auto.id === automationId);
        if (currentAutomation) {
            editMode = true;
            createEditTitle.textContent = 'Edit Automation';
            automationName.value = currentAutomation.name;
            webhookUrl.value = currentAutomation.webhook;
            requestMethod.value = currentAutomation.method || 'POST';
            // Ensure inputs array exists
            if (!currentAutomation.inputs) {
                currentAutomation.inputs = [];
            }
            showCreateEditView();
            renderInputs();
            deleteAutomationButton.style.display = 'block';
        }
    }

    function showCreateEditView() {
        mainView.style.display = 'none';
        executeView.style.display = 'none';
        createEditView.style.display = 'block';
    }

    function showMainView() {
        createEditView.style.display = 'none';
        executeView.style.display = 'none';
        mainView.style.display = 'block';
        selectedAutomation = null;
        executionStatus.innerHTML = '';
        resetExecuteStates();
        resetForm();
    }

    function showMainViewFromExecute() {
        executeView.style.display = 'none';
        mainView.style.display = 'block';
        selectedAutomation = null;
        executionStatus.innerHTML = '';
        resetExecuteStates();
    }

    // Execute state management functions
    function showInputState() {
        inputState.style.display = 'block';
        loadingState.style.display = 'none';
        successState.style.display = 'none';
        errorState.style.display = 'none';
    }

    function showLoadingState() {
        inputState.style.display = 'none';
        loadingState.style.display = 'block';
        successState.style.display = 'none';
        errorState.style.display = 'none';
    }

    function showSuccessState(message = 'Your automation has been executed and data sent to the webhook.') {
        inputState.style.display = 'none';
        loadingState.style.display = 'none';
        successState.style.display = 'block';
        errorState.style.display = 'none';
        successMessage.textContent = message;
    }

    function showErrorState(message = 'There was an error executing your automation.', details = '') {
        inputState.style.display = 'none';
        loadingState.style.display = 'none';
        successState.style.display = 'none';
        errorState.style.display = 'block';
        errorMessage.textContent = message;
        errorDetails.textContent = details;
    }

    function resetExecuteStates() {
        showInputState();
    }

    function selectAutomation(automationId) {
        selectedAutomation = automations.find(auto => auto.id === automationId);
        if (selectedAutomation) {
            console.log('Selected automation:', selectedAutomation);
            showExecuteView();
        }
    }

    async function showExecuteView() {
        mainView.style.display = 'none';
        createEditView.style.display = 'none';
        executeView.style.display = 'block';
        
        executeAutomationName.textContent = selectedAutomation.name;
        
        // Show streamlined automation details
        const inputCount = selectedAutomation.inputs ? selectedAutomation.inputs.length : 0;
        const method = selectedAutomation.method || 'POST';
        const webhookDomain = new URL(selectedAutomation.webhook).hostname;
        automationDetails.innerHTML = `${method} → ${webhookDomain} • ${inputCount} custom input${inputCount !== 1 ? 's' : ''}`;
        
        // Make sure we start in input state
        resetExecuteStates();
        
        await renderExecuteInputs();
    }

    async function renderExecuteInputs() {
        inputFields.innerHTML = '';
        
        try {
            // Get current page data for custom inputs that need it
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('Current tab:', tab);
            
            // Check if the URL is accessible
            const pageUrl = tab.url || '';
            const isRestrictedUrl = pageUrl.startsWith('chrome://') || 
                                   pageUrl.startsWith('chrome-extension://') || 
                                   pageUrl.startsWith('edge://') || 
                                   pageUrl.startsWith('about:') ||
                                   pageUrl.startsWith('moz-extension://');
            
            let pageData = { url: 'Unknown', title: 'Unknown', body: 'Unknown' };
            
            if (isRestrictedUrl) {
                pageData = {
                    url: tab.url || 'Unknown',
                    title: tab.title || 'Unknown',
                    body: `Cannot extract content from ${pageUrl.split('://')[0]}:// URLs - Navigate to a regular website to use this feature`
                };
                console.log('Restricted URL detected:', pageUrl);
            } else {
                try {
                    console.log('Attempting to send message to tab:', tab.id);
                    pageData = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                    console.log('Page data received for custom inputs:', pageData);
                } catch (error) {
                    console.error('Could not get page data - Error details:', error);
                    console.log('Tab URL:', tab.url);
                    console.log('Tab status:', tab.status);
                    
                    // Try to inject the content script if it's not loaded
                    if (error.message && error.message.includes('Could not establish connection')) {
                        console.log('Attempting to inject content script...');
                        try {
                            await chrome.scripting.executeScript({
                                target: { tabId: tab.id },
                                files: ['src/content/content.js']
                            });
                            console.log('Content script injected, retrying message...');
                            // Wait a moment for script to initialize
                            await new Promise(resolve => setTimeout(resolve, 100));
                            pageData = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                            console.log('Page data received after injection:', pageData);
                        } catch (injectionError) {
                            console.error('Could not inject content script:', injectionError);
                        }
                    }
                    
                    if (pageData.url === 'Unknown') {
                        pageData = {
                            url: tab.url || 'Unknown',
                            title: tab.title || 'Unknown',
                            body: 'Could not extract page content - content script not responding'
                        };
                    }
                }
            }

            // Only show custom inputs (default data is sent automatically but not shown in UI)
            if (selectedAutomation.inputs && selectedAutomation.inputs.length > 0) {
                const customInputs = document.createElement('div');
                customInputs.className = 'custom-inputs';
                customInputs.innerHTML = '<h4>Custom Inputs:</h4>';
                
                for (let input of selectedAutomation.inputs) {
                    const inputDiv = document.createElement('div');
                    inputDiv.className = 'input-field';
                    
                    let inputElement = '';
                    let value = '';
                    
                    switch (input.type) {
                        case 'custom-selector':
                            if (input.selector) {
                                try {
                                    const elementData = await chrome.tabs.sendMessage(tab.id, { 
                                        action: 'getElementData', 
                                        selector: input.selector 
                                    });
                                    value = elementData.value || '';
                                    console.log('Element data for', input.selector, ':', elementData);
                                } catch (e) {
                                    console.warn('Could not get element data:', e);
                                    value = '';
                                }
                            }
                            inputElement = `<input type="text" id="input-${input.label}" value="${value}" readonly>`;
                            break;
                        case 'text':
                            const textPlaceholder = input.placeholder || `Enter ${input.label}`;
                            inputElement = `<input type="text" id="input-${input.label}" placeholder="${textPlaceholder}">`;
                            break;
                        case 'single-url':
                            const urlPlaceholder = input.placeholder || `Enter URL for ${input.label}`;
                            inputElement = `<input type="url" id="input-${input.label}" placeholder="${urlPlaceholder}">`;
                            break;
                        case 'multiple-urls':
                            const multiUrlPlaceholder = input.placeholder || `Enter URLs (one per line) for ${input.label}`;
                            inputElement = `<textarea id="input-${input.label}" rows="3" placeholder="${multiUrlPlaceholder}"></textarea>`;
                            break;
                        case 'toggle':
                            const toggleLabel = input.toggleLabel || input.label;
                            inputElement = `
                                <div class="toggle-input">
                                    <input type="checkbox" id="input-${input.label}">
                                    <label for="input-${input.label}">${toggleLabel}</label>
                                </div>
                            `;
                            break;
                        default:
                            inputElement = `<input type="text" id="input-${input.label}" placeholder="Enter ${input.label}">`;
                            break;
                    }
                    
                    inputDiv.innerHTML = `
                        <label>${input.label} (${input.type}):</label>
                        ${inputElement}
                    `;
                    customInputs.appendChild(inputDiv);
                }
                inputFields.appendChild(customInputs);
            } else {
                const noCustomInputs = document.createElement('div');
                noCustomInputs.className = 'no-custom-inputs';
                noCustomInputs.innerHTML = '<h4>Custom Inputs:</h4><p>No custom inputs configured.<br><em>Default data (page URL, title, content, timestamp, webhook info) will be sent automatically.</em></p>';
                inputFields.appendChild(noCustomInputs);
            }
        } catch (error) {
            console.error('Error rendering execute inputs:', error);
            inputFields.innerHTML = '<p>Error loading input data. Please try again.</p>';
        }
    }

    function renderInputs() {
        inputList.innerHTML = '<h3>Custom Inputs:</h3>';
        
        // Initialize inputs array if it doesn't exist
        if (!currentAutomation) {
            currentAutomation = {
                id: Date.now().toString(),
                name: '',
                webhook: '',
                method: 'POST',
                inputs: []
            };
        }
        
        if (!currentAutomation.inputs) {
            currentAutomation.inputs = [];
        }
        
        // Show existing custom inputs
        if (currentAutomation.inputs.length > 0) {
            const existingInputsDiv = document.createElement('div');
            existingInputsDiv.innerHTML = '<h4>Added Custom Inputs:</h4>';
            
            currentAutomation.inputs.forEach((input, index) => {
                const inputDiv = document.createElement('div');
                inputDiv.className = 'existing-input-item';
                let displayText = `${input.label} (${input.type}`;
                
                // Add extra info for different input types
                if (input.selector) displayText += `, selector: ${input.selector}`;
                if (input.toggleLabel) displayText += `, toggle: ${input.toggleLabel}`;
                if (input.placeholder) displayText += `, placeholder: ${input.placeholder}`;
                
                displayText += ')';
                
                inputDiv.innerHTML = `
                    <span>${displayText}</span>
                    <button class="remove-input" data-index="${index}">Remove</button>
                `;
                existingInputsDiv.appendChild(inputDiv);
            });
            inputList.appendChild(existingInputsDiv);
        } else {
            const noInputs = document.createElement('div');
            noInputs.innerHTML = '<p>No custom inputs added yet. The automation will always include default data (page URL, title, body content, timestamp, webhook URL, and request method).</p>';
            inputList.appendChild(noInputs);
        }
        
        // Add new input section
        const addInputDiv = document.createElement('div');
        addInputDiv.className = 'add-input-section';
        addInputDiv.innerHTML = `
            <h4>Add New Custom Input:</h4>
            <input type="text" id="new-input-label" placeholder="Input Label (e.g., 'Product Price', 'User Comment')" required>
            <select id="input-type">
                <option value="text">Text Input</option>
                <option value="single-url">Single URL</option>
                <option value="multiple-urls">Multiple URLs</option>
                <option value="toggle">Toggle (True/False)</option>
                <option value="custom-selector">Custom CSS Selector</option>
            </select>
            <input type="text" id="custom-selector" placeholder="CSS Selector (e.g., '.price', '#username', 'h1')" style="display:none;">
            <input type="text" id="text-placeholder" placeholder="Placeholder text (optional)" style="display:none;">
            <input type="text" id="toggle-label" placeholder="Toggle label (e.g., 'Enable notifications')" style="display:none;">
        `;
        inputList.appendChild(addInputDiv);

        // Show/hide additional fields based on input type
        const inputTypeSelect = document.getElementById('input-type');
        const selectorInput = document.getElementById('custom-selector');
        const placeholderInput = document.getElementById('text-placeholder');
        const toggleLabelInput = document.getElementById('toggle-label');
        
        inputTypeSelect.addEventListener('change', (e) => {
            // Hide all additional fields first
            selectorInput.style.display = 'none';
            placeholderInput.style.display = 'none';
            toggleLabelInput.style.display = 'none';
            
            // Show relevant fields based on selection
            switch(e.target.value) {
                case 'custom-selector':
                    selectorInput.style.display = 'block';
                    break;
                case 'text':
                case 'single-url':
                case 'multiple-urls':
                    placeholderInput.style.display = 'block';
                    break;
                case 'toggle':
                    toggleLabelInput.style.display = 'block';
                    break;
            }
        });

        // Add event listeners for remove buttons
        document.querySelectorAll('.remove-input').forEach(btn => {
            btn.addEventListener('click', (e) => removeInput(parseInt(e.target.dataset.index)));
        });
    }

    function removeInput(index) {
        if (currentAutomation && currentAutomation.inputs) {
            currentAutomation.inputs.splice(index, 1);
            renderInputs();
        }
    }

    // Event Listeners
    createNewButton.addEventListener('click', () => {
        editMode = false;
        createEditTitle.textContent = 'Create New Automation';
        deleteAutomationButton.style.display = 'none';
        showCreateEditView();
        renderInputs();
    });

    // Test button event listener
    testContentScriptButton.addEventListener('click', async () => {
        console.log('Testing content script...');
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('Current tab:', tab);
            
            // Check if the URL is accessible
            const tabUrl = tab.url || '';
            const isRestrictedUrl = tabUrl.startsWith('chrome://') || 
                                   tabUrl.startsWith('chrome-extension://') || 
                                   tabUrl.startsWith('edge://') || 
                                   tabUrl.startsWith('about:') ||
                                   tabUrl.startsWith('moz-extension://');
            
            if (isRestrictedUrl) {
                alert(`Cannot extract content from this page!\n\nReason: Extensions cannot access ${tabUrl.split('://')[0]}:// URLs for security reasons.\n\nTry this instead:\n1. Navigate to a regular website (like google.com)\n2. Or open the test.html file in your project folder\n3. Then test the page body extraction`);
                return;
            }
            
            try {
                const response = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                console.log('Content script response:', response);
                alert(`✅ Content Script Test Successful!\n\nURL: ${response.url}\nTitle: ${response.title}\nBody Length: ${response.body?.length || 0} characters\n\nBody Preview:\n${response.body?.substring(0, 300) || 'No content'}...`);
            } catch (error) {
                console.error('Content script error:', error);
                
                // Try to inject and retry
                try {
                    await chrome.scripting.executeScript({
                        target: { tabId: tab.id },
                        files: ['src/content/content.js']
                    });
                    console.log('Content script injected, retrying...');
                    await new Promise(resolve => setTimeout(resolve, 200));
                    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                    alert(`✅ Content Script Test Successful (after injection)!\n\nURL: ${response.url}\nTitle: ${response.title}\nBody Length: ${response.body?.length || 0} characters\n\nBody Preview:\n${response.body?.substring(0, 300) || 'No content'}...`);
                } catch (injectionError) {
                    alert(`❌ Content Script Test Failed!\n\nInitial Error: ${error.message}\n\nInjection Error: ${injectionError.message}\n\nTroubleshooting:\n1. Make sure you're on a regular website (not chrome:// pages)\n2. Try refreshing the page\n3. Check if the extension is enabled`);
                }
            }
        } catch (error) {
            console.error('Test error:', error);
            alert(`❌ Test Error: ${error.message}`);
        }
    });

    backToMainButton.addEventListener('click', showMainView);
    backButton.addEventListener('click', showMainViewFromExecute);

    // Edit button event listener
    if (editButton) {
        editButton.addEventListener('click', () => {
            if (selectedAutomation) {
                editAutomation(selectedAutomation.id);
            }
        });
    }

    addInputButton.addEventListener('click', () => {
        const label = document.getElementById('new-input-label')?.value;
        const type = document.getElementById('input-type')?.value;
        const customSelector = document.getElementById('custom-selector')?.value;
        const placeholder = document.getElementById('text-placeholder')?.value;
        const toggleLabel = document.getElementById('toggle-label')?.value;
        
        if (!label) {
            alert('Please enter an input label');
            return;
        }

        // Validate required fields for specific types
        if (type === 'custom-selector' && !customSelector) {
            alert('Please enter a CSS selector for custom selector input type');
            return;
        }
        
        if (type === 'toggle' && !toggleLabel) {
            alert('Please enter a toggle label');
            return;
        }

        // Initialize currentAutomation if it doesn't exist
        if (!currentAutomation) {
            currentAutomation = {
                id: Date.now().toString(),
                name: '',
                webhook: '',
                method: 'POST',
                inputs: []
            };
        }

        if (!currentAutomation.inputs) {
            currentAutomation.inputs = [];
        }

        const newInput = {
            label,
            type,
            selector: type === 'custom-selector' ? customSelector : null,
            placeholder: ['text', 'single-url', 'multiple-urls'].includes(type) ? placeholder : null,
            toggleLabel: type === 'toggle' ? toggleLabel : null
        };

        currentAutomation.inputs.push(newInput);
        console.log('Added custom input:', newInput);
        console.log('Current automation inputs:', currentAutomation.inputs);
        
        // Clear the input fields
        document.getElementById('new-input-label').value = '';
        document.getElementById('custom-selector').value = '';
        document.getElementById('text-placeholder').value = '';
        document.getElementById('toggle-label').value = '';
        document.getElementById('input-type').value = 'text';
        document.getElementById('custom-selector').style.display = 'none';
        document.getElementById('text-placeholder').style.display = 'none';
        document.getElementById('toggle-label').style.display = 'none';
        
        renderInputs();
    });

    saveAutomationButton.addEventListener('click', async () => {
        const name = automationName.value.trim();
        const webhook = webhookUrl.value.trim();
        const method = requestMethod.value;
        
        if (!name) {
            alert('Please enter an automation name');
            return;
        }
        
        if (!webhook) {
            alert('Please enter a webhook URL');
            return;
        }

        try {
            if (editMode && currentAutomation) {
                // Update existing automation
                currentAutomation.name = name;
                currentAutomation.webhook = webhook;
                currentAutomation.method = method;
                // Ensure inputs array exists
                if (!currentAutomation.inputs) {
                    currentAutomation.inputs = [];
                }
                await updateAutomation(currentAutomation);
                console.log('Updated automation:', currentAutomation);
            } else {
                // Create new automation
                const newAutomation = {
                    id: Date.now().toString(),
                    name,
                    webhook,
                    method,
                    inputs: currentAutomation ? currentAutomation.inputs || [] : []
                };
                await saveAutomation(newAutomation);
                console.log('Created new automation:', newAutomation);
            }

            resetForm();
            await loadAutomations();
            alert('Automation saved successfully!');
            showMainView();
        } catch (error) {
            console.error('Error saving automation:', error);
            alert('Error saving automation. Please try again.');
        }
    });

    deleteAutomationButton.addEventListener('click', async () => {
        if (currentAutomation && confirm('Are you sure you want to delete this automation?')) {
            try {
                await deleteAutomation(currentAutomation.id);
                resetForm();
                await loadAutomations();
                alert('Automation deleted successfully!');
                showMainView();
            } catch (error) {
                console.error('Error deleting automation:', error);
                alert('Error deleting automation. Please try again.');
            }
        }
    });

    sendDataButton.addEventListener('click', async () => {
        if (!selectedAutomation) {
            showErrorState('No automation selected', 'Please select an automation to execute.');
            return;
        }

        // Show loading state
        showLoadingState();
        
        try {
            // Get current page data
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('Execute - Current tab:', tab);
            
            // Check if the URL is accessible
            const currentUrl = tab.url || '';
            const isRestrictedUrl = currentUrl.startsWith('chrome://') || 
                                   currentUrl.startsWith('chrome-extension://') || 
                                   currentUrl.startsWith('edge://') || 
                                   currentUrl.startsWith('about:') ||
                                   currentUrl.startsWith('moz-extension://');
            
            let pageData = { url: 'Unknown', title: 'Unknown', body: 'Unknown' };
            
            if (isRestrictedUrl) {
                pageData = {
                    url: tab.url || 'Unknown',
                    title: tab.title || 'Unknown',
                    body: `Cannot extract content from ${currentUrl.split('://')[0]}:// URLs - Navigate to a regular website to use this feature`
                };
                console.log('Execute - Restricted URL detected:', currentUrl);
            } else {
                try {
                    console.log('Execute - Attempting to send message to tab:', tab.id);
                    pageData = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                    console.log('Execute - Page data received:', pageData);
                } catch (error) {
                    console.error('Execute - Could not get page data - Error details:', error);
                    
                    // Try to inject the content script if it's not loaded
                    if (error.message && error.message.includes('Could not establish connection')) {
                        console.log('Execute - Attempting to inject content script...');
                        try {
                            await chrome.scripting.executeScript({
                                target: { tabId: tab.id },
                                files: ['src/content/content.js']
                            });
                            console.log('Execute - Content script injected, retrying message...');
                            await new Promise(resolve => setTimeout(resolve, 100));
                            pageData = await chrome.tabs.sendMessage(tab.id, { action: 'getPageData' });
                            console.log('Execute - Page data received after injection:', pageData);
                        } catch (injectionError) {
                            console.error('Execute - Could not inject content script:', injectionError);
                        }
                    }
                    
                    if (pageData.url === 'Unknown') {
                        pageData = { 
                            url: tab.url || 'Unknown', 
                            title: tab.title || 'Unknown',
                            body: 'Could not extract page content - content script not responding'
                        };
                    }
                }
            }

            // Always include default data
            const data = {
                websiteUrl: pageData.url,
                pageTitle: pageData.title,
                pageBody: pageData.body,
                timestamp: new Date().toISOString(),
                webhookUrl: selectedAutomation.webhook,
                requestMethod: selectedAutomation.method || 'POST'
            };

            // Add custom input data if any exist
            if (selectedAutomation.inputs) {
                selectedAutomation.inputs.forEach(input => {
                    const inputElement = document.getElementById(`input-${input.label}`);
                    if (inputElement) {
                        if (input.type === 'toggle') {
                            data[input.label] = inputElement.checked;
                        } else {
                            data[input.label] = inputElement.value;
                        }
                    }
                });
            }

            console.log('Sending automation data:', data);
            
            // Send to n8n webhook
            let webhookUrl = selectedAutomation.webhook;
            const method = selectedAutomation.method || 'POST';
            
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
                console.log('Automation executed successfully');
                const responseText = await response.text();
                let successMsg = `Data sent successfully to ${new URL(selectedAutomation.webhook).hostname}`;
                if (responseText && responseText.trim()) {
                    successMsg += `\n\nResponse: ${responseText.substring(0, 200)}${responseText.length > 200 ? '...' : ''}`;
                }
                showSuccessState(successMsg);
            } else {
                const errorText = await response.text();
                console.error('Webhook request failed:', response.status, errorText);
                showErrorState(
                    `Webhook request failed (${response.status})`,
                    errorText || `HTTP ${response.status}: ${response.statusText}`
                );
            }
        } catch (error) {
            console.error('Error executing automation:', error);
            showErrorState(
                'Failed to execute automation',
                error.message || 'An unexpected error occurred'
            );
        }
    });

    // Add event listeners for the new state action buttons
    if (runAgainButton) {
        runAgainButton.addEventListener('click', () => {
            showInputState();
        });
    }

    if (viewAllButton) {
        viewAllButton.addEventListener('click', () => {
            showMainView();
        });
    }

    if (tryAgainButton) {
        tryAgainButton.addEventListener('click', () => {
            showInputState();
        });
    }

    if (viewAllButtonError) {
        viewAllButtonError.addEventListener('click', () => {
            showMainView();
        });
    }

    function resetForm() {
        automationName.value = '';
        webhookUrl.value = '';
        requestMethod.value = 'POST';
        inputList.innerHTML = '';
        currentAutomation = null;
        editMode = false;
        deleteAutomationButton.style.display = 'none';
    }
});