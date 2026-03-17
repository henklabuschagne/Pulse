# Iframe Embedding Configuration Guide

This application is configured to allow iframe embedding from any origin. This document explains the configurations in place and what your backend team needs to know.

## Frontend Configuration

### 1. HTML Meta Tags (`/index.html`)
```html
<meta http-equiv="Content-Security-Policy" content="frame-ancestors *" />
```
This allows the app to be embedded in iframes from any origin.

### 2. Vite Development Server (`/vite.config.ts`)
```typescript
server: {
  headers: {
    'X-Frame-Options': 'ALLOWALL',
    'Content-Security-Policy': "frame-ancestors *",
  },
}
```
This ensures the dev server allows iframe embedding during development.

## Backend/Deployment Configuration

### For .NET/IIS (web.config)
The `/public/web.config` file contains:
```xml
<customHeaders>
  <remove name="X-Frame-Options" />
  <add name="Content-Security-Policy" value="frame-ancestors *" />
</customHeaders>
```

**Important for .NET Backend Team:**
When serving this React app from your .NET backend, ensure you:

1. **Remove or override X-Frame-Options header**
   ```csharp
   // In your Startup.cs or Program.cs
   app.Use(async (context, next) =>
   {
       context.Response.Headers.Remove("X-Frame-Options");
       context.Response.Headers.Add("Content-Security-Policy", "frame-ancestors *");
       await next();
   });
   ```

2. **Or configure in web.config** (if using IIS)
   - The `web.config` file in `/public` will be copied to the build output
   - IIS will automatically use these settings

3. **Enable CORS** (if the iframe is on a different domain)
   ```csharp
   // In Startup.cs ConfigureServices
   services.AddCors(options =>
   {
       options.AddPolicy("AllowAll",
           builder =>
           {
               builder.AllowAnyOrigin()
                      .AllowAnyMethod()
                      .AllowAnyHeader();
           });
   });

   // In Configure method
   app.UseCors("AllowAll");
   ```

### For Apache Servers (.htaccess)
The `/public/.htaccess` file contains the necessary Apache directives.

### For Nginx
Add to your nginx configuration:
```nginx
location / {
    add_header Content-Security-Policy "frame-ancestors *";
    add_header X-Frame-Options "ALLOWALL";
}
```

## Testing Iframe Embedding

### Basic HTML Test
Create a test HTML file:
```html
<!DOCTYPE html>
<html>
<head>
    <title>BI Dashboard Iframe Test</title>
</head>
<body>
    <h1>BI Pulse Dashboard - Iframe Embed Test</h1>
    <iframe 
        src="http://localhost:5173" 
        width="100%" 
        height="800px" 
        frameborder="0"
        style="border: 1px solid #ccc;">
    </iframe>
</body>
</html>
```

### Production Test
```html
<iframe 
    src="https://your-production-domain.com" 
    width="100%" 
    height="800px" 
    frameborder="0"
    allowfullscreen>
</iframe>
```

## Security Considerations

### Current Configuration (Allow All)
- **frame-ancestors ***: Allows embedding from ANY domain
- This is appropriate for internal applications where you control the parent page

### Recommended for Production (Restrict to Specific Domains)
If you want to restrict iframe embedding to specific domains:

1. **Update HTML meta tag:**
   ```html
   <meta http-equiv="Content-Security-Policy" 
         content="frame-ancestors 'self' https://your-parent-app.com https://another-allowed-domain.com" />
   ```

2. **Update backend headers:**
   ```csharp
   context.Response.Headers.Add("Content-Security-Policy", 
       "frame-ancestors 'self' https://your-parent-app.com");
   ```

3. **Update web.config:**
   ```xml
   <add name="Content-Security-Policy" 
        value="frame-ancestors 'self' https://your-parent-app.com" />
   ```

## Communication Between Parent and Iframe

### From Parent to Iframe
```javascript
// In parent window
const iframe = document.getElementById('bi-dashboard-iframe');
iframe.contentWindow.postMessage({ action: 'navigateTo', view: 'pulse' }, '*');
```

### From Iframe to Parent
```javascript
// In the iframe (React app)
window.parent.postMessage({ action: 'loaded' }, '*');
```

### Listening to Messages
Add this to your React app if you need parent-child communication:
```javascript
useEffect(() => {
  const handleMessage = (event) => {
    // Validate origin in production
    // if (event.origin !== "https://expected-parent-domain.com") return;
    
    console.log('Message from parent:', event.data);
    // Handle navigation or other commands
  };

  window.addEventListener('message', handleMessage);
  return () => window.removeEventListener('message', handleMessage);
}, []);
```

## Troubleshooting

### Issue: "Refused to display in a frame"
**Solution:** Check that X-Frame-Options is removed/set to ALLOWALL

### Issue: "Blocked by Content Security Policy"
**Solution:** Ensure Content-Security-Policy includes "frame-ancestors *" or your specific domain

### Issue: Iframe works in dev but not production
**Solution:** 
1. Check that backend is serving correct headers
2. Verify web.config is deployed correctly
3. Check browser console for specific error messages
4. Use browser dev tools Network tab to inspect response headers

### Verify Headers
Use curl to check headers:
```bash
curl -I https://your-domain.com
```

Look for:
- X-Frame-Options: ALLOWALL (or absent)
- Content-Security-Policy: frame-ancestors *

## Build and Deployment

The `/public` folder contents are automatically copied to the build output:
```bash
npm run build
```

This creates `/dist` folder with:
- All compiled React files
- web.config (for IIS/.NET)
- .htaccess (for Apache)
- _headers (for Netlify/Vercel)

Deploy the entire `/dist` folder to your .NET backend's wwwroot or static files directory.
