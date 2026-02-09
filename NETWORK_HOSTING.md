# Network Hosting Instructions

## Your Local Network IP
Based on ipconfig output: **192.168.20.x** (check full IP with `ipconfig`)

## How to Access EduFusion on Network

### Step 1: Restart the Server
The server has been updated to accept network connections. You need to restart it:

1. **Stop the current server:**
   - Press `Ctrl + C` in the terminal where `npm start` is running

2. **Start the server again:**
   ```bash
   npm start
   ```

### Step 2: Find Your Full IP Address
Run this command to get your exact IP:
```bash
ipconfig
```

Look for **"Wireless LAN adapter Wi-Fi"** or **"Ethernet adapter"** section and find the **IPv4 Address** (e.g., `192.168.20.123`)

### Step 3: Access from Other Devices

**On the same WiFi/Network:**
- Open a browser on any device (phone, tablet, another computer)
- Go to: `http://YOUR_IP:5000`
- Example: `http://192.168.20.123:5000`

## Firewall Note
If other devices can't connect, you may need to allow Node.js through Windows Firewall:
1. Search "Windows Defender Firewall"
2. Click "Allow an app through firewall"
3. Find Node.js and check both Private and Public boxes

## Troubleshooting
- Make sure all devices are on the **same WiFi network**
- Check that port 5000 is not blocked by firewall
- Verify the server is running with `npm start`
