# Flappy Ashlynn

A web-based game inspired by Flappy Bird, featuring a female student character whose hair flaps to propel her upward through obstacles.

## How to Play

- **Desktop**: Press `spacebar` or click to flap hair and rise
- **Mobile**: Tap the screen to flap hair
- Avoid obstacles (bookshelves) and try to achieve the highest score
- Each obstacle passed = +1 point

## Features

- ✅ Responsive design (works on mobile and desktop)
- ✅ Physics-based movement with gravity
- ✅ Collision detection
- ✅ Score tracking
- ✅ Game over and restart functionality
- ✅ Audio effects (hair flap, scoring, game over)
- ✅ Animated hair that "flaps" when jumping
- ✅ School-themed visuals

## Running the Game

### Option 1: Open directly in browser
Simply open `index.html` in your web browser.

### Option 2: Local web server (recommended)
```bash
# Using npx serve
npx serve -s . -p 8000

# Using Python (if available)
python -m http.server 8000

# Using Node.js http-server
npm install -g http-server
http-server -p 8000
```

Then visit `http://localhost:8000`

## Technical Implementation

- **Pure JavaScript** - No external frameworks
- **HTML5 Canvas** for rendering
- **Web Audio API** for sound effects
- **Responsive CSS** for mobile/desktop compatibility
- **60 FPS** smooth gameplay

## Deployment

Ready for deployment to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## Game Mechanics

- **Gravity**: Continuous downward force
- **Flap Power**: Upward velocity when input detected
- **Obstacle Generation**: Random gap positioning
- **Collision Detection**: AABB (Axis-Aligned Bounding Box)
- **Scoring**: Points awarded when passing obstacles

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Touch controls supported