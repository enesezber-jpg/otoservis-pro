#!/bin/bash

# Configuration (Only Manual Mode)
IPSET_NAME="firehol_level1"
GEO_IPSET="geo_fence_allowed"
RESTORE_FILE="/tmp/firehol_restore_manual.txt"
MANUAL_JSON="/var/www/website-blocker/backend/data.json"
NODE_PATH="/root/.nvm/versions/node/v16.20.2/bin/node"

echo "Running in Manual Mode only. Removing automatic blocklists..."

# Ensure ipsets exist
ipset list "$IPSET_NAME" >/dev/null 2>&1 || ipset create "$IPSET_NAME" hash:net
ipset list "$GEO_IPSET" >/dev/null 2>&1 || ipset create "$GEO_IPSET" hash:net

# Build Restore File
echo "create $IPSET_NAME hash:net -exist" > "$RESTORE_FILE"
echo "flush $IPSET_NAME" >> "$RESTORE_FILE"
echo "create $GEO_IPSET hash:net -exist" >> "$RESTORE_FILE"
echo "flush $GEO_IPSET" >> "$RESTORE_FILE"

# Parse Manual Blocks & Whitelist if JSON exists
if [ -f "$MANUAL_JSON" ]; then
    echo "Processing manual entries from $MANUAL_JSON..."
    MANUAL_IPS=$($NODE_PATH -e "try { const data = require('$MANUAL_JSON'); console.log((data.manualBlocks || []).join(' ')); } catch(e) { }")
    for ip in $MANUAL_IPS; do
        [[ ! -z "$ip" ]] && echo "add $IPSET_NAME $ip -exist" >> "$RESTORE_FILE"
    done
    
    WHITELIST_IPS=$($NODE_PATH -e "try { const data = require('$MANUAL_JSON'); console.log((data.whitelist || []).join(' ')); } catch(e) { }")
    for ip in $WHITELIST_IPS; do
        [[ ! -z "$ip" ]] && echo "add $GEO_IPSET $ip -exist" >> "$RESTORE_FILE"
    done
fi

# Apply Restore
ipset restore -! < "$RESTORE_FILE"

# Reset Firewall to safe defaults (http/https open)
echo "Resetting firewall rules..."
firewall-cmd --permanent --add-service=http 2>/dev/null
firewall-cmd --permanent --add-service=https 2>/dev/null

# Only keep the manual drop rule for the blocklist set
firewall-cmd --permanent --add-rich-rule="rule family='ipv4' source ipset='$IPSET_NAME' drop" 2>/dev/null

# Remove all Geo-Fence related rules
firewall-cmd --permanent --remove-rich-rule="rule family='ipv4' source ipset='$GEO_IPSET' accept" 2>/dev/null
firewall-cmd --permanent --remove-rich-rule="rule family='ipv4' source ipset='$GEO_IPSET' port port='80' protocol='tcp' accept" 2>/dev/null
firewall-cmd --permanent --remove-rich-rule="rule family='ipv4' source ipset='$GEO_IPSET' port port='443' protocol='tcp' accept" 2>/dev/null

firewall-cmd --reload 2>/dev/null

COUNT=$(ipset list "$IPSET_NAME" | grep "Number of entries:" | awk '{print $4}')
echo "Done. All automatic filters removed. Manual blocks active: $COUNT"

rm -f "$RESTORE_FILE"
