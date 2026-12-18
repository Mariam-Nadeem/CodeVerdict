#!/usr/bin/env bash
# Stage binaries and a locked identity only. Run as Mariam, never as root.
set -euo pipefail
[[ $(id -un) == mariam && $(uname -m) == x86_64 ]]
for path in /mnt/c /init; do
  if [[ -e $path ]]; then echo "WSL isolation review required before provisioning: $path"; exit 1; fi
done
dest=/opt/cv-docker-29.10.2
[[ ! -e $dest && ! -L $dest && ! -e /home/cvrunner && ! -L /home/cvrunner ]]
if getent passwd cvrunner || getent group cvrunner; then exit 1; fi
cd "$(mktemp -d)"
pwd
for name in docker docker-rootless-extras; do
  curl -fSsO "https://download.docker.com/linux/static/stable/x86_64/$name-29.10.2.tgz"
done
sha256sum -c <<'HASH'
6813af07af22b513006ef8c5a06ce9de8e19342274fdd300999ebd11ef5501d9  docker-29.10.2.tgz
6d5c1ca19b94d47a7fe07af0156fb1a228728880d2a45baaa013afa39bf2d200  docker-rootless-extras-29.10.2.tgz
HASH
for archive in *.tgz; do tar xzf "$archive"; done
./docker/dockerd --version | grep -F '29.10.2'
./docker-rootless-extras/rootlesskit --version
sudo apt-get update --error-on=any
sudo apt-get install --no-remove --no-install-recommends uidmap=1:4.17.4-2ubuntu3.1 slirp4netns=1.3.3-1 libsubid5=1:4.17.4-2ubuntu3.1 libslirp0=4.9.1-1ubuntu1.1
sudo useradd -m -U -K HOME_MODE=0700 -s /usr/sbin/nologin cvrunner
sudo passwd -S cvrunner | grep '^cvrunner L '
[[ $(id -Gn cvrunner) == cvrunner && $(stat -c %a /home/cvrunner) == 700 ]]
python3 - <<'PY'
import pwd,grp
for file,ids in [('subuid',[p.pw_uid for p in pwd.getpwall()]),('subgid',[g.gr_gid for g in grp.getgrall()])]:
    ranges=[]
    for line in open('/etc/'+file):
        name,start,count=line.strip().split(':')
        ranges.append((int(start),int(start)+int(count),name))
    (a,b,_),=[r for r in ranges if r[2]=='cvrunner']
    if b-a<65536 or any(a<=i<b for i in ids) or any(a<y and x<b for x,y,n in ranges if n!='cvrunner'):
        raise SystemExit('Unsafe '+file)
    print(file,a,b-1)
PY
for path in /home/mariam /home/mariam/CodeVerdict /run/docker.sock /mnt/c /init; do
  sudo -u cvrunner /bin/sh -ec 'for flag in -r -w -x; do if test "$flag" "$1"; then echo "Accessible: $1"; exit 1; fi; done' sh "$path"
done
sudo install -d -m 0755 "$dest/bin"
sudo install -m 0755 docker/* docker-rootless-extras/* "$dest/bin/"
