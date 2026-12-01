#!/usr/bin/env bash
# One-time preparation of a fresh Ubuntu server (Afrihost cloud server or any
# Ubuntu 22.04 / 24.04 machine). Run as root:
#
#   sudo bash deploy/afrihost/setup-server.sh
#
# It installs Docker, opens the firewall for SSH and the web, adds a swap file
# on small servers, and schedules the nightly off-volume backup. It does not
# start the app; README.md in this folder continues from here.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "Run with sudo." >&2; exit 1; fi
HERE="$(cd "$(dirname "$0")" && pwd)"

echo "==> Updating the system"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl git ufw unattended-upgrades

echo "==> Installing Docker (official repository)"
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker

echo "==> Firewall: SSH, HTTP and HTTPS only"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> Automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

# Building the image needs about 2 GB of memory; add swap on 1-2 GB servers.
if [ ! -f /swapfile ] && [ "$(free -m | awk '/^Mem:/{print $2}')" -lt 3500 ]; then
  echo "==> Adding a 2 GB swap file"
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Nightly backup at 02:30 (copies snapshots off the data volume)"
chmod +x "$HERE/backup.sh" "$HERE/update.sh"
cat > /etc/cron.d/backtoeden-backup <<CRON
30 2 * * * root $HERE/backup.sh >> /var/log/backtoeden-backup.log 2>&1
CRON

echo
echo "Done. Next: create backend/.env and deploy/afrihost/.env, then start the app"
echo "(README.md in deploy/afrihost, step 5)."
