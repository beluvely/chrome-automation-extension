# Chrome Automation Extension for n8n

A Chrome extension that serves as an input source for n8n automations, allowing you to extract webpage data and send it to n8n webhooks with custom inputs.

## Features

- **Sidebar Interface**: Clean sidebar panel for managing and executing automations
- **CRUD Operations**: Create, read, update, and delete automation workflows
- **Multiple HTTP Methods**: Support for GET, POST, PUT, PATCH, and DELETE requests
- **Page Data Extraction**: Automatically extracts page URL, title, and body content
- **Custom Input Types**:
  - Text Input
  - Single URL
  - Multiple URLs (textarea)
  - Toggle (boolean)
  - Custom CSS Selector (extracts data from specific page elements)
- **Real-time State Management**: Loading, success, and error states during automation execution
- **Content Script Integration**: Robust page data extraction with fallback mechanisms

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone https://github.com/beluvely/chrome-automation-extension.git
   cd chrome-automation-extension
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" in the top right corner

4. Click "Load unpacked" and select the extension directory

5. The extension will appear in your extensions list and sidebar

## Usage

1. **Create an Automation**:
   - Click "Create New Automation" in the sidebar
   - Enter a name and n8n webhook URL
   - Choose HTTP method (GET, POST, PUT, PATCH, DELETE)
   - Add custom inputs as needed
   - Save the automation

2. **Execute an Automation**:
   - Click on any automation from the list
   - Fill in any custom input fields
   - Click "Run Automation"
   - Monitor the loading state and view results

3. **Manage Automations**:
   - Edit existing automations by clicking the edit button
   - Delete automations from the edit view
   - View all automations in the main sidebar

## Custom Input Types

### Text Input
Simple text field for manual data entry.

### Single URL
URL validation field for entering web addresses.

### Multiple URLs
Textarea for entering multiple URLs (one per line).

### Toggle
Boolean checkbox for true/false values.

### Custom CSS Selector
Automatically extracts data from page elements using CSS selectors:
- `.price` - Extract price from elements with class "price"
- `#username` - Extract content from element with ID "username"
- `h1` - Extract text from the first h1 element

## Data Structure

Each automation sends the following data to your n8n webhook:

```json
{
  "websiteUrl": "https://example.com",
  "pageTitle": "Page Title",
  "pageBody": "Full page text content...",
  "timestamp": "2025-09-10T12:00:00.000Z",
  "webhookUrl": "https://your-n8n-webhook.com/webhook/test",
  "requestMethod": "POST",
  "customField1": "Custom input value",
  "customField2": true
}
```

## Technical Details

### Architecture
- **Manifest V3**: Modern Chrome extension architecture
- **Side Panel API**: Clean sidebar interface
- **Content Scripts**: Reliable page data extraction
- **Chrome Storage**: Persistent automation storage
- **ES6 Modules**: Modular code organization
### File Structure
```
chrome-automation-extension/
├── manifest.json              # Extension configuration
├── README.md                 # Documentation
├── test.html                 # Test page for development
├── icons/                    # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── src/
    ├── background/
    │   └── background.js     # Service worker
    ├── content/
    │   └── content.js        # Page data extraction
    ├── sidepanel/
    │   ├── sidepanel.html    # Sidebar UI
    │   ├── sidepanel.css     # Styling
    │   └── sidepanel.js      # Main application logic
    └── storage/
        └── storage.js        # Data persistence utilities
```

### Permissions
- `sidePanel`: Sidebar functionality
- `activeTab`: Access current tab data
- `storage`: Save automation configurations
- `scripting`: Inject content scripts for data extraction

## Development

### Testing Page Data Extraction
Use the "Test Content Script" button in the sidebar to verify page data extraction is working correctly.

### Debugging
1. Open Chrome DevTools
2. Go to the Extension's service worker (background.js)
3. Check console logs for debugging information
4. Use the sidebar's test functionality to verify operations

### Content Script Limitations
The extension cannot extract data from:
- `chrome://` pages
- `chrome-extension://` pages  
- `edge://` pages
- `about:` pages

Navigate to regular websites for full functionality.

## n8n Integration

### Setting up n8n Webhook
1. Create a new workflow in n8n
2. Add a "Webhook" trigger node
3. Set the HTTP method to match your automation
4. Copy the webhook URL to your automation configuration
5. Process the incoming data in subsequent nodes

### Example n8n Workflow
1. **Webhook Trigger** - Receives data from Chrome extension
2. **Set Node** - Process and format the received data
3. **HTTP Request** - Send data to external APIs
4. **Email** - Send notifications
5. **Database** - Store extracted data

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -am 'Add new feature'`
5. Push to the branch: `git push origin feature/new-feature`
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or feature requests, please create an issue in the GitHub repository.

## Changelog

### v1.0.0
- Initial release
- Sidebar interface with CRUD operations
- Multiple HTTP method support
- Custom input types
- Page data extraction
- State management system
- Content script integration
3. Click "Select" next to the automation you want to run
4. Review the automation details:
   - Automation name
   - Webhook URL
   - Request method (POST, GET, etc.)
   - Current page data (URL, title, timestamp)
   - Custom input values (auto-filled or editable)
5. For text inputs, enter the required values
6. Click "Send Data to n8n" to execute the automation
7. View the execution status (success or error message)
8. Click "← Back" to return to the main view

### Managing Automations
- **Edit**: Click "Edit" next to an automation to modify it
- **Delete**: When editing, click "Delete Automation" to remove it
- **Execute**: Click "Execute" to run the automation on the current page

### Data Structure
The extension sends data in this format:
```json
{
  "pageUrl": "https://example.com",
  "pageTitle": "Example Page",
  "timestamp": "2025-09-09T12:34:56.789Z",
  "customField1": "user input or extracted data",
  "customField2": "more data based on your inputs"
}
```

## Troubleshooting

### Extension not loading
- Make sure you selected the correct folder (the one containing `manifest.json`)
- Check the console in `chrome://extensions/` for any error messages
- Ensure Developer mode is enabled

### Automation not executing
- Check that the webpage allows content scripts to run
- Verify your webhook URL is correct and accessible
- Open browser console (F12) to see any error messages
- For custom selectors, verify the CSS selector is valid

### Webhook not receiving data
- Test your webhook URL with a tool like Postman
- Check your n8n workflow is active and the webhook node is properly configured
- Verify network connectivity and CORS settings if applicable

Feel free to submit issues or pull requests if you have suggestions or improvements for the extension.

## Contributing

Feel free to submit issues or pull requests if you have suggestions or improvements for the extension.