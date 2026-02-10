const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5003;
const DATA_PATH = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

const getData = () => JSON.parse(fs.readFileSync(DATA_PATH));
const saveData = (data) => fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));

// Ensure data file exists and has all keys
if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ manualBlocks: [], whitelist: [], logs: [], geoFence: { enabled: false, allowedCountries: ['tr'] } }, null, 2));
} else {
    const data = getData();
    let updated = false;
    if (!data.geoFence) {
        data.geoFence = { enabled: false, allowedCountries: ['tr'] };
        updated = true;
    }
    if (!data.whitelist) {
        data.whitelist = [];
        updated = true;
    }
    if (updated) saveData(data);
}

const logAction = (action, ip) => {
    const data = getData();
    data.logs.unshift({
        id: Date.now(),
        action,
        ip,
        timestamp: new Date().toISOString()
    });
    // Keep last 100 logs
    if (data.logs.length > 100) data.logs = data.logs.slice(0, 100);
    saveData(data);
};

// Helper to execute commands
const runCmd = (cmd) => {
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) reject(stderr || error.message);
            else resolve(stdout);
        });
    });
};

// Update the system ipset
const syncIpset = async () => {
    try {
        // We'll call the existing update_blocklist.sh but modify it slightly to read from our data.json too
        await runCmd('/usr/local/bin/update_blocklist.sh');
    } catch (err) {
        console.error('Sync failed:', err);
    }
};

app.get('/api/status', async (req, res) => {
    try {
        const blockCount = await runCmd("ipset list firehol_level1 | grep 'Number of entries:' | awk '{print $4}'");
        const geoCount = await runCmd("ipset list geo_fence_allowed | grep 'Number of entries:' | awk '{print $4}'");
        const data = getData();
        res.json({
            totalBlocked: parseInt(blockCount.trim()) || 0,
            geoBlocked: parseInt(geoCount.trim()) || 0,
            geoEnabled: data.geoFence ? data.geoFence.enabled : false
        });
    } catch (err) {
        res.status(500).json({ error: err });
    }
});

app.get('/api/manual-blocks', (req, res) => {
    res.json(getData().manualBlocks);
});

app.post('/api/manual-blocks', async (req, res) => {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ error: 'IP is required' });

    const data = getData();
    if (data.manualBlocks.includes(ip)) {
        return res.status(400).json({ error: 'IP zaten engelli' });
    }

    data.manualBlocks.push(ip);
    saveData(data);
    logAction('ADDED', ip);

    // Immediate block
    try {
        await runCmd(`ipset add firehol_level1 ${ip} -exist`);
    } catch (err) { }

    res.json({ success: true });
});

app.delete('/api/manual-blocks/:ip', async (req, res) => {
    const { ip } = req.params;
    const data = getData();
    data.manualBlocks = data.manualBlocks.filter(item => item !== ip);
    saveData(data);
    logAction('REMOVED', ip);

    // Immediate unblock (only if it wasn't in the firehol list, but we can try)
    try {
        await runCmd(`ipset del firehol_level1 ${ip} -exist`);
    } catch (err) { }

    res.json({ success: true });
});

app.get('/api/logs', (req, res) => {
    res.json(getData().logs);
});

// Whitelist Endpoints
app.get('/api/whitelist', (req, res) => {
    res.json(getData().whitelist || []);
});

app.post('/api/whitelist', async (req, res) => {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ error: 'IP gerekli' });

    const data = getData();
    if (!data.whitelist) data.whitelist = [];
    if (data.whitelist.includes(ip)) return res.json({ success: true });

    data.whitelist.push(ip);
    saveData(data);
    logAction('WHITELIST_ADDED', ip);

    syncIpset();
    res.json({ success: true });
});

app.delete('/api/whitelist/:ip', async (req, res) => {
    const { ip } = req.params;
    const data = getData();
    data.whitelist = (data.whitelist || []).filter(item => item !== ip);
    saveData(data);
    logAction('WHITELIST_REMOVED', ip);

    syncIpset();
    res.json({ success: true });
});

app.get('/api/geo-fence', (req, res) => {
    res.json(getData().geoFence);
});

app.post('/api/geo-fence', async (req, res) => {
    const { enabled, allowedCountries } = req.body;
    const data = getData();
    data.geoFence = { enabled, allowedCountries };
    saveData(data);

    // Log the change
    data.logs.unshift({
        id: Date.now(),
        action: 'GEO_UPDATE',
        ip: `Status: ${enabled ? 'Aktif' : 'Pasif'}, Ülkeler: ${allowedCountries.join(',').toUpperCase()}`,
        timestamp: new Date().toISOString()
    });
    if (data.logs.length > 100) data.logs = data.logs.slice(0, 100);
    saveData(data);

    // Trigger sync and capture output for log
    try {
        const output = await runCmd('/usr/local/bin/update_blocklist.sh');
        data.logs.unshift({
            id: Date.now() + 1,
            action: 'SYNC_LOG',
            ip: output.split('\n').filter(l => l.includes('Step') || l.includes('Final')).join(' | '),
            timestamp: new Date().toISOString()
        });
        saveData(data);
    } catch (err) {
        console.error('Sync failed:', err);
    }

    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Blocklist Manager API running on port ${PORT}`);
});
