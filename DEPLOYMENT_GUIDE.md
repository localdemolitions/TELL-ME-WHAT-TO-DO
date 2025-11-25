# Deployment Guide - Performance Art Voting System

## Option 1: Deploy to Netlify (Easiest)

### Step 1: Prepare Your Files
Your project is ready! You have:
- `index.html`
- `script.js`
- `style.css`

### Step 2: Create a GitHub Repository (Required for Netlify)
1. Go to [github.com](https://github.com) and sign in (create account if needed)
2. Click **New Repository**
3. Name it `performance-art-voting` (or any name you prefer)
4. Select **Public**
5. Click **Create repository**

### Step 3: Push Your Code to GitHub (Two Easy Options)

#### Option A: Upload Files via GitHub Web Interface (EASIEST)
1. Go to your repository on GitHub (https://github.com/YOUR-USERNAME/TELL-ME-WHAT-TO-DO)
2. Click the green **Code** button, then click **Upload files**
3. Drag and drop these 3 files into the upload area:
   - `index.html`
   - `script.js`
   - `style.css`
4. Click **Commit changes** at the bottom
5. Done! Your files are now on GitHub

#### Option B: Use GitHub Desktop (If you prefer a visual app)
1. Download [GitHub Desktop](https://desktop.github.com)
2. Install it and sign in with your GitHub account
3. Click **File → Clone Repository** and select your new repo
4. Copy your 3 files into that folder
5. In GitHub Desktop, you'll see the files listed
6. Click **Commit to main** with message "Initial commit: voting system"
7. Click **Push origin** to upload to GitHub
8. Done!

**If you hit issues with Terminal/git commands**, just use Option A above—it's the simplest.

### Step 4: Deploy to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Click **Sign up** (use your GitHub account for fastest setup)
3. Click **New site from Git**
4. Select **GitHub** as your provider
5. Authorize Netlify to access your GitHub account
6. Select your `performance-art-voting` repository
7. Leave default build settings (you don't need any build command - it's static HTML)
8. Click **Deploy site**

✅ **Your site is live!** Netlify gives you a URL like `https://your-site-name.netlify.app`

---

## Option 2: Deploy to Vercel

### Step 1: Upload to GitHub
Follow Steps 2-3 from the Netlify guide above.

### Step 2: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up** (use your GitHub account)
3. Click **Import Project**
4. Paste your GitHub repository URL
5. Click **Import**
6. Leave all settings default and click **Deploy**

✅ **Your site is live!** Vercel gives you a URL like `https://your-project.vercel.app`

---

## Option 3: Deploy Manually to Any Web Server

### If you have a web host (like Bluehost, GoDaddy, etc.):
1. Connect via FTP or your host's file manager
2. Upload these three files to your `public_html` folder:
   - `index.html`
   - `script.js`
   - `style.css`
3. Access your site at your domain

---

## Generate QR Code for Voting Link

Once deployed, generate a QR code so audience members can scan and vote:

1. Go to [qr-server.com](https://qr-server.com) or [qrcode.is](https://qrcode.is)
2. Paste your deployed URL (e.g., `https://your-site-name.netlify.app`)
3. Download the QR code image
4. Display it on a large screen during your performance

---

## Testing Before Performance

### Test Locally First:
```bash
# Open the file directly in browser
open /Users/taylahart/Desktop/TELL\ ME\ WHAT\ TO\ DO/index.html

# Or use Python's built-in server for better testing
cd /Users/taylahart/Desktop/TELL\ ME\ WHAT\ TO\ DO
python3 -m http.server 8000

# Then visit: http://localhost:8000
```

### Test on Deployed Site:
1. Visit your deployed URL
2. Test voting on desktop
3. Open on mobile via QR code
4. Verify the 4-vote limit works
5. Watch the timer count down
6. Check that history updates correctly

---

## Troubleshooting

**"Page shows blank or errors"**
- Clear browser cache (Cmd+Shift+R on Mac)
- Check browser console for errors (F12 → Console tab)
- Ensure all three files are deployed

**"Local storage data not persisting"**
- Some browsers require HTTPS for localStorage in certain contexts
- Deployed sites on Netlify/Vercel use HTTPS automatically ✓

**"Timer not updating"**
- Refresh the page
- Check that JavaScript is enabled in browser

---

## Making Updates

After deployment, if you want to make changes:

### For Netlify/Vercel:
1. Edit your files locally (in VS Code)
2. Upload the updated files to GitHub:
   - Go to your repo on GitHub
   - Click **Code → Upload files**
   - Select the file you changed (or drag-and-drop it)
   - Click **Commit changes**
3. Netlify/Vercel auto-deploys within seconds

### To add more voting categories:
Edit `script.js` locally and add to the `CATEGORIES` object:
```javascript
music: {
    name: 'Music Genre',
    options: ['Jazz', 'Electronic', 'Classical', 'Hip-Hop'],
    displayId: 'music-list',
    voteButtonId: 'vote-music',
    selectedId: 'your-music'
}
```

Then add corresponding HTML to `index.html` in the voting section, save both files, and upload them to GitHub.

---

## Performance Day Setup

1. **Display Computer**: Show the voting interface on a big screen/projector
2. **Mobile Voting**: Display QR code prominently so audience can scan
3. **Your Display**: You can open the same URL on your phone to see current votes
4. **Timer**: Monitor the countdown to know when each round ends
5. **History**: The sidebar shows all previous selections for continuity

---

## Need Help?

- **Netlify Support**: [netlify.com/support](https://netlify.com/support)
- **Vercel Support**: [vercel.com/help](https://vercel.com/help)
- **GitHub Help**: [docs.github.com](https://docs.github.com)
