# Chrome Reading Line Extension - Plan & Notes

## Core Features
- **Reading line**: Horizontal line that overlays on webpages/PDFs
- **Arrow key movement**: Up/down arrows move line by fixed pixel increment
- **Toggle functionality**: Key combination shows/hides line (suggest Ctrl+Shift+R)
- **Page reset**: Line resets to default position on new page loads
- **PDF support**: Works on PDFs opened in Chrome

## Technical Approach

### Extension Structure
```
reading-line-extension/
├── manifest.json          # Extension config and permissions
├── content.js            # Main logic (injected into pages)
└── content.css           # Line styling
```

### Key Components

**manifest.json**
- Manifest v3 format
- Content script permissions for all URLs
- Minimal permissions needed

**Content Script (content.js)**
- Create/remove reading line div
- Event listeners for:
  - Toggle key combo (show/hide)
  - Arrow keys (move up/down)
  - Page navigation (reset position)
- Handle PDF viewer specifics

**Styling (content.css)**
- Fixed positioning for line overlay
- High z-index to appear above content
- Subtle but visible styling

## Implementation Details

### Line Movement
- Start position: Center of viewport or top third
- Movement increment: ~25-30px per arrow press
- Bounds checking: Keep line within viewport

### PDF Considerations
- PDF.js creates specific DOM structure
- Line should overlay on PDF canvas/text layer
- Handle zoom level changes
- Account for PDF page margins/centering

### Key Handling
- Prevent default arrow behavior when line is active
- Only intercept keys when line is visible
- Consider focus states (don't interfere with form inputs)

## Open Questions/Decisions
- **Toggle key combo**: Ctrl+Shift+R? Or something else?
- **Line styling**: Color, thickness, opacity?
- **Movement increment**: Fixed pixels or relative to font size?
- **Reset position**: Center of screen or top of visible area?

## Potential Enhancements (Future)
- Save line position per domain
- Adjust movement based on detected line height
- Custom styling options
- Better PDF page boundary handling

## Testing Plan
- Regular webpages (various layouts)
- PDFs (different zoom levels)
- Key conflict checking
- Cross-browser compatibility (if expanding beyond Chrome)