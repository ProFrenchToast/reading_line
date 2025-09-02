chrome.commands.onCommand.addListener(async (command) => {
    console.log('Reading Line Background - Command received:', command);
    
    try {
        // Get the current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (!tab || !tab.id) {
            console.error('Reading Line Background - No active tab found');
            return;
        }
        
        console.log('Reading Line Background - Sending message to tab:', tab.id, 'URL:', tab.url);
        
        // Send message to content script
        await chrome.tabs.sendMessage(tab.id, {
            action: command,
            timestamp: Date.now()
        });
        
        console.log('Reading Line Background - Message sent successfully');
        
    } catch (error) {
        console.error('Reading Line Background - Error handling command:', error);
        
        // If sending message fails, try to inject and execute the command
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab && tab.id) {
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: (command) => {
                        // Dispatch a custom event that the content script can listen to
                        window.dispatchEvent(new CustomEvent('readingLineCommand', {
                            detail: { action: command }
                        }));
                    },
                    args: [command]
                });
                console.log('Reading Line Background - Command injected via scripting API');
            }
        } catch (scriptError) {
            console.error('Reading Line Background - Script injection also failed:', scriptError);
        }
    }
});

// Listen for tab updates to reinitialize if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        console.log('Reading Line Background - Tab updated:', tab.url);
    }
});

console.log('Reading Line Background - Service worker initialized');