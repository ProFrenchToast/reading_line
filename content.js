(function() {
    'use strict';
    
    let readingLine = null;
    let isActive = false;
    let currentPosition = 0;
    let settings = {
        lineColor: '#ff6b35',
        lineThickness: 2,
        lineOpacity: 100,
        glowEffect: true,
        glowIntensity: 3,
        animationSpeed: 100,
        stepSize: 25,
        initialPosition: 'top-third',
        toggleKey: 'Shift+KeyR',
        upKey: 'ArrowUp',
        downKey: 'ArrowDown'
    };
    
    function isPDFContext() {
        const checks = {
            contentType: document.contentType === 'application/pdf',
            embedElement: !!document.querySelector('embed[type="application/pdf"]'),
            urlEndsWithPDF: window.location.href.toLowerCase().endsWith('.pdf'),
            viewerElement: !!document.querySelector('#viewer'),
            textLayer: !!document.querySelector('.textLayer'),
            bodyClass: document.querySelector('body')?.classList.contains('pdf'),
            mimeType: document.contentType,
            url: window.location.href,
            title: document.title
        };
        
        console.log('Reading Line - PDF Context Check:', checks);
        console.log('Reading Line - All embed elements:', document.querySelectorAll('embed'));
        console.log('Reading Line - Document structure:', {
            body: !!document.body,
            documentElement: !!document.documentElement,
            readyState: document.readyState
        });
        
        const isPDF = checks.contentType || checks.embedElement || checks.urlEndsWithPDF || 
                      checks.viewerElement || checks.textLayer || checks.bodyClass;
        
        console.log('Reading Line - Is PDF Context:', isPDF);
        return isPDF;
    }
    
    function getAppropriateParent() {
        const parent = isPDFContext() ? 
            (document.documentElement || document.body) : 
            (document.body || document.documentElement);
        
        console.log('Reading Line - Selected parent element:', parent?.tagName, parent);
        return parent;
    }
    
    function loadSettings(callback) {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.get(settings, (items) => {
                settings = { ...settings, ...items };
                if (callback) callback();
            });
        } else {
            if (callback) callback();
        }
    }
    
    function createReadingLine() {
        if (readingLine) {
            return;
        }
        
        const parent = getAppropriateParent();
        if (!parent) {
            console.warn('Reading Line: No suitable parent element found');
            return;
        }
        
        readingLine = document.createElement('div');
        readingLine.id = 'reading-line-overlay';
        readingLine.className = 'reading-line-dynamic';
        parent.appendChild(readingLine);
        
        applyLineStyles();
        resetLinePosition();
    }
    
    function applyLineStyles() {
        if (!readingLine) return;
        
        const opacity = settings.lineOpacity / 100;
        const color = hexToRgb(settings.lineColor);
        const rgbaColor = `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity})`;
        
        readingLine.style.cssText = `
            position: fixed;
            left: 0;
            right: 0;
            height: ${settings.lineThickness}px;
            background-color: ${rgbaColor};
            z-index: 2147483647;
            pointer-events: none;
            display: none;
            transition: top ${settings.animationSpeed / 1000}s ease-out;
            ${settings.glowEffect ? `box-shadow: 0 0 ${settings.glowIntensity}px ${rgbaColor};` : ''}
        `;
    }
    
    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 255, g: 107, b: 53 };
    }
    
    function removeReadingLine() {
        if (readingLine && readingLine.parentNode) {
            readingLine.parentNode.removeChild(readingLine);
            readingLine = null;
        }
    }
    
    function getInitialPosition() {
        const viewportHeight = window.innerHeight;
        let offset = 0;
        
        if (isPDFContext()) {
            const toolbar = document.querySelector('#toolbar') || 
                           document.querySelector('.toolbar') ||
                           document.querySelector('[role="toolbar"]');
            if (toolbar) {
                offset = toolbar.offsetHeight || 40;
            }
        }
        
        switch (settings.initialPosition) {
            case 'top':
                return 50 + offset;
            case 'top-third':
                return Math.floor(viewportHeight / 3) + offset;
            case 'center':
                return Math.floor(viewportHeight / 2);
            case 'bottom-third':
                return Math.floor((viewportHeight * 2) / 3);
            case 'bottom':
                return viewportHeight - 50;
            default:
                return Math.floor(viewportHeight / 3) + offset;
        }
    }
    
    function resetLinePosition() {
        if (!readingLine) return;
        
        currentPosition = getInitialPosition();
        updateLinePosition();
    }
    
    function updateLinePosition() {
        if (!readingLine) return;
        
        const viewportHeight = window.innerHeight;
        currentPosition = Math.max(0, Math.min(currentPosition, viewportHeight - settings.lineThickness));
        
        readingLine.style.top = currentPosition + 'px';
    }
    
    function toggleReadingLine() {
        console.log('Reading Line - Toggling reading line. Current state:', isActive);
        isActive = !isActive;
        
        if (isActive) {
            console.log('Reading Line - Activating reading line...');
            createReadingLine();
            if (readingLine) {
                readingLine.style.display = 'block';
                console.log('Reading Line - Reading line created and shown:', readingLine);
            } else {
                console.error('Reading Line - Failed to create reading line!');
            }
        } else {
            console.log('Reading Line - Deactivating reading line...');
            if (readingLine) {
                readingLine.style.display = 'none';
                console.log('Reading Line - Reading line hidden');
            }
        }
    }
    
    function moveLineUp() {
        if (!isActive || !readingLine) return;
        
        currentPosition -= settings.stepSize;
        updateLinePosition();
    }
    
    function moveLineDown() {
        if (!isActive || !readingLine) return;
        
        currentPosition += settings.stepSize;
        updateLinePosition();
    }
    
    function isInputFocused() {
        const activeElement = document.activeElement;
        const inputTypes = ['input', 'textarea', 'select'];
        return inputTypes.includes(activeElement.tagName.toLowerCase()) || 
               activeElement.contentEditable === 'true' ||
               activeElement.isContentEditable;
    }
    
    function handleDirectKeyDown(event) {
        // Only handle direct arrow keys if reading line is active
        if (!isActive) {
            return;
        }
        
        // Don't interfere with input fields, form elements, or if modifier keys are pressed
        if (isInputFocused() || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) {
            return;
        }
        
        console.log('Reading Line - Direct key pressed:', event.code, 'Active:', isActive);
        
        if (event.code === 'ArrowUp') {
            console.log('Reading Line - Direct arrow up pressed, moving line up');
            event.preventDefault();
            moveLineUp();
        } else if (event.code === 'ArrowDown') {
            console.log('Reading Line - Direct arrow down pressed, moving line down');
            event.preventDefault();
            moveLineDown();
        }
    }
    
    function handleCommand(action) {
        console.log('Reading Line - Command received:', action);
        
        switch (action) {
            case 'toggle-reading-line':
                console.log('Reading Line - Toggling reading line via command');
                toggleReadingLine();
                break;
                
            case 'move-line-up':
                if (isActive) {
                    console.log('Reading Line - Moving line up via command');
                    moveLineUp();
                } else {
                    console.log('Reading Line - Cannot move line up - line not active');
                }
                break;
                
            case 'move-line-down':
                if (isActive) {
                    console.log('Reading Line - Moving line down via command');
                    moveLineDown();
                } else {
                    console.log('Reading Line - Cannot move line down - line not active');
                }
                break;
                
            default:
                console.log('Reading Line - Unknown command:', action);
        }
    }
    
    function handleResize() {
        if (isActive) {
            updateLinePosition();
        }
    }
    
    function handlePageChange() {
        if (isActive) {
            resetLinePosition();
        }
    }
    
    function handleStorageChange(changes, namespace) {
        if (namespace === 'sync') {
            let settingsChanged = false;
            Object.keys(changes).forEach(key => {
                if (settings.hasOwnProperty(key)) {
                    settings[key] = changes[key].newValue;
                    settingsChanged = true;
                }
            });
            
            if (settingsChanged && readingLine) {
                applyLineStyles();
                updateLinePosition();
            }
        }
    }
    
    function waitForPDFReady(callback, maxAttempts = 50) {
        let attempts = 0;
        const checkPDFReady = () => {
            attempts++;
            console.log(`Reading Line - PDF Ready Check attempt ${attempts}/${maxAttempts}`);
            
            const isPDF = isPDFContext();
            const hasViewer = !!(document.querySelector('#viewer') || document.querySelector('embed[type="application/pdf"]') || document.querySelector('.textLayer'));
            
            console.log('Reading Line - PDF Ready Status:', {
                isPDF,
                hasViewer,
                viewer: !!document.querySelector('#viewer'),
                embed: !!document.querySelector('embed[type="application/pdf"]'),
                textLayer: !!document.querySelector('.textLayer'),
                attempts
            });
            
            if (isPDF && hasViewer) {
                console.log('Reading Line - PDF is ready, initializing...');
                callback();
            } else if (attempts < maxAttempts) {
                setTimeout(checkPDFReady, 100);
            } else {
                console.log('Reading Line - PDF ready timeout, proceeding anyway...');
                callback();
            }
        };
        
        if (isPDFContext()) {
            console.log('Reading Line - Waiting for PDF to be ready...');
            checkPDFReady();
        } else {
            console.log('Reading Line - Not a PDF context, proceeding immediately');
            callback();
        }
    }
    
    function init() {
        console.log('Reading Line - Initializing extension...');
        console.log('Reading Line - Initial page info:', {
            url: window.location.href,
            title: document.title,
            contentType: document.contentType,
            readyState: document.readyState
        });
        
        loadSettings(() => {
            console.log('Reading Line - Settings loaded:', settings);
            waitForPDFReady(() => {
                console.log('Reading Line - Adding event listeners...');
                
                // Listen for messages from background script (Commands API)
                chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
                    console.log('Reading Line - Message received from background:', message);
                    
                    if (message.action) {
                        handleCommand(message.action);
                        sendResponse({ success: true });
                    }
                });
                
                // Also listen for custom events (fallback for scripting API injection)
                window.addEventListener('readingLineCommand', (event) => {
                    console.log('Reading Line - Custom event received:', event.detail);
                    if (event.detail && event.detail.action) {
                        handleCommand(event.detail.action);
                    }
                });
                
                // Add direct keyboard listeners for arrow keys (hybrid approach)
                console.log('Reading Line - Adding direct keyboard listeners for arrow keys...');
                document.addEventListener('keydown', handleDirectKeyDown, true);
                
                window.addEventListener('resize', handleResize);
                
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
                    chrome.storage.onChanged.addListener(handleStorageChange);
                }
                
                let lastUrl = window.location.href;
                const observer = new MutationObserver(() => {
                    if (window.location.href !== lastUrl) {
                        lastUrl = window.location.href;
                        handlePageChange();
                    }
                });
                
                observer.observe(document, { subtree: true, childList: true });
                
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', handlePageChange);
                }
                
                console.log('Reading Line - Extension fully initialized!');
            });
        });
    }
    
    function cleanup() {
        document.removeEventListener('keydown', handleDirectKeyDown, true);
        window.removeEventListener('resize', handleResize);
        removeReadingLine();
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    window.addEventListener('beforeunload', cleanup);
})();