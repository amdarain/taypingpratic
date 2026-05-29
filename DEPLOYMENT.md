# ALPHABOARD - Deployment & Setup Guide

## Quick Start

1. **Open `index.html`** in your web browser
   - No server required
   - No build process needed
   - Works offline after first load

## File Structure

```
alphaboard/
├── index.html          # Main application shell (440+ lines)
├── style.css           # Complete styling + animations (1200+ lines)
├── script.js           # Core application logic (750+ lines)
├── manifest.json       # PWA manifest for app installation
├── README.md           # Feature documentation
└── DEPLOYMENT.md       # This file
```

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Fully Supported |
| Edge | 90+ | ✅ Fully Supported |
| Firefox | 88+ | ✅ Fully Supported |
| Safari | 14+ | ✅ Fully Supported |
| Opera | 76+ | ✅ Fully Supported |
| Mobile Chrome | Latest | ✅ Fully Supported |
| Mobile Safari | 14+ | ✅ Fully Supported |

## Installation Methods

### Method 1: Local File
Simply open `index.html` directly in browser
- Pros: Instantly available, no setup needed
- Cons: Can't be shared via URL easily

### Method 2: Live Server (VS Code)
1. Install Live Server extension
2. Right-click index.html → "Open with Live Server"
3. App opens on `localhost:5500`

### Method 3: Python Server
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Then visit `http://localhost:8000`

### Method 4: Node.js Server
```bash
# Install http-server
npm install -g http-server

# Run
http-server

# Visit http://localhost:8080
```

### Method 5: GitHub Pages
1. Create repository on GitHub
2. Check "Settings → Pages"
3. Set source to main branch
4. Deploy via `https://username.github.io/alphaboard`

### Method 6: Netlify
1. Drag & drop entire folder to Netlify
2. Get instant live URL
3. Custom domain support available

### Method 7: Vercel
1. Connect GitHub repository
2. Vercel auto-deploys
3. Instant URL at `alphaboard.vercel.app`

## PWA Installation

### Desktop Chrome/Edge
1. Visit application
2. Click install prompt (looks like download icon)
3. Confirm "Install"
4. App appears in applications menu

### Mobile Chrome
1. Open in Chrome mobile
2. Tap menu (⋮)
3. Select "Install app"
4. Confirms and adds to home screen

### Mobile Safari (iOS)
1. Open in Safari
2. Tap Share button
3. Select "Add to Home Screen"
4. Choose name and add

## Self-Hosting

### Requirements
- Basic web server (Nginx, Apache, IIS)
- HTTPS recommended (for PWA features)
- ~2MB disk space

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name alphaboard.example.com;
    root /var/www/alphaboard;
    
    location / {
        try_files $uri /index.html;
    }
    
    # Cache static assets
    location ~* \.(js|css|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Apache Configuration
```apache
<Directory /var/www/alphaboard>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</Directory>
```

## Docker Deployment

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
```

Run with:
```bash
docker build -t alphaboard .
docker run -p 80:80 alphaboard
```

## Performance Optimization

### Already Optimized ✅
- Single-page application (no full reloads)
- Minimal dependencies (vanilla JS)
- No external API calls
- Local-only data storage
- CSS minification ready
- Smooth 60 FPS animations

### Further Optimization (Optional)

**Minify CSS:**
```bash
npm install -g cssnano
cat style.css | cssnano > style.min.css
```

**Minify JavaScript:**
```bash
npm install -g uglify-js
uglifyjs script.js -o script.min.js
```

**Compress Images (if adding):**
```bash
imagemin images/* --out-dir=images-compressed
```

## Security Considerations

### Current Implementation ✅
- No external API calls
- No data sent to servers
- All localStorage (browser only)
- No user authentication needed
- XSS-safe (no eval/innerHTML injection)
- CSP-compatible

### Recommended Headers (if hosting)
```
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
```

## HTTPS Setup (Recommended)

### Let's Encrypt (Free)
```bash
sudo certbot certonly --webroot -w /var/www/alphaboard \
  -d alphaboard.example.com --agree-tos -m admin@example.com
```

### Then configure Nginx
```nginx
listen 443 ssl;
ssl_certificate /etc/letsencrypt/live/alphaboard.example.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/alphaboard.example.com/privkey.pem;
```

## Backup Strategy

### Local Backups
Users can export their stats via Settings → EXPORT DATA

### Server Backups
```bash
# Daily automated backup
0 2 * * * tar -czf backup-$(date +%Y%m%d).tar.gz /var/www/alphaboard
```

## Monitoring

### Uptime Monitoring
- UptimeRobot (free tier available)
- Pingdom
- StatusCake

### Analytics (Optional)
- Plausible Analytics (privacy-friendly)
- Fathom Analytics
- Self-hosted Matomo

Add to HTML:
```html
<script defer data-domain="alphaboard.example.com" 
        src="https://plausible.io/js/script.js"></script>
```

## Troubleshooting

### Issue: Data not persisting
**Solution**: Check if localStorage is enabled
```javascript
// Test in browser console
localStorage.setItem('test', '1');
console.log(localStorage.getItem('test'));
```

### Issue: Animations laggy
**Solution**: 
- Disable particle effects (Settings)
- Close other tabs
- Update browser to latest version

### Issue: PWA not installing
**Solution**:
- Ensure served over HTTPS
- Check manifest.json is valid
- Try incognito mode
- Clear browser cache

### Issue: Mobile keyboard doesn't show
**Solution**: 
- Check Safari settings → Allow Full Screen
- Try landscape orientation
- Tap typing area directly

## Scaling (Future)

For millions of users:
1. Add CDN (CloudFlare, CloudFront)
2. Implement multi-region hosting
3. Add analytics backend
4. Consider user accounts (Firebase)
5. Implement multiplayer (WebSocket)

## Support Resources

- **GitHub Issues**: Report bugs
- **Browser DevTools**: Debug locally
- **Manifest Validator**: https://web.dev/install/
- **PWA Tester**: https://www.pwabuilder.com/

## Version Management

Current: **1.0.0**

Update manifest.json version when deploying updates:
```json
"version": "1.0.1"
```

## Conclusion

ALPHABOARD is ready to deploy immediately with zero configuration. Choose your preferred hosting method above and launch!

Happy Typing! 🚀
